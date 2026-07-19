"use client";

import { BookMarked, FileSearch, Layers3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { GameState } from "@/lib/types";

export function GameLog({ state }: { state: GameState }) {
  const latest = state.chapterSettlements[state.chapterSettlements.length - 1];
  return <Card className="mb-5 archive-card"><CardHeader className="archive-header px-5 py-4"><p className="archive-kicker mb-2">GAME LOOP / FIELD LOG</p><CardTitle className="flex items-center gap-2 text-lg"><Layers3 size={16} />行动与阶段</CardTitle></CardHeader><CardContent className="space-y-4 p-5"><div className="grid grid-cols-2 gap-2"><div className="record-block"><p className="archive-kicker flex items-center gap-1"><FileSearch size={11} />调查</p><p className="mt-1 typewriter text-lg text-[var(--ink)]">{state.completedInvestigations.length}</p><p className="text-[10px] text-[var(--ink-muted)]">已完成的现场调查</p></div><div className="record-block"><p className="archive-kicker flex items-center gap-1"><BookMarked size={11} />结算</p><p className="mt-1 typewriter text-lg text-[var(--ink)]">{state.chapterSettlements.length}</p><p className="text-[10px] text-[var(--ink-muted)]">已跨过的阶段</p></div></div>{latest ? <div className="border-l-2 border-[var(--red-soft)] bg-[var(--red-deep)]/35 px-3 py-3"><p className="archive-kicker text-[var(--red-soft)]">最近阶段</p><p className="mt-1 text-xs font-semibold text-[var(--ink)]">{latest.title}</p><p className="mt-2 text-[11px] leading-5 text-[var(--ink-muted)]">{latest.pressures[0]}</p></div> : <p className="text-xs leading-5 text-[var(--ink-muted)]">每次跨幕后，这里会保留一份城市状态结算。</p>}</CardContent></Card>;
}
