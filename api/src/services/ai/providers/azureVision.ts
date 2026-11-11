import type { ProviderCallResult, ProviderConfig } from "../types.js";

interface AzureVisionChatCompletion {
  choices?: Array<{ message?: { content?: string } }>;
}

type AzureVisionContent =
  | string
  | Array<
      | { type: "text"; text: string }
      | { type: "image_url"; image_url: { url: string } }
    >;

interface AzureVisionMessage {
  role: "system" | "user" | "assistant";
  content: AzureVisionContent;
}

function buildAzureFoundryUrl(baseUrl: string, model: string): { url: string; includeModel: boolean } {
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");

  if (normalizedBaseUrl.includes("/openai/v1")) {
    return {
      url: `${normalizedBaseUrl}/chat/completions`,
      includeModel: true,
    };
  }

  const apiVersion = process.env.AZURE_FOUNDRY_API_VERSION || "2024-12-01-preview";
  return {
    url: `${normalizedBaseUrl}/openai/deployments/${encodeURIComponent(model)}/chat/completions?api-version=${encodeURIComponent(apiVersion)}`,
    includeModel: false,
  };
}

export async function callAzureVision(
  config: ProviderConfig,
  systemPrompt: string,
  userPrompt: string,
  imageBase64: string,
): Promise<ProviderCallResult> {
  const apiKey = process.env.AZURE_FOUNDRY_API_KEY;
  const baseUrl = process.env.AZURE_FOUNDRY_BASE_URL;
  const model = config.model || process.env.AZURE_FOUNDRY_VISION_MODEL || "DeepSeek-V4-Pro";

  if (!apiKey || !baseUrl) {
    throw new Error("Azure Foundry Vision not configured");
  }

  const imagePayload = imageBase64.includes(",")
    ? imageBase64.split(",").pop() || imageBase64
    : imageBase64;

  const messages: AzureVisionMessage[] = [
    { role: "system", content: systemPrompt },
    {
      role: "user",
      content: [
        { type: "text", text: userPrompt },
        {
          type: "image_url",
          image_url: {
            url: `data:image/jpeg;base64,${imagePayload}`,
          },
        },
      ],
    },
  ];

  const endpoint = buildAzureFoundryUrl(baseUrl, model);
  const requestBody: Record<string, unknown> = {
    messages,
    max_tokens: config.maxTokens,
    temperature: config.temperature,
  };

  if (endpoint.includeModel) {
    requestBody.model = model;
  }

  const res = await fetch(endpoint.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify(requestBody),
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => "");
    throw new Error(`Azure Foundry Vision error: ${res.status}${errorText ? ` ${errorText}` : ""}`);
  }

  const data = (await res.json()) as AzureVisionChatCompletion;
  const text = data.choices?.[0]?.message?.content ?? "";
  return { text, raw: data };
}

