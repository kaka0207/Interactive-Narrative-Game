"use client";

import { Archive, BookOpen, FileText, History, RotateCcw, ScrollText, UserRound } from "lucide-react";
import { getNpcProfile } from "@/content/npc-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { chapterOrder, describeStatDelta, getNpcStatusLabel, getRelationLabel, getStatImpactTone } from "@/lib/game-engine";
import { isNpcUnlocked } from "@/lib/npc-access";
import type { GameState, NpcId, StatKey } from "@/lib/types";

interface CityRecordProps {
  state: GameState;
  onReset: () => void;
  onRewind: (chapterId: string) => void;
  onGenerateChronicle: () => void;
  chronicleLoading: boolean;
  onOpenNpc: (npcId: NpcId) => void;
}
type VisibleStat = "epidemic" | "trust" | "resources" | "solidarity" | "honesty";
const statDefinitions: Array<{ key: VisibleStat; label: string; color: string; note: string }> = [
  { key: "epidemic", label: "疫情压力", color: "bg-[#a8463c]", note: "越高越危险" },
  { key: "trust", label: "公众信任", color: "bg-[#697764]", note: "城市的耐心" },
  { key: "resources", label: "医疗资源", color: "bg-[#92795f]", note: "有限的手段" },
  { key: "solidarity", label: "社会团结", color: "bg-[#a38b6c]", note: "互助是否成网" },
  { key: "honesty", label: "记录诚实", color: "bg-[#6e6b87]", note: "事实能否被核对" },
];
const statNames: Record<StatKey, string> = { epidemic: "疫情", trust: "信任", resources: "资源", solidarity: "团结", honesty: "诚实", rieuxRelation: "里厄" };

export function CityRecord({ state, onReset, onRewind, onGenerateChronicle, chronicleLoading, onOpenNpc }: CityRecordProps) {
  const latestChronicle = state.chronicles[state.chronicles.length - 1];
  const recentImpacts = [...state.impactLog].reverse().slice(0, 5);
  return (
    <Card className="archive-card">
      <CardHeader className="archive-header px-5 py-4">
        <div className="flex items-start justify-between gap-3"><div><p className="archive-kicker mb-2">PUBLIC HEALTH / ARCHIVE</p><CardTitle className="flex items-center gap-2 text-xl"><Archive size={17} strokeWidth={1.5} />城市档案</CardTitle></div><Badge>{state.dailyActionsUsed.length} / 1 场景行动</Badge></div>
        <div className="mt-4 flex items-center justify-between typewriter text-[9px] tracking-[0.14em] text-[var(--ink-faint)]"><span>ORAN / FILE 01</span><span>SUBACT {state.day}</span></div>
      </CardHeader>
      <CardContent className="space-y-6 p-5">
        <section><div className="mb-3 flex items-end justify-between"><h2 className="archive-kicker">城市状态 / 05</h2><span className="typewriter text-[9px] text-[var(--ink-faint)]">0 — 100</span></div><div className="space-y-4">{statDefinitions.map((stat) => <div key={stat.key}><div className="mb-1.5 flex items-end justify-between gap-2"><div><p className="text-sm font-semibold text-[var(--ink)]">{stat.label}</p><p className="text-[10px] text-[var(--ink-muted)]">{stat.note}</p></div><span className="typewriter text-sm font-semibold text-[var(--ink-soft)]">{state.stats[stat.key]}</span></div><Progress value={state.stats[stat.key]} indicatorClassName={stat.color} /></div>)}</div></section>
        <div className="newspaper-rule" />
        <section><div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]"><ScrollText size={15} />本幕纪事</h2><span className="typewriter text-[10px] text-[var(--ink-faint)]">仅作记录</span></div>{latestChronicle ? <div className="border-l-2 border-[var(--red)] bg-[var(--red-deep)]/45 px-3 py-3"><p className="serif-display text-base font-semibold text-[var(--ink)]">{latestChronicle.title}</p><p className="mt-2 line-clamp-5 text-xs leading-5 text-[var(--ink-soft)]">{latestChronicle.body}</p></div> : <p className="text-xs leading-5 text-[var(--ink-muted)]">还没有生成本幕纪事。它只负责讲述已经发生的选择，不会改写规则。</p>}<Button variant="subtle" className="mt-3 w-full border-b" onClick={onGenerateChronicle} disabled={chronicleLoading}><ScrollText size={14} />{chronicleLoading ? "正在整理…" : "生成本幕纪事"}</Button></section>
        <section><div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]"><FileText size={15} />行动影响</h2><span className="typewriter text-[10px] text-[var(--ink-faint)]">最近 {recentImpacts.length} 条</span></div>{recentImpacts.length > 0 ? <div className="space-y-3">{recentImpacts.map((impact) => <article key={impact.id} className="border-l-2 border-[var(--red-soft)] bg-[rgba(255,255,255,.025)] px-3 py-3"><p className="archive-kicker text-[var(--red-soft)]">{impact.sceneTitle}</p><p className="mt-1 text-xs font-semibold leading-5 text-[var(--ink)]">{impact.choiceLabel}</p><p className="mt-2 line-clamp-3 text-[11px] leading-5 text-[var(--ink-soft)]">{impact.consequence}</p><div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">{Object.entries(impact.deltas).filter(([, value]) => Number(value) !== 0).map(([key, value]) => <span key={key} className={`text-[10px] ${getStatImpactTone(key as StatKey, Number(value)) === "negative" ? "text-[var(--red-soft)]" : "text-[var(--sage-soft)]"}`}>{describeStatDelta(key as StatKey, Number(value))}</span>)}</div>{impact.notes.length > 0 && <p className="mt-2 border-t border-dotted border-[var(--line)] pt-2 text-[10px] leading-4 text-[var(--ink-muted)]">{impact.notes.slice(0, 3).join(" · ")}</p>}</article>)}</div> : <p className="text-xs leading-5 text-[var(--ink-muted)]">第一次选择之后，这里会保存它在城市里留下的痕迹。</p>}</section>
        <section><div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]"><UserRound size={15} />核心人物</h2><span className="typewriter text-[10px] text-[var(--ink-faint)]">点击查看档案</span></div><div className="space-y-2">{Object.entries(state.npcStates).map(([id, npc]) => { const npcId = id as NpcId; const profile = getNpcProfile(npcId); const relation = state.relationships[npcId] ?? 0; const unlocked = isNpcUnlocked(state, npcId); return <button key={id} type="button" disabled={!unlocked} onClick={() => onOpenNpc(npcId)} className={`record-block flex w-full items-center gap-2 text-left transition ${unlocked ? "hover:bg-[rgba(125,91,65,.18)]" : "opacity-45"}`}><div className={`h-2 w-2 ${npc.alive ? "bg-[var(--sage-soft)]" : "bg-[var(--red)]"}`} /><div className="min-w-0"><p className="text-xs font-semibold text-[var(--ink)]">{profile.name}<span className="ml-1 font-normal text-[var(--ink-muted)]">{unlocked ? getNpcStatusLabel(npc.status) : "未开放"}</span></p><p className="text-[10px] text-[var(--ink-muted)]">{unlocked ? "关系：" + getRelationLabel(relation, npcId) : "继续推进剧情"}</p></div><span className="ml-auto typewriter text-[10px] text-[var(--ink-muted)]">{unlocked ? (relation > 0 ? "+" : "") + relation : ""}</span></button>; })}</div></section>
        <section className="border-y border-[var(--line)] py-4"><div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]"><History size={15} />章节回溯</h2><span className="typewriter text-[10px] text-[var(--ink-faint)]">已保存 {Object.keys(state.chapterSnapshots).length}/5</span></div><div className="grid grid-cols-5 gap-1">{chapterOrder.map((chapterId, index) => { const available = Boolean(state.chapterSnapshots[chapterId]); return <button key={chapterId} type="button" disabled={!available || chapterId === state.chapterId} onClick={() => onRewind(chapterId)} className={`border px-1 py-2 text-[10px] ${chapterId === state.chapterId ? "border-[var(--red-soft)] bg-[var(--red-deep)] text-[var(--red-pale)]" : available ? "border-[var(--line-strong)] text-[var(--ink-soft)] hover:border-[var(--red-soft)]" : "border-dashed border-[var(--line)] text-[var(--ink-faint)]"}`}>第{index + 1}幕</button>; })}</div><p className="mt-2 text-[10px] leading-4 text-[var(--ink-muted)]">回溯会从该幕开始重新计算后续选择。</p></section>
        <section><div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]"><BookOpen size={15} />发现的线索</h2><span className="typewriter text-[10px] text-[var(--ink-faint)]">{state.discoveredClues.length} 件</span></div>{state.discoveredClues.length > 0 ? <ul className="space-y-2">{state.discoveredClues.slice(-8).map((clue) => <li key={clue} className="ledger-row flex gap-2 text-xs leading-5 text-[var(--ink-soft)]"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[var(--red)]" />{clue}</li>)}</ul> : <p className="text-xs leading-5 text-[var(--ink-muted)]">档案暂时空白。</p>}</section>
        <section><h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--ink)]"><FileText size={15} />关键决定</h2>{state.decisions.length > 0 ? <ol className="border-l border-[var(--line-strong)] pl-4">{state.decisions.slice(-8).map((decision, index) => <li key={decision.choiceId + "-" + index} className="relative pb-3 text-xs leading-5 text-[var(--ink-soft)] last:pb-0"><span className="absolute -left-[21px] top-1 h-2.5 w-2.5 border border-[var(--red-soft)] bg-[var(--paper)]" /><span className="typewriter mr-1 text-[9px] text-[var(--ink-faint)]">{String(index + 1).padStart(2, "0")}</span>{decision.label}<span className="ml-2 typewriter text-[9px] text-[var(--ink-faint)]">{decision.actionCost ?? 0} AP</span></li>)}</ol> : <p className="text-xs leading-5 text-[var(--ink-muted)]">还没有决定被归档。</p>}</section>
        <Button variant="subtle" className="w-full border-b" onClick={onReset}><RotateCcw size={14} />重新开始</Button>
      </CardContent>
    </Card>
  );
}