/**
 * Counsellor API client — talks to /api/counsellor/* on the backend.
 */
// VITE_API_URL by project convention may include a trailing /api — strip it so
// our paths (which already start with /api/counsellor/...) build cleanly.
const RAW_API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3001';
const API_BASE = RAW_API_BASE.replace(/\/api\/?$/, '');

export type DoorStatus = 'OPEN' | 'NARROWING' | 'CLOSED' | 'EFFECTIVELY_CLOSED';
export type DoorTrajectory = 'STABLE' | 'AT_RISK' | 'BEHIND' | 'IMPROVING';
export type Curriculum = 'NCEA' | 'IB' | 'Cambridge';

export interface CohortStudent {
  id: string;
  name: string;
  year_level: number;
  curriculum: Curriculum;
  projected_ncea_rank_score: number | null;
  projected_ib_points: number | null;
  projected_cie_ucas_points: number | null;
  doors: Array<{
    door_id: string;
    status: DoorStatus;
    trajectory: DoorTrajectory;
    rationale: string;
    gap_summary: any;
  }>;
  worst_status: DoorStatus;
  worst_trajectory: DoorTrajectory;
  open_count: number;
  at_risk_count: number;
  closed_count: number;
}

export interface CohortSummary {
  school_id: string;
  school_name: string;
  total_students: number;
  by_status: {
    AT_RISK: number;
    NARROWING: number;
    STABLE: number;
    EFFECTIVELY_CLOSED: number;
  };
  students: CohortStudent[];
}

export interface SchoolAssignment {
  id: string;
  name: string;
  country: string;
  region: string | null;
  decile: number | null;
  student_count: number | null;
  is_demo: boolean;
  role: string;
}

export interface CounsellorMe {
  counsellor: {
    id: string; email: string; name: string; title: string | null; is_demo: boolean;
  };
  schools: SchoolAssignment[];
}

export interface StudentDetail {
  student: {
    id: string;
    name: string;
    age: number | null;
    year_level: number;
    curriculum: Curriculum;
    school: string;
    interests: string[];
    projected_ncea_rank_score: number | null;
    projected_ib_points: number | null;
    projected_cie_ucas_points: number | null;
    subjects: string[];
    strong_subjects: string[];
    admission_tests: Array<{ test_type: string; raw_score: number | null; percentile: number | null; band: string | null }>;
  };
  doors: Array<{
    door_id: string;
    display_name: string;
    short_label: string;
    country: string;
    status: DoorStatus;
    trajectory: DoorTrajectory;
    rationale: string;
    gap_summary: any;
  }>;
  history: Array<{ door_id: string; status: string; trajectory: string; snapshot_date: string }>;
}

export interface ParentBrief {
  key_points: string[];
  recommendation: string;
  generated_by: 'azure' | 'fallback';
  generated_at: string;
}

/**
 * Auth is carried by the httpOnly `counsellor_token` cookie the API sets on
 * login (separate from the consumer session cookie, per the counsellor
 * surface's isolated auth model). Not read from or written to localStorage —
 * see apiClient.ts for why that matters.
 */
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers, credentials: 'include' });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try { const j = await res.json(); msg = j.error || msg; } catch {}
    throw new Error(msg);
  }
  return res.json();
}

export const counsellorApi = {
  logout: async () => {
    try { await request('/api/counsellor/logout', { method: 'POST' }); } catch {}
  },
  async login(email: string, password: string) {
    return request<{ token: string; counsellor: any }>(
      '/api/counsellor/login',
      { method: 'POST', body: JSON.stringify({ email, password }) }
    );
  },
  me: () => request<CounsellorMe>('/api/counsellor/me'),
  cohort: (schoolId: string) => request<CohortSummary>(`/api/counsellor/schools/${schoolId}/cohort`),
  studentDetail: (studentId: string) => request<StudentDetail>(`/api/counsellor/students/${studentId}`),
  parentBrief: (studentId: string) =>
    request<ParentBrief>(`/api/counsellor/students/${studentId}/parent-brief`, { method: 'POST' }),
};
