"use client";

import { ArrowLeft, BookOpen, CheckCircle2, Eye, HeartHandshake, KeyRound, LockKeyhole, Scale, Trophy, UsersRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAchievementCategoryLabel, getAchievementSummary } from "@/lib/achievements";
import type { AchievementCategory } from "@/lib/achievements";
import type { GameState } from "@/lib/types";

type Props = { state: GameState; saveId: string | null; saveName: string; onBack?: () => void };
type Filter = "all" | AchievementCategory;

const filters: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "全部" },
  { id: "record", label: "城市记录" },
  { id: "relationships", label: "人物关系" },
  { id: "choices", label: "关键选择" },
  { id: "people", label: "人物命运" },
  { id: "endings", label: "结局档案" },
  { id: "hidden", label: "隐藏记录" },
];

const categoryIcons: Record<AchievementCategory, LucideIcon> = {
  record: BookOpen,
  relationships: HeartHandshake,
  choices: Scale,
  people: UsersRound,
  endings: KeyRound,
  hidden: Eye,
};

export function AchievementsPage({ state, saveId, saveName, onBack }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  useEffect(() => { setFilter("all"); }, [saveId]);
  const summary = getAchievementSummary(state);
  const visible = filter === "all" ? summary.achievements : summary.achievements.filter((achievement) => achievement.category === filter);

  return (
    <section className="archive-subpage">
      <div className="archive-page-heading">
        <div>
          <p className="archive-kicker text-[var(--red-soft)]">ORAN / ACHIEVEMENT LEDGER</p><p className="archive-kicker mt-2 text-[var(--ink-faint)]">SAVE SCOPE / {saveName}</p>
          <h2 className="serif-display mt-2 text-3xl font-semibold tracking-[-0.04em] text-[var(--ink)] sm:text-4xl">成就</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--ink-muted)]">这不是一张奖励清单，而是对你的选择、关系和结局进行的第二次归档。成就只记录，不改变当前存档的数值。</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Badge className="archive-badge"><Trophy size={13} className="mr-1" />{summary.unlockedCount} / {summary.total} 已解锁</Badge>
          {onBack && <Button variant="outline" size="sm" onClick={onBack}><ArrowLeft size={14} />返回结局</Button>}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-b border-[var(--line)] pb-4">
        {filters.map((item) => <button key={item.id} type="button" onClick={() => setFilter(item.id)} className={`border px-3 py-1.5 text-xs transition ${filter === item.id ? "border-[var(--red-soft)] bg-[rgba(143,75,61,.14)] text-[var(--red-pale)]" : "border-[var(--line-strong)] text-[var(--ink-muted)] hover:border-[var(--red-soft)] hover:text-[var(--ink)]"}`}>{item.label}</button>)}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((achievement) => {
          const Icon = categoryIcons[achievement.category];
          const lockedSecret = achievement.secret && !achievement.unlocked;
          return (
            <article key={achievement.id} className={`achievement-card ${achievement.unlocked ? "achievement-card-unlocked" : "achievement-card-locked"}`}>
              <div className="flex items-start justify-between gap-3">
                <div className={`achievement-emblem ${achievement.unlocked ? "is-unlocked" : ""}`}><Icon size={20} strokeWidth={1.4} /></div>
                <span className={`typewriter text-[10px] ${achievement.unlocked ? "text-[var(--sage-soft)]" : "text-[var(--ink-faint)]"}`}>{achievement.unlocked ? "已解锁" : "未解锁"}</span>
              </div>
              <p className="archive-kicker mt-5">{getAchievementCategoryLabel(achievement.category)}</p>
              <h3 className="mt-2 text-lg font-semibold text-[var(--ink)]">{lockedSecret ? "隐藏记录" : achievement.title}</h3>
              <p className="mt-2 min-h-[48px] text-xs leading-6 text-[var(--ink-muted)]">{lockedSecret ? "这份记录不会提前告诉你答案。" : achievement.summary}</p>
              {achievement.unlocked ? (
                <div className="mt-5 border-l-2 border-[var(--sage-soft)] bg-[rgba(105,119,100,.10)] px-3 py-2.5 text-xs leading-5 text-[var(--ink-soft)]"><CheckCircle2 size={13} className="mr-1 inline text-[var(--sage-soft)]" />{achievement.evidenceText}</div>
              ) : (
                <div className="mt-5 border-l-2 border-[var(--line-strong)] bg-[rgba(255,255,255,.025)] px-3 py-2.5 text-xs leading-5 text-[var(--ink-faint)]"><LockKeyhole size={13} className="mr-1 inline" />提示：{achievement.hint}</div>
              )}
            </article>
          );
        })}
      </div>
      <p className="mt-6 flex items-center gap-2 border-t border-dotted border-[var(--line)] pt-4 text-[11px] leading-5 text-[var(--ink-faint)]"><Trophy size={13} />成就依据当前存档实时判定；结局后仍可从结算页返回查看。</p>
    </section>
  );
}
