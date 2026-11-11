import { Router, Response } from 'express';
import { z } from 'zod';
import { query } from '../config/database.js';
import { authenticateToken, AuthRequest, requireTier } from '../middleware/auth.js';
import { TIER_LIMITS } from '../config/stripe.js';
import { applyDynamicUpdate } from '../db/queries.js';
import { STUDENT_PROFILES_FIELD_MAP, STUDENT_PROFILE_JSON_FIELDS, toCamelRow, toCamelRows } from '../db/fieldMaps.js';
import { getConsumerDoors, saveDoorsInput } from '../services/consumerDoorsService.js';

export const profilesRouter = Router();

// All routes require authentication
profilesRouter.use(authenticateToken);

// Doors — deterministic readiness engine (consumer-facing)
profilesRouter.get('/:id/doors', async (req: AuthRequest, res: Response) => {
  try {
    const doors = await getConsumerDoors(req.params.id, req.user!.id);
    res.json(doors);
  } catch (error: any) {
    if (error?.message === 'Profile not found') {
      return res.status(404).json({ error: 'Profile not found' });
    }
    console.error('Get doors error:', error);
    res.status(500).json({ error: 'Failed to compute doors' });
  }
});

profilesRouter.put('/:id/doors', async (req: AuthRequest, res: Response) => {
  try {
    const doors = await saveDoorsInput(req.params.id, req.user!.id, req.body);
    res.json(doors);
  } catch (error: any) {
    if (error?.message === 'Profile not found') {
      return res.status(404).json({ error: 'Profile not found' });
    }
    console.error('Save doors input error:', error);
    res.status(500).json({ error: 'Failed to save doors input' });
  }
});

// Get all student profiles for current user
profilesRouter.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const result = await query(
      `SELECT * FROM student_profiles
       WHERE user_id = $1 OR parent_id = $1
       ORDER BY created_at DESC`,
      [req.user!.id]
    );

    res.json(toCamelRows(result.rows));
  } catch (error) {
    console.error('Get profiles error:', error);
    res.status(500).json({ error: 'Failed to get profiles' });
  }
});

// Get single student profile
profilesRouter.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await query(
      `SELECT * FROM student_profiles
       WHERE id = $1 AND (user_id = $2 OR parent_id = $2)`,
      [id, req.user!.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json(toCamelRow(result.rows[0]));
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
});

// Create student profile
profilesRouter.post('/', async (req: AuthRequest, res: Response) => {
  try {
    // Check profile limits based on subscription tier
    const tier = req.user!.subscriptionTier;
    const limits = tier === 'family' ? TIER_LIMITS.family :
      tier === 'premium' ? TIER_LIMITS.premium : TIER_LIMITS.free;

    const countResult = await query(
      'SELECT COUNT(*) as count FROM student_profiles WHERE user_id = $1 OR parent_id = $1',
      [req.user!.id]
    );

    const currentCount = parseInt(countResult.rows[0].count);

    if (limits.maxProfiles !== -1 && currentCount >= limits.maxProfiles) {
      return res.status(403).json({
        error: 'Profile limit reached',
        limit: limits.maxProfiles,
        upgradeUrl: '/pricing',
      });
    }

    const profileSchema = z.object({
      name: z.string().min(1),
      age: z.number().min(5).max(25).optional(),
      school: z.string().optional(),
      schoolId: z.string().optional(),
      curriculum: z.enum(['NCEA', 'IB', 'Cambridge']).optional().default('NCEA'),
      currentYearLevel: z.number().min(1).max(13).optional(),
      targetYearLevel: z.number().min(1).max(13).optional(),
      sports: z.array(z.string()).optional().default([]),
      interests: z.array(z.string()).optional().default([]),
      degreeTarget: z.string().optional(),
      majorTarget: z.string().optional(),
      acceleratedSubjects: z.array(z.string()).optional().default([]),
      profileColor: z.enum(['blue', 'rose', 'emerald', 'amber', 'indigo', 'slate']).optional().default('blue'),
      targetUniversities: z.array(z.string()).optional().default([]),
    });

    const data = profileSchema.parse(req.body);

    const result = await query(
      `INSERT INTO student_profiles (
        user_id, parent_id, name, age, school, school_id, curriculum,
        current_year_level, target_year_level, sports, interests,
        degree_target, major_target, accelerated_subjects, profile_color, target_universities
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING *`,
      [
        req.user!.id,
        req.user!.accountType === 'parent' ? req.user!.id : null,
        data.name,
        data.age,
        data.school,
        data.schoolId,
        data.curriculum,
        data.currentYearLevel,
        data.targetYearLevel,
        data.sports,
        data.interests,
        data.degreeTarget,
        data.majorTarget,
        data.acceleratedSubjects,
        data.profileColor,
        data.targetUniversities,
      ]
    );

    res.status(201).json(toCamelRow(result.rows[0]));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    console.error('Create profile error:', error);
    res.status(500).json({ error: 'Failed to create profile' });
  }
});

// Update student profile
profilesRouter.patch('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Verify ownership
    const existingResult = await query(
      'SELECT * FROM student_profiles WHERE id = $1 AND (user_id = $2 OR parent_id = $2)',
      [id, req.user!.id]
    );

    if (existingResult.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const existing = existingResult.rows[0];

    const updateSchema = z.object({
      name: z.string().min(1).optional(),
      age: z.number().min(5).max(25).optional(),
      school: z.string().optional(),
      schoolId: z.string().optional(),
      curriculum: z.enum(['NCEA', 'IB', 'Cambridge']).optional(),
      currentYearLevel: z.number().min(1).max(13).optional(),
      targetYearLevel: z.number().min(1).max(13).optional(),
      sports: z.array(z.string()).optional(),
      interests: z.array(z.string()).optional(),
      degreeTarget: z.string().optional(),
      majorTarget: z.string().optional(),
      acceleratedSubjects: z.array(z.string()).optional(),
      profileColor: z.enum(['blue', 'rose', 'emerald', 'amber', 'indigo', 'slate']).optional(),
      targetUniversities: z.array(z.string()).optional(),
      schoolReportSummary: z.string().optional(),
      schoolReport: z.object({}).passthrough().optional(),
      assessmentProfile: z.object({}).passthrough().optional(),
      assessmentCompleted: z.boolean().optional(),
      performanceMetrics: z.object({}).passthrough().optional(),
    });

    const data = updateSchema.parse(req.body);

    // Compute the change-set for the revision history before issuing the update.
    const changes: { field: string; oldValue: any; newValue: any }[] = [];
    for (const [key, value] of Object.entries(data)) {
      if (value === undefined || !STUDENT_PROFILES_FIELD_MAP[key]) continue;
      const column = STUDENT_PROFILES_FIELD_MAP[key];
      const oldValue = existing[column.replace(/_([a-z])/g, (g) => g[1].toUpperCase())];
      if (JSON.stringify(oldValue) !== JSON.stringify(value)) {
        changes.push({ field: key, oldValue, newValue: value });
      }
    }

    const result = await applyDynamicUpdate({
      table: 'student_profiles',
      fields: data,
      fieldMap: STUDENT_PROFILES_FIELD_MAP,
      jsonFields: STUDENT_PROFILE_JSON_FIELDS,
      whereSql: 'id = ?',
      whereValues: [id],
    });

    if (!result) {
      return res.status(400).json({ error: 'No updates provided' });
    }

    // Create revision if there were changes
    if (changes.length > 0) {
      const revisionCountResult = await query(
        'SELECT COUNT(*) as count FROM profile_revisions WHERE student_id = $1',
        [id]
      );
      const revisionNumber = parseInt(revisionCountResult.rows[0].count) + 1;

      await query(
        `INSERT INTO profile_revisions (student_id, revision_number, changed_by, changes, snapshot)
         VALUES ($1, $2, $3, $4, $5)`,
        [id, revisionNumber, req.user!.id, JSON.stringify(changes), JSON.stringify(result.rows[0])]
      );
    }

    res.json(toCamelRow(result.rows[0]));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Delete student profile
profilesRouter.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await query(
      `DELETE FROM student_profiles
       WHERE id = $1 AND (user_id = $2 OR parent_id = $2)
       RETURNING id`,
      [id, req.user!.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Delete profile error:', error);
    res.status(500).json({ error: 'Failed to delete profile' });
  }
});

// Get profile revision history
profilesRouter.get('/:id/history', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Verify ownership
    const profileResult = await query(
      'SELECT id FROM student_profiles WHERE id = $1 AND (user_id = $2 OR parent_id = $2)',
      [id, req.user!.id]
    );

    if (profileResult.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const result = await query(
      `SELECT pr.*, u.name as changed_by_name
       FROM profile_revisions pr
       LEFT JOIN users u ON pr.changed_by = u.id
       WHERE pr.student_id = $1
       ORDER BY pr.revision_number DESC`,
      [id]
    );

    const revisions = result.rows.map((row) => {
      const camel = toCamelRow<Record<string, unknown>>(row);
      if (camel.snapshot && typeof camel.snapshot === 'object') {
        camel.snapshot = toCamelRow(camel.snapshot as Record<string, unknown>);
      }
      return camel;
    });

    res.json(revisions);
  } catch (error) {
    console.error('Get profile history error:', error);
    res.status(500).json({ error: 'Failed to get profile history' });
  }
});

// Restore profile to a specific revision
profilesRouter.post('/:id/restore/:revisionId', requireTier('premium'), async (req: AuthRequest, res: Response) => {
  try {
    const { id, revisionId } = req.params;

    // Verify ownership
    const profileResult = await query(
      'SELECT id FROM student_profiles WHERE id = $1 AND (user_id = $2 OR parent_id = $2)',
      [id, req.user!.id]
    );

    if (profileResult.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    // Get revision
    const revisionResult = await query(
      'SELECT snapshot FROM profile_revisions WHERE id = $1 AND student_id = $2',
      [revisionId, id]
    );

    if (revisionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Revision not found' });
    }

    const snapshot = revisionResult.rows[0].snapshot;

    // Restore profile (excluding id, user_id, parent_id, created_at)
    const result = await query(
      `UPDATE student_profiles SET
        name = $1, age = $2, school = $3, school_id = $4, curriculum = $5,
        current_year_level = $6, target_year_level = $7, sports = $8, interests = $9,
        degree_target = $10, major_target = $11, accelerated_subjects = $12,
        profile_color = $13, target_universities = $14, school_report_summary = $15,
        school_report = $16, assessment_profile = $17, assessment_completed = $18,
        performance_metrics = $19, updated_at = NOW(), last_reviewed_at = NOW()
       WHERE id = $20
       RETURNING *`,
      [
        snapshot.name,
        snapshot.age,
        snapshot.school,
        snapshot.school_id,
        snapshot.curriculum,
        snapshot.current_year_level,
        snapshot.target_year_level,
        snapshot.sports,
        snapshot.interests,
        snapshot.degree_target,
        snapshot.major_target,
        snapshot.accelerated_subjects,
        snapshot.profile_color,
        snapshot.target_universities,
        snapshot.school_report_summary,
        snapshot.school_report,
        snapshot.assessment_profile,
        snapshot.assessment_completed,
        snapshot.performance_metrics,
        id,
      ]
    );

    res.json(toCamelRow(result.rows[0]));
  } catch (error) {
    console.error('Restore profile error:', error);
    res.status(500).json({ error: 'Failed to restore profile' });
  }
});
