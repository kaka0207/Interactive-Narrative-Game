"use client";

import { CheckCircle2, CircleAlert, KeyRound, LoaderCircle, RotateCcw, Server, Settings2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type ConfigSource = "local" | "environment";
type PublicConfig = {
  baseUrl: string;
  model: string;
  hasSavedApiKey: boolean;
  source: ConfigSource;
};

type Message = { kind: "success" | "error"; text: string } | null;

const COPY = {
  loadError: "\u65e0\u6cd5\u8bfb\u53d6\u5f53\u524d\u6a21\u578b\u914d\u7f6e\u3002",
  requestError: "\u8bf7\u6c42\u5931\u8d25\uff0c\u8bf7\u7a0d\u540e\u91cd\u8bd5\u3002",
  saved: "\u5df2\u4fdd\u5b58\uff0c\u540e\u7eed AI \u5185\u5bb9\u4f1a\u7acb\u5373\u4f7f\u7528\u8fd9\u5957\u6a21\u578b\u914d\u7f6e\u3002",
  saveError: "\u65e0\u6cd5\u4fdd\u5b58\u6a21\u578b\u914d\u7f6e\u3002",
  connected: "\u8fde\u63a5\u6210\u529f\uff1a\u5f53\u524d\u5730\u5740\u3001\u5bc6\u94a5\u548c\u6a21\u578b\u53ef\u4ee5\u5b8c\u6210\u804a\u5929\u8bf7\u6c42\u3002",
  testError: "\u6a21\u578b\u8fde\u63a5\u6d4b\u8bd5\u5931\u8d25\u3002",
  resetError: "\u65e0\u6cd5\u6062\u590d\u9ed8\u8ba4\u914d\u7f6e\u3002",
  restored: "\u5df2\u6062\u590d\u4e3a\u5e94\u7528\u7684\u73af\u5883\u9ed8\u8ba4\u914d\u7f6e\u3002",
  title: "\u6a21\u578b API \u914d\u7f6e",
  description: "\u914d\u7f6e\u4f1a\u4fdd\u5b58\u5728\u8fd9\u53f0\u7535\u8111\u7684\u672c\u5730\u6e38\u620f\u6570\u636e\u5e93\u4e2d\uff0c\u4e0d\u4f1a\u663e\u793a\u6216\u56de\u4f20\u5df2\u4fdd\u5b58\u7684\u5bc6\u94a5\u3002",
  close: "\u5173\u95ed\u6a21\u578b API \u914d\u7f6e",
  address: "API \u5730\u5740",
  addressHint: "\u652f\u6301 OpenAI \u517c\u5bb9\u7684 /v1 \u5730\u5740\uff0c\u4f8b\u5982 LM Studio\u3001Ollama \u6216\u7b2c\u4e09\u65b9 API\u3002",
  model: "\u6a21\u578b\u540d\u79f0",
  key: "API \u5bc6\u94a5",
  optional: "\u53ef\u9009",
  savedKey: "\u5df2\u4fdd\u5b58\uff1b\u7559\u7a7a\u4e0d\u4f1a\u66ff\u6362",
  localKey: "\u672c\u5730\u65e0\u9274\u6743\u670d\u52a1\u53ef\u7559\u7a7a",
  keySafety: "\u51fa\u4e8e\u5b89\u5168\u8003\u8651\uff0c\u5df2\u4fdd\u5b58\u7684\u5bc6\u94a5\u4e0d\u4f1a\u518d\u6b21\u663e\u793a\u3002",
  keyHint: "\u82e5\u4f7f\u7528\u9700\u8981\u9274\u6743\u7684\u4e91\u7aef API\uff0c\u8bf7\u5728\u8fd9\u91cc\u586b\u5165\u5bc6\u94a5\u3002",
  savedSource: "\u6b63\u5728\u4f7f\u7528\u672c\u5730\u4fdd\u5b58\u7684\u914d\u7f6e",
  environmentSource: "\u6b63\u5728\u4f7f\u7528 .env.local \u4e2d\u7684\u9ed8\u8ba4\u914d\u7f6e",
  restore: "\u6062\u590d\u9ed8\u8ba4",
  testing: "\u6b63\u5728\u6d4b\u8bd5",
  test: "\u6d4b\u8bd5\u8fde\u63a5",
  saving: "\u6b63\u5728\u4fdd\u5b58",
  save: "\u4fdd\u5b58\u914d\u7f6e",
} as const;

export function AiModelConfigDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [baseUrl, setBaseUrl] = useState("");
  const [model, setModel] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [hasSavedApiKey, setHasSavedApiKey] = useState(false);
  const [source, setSource] = useState<ConfigSource>("environment");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setMessage(null);
    fetch("/api/ai-config")
      .then(async (response) => {
        if (!response.ok) throw new Error("load failed");
        return response.json() as Promise<{ config: PublicConfig }>;
      })
      .then(({ config }) => {
        if (cancelled) return;
        setBaseUrl(config.baseUrl);
        setModel(config.model);
        setApiKey("");
        setHasSavedApiKey(config.hasSavedApiKey);
        setSource(config.source);
      })
      .catch(() => {
        if (!cancelled) setMessage({ kind: "error", text: COPY.loadError });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [open]);

  if (!open) return null;

  function payload() {
    return { baseUrl, model, apiKey };
  }

  async function readResponse(response: Response) {
    const body = await response.json().catch(() => ({})) as { config?: PublicConfig; error?: string };
    if (!response.ok) throw new Error(body.error || COPY.requestError);
    return body;
  }

  async function save() {
    setSaving(true);
    setMessage(null);
    try {
      const body = await readResponse(await fetch("/api/ai-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload()),
      }));
      if (body.config) {
        setHasSavedApiKey(body.config.hasSavedApiKey);
        setSource(body.config.source);
      }
      setApiKey("");
      setMessage({ kind: "success", text: COPY.saved });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : COPY.saveError });
    } finally {
      setSaving(false);
    }
  }

  async function testConnection() {
    setTesting(true);
    setMessage(null);
    try {
      await readResponse(await fetch("/api/ai-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload()),
      }));
      setMessage({ kind: "success", text: COPY.connected });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : COPY.testError });
    } finally {
      setTesting(false);
    }
  }

  async function reset() {
    setSaving(true);
    setMessage(null);
    try {
      const body = await readResponse(await fetch("/api/ai-config", { method: "DELETE" }));
      if (!body.config) throw new Error(COPY.resetError);
      setBaseUrl(body.config.baseUrl);
      setModel(body.config.model);
      setApiKey("");
      setHasSavedApiKey(false);
      setSource("environment");
      setMessage({ kind: "success", text: COPY.restored });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : COPY.resetError });
    } finally {
      setSaving(false);
    }
  }

  const busy = loading || saving || testing;

  return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true" aria-labelledby="ai-config-title">
    <div className="paper-sheet w-full max-w-xl border-[#b5a58e]/45 bg-[#252622] p-5 shadow-[0_28px_90px_rgba(0,0,0,.62)] sm:p-7">
      <div className="flex items-start justify-between gap-5 border-b border-[#b5a58e]/25 pb-4">
        <div>
          <p className="archive-kicker text-[#c18473]">LOCAL MODEL CONNECTION</p>
          <h2 id="ai-config-title" className="serif-display mt-2 text-2xl font-semibold text-[#f0e7d6]">{COPY.title}</h2>
          <p className="mt-2 text-sm leading-6 text-[#b9ad99]">{COPY.description}</p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label={COPY.close}><X size={18} /></Button>
      </div>

      <div className="mt-5 grid gap-4">
        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm text-[#e2d6c3]"><Server size={15} className="text-[#c18473]" />{COPY.address}</span>
          <input value={baseUrl} onChange={(event) => setBaseUrl(event.target.value)} disabled={busy} placeholder="https://api.example.com/v1" autoComplete="url" className="w-full border border-[#b5a58e]/35 bg-[#171816] px-3 py-2.5 text-sm text-[#eee7d8] placeholder:text-[#746b5f]" />
          <span className="mt-1 block text-xs leading-5 text-[#8e8373]">{COPY.addressHint}</span>
        </label>
        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm text-[#e2d6c3]"><Settings2 size={15} className="text-[#c18473]" />{COPY.model}</span>
          <input value={model} onChange={(event) => setModel(event.target.value)} disabled={busy} placeholder="gpt-4.1-mini" autoComplete="off" className="w-full border border-[#b5a58e]/35 bg-[#171816] px-3 py-2.5 text-sm text-[#eee7d8] placeholder:text-[#746b5f]" />
        </label>
        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm text-[#e2d6c3]"><KeyRound size={15} className="text-[#c18473]" />{COPY.key} <em className="not-italic text-xs text-[#8e8373]">{COPY.optional}</em></span>
          <input type="password" value={apiKey} onChange={(event) => setApiKey(event.target.value)} disabled={busy} placeholder={hasSavedApiKey ? COPY.savedKey : COPY.localKey} autoComplete="new-password" className="w-full border border-[#b5a58e]/35 bg-[#171816] px-3 py-2.5 text-sm text-[#eee7d8] placeholder:text-[#746b5f]" />
          <span className="mt-1 block text-xs leading-5 text-[#8e8373]">{hasSavedApiKey ? COPY.keySafety : COPY.keyHint}</span>
        </label>
      </div>

      <div className="mt-5 flex items-center gap-2 text-xs text-[#8e8373]">
        <span className={`h-2 w-2 rounded-full ${source === "local" ? "bg-[#9eae91]" : "bg-[#b5a58e]"}`} />
        {source === "local" ? COPY.savedSource : COPY.environmentSource}
      </div>

      {message && <div className={`mt-4 flex gap-2 border px-3 py-2.5 text-sm leading-6 ${message.kind === "success" ? "border-[#78906b]/55 bg-[#30402c]/35 text-[#d4e1cd]" : "border-[#b15b50]/60 bg-[#4e2825]/45 text-[#f0c3bb]"}`} role="status">
        {message.kind === "success" ? <CheckCircle2 size={17} className="mt-0.5 shrink-0" /> : <CircleAlert size={17} className="mt-0.5 shrink-0" />}
        <span>{message.text}</span>
      </div>}

      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#b5a58e]/25 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="ghost" size="sm" onClick={reset} disabled={busy}><RotateCcw size={15} />{COPY.restore}</Button>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={testConnection} disabled={busy || !baseUrl.trim() || !model.trim()}>{testing && <LoaderCircle size={15} className="animate-spin" />}{testing ? COPY.testing : COPY.test}</Button>
          <Button onClick={save} disabled={busy || !baseUrl.trim() || !model.trim()}>{saving && <LoaderCircle size={15} className="animate-spin" />}{saving ? COPY.saving : COPY.save}</Button>
        </div>
      </div>
    </div>
  </div>;
}
