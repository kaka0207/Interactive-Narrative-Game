import type { ChatMessage, GameState, NpcId } from "@/lib/types";

interface NpcResponse { answer?: unknown; }
const unavailableMessage = "当前无法连接到这位人物。先把眼前的事实写下来，稍后再试。";
const lockedMessage = "这位人物的档案还没有开放到可以回答这个问题的阶段。";

export async function askNpc(npcId: NpcId, question: string, gameState: GameState, saveId: string, messageId?: string): Promise<string> {
  try {
    const response = await fetch("/api/npc", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ saveId, messageId, npcId, question: question.trim(), gameState: { day: gameState.day, chapterId: gameState.chapterId, scene: gameState.scene, currentLocation: gameState.currentLocation, discoveredClues: gameState.discoveredClues, decisions: gameState.decisions.slice(-8), chatMessages: gameState.chatMessages.filter((message) => message.speaker === npcId).slice(-6), stats: gameState.stats, relationships: gameState.relationships, npcRelations: gameState.npcRelations, interludeHistory: gameState.interludeHistory.slice(-6), npcStates: gameState.npcStates, tendencies: gameState.tendencies, flags: gameState.flags } }),
    });
    const data = await response.json() as NpcResponse;
    if (response.status === 403) return lockedMessage;
    return response.ok && typeof data.answer === "string" && data.answer.trim() ? data.answer.trim() : unavailableMessage;
  } catch {
    return unavailableMessage;
  }
}

export function addNpcMessage(messages: ChatMessage[], message: ChatMessage) {
  return [...messages, message].slice(-12);
}