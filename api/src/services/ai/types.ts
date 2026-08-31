export type EduTaskType = 'strategic_plan' | 'chat' | 'assessment_recommendations';
export type EduCostTier = 'BASIC' | 'PREMIUM';
export type EduProviderName = 'gemini' | 'openai' | 'azure_openai' | 'claude';

export interface StudentContext {
  age?: number;
  school?: string;
  schoolType?: string;
  yearLevel?: number;
  curriculum?: string;
  language?: string;
  profileSummary?: string;
}

export interface EduAIRequest {
  userId: string;
  taskType: EduTaskType;
  feature: 'strategic_plan' | 'chat' | 'assessment_recommendations';
  message?: string;
  history?: { role: 'user' | 'assistant'; text: string }[];
  profile?: Record<string, any>;
  studentContext?: StudentContext;
  costTier?: EduCostTier;
}

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  model: string;
  provider: EduProviderName;
  promptVersion: string;
  /** Optional: USD cost. Populated by tokenUsage.ts pricing table when known. */
  costEstimateUsd?: number | null;
}

export interface EduAIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  tokenUsage?: TokenUsage;
  provider?: EduProviderName;
  model?: string;
}

export interface ProviderConfig {
  name: EduProviderName;
  model: string;
  maxTokens: number;
  temperature: number;
  supportsJson: boolean;
}

export interface ProviderCallResult {
  text: string;
  raw: unknown;
}
