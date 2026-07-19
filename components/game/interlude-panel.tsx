import { Eye, PenLine, UsersRound } from "lucide-react";
import { useState } from "react";
import { getNpcProfile } from "@/content/npc-data";
import { DialoguePortrait } from "@/components/game/dialogue-portrait";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { InterludeDefinition } from "@/lib/types";

interface Props {
  interlude: InterludeDefinition;
  onResolve: (choiceId: string) => void;
}

export function InterludePanel({ interlude, onResolve }: Props) {
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const selected = interlude.choices.find((choice) => choice.id === selectedChoice);
  return <div className="fixed inset-0 z-[75] flex items-center justify-center bg-[#090b0b]/88 p-4 backdrop-blur-sm" role="presentation">
    <section className="max-h-[92vh] w-full max-w-3xl overflow-y-auto border border-[var(--line-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-[0_30px_100px_rgba(0,0,0,.55)]" role="dialog" aria-modal="true" aria-labelledby="interlude-title">
      <div className="archive-header-dark border-b border-[var(--line)] px-5 py-5 sm:px-8">
        <div className="flex items-start justify-between gap-4"><div><p className="archive-kicker-dark">MANDATORY INTERLUDE / OBSERVER RECORD</p><h2 id="interlude-title" className="serif-display mt-2 text-2xl font-semibold text-[#f0e6d6]">{interlude.title}</h2></div><Eye size={20} className="mt-1 shrink-0 text-[var(--red-soft)]" /></div>
        <p className="mt-3 text-xs leading-6 text-[#c9bdaa]">这是一次NPC之间的独立插曲，不消耗行动点。你不会替他们说话，只决定这场事件如何被推动、记录和记住。</p>
        <div className="mt-4 flex flex-wrap gap-2"><Badge className="archive-badge"><UsersRound size={12} className="mr-1" />{interlude.participants.map((npcId) => getNpcProfile(npcId).name).join(" · ")}</Badge><Badge className="archive-badge">第{interlude.day}子幕 · {interlude.eyebrow}</Badge></div>
      </div>
      <div className="space-y-5 p-5 sm:p-8">
        <div className="border-l-2 border-[var(--sage-soft)] bg-[rgba(105,119,100,.08)] px-4 py-4"><p className="archive-kicker text-[var(--sage-soft)]">你在场</p><p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">{interlude.summary}</p></div>
                <div className="space-y-3">
          {interlude.beats.map((beat, index) => {
            const profile = beat.npcId ? getNpcProfile(beat.npcId) : null;
            return (
              <div key={`${beat.speaker}-${index}`} className="dialogue-slip px-4 py-3">
                <div className="dialogue-interlude-beat">
                  {beat.npcId ? <DialoguePortrait speaker={beat.npcId} /> : <span className="dialogue-avatar"><span>{beat.speaker.slice(0, 1)}</span></span>}
                  <div className="min-w-0 flex-1">
                    <div className="dialogue-message-meta">
                      <span>{beat.speaker}</span>
                      {profile && <span>{profile.role}</span>}
                    </div>
                    <p className="text-sm leading-7 text-[var(--dialogue-ink)]">“{beat.text}”</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>{interlude.fixedOutcome && <div className="border border-[var(--line-strong)] bg-[rgba(143,75,61,.06)] px-4 py-3"><p className="archive-kicker text-[var(--red-soft)]">固定事实</p><p className="mt-2 text-xs leading-6 text-[var(--ink-muted)]">{interlude.fixedOutcome}</p></div>}
        <div><div className="mb-3 flex items-center justify-between gap-3"><p className="archive-kicker text-[var(--sage-soft)]">选择你的介入方式</p><span className="typewriter text-[10px] text-[var(--ink-faint)]">关系记录 / 只可选择一次</span></div><div className="grid gap-3">{interlude.choices.map((choice) => <button key={choice.id} type="button" onClick={() => setSelectedChoice(choice.id)} aria-pressed={selectedChoice === choice.id} className={`border px-4 py-4 text-left transition ${selectedChoice === choice.id ? "border-[var(--red-soft)] bg-[rgba(143,75,61,.10)]" : "border-[var(--line-strong)] hover:border-[var(--red-soft)]"}`}><span className="block text-sm font-semibold text-[var(--ink)]">{choice.label}</span><span className="mt-1 block text-xs leading-6 text-[var(--ink-muted)]">{choice.description}</span></button>)}</div></div>
        {selected && <div className="border-l-2 border-[var(--red-soft)] bg-[rgba(143,75,61,.06)] px-4 py-3"><p className="archive-kicker text-[var(--red-soft)]">这场记录会留下</p><p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">{selected.consequence}</p><p className="mt-2 text-xs leading-6 text-[var(--ink-muted)]">{selected.memory}</p></div>}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--line-strong)] pt-5"><p className="flex items-center gap-2 text-[11px] leading-5 text-[var(--ink-faint)]"><PenLine size={13} />关系变化会进入人物记忆，不改变本幕AP。</p><Button onClick={() => selectedChoice && onResolve(selectedChoice)} disabled={!selectedChoice}>写入插曲记录</Button></div>
      </div>
    </section>
  </div>;
}

