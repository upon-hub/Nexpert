import {
  AI_DEFAULT_MAX_TOKENS,
  AI_DEFAULT_TEMPERATURE,
} from "../../../config/constants.js";
import type {
  EduProviderName,
  ProviderCallResult,
  ProviderConfig,
} from "../types.js";
import { callGeminiText } from "./gemini.js";
import { callOpenAI } from "./openai.js";
import { callAzureOpenAI } from "./azure.js";
import { callAzureVision } from "./azureVision.js";
import { callClaude } from "./claude.js";

export const VISION_MODEL = process.env.AZURE_FOUNDRY_VISION_MODEL || "DeepSeek-V4-Pro";

export const PROVIDERS: Record<EduProviderName, ProviderConfig> = {
  gemini: {
    name: "gemini",
    model: process.env.GEMINI_CHAT_MODEL || "gemini-2.0-flash",
    maxTokens: AI_DEFAULT_MAX_TOKENS,
    temperature: AI_DEFAULT_TEMPERATURE,
    supportsJson: true,
  },
  openai: {
    name: "openai",
    model: process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini",
    maxTokens: AI_DEFAULT_MAX_TOKENS,
    temperature: AI_DEFAULT_TEMPERATURE,
    supportsJson: true,
  },
  azure_openai: {
    name: "azure_openai",
    model:
      process.env.AZURE_FOUNDRY_CHAT_MODEL ||
      process.env.AZURE_OPENAI_DEPLOYMENT ||
      "DeepSeek-V4-Pro",
    maxTokens: AI_DEFAULT_MAX_TOKENS,
    temperature: AI_DEFAULT_TEMPERATURE,
    supportsJson: true,
  },
  claude: {
    name: "claude",
    model: process.env.CLAUDE_MODEL || "claude-haiku-4-5-20251001",
    maxTokens: AI_DEFAULT_MAX_TOKENS,
    temperature: AI_DEFAULT_TEMPERATURE,
    supportsJson: true,
  },
};

const VISION_PROVIDER_CONFIG: ProviderConfig = {
  name: "azure_openai",
  model: VISION_MODEL,
  maxTokens: AI_DEFAULT_MAX_TOKENS,
  temperature: AI_DEFAULT_TEMPERATURE,
  supportsJson: false,
};

export interface DispatchInput {
  provider: EduProviderName;
  systemPrompt: string;
  message: string;
  history: { role: "user" | "assistant"; text: string }[];
  config?: ProviderConfig;
}

export async function callVision(
  systemPrompt: string,
  userPrompt: string,
  imageBase64: string,
): Promise<ProviderCallResult> {
  return callAzureVision(VISION_PROVIDER_CONFIG, systemPrompt, userPrompt, imageBase64);
}

export async function dispatchToProvider(
  input: DispatchInput,
): Promise<ProviderCallResult> {
  const cfg = input.config || PROVIDERS[input.provider];
  switch (input.provider) {
    case "gemini":
      return callGeminiText(cfg, input.systemPrompt, input.message, input.history);
    case "openai":
      return callOpenAI(cfg, input.systemPrompt, input.message, input.history);
    case "azure_openai":
      return callAzureOpenAI(cfg, input.systemPrompt, input.message, input.history);
    case "claude":
      return callClaude(cfg, input.systemPrompt, input.message, input.history);
  }
}
