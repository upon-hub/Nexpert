import type { ProviderCallResult, ProviderConfig } from '../types.js';

interface AzureResponsesPayload {
  output_text?: string;
  output?: Array<{
    type?: string;
    content?: Array<{ type?: string; text?: string }>;
  }>;
}

interface AzureChatCompletion {
  choices?: Array<{ message?: { content?: string } }>;
}

function endpointIsFoundryV1(endpoint: string): boolean {
  return endpoint.includes('/openai/v1') || endpoint.endsWith('.services.ai.azure.com');
}

function extractResponsesText(data: AzureResponsesPayload): string {
  if (data.output_text) return data.output_text;

  let text = '';
  for (const item of data.output || []) {
    for (const content of item.content || []) {
      if (content.text) text += content.text;
    }
  }
  return text;
}

function transcript(
  systemPrompt: string,
  message: string,
  history: { role: 'user' | 'assistant'; text: string }[] = [],
): string {
  return [
    `system: ${systemPrompt}`,
    ...history.map((h) => `${h.role}: ${h.text}`),
    `user: ${message}`,
  ].join('\n\n');
}

export async function callAzureOpenAI(
  config: ProviderConfig,
  systemPrompt: string,
  message: string,
  history: { role: 'user' | 'assistant'; text: string }[] = [],
): Promise<ProviderCallResult> {
  const apiKey = process.env.AZURE_OPENAI_API_KEY || process.env.AZURE_FOUNDRY_API_KEY;
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT || process.env.AZURE_FOUNDRY_BASE_URL;
  const apiVersion = process.env.AZURE_OPENAI_API_VERSION || '2024-02-15-preview';
  if (!apiKey || !endpoint) {
    throw new Error('Azure OpenAI / Foundry not configured');
  }

  // Azure AI Foundry unified endpoint (services.ai.azure.com/openai/v1) uses the
  // OpenAI-compatible Responses API for GPT-5.x models. This is the AU East setup
  // used for DeepSeek-V4-Pro / Kimi / GLM.
  if (endpointIsFoundryV1(endpoint)) {
    const base = endpoint.replace(/\/$/, '');
    const isChatModel = /deepseek|kimi|glm|qwen/i.test(config.model);
    if (isChatModel) {
      const chatMessages = [
        { role: 'system', content: systemPrompt },
        ...history.map((h) => ({ role: h.role, content: h.text })),
        { role: 'user', content: message },
      ];
      const chatRes = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'api-key': apiKey },
        body: JSON.stringify({ model: config.model, messages: chatMessages, max_tokens: config.maxTokens, temperature: config.temperature }),
      });
      if (!chatRes.ok) {
        const chatBody = await chatRes.text();
        throw new Error(`Azure Foundry error: ${chatRes.status} ${chatBody.slice(0, 200)}`);
      }
      const chatData = (await chatRes.json()) as AzureChatCompletion;
      return { text: chatData.choices?.[0]?.message?.content ?? '', raw: chatData };
    }
    const res = await fetch(`${base}/responses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        model: config.model,
        instructions: systemPrompt,
        input: transcript(systemPrompt, message, history),
        max_output_tokens: config.maxTokens,
        temperature: config.temperature,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Azure Foundry error: ${res.status} ${body.slice(0, 200)}`);
    }

    const data = (await res.json()) as AzureResponsesPayload;
    return { text: extractResponsesText(data), raw: data };
  }

  // Classic Azure OpenAI deployment endpoint fallback.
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
