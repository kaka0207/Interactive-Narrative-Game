import type { NpcId } from "@/lib/types";

// 两张图集都是按“2列 × 3行”生成的。background-size 必须和图集列行数一致，
// 否则一个人物档案会同时显示相邻的两张照片。
export const contactSheetSize = "200% 300%";
export const sceneSheetSize = "200% 300%";

export const npcPortraits: Record<Exclude<NpcId, "otton" | "castel">, { src: string; position?: string; size?: string }> = {
  rieux: { src: "/images/characters/rieux.png", position: "50% 28%", size: "cover" },
  tarrou: { src: "/images/characters/contact-sheet.png", position: "0% 0%", size: contactSheetSize },
  rambert: { src: "/images/characters/contact-sheet.png", position: "100% 0%", size: contactSheetSize },
  grand: { src: "/images/characters/contact-sheet.png", position: "0% 50%", size: contactSheetSize },
  paneloux: { src: "/images/characters/contact-sheet.png", position: "100% 50%", size: contactSheetSize },
  cottard: { src: "/images/characters/contact-sheet.png", position: "0% 100%", size: contactSheetSize },
};

export const sceneImagePositions: Record<string, string> = {
  "part-1": "0% 0%",
  "part-2": "100% 0%",
  "part-3": "0% 50%",
  "part-4": "100% 50%",
  "part-5": "100% 100%",
};

// 地图上的小图与五幕场景图使用同一张 2×3 AI 场景图集。
export const locationImagePositions: Record<string, string> = {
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
