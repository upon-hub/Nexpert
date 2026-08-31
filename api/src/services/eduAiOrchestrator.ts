/**
 * Compatibility shim. The AI orchestrator was split into ./ai/* modules so
 * each provider, the circuit breaker, and token accounting can be reasoned
 * about independently. Existing imports of `./eduAiOrchestrator` continue to
 * work via these re-exports.
 */
export type {
  EduAIRequest,
  EduAIResponse,
  EduCostTier,
  EduProviderName,
  EduTaskType,
  StudentContext,
  TokenUsage,
} from './ai/types.js';

export {
  handleChatRequest,
  handleStrategicPlanRequest,
  handleAssessmentRecommendationsRequest,
} from './ai/orchestrator.js';
