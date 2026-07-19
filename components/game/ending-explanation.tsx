"use client";

import { HeartHandshake, KeyRound, Network, ShieldCheck, Unplug, UserRound } from "lucide-react";
import { getNpcProfile } from "@/content/npc-data";
import { getEndingExplanation, getFinalNpcFates, getNpcStatusLabel } from "@/lib/game-engine";
import type { GameState, NpcId } from "@/lib/types";

const outcomeTone: Record<string, string> = {
  continue: "text-[var(--sage-soft)]",
  distant: "text-[var(--ink-muted)]",
  withdrawn: "text-[var(--red-soft)]",
  ill_recorded: "text-[#b28d63]",
  dead: "text-[var(--red-soft)]",
  investigated: "text-[#b28d63]",
};

export function EndingExplanation({ state }: { state: GameState }) {
  const explanation = getEndingExplanation(state);
  const fates = getFinalNpcFates(state);
  return (
    <section className="mt-6 border border-[var(--line)] bg-[var(--paper-deep)]/50 px-4 py-5 sm:px-6">
      <div className="flex items-center gap-2">
        <Network size={16} className="text-[var(--red-soft)]" />
        <h2 className="text-sm font-semibold text-[var(--ink)]">{"结局判定说明 / WHY THIS ENDING"}</h2>
      </div>
      <div className="mt-4 grid gap-5 md:grid-cols-2">
        <div>
          <h3 className="flex items-center gap-2 archive-kicker"><HeartHandshake size={13} />{"核心关系"}</h3>
          <div className="mt-2 space-y-2">
            {explanation.coreRelations.map((relation) => (
              <div key={relation.npcId} className="border-l-2 border-[var(--line-strong)] pl-3 text-xs">
                <div className="flex items-center justify-between gap-2 text-[var(--ink-soft)]">
                  <span>{getNpcProfile(relation.npcId).name}</span>
                  <span className="typewriter">{relation.value}</span>
                </div>
                <p className="mt-1 text-[var(--ink-muted)]">{relation.label} · {relation.detail}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="flex items-center gap-2 archive-kicker"><ShieldCheck size={13} />{"仍然信任你"}</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {explanation.trustedNpcs.length > 0 ? explanation.trustedNpcs.map((id) => <span key={id} className="border border-[var(--line-strong)] px-2 py-1 text-xs text-[var(--ink-soft)]">{getNpcProfile(id).name}</span>) : <span className="text-xs text-[var(--ink-muted)]">{"没有 NPC 保持高信任关系"}</span>}
          </div>
          <h3 className="mt-5 flex items-center gap-2 archive-kicker"><Unplug size={13} />{"断裂的协作网络"}</h3>
          <ul className="mt-2 space-y-1 text-xs text-[var(--ink-muted)]">
            {explanation.brokenNetworks.map((network) => <li key={network}>· {network}</li>)}
          </ul>
        </div>
      </div>
      <div className="mt-5 border-t border-[var(--line)] pt-5">
        <h3 className="flex items-center gap-2 archive-kicker"><KeyRound size={13} />{"改变人物命运的关键选择"}</h3>
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          {explanation.decisiveChoices.map((choice, index) => <div key={`${choice.choiceId}-${index}`} className="border border-[var(--line)] px-3 py-2 text-xs"><p className="text-[var(--ink-soft)]">{choice.label}</p><p className="mt-1 leading-5 text-[var(--ink-muted)]">{choice.reason}</p></div>)}
        </div>
      </div>
      <div className="mt-5 border-t border-[var(--line)] pt-5">
        <h3 className="flex items-center gap-2 archive-kicker"><UserRound size={13} />{"NPC 最终命运"}</h3>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          {(Object.keys(fates) as NpcId[]).map((id) => {
            const fate = fates[id];
            return <div key={id} className="border border-[var(--line)] px-3 py-3"><div className="flex items-center justify-between gap-2"><span className="text-sm text-[var(--ink-soft)]">{getNpcProfile(id).name}</span><span className={`text-xs ${outcomeTone[fate.outcome] ?? "text-[var(--ink-muted)]"}`}>{fate.title}</span></div><p className="mt-1 text-xs leading-5 text-[var(--ink-muted)]">{fate.summary}</p><p className="mt-2 text-[10px] leading-5 text-[var(--ink-faint)]">{fate.reason} · {getNpcStatusLabel(fate.status)}</p></div>;
          })}
        </div>
      </div>
    </section>
  );
}
