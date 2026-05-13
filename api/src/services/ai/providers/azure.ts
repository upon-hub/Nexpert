import type { ProviderCallResult, ProviderConfig } from '../types.js';

interface AzureChatCompletion {
  choices?: Array<{ message?: { content?: string } }>;
}

export async function callAzureOpenAI(
  config: ProviderConfig,
  systemPrompt: string,
  message: string,
  history: { role: 'user' | 'assistant'; text: string }[] = [],
): Promise<ProviderCallResult> {
  const apiKey = process.env.AZURE_OPENAI_API_KEY;
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const apiVersion = process.env.AZURE_OPENAI_API_VERSION || '2024-02-15-preview';
  if (!apiKey || !endpoint) {
    throw new Error('Azure OpenAI not configured');
  }

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.map((h) => ({ role: h.role, content: h.text })),
    { role: 'user', content: message },
  ];

  const url = `${endpoint}/openai/deployments/${config.model}/chat/completions?api-version=${apiVersion}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify({
      messages,
      max_tokens: config.maxTokens,
      temperature: config.temperature,
    }),
  });

  if (!res.ok) {
    throw new Error(`Azure OpenAI error: ${res.status}`);
  }

  const data = (await res.json()) as AzureChatCompletion;
  const text = data.choices?.[0]?.message?.content ?? '';
  return { text, raw: data };
}
