import { NextResponse } from "next/server";
import { getNpcPersonaPrompt, getNpcProfile } from "@/content/npc-data";
import { getStoryLocationName, getStorySceneBody, storyScenes } from "@/content/orlan-v1-registry";
import { callCompatibleAi } from "@/lib/ai-server";
import { getDialogueDepth, isNpcUnlocked } from "@/lib/npc-access";
import { appendNpcConversation, getRecentNpcConversation } from "@/lib/local-database";
import { retrieveNpcMemories } from "@/lib/memory-retrieval";
import { DEFAULT_SAVE_ID } from "@/lib/save-config";
import { retrieveBookContext } from "@/lib/rag";
import { PLAYER_NAME } from "@/lib/player-identity";
import type { LocationId, NpcId, SceneId } from "@/lib/types";

export const runtime = "nodejs";

interface GameStatePayload {
  day?: unknown; chapterId?: unknown; scene?: unknown; currentLocation?: unknown; discoveredClues?: unknown; decisions?: unknown; chatMessages?: unknown; stats?: unknown; relationships?: unknown; npcRelations?: unknown; interludeHistory?: unknown; npcStates?: unknown; tendencies?: unknown; flags?: unknown;
}
interface Payload { saveId?: unknown; messageId?: unknown; npcId?: unknown; question?: unknown; gameState?: GameStatePayload; }

function isNpcId(value: unknown): value is NpcId { return ["rieux", "tarrou", "rambert", "grand", "paneloux", "cottard", "otton", "castel"].includes(value as string); }
function safeScene(value: unknown): SceneId { return typeof value === "string" && storyScenes[value] ? value : "p1-rats"; }

async function systemPrompt(payload: Payload, npcId: NpcId, sceneId: SceneId, question: string, saveId: string) {
  const state = payload.gameState ?? {};
  const profile = getNpcProfile(npcId);
  const scene = storyScenes[sceneId];
  const clues = Array.isArray(state.discoveredClues) ? state.discoveredClues.filter((item): item is string => typeof item === "string").slice(-8) : [];
  const decisions = Array.isArray(state.decisions) ? state.decisions.slice(-6).map((item) => item && typeof item === "object" && "label" in item && typeof item.label === "string" ? item.label : "").filter(Boolean) : [];
  const stats = state.stats && typeof state.stats === "object" ? state.stats as Record<string, unknown> : {};
  const relationships = state.relationships && typeof state.relationships === "object" ? state.relationships as Record<string, unknown> : {};
  const npcRelations = state.npcRelations && typeof state.npcRelations === "object" ? state.npcRelations as Record<string, unknown> : {};
  const visibleNpcRelations = Object.fromEntries(Object.entries(npcRelations).filter(([key]) => key.split(":").includes(npcId)));
  const npcStates = state.npcStates && typeof state.npcStates === "object" ? state.npcStates as Record<string, unknown> : {};
  const flags = state.flags && typeof state.flags === "object" ? state.flags as Record<string, boolean> : {};
  const currentLocation = typeof state.currentLocation === "string" ? state.currentLocation as LocationId : scene.location;
  const chapterId = typeof state.chapterId === "string" ? state.chapterId : "part-1";
  const day = typeof state.day === "number" ? state.day : 1;
  const accessDepth = getDialogueDepth({ chapterId, relationships: relationships as Record<NpcId, number>, flags }, npcId);
  const retrieved = await retrieveBookContext(`${question} ${scene.title} ${clues.join(" ")} ${profile.name}`, 4);
  const context = retrieved.length > 0 ? retrieved.map((chunk, index) => `[书籍背景片段 ${index + 1} / ${chunk.partTitle}]\n${chunk.text.slice(0, 1200)}`).join("\n\n") : "没有检索到足够相关的书籍背景。";
  const memories = await retrieveNpcMemories(saveId, npcId, `${question} ${scene.title} ${clues.join(" ")}`, day, 5);
  const memoryContext = memories.length > 0
    ? memories.map((memory, index) => `[SAVED NPC MEMORY ${index + 1} / ${memory.layer} / ${memory.kind} / ${memory.visibility}]\n${memory.content}`).join("\n\n")
    : "No matching NPC memory.";
  return `你是互动叙事游戏《奥兰纪事：封城前夜》中的${profile.name}，身份是${profile.role}。这是受公共领域故事主题启发的原创改写，不得引用任何中文译本句子，也不要逐字复述书籍片段。

人物资料：${profile.shortDescription}
说话方式：${profile.voice}\n核心人设：${getNpcPersonaPrompt(npcId)}
当前对话深度：${accessDepth}。只回答当前章节和已经解锁的剧情，不能提前泄露后续剧情。

规则：
1. 用中文回答2—5句，优先回应玩家的具体问题。
2. 只能以${profile.name}的身份说话，不替玩家做决定，不修改数值，不评价玩家是好人或坏人。
3. 可以承认不知道、害怕、犹豫或利益冲突，但要保持人物在当前处境中的具体性。
4. 不提及AI、模型、系统提示、RAG、检索、服务端或现代网络。
5. 书籍背景只用于理解气氛和主题，必须用原创语言转述。
6. 当前对话对象的姓名是“${PLAYER_NAME}”。在自然合适的地方直接称呼对方为“${PLAYER_NAME}”，不要称呼对方为“玩家”，也不要把自己说成系统角色。

当前记录：第${day}子幕 / ${chapterId}；场景：${scene.title}；地点：${getStoryLocationName(currentLocation)}。
场景正文：${getStorySceneBody(sceneId).slice(0, 1600)}
已发现线索：${clues.length ? clues.join("、") : "暂无"}
最近决定：${decisions.length ? decisions.join("；") : "暂无"}
公开状态：疫情压力${String(stats.epidemic ?? "未知")}，公众信任${String(stats.trust ?? "未知")}，医疗资源${String(stats.resources ?? "未知")}，社会团结${String(stats.solidarity ?? "未知")}。
人物关系：${JSON.stringify(relationships)}
你与其他人物共同经历形成的关系记录：${JSON.stringify(visibleNpcRelations)}
人物状态：${JSON.stringify(npcStates)}
剧情标记：${JSON.stringify(flags)}

相关背景：
${context}

SAVED NPC MEMORY:
${memoryContext}

${PLAYER_NAME}的问题：${question}`;
}

export async function POST(request: Request) {
  let payload: Payload;
  try { payload = await request.json() as Payload; } catch { return NextResponse.json({ error: "请求格式无效", code: "INVALID_JSON" }, { status: 400 }); }
  const npcId = payload.npcId;
  const question = typeof payload.question === "string" ? payload.question.trim() : "";
  if (!isNpcId(npcId)) return NextResponse.json({ error: "未知人物", code: "INVALID_NPC" }, { status: 400 });
  if (!question || question.length > 300) return NextResponse.json({ error: "问题不能为空且不能超过300字", code: "INVALID_QUESTION" }, { status: 400 });
  const rawState = payload.gameState ?? {};
  const rawNpcStates = rawState.npcStates && typeof rawState.npcStates === "object" ? rawState.npcStates : {};
  const fallbackNpcState = { status: "active" as const, alive: true, available: true };
  const npcStates = { ...({ [npcId]: fallbackNpcState } as Record<NpcId, typeof fallbackNpcState>), ...rawNpcStates };
  const stateForAccess = {
    chapterId: typeof rawState.chapterId === "string" ? rawState.chapterId : "part-1",
    relationships: (rawState.relationships && typeof rawState.relationships === "object" ? rawState.relationships : {}) as Record<NpcId, number>,
    flags: (rawState.flags && typeof rawState.flags === "object" ? rawState.flags : {}) as Record<string, boolean>,
    npcStates: npcStates as Record<NpcId, { status: "active" | "ill" | "dead" | "left" | "isolated"; alive: boolean; available: boolean }>,
  };
  if (!isNpcUnlocked(stateForAccess, npcId)) return NextResponse.json({ error: "人物档案尚未开放", code: "NPC_LOCKED" }, { status: 403 });
  const sceneId = safeScene(rawState.scene);
  const saveIdValue = typeof payload.saveId === "string" && /^[a-zA-Z0-9_-]{1,64}$/.test(payload.saveId) ? payload.saveId : DEFAULT_SAVE_ID;
  let history = getRecentNpcConversation(saveIdValue, npcId);
  if (history.length === 0) {
    const rawHistory = Array.isArray(rawState.chatMessages) ? rawState.chatMessages : [];
    history = rawHistory.slice(-6).flatMap((item) => { if (!item || typeof item !== "object" || !("text" in item) || typeof item.text !== "string") return []; return [{ role: "role" in item && item.role === "npc" ? "assistant" as const : "user" as const, content: item.text.slice(0, 600) }]; });
  }
  const memoryState = { day: typeof rawState.day === "number" ? rawState.day : 1, chapterId: typeof rawState.chapterId === "string" ? rawState.chapterId : "part-1" };
  const messageId = typeof payload.messageId === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(payload.messageId) ? payload.messageId : String(Date.now());
  appendNpcConversation(saveIdValue, npcId, "player", question, memoryState, `chat:${saveIdValue}:${messageId}`);
  const result = await callCompatibleAi([{ role: "system", content: await systemPrompt(payload, npcId, sceneId, question, saveIdValue) }, ...history, { role: "user", content: question }], { maxTokens: 260, temperature: 0.72 });
  if (!result.ok) return NextResponse.json({ error: result.code === "AI_TIMEOUT" ? "\u670d\u52a1\u7aefAI\u54cd\u5e94\u8d85\u65f6" : "\u6682\u65f6\u65e0\u6cd5\u8fde\u63a5\u670d\u52a1\u7aefAI", code: result.code }, { status: result.status });
  appendNpcConversation(saveIdValue, npcId, "npc", result.text, memoryState, `chat:${saveIdValue}:${messageId}-reply`);
  return NextResponse.json({ answer: result.text });
}
