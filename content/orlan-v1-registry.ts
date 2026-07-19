import { getNpcIdForSpeaker } from "@/content/npc-data";
import { storyLocations } from "@/content/orlan-story";
import { storyScenes as baseStoryScenes } from "@/content/orlan-story";
import { interludeScenes } from "@/content/orlan-v1-interludes";
import { v1Scenes } from "@/content/orlan-v1-extension";
import { branchScenes } from "@/content/orlan-branch-scenes";
import { subactScenes } from "@/content/orlan-subact-scenes";
import type { LocationId, NpcId, SceneId } from "@/lib/types";

export const storyScenes = { ...baseStoryScenes, ...v1Scenes, ...interludeScenes, ...branchScenes, ...subactScenes };
export function getStorySceneBody(sceneId: SceneId) { return storyScenes[sceneId]?.body ?? storyScenes["p1-rats"].body; }
export function getStorySceneNpcId(sceneId: SceneId) { const speaker = storyScenes[sceneId]?.dialogue; return speaker?.npcId ?? getNpcIdForSpeaker(speaker?.speaker); }
export function getStoryLocationName(location: LocationId) { return storyLocations.find((item) => item.id === location)?.name ?? location; }
export { storyLocations };
