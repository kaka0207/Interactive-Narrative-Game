"use client";

import { getNpcProfile } from "@/content/npc-data";
import { playerProfile } from "@/content/player-data";
import { PLAYER_NAME } from "@/lib/player-identity";
import { npcPortraits, playerPortrait } from "@/lib/visual-assets";
import type { NpcId } from "@/lib/types";

export type DialogueSpeaker = NpcId | "player";

export function getDialogueSpeakerName(speaker: DialogueSpeaker) {
  return speaker === "player" ? playerProfile.name : getNpcProfile(speaker).name;
}

export function DialoguePortrait({ speaker, size = "sm" }: { speaker: DialogueSpeaker; size?: "sm" | "md" }) {
  const portrait = speaker === "player" ? playerPortrait : npcPortraits[speaker];
  const fallback = speaker === "player" ? PLAYER_NAME.slice(0, 1) : npcPortraits[speaker].fallback ?? getNpcProfile(speaker).name.slice(0, 1);
  return (
    <span
      aria-hidden="true"
      className={`dialogue-avatar dialogue-avatar-${size}`}
      style={portrait.src ? { backgroundImage: `url(${portrait.src})`, backgroundPosition: portrait.position, backgroundSize: portrait.size } : undefined}
    >
      {!portrait.src && <span>{fallback}</span>}
    </span>
  );
}
