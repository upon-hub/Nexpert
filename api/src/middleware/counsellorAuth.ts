/**
 * Counsellor auth middleware — opaque token-based.
 * Tokens are issued at login and stored in counsellor_sessions; this middleware
 * verifies + extends expiry on each request.
 */
import { Request, Response, NextFunction } from 'express';
import { pool } from '../config/database.js';
import { hashSecret } from '../lib/crypto.js';

export interface CounsellorUser {
  id: string;
  email: string;
  name: string;
  title: string | null;
  is_demo: boolean;
}

export interface CounsellorRequest extends Request {
  counsellor?: CounsellorUser;
}

export async function authenticateCounsellor(
  req: CounsellorRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers['authorization'];
  const token = (authHeader && authHeader.split(' ')[1]) || req.cookies?.counsellor_token;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const result = await pool.query(
      `SELECT cu.id, cu.email, cu.name, cu.title, cu.is_demo, cs.expires_at
       FROM counsellor_sessions cs
       JOIN counsellor_users cu ON cu.id = cs.counsellor_id
       WHERE cs.token = $1`,
      [hashSecret(token)]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid session token' });
    }

    const row = result.rows[0];
    if (new Date(row.expires_at) < new Date()) {
      return res.status(401).json({ error: 'Session expired' });
    }

    req.counsellor = {
      id: row.id,
      email: row.email,
      name: row.name,
      title: row.title,
      is_demo: row.is_demo,
    };

    next();
  } catch (error) {
    console.error('Counsellor auth error:', error);
    return res.status(500).json({ error: 'Auth check failed' });
  }
}
