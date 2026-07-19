import sceneDayPlansJson from "@/content/rag/scene-day-plans.json";
import type { TimelinePosition } from "./types";

const timeline: Record<string, TimelinePosition> = {};
for (const plan of sceneDayPlansJson) {
  for (const sceneId of plan.sceneIds) {
    timeline[sceneId] = { day: plan.day, timeSlot: "\u8bb0\u5f55", period: "\u7b2c" + plan.day + "\u5b50\u5e55" };
  }
}

export function getTimelinePosition(sceneId: string, fallbackDay = 1): TimelinePosition {
  return timeline[sceneId] ?? { day: fallbackDay, timeSlot: "\u8bb0\u5f55", period: "\u7b2c" + fallbackDay + "\u5b50\u5e55" };
}

export function getDayLabel(day: number): string {
  return "\u7b2c" + Math.max(1, Math.min(50, day)) + "\u5b50\u5e55";
}

export function getTimelineProgress(sceneId: string, currentDay: number): string {
  const position = getTimelinePosition(sceneId, currentDay);
  return "\u7b2c" + position.day + "\u5b50\u5e55";
}
