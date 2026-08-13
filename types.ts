
export type CurriculumType = 'NCEA' | 'IB' | 'Cambridge';

export type LearningPath = 'traditional' | 'emerging' | 'hybrid' | 'exploring';
// traditional: University-focused path (for parents/students who value traditional education)
// emerging: Skills-focused path (for students who prefer alternative paths)
// hybrid: Combination of university + skills (best of both worlds)
// exploring: Not sure yet, need to discover

// Achievement categories for extracurricular competencies
export type AchievementCategory = 
  | 'music'           // Music/instrument achievements
  | 'sports'          // Sports achievements
  | 'academy'         // Academic competitions (debate, math olympiad, etc.)
  | 'debate'          // Debate competitions
  | 'award'           // Awards (Duke of Edinburgh, citizenship, etc.)
  | 'leadership'      // Leadership roles
  | 'culture'         // Cultural activities
  | 'communication'   // Communication/human skills
  | 'volunteer'       // Volunteer work
  | 'other';          // Other achievements

// Achievement level/rank
export type AchievementLevel = 
  | 'beginner' | 'intermediate' | 'advanced' | 'expert'
  | 'bronze' | 'silver' | 'gold' | 'platinum'
  | 'local' | 'regional' | 'national' | 'international'
  | 'participant' | 'finalist' | 'winner' | 'champion'
  | string; // For custom levels (e.g., "Grade 8", "Level 3")

// Achievement interface
export interface Achievement {
  id: string;
  category: AchievementCategory;
  title: string;
  description?: string;
  level?: AchievementLevel;
  year: number; // Year achieved
  organization?: string; // Awarding organization
  verification?: string; // Evidence/verification (certificate number, etc.)
  relevanceScore?: number; // 0-100, calculated based on target degree/university
}

export interface NCEAStandard {
  number: string;
  title: string;
  credits: number;
  assessment: 'Internal' | 'External';
  difficulty: 'Achieved' | 'Merit' | 'Excellence';
  description: string;
}

export interface SubjectModule {
  id: string;
  name: string;
  code: string;
  level: string;
  standards: NCEAStandard[];
  rationale: string;
}

export interface TermFocus {
  term: number;
  academicFocus: string;
  sportFocus: string;
  keyDates: string[];
}

export interface YearPlan {
  year: number;
  calendarYear: number;
  qualification: string;
  focus: string;
  modules: SubjectModule[];
}

export interface Pathway {
  type: string;
  suitabilityScore: number;
  description: string;
  universityEntrySummary: string;
  pros: string[];
  cons: string[];
  years: YearPlan[];
}

export interface UniversityGoal {
  id: string;
  name: string;
  degree: string;
  location: string;
  color: string;
  logoInitials: string;
  qsRank?: string;
  conversionRate?: string;
  strengths?: string[];
  requirements: {
    nceaText: string;
    ibText: string;
    atarText?: string;
    prerequisites: string[];
  };
  pathways: Pathway[];
}

export interface StudentProfile {
  id: string;
  parentId: string;
  name: string;
  age: number;
  school: string;
  schoolId?: string; // Link to School database
  curriculum: CurriculumType;
  currentYearLevel: number; 
  targetYearLevel: number; 
  sports: string[];
  interests: string[];
  degreeTarget?: string;
  majorTarget?: string;
  acceleratedSubjects: string[]; 
  profileColor: 'blue' | 'rose' | 'emerald' | 'amber' | 'indigo' | 'slate';
  schoolReportSummary?: string;
  schoolReport?: SchoolReport; // Parsed school report
  detectedCurriculum?: CurriculumType; // Auto-detected from report
  performanceMetrics?: {
    nceaRankScore?: number;
    ibPoints?: number;
    cambridgeGrades?: string[];
    ucasPoints?: number;
  };
  targetUniversities: string[];
  // NEW: Learning Path Selection (for risk balance between traditional and emerging paths)
  learningPath?: LearningPath; // 'traditional' | 'emerging' | 'hybrid' | 'exploring'
  pathSelectedAt?: Date | string; // When path was selected
  pathChangedAt?: Date | string; // If path was changed
  // NEW: Comprehensive achievements and competencies
  achievements?: Achievement[];
  // NEW: Specific achievement categories (for quick access - computed from achievements)
  musicAchievements?: Achievement[];      // Filtered from achievements
  sportsAchievements?: Achievement[];     // Filtered from achievements
  awards?: Achievement[];                 // Duke of Edinburgh, citizenship, etc.
  leadershipRoles?: Achievement[];       // Leadership positions
  culturalActivities?: Achievement[];     // Cultural achievements
  // NEW: Skill levels (structured)
  skillLevels?: {
    music?: {
      instruments: Array<{
        instrument: string; // e.g., "Piano", "Violin"
        grade?: string;     // e.g., "Grade 8", "ABRSM 7"
        level: AchievementLevel;
      }>;
    };
    communication?: {
      publicSpeaking?: AchievementLevel;
      debate?: AchievementLevel;
      writing?: AchievementLevel;
    };
    leadership?: {
      roles: Array<{
        role: string;      // e.g., "Student Council President"
        organization: string;
        year: number;
      }>;
    };
  };
  createdAt?: Date | string;
  updatedAt?: Date | string;
  lastReviewedAt?: Date | string;
  assessmentProfile?: AssessmentProfile;
  assessmentCompleted?: boolean;
}

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  passwordHash: string; // In production, this should be hashed
  accountType: 'parent' | 'student';
  createdAt: Date | string;
  lastLoginAt?: Date | string;
  isActive: boolean;
}

export interface UserSession {
  userId: string;
  accountType: 'parent' | 'student';
  parentId?: string; // If parent account
  expiresAt: Date | string;
  createdAt: Date | string;
}

export interface ProfileRevision {
  id: string;
  studentId: string;
  revisionNumber: number;
  createdAt: Date | string;
  changedBy: string; // userId
  changes: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  snapshot: StudentProfile; // Full profile snapshot
}

export interface ParentProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface ScheduleItem {
  time: string;
  activity: string;
  type: 'Academic' | 'Sport' | 'Recovery' | 'Social';
  intensity: 'High' | 'Medium' | 'Low';
}

export interface AIResponse {
  strategicAnalysis: string;
  universityGoals: UniversityGoal[];
  termPlan: TermFocus[];
  year12TermPlan: TermFocus[];
  weeklySchedule: {
    termFocus: string;
    days: { name: string; items: ScheduleItem[] }[];
  };
}

export interface RIASECResults {
  scores: {
    R: number; // Realistic
    I: number; // Investigative
    A: number; // Artistic
    S: number; // Social
    E: number; // Enterprising
    C: number; // Conventional
  };
  topThree: string; // e.g., "IAS"
  code: string; // Full 6-letter code ordered by score
  completedAt: Date | string;
}

export interface TahatuResults {
  interestCategories: string[];
  topInterests: string[];
  careerPathways: string[];
  completedAt: Date | string;
}

export interface AssessmentProfile {
  riasec?: RIASECResults;
  tahatu?: TahatuResults;
  aiRecommendations?: {
    suggestedUniversities: string[];
    suggestedMajors: string[];
    careerMatches: string[];
    reasoning: string;
  };
}

// Phase 2: School Database Types
export interface School {
  id: string;
  name: string;
  location: string;
  region: string;
  type: 'Public' | 'Private' | 'Integrated';
  curricula: CurriculumType[]; // ['NCEA', 'IB', 'Cambridge'] or combinations
  ranking?: number; // Top 50 ranking if applicable
  rankingMovement?: string; // e.g., "+1", "-2", "New"
  strengths?: string[]; // e.g., ['STEM', 'Arts', 'Sports']
  website?: string;
  notes?: string; // Additional info about curriculum offerings
  openDay?: {
    url: string;
    note?: string;
  };
  lastVerified?: string; // ISO date string, e.g. "2026-03-01"
  sourceUrl?: string; // Primary verification URL
}

export interface SubjectResult {
  subjectName: string;
  level: string; // e.g., "Level 1", "HL", "AS Level"
  grade?: string; // e.g., "Excellence", "7", "A*"
  credits?: number; // For NCEA
  standards?: NCEAStandard[]; // For NCEA
  assessmentType?: 'Internal' | 'External' | 'Coursework' | 'Exam';
}

export interface SchoolReport {
  studentId: string;
  schoolId: string;
  reportDate: Date | string;
  yearLevel: number;
  curriculum: CurriculumType;
  subjects: SubjectResult[];
  overallPerformance?: {
    nceaRankScore?: number;
    ibPoints?: number;
    cambridgeGrades?: string[];
    ucasPoints?: number;
  };
  rawText?: string; // Original report text
  parsedAt: Date | string;
}

// Phase 3: Enhanced University & Curriculum Types
export interface CurriculumRequirement {
  ncea: {
    rankScore: string; // e.g., "260 Rank Score"
    specificRequirements: string[]; // e.g., ["14 credits Calculus", "14 credits Physics"]
    approvedSubjects: string[];
    literacyNumeracy: boolean;
  };
  ib: {
    points: string; // e.g., "33 Points"
    hlRequirements: string[]; // e.g., ["Mathematics HL", "Physics HL"]
    slRequirements: string[];
    tokEE: string; // e.g., "No E grade"
    cas: boolean;
  };
  cambridge: {
    ucasPoints: string; // e.g., "120 UCAS points"
    aLevels: string[]; // e.g., ["Mathematics A-Level", "Physics A-Level"]
    asLevels: string[];
    specificGrades: Record<string, string>; // e.g., {"Mathematics": "A", "Physics": "B"}
  };
  effortLevel: {
    ncea: 'Low' | 'Medium' | 'High' | 'Very High';
    ib: 'Low' | 'Medium' | 'High' | 'Very High';
    cambridge: 'Low' | 'Medium' | 'High' | 'Very High';
  };
}

export interface SubjectRecommendation {
  subject: string;
  level: string; // e.g., "Level 3", "HL", "A-Level"
  priority: 'Essential' | 'Highly Recommended' | 'Beneficial' | 'Optional';
  reason: string;
  opportunityCost: {
    ifNotTaken: string[]; // Degrees/majors that become unavailable
    effortLevel: 'Low' | 'Medium' | 'High';
    alternatives: string[]; // Alternative subjects
  };
  alternatives?: {
    subject: string;
    tradeOff: string; // What you gain/lose
    effortDifference: string;
  }[];
}

export interface OpportunityCostAnalysis {
  currentPath: {
    subjects: string[];
    availableDegrees: string[];
    effortLevel: string;
  };
  alternativePaths: {
    subjects: string[];
    availableDegrees: string[];
    effortLevel: string;
    tradeOffs: {
      gain: string[];
      lose: string[];
      effortChange: string;
    };
  }[];
  recommendation: {
    optimalPath: string[];
    reasoning: string;
    effortVsReward: string;
  };
}

// User Settings & Preferences
export interface UserSettings {
  id: string;
  userId: string;

  // Notification Preferences
  emailNotifications: boolean;
  pushNotifications: boolean;
  weeklyDigest: boolean;

  // Privacy Settings
  profileVisibility: 'private' | 'family' | 'public';
  shareAssessmentResults: boolean;

  // AI Preferences
  aiChatEnabled: boolean;
  preferredAiModel: 'gemini' | 'chatgpt' | 'auto';

  // Display Settings
  theme: 'light' | 'dark' | 'system';
  // 'en' = English (default); 'mi' = Te Reo Māori. NOTE: 'mi' is type-only as
  // of 2026-05; locales/mi.json does not yet exist, so selecting it falls back
  // to English at runtime. Do not remove the value — the DB enum accepts it
  // and existing rows may carry it; ship the locale before exposing in UI.
  language: 'en' | 'mi';

  // Subscription
  subscriptionTier: 'free' | 'premium' | 'family';
  subscriptionStatus: 'active' | 'cancelled' | 'expired' | 'trial';

  createdAt: Date | string;
  updatedAt: Date | string;
}

// Subscription Types
export type SubscriptionTier = 'free' | 'premium' | 'family';

export interface Subscription {
  id: string;
  userId: string;
  tier: SubscriptionTier;
  status: 'active' | 'cancelled' | 'expired' | 'trial' | 'past_due';
  stripeSubscriptionId?: string;
  currentPeriodStart?: Date | string;
  currentPeriodEnd?: Date | string;
  cancelAtPeriodEnd?: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  interval: 'year' | 'month' | 'forever';
  priceId?: string;
  features: string[];
  popular?: boolean;
}

export interface SubscriptionStatus {
  tier: SubscriptionTier;
  status: 'active' | 'cancelled' | 'expired' | 'trial' | 'past_due';
  currentPeriodStart?: Date | string;
  currentPeriodEnd?: Date | string;
  cancelAtPeriodEnd?: boolean;
  limits: {
    maxProfiles: number;
    aiRequestsPerDay: number;
    historyDays: number;
  };
}

// Referral Types
export type ReferralTier = 'starter' | 'advocate' | 'champion' | 'ambassador';

export interface ReferralTierInfo {
  tier: ReferralTier;
  discountPercentage: number;
  rewardMonths: number;
  rewardType: string;
  nextTier: string | null;
  conversionsToNextTier: number;
}

export interface ReferralProfile {
  id: string;
  userId: string;
  referralCode: string;
  currentTier: ReferralTier;
  totalClicks: number;
  totalSignups: number;
  totalConversions: number;
  freeMonthsEarned: number;
  totalRewardsEarned: number;
  isAmbassador: boolean;
  referralUrl: string;
  tierInfo: ReferralTierInfo;
}

export interface ReferralActivity {
  id: string;
  status: 'clicked' | 'signed_up' | 'subscribed' | 'rewarded';
  referredName: string | null;
  clickedAt?: Date | string;
  signedUpAt?: Date | string;
  subscribedAt?: Date | string;
  rewardMonths?: number;
  createdAt: Date | string;
}

export interface ReferralTierConfig {
  name: string;
  id: ReferralTier;
  minConversions: number;
  maxConversions: number | null;
  newUserDiscount: number;
  referrerReward: string;
  effectiveValue: string;
  badge?: boolean;
}

export interface ShareContent {
  referralUrl: string;
  referralCode: string;
  discountPercentage: number;
  messages: {
    whatsapp: string;
    email: {
      subject: string;
      body: string;
    };
    twitter: string;
    generic: string;
  };
}

// Coupon Types
export interface Coupon {
  id: string;
  code: string;
  description?: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  discountDisplay: string;
  validForProducts?: string[];
  maxRedemptions?: number;
  currentRedemptions?: number;
  validFrom?: Date | string;
  validUntil?: Date | string;
  isActive: boolean;
  stripeCouponId?: string;
}

export interface CouponValidation {
  valid: boolean;
  code: string;
  description?: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  discountDisplay: string;
  validUntil?: Date | string;
  stripeCouponId?: string;
}

// Auth Types
export type UserRole = 'user' | 'support' | 'admin' | 'superadmin';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  accountType: 'parent' | 'student';
  subscriptionTier: SubscriptionTier;
  emailVerified: boolean;
  avatarUrl?: string;
  referralCode?: string;
  role?: UserRole;
  mfaEnabled?: boolean;
  /** True when the current session passed a second factor. */
  mfaVerified?: boolean;
  createdAt: Date | string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  accountType: 'parent' | 'student';
  referralCode?: string;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
  referralCode?: string;
}

/**
 * Login is two-step when the account has a second factor: the first call
 * returns a short-lived challenge instead of a session.
 */
export interface MfaChallengeResponse {
  mfaRequired: true;
  mfaToken: string;
  rememberMe?: boolean;
}

export type LoginResult = AuthResponse | MfaChallengeResponse;

export function isMfaChallenge(result: LoginResult): result is MfaChallengeResponse {
  return (result as MfaChallengeResponse).mfaRequired === true;
}

export interface MfaStatus {
  enabled: boolean;
  pendingEnrolment: boolean;
  confirmedAt: string | null;
  lastUsedAt: string | null;
  backupCodesRemaining: number;
}

// Invoice Types
export interface Invoice {
  id: string;
  number: string;
  amount: number;
  currency: string;
  status: string;
  date: string;
  pdfUrl?: string;
  hostedUrl?: string;
}

// AI Chat Types
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date | string;
  model?: 'gemini' | 'chatgpt';
}

export interface ChatSession {
  id: string;
  userId: string;
  studentProfileId?: string;
  messages: ChatMessage[];
  model: 'gemini' | 'chatgpt';
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface AIChatConfig {
  gemini: {
    enabled: boolean;
    model: string;
    maxTokens: number;
    temperature: number;
  };
  chatgpt: {
    enabled: boolean;
    model: string;
    maxTokens: number;
    temperature: number;
  };
  rateLimit: {
    free: number;      // requests per day
    premium: number;   // requests per day
    family: number;    // requests per day
  };
}

// Quick Self Test Types
export interface QuickSelfTestQuestion {
  id: string;
  category: 'interests' | 'skills' | 'values' | 'personality';
  question: string;
  options: {
    value: string;
    label: string;
    score: number;
  }[];
}

export interface QuickSelfTestResults {
  userId: string;
  responses: {
    questionId: string;
    selectedValue: string;
    score: number;
  }[];
  summary: {
    topInterests: string[];
    topSkills: string[];
    topValues: string[];
    personalityTraits: string[];
  };
  suggestedCareerPaths: string[];
  completedAt: Date | string;
}

// Enhanced University Types for Complete Database
export interface UniversityFaculty {
  id: string;
  name: string;
  description: string;
  degrees: string[]; // degree IDs
}

export interface EnhancedDegree {
  id: string;
  name: string;
  type: 'Undergraduate' | 'Postgraduate' | 'Diploma' | 'Certificate';
  duration: string;
  facultyId: string;
  description: string;
  majors: EnhancedMajor[];
  requirements: {
    ncea: {
      rankScore: number;
      literacyCredits: number;
      numeracyCredits: number;
      specificSubjects: string[];
      ueRequired: boolean;
    };
    ib: {
      minimumPoints: number;
      hlSubjects: string[];
      slSubjects: string[];
      minimumHLScore?: number;
    };
    cambridge: {
      ucasPoints: number;
      aLevels: string[];
      asLevels: string[];
      minimumGrades: Record<string, string>;
    };
    atar?: number;
  };
  careerOutcomes: string[];
  salaryRange?: {
    entry: string;
    mid: string;
    senior: string;
  };
}

export interface EnhancedMajor {
  id: string;
  name: string;
  description: string;
  careerPaths: string[];
  keySubjects: string[];
  relatedMajors: string[];
}

export interface EnhancedUniversity {
  id: string;
  name: string;
  shortName: string;
  country: 'NZ' | 'AU';
  location: string;
  state?: string; // For AU universities
  qsRank: number;
  qsRankDisplay: string;
  website: string;
  logoUrl?: string;
  color: string;
  logoInitials: string;
  founded: number;
  studentCount: number;
  internationalStudentPercentage: number;
  faculties: UniversityFaculty[];
  degrees: EnhancedDegree[];
  strengths: string[];
  campuses: string[];
  scholarships: {
    name: string;
    value: string;
    eligibility: string;
  }[];
  openDay?: {
    url: string;
    note?: string;
  };
  lastVerified?: string; // ISO date string, e.g. "2026-03-01"
  sourceUrl?: string; // Primary verification URL
  applicationDeadlines: {
    domestic: string;
    international: string;
  };
}
