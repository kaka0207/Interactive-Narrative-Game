import { ArrowDownRight, ArrowUpRight, FileWarning, Radio, UsersRound } from "lucide-react";
import type { SceneReaction } from "@/content/orlan-feedback";

const toneClass = { red: "border-[rgba(207,121,106,.45)] bg-[rgba(84,34,31,.38)] text-[var(--red-soft)]", sage: "border-[rgba(166,180,151,.4)] bg-[rgba(105,119,100,.2)] text-[var(--sage-soft)]", ochre: "border-[rgba(202,170,132,.42)] bg-[rgba(125,91,65,.18)] text-[#d2b38b]" } as const;

export function SceneReactionPanel({ reactions }: { reactions: SceneReaction[] }) {
  if (reactions.length === 0) return null;
  return <section className="mt-6" aria-label="上一选择的延迟反应"><div className="mb-3 flex items-center gap-2"><Radio size={14} className="text-[var(--red-soft)]" /><p className="archive-kicker text-[var(--red-soft)]">WORLD RESPONSE / NPC 与城市回声</p></div><div className="grid gap-3 md:grid-cols-2">{reactions.map((reaction) => <article key={`${reaction.title}-${reaction.source}`} className={`border p-4 ${toneClass[reaction.tone]}`}><div className="mb-2 flex items-start justify-between gap-3"><div className="flex items-center gap-2"><FileWarning size={15} /><h3 className="text-sm font-semibold text-[var(--ink)]">{reaction.title}</h3></div><UsersRound size={14} /></div><p className="text-xs leading-6 text-[var(--ink-soft)]">{reaction.body}</p><p className="mt-3 typewriter text-[9px] tracking-[.08em] text-[var(--ink-faint)]">{reaction.source}</p></article>)}</div></section>;
}

export function ImpactDelta({ value }: { value: number }) { return <span className={`inline-flex items-center gap-0.5 typewriter text-[10px] ${value >= 0 ? "text-[var(--sage-soft)]" : "text-[var(--red-soft)]"}`}>{value >= 0 ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}{value > 0 ? "+" : ""}{value}</span>; }
