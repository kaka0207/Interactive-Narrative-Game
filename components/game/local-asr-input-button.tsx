"use client";

import { Mic, MicOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

interface LocalAsrInputButtonProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

function appendTranscript(value: string, transcript: string) {
  const cleanTranscript = transcript.trim();
  if (!cleanTranscript) return value;
  const prefix = value.trimEnd();
  if (!prefix) return cleanTranscript;
  const needsSpace = !/[\u3400-\u9fff]$/u.test(prefix) && !/^[\u3400-\u9fff]/u.test(cleanTranscript);
  return `${prefix}${needsSpace ? " " : ""}${cleanTranscript}`;
}

function chooseMimeType() {
  if (typeof MediaRecorder === "undefined") return "";
  return ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"]
    .find((mimeType) => MediaRecorder.isTypeSupported(mimeType)) ?? "";
}

type AudioContextWindow = Window & { webkitAudioContext?: typeof AudioContext };

function writeWavText(view: DataView, offset: number, value: string) {
  for (let index = 0; index < value.length; index += 1) view.setUint8(offset + index, value.charCodeAt(index));
}

async function prepareAsrAudio(blob: Blob) {
  if (blob.type.includes("wav") || typeof window === "undefined") return blob;
  const AudioContextConstructor = window.AudioContext || (window as AudioContextWindow).webkitAudioContext;
  if (!AudioContextConstructor) return blob;
  const context = new AudioContextConstructor();
  try {
    const decoded = await context.decodeAudioData(await blob.arrayBuffer());
    const channelCount = Math.max(decoded.numberOfChannels, 1);
    const samples = new Float32Array(decoded.length);
    for (let channel = 0; channel < decoded.numberOfChannels; channel += 1) {
      const source = decoded.getChannelData(channel);
      for (let index = 0; index < source.length; index += 1) samples[index] += source[index] / channelCount;
    }
    const dataSize = samples.length * 2;
    const wav = new ArrayBuffer(44 + dataSize);
    const view = new DataView(wav);
    writeWavText(view, 0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeWavText(view, 8, "WAVE");
    writeWavText(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, decoded.sampleRate, true);
    view.setUint32(28, decoded.sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeWavText(view, 36, "data");
    view.setUint32(40, dataSize, true);
    for (let index = 0; index < samples.length; index += 1) {
      const sample = Math.max(-1, Math.min(1, samples[index]));
      view.setInt16(44 + index * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
    }
    return new Blob([wav], { type: "audio/wav" });
  } catch {
    return blob;
  } finally {
    await context.close().catch(() => undefined);
  }
}
function getErrorMessage(error: unknown) {
  if (error instanceof DOMException && error.name === "NotAllowedError") return "未取得麦克风权限，请允许浏览器使用麦克风。";
  if (error instanceof DOMException && error.name === "NotFoundError") return "没有检测到可用麦克风。";
  return error instanceof Error && error.message ? error.message : "本地 ASR 录音失败，请重试。";
}

export function LocalAsrInputButton({ value, onChange, disabled = false }: LocalAsrInputButtonProps) {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const baseValueRef = useRef("");
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setSupported(typeof MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia));
    return () => {
      recorderRef.current?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      recorderRef.current = null;
      streamRef.current = null;
    };
  }, []);

  async function transcribe(blob: Blob) {
    if (!blob.size) return;
    setProcessing(true);
    try {
      const asrBlob = await prepareAsrAudio(blob);
      const form = new FormData();
      const extension = asrBlob.type.includes("wav") ? "wav" : asrBlob.type.includes("mp4") ? "mp4" : asrBlob.type.includes("ogg") ? "ogg" : "webm";
      form.append("audio", asrBlob, `recording.${extension}`);
      const response = await fetch("/api/asr", { method: "POST", body: form });
      const payload = await response.json().catch(() => ({})) as { text?: unknown; error?: unknown };
      if (!response.ok) throw new Error(typeof payload.error === "string" ? payload.error : "本地 ASR 转写失败，请检查 ASR 模型是否已启动。");
      if (typeof payload.text !== "string" || !payload.text.trim()) throw new Error("本地 ASR 没有识别出文字。");
      onChange(appendTranscript(baseValueRef.current, payload.text));
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setProcessing(false);
    }
  }

  async function startListening() {
    if (!supported || disabled || listening || processing) return;
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = chooseMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      baseValueRef.current = value;
      chunksRef.current = [];
      streamRef.current = stream;
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => setError("录音失败，请检查麦克风后重试。");
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType || "audio/webm" });
        chunksRef.current = [];
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        recorderRef.current = null;
        setListening(false);
        void transcribe(blob);
      };
      recorder.start();
      setListening(true);
    } catch (caught) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      recorderRef.current = null;
      setListening(false);
      setError(getErrorMessage(caught));
    }
  }

  function stopListening() {
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
  }

  const buttonDisabled = disabled || !supported || processing;
  return (
    <div className="flex shrink-0 flex-col items-center gap-1">
      <Button
        size="sm"
        variant={listening ? "danger" : "outline"}
        className={`h-9 shrink-0 px-2 ${listening ? "animate-pulse" : ""}`}
        onClick={listening ? stopListening : () => void startListening()}
        disabled={buttonDisabled}
        aria-label={listening ? "停止本地语音输入" : "开始本地语音输入"}
        aria-pressed={listening}
        title={!supported ? "当前浏览器不支持录音" : processing ? "本地 ASR 转写中" : listening ? "点击停止并使用本地 ASR 转写" : "点击录音并使用本地 ASR 转成文字"}
      >
        {listening ? <MicOff size={15} /> : <Mic size={15} />}

      </Button>
      {!supported && <span className="max-w-36 text-center text-[10px] leading-4 text-[var(--ink-faint)]">浏览器不支持录音</span>}
      {listening && <span className="typewriter text-[9px] tracking-[.08em] text-[var(--red-soft)]">正在录音 · 再点图标结束</span>}
      {processing && <span className="typewriter text-[9px] tracking-[.08em] text-[var(--ink-faint)]">正在转写</span>}
      {error && <span className="max-w-44 text-center text-[10px] leading-4 text-[var(--red-soft)]" role="status">{error}</span>}
    </div>
  );
}
