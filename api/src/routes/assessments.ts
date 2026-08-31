import { Router, Response } from 'express';
import { z } from 'zod';
import { query } from '../config/database.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { applyDynamicUpdate } from '../db/queries.js';
import { STUDENT_PROFILES_FIELD_MAP, STUDENT_PROFILE_JSON_FIELDS, toCamelRow } from '../db/fieldMaps.js';
import { computeCurriculumFit, type Curriculum } from '../services/curriculumFitEngine.js';

export const assessmentsRouter = Router();

// All routes require authentication
assessmentsRouter.use(authenticateToken);

/**
 * Verify the authenticated user owns the given student profile.
 * Returns the profile row (with current assessment_profile) or null.
 */
async function getOwnedProfile(profileId: string, userId: string) {
  const result = await query(
    `SELECT * FROM student_profiles
     WHERE id = $1 AND (user_id = $2 OR parent_id = $2)`,
    [profileId, userId],
  );
  return result.rows[0] ?? null;
}

// ---------------------------------------------------------------------------
// Canonical question catalogs used for server-side validation.
// These mirror the client-side `services/assessmentService.ts` definitions so
// the API can reject malformed payloads without trusting the client blindly.
// ---------------------------------------------------------------------------
const RIASEC_CATEGORIES = new Set(['R', 'I', 'A', 'S', 'E', 'C']);
const RIASEC_QUESTION_IDS = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]);

const TAHATU_QUESTION_IDS = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

// POST /api/profiles/:profileId/assessment — save assessment results
assessmentsRouter.post('/:profileId/assessment', async (req: AuthRequest, res: Response) => {
  try {
    const { profileId } = req.params;

    const profile = await getOwnedProfile(profileId, req.user!.id);
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const assessmentSchema = z.object({
      riasecAnswers: z.record(z.number(), z.number().min(0).max(5)).optional(),
      tahatuAnswers: z.record(z.number(), z.number().min(0).max(5)).optional(),
      results: z.object({
        riasec: z.object({
          scores: z.object({
            R: z.number(),
            I: z.number(),
            A: z.number(),
            S: z.number(),
            E: z.number(),
            C: z.number(),
          }),
          topThree: z.string(),
          code: z.string(),
          completedAt: z.union([z.string(), z.date()]),
        }).optional(),
        tahatu: z.object({
          interestCategories: z.array(z.string()),
          topInterests: z.array(z.string()),
          careerPathways: z.array(z.string()),
          completedAt: z.union([z.string(), z.date()]),
        }).optional(),
        aiRecommendations: z.object({
          suggestedUniversities: z.array(z.string()),
          suggestedMajors: z.array(z.string()),
          careerMatches: z.array(z.string()),
          reasoning: z.string(),
        }).optional(),
      }).passthrough(),
    });

    const data = assessmentSchema.parse(req.body);

    // --- Validate submitted answers against the canonical question set ---
    if (data.riasecAnswers) {
      for (const id of Object.keys(data.riasecAnswers)) {
        const numId = Number(id);
        if (!RIASEC_QUESTION_IDS.has(numId)) {
          return res.status(400).json({ error: `Unknown RIASEC question id: ${id}` });
        }
      }
      // Require at least one answer — an empty payload is not a real submission.
      if (Object.keys(data.riasecAnswers).length === 0) {
        return res.status(400).json({ error: 'riasecAnswers cannot be empty' });
      }
    }

    if (data.tahatuAnswers) {
      for (const id of Object.keys(data.tahatuAnswers)) {
        const numId = Number(id);
        if (!TAHATU_QUESTION_IDS.has(numId)) {
          return res.status(400).json({ error: `Unknown Tahatu question id: ${id}` });
        }
      }
      if (Object.keys(data.tahatuAnswers).length === 0) {
        return res.status(400).json({ error: 'tahatuAnswers cannot be empty' });
      }
    }

    if (!data.riasecAnswers && !data.tahatuAnswers) {
      return res.status(400).json({ error: 'At least one assessment (riasec or tahatu) must be provided' });
    }

    // Merge any existing assessment_profile so partial submissions (e.g. only
    // RIASEC, then a later Tahatu) don't clobber previously saved results.
    const previousProfile = profile.assessment_profile ?? {};
    const newResults = data.results;

    // Recompute derived RIASEC fields server-side if raw answers were supplied,
    // so we don't blindly trust client-computed scores.
    let computedRiasec = newResults.riasec;
    if (data.riasecAnswers) {
      const scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
      for (const [id, val] of Object.entries(data.riasecAnswers)) {
        // Map id -> category using the canonical RIASEC table (mirrors
        // services/assessmentService.ts). The category for each id is fixed.
        const category = RIASEC_CATEGORY_BY_ID[Number(id)];
        if (category && RIASEC_CATEGORIES.has(category)) {
          scores[category] += val;
        }
      }
      const sorted = (Object.entries(scores) as [string, number][])
        .sort(([, a], [, b]) => b - a)
        .map(([code]) => code);
      computedRiasec = {
        scores,
        topThree: sorted.slice(0, 3).join(''),
        code: sorted.join(''),
        completedAt: new Date().toISOString(),
      };
    }

    const assessmentProfile = {
      ...previousProfile,
      ...newResults,
      riasec: computedRiasec ?? previousProfile.riasec,
      tahatu: newResults.tahatu ?? previousProfile.tahatu,
      // Preserve aiRecommendations from the client payload, falling back to
      // any previously stored value.
      aiRecommendations: newResults.aiRecommendations ?? previousProfile.aiRecommendations,
    };

    // Persist assessment_profile + assessment_completed onto student_profiles.
    const updateResult = await applyDynamicUpdate({
      table: 'student_profiles',
      fields: {
        assessmentProfile,
        assessmentCompleted: true,
      },
      fieldMap: STUDENT_PROFILES_FIELD_MAP,
      jsonFields: STUDENT_PROFILE_JSON_FIELDS,
      whereSql: 'id = ?',
      whereValues: [profileId],
    });

    if (!updateResult) {
      return res.status(500).json({ error: 'Failed to persist assessment' });
    }

    const updatedRow = updateResult.rows[0];

    // Record a profile revision so the assessment shows up in history.
    const revisionCountResult = await query(
      'SELECT COUNT(*) as count FROM profile_revisions WHERE student_id = $1',
      [profileId],
    );
    const revisionNumber = parseInt(revisionCountResult.rows[0].count, 10) + 1;

    const changes = [
      {
        field: 'assessmentProfile',
        oldValue: previousProfile,
        newValue: assessmentProfile,
      },
      {
        field: 'assessmentCompleted',
        oldValue: profile.assessment_completed,
        newValue: true,
      },
    ];

    await query(
      `INSERT INTO profile_revisions (student_id, revision_number, changed_by, changes, snapshot)
       VALUES ($1, $2, $3, $4, $5)`,
      [profileId, revisionNumber, req.user!.id, JSON.stringify(changes), JSON.stringify(updatedRow)],
    );

    res.status(201).json({
      success: true,
      assessmentProfile,
      assessmentCompleted: true,
      profile: toCamelRow(updatedRow),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    console.error('Save assessment error:', error);
    res.status(500).json({ error: 'Failed to save assessment' });
  }
});

// GET /api/profiles/:profileId/assessment — retrieve latest assessment results
assessmentsRouter.get('/:profileId/assessment', async (req: AuthRequest, res: Response) => {
  try {
    const { profileId } = req.params;

    const profile = await getOwnedProfile(profileId, req.user!.id);
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json({
      assessmentProfile: profile.assessment_profile ?? null,
      assessmentCompleted: profile.assessment_completed ?? false,
      assessmentDate: profile.updated_at ?? null,
    });
  } catch (error) {
    console.error('Get assessment error:', error);
    res.status(500).json({ error: 'Failed to retrieve assessment' });
  }
});

// GET /api/profiles/:profileId/assessment/history — assessment revision history
assessmentsRouter.get('/:profileId/assessment/history', async (req: AuthRequest, res: Response) => {
  try {
    const { profileId } = req.params;

    const profile = await getOwnedProfile(profileId, req.user!.id);
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    // Profile revisions store a full snapshot of the profile row; filter to
    // those whose `changes` touched assessment fields so callers get a clean
    // assessment-only timeline.
    const result = await query(
      `SELECT pr.id, pr.revision_number, pr.changed_by, pr.changes, pr.snapshot, pr.created_at,
              u.name as changed_by_name
       FROM profile_revisions pr
       LEFT JOIN users u ON pr.changed_by = u.id
       WHERE pr.student_id = $1
       ORDER BY pr.revision_number DESC`,
      [profileId],
    );

    const assessmentRevisions = result.rows
      .filter((rev: any) => {
        if (!Array.isArray(rev.changes)) return false;
        return rev.changes.some((c: any) =>
          c?.field === 'assessmentProfile' || c?.field === 'assessmentCompleted',
        );
      })
      .map((row: any) => {
        const camel = toCamelRow<Record<string, unknown>>(row);
        if (camel.snapshot && typeof camel.snapshot === 'object') {
          camel.snapshot = toCamelRow(camel.snapshot as Record<string, unknown>);
        }
        return camel;
      });

    res.json(assessmentRevisions);
  } catch (error) {
    console.error('Get assessment history error:', error);
    res.status(500).json({ error: 'Failed to retrieve assessment history' });
  }
});

// POST /:profileId/curriculum-fit — recompute NCEA/IB/Cambridge suitability
// from the profile's own stored data (curriculum, year level, RIASEC results,
// performance metrics, sports, accelerated subjects) and persist it. No
// client-submitted answers — this is a derived view, not a new assessment.
assessmentsRouter.post('/:profileId/curriculum-fit', async (req: AuthRequest, res: Response) => {
  try {
    const { profileId } = req.params;

    const profile = await getOwnedProfile(profileId, req.user!.id);
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const curriculum = profile.curriculum as Curriculum;
    if (!curriculum || !['NCEA', 'IB', 'Cambridge'].includes(curriculum)) {
      return res.status(400).json({ error: 'Profile has no valid curriculum set' });
    }
    if (profile.current_year_level === null || profile.current_year_level === undefined) {
      return res.status(400).json({ error: 'Profile has no current year level set' });
    }

    const performanceMetrics = profile.performance_metrics ?? {};
    const riasecScores = profile.assessment_profile?.riasec?.scores ?? null;

    const result = computeCurriculumFit({
      current_curriculum: curriculum,
      current_year_level: profile.current_year_level,
      riasec_scores: riasecScores,
      performance: {
        ncea_rank_score: performanceMetrics.nceaRankScore ?? null,
        ib_points: performanceMetrics.ibPoints ?? null,
        ucas_points: performanceMetrics.ucasPoints ?? null,
      },
      extracurricular_commitment_count: Array.isArray(profile.sports) ? profile.sports.length : 0,
      accelerated_subjects_count: Array.isArray(profile.accelerated_subjects) ? profile.accelerated_subjects.length : 0,
    });

    const previousProfile = profile.assessment_profile ?? {};
    const assessmentProfile = {
      ...previousProfile,
      curriculumFit: result,
    };

    const updateResult = await applyDynamicUpdate({
      table: 'student_profiles',
      fields: { assessmentProfile },
      fieldMap: STUDENT_PROFILES_FIELD_MAP,
      jsonFields: STUDENT_PROFILE_JSON_FIELDS,
      whereSql: 'id = ?',
      whereValues: [profileId],
    });

    if (!updateResult) {
      return res.status(500).json({ error: 'Failed to persist curriculum fit' });
    }

    res.status(200).json({ success: true, curriculumFit: result });
  } catch (error) {
    console.error('Compute curriculum fit error:', error);
    res.status(500).json({ error: 'Failed to compute curriculum fit' });
  }
});

// GET /:profileId/curriculum-fit — retrieve the last computed curriculum fit
assessmentsRouter.get('/:profileId/curriculum-fit', async (req: AuthRequest, res: Response) => {
  try {
    const { profileId } = req.params;

    const profile = await getOwnedProfile(profileId, req.user!.id);
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json({ curriculumFit: profile.assessment_profile?.curriculumFit ?? null });
  } catch (error) {
    console.error('Get curriculum fit error:', error);
    res.status(500).json({ error: 'Failed to retrieve curriculum fit' });
  }
});

// ---------------------------------------------------------------------------
// Canonical RIASEC question id -> category mapping (mirrors
// services/assessmentService.ts RIASEC_QUESTIONS). Centralised here so the
// server can recompute scores without importing frontend service code.
// ---------------------------------------------------------------------------
const RIASEC_CATEGORY_BY_ID: Record<number, 'R' | 'I' | 'A' | 'S' | 'E' | 'C'> = {
  1: 'R',
  2: 'I',
  3: 'A',
  4: 'S',
  5: 'E',
  6: 'C',
  7: 'R',
  8: 'I',
  9: 'A',
  10: 'S',
  11: 'E',
  12: 'C',
  13: 'R',
  14: 'I',
  15: 'A',
  16: 'S',
  17: 'E',
  18: 'C',
};
