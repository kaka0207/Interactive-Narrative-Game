"use client";

import { Activity, HeartHandshake, PackageOpen, RadioTower, ShieldCheck, Sparkles } from "lucide-react";
import type { GameState } from "@/lib/types";
import { getPlayerWorkStyle } from "@/lib/game-engine";
import { getMicroScenesThisChapter } from "@/lib/micro-scenes";

export function GameStatusStrip({ state }: { state: GameState }) {
  const chapterMicroScenes = getMicroScenesThisChapter(state);
  const items = [
    ["子幕", "第" + state.day + "子幕", ShieldCheck, "text-[var(--ink-soft)]"],
    ["行动点", state.stats.actionPoints + "/3", Activity, state.stats.actionPoints <= 1 ? "text-[var(--red-soft)]" : "text-[var(--sage-soft)]"],
    ["疫情压力", String(state.stats.epidemic), RadioTower, state.stats.epidemic >= 65 ? "text-[var(--red-soft)]" : "text-[var(--ink-soft)]"],
    ["资源", String(state.stats.resources), PackageOpen, state.stats.resources < 30 ? "text-[var(--red-soft)]" : "text-[var(--ink-soft)]"],
    ["团结", String(state.stats.solidarity), HeartHandshake, state.stats.solidarity >= 60 ? "text-[var(--sage-soft)]" : "text-[var(--ink-soft)]"],
    ["本章微场景", chapterMicroScenes + "/1", Sparkles, chapterMicroScenes >= 1 ? "text-[var(--red-soft)]" : "text-[var(--sage-soft)]"],
    ["工作方式", getPlayerWorkStyle(state), Sparkles, "text-[var(--ink-soft)]"],
  ] as const;
  return <section className="mx-auto grid max-w-[1540px] gap-px border-x border-b border-[var(--line)] bg-[var(--line)] px-4 sm:grid-cols-3 sm:px-6 lg:grid-cols-7 lg:px-8">{items.map(([label, value, Icon, color]) => <div key={label} className="flex items-center gap-3 bg-[var(--paper)] px-4 py-3"><Icon size={15} className={color} /><div><p className="archive-kicker text-[9px]">{label}</p><p className={`typewriter mt-1 text-sm font-semibold ${color}`}>{value}</p></div></div>)}</section>;
}
