"use client";

import { MessageCircle, Send, Stethoscope } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { SpeechInputButton } from "@/components/game/speech-input-button";
import { ChatHistoryToggle, CHAT_HISTORY_VISIBLE_MESSAGES, getHiddenConversationCount } from "@/components/game/collapsible-chat-history";
import type { ChatMessage } from "@/lib/types";

const prompts = ["鼠会说明什么？", "病人现在需要什么？", "我该怎么办？"];

interface RieuxDialogueProps {
  messages: ChatMessage[];
  used: number;
  onAsk: (question: string) => Promise<void>;
}

export function RieuxDialogue({ messages, onAsk }: RieuxDialogueProps) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const hiddenConversationCount = getHiddenConversationCount(messages.length);
  const visibleMessages = historyExpanded ? messages : messages.slice(-CHAT_HISTORY_VISIBLE_MESSAGES);

  async function submit() {
    const trimmed = question.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    setQuestion("");
    await onAsk(trimmed);
    setLoading(false);
  }

  return (
    <Card className="mt-6 bg-[#e4ddd0]/88">
      <CardHeader className="archive-header px-5 py-4">
        <div className="flex items-start justify-between gap-3"><div><p className="archive-kicker mb-2">CHARACTER RECORD / FIELD NOTES</p><CardTitle className="flex items-center gap-2 text-lg"><Stethoscope size={16} strokeWidth={1.5} />询问里厄</CardTitle></div><Badge className="border-[#8a302d]/45 text-[#8a302d]">对话不限次数</Badge></div>
        <p className="mt-3 text-xs leading-5 text-[#716759]">每次回答都会结合当前场景和调查记录生成。</p>
      </CardHeader>
      <CardContent className="p-5">
        <div className="mb-4 space-y-3"><ChatHistoryToggle expanded={historyExpanded} hiddenConversationCount={hiddenConversationCount} onToggle={() => setHistoryExpanded((current) => !current)} />
          {messages.length === 0 && <div className="flex gap-3 border-b border-dotted border-[#a99b88] pb-4"><span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border border-[#60695c] text-[#60695c]"><MessageCircle size={14} /></span><p className="text-sm leading-6 text-[#4f493f]">你可以问我，但问题不会替你完成记录。</p></div>}
          {visibleMessages.map((message) => <div key={message.id} className={`flex gap-3 ${message.role === "player" ? "justify-end" : ""}`}><span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border text-[10px] font-semibold ${message.role === "player" ? "order-2 border-[#8a302d] bg-[#8a302d] text-[#f7efe1]" : "border-[#60695c] bg-[#dce1d7] text-[#53604b]"}`}>{message.role === "player" ? "你" : "里"}</span><p className={`max-w-[86%] border px-3 py-2 text-sm leading-6 ${message.role === "player" ? "border-[#caa297] bg-[#ead8d2] text-[#6b2a25]" : "border-[#c2b6a4] bg-[#eee8dd] text-[#4f493f]"}`}>{message.text}</p></div>)}
          {loading && <div className="flex items-center gap-2 text-xs text-[#8a7d6c]"><span className="h-1.5 w-1.5 animate-pulse bg-[#8a302d]" />里厄正在整理回答……</div>}
        </div>
        <div className="mb-3 flex flex-wrap gap-2">{prompts.map((prompt) => <button key={prompt} type="button" disabled={loading} onClick={() => setQuestion(prompt)} className="typewriter border border-[#b7aa97] px-2 py-1 text-[10px] text-[#746a5d] transition hover:border-[#8a302d] hover:text-[#8a302d] disabled:opacity-40">{prompt}</button>)}</div>
        <div className="flex items-end gap-2"><Textarea value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); void submit(); } }} disabled={loading} placeholder="写下你想问里厄的问题……" className="min-w-0 min-h-[58px] flex-1 border-[#a99b88] bg-[#f3eee5]/70" /><SpeechInputButton value={question} onChange={setQuestion} disabled={loading} /><Button size="icon" onClick={() => void submit()} disabled={!question.trim() || loading} aria-label="发送问题"><Send size={15} /></Button></div>
        <p className="mt-2 text-right typewriter text-[9px] tracking-[0.08em] text-[#9a8d7b]">点击麦克风语音转文字 · CTRL / CMD + ENTER 发送</p>
      </CardContent>
    </Card>
  );
}
