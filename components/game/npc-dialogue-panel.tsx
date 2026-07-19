"use client";

import { MessageCircle, Send, UsersRound } from "lucide-react";
import { useState } from "react";
import { getNpcProfile } from "@/content/npc-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { SpeechInputButton } from "@/components/game/speech-input-button";
import { DialoguePortrait, getDialogueSpeakerName } from "@/components/game/dialogue-portrait";
import { ChatHistoryToggle, CHAT_HISTORY_VISIBLE_MESSAGES, getHiddenConversationCount } from "@/components/game/collapsible-chat-history";
import { PLAYER_NAME } from "@/lib/player-identity";
import type { ChatConversation, ChatMessage, NpcId } from "@/lib/types";

const prompts: Record<NpcId, string[]> = {
  rieux: ["鼠疫会说明什么？", "病人现在需要什么？", "我该怎么做？"],
  tarrou: ["为什么要组织志愿队？", "你害怕什么？", "责任意味着什么？"],
  rambert: ["你还想离开吗？", "个人幸福重要吗？", "你会留下吗？"],
  grand: ["记录有什么用？", "你为什么反复修改？", "怎样写下这些人？"],
  paneloux: ["你还相信原来的解释吗？", "为什么进入病房？", "痛苦能被解释吗？"],
  cottard: ["你从混乱中得到什么？", "药品清单是真的吗？", "你害怕调查吗？"],
  otton: ["你以前如何理解这场疫情？", "你的儿子改变了什么？", "判决还能代替照护吗？"],
  castel: ["你为什么较早判断是鼠疫？", "血清现在能做到什么？", "经验和证据如何配合？"],
};

function formatConversationTime(timestamp: string) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return timestamp;
  return new Intl.DateTimeFormat("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(date);
}

interface Props {
  npcId: NpcId;
  messages: ChatMessage[];
  used?: number;
  onAsk: (npcId: NpcId, question: string) => Promise<string | void>;
  conversations: ChatConversation[];
  activeConversationId: string | null;
  onOpenConversation: (npcId: NpcId, conversationId: string) => void;
  onNewConversation: (npcId: NpcId) => void;
}

export function NpcDialogue({ npcId, messages, onAsk, conversations, activeConversationId, onOpenConversation, onNewConversation }: Props) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const profile = getNpcProfile(npcId);
  const sortedConversations = [...conversations].sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt));
  const hiddenConversationCount = getHiddenConversationCount(messages.length);
  const visibleMessages = historyExpanded ? messages : messages.slice(-CHAT_HISTORY_VISIBLE_MESSAGES);

  async function submit() {
    const trimmed = question.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    setQuestion("");
    await onAsk(npcId, trimmed);
    setLoading(false);
  }

  function startNewConversation() {
    setQuestion("");
    onNewConversation(npcId);
  }

  function openConversation(conversationId: string) {
    setQuestion("");
    onOpenConversation(npcId, conversationId);
  }

  return (
    <Card className="npc-dialogue-card mt-6">
      <CardHeader className="archive-header px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="archive-kicker mb-2">CHARACTER AGENCY / FIELD NOTES</p>
            <CardTitle className="flex items-center gap-2 text-lg">
              <UsersRound size={16} strokeWidth={1.5} />
              询问{profile.name}
            </CardTitle>
          </div>
          <Badge className="archive-badge">对话不限次数</Badge>
        </div>
        <p className="mt-3 text-xs leading-5 text-[var(--ink-muted)]">可以继续对话；每次回答都会参考当前子幕、人物关系、已经发生的选择和相关档案。</p>
      </CardHeader>
      <CardContent className="p-5">
        <div className="mb-4 border border-[var(--line)] bg-[rgba(255,255,255,.025)] px-3 py-3">
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="archive-kicker text-[var(--ink-muted)]">历史对话</p>
            <button type="button" onClick={startNewConversation} className="typewriter border border-[var(--line-strong)] px-2 py-1 text-[10px] text-[var(--ink-muted)] transition hover:border-[var(--red-soft)] hover:text-[var(--red-soft)]">新建对话</button>
          </div>
          {sortedConversations.length > 0 ? (
            <div className="max-h-48 space-y-1 overflow-y-auto pr-1">
              {sortedConversations.map((conversation) => (
                <button key={conversation.id} type="button" onClick={() => openConversation(conversation.id)} aria-pressed={activeConversationId === conversation.id} className={`flex w-full items-center justify-between gap-3 border px-3 py-2 text-left transition ${activeConversationId === conversation.id ? "border-[var(--red-soft)] bg-[rgba(143,75,61,.10)]" : "border-transparent hover:border-[var(--line-strong)] hover:bg-[rgba(255,255,255,.03)]"}`}>
                  <span className="min-w-0"><span className="block truncate text-xs text-[var(--ink)]">{formatConversationTime(conversation.updatedAt)} · {conversation.sceneTitle}</span><span className="mt-0.5 block text-[10px] text-[var(--ink-faint)]">第{conversation.day}日 · {Math.ceil(conversation.messages.length / 2)}轮对话</span></span>
                  <span className="shrink-0 text-[10px] text-[var(--ink-faint)]">继续</span>
                </button>
              ))}
            </div>
          ) : <p className="text-[11px] leading-5 text-[var(--ink-faint)]">关闭当前对话后，会在这里留下历史记录。</p>}
        </div>
        <div className="mb-4 space-y-4">
          <ChatHistoryToggle expanded={historyExpanded} hiddenConversationCount={hiddenConversationCount} onToggle={() => setHistoryExpanded((current) => !current)} />
          {messages.length === 0 && (
            <div className="flex gap-3 border-b border-dotted border-[var(--line)] pb-4">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border border-[var(--sage-soft)] text-[var(--sage-soft)]"><MessageCircle size={14} /></span>
              <p className="text-sm leading-6 text-[var(--ink-soft)]">你可以问他，但问题不会替你完成记录。</p>
            </div>
          )}
          {visibleMessages.map((message) => {
            const isPlayer = message.role === "player";
            const speaker = isPlayer ? "player" : npcId;
            return (
              <div key={message.id} className={`dialogue-message-row ${isPlayer ? "dialogue-message-row-player" : ""}`}>
                <DialoguePortrait speaker={speaker} />
                <div className={`dialogue-message-bubble ${isPlayer ? "dialogue-message-bubble-player" : "dialogue-message-bubble-npc"}`}>
                  <div className="dialogue-message-meta">
                    <span>{getDialogueSpeakerName(speaker)}</span>
                    <span>{isPlayer ? `${PLAYER_NAME}的提问` : profile.role}</span>
                  </div>
                  <p>{message.text}</p>
                </div>
              </div>
            );
          })}
          {loading && (
            <div className="dialogue-message-row">
              <DialoguePortrait speaker={npcId} />
              <div className="dialogue-message-bubble dialogue-message-bubble-npc">
                <div className="dialogue-message-meta"><span>{profile.name}</span><span>整理回答</span></div>
                <p className="flex items-center gap-2 text-[var(--ink-muted)]"><span className="h-1.5 w-1.5 animate-pulse bg-[var(--red-soft)]" />正在整理回答……</p>
              </div>
            </div>
          )}
        </div>
        <div className="mb-3 flex flex-wrap gap-2">
          {prompts[npcId].map((prompt) => <button key={prompt} type="button" disabled={loading} onClick={() => setQuestion(prompt)} className="typewriter border border-[var(--line-strong)] px-2 py-1 text-[10px] text-[var(--ink-muted)] transition hover:border-[var(--red-soft)] hover:text-[var(--red-soft)] disabled:opacity-40">{prompt}</button>)}
        </div>
        <div className="flex items-end gap-2">
          <Textarea value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); void submit(); } }} disabled={loading} placeholder={`写下你想问${profile.name}的问题……`} className="min-w-0 min-h-[58px] flex-1 border-[var(--line-strong)] bg-[rgba(255,255,255,.04)] text-[var(--ink)] placeholder:text-[var(--ink-faint)]" />
          <SpeechInputButton value={question} onChange={setQuestion} disabled={loading} /><Button size="icon" onClick={() => void submit()} disabled={!question.trim() || loading} aria-label="发送问题"><Send size={15} /></Button>
        </div>
        <p className="mt-2 text-right typewriter text-[9px] tracking-[.08em] text-[var(--ink-faint)]">点击麦克风语音转文字 · CTRL / CMD + ENTER 发送</p>
      </CardContent>
    </Card>
  );
}
