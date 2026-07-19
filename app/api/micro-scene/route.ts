import { NextResponse } from "next/server";
import { getStoryLocationName } from "@/content/orlan-v1-registry";
import { getNpcProfile } from "@/content/npc-data";
import { callCompatibleAi } from "@/lib/ai-server";
import { retrieveBookContext } from "@/lib/rag";
import type { LocationId, NpcId } from "@/lib/types";

export const runtime = "nodejs";

interface MicroScenePayload {
  instance?: {
    title?: unknown;
    body?: unknown;
    location?: unknown;
    npcIds?: unknown;
    actionIds?: unknown;
    day?: unknown;
    week?: unknown;
  };
  gameState?: {
    day?: unknown;
    chapterId?: unknown;
    scene?: unknown;
    discoveredClues?: unknown;
    decisions?: unknown;
    stats?: unknown;
    relationships?: unknown;
    npcStates?: unknown;
    flags?: unknown;
    microSceneHistory?: unknown;
  };
}

function textList(value: unknown, limit: number) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").slice(-limit) : [];
}

export async function POST(request: Request) {
  let payload: MicroScenePayload;
  try {
    payload = await request.json() as MicroScenePayload;
  } catch {
    return NextResponse.json({ error: "请求格式无效", code: "INVALID_JSON" }, { status: 400 });
  }

  const instance = payload.instance ?? {};
  if (typeof instance.title !== "string" || typeof instance.body !== "string") {
    return NextResponse.json({ error: "微场景预案不完整", code: "INVALID_SCENE" }, { status: 400 });
  }

  const gameState = payload.gameState ?? {};
  const day = typeof gameState.day === "number" ? gameState.day : typeof instance.day === "number" ? instance.day : 1;
  const week = typeof instance.week === "number" ? instance.week : Math.floor((day - 1) / 7) + 1;
  const location = typeof instance.location === "string" ? instance.location as LocationId : "hall";
  const npcIds = textList(instance.npcIds, 6) as NpcId[];
  const npcNames = npcIds.map((npcId) => getNpcProfile(npcId)?.name ?? npcId).join("、");
  const clues = textList(gameState.discoveredClues, 8);
  const decisions = Array.isArray(gameState.decisions) ? gameState.decisions.slice(-8).map((item) => item && typeof item === "object" && "label" in item && typeof item.label === "string" ? item.label : "").filter(Boolean) : [];
  const flags = gameState.flags && typeof gameState.flags === "object" ? Object.keys(gameState.flags as Record<string, unknown>).filter((flag) => Boolean((gameState.flags as Record<string, unknown>)[flag])).slice(-12) : [];
  const retrieved = await retrieveBookContext(`${instance.title} ${instance.body} ${clues.join(" ")} ${decisions.join(" ")}`, 4);
  const context = retrieved.map((chunk) => `${chunk.partTitle}: ${chunk.text.slice(0, 700)}`).join("\n\n");
  const prompt = `你是《奥兰纪事：封城前夜》的微场景现场记录员。你只负责把已经确定的事件写成一段有文学感、可读的现场文字，不能修改游戏规则。

硬性约束：
1. 只能使用输入里给出的地点、人物、事实和线索；不能新增人物、地点、数字、疾病结论或行动效果。
2. 不要替玩家做决定，不要替系统宣布结算，不要写成选项说明。
3. 保留预案的核心事件，写出一段 100-220 字的中文现场记录，重点是声音、动作、记录缺口和人物反应。
4. 输出严格 JSON，不要 Markdown，不要解释。格式：{"title":"不超过24字的标题","body":"现场记录"}。

第${day}子幕，第${week}周；地点：${getStoryLocationName(location)}；在场人物：${npcNames || "未注明"}
预案标题：${instance.title}
预案事实：${instance.body}
已发现线索：${clues.join("、") || "暂无"}
最近决定：${decisions.join("；") || "暂无"}
当前标记：${flags.join("、") || "暂无"}
相关原文背景（仅作语气参考）：${context || "暂无"}`;

  const result = await callCompatibleAi([{ role: "system", content: prompt }, { role: "user", content: "请生成这条微场景现场记录。" }], { maxTokens: 320, temperature: 0.72 });
  if (!result.ok) return NextResponse.json({ error: "暂时无法生成微场景叙事", code: result.code }, { status: result.status });

  try {
    const clean = result.text.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim();
    const start = clean.indexOf("{");
    const end = clean.lastIndexOf("}");
    const parsed = JSON.parse(start >= 0 && end > start ? clean.slice(start, end + 1) : clean) as { title?: unknown; body?: unknown };
    if (typeof parsed.title !== "string" || typeof parsed.body !== "string") throw new Error("invalid micro scene");
    return NextResponse.json({ title: parsed.title.slice(0, 48), body: parsed.body.slice(0, 900) });
  } catch {
    return NextResponse.json({ error: "微场景叙事格式无效", code: "INVALID_AI_JSON" }, { status: 502 });
  }
}
