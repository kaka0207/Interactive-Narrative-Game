import sceneDayPlansJson from "@/content/rag/scene-day-plans.json";
import { storyScenes } from "@/content/orlan-v1-registry";
import type { DayPlan, NpcId, SceneId, SourceRef } from "@/lib/types";

type SceneDayPlanData = {
  day: number;
  partId: string;
  sceneId: SceneId;
  sceneIds: SceneId[];
  sourceRefs: SourceRef[];
  npcIds: NpcId[];
  requiresChoice: boolean;
};

const sceneDayPlans = sceneDayPlansJson as SceneDayPlanData[];

export const SUBACTS_PER_PART = 10;
export const TOTAL_SUBACTS = 50;

export function getDailyPlan(day: number): DayPlan {
  const data = sceneDayPlans[Math.max(0, Math.min(sceneDayPlans.length - 1, day - 1))] ?? sceneDayPlans[0];
  const scene = storyScenes[data.sceneId];
  const period = scene?.date?.includes("\u00b7") ? scene.date.split("\u00b7").slice(1).join("\u00b7").trim() : scene?.date ?? "\u57ce\u5e02\u8bb0\u5f55";
  return {
    day: data.day,
    partId: data.partId,
    type: "anchor",
    sceneId: data.sceneId,
    sceneIds: data.sceneIds,
    title: scene?.title ?? "\u57ce\u5e02\u8bb0\u5f55",
    period,
    summary: scene?.body ?? "",
    sourceRefs: data.sourceRefs,
    npcIds: data.npcIds,
    requiresChoice: data.requiresChoice,
  };
}

export function getDailyPlanCount() {
  return sceneDayPlans.length;
}

