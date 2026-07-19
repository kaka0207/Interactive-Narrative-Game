import { NextResponse } from "next/server";

export const runtime = "nodejs";

const DEFAULT_ASR_BASE_URL = "http://127.0.0.1:1234/v1";
const DEFAULT_ASR_MODEL = "whisper-1";

type AsrPayload = {
  text?: unknown;
  transcription?: unknown;
  error?: unknown;
  choices?: Array<{ text?: unknown; message?: { content?: unknown } }>;
};

function getAsrBaseUrl() {
  return (process.env.ASR_BASE_URL || process.env.AI_BASE_URL || DEFAULT_ASR_BASE_URL).replace(/\/$/, "");
}

function cleanAsrText(text: string) {
  const markerIndex = text.search(/<asr_text>/i);
  const withoutMetadata = markerIndex >= 0 ? text.slice(markerIndex + '<asr_text>'.length) : text;
  return withoutMetadata.replace(/<\/?asr_text>/gi, '').trim();
}

function getAsrText(payload: unknown) {
  if (!payload || typeof payload !== "object") return "";
  const value = payload as AsrPayload;
  if (typeof value.text === "string") return cleanAsrText(value.text);
  if (typeof value.transcription === "string") return cleanAsrText(value.transcription);
  const content = value.choices?.[0]?.message?.content;
  if (typeof content === "string") return cleanAsrText(content);
  if (Array.isArray(content)) {
    const joined = content
      .map((part) => part && typeof part === "object" && "text" in part && typeof part.text === "string" ? part.text : "")
      .join("");
    return cleanAsrText(joined);
  }
  const choiceText = value.choices?.[0]?.text;
  return typeof choiceText === "string" ? cleanAsrText(choiceText) : "";
}

function getUpstreamDetail(payload: unknown, fallback: string) {
  if (!payload || typeof payload !== "object") return fallback;
  const error = (payload as AsrPayload).error;
  if (typeof error === "string") return error;
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string") return error.message;
  return fallback;
}

async function transcribeWithChatCompletion(audio: File, apiKey: string, baseUrl: string, model: string, signal: AbortSignal) {
  const bytes = Buffer.from(await audio.arrayBuffer());
  const mimeType = audio.type || "audio/webm";
  const audioData = bytes.toString("base64");
  const audioFormat = mimeType.split("/")[1]?.split(";")[0] || "webm";
  const requestBody = {
    model,
    messages: [{
      role: "user",
      content: [
        { type: "input_audio", input_audio: { data: audioData, format: audioFormat } },
        { type: "text", text: "请将音频准确转写为文字，只输出转写内容。" },
      ],
    }],
    temperature: 0,
    max_tokens: 512,
    stream: false,
  };
  return fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(requestBody),
    signal,
  });
}

async function transcribeWithMultipart(audio: File, apiKey: string, baseUrl: string, model: string, signal: AbortSignal) {
  const upstreamForm = new FormData();
  upstreamForm.append("file", audio, audio.name || "recording.webm");
  upstreamForm.append("model", model);
  upstreamForm.append("language", process.env.ASR_LANGUAGE || "zh");
  upstreamForm.append("response_format", "json");
  return fetch(`${baseUrl}/audio/transcriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: upstreamForm,
    signal,
  });
}

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const audio = form?.get("audio");
  if (!(audio instanceof File)) {
    return NextResponse.json({ error: "没有收到录音文件", code: "AUDIO_REQUIRED" }, { status: 400 });
  }

  const controller = new AbortController();
  const timeoutMs = Number(process.env.ASR_TIMEOUT_MS || process.env.AI_TIMEOUT_MS || 90000);
  const timeout = setTimeout(() => controller.abort(), Number.isFinite(timeoutMs) ? timeoutMs : 90000);
  const apiKey = process.env.ASR_API_KEY || process.env.AI_API_KEY || "local";
  const baseUrl = getAsrBaseUrl();
  const model = process.env.ASR_MODEL || DEFAULT_ASR_MODEL;
  const mode = process.env.ASR_API_MODE || "chat-completions";

  try {
    const response = mode === "transcriptions"
      ? await transcribeWithMultipart(audio, apiKey, baseUrl, model, controller.signal)
      : await transcribeWithChatCompletion(audio, apiKey, baseUrl, model, controller.signal);
    const rawText = await response.text();
    let payload: unknown = {};
    try { payload = rawText ? JSON.parse(rawText) : {}; } catch { /* preserve non-JSON upstream detail below */ }
    if (!response.ok) {
      const detail = getUpstreamDetail(payload, rawText.slice(0, 500));
      const unsupportedAudio = /audio|input_audio|audio_url|content.*type|unsupported media type|unexpected endpoint|unsupported endpoint/i.test(detail);
      return NextResponse.json({
        error: unsupportedAudio
          ? "当前本地服务没有启用音频输入接口，请使用支持 Qwen3-ASR 音频的 llama.cpp/vLLM 服务或更新 LM Studio。"
          : "本地 ASR 模型未能完成转写",
        code: unsupportedAudio ? "ASR_AUDIO_UNSUPPORTED" : "ASR_UPSTREAM_ERROR",
        detail,
      }, { status: 502 });
    }
    const text = getAsrText(payload);
    if (!text) return NextResponse.json({ error: "本地 ASR 没有返回文字", code: "ASR_EMPTY_RESPONSE" }, { status: 502 });
    return NextResponse.json({ text });
  } catch (error) {
    const code = error instanceof Error && error.name === "AbortError" ? "ASR_TIMEOUT" : "ASR_UNAVAILABLE";
    return NextResponse.json({ error: code === "ASR_TIMEOUT" ? "本地 ASR 响应超时" : "无法连接本地 ASR 模型", code }, { status: 503 });
  } finally {
    clearTimeout(timeout);
  }
}