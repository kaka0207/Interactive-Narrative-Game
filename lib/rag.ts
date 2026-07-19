import fs from "node:fs";
import path from "node:path";
import { embedTexts, embeddingDocument, embeddingInputHash, embeddingModel, embeddingQuery } from "@/lib/embedding";
import { getEmbeddingCache, upsertEmbeddingCache } from "@/lib/local-database";

export interface RagChunk {
  id: string;
  partId: string;
  partTitle: string;
  source: string;
  chunkIndex: number;
  text: string;
}

let cachedChunks: RagChunk[] | null = null;

function loadChunks() {
  if (cachedChunks) return cachedChunks;
  const file = path.join(process.cwd(), "content", "rag", "chunks.json");
  try {
    cachedChunks = JSON.parse(fs.readFileSync(file, "utf-8")) as RagChunk[];
  } catch {
    cachedChunks = [];
  }
  return cachedChunks;
}

function tokenize(text: string) {
  const normalized = text.toLowerCase().replace(/\\s+/g, "");
  const tokens = new Set<string>();
  for (const token of normalized.match(/[a-z0-9_]+/g) ?? []) tokens.add(token);
  const chinese = normalized.replace(/[a-z0-9_]/g, "");
  for (const char of chinese) tokens.add(char);
  for (let index = 0; index < chinese.length - 1; index += 1) tokens.add(chinese.slice(index, index + 2));
  return [...tokens].filter((token) => token.length > 0);
}

function lexicalScore(chunk: RagChunk, queryTokens: string[], querySet: Set<string>) {
  const chunkTokens = new Set(tokenize(chunk.text));
  let score = 0;
  for (const token of queryTokens) if (chunkTokens.has(token)) score += token.length > 1 ? 2 : 0.35;
  for (const token of tokenize(chunk.partTitle)) if (querySet.has(token)) score += 1.5;
  return score;
}

function lexicalRetrieve(chunks: RagChunk[], query: string, limit: number) {
  const queryTokens = tokenize(query);
  const querySet = new Set(queryTokens);
  return chunks.map((chunk) => ({ chunk, score: lexicalScore(chunk, queryTokens, querySet) }))
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit)
    .map((item) => item.chunk);
}

function cosineSimilarity(left: number[], right: number[]) {
  const length = Math.min(left.length, right.length);
  let score = 0;
  for (let index = 0; index < length; index += 1) score += left[index] * right[index];
  return score;
}

async function embedInBatches(texts: string[], batchSize = 32) {
  const vectors: Array<number[] | null> = [];
  for (let index = 0; index < texts.length; index += batchSize) {
    const batch = await embedTexts(texts.slice(index, index + batchSize));
    if (!batch) return null;
    vectors.push(...batch);
  }
  return vectors;
}

export async function retrieveBookContext(query: string, limit = 4) {
  const chunks = loadChunks();
  if (chunks.length === 0) return [];

  const queryVectors = await embedTexts([embeddingQuery(query)]);
  if (!queryVectors) return lexicalRetrieve(chunks, query, limit);

  const model = embeddingModel();
  const cache = getEmbeddingCache("book", "global", model);
  const vectors = new Map<string, number[]>();
  const pending = chunks.filter((chunk) => {
    const cached = cache.get(chunk.id);
    if (!cached || cached.contentHash !== embeddingInputHash(chunk.text)) return true;
    vectors.set(chunk.id, cached.vector);
    return false;
  });

  if (pending.length > 0) {
    const generated = await embedInBatches(pending.map((chunk) => embeddingDocument(chunk.text)));
    if (generated) {
      const now = new Date().toISOString();
      upsertEmbeddingCache(pending.map((chunk, index) => ({
        namespace: "book",
        scopeId: "global",
        itemId: chunk.id,
        model,
        contentHash: embeddingInputHash(chunk.text),
        vector: generated[index] as number[],
        updatedAt: now,
      })));
      for (const [index, chunk] of pending.entries()) vectors.set(chunk.id, generated[index] as number[]);
    }
  }

  if (vectors.size === 0) return lexicalRetrieve(chunks, query, limit);
  const queryVector = queryVectors[0];
  const queryTokens = tokenize(query);
  const querySet = new Set(queryTokens);
  const lexicalScores = chunks.map((chunk) => lexicalScore(chunk, queryTokens, querySet));
  const maxLexicalScore = Math.max(...lexicalScores, 1);

  return chunks.map((chunk, index) => {
    const semantic = vectors.get(chunk.id);
    const semanticScore = semantic ? Math.max(0, cosineSimilarity(queryVector, semantic)) : 0;
    const lexical = lexicalScores[index] / maxLexicalScore;
    return { chunk, score: semanticScore * 0.85 + lexical * 0.15 };
  }).sort((left, right) => right.score - left.score).slice(0, limit).map((item) => item.chunk);
}
