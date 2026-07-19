"use client";

import { ArrowRight, FileSearch, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getOptionalActionAvailability } from "@/lib/game-engine";
import type { ChoiceDefinition, GameState, InvestigationEvent } from "@/lib/types";
import { useState } from "react";

interface Props { event: InvestigationEvent; state: GameState; onConfirm: (choice: ChoiceDefinition) => void; onCancel: () => void; }

export function InvestigationModal({ event, state, onConfirm, onCancel }: Props) {
  const [pending, setPending] = useState<ChoiceDefinition | null>(null);
  const availability = pending ? getOptionalActionAvailability(state, pending) : undefined;
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090b0b]/80 p-4 backdrop-blur-sm" role="presentation" onMouseDown={onCancel}>
    <div className="paper-sheet max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-[var(--paper)] p-6 shadow-[0_18px_50px_rgba(0,0,0,.5)]" role="dialog" aria-modal="true" aria-labelledby="investigation-title" onMouseDown={(eventMouse) => eventMouse.stopPropagation()}>
      <div className="relative z-10 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center border border-[var(--sage-soft)] bg-[rgba(105,119,100,.2)] text-[var(--sage-soft)]"><FileSearch size={17} /></span><div><p className="archive-kicker">OPTIONAL INVESTIGATION / 1—2 AP</p><h2 id="investigation-title" className="mt-1 text-xl font-semibold text-[var(--ink)]">{event.title}</h2></div></div>
        <Button aria-label="关闭调查" variant="ghost" size="icon" onClick={onCancel}><X size={16} /></Button>
      </div>
      <div className="relative z-10 mt-5 border-l-4 border-[var(--sage-soft)] bg-[rgba(105,119,100,.16)] px-4 py-3"><p className="text-sm font-semibold leading-6 text-[var(--ink)]">{event.description}</p><p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">{event.body}</p></div>
      {!pending ? <div className="relative z-10 mt-6 space-y-2"><p className="archive-kicker mb-3">调查判断 / FIELD DECISION</p>{event.choices.map((choice) => { const result = getOptionalActionAvailability(state, choice); return <button key={choice.id} type="button" disabled={!result.available} onClick={() => setPending(choice)} className={`flex w-full items-start gap-3 border px-4 py-4 text-left transition ${result.available ? "border-[var(--line-strong)] hover:border-[var(--red-soft)] hover:bg-[rgba(125,91,65,.14)]" : "border-dashed border-[var(--line)] opacity-50"}`}><span className="mt-0.5 text-[var(--red-soft)]">{result.available ? "□" : "×"}</span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-[var(--ink)]">{choice.label}</span><span className="mt-1 block text-xs leading-5 text-[var(--ink-muted)]">{choice.description}</span>{!result.available && <span className="mt-2 block text-[10px] leading-4 text-[var(--red-soft)]">{result.reasons.join("；")}</span>}</span><ArrowRight size={15} className="mt-1 shrink-0 text-[var(--ink-faint)]" /></button>; })}</div> : <div className="relative z-10 mt-6 border border-[var(--line)] bg-[rgba(255,255,255,.025)] px-4 py-4"><p className="archive-kicker">已选择调查方向</p><p className="mt-2 text-sm font-semibold text-[var(--ink)]">{pending.label}</p><p className="mt-2 text-xs leading-5 text-[var(--ink-muted)]">{pending.description}</p>{availability && availability.reasons.length > 0 && <p className="mt-3 text-xs text-[var(--red-soft)]">{availability.reasons.join("；")}</p>}<div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={() => setPending(null)}>返回选择</Button><Button disabled={!availability?.available} onClick={() => onConfirm(pending)}>确认调查 <ArrowRight size={15} /></Button></div></div>}
      <p className="relative z-10 mt-5 typewriter text-[10px] leading-5 text-[var(--ink-muted)]">调查不会推进主线，但会消耗行动点，并可能改变后续的人物、线索和资源。</p>
    </div>
  </div>;
}
