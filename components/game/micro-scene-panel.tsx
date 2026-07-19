"use client";

import { AlertTriangle, ArrowRight, Clock3, MapPin, Radio, X } from "lucide-react";
import { useState } from "react";
import { getNpcProfile } from "@/content/npc-data";
import { getStoryLocationName } from "@/content/orlan-v1-registry";
import { Button } from "@/components/ui/button";
import { describeStatDelta, getChoiceActionCost, getOptionalActionAvailability, getStatImpactTone } from "@/lib/game-engine";
import { getMicroSceneAction } from "@/content/orlan-micro-scenes";
import { getMicroScenesThisChapter } from "@/lib/micro-scenes";
import type { ChoiceDefinition, GameState, MicroSceneInstance, StatKey } from "@/lib/types";

interface Props {
  scene: MicroSceneInstance;
  state: GameState;
  onAction: (actionId: string) => void;
  onDismiss: () => void;
}

export function MicroScenePanel({ scene, state, onAction, onDismiss }: Props) {
  const [selectedActionId, setSelectedActionId] = useState<string | null>(null);
  const selectedAction = selectedActionId ? getMicroSceneAction(selectedActionId) : undefined;
  const availability = selectedAction ? getOptionalActionAvailability(state, selectedAction) : undefined;
  const npcNames = scene.npcIds.map((npcId) => getNpcProfile(npcId).name).join("、");
  const chapterMicroScenes = getMicroScenesThisChapter(state);

  function chooseAction(action: ChoiceDefinition) {
    if (getOptionalActionAvailability(state, action).available) setSelectedActionId(action.id);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090b0b]/80 p-4 backdrop-blur-sm" role="presentation">
      <div className="paper-sheet max-h-[92vh] w-full max-w-2xl overflow-y-auto bg-[var(--paper)] p-6 shadow-[0_18px_50px_rgba(0,0,0,.5)]" role="dialog" aria-modal="true" aria-labelledby="micro-scene-title">
        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center border border-[var(--red-soft)] bg-[var(--red-deep)] text-[var(--red-pale)]"><Radio size={17} /></span>
            <div>
              <p className="archive-kicker">TEMPORARY RECORD / FIELD NOTE</p>
              <h2 id="micro-scene-title" className="mt-1 text-xl font-semibold text-[var(--ink)]">{scene.title}</h2>
            </div>
          </div>
          <Button aria-label="暂不介入" variant="ghost" size="icon" onClick={onDismiss}><X size={16} /></Button>
        </div>

        <div className="relative z-10 mt-4 flex flex-wrap gap-x-4 gap-y-2 border-y border-[var(--line)] py-3 text-[10px] text-[var(--ink-muted)]">
          <span className="inline-flex items-center gap-1"><Clock3 size={12} />第{scene.day}子幕 · 本周第{scene.week}周</span>
          <span className="inline-flex items-center gap-1"><MapPin size={12} />{getStoryLocationName(scene.location)}</span>
          {npcNames && <span>{npcNames} 在场</span>}
        </div>

        <div className="relative z-10 mt-5 border-l-4 border-[var(--red-soft)] bg-[var(--red-deep)]/45 px-4 py-4">
          <p className="text-sm leading-7 text-[var(--ink)]">{scene.body}</p>
        </div>

        {!selectedAction ? (
          <div className="relative z-10 mt-6 space-y-2">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="archive-kicker">MICRO DECISION / 选择如何介入</p>
              <span className="typewriter text-[10px] text-[var(--ink-muted)]">本章已触发 {chapterMicroScenes}/1</span>
            </div>
            {scene.actionIds.map((actionId) => {
              const action = getMicroSceneAction(actionId);
              if (!action) return null;
              const result = getOptionalActionAvailability(state, action);
              const cost = getChoiceActionCost(action);
              return (
                <button key={action.id} type="button" disabled={!result.available} onClick={() => chooseAction(action)} className={`flex w-full items-start gap-3 border px-4 py-4 text-left transition ${result.available ? "border-[var(--line-strong)] hover:border-[var(--red-soft)] hover:bg-[rgba(125,91,65,.14)]" : "border-dashed border-[var(--line)] opacity-50"}`}>
                  <span className="mt-0.5 text-[var(--red-soft)]">{result.available ? "▸" : "×"}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-[var(--ink)]"><span>{action.label}</span><span className="typewriter text-[10px] font-normal text-[var(--ink-muted)]">-{cost} AP</span></span>
                    <span className="mt-1 block text-xs leading-5 text-[var(--ink-muted)]">{action.description}</span>
                    {!result.available && <span className="mt-2 block text-[10px] leading-4 text-[var(--red-soft)]">{result.reasons.join("；")}</span>}
                  </span>
                  <ArrowRight size={15} className="mt-1 shrink-0 text-[var(--ink-faint)]" />
                </button>
              );
            })}
            <Button variant="ghost" className="mt-2 w-full" onClick={onDismiss}>暂不介入，留下这条未处理记录</Button>
          </div>
        ) : (
          <div className="relative z-10 mt-6 border border-[var(--line)] bg-[rgba(255,255,255,.025)] px-4 py-4">
            <div className="flex items-start gap-3"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-[var(--red-soft)]" /><div><p className="archive-kicker">确认微场景行动</p><p className="mt-2 text-sm font-semibold text-[var(--ink)]">{selectedAction.label}</p><p className="mt-2 text-xs leading-5 text-[var(--ink-muted)]">{selectedAction.description}</p></div></div>
            {Object.keys(selectedAction.deltas).length > 0 && <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-[var(--line)] pt-3">{(Object.entries(selectedAction.deltas) as Array<[StatKey, number]>).filter(([, value]) => value !== 0).map(([key, value]) => <span key={key} className={`text-xs ${getStatImpactTone(key, value) === "negative" ? "text-[var(--red-soft)]" : "text-[var(--sage-soft)]"}`}>{describeStatDelta(key, value)}</span>)}</div>}
            <p className="mt-4 border-l-2 border-[var(--sage-soft)]/70 pl-3 text-xs leading-5 text-[var(--ink-soft)]">{selectedAction.consequence}</p>
            {availability && availability.reasons.length > 0 && <p className="mt-3 text-xs text-[var(--red-soft)]">{availability.reasons.join("；")}</p>}
            <div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={() => setSelectedActionId(null)}>返回选择</Button><Button disabled={!availability?.available} onClick={() => onAction(selectedAction.id)}>确认记录 <ArrowRight size={15} /></Button></div>
          </div>
        )}

        <p className="relative z-10 mt-5 typewriter text-[10px] leading-5 text-[var(--ink-muted)]">微场景不会替代主线，也不会改变章节结算规则；它只通过固定行动、AP 和状态影响，为当前这一天留下额外的城市反应。</p>
      </div>
    </div>
  );
}
