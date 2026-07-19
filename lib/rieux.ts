import type { GameState } from "@/lib/types";

interface RieuxApiResponse {
  answer?: unknown;
  error?: unknown;
}

const unavailableMessage = "目前无法联系到诊所的远程记录服务。先把眼前的事实写下来，稍后再试。";

export async function askRieux(question: string, gameState: GameState): Promise<string> {
  try {
    const response = await fetch("/api/rieux", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: question.trim(),
        gameState: {
          day: gameState.day,
          scene: gameState.scene,
          currentLocation: gameState.currentLocation,
          discoveredClues: gameState.discoveredClues,
          decisions: gameState.decisions.slice(-6),
          chatMessages: gameState.chatMessages.slice(-6),
          stats: {
            epidemic: gameState.stats.epidemic,
            trust: gameState.stats.trust,
            resources: gameState.stats.resources,
            solidarity: gameState.stats.solidarity,
            rieuxRelation: gameState.stats.rieuxRelation,
          },
        },
      }),
    });

    const data = await response.json() as RieuxApiResponse;
    if (!response.ok || typeof data.answer !== "string") return unavailableMessage;
    return data.answer.trim() || unavailableMessage;
  } catch {
    return unavailableMessage;
  }
}
