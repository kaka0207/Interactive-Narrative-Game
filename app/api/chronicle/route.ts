import { NextResponse } from "next/server";
import { getStoryLocationName, getStorySceneBody, storyScenes } from "@/content/orlan-v1-registry";
import { callCompatibleAi } from "@/lib/ai-server";
import { retrieveBookContext } from "@/lib/rag";
import type { LocationId, SceneId } from "@/lib/types";

export const runtime = "nodejs";

interface Payload {
  gameState?: { day?: unknown; scene?: unknown; currentLocation?: unknown; discoveredClues?: unknown; decisions?: unknown; stats?: unknown; relationships?: unknown; npcStates?: unknown };
}

export async function POST(request: Request) {
  let payload: Payload;
  try { payload = await request.json() as Payload; } catch { return NextResponse.json({ error: "请求格式无效", code: "INVALID_JSON" }, { status: 400 }); }
  const state = payload.gameState ?? {};
  const sceneId = typeof state.scene === "string" && storyScenes[state.scene] ? state.scene as SceneId : "p1-rats";
  const scene = storyScenes[sceneId];
  const day = typeof state.day === "number" ? state.day : 1;
  const location = typeof state.currentLocation === "string" ? state.currentLocation as LocationId : scene.location;
  const clues = Array.isArray(state.discoveredClues) ? state.discoveredClues.filter((item): item is string => typeof item === "string").slice(-10) : [];
  const decisions = Array.isArray(state.decisions) ? state.decisions.slice(-8).map((item) => item && typeof item === "object" && "label" in item && typeof item.label === "string" ? item.label : "").filter(Boolean) : [];
  const stats = state.stats && typeof state.stats === "object" ? state.stats as Record<string, unknown> : {};
  const retrieved = await retrieveBookContext(`${scene.title} ${clues.join(" ")} ${decisions.join(" ")}`, 5);
  const context = retrieved.map((chunk) => `${chunk.partTitle}：${chunk.text.slice(0, 900)}`).join("\n\n");
  const prompt = `你是《奥兰纪事：封城前夜》的城市档案编辑。请根据当前游戏状态，写一篇本子幕的原创中文《奥兰纪事》短报。不要引用或复述任何现成译文，不要提到AI、RAG或系统。\n\n要求：输出严格为JSON，格式为 {"title":"不超过18字的标题","body":"180至260字的第三人称短报"}。短报要包含城市的可见变化、玩家最近的决定造成的公共后果，以及一个未被完全解释的细节。不要评价玩家对错，不要编造程序没有提供的数值结果。\n\n第${day}子幕，地点：${getStoryLocationName(location)}，场景：${scene.title}\n场景：${getStorySceneBody(sceneId).slice(0, 1500)}\n线索：${clues.join("、") || "暂无"}\n最近决定：${decisions.join("；") || "暂无"}\n城市状态：${JSON.stringify(stats)}\n相关背景：${context}`;
  const result = await callCompatibleAi([{ role: "system", content: prompt }, { role: "user", content: "请生成今天的城市纪事。" }], { maxTokens: 420, temperature: 0.55 });
  if (!result.ok) return NextResponse.json({ error: "暂时无法生成本幕纪事", code: result.code }, { status: result.status });
  try {
    const parsed = JSON.parse(result.text.replace(/^```json\s*/i, "").replace(/\s*```$/i, "")) as { title?: unknown; body?: unknown };
    if (typeof parsed.title !== "string" || typeof parsed.body !== "string") throw new Error("invalid chronicle");
    return NextResponse.json({ title: parsed.title.slice(0, 40), body: parsed.body.slice(0, 800) });
  } catch {
    return NextResponse.json({ title: `第${day}子幕：${scene.title}`, body: result.text.slice(0, 800) });
  }
}
