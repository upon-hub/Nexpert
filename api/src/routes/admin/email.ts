/**
 * Admin email configuration: SMTP profiles and delivery tests.
 *
 * Passwords are write-only. They go in encrypted and never come back out of
 * the API — the UI shows `hasPassword` and nothing more.
 */
import { Router, Response } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../../middleware/auth.js';
import { requireAdmin, requireSupport, auditAs } from '../../middleware/adminAuth.js';
import { asyncHandler, badRequest, notFound } from '../../lib/apiError.js';
import { encryptionAvailable } from '../../lib/crypto.js';
import { maskEmail } from '../../lib/pii.js';
import {
  createSmtpSetting,
  deleteSmtpSetting,
  getSmtpSetting,
  listSmtpSettings,
  loadSmtpConfig,
  recordTestResult,
  sendViaSmtp,
  updateSmtpSetting,
  verifySmtpConnection,
} from '../../services/smtpService.js';

export const adminEmailRouter = Router();

const smtpSchema = z.object({
  name: z.string().trim().max(100).optional(),
  provider: z.string().trim().min(1).max(50),
  host: z.string().trim().max(255).nullable().optional(),
  port: z.coerce.number().int().min(1).max(65535).nullable().optional(),
  useTls: z.boolean().optional(),
  username: z.string().trim().max(255).nullable().optional(),
  password: z.string().max(500).nullable().optional(),
  fromEmail: z.string().email().nullable().optional(),
  fromName: z.string().trim().max(255).nullable().optional(),
  isDefault: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

adminEmailRouter.get(
  '/status',
  requireSupport,
  asyncHandler(async (_req: AuthRequest, res: Response) => {
    const active = await loadSmtpConfig().catch(() => null);
    res.json({
      transport: active ? 'smtp' : process.env.RESEND_API_KEY ? 'resend' : 'dev-log',
      smtpHost: active ? `${active.host}:${active.port}` : null,
      fromEmail: active?.fromEmail ?? process.env.FROM_EMAIL ?? null,
      encryptionConfigured: encryptionAvailable(),
    });
  }),
);

adminEmailRouter.get(
  '/smtp',
  requireSupport,
  asyncHandler(async (_req: AuthRequest, res: Response) => {
    res.json({ settings: await listSmtpSettings() });
  }),
);

adminEmailRouter.get(
  '/smtp/:id',
  requireSupport,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const setting = await getSmtpSetting(req.params.id);
    if (!setting) throw notFound('SMTP profile not found');
    res.json({ setting });
  }),
);

adminEmailRouter.post(
  '/smtp',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = smtpSchema.parse(req.body);
    let setting;
    try {
      setting = await createSmtpSetting(data, req.user!.id);
    } catch (err) {
      throw badRequest(err instanceof Error ? err.message : 'Failed to save SMTP profile');
    }

    await auditAs(req)({
      action: 'smtp.created',
      targetType: 'smtp_setting',
      targetId: setting.id,
      metadata: { provider: data.provider, host: data.host, isDefault: data.isDefault },
    });

    res.status(201).location(`/api/admin/email/smtp/${setting.id}`).json({ setting });
  }),
);

adminEmailRouter.patch(
  '/smtp/:id',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = smtpSchema.partial().parse(req.body);
    let setting;
    try {
      setting = await updateSmtpSetting(req.params.id, data, req.user!.id);
    } catch (err) {
      throw badRequest(err instanceof Error ? err.message : 'Failed to update SMTP profile');
    }
    if (!setting) throw notFound('SMTP profile not found');

    await auditAs(req)({
      action: 'smtp.updated',
      targetType: 'smtp_setting',
      targetId: req.params.id,
      metadata: { changes: { ...data, password: data.password === undefined ? undefined : '[set]' } },
    });

    res.json({ setting });
  }),
);

adminEmailRouter.delete(
  '/smtp/:id',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const deleted = await deleteSmtpSetting(req.params.id);
    if (!deleted) throw notFound('SMTP profile not found');

    await auditAs(req)({
      action: 'smtp.deleted',
      targetType: 'smtp_setting',
      targetId: req.params.id,
    });

    res.status(204).send();
  }),
);

/**
 * Verify a profile. With `to` it delivers a real message through that specific
 * profile, which is the only way to prove the whole path works.
 */
adminEmailRouter.post(
  '/smtp/:id/test',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { to } = z.object({ to: z.string().email().optional() }).parse(req.body ?? {});

    const setting = await getSmtpSetting(id);
    if (!setting) throw notFound('SMTP profile not found');

    const config = await loadSmtpConfig(id);
    if (!config) throw badRequest('Profile is inactive or has no host configured');

    try {
      if (to) {
        await sendViaSmtp(config, {
          to,
          subject: 'Nexpert SMTP test',
          html: '<p>This is a test message from the Nexpert admin console. If you can read it, delivery works.</p>',
          text: 'This is a test message from the Nexpert admin console. If you can read it, delivery works.',
        });
      } else {
        await verifySmtpConnection(config);
      }

      await recordTestResult(id, true);
      await auditAs(req)({
        action: 'smtp.tested',
        targetType: 'smtp_setting',
        targetId: id,
        metadata: { mode: to ? 'send' : 'connect', recipient: to ? maskEmail(to) : null },
      });

      return res.json({ success: true, mode: to ? 'send' : 'connect' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'SMTP test failed';
      await recordTestResult(id, false, message);
      await auditAs(req)({
        action: 'smtp.tested',
        targetType: 'smtp_setting',
        targetId: id,
        outcome: 'failure',
        metadata: { error: message },
      });

      return res.status(502).json({ success: false, error: message });
    }
  }),
);
