"use client";

import { AlertTriangle, ArrowRight, ChevronDown, Timer, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { describeStatDelta, getChoiceActionCost, getStatImpactTone } from "@/lib/game-engine";
import type { ChoiceDefinition, StatKey } from "@/lib/types";

const copy = {
  title: "确认这项行动？",
  cost: "本次行动消耗",
  ap: "点行动点",
  expected: "查看即时影响",
  future: "它会写入记录，影响后续角色、线索、标记和章节结算。",
  cancel: "再想想",
  confirm: "确认记录",
};

export function ConfirmChoice({ choice, onConfirm, onCancel }: { choice: ChoiceDefinition; onConfirm: () => void; onCancel: () => void }) {
  const deltas = Object.entries(choice.deltas).filter(([, value]) => typeof value === "number" && value !== 0) as Array<[StatKey, number]>;
  const cost = getChoiceActionCost(choice);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090b0b]/80 p-4 backdrop-blur-sm" role="presentation" onMouseDown={onCancel}>
      <div className="paper-sheet w-full max-w-md bg-[var(--paper)] p-6 shadow-[0_18px_50px_rgba(0,0,0,.5)]" role="dialog" aria-modal="true" aria-labelledby="confirm-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="relative z-10 mb-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center border border-[var(--red-soft)] bg-[var(--red-deep)] text-[var(--red-pale)]"><AlertTriangle size={17} /></span><div><p className="archive-kicker">RECORD CONFIRMATION</p><h2 id="confirm-title" className="mt-1 text-lg font-semibold text-[var(--ink)]">{copy.title}</h2></div></div>
          <Button aria-label={copy.cancel} variant="ghost" size="icon" onClick={onCancel}><X size={16} /></Button>
        </div>
        <div className="relative z-10 border-l-4 border-[var(--red)] bg-[var(--red-deep)]/55 px-4 py-3"><p className="text-sm font-semibold leading-6 text-[var(--ink)]">{choice.label}</p><p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">{choice.description}</p></div>
        <div className="relative z-10 mt-4 flex items-center gap-2 border border-[var(--line)] bg-[rgba(255,255,255,.025)] px-4 py-3 text-xs text-[var(--ink-soft)]"><Timer size={14} className="text-[var(--red-soft)]" />{copy.cost} {cost} {copy.ap}</div>
        {deltas.length > 0 && <details className="group relative z-10 mt-3 border border-[var(--line)] bg-[rgba(255,255,255,.025)]"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[var(--ink-muted)] marker:hidden"><span className="archive-kicker">{copy.expected}</span><ChevronDown size={15} className="shrink-0 transition-transform duration-200 group-open:rotate-180" /></summary><div className="border-t border-[var(--line)] px-4 py-3"><div className="flex flex-wrap gap-x-4 gap-y-2">{deltas.map(([key, value]) => <span key={key} className="text-xs text-[var(--ink-soft)]"><strong className={getStatImpactTone(key, value)}>{describeStatDelta(key, value)}</strong></span>)}</div></div></details>}
        {choice.consequence && <p className="relative z-10 mt-4 border-l-2 border-[var(--sage-soft)]/70 pl-3 text-xs leading-5 text-[var(--ink-soft)]">{choice.consequence}</p>}
        <p className="relative z-10 mt-4 typewriter text-[10px] leading-5 text-[var(--ink-muted)]">{copy.future}</p>
        <div className="relative z-10 mt-6 flex justify-end gap-2"><Button variant="outline" onClick={onCancel}>{copy.cancel}</Button><Button onClick={onConfirm}>{copy.confirm} <ArrowRight size={15} /></Button></div>
      </div>
    </div>
  );
}
