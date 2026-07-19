import type { GameState } from "@/lib/types";

interface ChronicleResponse { title?: unknown; body?: unknown; }

function fallbackChronicle(gameState: GameState) {
  const latest = gameState.decisions[gameState.decisions.length - 1];
  const title = "第" + gameState.day + "日·" + (latest?.sceneTitle ?? "城市档案");
  const body = latest
    ? "今天的城市记录中，「" + latest.label + "」被写了进去。它没有改变已经发生的事，却改变了下一个时间段里谁能被看见、谁会被遗忘。"
    : "这一天还没有新的决定。档案先保持空白，等待城市给出下一个证据。";
  return { title, body };
}

export async function generateDailyChronicle(gameState: GameState) {
  try {
    const response = await fetch("/api/chronicle", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ gameState: { day: gameState.day, scene: gameState.scene, currentLocation: gameState.currentLocation, discoveredClues: gameState.discoveredClues, decisions: gameState.decisions.slice(-8), stats: gameState.stats, relationships: gameState.relationships, npcStates: gameState.npcStates } }) });
    const data = await response.json() as ChronicleResponse;
    if (response.ok && typeof data.title === "string" && typeof data.body === "string") return { title: data.title, body: data.body };
  } catch {
    // The deterministic archive below is the supported no-AI mode.
  }
  return fallbackChronicle(gameState);
}