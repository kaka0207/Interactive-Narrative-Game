"use client";

import { MessageCircle, Send, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { getNpcProfile } from "@/content/npc-data";
import { DialoguePortrait } from "@/components/game/dialogue-portrait";
import { getForcedDialogueApproaches } from "@/content/orlan-forced-dialogues";
import type { ForcedDialogueApproach, ForcedDialogueDefinition } from "@/content/orlan-forced-dialogues";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SpeechInputButton } from "@/components/game/speech-input-button";

interface Props {
  dialogue: ForcedDialogueDefinition;
  onAsk: (npcId: ForcedDialogueDefinition["npcId"], question: string) => Promise<string | void>;
  onComplete: (dialogue: ForcedDialogueDefinition, approach: ForcedDialogueApproach) => void;
}

export function ForcedDialoguePanel({ dialogue, onAsk, onComplete }: Props) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedApproach, setSelectedApproach] = useState<ForcedDialogueApproach | null>(null);
  const profile = getNpcProfile(dialogue.npcId);
  const approaches = getForcedDialogueApproaches(dialogue);

  async function submit() {
    const trimmed = question.trim();
    if (!trimmed || !selectedApproach || loading) return;
    setLoading(true);
    setQuestion("");
    const response = await onAsk(dialogue.npcId, trimmed);
    setAnswer(response || "对方没有立即回答。沉默本身也被写进了这一幕的记录。\n\n你可以结束这次必要的交谈。\n");
    setLoading(false);
  }

  return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#090b0b]/85 p-4 backdrop-blur-sm" role="presentation">
    <section className="max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-[var(--line-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-[0_30px_100px_rgba(0,0,0,.55)]" role="dialog" aria-modal="true" aria-labelledby="forced-dialogue-title">
      <div className="archive-header-dark border-b border-[var(--line)] px-5 py-5 sm:px-8">
        <div className="flex items-start justify-between gap-4"><div><p className="archive-kicker-dark">MANDATORY NPC CHECKPOINT / SUBACT {String(dialogue.subact).padStart(2, "0")}</p><h2 id="forced-dialogue-title" className="serif-display mt-2 text-2xl font-semibold text-[#f0e6d6]">{dialogue.title}</h2></div><ShieldAlert size={20} className="mt-1 shrink-0 text-[var(--red-soft)]" /></div>
        <p className="mt-3 text-xs leading-6 text-[#c9bdaa]">这一段对话不消耗行动点。你必须先回应{profile.name}，才能继续写下本子幕的主线选择。</p>
      </div>
      <div className="space-y-5 p-5 sm:p-8">
        <div className="dialogue-slip px-4 py-4"><div className="dialogue-speaker-heading"><DialoguePortrait speaker={dialogue.npcId} size="md" /><div><div className="mb-1 flex items-center gap-2 archive-kicker text-[var(--red-soft)]"><MessageCircle size={13} />{profile.name}</div><p className="text-[11px] text-[var(--ink-muted)]">{profile.role}</p></div></div><p className="text-[15px] leading-7 text-[var(--dialogue-ink)]">“{dialogue.opening}”</p></div>
        <div className="border-l-2 border-[var(--sage-soft)] bg-[rgba(105,119,100,.08)] px-4 py-3"><p className="archive-kicker text-[var(--sage-soft)]">WHY THIS MATTERS</p><p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">{dialogue.purpose}</p></div>
        <div>
          <div className="mb-2 flex items-center justify-between gap-3"><p className="archive-kicker text-[var(--sage-soft)]">CHOOSE YOUR ANGLE</p><p className="text-[11px] text-[var(--ink-faint)]">三种问法，三种后续记录</p></div>
          <div className="grid gap-2 sm:grid-cols-3">
            {approaches.map((approach) => <button key={approach.id} type="button" disabled={loading || Boolean(answer)} onClick={() => { setSelectedApproach(approach.id); setQuestion(approach.prompt); setAnswer(""); }} aria-pressed={selectedApproach === approach.id} className={"flex min-h-[94px] flex-col items-start gap-2 border px-3 py-3 text-left transition " + (selectedApproach === approach.id ? "border-[var(--red-soft)] bg-[rgba(143,75,61,.10)]" : "border-[var(--line-strong)] hover:border-[var(--red-soft)]") + " disabled:cursor-not-allowed disabled:opacity-50"}><span className="text-sm font-semibold text-[var(--ink)]">{approach.label}</span><span className="text-[11px] leading-5 text-[var(--ink-muted)]">{approach.prompt}</span></button>)}
          </div>
        </div>
        {selectedApproach && <div className="border-l-2 border-[var(--red-soft)] bg-[rgba(143,75,61,.06)] px-4 py-3"><p className="archive-kicker text-[var(--red-soft)]">选择的后果</p><p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">{approaches.find((approach) => approach.id === selectedApproach)?.outcome}</p></div>}
        {answer && <div className="border border-[var(--line)] bg-[rgba(255,255,255,.04)] px-4 py-4"><p className="archive-kicker text-[var(--sage-soft)]">{profile.name} / 回应</p><p className="mt-2 whitespace-pre-line text-sm leading-7 text-[var(--ink-soft)]">{answer}</p></div>}
        <div><div className="mb-2 flex items-center justify-between gap-3"><p className="text-xs text-[var(--ink-muted)]">你可以在已选角度上改写问句，但这次对话只会记下一条路径。</p><span className="typewriter text-[10px] text-[var(--ink-faint)]">{selectedApproach ? "已选定" : "请先选择"}</span></div><div className="flex items-end gap-2"><Textarea value={question} onChange={(event) => setQuestion(event.target.value)} disabled={loading || Boolean(answer)} placeholder={"写下你想问" + profile.name + "的问题……"} className="min-w-0 min-h-[74px] flex-1 border-[var(--line-strong)] bg-[rgba(255,255,255,.04)] text-[var(--ink)]" /><SpeechInputButton value={question} onChange={setQuestion} disabled={loading || Boolean(answer)} /><Button size="icon" onClick={() => void submit()} disabled={!question.trim() || !selectedApproach || loading || Boolean(answer)} aria-label="发送问题"><Send size={15} /></Button></div></div>
        <div className="flex items-center justify-between gap-3 border-t border-[var(--line-strong)] pt-5"><p className="typewriter text-[10px] text-[var(--ink-faint)]">对话完成后，人物的态度和这条路径会进入后续档案。</p><Button onClick={() => selectedApproach && onComplete(dialogue, selectedApproach)} disabled={!answer || !selectedApproach}>写入对话并继续</Button></div>
      </div>
    </section>
  </div>;
}
