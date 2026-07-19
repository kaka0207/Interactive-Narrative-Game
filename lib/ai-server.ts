import { getStoredAiRuntimeConfig } from "@/lib/local-database";

export const DEFAULT_AI_BASE_URL = "http://127.0.0.1:1234/v1";
export const DEFAULT_AI_MODEL = "google/gemma-4-12b-qat";
export const DEFAULT_MIN_OUTPUT_TOKENS = 512;

export interface AiMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AiRuntimeConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export function getAiRuntimeConfig(): AiRuntimeConfig {
  const stored = getStoredAiRuntimeConfig();
  if (stored) return stored;
  return {
    baseUrl: (process.env.AI_BASE_URL || DEFAULT_AI_BASE_URL).replace(/\/$/, ""),
    model: process.env.AI_MODEL || DEFAULT_AI_MODEL,
    apiKey: process.env.AI_API_KEY || "local",
  };
}

function authorizationHeader(apiKey: string): Record<string, string> {
  return apiKey ? { Authorization: `Bearer ${apiKey}` } : {};
}

export async function callCompatibleAi(messages: AiMessage[], options?: { maxTokens?: number; temperature?: number }) {
  const { baseUrl, model, apiKey } = getAiRuntimeConfig();
  const timeoutMs = Number(process.env.AI_TIMEOUT_MS || 30000);
  const configuredMinimum = Number(process.env.AI_MIN_OUTPUT_TOKENS || DEFAULT_MIN_OUTPUT_TOKENS);
  const minimumOutputTokens = Number.isFinite(configuredMinimum) && configuredMinimum > 0 ? configuredMinimum : DEFAULT_MIN_OUTPUT_TOKENS;
  const maxTokens = Math.max(options?.maxTokens ?? 260, minimumOutputTokens);
  const reasoningEffort = process.env.AI_REASONING_EFFORT || "none";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), Number.isFinite(timeoutMs) ? timeoutMs : 30000);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authorizationHeader(apiKey) },
      body: JSON.stringify({ model, messages, temperature: options?.temperature ?? 0.65, max_tokens: maxTokens, reasoning_effort: reasoningEffort, stream: false }),
      signal: controller.signal,
    });
    const detail = response.ok ? null : (await response.text()).slice(0, 500);
    if (!response.ok) return { ok: false as const, status: 502, code: "AI_UPSTREAM_ERROR", detail };
    const data = await response.json() as { choices?: Array<{ message?: { content?: unknown } }> };
    const content = data.choices?.[0]?.message?.content;
    const text = typeof content === "string" ? content.trim() : Array.isArray(content) ? content.map((part) => part && typeof part === "object" && "text" in part && typeof part.text === "string" ? part.text : "").join("").trim() : "";
    if (!text) return { ok: false as const, status: 502, code: "EMPTY_AI_RESPONSE" };
    return { ok: true as const, text };
  } catch (error) {
    const code = error instanceof Error && error.name === "AbortError" ? "AI_TIMEOUT" : "AI_UNAVAILABLE";
    return { ok: false as const, status: 503, code };
  } finally {
    clearTimeout(timeout);
  }
}

export async function testCompatibleAiConfig(config: AiRuntimeConfig) {
  const timeoutMs = Number(process.env.AI_TIMEOUT_MS || 30000);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), Number.isFinite(timeoutMs) ? timeoutMs : 30000);

  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authorizationHeader(config.apiKey) },
      body: JSON.stringify({
        model: config.model,
        messages: [{ role: "user", content: "Reply with OK." }],
        temperature: 0,
        max_tokens: 8,
        reasoning_effort: "none",
        stream: false,
      }),
      signal: controller.signal,
    });
    if (!response.ok) return { ok: false as const, status: response.status, code: "AI_UPSTREAM_ERROR" };
    return { ok: true as const };
  } catch (error) {
    return {
      ok: false as const,
      status: 503,
      code: error instanceof Error && error.name === "AbortError" ? "AI_TIMEOUT" : "AI_UNAVAILABLE",
    };
  } finally {
    clearTimeout(timeout);
  }
}
