import { Router, Response } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { query } from '../config/database.js';

export const aiConfigRouter = Router();

// Simple admin check - restrict to parent accounts for now.
// This can later be extended to a dedicated admin role.
function requireAdmin(req: AuthRequest, res: Response, next: () => void) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map((e) => e.trim()).filter(Boolean);
  const isAdminEmail = adminEmails.length > 0 && adminEmails.includes(req.user.email);

  if (!isAdminEmail) {
    return res.status(403).json({ error: 'Admin access required' });
  }

  next();
}

aiConfigRouter.get(
  '/ai-config',
  authenticateToken,
  requireAdmin,
  async (req: AuthRequest, res: Response) => {
    try {
      const [providersResult, modelsResult, routingResult, smtpResult] = await Promise.all([
        query('SELECT id, name, display_name, enabled, default_model FROM ai_providers ORDER BY name'),
        query(
          'SELECT id, provider_name, model_name, cost_tier, max_context_tokens, enabled, capabilities FROM ai_models ORDER BY provider_name, model_name'
        ),
        query(
          'SELECT id, feature, primary_provider, primary_model, fallback_providers, max_tokens, temperature, cost_tier, enabled FROM ai_routing_policies ORDER BY feature'
        ),
        query(
          'SELECT id, provider, host, port, use_tls, username, from_email, is_default, is_active FROM smtp_settings ORDER BY created_at DESC'
        ),
      ]);

      return res.json({
        providers: providersResult.rows,
        models: modelsResult.rows,
        routingPolicies: routingResult.rows,
        smtpSettings: smtpResult.rows,
      });
    } catch (err: any) {
      console.error('Failed to load AI config:', err);
      return res.status(500).json({ error: 'Failed to load AI configuration' });
    }
  }
);

aiConfigRouter.post(
  '/ai-config/routing',
  authenticateToken,
  requireAdmin,
  async (req: AuthRequest, res: Response) => {
    const { feature, primaryProvider, primaryModel, fallbackProviders, maxTokens, temperature, costTier, enabled } =
      req.body || {};

    if (!feature || !primaryProvider || !primaryModel) {
      return res.status(400).json({ error: 'feature, primaryProvider and primaryModel are required' });
    }

    try {
      const result = await query(
        `
        INSERT INTO ai_routing_policies (feature, primary_provider, primary_model, fallback_providers, max_tokens, temperature, cost_tier, enabled)
        VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, 'BASIC'), COALESCE($8, true))
        ON CONFLICT (feature)
        DO UPDATE SET
          primary_provider = EXCLUDED.primary_provider,
          primary_model = EXCLUDED.primary_model,
          fallback_providers = EXCLUDED.fallback_providers,
          max_tokens = EXCLUDED.max_tokens,
          temperature = EXCLUDED.temperature,
          cost_tier = EXCLUDED.cost_tier,
          enabled = EXCLUDED.enabled,
          updated_at = NOW()
        RETURNING *;
      `,
        [feature, primaryProvider, primaryModel, fallbackProviders || null, maxTokens || null, temperature || null, costTier, enabled]
      );

      return res.json({ policy: result.rows[0] });
    } catch (err: any) {
      console.error('Failed to upsert AI routing policy:', err);
      return res.status(500).json({ error: 'Failed to save AI routing policy' });
    }
  }
);

aiConfigRouter.post(
  '/smtp-settings',
  authenticateToken,
  requireAdmin,
  async (req: AuthRequest, res: Response) => {
    const { provider, host, port, useTls, username, encryptedPassword, fromEmail, isDefault, isActive } =
      req.body || {};

    if (!provider) {
      return res.status(400).json({ error: 'provider is required' });
    }

    try {
      const result = await query(
        `
        INSERT INTO smtp_settings (provider, host, port, use_tls, username, encrypted_password, from_email, is_default, is_active)
        VALUES ($1, $2, $3, COALESCE($4, true), $5, $6, $7, COALESCE($8, false), COALESCE($9, true))
        RETURNING id, provider, host, port, use_tls, username, from_email, is_default, is_active;
      `,
        [provider, host || null, port || null, useTls, username || null, encryptedPassword || null, fromEmail || null, isDefault, isActive]
      );

      return res.status(201).json({ smtp: result.rows[0] });
    } catch (err: any) {
      console.error('Failed to save SMTP settings:', err);
      return res.status(500).json({ error: 'Failed to save SMTP settings' });
    }
  }
);

