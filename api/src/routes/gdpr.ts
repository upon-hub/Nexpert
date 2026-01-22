// GDPR Compliance Routes
// Handles user data rights: access, export, deletion, and consent management

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';
import gdprService, {
  ConsentType,
  CONSENT_VERSIONS,
  DATA_RETENTION_POLICIES,
} from '../services/gdprService.js';
import { pool } from '../config/database.js';
import { emailService } from '../services/emailService.js';

const router = Router();

// ============================================================================
// CONSENT MANAGEMENT
// ============================================================================

const updateConsentSchema = z.object({
  consents: z.array(
    z.object({
      type: z.enum([
        'terms_of_service',
        'privacy_policy',
        'data_processing',
        'marketing_emails',
        'analytics',
        'third_party_sharing',
        'assessment_data_usage',
        'ai_processing',
      ]),
      granted: z.boolean(),
    })
  ),
});

// Get current consent status
router.get('/consents', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const consents = await gdprService.getConsents(userId);

    // Return all consent types with their status
    const allConsents = Object.keys(CONSENT_VERSIONS).map((type) => {
      const existing = consents.find((c) => c.consentType === type);
      return {
        type,
        version: CONSENT_VERSIONS[type as ConsentType],
        granted: existing?.granted || false,
        grantedAt: existing?.grantedAt || null,
        revokedAt: existing?.revokedAt || null,
        requiresUpdate: existing
          ? existing.version !== CONSENT_VERSIONS[type as ConsentType]
          : true,
      };
    });

    res.json({ consents: allConsents });
  } catch (error) {
    console.error('Get consents error:', error);
    res.status(500).json({ error: 'Failed to get consents' });
  }
});

// Update consents
router.post('/consents', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { consents } = updateConsentSchema.parse(req.body);
    const userId = req.user!.id;
    const ipAddress = req.ip || req.socket.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';

    // Record each consent
    for (const consent of consents) {
      await gdprService.recordConsent(
        userId,
        consent.type as ConsentType,
        consent.granted,
        ipAddress,
        userAgent
      );
    }

    // Return updated consents
    const updatedConsents = await gdprService.getConsents(userId);

    res.json({
      success: true,
      consents: updatedConsents,
    });
  } catch (error) {
    console.error('Update consents error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid consent data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to update consents' });
  }
});

// ============================================================================
// DATA ACCESS (GDPR Article 15 - Right of Access)
// ============================================================================

// Get user's data access logs
router.get('/access-logs', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);

    const logs = await gdprService.getDataAccessLogs(userId, limit);

    res.json({ logs });
  } catch (error) {
    console.error('Get access logs error:', error);
    res.status(500).json({ error: 'Failed to get access logs' });
  }
});

// ============================================================================
// DATA EXPORT (GDPR Article 20 - Right to Data Portability)
// ============================================================================

// Request data export
router.post('/export', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    // Check for recent export request (rate limit: 1 per 24 hours)
    const recentExport = await pool.query(
      `SELECT * FROM data_export_requests
       WHERE user_id = $1 AND requested_at > NOW() - INTERVAL '24 hours'`,
      [userId]
    );

    if (recentExport.rows.length > 0) {
      return res.status(429).json({
        error: 'Export rate limit exceeded',
        message: 'You can only request one data export per 24 hours.',
        nextAvailable: new Date(
          new Date(recentExport.rows[0].requested_at).getTime() + 24 * 60 * 60 * 1000
        ),
      });
    }

    // Create export request record
    const exportRequest = await pool.query(
      `INSERT INTO data_export_requests (user_id, status)
       VALUES ($1, 'processing')
       RETURNING id`,
      [userId]
    );

    // Export data (synchronous for now, could be async for large datasets)
    const exportData = await gdprService.exportUserData(userId);

    // Update request with completion
    await pool.query(
      `UPDATE data_export_requests SET
        status = 'ready',
        ready_at = NOW(),
        expires_at = NOW() + INTERVAL '7 days'
       WHERE id = $1`,
      [exportRequest.rows[0].id]
    );

    // Get user email for notification
    const userResult = await pool.query(
      `SELECT email, name FROM users WHERE id = $1`,
      [userId]
    );

    if (userResult.rows.length > 0) {
      await emailService.sendDataExportReady(
        userResult.rows[0].email,
        userResult.rows[0].name
      );
    }

    res.json({
      success: true,
      data: exportData,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });
  } catch (error) {
    console.error('Data export error:', error);
    res.status(500).json({ error: 'Failed to export data' });
  }
});

// ============================================================================
// DATA DELETION (GDPR Article 17 - Right to Erasure)
// ============================================================================

const deletionRequestSchema = z.object({
  password: z.string().min(1),
  reason: z.string().optional(),
  confirmEmail: z.string().email(),
});

// Request account deletion
router.post('/delete', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { password, reason, confirmEmail } = deletionRequestSchema.parse(req.body);
    const userId = req.user!.id;

    // Verify email matches
    const userResult = await pool.query(
      `SELECT email, password_hash FROM users WHERE id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];

    if (user.email.toLowerCase() !== confirmEmail.toLowerCase()) {
      return res.status(400).json({ error: 'Email confirmation does not match' });
    }

    // Verify password
    const bcrypt = await import('bcrypt');
    const passwordValid = await bcrypt.compare(password, user.password_hash);

    if (!passwordValid) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    // Generate verification token for email confirmation
    const crypto = await import('crypto');
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // Create deletion request
    await pool.query(
      `INSERT INTO data_deletion_requests (
        user_id, user_email, reason, verification_token
      ) VALUES ($1, $2, $3, $4)`,
      [userId, user.email, reason, verificationToken]
    );

    // Send verification email
    await emailService.sendDeletionConfirmation(
      user.email,
      verificationToken
    );

    res.json({
      success: true,
      message: 'Deletion request submitted. Please check your email to confirm.',
    });
  } catch (error) {
    console.error('Deletion request error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to process deletion request' });
  }
});

// Confirm deletion (from email link)
router.post('/delete/confirm', async (req: Request, res: Response) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Verification token required' });
    }

    // Find and validate deletion request
    const requestResult = await pool.query(
      `SELECT * FROM data_deletion_requests
       WHERE verification_token = $1
       AND status = 'pending'
       AND requested_at > NOW() - INTERVAL '24 hours'`,
      [token]
    );

    if (requestResult.rows.length === 0) {
      return res.status(400).json({
        error: 'Invalid or expired verification token',
      });
    }

    const deletionRequest = requestResult.rows[0];

    // Update request status
    await pool.query(
      `UPDATE data_deletion_requests SET
        status = 'processing',
        verified_at = NOW()
       WHERE id = $1`,
      [deletionRequest.id]
    );

    // Perform deletion
    const result = await gdprService.deleteUserData(
      deletionRequest.user_id,
      '', // Password already verified
      deletionRequest.reason
    );

    // Update request with completion
    await pool.query(
      `UPDATE data_deletion_requests SET
        status = 'completed',
        completed_at = NOW(),
        deletion_report = $1
       WHERE id = $2`,
      [JSON.stringify(result), deletionRequest.id]
    );

    // Send confirmation email
    await emailService.sendDeletionComplete(deletionRequest.user_email);

    res.json({
      success: true,
      message: 'Your account and data have been deleted.',
      report: result,
    });
  } catch (error) {
    console.error('Deletion confirmation error:', error);
    res.status(500).json({ error: 'Failed to complete deletion' });
  }
});

// ============================================================================
// PRIVACY SETTINGS
// ============================================================================

const privacySettingsSchema = z.object({
  profileVisibility: z.enum(['private', 'family', 'public']).optional(),
  showAssessmentResults: z.boolean().optional(),
  showUniversityMatches: z.boolean().optional(),
  emailNotifications: z.boolean().optional(),
  marketingEmails: z.boolean().optional(),
  productUpdates: z.boolean().optional(),
  shareAnonymousAnalytics: z.boolean().optional(),
  allowAiTraining: z.boolean().optional(),
  twoFactorEnabled: z.boolean().optional(),
  loginNotifications: z.boolean().optional(),
});

// Get privacy settings
router.get('/privacy-settings', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const result = await pool.query(
      `SELECT * FROM privacy_settings WHERE user_id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      // Create default settings
      const newSettings = await pool.query(
        `INSERT INTO privacy_settings (user_id) VALUES ($1) RETURNING *`,
        [userId]
      );
      return res.json({ settings: formatPrivacySettings(newSettings.rows[0]) });
    }

    res.json({ settings: formatPrivacySettings(result.rows[0]) });
  } catch (error) {
    console.error('Get privacy settings error:', error);
    res.status(500).json({ error: 'Failed to get privacy settings' });
  }
});

// Update privacy settings
router.patch('/privacy-settings', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const settings = privacySettingsSchema.parse(req.body);
    const userId = req.user!.id;

    // Build dynamic update query
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    const fieldMap: Record<string, string> = {
      profileVisibility: 'profile_visibility',
      showAssessmentResults: 'show_assessment_results',
      showUniversityMatches: 'show_university_matches',
      emailNotifications: 'email_notifications',
      marketingEmails: 'marketing_emails',
      productUpdates: 'product_updates',
      shareAnonymousAnalytics: 'share_anonymous_analytics',
      allowAiTraining: 'allow_ai_training',
      twoFactorEnabled: 'two_factor_enabled',
      loginNotifications: 'login_notifications',
    };

    for (const [key, value] of Object.entries(settings)) {
      if (value !== undefined && fieldMap[key]) {
        updates.push(`${fieldMap[key]} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No settings to update' });
    }

    values.push(userId);

    const result = await pool.query(
      `UPDATE privacy_settings SET ${updates.join(', ')}, updated_at = NOW()
       WHERE user_id = $${paramIndex}
       RETURNING *`,
      values
    );

    // Log settings change
    await gdprService.logDataAccess(userId, 'privacy_settings_update', settings);

    res.json({ settings: formatPrivacySettings(result.rows[0]) });
  } catch (error) {
    console.error('Update privacy settings error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid settings data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to update privacy settings' });
  }
});

// ============================================================================
// DATA RETENTION INFO
// ============================================================================

router.get('/retention-policy', (req: Request, res: Response) => {
  res.json({
    policies: DATA_RETENTION_POLICIES,
    lastUpdated: '2024-01-15',
    version: '1.0.0',
  });
});

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function formatPrivacySettings(row: any) {
  return {
    profileVisibility: row.profile_visibility,
    showAssessmentResults: row.show_assessment_results,
    showUniversityMatches: row.show_university_matches,
    emailNotifications: row.email_notifications,
    marketingEmails: row.marketing_emails,
    productUpdates: row.product_updates,
    shareAnonymousAnalytics: row.share_anonymous_analytics,
    allowAiTraining: row.allow_ai_training,
    twoFactorEnabled: row.two_factor_enabled,
    loginNotifications: row.login_notifications,
  };
}

export default router;
