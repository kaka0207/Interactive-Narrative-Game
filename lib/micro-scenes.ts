import { getMicroSceneAction, isMicroSceneEligible, microSceneBlueprints } from "@/content/orlan-micro-scenes";
import type { GameState, MicroSceneInstance } from "@/lib/types";

export const MICRO_SCENE_WEEK_SIZE = 7;
export const MICRO_SCENE_WEEK_LIMIT = 1;

export function getMicroSceneWeek(day: number) {
  return Math.floor(Math.max(0, day - 1) / MICRO_SCENE_WEEK_SIZE) + 1;
}

export function getMicroScenesThisChapter(state: Pick<GameState, "chapterId" | "microSceneHistory">) {
  return state.microSceneHistory.filter((entry) =>
    microSceneBlueprints.some((blueprint) => blueprint.id === entry.blueprintId && blueprint.chapterId === state.chapterId),
  ).length;
}

export function spawnMicroScene(state: GameState): GameState {
  if (state.activeMicroScene) return state;
  const week = getMicroSceneWeek(state.day);
  const scenesThisWeek = state.microSceneWeek === week ? state.microScenesThisWeek : 0;
  const baseState = { ...state, microSceneWeek: week, microScenesThisWeek: scenesThisWeek };
  const scenesThisChapter = getMicroScenesThisChapter(state);
  if (scenesThisWeek >= MICRO_SCENE_WEEK_LIMIT || scenesThisChapter >= 1) return baseState;

  const candidate = microSceneBlueprints
    .filter((blueprint) => isMicroSceneEligible(blueprint, baseState))
    .sort((left, right) => right.priority - left.priority)[0];
  if (!candidate) return baseState;

  const instance: MicroSceneInstance = {
    id: candidate.id + "-day-" + state.day,
    blueprintId: candidate.id,
    day: state.day,
    week,
    chapterId: state.chapterId,
    location: candidate.location,
    npcIds: candidate.npcIds,
    title: candidate.title,
    body: candidate.fallbackBody,
    actionIds: candidate.actionIds.filter((actionId) => Boolean(getMicroSceneAction(actionId))),
    aiGenerated: false,
  };
  return {
    ...baseState,
    microScenesThisWeek: scenesThisWeek + 1,
    activeMicroScene: instance,
  };
}

export interface MicroSceneNarrativeResponse {
  title: string;
  body: string;
}

export async function generateMicroSceneNarrative(instance: MicroSceneInstance, gameState: GameState): Promise<MicroSceneNarrativeResponse | null> {
  try {
    const response = await fetch("/api/micro-scene", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instance,
        gameState: {
          day: gameState.day,
          chapterId: gameState.chapterId,
          scene: gameState.scene,
          currentLocation: gameState.currentLocation,
          discoveredClues: gameState.discoveredClues.slice(-8),
          decisions: gameState.decisions.slice(-8),
          stats: gameState.stats,
          relationships: gameState.relationships,
          npcStates: gameState.npcStates,
          flags: gameState.flags,
          microSceneHistory: gameState.microSceneHistory.slice(-8),
        },
      }),
    });
    const data = await response.json() as Partial<MicroSceneNarrativeResponse>;
    if (!response.ok || typeof data.title !== "string" || typeof data.body !== "string") return null;
    return { title: data.title, body: data.body };
  } catch {
    return null;
  }
}
