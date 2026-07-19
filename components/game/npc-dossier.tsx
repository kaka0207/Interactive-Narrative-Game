"use client";

import { ArrowLeft, LockKeyhole, X } from "lucide-react";
import { getNpcProfile, getNpcRelationshipFocus } from "@/content/npc-data";
import { NpcDialogue } from "@/components/game/npc-dialogue-panel";
import { Badge } from "@/components/ui/badge";
import { getNpcStatusLabel, getRelationLabel } from "@/lib/game-engine";
import { getDialogueDepth, getNpcUnlockPart, isNpcUnlocked } from "@/lib/npc-access";
import { npcPortraits } from "@/lib/visual-assets";
import type { ChatConversation, GameState, NpcId } from "@/lib/types";

interface Props {
  npcId: NpcId;
  state: GameState;
  onClose: () => void;
  onAsk: (npcId: NpcId, question: string) => Promise<string | void>;
  conversations: ChatConversation[];
  activeConversationId: string | null;
  onOpenConversation: (npcId: NpcId, conversationId: string) => void;
  onNewConversation: (npcId: NpcId) => void;
}

export function NpcDossier({ npcId, state, onClose, onAsk, conversations, activeConversationId, onOpenConversation, onNewConversation }: Props) {
  const profile = getNpcProfile(npcId);
  const portrait = npcPortraits[npcId];
  const unlocked = isNpcUnlocked(state, npcId);
  const npcState = state.npcStates[npcId];
  const relation = state.relationships[npcId] ?? 0;
  const messages = state.chatMessages.filter((message) => !message.speaker || message.speaker === npcId);
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090b0b]/85 p-4 backdrop-blur-sm" onClick={onClose}><section className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto border border-[var(--line-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-[0_30px_100px_rgba(0,0,0,.55)]" onClick={(event) => event.stopPropagation()}><div className="archive-header-dark flex items-center justify-between border-b border-[var(--line)] px-5 py-4 sm:px-8"><div className="flex items-center gap-3"><button type="button" className="icon-button-dark" onClick={onClose} aria-label="关闭人物档案"><ArrowLeft size={16} /></button><div><p className="archive-kicker-dark">ORAN / PERSONAL DOSSIER / {npcId.toUpperCase()}</p><h2 className="serif-display mt-1 text-xl font-semibold text-[#f0e6d6]">{profile.name} · {profile.role}</h2></div></div><button type="button" className="icon-button-dark" onClick={onClose} aria-label="关闭"><X size={18} /></button></div><div className="grid gap-0 lg:grid-cols-[240px_1fr]"><div className="border-b border-[var(--line)] bg-[var(--paper-deep)] p-5 lg:border-r lg:border-b-0"><div className="npc-portrait dossier-portrait flex items-center justify-center" style={portrait.src ? { backgroundImage: `url(${portrait.src})`, backgroundPosition: portrait.position, backgroundSize: portrait.size } : undefined}>{!portrait.src && <span className="serif-display text-7xl font-semibold text-[var(--red-soft)]">{portrait.fallback}</span>}</div>{!unlocked && <div className="mt-3 flex items-center gap-2 text-xs text-[var(--ink-muted)]"><LockKeyhole size={14} />第{getNpcUnlockPart(npcId)}幕结束后开放</div>}{unlocked && <div className="mt-3 flex items-center justify-between text-xs text-[var(--ink-muted)]"><span>{getNpcStatusLabel(npcState.status)}</span><span className="typewriter">关系 {relation > 0 ? "+" : ""}{relation}</span></div>}</div><div className="p-5 sm:p-8"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="archive-kicker-dark">PERSONAL RECORD</p><p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--ink-soft)]">{profile.shortDescription}</p><p className="mt-3 text-xs leading-5 text-[var(--ink-muted)]">关系焦点：{getNpcRelationshipFocus(npcId)}</p></div>{unlocked && <Badge className="archive-badge">{getDialogueDepth(state, npcId)}</Badge>}</div><div className="my-6 border-t border-dotted border-[var(--line)]" /><div className="grid gap-4 sm:grid-cols-2"><div className="dark-record-cell"><p className="archive-kicker-dark">目前关系</p><p className="mt-2 text-sm text-[var(--ink)]">{unlocked ? getRelationLabel(relation, npcId) : "尚未建立记录"}</p></div><div className="dark-record-cell"><p className="archive-kicker-dark">当前状态</p><p className="mt-2 text-sm text-[var(--ink)]">{unlocked ? getNpcStatusLabel(npcState.status) : "档案未开放"}</p></div></div>{unlocked ? <NpcDialogue npcId={npcId} messages={messages} used={state.chatQuestionsByNpc[npcId] ?? 0} onAsk={onAsk} conversations={conversations} activeConversationId={activeConversationId} onOpenConversation={onOpenConversation} onNewConversation={onNewConversation} /> : <div className="mt-7 border-l-2 border-[var(--red)] bg-[var(--red-deep)]/55 px-4 py-4 text-sm leading-6 text-[var(--ink-soft)]">当前章节还没有足够的接触记录。继续推进剧情，人物档案会随着城市事件开放。</div>}</div></div></section></div>;
}
