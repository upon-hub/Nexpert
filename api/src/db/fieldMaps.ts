/**
 * camelCase API field -> snake_case DB column mappings.
 * Centralized so route handlers and dynamic update helpers share one source of truth.
 */

export type FieldMap = Record<string, string>;

export const USERS_FIELD_MAP: FieldMap = {
  name: 'name',
  avatarUrl: 'avatar_url',
};

export const USER_SETTINGS_FIELD_MAP: FieldMap = {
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

export const STUDENT_PROFILES_FIELD_MAP: FieldMap = {
  name: 'name',
  age: 'age',
  school: 'school',
  schoolId: 'school_id',
  curriculum: 'curriculum',
  currentYearLevel: 'current_year_level',
  targetYearLevel: 'target_year_level',
  sports: 'sports',
  interests: 'interests',
  degreeTarget: 'degree_target',
  majorTarget: 'major_target',
  acceleratedSubjects: 'accelerated_subjects',
  profileColor: 'profile_color',
  targetUniversities: 'target_universities',
  schoolReportSummary: 'school_report_summary',
  schoolReport: 'school_report',
  assessmentProfile: 'assessment_profile',
  assessmentCompleted: 'assessment_completed',
  performanceMetrics: 'performance_metrics',
};

// Profile fields whose values are objects and must be JSON.stringify'd before insert/update.
export const STUDENT_PROFILE_JSON_FIELDS = new Set([
  'schoolReport',
  'assessmentProfile',
  'performanceMetrics',
]);

/**
 * Shallow snake_case -> camelCase key transform for a single DB row. Only
 * top-level keys are converted — JSONB columns (assessment_profile,
 * performance_metrics, school_report) already store camelCase internally
 * from JSON.stringify'd frontend objects, so recursing into their values
 * would incorrectly mangle them.
 */
export function toCamelRow<T = Record<string, unknown>>(row: Record<string, unknown>): T {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    const camelKey = key.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());
    out[camelKey] = value;
  }
  return out as T;
}

export function toCamelRows<T = Record<string, unknown>>(rows: Record<string, unknown>[]): T[] {
  return rows.map((row) => toCamelRow<T>(row));
}

export const COUPONS_UPDATE_FIELD_MAP: FieldMap = {
  description: 'description',
  maxRedemptions: 'max_redemptions',
  validUntil: 'valid_until',
  isActive: 'is_active',
};

export const PRIVACY_SETTINGS_FIELD_MAP: FieldMap = {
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
