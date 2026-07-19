"use client";

import { LockKeyhole, MessageCircle, UserRound, UsersRound } from "lucide-react";
import { getNpcProfile, getNpcRelationshipFocus } from "@/content/npc-data";
import { playerProfile } from "@/content/player-data";
import { Badge } from "@/components/ui/badge";
import { getNpcStatusLabel, getPlayerWorkStyle, getRelationLabel } from "@/lib/game-engine";
import { getNpcUnlockPart, isNpcUnlocked } from "@/lib/npc-access";
import { npcPortraits, playerPortrait } from "@/lib/visual-assets";
import type { GameState, NpcId } from "@/lib/types";

export function PeoplePage({ state, onOpenNpc, onOpenPlayer }: { state: GameState; onOpenNpc: (npcId: NpcId) => void; onOpenPlayer: () => void }) {
  return (
    <section className="archive-subpage">
      <div className="archive-page-heading">
        <div>
          <p className="archive-kicker text-[var(--red-soft)]">ORAN / PERSONAL INDEX</p>
          <h2 className="serif-display mt-2 text-3xl font-semibold tracking-[-0.04em] text-[var(--ink)] sm:text-4xl">人物档案</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--ink-muted)]">城市不会只通过数字变化。查看每个人的立场、关系和可对话状态；已解锁的人物可以直接进入对话。</p>
        </div>
        <Badge className="archive-badge"><UsersRound size={13} className="mr-1" />{Object.values(state.npcStates).filter((npc) => npc.available).length} 人可追踪</Badge>
      </div>

      <button type="button" onClick={onOpenPlayer} className="people-card people-card-active mt-6 w-full text-left">
        <div className="people-card-portrait" style={{ backgroundImage: "url(" + playerPortrait.src + ")", backgroundPosition: playerPortrait.position, backgroundSize: playerPortrait.size }} />
        <div className="min-w-0 flex-1 p-4">
          <div className="flex items-start justify-between gap-3"><div><p className="archive-kicker">我（加缪） / PLAYER RECORD</p><h3 className="mt-1 text-xl font-semibold text-[var(--ink)]">{playerProfile.name}</h3><p className="mt-1 text-xs text-[var(--ink-muted)]">{playerProfile.role}</p></div><UserRound size={18} className="shrink-0 text-[var(--red-soft)]" /></div>
          <p className="mt-3 max-w-3xl text-xs leading-6 text-[var(--ink-muted)]">{playerProfile.shortDescription}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--line)] pt-3 text-[11px]"><span className="text-[var(--ink-soft)]">当前工作方式：{getPlayerWorkStyle(state)}</span><span className="typewriter text-[var(--red-soft)]">打开“我（加缪）”的人物档案 →</span></div>
        </div>
      </button>

      <div className="mt-7 flex items-end justify-between gap-3"><div><p className="archive-kicker text-[var(--red-soft)]">NPC INDEX</p><p className="mt-1 text-xs text-[var(--ink-muted)]">他们不是你的任务列表，而是会回应你的人。</p></div><span className="typewriter text-[10px] text-[var(--ink-faint)]">VOICES / STATUS / CONSEQUENCES</span></div>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {(Object.keys(state.npcStates) as NpcId[]).map((npcId) => {
          const profile = getNpcProfile(npcId);
          const portrait = npcPortraits[npcId];
          const npcState = state.npcStates[npcId];
          const unlocked = isNpcUnlocked(state, npcId);
          const relation = state.relationships[npcId] ?? 0;
          return (
            <button key={npcId} type="button" disabled={!unlocked} onClick={() => onOpenNpc(npcId)} className={"people-card text-left " + (unlocked ? "people-card-active" : "people-card-locked")}>
              <div className="people-card-portrait" style={portrait.src ? { backgroundImage: "url(" + portrait.src + ")", backgroundPosition: portrait.position, backgroundSize: portrait.size } : undefined}>
                {!portrait.src && <span className="serif-display text-6xl text-[var(--red-soft)]">{portrait.fallback}</span>}
                {!unlocked && <span className="people-lock"><LockKeyhole size={15} /></span>}
              </div>
              <div className="min-w-0 flex-1 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0"><p className="archive-kicker">{profile.role}</p><h3 className="mt-1 truncate text-lg font-semibold text-[var(--ink)]">{profile.name}</h3></div>
                  {unlocked && <MessageCircle size={16} className="shrink-0 text-[var(--sage-soft)]" />}
                </div>
                <p className="mt-3 line-clamp-3 text-xs leading-6 text-[var(--ink-muted)]">{profile.shortDescription}</p>
                <p className="mt-2 text-[10px] leading-5 text-[var(--ink-faint)]">关系焦点：{getNpcRelationshipFocus(npcId)}</p>
                <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3 text-[11px]">
                  {unlocked ? <><span className="text-[var(--ink-soft)]">{getNpcStatusLabel(npcState.status)}</span><span className="typewriter text-[var(--sage-soft)]">关系 {relation > 0 ? "+" : ""}{relation} · {getRelationLabel(relation, npcId)}</span></> : <span className="text-[var(--red-soft)]">第{getNpcUnlockPart(npcId)}章后开放</span>}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}