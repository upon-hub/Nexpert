import { Router, Response } from 'express';
import { z } from 'zod';
import { query } from '../config/database.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';

export const usersRouter = Router();

// All routes require authentication
usersRouter.use(authenticateToken);

// Update user profile
usersRouter.patch('/profile', async (req: AuthRequest, res: Response) => {
  try {
    const updateSchema = z.object({
      name: z.string().min(2).optional(),
      avatarUrl: z.string().url().optional().nullable(),
    });

    const data = updateSchema.parse(req.body);

    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (data.name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      values.push(data.name);
    }
    if (data.avatarUrl !== undefined) {
      updates.push(`avatar_url = $${paramIndex++}`);
      values.push(data.avatarUrl);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }

    updates.push('updated_at = NOW()');
    values.push(req.user!.id);

    const result = await query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING id, email, name, avatar_url`,
      values
    );

    res.json(result.rows[0]);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Get user settings
usersRouter.get('/settings', async (req: AuthRequest, res: Response) => {
  try {
    const result = await query(
      'SELECT * FROM user_settings WHERE user_id = $1',
      [req.user!.id]
    );

    if (result.rows.length === 0) {
      // Create default settings
      const insertResult = await query(
        'INSERT INTO user_settings (user_id) VALUES ($1) RETURNING *',
        [req.user!.id]
      );
      return res.json(insertResult.rows[0]);
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ error: 'Failed to get settings' });
  }
});

// Update user settings
usersRouter.patch('/settings', async (req: AuthRequest, res: Response) => {
  try {
    const settingsSchema = z.object({
      emailNotifications: z.boolean().optional(),
      pushNotifications: z.boolean().optional(),
      weeklyDigest: z.boolean().optional(),
      profileVisibility: z.enum(['private', 'family', 'public']).optional(),
      shareAssessmentResults: z.boolean().optional(),
      aiChatEnabled: z.boolean().optional(),
      preferredAiModel: z.enum(['gemini', 'chatgpt', 'auto']).optional(),
      theme: z.enum(['light', 'dark', 'system']).optional(),
      language: z.enum(['en', 'mi']).optional(),
    });

    const data = settingsSchema.parse(req.body);

    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    const fieldMap: Record<string, string> = {
      emailNotifications: 'email_notifications',
      pushNotifications: 'push_notifications',
      weeklyDigest: 'weekly_digest',
      profileVisibility: 'profile_visibility',
      shareAssessmentResults: 'share_assessment_results',
      aiChatEnabled: 'ai_chat_enabled',
      preferredAiModel: 'preferred_ai_model',
      theme: 'theme',
      language: 'language',
    };

    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined && fieldMap[key]) {
        updates.push(`${fieldMap[key]} = $${paramIndex++}`);
        values.push(value);
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }

    updates.push('updated_at = NOW()');
    values.push(req.user!.id);

    const result = await query(
      `UPDATE user_settings SET ${updates.join(', ')} WHERE user_id = $${paramIndex} RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      // Settings don't exist, create them
      values.pop(); // Remove userId from end
      const insertResult = await query(
        `INSERT INTO user_settings (user_id) VALUES ($1) RETURNING *`,
        [req.user!.id]
      );
      return res.json(insertResult.rows[0]);
    }

    res.json(result.rows[0]);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

// Delete account
usersRouter.delete('/account', async (req: AuthRequest, res: Response) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ error: 'Password is required to delete account' });
    }

    // Verify password
    const bcrypt = await import('bcrypt');
    const userResult = await query(
      'SELECT password_hash FROM users WHERE id = $1',
      [req.user!.id]
    );

    const validPassword = await bcrypt.compare(password, userResult.rows[0].password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Incorrect password' });
    }

    // Soft delete - deactivate account
    await query(
      `UPDATE users SET is_active = false, email = email || '_deleted_' || id, updated_at = NOW() WHERE id = $1`,
      [req.user!.id]
    );

    res.clearCookie('token');
    res.json({ success: true, message: 'Account deleted' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

// Export user data (GDPR compliance)
usersRouter.get('/export', async (req: AuthRequest, res: Response) => {
  try {
    // Get all user data
    const userData = await query(
      'SELECT id, email, name, account_type, created_at, updated_at FROM users WHERE id = $1',
      [req.user!.id]
    );

    const settings = await query(
      'SELECT * FROM user_settings WHERE user_id = $1',
      [req.user!.id]
    );

    const profiles = await query(
      'SELECT * FROM student_profiles WHERE user_id = $1 OR parent_id = $1',
      [req.user!.id]
    );

    const referrals = await query(
      'SELECT * FROM user_referrals WHERE user_id = $1',
      [req.user!.id]
    );

    const subscriptions = await query(
      'SELECT id, tier, status, current_period_start, current_period_end, created_at FROM subscriptions WHERE user_id = $1',
      [req.user!.id]
    );

    res.json({
      exportDate: new Date().toISOString(),
      user: userData.rows[0],
      settings: settings.rows[0],
      studentProfiles: profiles.rows,
      referralProfile: referrals.rows[0],
      subscriptions: subscriptions.rows,
    });
  } catch (error) {
    console.error('Export data error:', error);
    res.status(500).json({ error: 'Failed to export data' });
  }
});
