import type { LocationId, NpcId } from "@/lib/types";

export const contactSheetSize = "200% 300%";
export const sceneSheetSize = "200% 300%";

export const playerPortrait = { src: "/images/generated/characters/player.png", position: "50% 50%", size: "cover" };

export const npcPortraits: Record<NpcId, { src: string; position?: string; size?: string; fallback?: string }> = {
  rieux: { src: "/images/generated/characters/rieux.png", position: "50% 50%", size: "cover" },
  tarrou: { src: "/images/generated/characters/tarrou.png", position: "50% 50%", size: "cover" },
  rambert: { src: "/images/generated/characters/rambert.png", position: "50% 50%", size: "cover" },
  grand: { src: "/images/generated/characters/grand.png", position: "50% 50%", size: "cover" },
  paneloux: { src: "/images/generated/characters/paneloux.png", position: "50% 50%", size: "cover" },
  cottard: { src: "/images/generated/characters/cottard.png", position: "50% 50%", size: "cover" },
  otton: { src: "/images/generated/characters/otton.png", fallback: "\u5965", position: "50% 50%", size: "cover" },
  castel: { src: "/images/generated/characters/castel.png", fallback: "\u5361", position: "50% 50%", size: "cover" },
};

export const sceneImagePositions: Record<string, string> = {
  "part-1": "0% 0%",
  "part-2": "100% 0%",
  "part-3": "0% 50%",
  "part-4": "100% 50%",
  "part-5": "100% 100%",
};

export const locationImagePositions: Record<LocationId, string> = {
  apartment: "0% 0%",
  clinic: "0% 50%",
  hall: "100% 0%",
  gate: "100% 0%",
  ward: "100% 50%",
  stadium: "0% 50%",
  port: "100% 100%",
  cemetery: "100% 50%",
  sanitation: "0% 100%",
  radio: "0% 100%",
};
