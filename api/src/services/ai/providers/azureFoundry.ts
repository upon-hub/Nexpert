import type { ProviderCallResult } from '../types.js';

interface AzureFoundryChatCompletion {
  choices?: Array<{ message?: { content?: string } }>;
}

export interface AzureFoundryChatConfig {
  model: string;
  maxTokens?: number;
  temperature?: number;
}

interface AzureFoundryMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

function buildAzureFoundryUrl(baseUrl: string, model: string): { url: string; includeModel: boolean } {
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, '');

  if (normalizedBaseUrl.includes('/openai/v1')) {
    return {
      url: `${normalizedBaseUrl}/chat/completions`,
      includeModel: true,
    };
  }

  const apiVersion = process.env.AZURE_FOUNDRY_API_VERSION || '2024-12-01-preview';
  return {
    url: `${normalizedBaseUrl}/openai/deployments/${encodeURIComponent(model)}/chat/completions?api-version=${encodeURIComponent(apiVersion)}`,
    includeModel: false,
  };
}

export async function callAzureFoundryChat(
  config: AzureFoundryChatConfig,
  systemPrompt: string,
  message: string,
  history: { role: 'user' | 'assistant'; text: string }[] = [],
): Promise<ProviderCallResult> {
  const apiKey = process.env.AZURE_FOUNDRY_API_KEY;
  const baseUrl = process.env.AZURE_FOUNDRY_BASE_URL;
  const model = config.model;

  if (!apiKey || !baseUrl) {
    throw new Error('Azure Foundry not configured');
  }

  const messages: AzureFoundryMessage[] = [];
  if (systemPrompt.trim()) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  messages.push(...history.map((h) => ({ role: h.role, content: h.text })));
  messages.push({ role: 'user', content: message });

  const endpoint = buildAzureFoundryUrl(baseUrl, model);
  const requestBody: Record<string, unknown> = {
    messages,
    max_tokens: config.maxTokens ?? 2048,
    temperature: config.temperature ?? 0.2,
  };

  if (endpoint.includeModel) {
    requestBody.model = model;
  }

  const res = await fetch(endpoint.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify(requestBody),
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => '');
    throw new Error(`Azure Foundry error: ${res.status}${errorText ? ` ${errorText}` : ''}`);
  }

  const data = (await res.json()) as AzureFoundryChatCompletion;
  const text = data.choices?.[0]?.message?.content ?? '';
  return { text, raw: data };
}
