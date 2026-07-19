"use client";

import { AlertTriangle, ArrowRight, Archive, CheckCircle2, Link2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ChapterSettlement } from "@/lib/types";

export function ChapterSettlementPanel({ settlement, onContinue }: { settlement: ChapterSettlement; onContinue: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090b0b]/80 p-4 backdrop-blur-sm" role="presentation">
      <div className="paper-sheet max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-[var(--paper)] p-6 shadow-[0_18px_50px_rgba(0,0,0,.5)] sm:p-8]" role="dialog" aria-modal="true" aria-labelledby="settlement-title">
        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3"><span className={`flex h-10 w-10 items-center justify-center ${settlement.passed ? "bg-[var(--sage-soft)] text-[var(--paper)]" : "bg-[var(--red)] text-[var(--paper)]"}`}><Archive size={17} /></span><div><p className="archive-kicker">CHAPTER SETTLEMENT / 章节结算</p><h2 id="settlement-title" className="serif-display mt-1 text-2xl font-semibold text-[var(--ink)]">{settlement.title}</h2></div></div>
          <div className="text-right"><p className={`archive-kicker ${settlement.passed ? "text-[var(--sage-soft)]" : "text-[var(--red-soft)]"}`}>{settlement.passed ? "结算通过" : "结算失败"}</p><span className="typewriter text-[10px] text-[var(--ink-faint)]">DAY {settlement.day}</span></div>
        </div>

        <div className={`relative z-10 mt-6 border-l-4 px-4 py-3 ${settlement.passed ? "border-[var(--sage-soft)] bg-[rgba(105,119,100,.12)]" : "border-[var(--red-soft)] bg-[rgba(138,48,45,.12)]"}`}><p className="archive-kicker">本幕目标</p><p className="mt-2 text-sm leading-6 text-[var(--ink)]">{settlement.objective}</p><p className="mt-2 text-xs text-[var(--ink-muted)]">{settlement.objectiveMet ? "已达成" : "未达成"}</p></div>

        <div className="relative z-10 mt-5 grid gap-3 sm:grid-cols-5">{[["疫情", settlement.stats.epidemic], ["信任", settlement.stats.trust], ["资源", settlement.stats.resources], ["团结", settlement.stats.solidarity], ["诚实", settlement.stats.honesty]].map(([label, value]) => <div key={label} className="border border-[var(--line)] bg-[rgba(255,255,255,.025)] px-3 py-3"><p className="archive-kicker">{label}</p><p className="mt-2 typewriter text-xl font-semibold text-[var(--ink-soft)]">{value}</p></div>)}</div>

        <div className="relative z-10 mt-4 border border-[var(--line)] bg-[rgba(255,255,255,.025)] px-4 py-3 text-xs leading-5 text-[var(--ink-muted)]">结算规则：本幕目标与关键决定必须完成；普通状态指标最多允许一项未达标。警告线会增加下一幕压力，但不会单独结束游戏；达到硬失败线时，本幕结算会直接失败。</div>

        <div className="relative z-10 mt-7 grid gap-6 md:grid-cols-3">
          <section><div className="mb-3 flex items-center gap-2"><CheckCircle2 size={15} className="text-[var(--sage-soft)]" /><h3 className="text-sm font-semibold text-[var(--ink)]">本幕留下的影响</h3></div><ul className="space-y-2 text-xs leading-5 text-[var(--ink-soft)]">{settlement.highlights.map((item) => <li key={item} className="border-l-2 border-[var(--sage-soft)]/60 pl-3">{item}</li>)}</ul></section>
          <section><div className="mb-3 flex items-center gap-2"><AlertTriangle size={15} className="text-[var(--red-soft)]" /><h3 className="text-sm font-semibold text-[var(--ink)]">下一幕的压力</h3></div><ul className="space-y-2 text-xs leading-5 text-[var(--ink-soft)]">{settlement.pressures.map((item) => <li key={item} className="border-l-2 border-[var(--red-soft)]/60 pl-3">{item}</li>)}</ul></section>
          <section><div className="mb-3 flex items-center gap-2"><Link2 size={15} className="text-[#d2b38b]" /><h3 className="text-sm font-semibold text-[var(--ink)]">会被带走的东西</h3></div><ul className="space-y-2 text-xs leading-5 text-[var(--ink-soft)]">{settlement.carryovers.map((item) => <li key={item} className="border-l-2 border-[#d2b38b]/60 pl-3">{item}</li>)}</ul></section>
        </div>

        <div className="relative z-10 mt-7 border-t border-[var(--line)] pt-5"><div className="mb-3 flex items-center gap-2"><CheckCircle2 size={15} className="text-[var(--sage-soft)]" /><h3 className="text-sm font-semibold text-[var(--ink)]">通关检查 / 失败线</h3></div><div className="grid gap-2 sm:grid-cols-2">{settlement.criteria.map((criterion) => <div key={criterion} className={`flex items-center gap-2 text-xs ${settlement.failedCriteria.includes(criterion) ? "text-[var(--red-soft)]" : "text-[var(--sage-soft)]"}`}>{settlement.failedCriteria.includes(criterion) ? <XCircle size={14} /> : <CheckCircle2 size={14} />}{criterion}</div>)}</div>{settlement.failedCriteria.length > 0 && <p className="mt-3 text-xs text-[var(--red-soft)]">失败原因：{settlement.failedCriteria.join("；")}</p>}</div>

        {settlement.passed && <div className="relative z-10 mt-8 flex justify-end border-t border-[var(--line)] pt-5"><Button onClick={onContinue}>继续进入下一幕 <ArrowRight size={15} /></Button></div>}
      </div>
    </div>
  );
}