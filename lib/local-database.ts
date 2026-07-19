import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { forcedDialogues, getForcedDialogueApproaches } from "@/content/orlan-forced-dialogues";
import { interludeById } from "@/content/orlan-interludes";
import { getDailyPlan } from "@/lib/daily-plans";
import type { ChatMessage, GameState, NpcId } from "@/lib/types";
import { PLAYER_NAME } from "@/lib/player-identity";
import type { SaveSlotSummary } from "@/lib/save-slots";

export type MemoryKind = "choice" | "clue" | "conversation" | "forced" | "relationship" | "interlude" | "settlement";
export type MemoryLayer = "long_term" | "relationship" | "chapter" | "short_term";
export type MemoryVisibility = "public" | "private" | "witnessed";

export interface StoredNpcMemory {
  id: string;
  saveId: string;
  npcId: NpcId | "*";
  kind: MemoryKind;
  layer: MemoryLayer;
  day: number;
  chapterId: string;
  content: string;
  tags: string[];
  importance: 1 | 2 | 3;
  visibility: MemoryVisibility;
  createdAt: string;
}

export interface CachedEmbedding {
  itemId: string;
  contentHash: string;
  vector: number[];
  updatedAt: string;
}

export interface StoredAiRuntimeConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface NpcMemoryCandidate extends StoredNpcMemory {
  embedding?: number[];
  embeddingHash?: string;
}

type DatabaseRow = Record<string, unknown>;

function databaseFile() {
  const directory = path.join(process.cwd(), "data");
  mkdirSync(directory, { recursive: true });
  return path.join(directory, "orlan-local.sqlite");
}

function withDatabase<T>(callback: (database: DatabaseSync) => T): T {
  const database = new DatabaseSync(databaseFile());
  database.exec("PRAGMA journal_mode = WAL;");
  database.exec(`
    CREATE TABLE IF NOT EXISTS game_saves (
      save_id TEXT PRIMARY KEY,
      state_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS save_slots (
      save_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS npc_memories (
      id TEXT PRIMARY KEY,
      save_id TEXT NOT NULL,
      npc_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      memory_layer TEXT NOT NULL DEFAULT 'short_term',
      day INTEGER NOT NULL,
      chapter_id TEXT NOT NULL,
      content TEXT NOT NULL,
      tags_json TEXT NOT NULL DEFAULT '[]',
      importance INTEGER NOT NULL DEFAULT 1,
      visibility TEXT NOT NULL DEFAULT 'public',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS embedding_cache (
      namespace TEXT NOT NULL,
      scope_id TEXT NOT NULL,
      item_id TEXT NOT NULL,
      model TEXT NOT NULL,
      content_hash TEXT NOT NULL,
      embedding_json TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (namespace, scope_id, item_id, model)
    );
    CREATE TABLE IF NOT EXISTS app_settings (
      setting_key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_embedding_cache_scope
      ON embedding_cache (namespace, scope_id, model);

    CREATE INDEX IF NOT EXISTS idx_npc_memories_lookup
      ON npc_memories (save_id, npc_id, importance, day DESC);
    CREATE INDEX IF NOT EXISTS idx_npc_memories_kind
      ON npc_memories (save_id, kind, day DESC);
  `);
  const memoryColumns = database.prepare("PRAGMA table_info(npc_memories)").all() as Array<{ name?: unknown }>;
  if (!memoryColumns.some((column) => column.name === "memory_layer")) {
    database.exec("ALTER TABLE npc_memories ADD COLUMN memory_layer TEXT NOT NULL DEFAULT 'short_term'");
  }
  database.exec("UPDATE npc_memories SET memory_layer = CASE WHEN kind = 'clue' THEN 'long_term' WHEN kind = 'relationship' OR kind = 'forced' OR kind = 'interlude' THEN 'relationship' WHEN kind = 'conversation' THEN 'short_term' ELSE CASE WHEN importance >= 3 THEN 'long_term' ELSE 'chapter' END END WHERE memory_layer = 'short_term' AND kind <> 'conversation'");
  try {
    return callback(database);
  } finally {
    database.close();
  }
}

export function getStoredAiRuntimeConfig(): StoredAiRuntimeConfig | null {
  return withDatabase((database) => {
    const row = database.prepare("SELECT value_json FROM app_settings WHERE setting_key = 'ai_runtime'").get() as DatabaseRow | undefined;
    if (!row) return null;
    try {
      const value = JSON.parse(String(row.value_json)) as Partial<StoredAiRuntimeConfig>;
      if (typeof value.baseUrl !== "string" || typeof value.apiKey !== "string" || typeof value.model !== "string") return null;
      return { baseUrl: value.baseUrl, apiKey: value.apiKey, model: value.model };
    } catch {
      return null;
    }
  });
}

export function saveStoredAiRuntimeConfig(config: StoredAiRuntimeConfig) {
  withDatabase((database) => {
    database.prepare(`
      INSERT INTO app_settings (setting_key, value_json, updated_at)
      VALUES ('ai_runtime', ?, ?)
      ON CONFLICT(setting_key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at
    `).run(JSON.stringify(config), new Date().toISOString());
  });
}

export function clearStoredAiRuntimeConfig() {
  withDatabase((database) => {
    database.prepare("DELETE FROM app_settings WHERE setting_key = 'ai_runtime'").run();
  });
}

function fallbackMemoryLayer(kind: string): MemoryLayer {
  if (kind === "clue") return "long_term";
  if (kind === "relationship" || kind === "forced" || kind === "interlude") return "relationship";
  if (kind === "conversation") return "short_term";
  return "chapter";
}

function normalizeMemoryLayer(value: unknown, kind: string): MemoryLayer {
  return value === "long_term" || value === "relationship" || value === "chapter" || value === "short_term"
    ? value
    : fallbackMemoryLayer(kind);
}

function toMemory(row: DatabaseRow): StoredNpcMemory {
  return {
    id: String(row.id),
    saveId: String(row.save_id),
    npcId: row.npc_id === "*" ? "*" : row.npc_id as NpcId,
    kind: row.kind as MemoryKind,
    layer: normalizeMemoryLayer(row.memory_layer, String(row.kind)),
    day: Number(row.day),
    chapterId: String(row.chapter_id),
    content: String(row.content),
    tags: JSON.parse(String(row.tags_json || "[]")) as string[],
    importance: Math.max(1, Math.min(3, Number(row.importance))) as 1 | 2 | 3,
    visibility: row.visibility as MemoryVisibility,
    createdAt: String(row.created_at),
  };
}

function insertMemory(database: DatabaseSync, memory: StoredNpcMemory) {
  database.prepare(`
    INSERT OR IGNORE INTO npc_memories
      (id, save_id, npc_id, kind, memory_layer, day, chapter_id, content, tags_json, importance, visibility, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    memory.id,
    memory.saveId,
    memory.npcId,
    memory.kind,
    memory.layer,
    memory.day,
    memory.chapterId,
    memory.content,
    JSON.stringify(memory.tags),
    memory.importance,
    memory.visibility,
    memory.createdAt,
  );
}

function tokenize(text: string) {
  const normalized = text.toLowerCase().replace(/\s+/g, "");
  const tokens = new Set<string>();
  for (const token of normalized.match(/[a-z0-9_]+/g) ?? []) tokens.add(token);
  const chinese = normalized.replace(/[a-z0-9_]/g, "");
  for (const character of chinese) tokens.add(character);
  for (let index = 0; index < chinese.length - 1; index += 1) tokens.add(chinese.slice(index, index + 2));
  return [...tokens].filter(Boolean);
}

export function getMemoryRetentionWeight(memory: Pick<StoredNpcMemory, "layer" | "day">, currentDay: number) {
  const age = Math.max(0, currentDay - memory.day);
  if (memory.layer === "long_term") return 1;
  const halfLife = memory.layer === "relationship" ? 60 : memory.layer === "chapter" ? 18 : 4;
  const floor = memory.layer === "relationship" ? 0.45 : memory.layer === "chapter" ? 0.2 : 0.05;
  return Math.max(floor, Math.exp(-age / halfLife));
}

export function scoreNpcMemoryLexical(memory: StoredNpcMemory, query: string, currentDay: number) {
  const queryTokens = tokenize(query);
  const memoryTokens = new Set(tokenize(memory.content + " " + memory.tags.join(" ")));
  const retention = getMemoryRetentionWeight(memory, currentDay);
  let score = memory.importance * 3 * retention;
  for (const token of queryTokens) if (memoryTokens.has(token)) score += (token.length > 1 ? 2 : 0.35) * retention;
  score += retention;
  if (memory.kind === "conversation") score -= 0.4;
  return Math.max(0, score);
}


export function loadGameState(saveId: string): GameState | null {
  return withDatabase((database) => {
    const row = database.prepare("SELECT state_json FROM game_saves WHERE save_id = ?").get(saveId) as DatabaseRow | undefined;
    if (!row) return null;
    try { return JSON.parse(String(row.state_json)) as GameState; } catch { return null; }
  });
}

function normalizeSaveName(name: string) {
  const trimmed = name.trim().replace(/\s+/g, " ").slice(0, 40);
  return trimmed || "Unnamed save";
}

function ensureSaveSlotDatabase(database: DatabaseSync, saveId: string, name: string, now: string) {
  database.prepare(`
    INSERT INTO save_slots (save_id, name, created_at, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(save_id) DO UPDATE SET updated_at = excluded.updated_at
  `).run(saveId, normalizeSaveName(name), now, now);
}

export function saveGameState(saveId: string, state: GameState) {
  const updatedAt = new Date().toISOString();
  withDatabase((database) => {
    ensureSaveSlotDatabase(database, saveId, saveId === "main" ? "Main save" : "Recovered save", updatedAt);
    database.prepare(`
      INSERT INTO game_saves (save_id, state_json, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(save_id) DO UPDATE SET state_json = excluded.state_json, updated_at = excluded.updated_at
    `).run(saveId, JSON.stringify(state), updatedAt);
    syncStateMemories(database, saveId, state, updatedAt);
  });
  return updatedAt;
}

export function deleteGameState(saveId: string) {
  withDatabase((database) => {
    database.prepare("DELETE FROM game_saves WHERE save_id = ?").run(saveId);
    database.prepare("DELETE FROM npc_memories WHERE save_id = ?").run(saveId);
    database.prepare("DELETE FROM embedding_cache WHERE namespace = 'memory' AND scope_id = ?").run(saveId);
  });
}

function recordedDay(timestamp: string | undefined, fallback: number) {
  return Number(timestamp?.match(/\d+/)?.[0] ?? fallback);
}

function chapterForDay(day: number) {
  return getDailyPlan(day).partId;
}

function syncStateMemories(database: DatabaseSync, saveId: string, state: GameState, now: string) {
  database.prepare("DELETE FROM npc_memories WHERE save_id = ? AND kind IN ('choice', 'clue', 'forced', 'relationship', 'interlude', 'settlement')").run(saveId);
  for (const [decisionIndex, decision] of state.decisions.entries()) {
    const decisionDay = recordedDay(decision.timestamp, state.day);
    const impact = state.impactLog.find((item) => item.scene === decision.scene && item.choiceId === decision.choiceId);
    const longTerm = decision.kind === "public" || (decision.actionCost ?? 0) >= 2 || Boolean(impact?.clue);
    insertMemory(database, {
      id: `choice:${saveId}:${decisionIndex}:${decision.scene}:${decision.choiceId}`,
      saveId,
      npcId: "*",
      kind: "choice",
      layer: longTerm ? "long_term" : "chapter",
      day: decisionDay,
      chapterId: chapterForDay(decisionDay),
      content: `\u73a9\u5bb6\u5728${decision.sceneTitle}\u4e2d\u9009\u62e9\u4e86\u201c${decision.label}\u201d\u3002`,
      tags: ["\u73a9\u5bb6\u9009\u62e9", decision.choiceId, longTerm ? "\u957f\u671f\u4e8b\u5b9e" : "\u672c\u7ae0\u7ecf\u5386"],
      importance: longTerm ? 3 : 2,
      visibility: "public",
      createdAt: now,
    });
    for (const [npcId, delta] of Object.entries(impact?.relationshipDeltas ?? {})) {
      if (typeof delta !== "number" || delta === 0) continue;
      insertMemory(database, {
        id: `relationship:${saveId}:${decisionIndex}:${decision.scene}:${decision.choiceId}:${npcId}`,
        saveId,
        npcId: npcId as NpcId,
        kind: "relationship",
        layer: "relationship",
        day: decisionDay,
        chapterId: chapterForDay(decisionDay),
        content: `\u5728${decision.sceneTitle}\u4e2d\uff0c\u73a9\u5bb6\u7684\u51b3\u5b9a\u201c${decision.label}\u201d\u8ba9\u8fd9\u6bb5\u5173\u7cfb${delta > 0 ? "\u6539\u5584" : "\u6076\u5316"}\u4e86${Math.abs(delta)}\u70b9\u3002`,
        tags: ["\u4eba\u7269\u5173\u7cfb", npcId, decision.choiceId],
        importance: Math.abs(delta) >= 5 ? 3 : 2,
        visibility: "witnessed",
        createdAt: now,
      });
    }
  }
  for (const [index, clue] of state.discoveredClues.entries()) {
    const clueImpact = state.impactLog.find((item) => item.clue === clue);
    const clueDecision = clueImpact ? state.decisions.find((item) => item.scene === clueImpact.scene && item.choiceId === clueImpact.choiceId) : undefined;
    const clueDay = recordedDay(clueDecision?.timestamp, state.day);
    insertMemory(database, {
      id: `clue:${saveId}:${index}:${clue}`,
      saveId,
      npcId: "*",
      kind: "clue",
      layer: "long_term",
      day: clueDay,
      chapterId: chapterForDay(clueDay),
      content: `\u73a9\u5bb6\u53d1\u73b0\u4e86\u7ebf\u7d22\uff1a${clue}\u3002`,
      tags: ["\u7ebf\u7d22", clue],
      importance: 3,
      visibility: "public",
      createdAt: now,
    });
  }
  for (const dialogueId of state.completedForcedDialogues) {
    const dialogue = forcedDialogues.find((item) => item.id === dialogueId);
    if (!dialogue) continue;
    const approach = getForcedDialogueApproaches(dialogue).find((item) => state.flags[item.flags[0]]);
    insertMemory(database, {
      id: `forced:${saveId}:${dialogue.id}`,
      saveId,
      npcId: dialogue.npcId,
      kind: "forced",
      layer: "relationship",
      day: dialogue.subact,
      chapterId: chapterForDay(dialogue.subact),
      content: `${dialogue.title}\u3002${dialogue.purpose}${approach ? `\u73a9\u5bb6\u91c7\u53d6\u4e86\u201c${approach.label}\u201d\u3002` : ""}`,
      tags: ["\u5f3a\u5236\u5bf9\u8bdd", dialogue.id, approach?.id ?? "default"],
      importance: 3,
      visibility: "witnessed",
      createdAt: now,
    });
  }
  for (const entry of state.interludeHistory ?? []) {
    const interlude = interludeById[entry.interludeId];
    if (!interlude) continue;
    const importance = interlude.tier === "core" ? 3 : 2;
    insertMemory(database, {
      id: `interlude:${saveId}:${entry.id}:public`,
      saveId,
      npcId: "*",
      kind: "interlude",
      layer: interlude.tier === "core" ? "relationship" : "chapter",
      day: entry.day,
      chapterId: entry.chapterId,
      content: `${entry.title}?${entry.consequence}`,
      tags: ["????", entry.interludeId, entry.choiceId],
      importance,
      visibility: "public",
      createdAt: now,
    });
    for (const npcId of interlude.participants) {
      insertMemory(database, {
        id: `interlude:${saveId}:${entry.id}:${npcId}`,
        saveId,
        npcId,
        kind: "interlude",
        layer: "relationship",
        day: entry.day,
        chapterId: entry.chapterId,
        content: `${entry.title}??${entry.memory}`,
        tags: ["????", "????", entry.interludeId, npcId],
        importance,
        visibility: "witnessed",
        createdAt: now,
      });
    }
  }
  for (const settlement of state.chapterSettlements) {
    insertMemory(database, {
      id: `settlement:${saveId}:${settlement.id}`,
      saveId,
      npcId: "*",
      kind: "settlement",
      layer: "chapter",
      day: settlement.day,
      chapterId: settlement.chapterId,
      content: `\u7b2c${settlement.day}\u65e5\uff0c${settlement.title}\u7ed3\u7b97${settlement.passed ? "\u901a\u8fc7" : "\u5931\u8d25"}\u3002${settlement.highlights.slice(0, 2).join("\uff1b")}${settlement.pressures.length ? `\u540e\u7eed\u538b\u529b\uff1a${settlement.pressures[0]}` : ""}`,
      tags: ["\u7ae0\u8282\u7ed3\u7b97", settlement.chapterId, settlement.passed ? "\u901a\u8fc7" : "\u5931\u8d25"],
      importance: 3,
      visibility: "public",
      createdAt: now,
    });
  }
  database.prepare("DELETE FROM npc_memories WHERE save_id = ? AND kind = 'conversation'").run(saveId);
  for (const message of state.chatMessages.slice(-24)) insertChatMemory(database, saveId, message, state, now);
  database.prepare("DELETE FROM embedding_cache WHERE namespace = 'memory' AND scope_id = ? AND item_id NOT IN (SELECT id FROM npc_memories WHERE save_id = ?)").run(saveId, saveId);
}

function insertChatMemory(database: DatabaseSync, saveId: string, message: ChatMessage, state: GameState, now: string) {
  if (!message.speaker) return;
  const speaker = message.role === "player" ? PLAYER_NAME : "NPC";
  insertMemory(database, {
    id: `chat:${saveId}:${message.id}`,
    saveId,
    npcId: message.speaker,
    kind: "conversation",
    layer: "short_term",
    day: state.day,
    chapterId: state.chapterId,
    content: `${speaker}：${message.text}`,
    tags: ["对话", message.role],
    importance: 1,
    visibility: "private",
    createdAt: now,
  });
}

export function appendNpcConversation(saveId: string, npcId: NpcId, role: "player" | "npc", text: string, state: Pick<GameState, "day" | "chapterId">, memoryId?: string) {
  const now = new Date().toISOString();
  withDatabase((database) => insertMemory(database, {
    id: memoryId ?? `live-chat:${saveId}:${npcId}:${role}:${now}`,
    saveId,
    npcId,
    kind: "conversation",
    layer: "short_term",
    day: state.day,
    chapterId: state.chapterId,
    content: `${role === "player" ? PLAYER_NAME : "NPC"}：${text.slice(0, 1000)}`,
    tags: ["对话", role],
    importance: 1,
    visibility: "private",
    createdAt: now,
  }));
}

export function getRecentNpcConversation(saveId: string, npcId: NpcId, limit = 6) {
  return withDatabase((database) => {
    const rows = database.prepare(`
      SELECT content, kind, npc_id
      FROM npc_memories
      WHERE save_id = ? AND npc_id = ? AND kind = 'conversation'
      ORDER BY rowid DESC
      LIMIT ?
    `).all(saveId, npcId, limit) as DatabaseRow[];
    return rows.reverse().map((row) => ({
      role: String(row.content).startsWith("NPC：") ? "assistant" as const : "user" as const,
      content: String(row.content).replace(new RegExp(`^(${PLAYER_NAME}|玩家|NPC)：`), ""),
    }));
  });
}

export function getTopNpcMemories(saveId: string, npcId: NpcId, query: string, currentDay: number, limit = 5) {
  return withDatabase((database) => {
    const rows = database.prepare(`
      SELECT id, save_id, npc_id, kind, memory_layer, day, chapter_id, content, tags_json, importance, visibility, created_at
      FROM npc_memories
      WHERE save_id = ? AND (npc_id = ? OR (npc_id = '*' AND visibility = 'public'))
      ORDER BY importance DESC, day DESC, rowid DESC
      LIMIT 500
    `).all(saveId, npcId) as DatabaseRow[];
    return rows.map(toMemory)
      .map((memory) => ({ memory, score: scoreNpcMemoryLexical(memory, query, currentDay) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(({ memory }) => memory);
  });
}

function parseEmbedding(value: unknown) {
  if (typeof value !== "string") return undefined;
  try {
    const vector = JSON.parse(value) as unknown;
    return Array.isArray(vector) && vector.every((item) => typeof item === "number" && Number.isFinite(item)) ? vector as number[] : undefined;
  } catch {
    return undefined;
  }
}

export function getEmbeddingCache(namespace: string, scopeId: string, model: string) {
  return withDatabase((database) => {
    const rows = database.prepare(`
      SELECT item_id, content_hash, embedding_json, updated_at
      FROM embedding_cache
      WHERE namespace = ? AND scope_id = ? AND model = ?
    `).all(namespace, scopeId, model) as DatabaseRow[];
    const cache = new Map<string, CachedEmbedding>();
    for (const row of rows) {
      const vector = parseEmbedding(row.embedding_json);
      if (vector) cache.set(String(row.item_id), {
        itemId: String(row.item_id),
        contentHash: String(row.content_hash),
        vector,
        updatedAt: String(row.updated_at),
      });
    }
    return cache;
  });
}

export function upsertEmbeddingCache(items: Array<{ namespace: string; scopeId: string; itemId: string; model: string; contentHash: string; vector: number[]; updatedAt: string }>) {
  if (items.length === 0) return;
  withDatabase((database) => {
    const statement = database.prepare(`
      INSERT INTO embedding_cache
        (namespace, scope_id, item_id, model, content_hash, embedding_json, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(namespace, scope_id, item_id, model) DO UPDATE SET
        content_hash = excluded.content_hash,
        embedding_json = excluded.embedding_json,
        updated_at = excluded.updated_at
    `);
    for (const item of items) statement.run(
      item.namespace,
      item.scopeId,
      item.itemId,
      item.model,
      item.contentHash,
      JSON.stringify(item.vector),
      item.updatedAt,
    );
  });
}

export function getNpcMemoryCandidates(saveId: string, npcId: NpcId, model: string, limit = 500): NpcMemoryCandidate[] {
  return withDatabase((database) => {
    const rows = database.prepare(`
      SELECT m.id, m.save_id, m.npc_id, m.kind, m.memory_layer, m.day, m.chapter_id, m.content, m.tags_json, m.importance, m.visibility, m.created_at,
             e.content_hash AS embedding_hash, e.embedding_json
      FROM npc_memories AS m
      LEFT JOIN embedding_cache AS e
        ON e.namespace = 'memory' AND e.scope_id = m.save_id AND e.item_id = m.id AND e.model = ?
      WHERE m.save_id = ? AND (m.npc_id = ? OR (m.npc_id = '*' AND m.visibility = 'public'))
      ORDER BY m.importance DESC, m.day DESC, m.rowid DESC
      LIMIT ?
    `).all(model, saveId, npcId, limit) as DatabaseRow[];
    return rows.map((row) => {
      const memory = toMemory(row);
      const embedding = parseEmbedding(row.embedding_json);
      return {
        ...memory,
        embedding,
        embeddingHash: typeof row.embedding_hash === 'string' ? row.embedding_hash : undefined,
      };
    });
  });
}



function ensureOrphanedSaveSlots(database: DatabaseSync, now: string) {
  const rows = database.prepare(`
    SELECT game_saves.save_id
    FROM game_saves
    LEFT JOIN save_slots ON save_slots.save_id = game_saves.save_id
    WHERE save_slots.save_id IS NULL
  `).all() as DatabaseRow[];
  for (const row of rows) ensureSaveSlotDatabase(database, String(row.save_id), String(row.save_id) === "main" ? "Main save" : "Recovered save", now);
}

export function listSaveSlots(): SaveSlotSummary[] {
  return withDatabase((database) => {
    const now = new Date().toISOString();
    ensureOrphanedSaveSlots(database, now);
    const rows = database.prepare(`
      SELECT save_slots.save_id, save_slots.name, save_slots.created_at, save_slots.updated_at,
             game_saves.state_json
      FROM save_slots
      LEFT JOIN game_saves ON game_saves.save_id = save_slots.save_id
      ORDER BY save_slots.updated_at DESC, save_slots.created_at DESC
    `).all() as DatabaseRow[];
    return rows.map((row) => {
      let state: Partial<GameState> = {};
      try { state = row.state_json ? JSON.parse(String(row.state_json)) as Partial<GameState> : {}; } catch { state = {}; }
      return {
        saveId: String(row.save_id),
        name: String(row.name),
        createdAt: String(row.created_at),
        updatedAt: String(row.updated_at),
        hasState: Boolean(row.state_json),
        day: typeof state.day === "number" ? state.day : undefined,
        chapterId: typeof state.chapterId === "string" ? state.chapterId : undefined,
      };
    });
  });
}

export function createSaveSlot(name: string): SaveSlotSummary {
  const saveId = `save-${Date.now()}-${randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const normalizedName = normalizeSaveName(name);
  withDatabase((database) => {
    database.prepare(`INSERT INTO save_slots (save_id, name, created_at, updated_at) VALUES (?, ?, ?, ?)`)
      .run(saveId, normalizedName, now, now);
  });
  return { saveId, name: normalizedName, createdAt: now, updatedAt: now, hasState: false };
}

export function renameSaveSlot(saveId: string, name: string) {
  const normalizedName = normalizeSaveName(name);
  return withDatabase((database) => {
    const result = database.prepare("UPDATE save_slots SET name = ?, updated_at = ? WHERE save_id = ?")
      .run(normalizedName, new Date().toISOString(), saveId);
    return Number(result.changes) > 0;
  });
}

export function deleteSaveSlot(saveId: string) {
  withDatabase((database) => {
    database.prepare("DELETE FROM save_slots WHERE save_id = ?").run(saveId);
    database.prepare("DELETE FROM game_saves WHERE save_id = ?").run(saveId);
    database.prepare("DELETE FROM npc_memories WHERE save_id = ?").run(saveId);
    database.prepare("DELETE FROM embedding_cache WHERE namespace = 'memory' AND scope_id = ?").run(saveId);
  });
}
