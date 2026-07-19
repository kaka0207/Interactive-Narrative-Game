"use client";

import { ChevronDown, ChevronUp } from "lucide-react";

export const CHAT_HISTORY_VISIBLE_MESSAGES = 4;

export function getHiddenConversationCount(messageCount: number) {
  return Math.ceil(Math.max(messageCount - CHAT_HISTORY_VISIBLE_MESSAGES, 0) / 2);
}

interface ChatHistoryToggleProps {
  expanded: boolean;
  hiddenConversationCount: number;
  onToggle: () => void;
}

export function ChatHistoryToggle({ expanded, hiddenConversationCount, onToggle }: ChatHistoryToggleProps) {
  const hasHiddenMessages = hiddenConversationCount > 0;

  return (
    <div className="mb-3 flex justify-center border-b border-dotted border-[var(--line)] pb-3">
      <button
        type="button"
        onClick={onToggle}
        disabled={!hasHiddenMessages}
        aria-disabled={!hasHiddenMessages}
        aria-expanded={expanded}
        className="typewriter inline-flex items-center gap-1 border border-[var(--line-strong)] px-3 py-1.5 text-[10px] tracking-[.06em] text-[var(--ink-muted)] transition hover:border-[var(--red-soft)] hover:text-[var(--red-soft)]"
      >
        {hasHiddenMessages && (expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />)}
        {hasHiddenMessages ? (expanded ? "收起较早对话" : `展开上方 ${hiddenConversationCount} 次对话`) : "暂无更早对话"}
      </button>
    </div>
  );
}
