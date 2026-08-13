/**
 * Counsellor routes for the MVP demo.
 *   POST   /api/counsellor/login              - email + password -> opaque token
 *   POST   /api/counsellor/logout             - invalidate token
 *   GET    /api/counsellor/me                 - current counsellor + assigned schools
 *   GET    /api/counsellor/schools/:id/cohort - full cohort view (all students, all doors)
 *   GET    /api/counsellor/students/:id       - student detail incl. door history
 *   POST   /api/counsellor/students/:id/parent-brief - AI parent meeting brief
 */
import express from 'express';
import { pool } from '../config/database.js';
import bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { hashSecret } from '../lib/crypto.js';
import { authenticateCounsellor, type CounsellorRequest } from '../middleware/counsellorAuth.js';
import { getCohortForSchool, getStudentDetail } from '../services/cohortService.js';
import { generateParentBrief } from '../services/parentBriefService.js';

export const counsellorRouter = express.Router();

const SESSION_TTL_HOURS = 24 * 7; // a week is fine for the demo
const SESSION_TTL_MS = SESSION_TTL_HOURS * 3600 * 1000;

/**
 * The token is still returned in the JSON body for tooling/scripts, but the
 * browser client never reads or stores it — the httpOnly cookie is what's
 * actually sent back on later requests, so a stolen JS context can't read the
 * session out of localStorage.
 */
function setCounsellorCookie(res: express.Response, token: string): void {
  res.cookie('counsellor_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_TTL_MS,
  });
}

// ---- Login ----
counsellorRouter.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    const r = await pool.query(
      `SELECT id, email, password_hash, name, title, is_demo, is_active
       FROM counsellor_users WHERE LOWER(email) = LOWER($1)`,
      [email]
    );
    if (r.rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
    const user = r.rows[0];
    if (!user.is_active) return res.status(403).json({ error: 'Account disabled' });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    // Only the hash is stored: a database read cannot be replayed as a session.
    const token = randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + SESSION_TTL_MS);
    await pool.query(
      `INSERT INTO counsellor_sessions (token, counsellor_id, expires_at)
       VALUES ($1, $2, $3)`,
      [hashSecret(token), user.id, expires]
    );
    await pool.query(`UPDATE counsellor_users SET last_login_at = NOW() WHERE id = $1`, [user.id]);

    setCounsellorCookie(res, token);

    res.json({
      token,
      counsellor: {
        id: user.id,
        email: user.email,
        name: user.name,
        title: user.title,
        is_demo: user.is_demo,
      },
      expires_at: expires.toISOString(),
    });
  } catch (e) {
    console.error('counsellor login error:', e);
    res.status(500).json({ error: 'Login failed' });
  }
});

// ---- Logout ----
counsellorRouter.post('/logout', authenticateCounsellor, async (req: CounsellorRequest, res) => {
  const authHeader = req.headers['authorization'];
  const token = (authHeader && authHeader.split(' ')[1]) || req.cookies?.counsellor_token;
  if (token) {
    await pool.query(`DELETE FROM counsellor_sessions WHERE token = $1`, [hashSecret(token)]);
  }
  res.clearCookie('counsellor_token');
  res.json({ ok: true });
});

// ---- Me + schools ----
counsellorRouter.get('/me', authenticateCounsellor, async (req: CounsellorRequest, res) => {
  try {
    const schools = await pool.query(
      `SELECT s.id, s.name, s.country, s.region, s.decile, s.student_count, s.is_demo, csa.role
       FROM counsellor_school_assignments csa
       JOIN schools s ON s.id = csa.school_id
       WHERE csa.counsellor_id = $1
       ORDER BY s.name`,
      [req.counsellor!.id]
    );

    res.json({
      counsellor: req.counsellor,
      schools: schools.rows,
    });
  } catch (e) {
    console.error('counsellor me error:', e);
    res.status(500).json({ error: 'Failed to load counsellor profile' });
  }
});

// ---- Cohort ----
counsellorRouter.get('/schools/:schoolId/cohort', authenticateCounsellor, async (req: CounsellorRequest, res) => {
  const { schoolId } = req.params;

  try {
    // Authorisation: counsellor must be assigned to this school
    const auth = await pool.query(
      `SELECT 1 FROM counsellor_school_assignments WHERE counsellor_id = $1 AND school_id = $2`,
      [req.counsellor!.id, schoolId]
    );
    if (auth.rows.length === 0) {
      return res.status(403).json({ error: 'Not assigned to this school' });
    }

    const cohort = await getCohortForSchool(schoolId);
    res.json(cohort);
  } catch (e) {
    console.error('cohort error:', e);
    res.status(500).json({ error: 'Failed to load cohort' });
  }
});

// ---- Student detail ----
counsellorRouter.get('/students/:studentId', authenticateCounsellor, async (req: CounsellorRequest, res) => {
  const { studentId } = req.params;

  try {
    // Authorisation: student must belong to a school assigned to counsellor
    const auth = await pool.query(
      `SELECT 1
         FROM student_profiles sp
         JOIN counsellor_school_assignments csa ON csa.school_id = sp.demo_school_id
        WHERE sp.id = $1 AND csa.counsellor_id = $2`,
      [studentId, req.counsellor!.id]
    );
    if (auth.rows.length === 0) {
      return res.status(403).json({ error: 'Not authorised for this student' });
    }

    const detail = await getStudentDetail(studentId);
    res.json(detail);
  } catch (e) {
    console.error('student detail error:', e);
    res.status(500).json({ error: 'Failed to load student detail' });
  }
});

// ---- Parent meeting brief ----
counsellorRouter.post('/students/:studentId/parent-brief', authenticateCounsellor, async (req: CounsellorRequest, res) => {
  const { studentId } = req.params;

  try {
    const auth = await pool.query(
      `SELECT 1
         FROM student_profiles sp
         JOIN counsellor_school_assignments csa ON csa.school_id = sp.demo_school_id
        WHERE sp.id = $1 AND csa.counsellor_id = $2`,
      [studentId, req.counsellor!.id]
    );
    if (auth.rows.length === 0) {
      return res.status(403).json({ error: 'Not authorised for this student' });
    }

    const detail = await getStudentDetail(studentId);

    const brief = await generateParentBrief({
      student: {
        name: detail.student.name,
        year_level: detail.student.year_level,
        curriculum: detail.student.curriculum,
        projected_ncea_rank_score: detail.student.projected_ncea_rank_score,
        projected_ib_points: detail.student.projected_ib_points,
        projected_cie_ucas_points: detail.student.projected_cie_ucas_points,
        subjects: detail.student.subjects,
        strong_subjects: detail.student.strong_subjects,
      },
      doors: detail.doors.map(d => ({
        display_name: d.display_name,
        short_label: d.short_label,
        status: d.status,
        trajectory: d.trajectory,
        rationale: d.rationale,
        gap_summary: d.gap_summary,
      })),
    });

    res.json(brief);
  } catch (e) {
    console.error('parent brief error:', e);
    res.status(500).json({ error: 'Failed to generate brief' });
  }
});
