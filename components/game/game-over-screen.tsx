"use client";

import { AlertOctagon, ArrowLeft, CheckCircle2, History, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GameState } from "@/lib/types";

interface GameOverScreenProps {
  state: GameState;
  onReset: () => void;
  onRewindPreviousDay: () => void;
  onRewindChapter: () => void;
}

export function GameOverScreen({ state, onReset, onRewindPreviousDay, onRewindChapter }: GameOverScreenProps) {
  const settlement = state.lastSettlement;
  const canRewindPreviousDay = Boolean(state.lastActionSnapshot);
  const canRewindChapter = Boolean(settlement && state.chapterSnapshots[settlement.chapterId]);
  return (
    <main className="paper-field min-h-screen bg-[#141615] px-4 py-8 text-[var(--ink)] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl animate-floatIn">
        <div className="mb-5 archive-kicker text-[var(--ink-muted)]">ORAN MUNICIPAL HEALTH OFFICE / FAILED SETTLEMENT</div>
        <section className="ending-card overflow-hidden">
          <div className="border-b border-[var(--line)] bg-[var(--paper-deep)]/50 px-6 py-6 sm:px-10">
            <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center bg-[var(--red)] text-[var(--paper)]"><AlertOctagon size={20} /></span><div><p className="archive-kicker text-[var(--red-soft)]">结算失败 / GAME OVER</p><h1 className="serif-display mt-2 text-3xl font-semibold text-[var(--ink)]">城市没有等到下一幕</h1></div></div>
          </div>
          <div className="space-y-6 px-6 py-7 sm:px-10 sm:py-9">
            <div className="border-l-4 border-[var(--red-soft)] bg-[rgba(138,48,45,.13)] px-4 py-4"><p className="archive-kicker">失败原因</p><p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">{state.gameOverReason ?? settlement?.failedCriteria.join("；") ?? "本幕的通关条件未满足。"}</p></div>
            {settlement && <div className="border border-[var(--line)] bg-[var(--paper-deep)]/35 px-4 py-4"><p className="archive-kicker">本幕失败判定</p><div className="mt-3 flex items-center gap-2 text-xs"><span className="text-[var(--ink-muted)]">核心目标</span>{settlement.objectiveMet ? <CheckCircle2 size={14} className="text-[var(--sage-soft)]" /> : <XCircle size={14} className="text-[var(--red-soft)]" />}<span className={settlement.objectiveMet ? "text-[var(--sage-soft)]" : "text-[var(--red-soft)]"}>{settlement.objectiveMet ? "已达成" : "未达成"}</span></div><div className="mt-3 grid gap-2 sm:grid-cols-2">{settlement.criteria.map((criterion) => <div key={criterion} className={`flex items-center gap-2 text-xs ${settlement.failedCriteria.includes(criterion) ? "text-[var(--red-soft)]" : "text-[var(--sage-soft)]"}`}>{settlement.failedCriteria.includes(criterion) ? <XCircle size={14} /> : <CheckCircle2 size={14} />}{criterion}</div>)}</div><p className="mt-3 text-xs leading-5 text-[var(--ink-muted)]">警告线不会单独导致失败；本次失败来自核心目标、关键决定、普通指标累计失守，或触发了硬失败线。</p></div>}
            {settlement && <div><p className="archive-kicker">结算快照 / DAY {settlement.day}</p><div className="mt-3 grid gap-2 sm:grid-cols-5">{[["疫情", settlement.stats.epidemic], ["信任", settlement.stats.trust], ["资源", settlement.stats.resources], ["团结", settlement.stats.solidarity], ["诚实", settlement.stats.honesty]].map(([label, value]) => <div key={label} className="border border-[var(--line)] px-3 py-3"><p className="archive-kicker">{label}</p><p className="mt-1 typewriter text-lg">{value}</p></div>)}</div></div>}
            <div><p className="archive-kicker">你可以回到失败前的安全点重新选择，或直接回到本章节开始。</p></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button variant="outline" size="lg" onClick={onRewindPreviousDay} disabled={!canRewindPreviousDay}><ArrowLeft size={16} />回到失败前安全点</Button>
              <Button variant="outline" size="lg" onClick={onRewindChapter} disabled={!canRewindChapter}><History size={16} />回到本章节开始</Button>
            </div>
            <Button size="lg" onClick={onReset}><RotateCcw size={16} />重新开始</Button>
          </div>
        </section>
      </div>
    </main>
  );
}
