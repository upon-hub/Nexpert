import Anthropic from '@anthropic-ai/sdk';
import type { ProviderCallResult, ProviderConfig } from '../types.js';

/**
 * Claude provider via the official @anthropic-ai/sdk. The system prompt is
 * marked with `cache_control: { type: 'ephemeral' }` so multi-turn chats
 * within a 5-minute window pay ~10% of the input-token price for the cached
 * portion (large win for the long Nexpert system prompt).
 */

let _client: Anthropic | null = null;

function getClient(): Anthropic {
  if (_client) return _client;
  const apiKey = process.env.CLAUDE_API_KEY;
  if (!apiKey) {
    throw new Error('Claude API key not configured');
  }
  _client = new Anthropic({ apiKey });
  return _client;
}

export async function callClaude(
  config: ProviderConfig,
  systemPrompt: string,
  message: string,
  history: { role: 'user' | 'assistant'; text: string }[] = [],
): Promise<ProviderCallResult> {
  const client = getClient();

  const messages: Anthropic.MessageParam[] = [
    ...history.map((h) => ({
      role: h.role,
      content: h.text,
    })),
    { role: 'user' as const, content: message },
  ];

  const response = await client.messages.create({
    model: config.model,
    max_tokens: config.maxTokens,
    temperature: config.temperature,
    system: [
      {
        type: 'text',
        text: systemPrompt,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages,
  });

  const firstBlock = response.content[0];
  const text = firstBlock && firstBlock.type === 'text' ? firstBlock.text : '';
  return { text, raw: response };
}
