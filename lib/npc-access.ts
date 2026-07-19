import type { GameState, NpcId } from "@/lib/types";

const unlockPart: Record<NpcId, number> = { rieux: 1, grand: 1, castel: 1, rambert: 2, tarrou: 2, otton: 2, paneloux: 4, cottard: 4 };

export function chapterNumber(chapterId: string) {
  const match = chapterId.match(/part-(\d+)/);
  return match ? Number(match[1]) : 1;
}

export function isNpcUnlocked(state: Pick<GameState, "chapterId" | "npcStates">, npcId: NpcId) {
  const npc = state.npcStates[npcId];
  return chapterNumber(state.chapterId) >= unlockPart[npcId] && Boolean(npc?.available || npc?.alive);
}

export function getDialogueDepth(state: Pick<GameState, "chapterId" | "relationships" | "flags">, npcId: NpcId) {
  if (chapterNumber(state.chapterId) < unlockPart[npcId]) return "尚未开放";
  const relationship = state.relationships[npcId] ?? 0;
  if (npcId === "otton" && state.flags.otton_child_witness) return "遭遇之后";
  if (npcId === "castel" && state.flags.castel_serum_notes) return "临床判断";
  if (relationship >= 18 || (npcId === "rieux" && state.flags.child_witness_record)) return "深入记录";
  if (relationship >= 6 || (npcId === "paneloux" && state.flags.paneloux_served_ward)) return "共同经历";
  return "初步接触";
}

export function getNpcUnlockPart(npcId: NpcId) {
  return unlockPart[npcId];
}
