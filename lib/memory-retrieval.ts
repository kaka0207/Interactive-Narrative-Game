import { embedTexts, embeddingDocument, embeddingInputHash, embeddingModel, embeddingQuery } from "@/lib/embedding";
import { getEmbeddingCache, getMemoryRetentionWeight, getNpcMemoryCandidates, getTopNpcMemories, scoreNpcMemoryLexical, upsertEmbeddingCache, type StoredNpcMemory } from "@/lib/local-database";
import type { NpcId } from "@/lib/types";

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

export async function retrieveNpcMemories(saveId: string, npcId: NpcId, query: string, currentDay: number, limit = 5): Promise<StoredNpcMemory[]> {
  const model = embeddingModel();
  const candidates = getNpcMemoryCandidates(saveId, npcId, model, 500);
  if (candidates.length === 0) return [];

  const lexicalScores = candidates.map((memory) => scoreNpcMemoryLexical(memory, query, currentDay));
  const maxLexicalScore = Math.max(...lexicalScores, 1);
  const cached = getEmbeddingCache("memory", saveId, model);
  const pending = candidates.filter((memory) => memory.embeddingHash !== embeddingInputHash(memory.content) || !memory.embedding);
  const queryVectors = await embedTexts([embeddingQuery(query)]);
  if (!queryVectors) return getTopNpcMemories(saveId, npcId, query, currentDay, limit);

  if (pending.length > 0) {
    const vectors = await embedInBatches(pending.map((memory) => embeddingDocument(memory.content)));
    if (vectors) {
      const now = new Date().toISOString();
      upsertEmbeddingCache(pending.map((memory, index) => ({
        namespace: "memory",
        scopeId: saveId,
        itemId: memory.id,
        model,
        contentHash: embeddingInputHash(memory.content),
        vector: vectors[index] as number[],
        updatedAt: now,
      })));
      for (const [index, memory] of pending.entries()) {
        memory.embedding = vectors[index] as number[];
        memory.embeddingHash = embeddingInputHash(memory.content);
      }
    }
  }

  for (const memory of candidates) {
    if (!memory.embedding) {
      const entry = cached.get(memory.id);
      if (entry && entry.contentHash === embeddingInputHash(memory.content)) memory.embedding = entry.vector;
    }
  }

  const queryVector = queryVectors[0];
  return candidates
    .map((memory, index) => {
      const semanticScore = memory.embedding ? Math.max(0, cosineSimilarity(queryVector, memory.embedding)) : 0;
      const lexicalScore = lexicalScores[index] / maxLexicalScore;
      const relevanceScore = memory.embedding ? semanticScore * 0.78 + lexicalScore * 0.22 : lexicalScore * 0.22;
      const importanceWeight = 0.7 + memory.importance * 0.1;
      const score = relevanceScore * importanceWeight * getMemoryRetentionWeight(memory, currentDay);
      return { memory, score };
    })
    .sort((left, right) => right.score - left.score)
    .slice(0, limit)
    .map(({ memory }) => memory);
}
