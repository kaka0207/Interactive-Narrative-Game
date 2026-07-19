import { NextResponse } from "next/server";
import { AiRuntimeConfig, DEFAULT_AI_BASE_URL, DEFAULT_AI_MODEL, getAiRuntimeConfig, testCompatibleAiConfig } from "@/lib/ai-server";
import { clearStoredAiRuntimeConfig, getStoredAiRuntimeConfig, saveStoredAiRuntimeConfig } from "@/lib/local-database";

export const runtime = "nodejs";

const MAX_BASE_URL_LENGTH = 512;
const MAX_MODEL_LENGTH = 256;
const MAX_API_KEY_LENGTH = 1024;

function normalizeBaseUrl(value: unknown) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed || trimmed.length > MAX_BASE_URL_LENGTH) return null;
  try {
    const url = new URL(trimmed);
    if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.search || url.hash) return null;
    return trimmed;
  } catch {
    return null;
  }
}

function normalizeModel(value: unknown) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= MAX_MODEL_LENGTH ? trimmed : null;
}

function normalizeApiKey(value: unknown) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length <= MAX_API_KEY_LENGTH ? trimmed : null;
}

function publicConfig() {
  const stored = getStoredAiRuntimeConfig();
  const runtimeConfig = getAiRuntimeConfig();
  return {
    baseUrl: runtimeConfig.baseUrl,
    model: runtimeConfig.model,
    hasSavedApiKey: Boolean(stored?.apiKey),
    source: stored ? "local" : "environment",
  };
}

function invalidConfigResponse() {
  return NextResponse.json({ error: "\u8bf7\u586b\u5199\u6709\u6548\u7684 API \u5730\u5740\u548c\u6a21\u578b\u540d\u79f0\u3002" }, { status: 400 });
}

function resolvedConfig(payload: Record<string, unknown>, useEnvironmentApiKey: boolean): AiRuntimeConfig | null {
  const baseUrl = normalizeBaseUrl(payload.baseUrl);
  const model = normalizeModel(payload.model);
  const apiKey = normalizeApiKey(payload.apiKey);
  if (!baseUrl || !model || apiKey === null) return null;
  const existing = getStoredAiRuntimeConfig();
  return {
    baseUrl,
    model,
    apiKey: apiKey || existing?.apiKey || (useEnvironmentApiKey ? getAiRuntimeConfig().apiKey : ""),
  };
}

export async function GET() {
  return NextResponse.json({ config: publicConfig() });
}

export async function PUT(request: Request) {
  try {
    const payload = await request.json() as Record<string, unknown>;
    const config = resolvedConfig(payload, false);
    if (!config) return invalidConfigResponse();
    saveStoredAiRuntimeConfig(config);
    return NextResponse.json({ config: publicConfig() });
  } catch {
    return NextResponse.json({ error: "\u65e0\u6cd5\u4fdd\u5b58\u6a21\u578b\u914d\u7f6e\u3002" }, { status: 400 });
  }
}

export async function POST(request: Request) {
  try {
    const payload = await request.json() as Record<string, unknown>;
    const config = resolvedConfig(payload, true);
    if (!config) return invalidConfigResponse();
    const result = await testCompatibleAiConfig(config);
    if (!result.ok) {
      const message = result.code === "AI_TIMEOUT"
        ? "\u8fde\u63a5\u8d85\u65f6\uff0c\u8bf7\u68c0\u67e5\u5730\u5740\u3001\u7f51\u7edc\u548c\u6a21\u578b\u670d\u52a1\u72b6\u6001\u3002"
        : result.code === "AI_UNAVAILABLE"
          ? "\u65e0\u6cd5\u8fde\u63a5\u5230\u6a21\u578b\u670d\u52a1\uff0c\u8bf7\u68c0\u67e5 API \u5730\u5740\u3002"
          : `\u6a21\u578b\u670d\u52a1\u62d2\u7edd\u4e86\u6d4b\u8bd5\u8bf7\u6c42\uff08HTTP ${result.status}\uff09\u3002\u8bf7\u68c0\u67e5\u5bc6\u94a5\u548c\u6a21\u578b\u540d\u79f0\u3002`;
      return NextResponse.json({ ok: false, error: message }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "\u65e0\u6cd5\u6d4b\u8bd5\u6a21\u578b\u8fde\u63a5\u3002" }, { status: 400 });
  }
}

export async function DELETE() {
  clearStoredAiRuntimeConfig();
  return NextResponse.json({
    config: {
      baseUrl: (process.env.AI_BASE_URL || DEFAULT_AI_BASE_URL).replace(/\/$/, ""),
      model: process.env.AI_MODEL || DEFAULT_AI_MODEL,
      hasSavedApiKey: false,
      source: "environment",
    },
  });
}
