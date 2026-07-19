import { storyScenes } from "@/content/orlan-v1-registry";
import type { ChatConversation, ChatMessage, GameState, NpcId } from "@/lib/types";

export function messagesForNpc(messages: ChatMessage[], npcId: NpcId) {
  return messages.filter((message) => !message.speaker || message.speaker === npcId);
}

export function upsertChatConversation(state: GameState, npcId: NpcId, messages: ChatMessage[], conversationId?: string) {
  const conversationMessages = messagesForNpc(messages, npcId);
  if (conversationMessages.length === 0) return state;

  const now = new Date().toISOString();
  const existing = conversationId ? state.chatConversations.find((conversation) => conversation.id === conversationId) : undefined;
  const scene = storyScenes[state.scene];
  const conversation: ChatConversation = {
    id: existing?.id ?? conversationId ?? `chat-conversation-${Date.now()}-${state.chatConversations.length}`,
    npcId,
    scene: state.scene,
    sceneTitle: scene?.title ?? state.scene,
    day: state.day,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    messages: conversationMessages.map((message) => ({ ...message })),
  };

  return {
    ...state,
    chatConversations: [...state.chatConversations.filter((item) => item.id !== conversation.id), conversation],
  };
}
