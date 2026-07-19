import type { NpcId, NpcRelationKey, NpcRelationState } from "@/lib/types";

const npcOrder: NpcId[] = ["rieux", "tarrou", "rambert", "grand", "paneloux", "cottard", "otton", "castel"];

export function npcRelationKey(left: NpcId, right: NpcId): NpcRelationKey {
  const leftIndex = npcOrder.indexOf(left);
  const rightIndex = npcOrder.indexOf(right);
  return leftIndex <= rightIndex ? `${left}:${right}` : `${right}:${left}`;
}

export function relationPair(left: NpcId, right: NpcId) {
  return npcRelationKey(left, right);
}

export const initialNpcRelations: Record<NpcRelationKey, NpcRelationState> = {
  [npcRelationKey("rieux", "tarrou")]: { trust: 42, tension: 12 },
  [npcRelationKey("rieux", "castel")]: { trust: 55, tension: 10 },
  [npcRelationKey("rieux", "rambert")]: { trust: 36, tension: 18 },
  [npcRelationKey("rieux", "grand")]: { trust: 48, tension: 6 },
  [npcRelationKey("rieux", "paneloux")]: { trust: 30, tension: 24 },
  [npcRelationKey("rieux", "cottard")]: { trust: 18, tension: 35 },
  [npcRelationKey("rieux", "otton")]: { trust: 25, tension: 20 },
  [npcRelationKey("tarrou", "castel")]: { trust: 34, tension: 18 },
  [npcRelationKey("tarrou", "rambert")]: { trust: 28, tension: 12 },
  [npcRelationKey("tarrou", "otton")]: { trust: 26, tension: 16 },
  [npcRelationKey("grand", "cottard")]: { trust: 14, tension: 38 },
  [npcRelationKey("paneloux", "otton")]: { trust: 16, tension: 34 },
  [npcRelationKey("paneloux", "castel")]: { trust: 24, tension: 22 },
  [npcRelationKey("rambert", "cottard")]: { trust: 12, tension: 32 },
};

export function cloneNpcRelations(relations: Record<NpcRelationKey, NpcRelationState>) {
  return Object.fromEntries(Object.entries(relations).map(([key, value]) => [key, { ...value }])) as Record<NpcRelationKey, NpcRelationState>;
}

export function getNpcRelationTone(relation: NpcRelationState | undefined) {
  if (!relation) return "尚无共同记录";
  if (relation.tension >= 60) return "公开冲突";
  if (relation.trust >= 65) return "稳定协作";
  if (relation.tension >= 35) return "彼此提防";
  if (relation.trust >= 45) return "谨慎信任";
  return "保持距离";
}

