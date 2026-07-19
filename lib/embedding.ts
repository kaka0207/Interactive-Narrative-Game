import { createHash } from "node:crypto";
import { DEFAULT_AI_BASE_URL } from "@/lib/ai-server";

export const DEFAULT_EMBEDDING_MODEL = "text-embedding-nomic-embed-text-v1.5";

let embeddingUnavailableUntil = 0;

export function embeddingModel() {
  return process.env.EMBEDDING_MODEL || DEFAULT_EMBEDDING_MODEL;
}

export function embeddingQuery(text: string) {
  return "search_query: " + text.trim();
}

export function embeddingDocument(text: string) {
  return "search_document: " + text.trim();
}

export function embeddingInputHash(text: string) {
  return createHash("sha256").update(text).digest("hex");
}

function normalize(vector: number[]) {
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
  return norm > 0 ? vector.map((value) => value / norm) : vector;
}

function parseVector(value: unknown) {
  if (!Array.isArray(value) || value.length === 0 || !value.every((item) => typeof item === "number" && Number.isFinite(item))) return null;
  return normalize(value as number[]);
}

export async function embedTexts(texts: string[]): Promise<number[][] | null> {
  const inputs = texts.map((text) => text.trim()).filter(Boolean);
  if (inputs.length === 0) return [];
  if (Date.now() < embeddingUnavailableUntil) return null;

  const baseUrl = (process.env.EMBEDDING_BASE_URL || process.env.AI_BASE_URL || DEFAULT_AI_BASE_URL).replace(/\/$/, "");
  const apiKey = process.env.EMBEDDING_API_KEY || process.env.AI_API_KEY || "local";
  const timeoutMs = Number(process.env.EMBEDDING_TIMEOUT_MS || 8000);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), Number.isFinite(timeoutMs) ? timeoutMs : 8000);

  try {
    const response = await fetch(baseUrl + "/embeddings", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
      body: JSON.stringify({ model: embeddingModel(), input: inputs, encoding_format: "float" }),
      signal: controller.signal,
    });
    if (!response.ok) {
      embeddingUnavailableUntil = Date.now() + 15000;
      return null;
    }
    const payload = await response.json() as { model?: unknown; data?: Array<{ index?: number; embedding?: unknown }> };
    if (typeof payload.model === "string" && payload.model !== embeddingModel()) {
      embeddingUnavailableUntil = Date.now() + 15000;
      return null;
    }
    const vectors: Array<number[] | undefined> = new Array(inputs.length);
    for (const [fallbackIndex, item] of (payload.data ?? []).entries()) {
      const index = Number.isInteger(item.index) ? Number(item.index) : fallbackIndex;
      if (index >= 0 && index < inputs.length) vectors[index] = parseVector(item.embedding) ?? undefined;
    }
    if (vectors.some((vector) => !vector)) {
      embeddingUnavailableUntil = Date.now() + 15000;
      return null;
    }
    return vectors as number[][];
  } catch {
    embeddingUnavailableUntil = Date.now() + 15000;
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
