import { ArrowLeft, CircleAlert, ClipboardCheck, Eye, FileText, UsersRound, X } from "lucide-react";
import { playerProfile } from "@/content/player-data";
import { getNpcProfile, getNpcRelationshipLabel } from "@/content/npc-data";
import { Badge } from "@/components/ui/badge";
import { getNpcStatusLabel, getPlayerWorkStyle } from "@/lib/game-engine";
import { playerPortrait } from "@/lib/visual-assets";
import type { GameState, NpcId } from "@/lib/types";

interface Props {
  state: GameState;
  onClose: () => void;
}

const tendencyLabels: Record<string, string> = {
  truth: "事实",
  order: "秩序",
  care: "照护",
  freedom: "私人出口",
};

export function PlayerDossier({ state, onClose }: Props) {
  const npcIds = Object.keys(state.npcStates) as NpcId[];
  const tendencies = Object.entries(state.tendencies).sort(([, a], [, b]) => b - a);

  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090b0b]/85 p-4 backdrop-blur-sm" onClick={onClose}>
    <section className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto border border-[var(--line-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-[0_30px_100px_rgba(0,0,0,.55)]" onClick={(event) => event.stopPropagation()}>
      <div className="archive-header-dark flex items-center justify-between border-b border-[var(--line)] px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <button type="button" className="icon-button-dark" onClick={onClose} aria-label="返回人物档案"><ArrowLeft size={16} /></button>
          <div><p className="archive-kicker-dark">ORAN / PERSONAL DOSSIER / PLAYER</p><h2 className="serif-display mt-1 text-xl font-semibold text-[#f0e6d6]">{playerProfile.name} · {playerProfile.role}</h2></div>
        </div>
        <button type="button" className="icon-button-dark" onClick={onClose} aria-label="关闭"><X size={18} /></button>
      </div>
      <div className="grid gap-0 lg:grid-cols-[250px_1fr]">
        <div className="border-b border-[var(--line)] bg-[var(--paper-deep)] p-5 lg:border-r lg:border-b-0">
          <div className="npc-portrait dossier-portrait flex items-center justify-center" style={{ backgroundImage: "url(" + playerPortrait.src + ")", backgroundPosition: playerPortrait.position, backgroundSize: playerPortrait.size }} />
          <div className="mt-3 flex items-center justify-between text-xs text-[var(--ink-muted)]"><span>{playerProfile.department}</span><span className="typewriter">第{state.day}子幕</span></div>
          <div className="mt-4 border-t border-[var(--line)] pt-4"><p className="archive-kicker-dark">当前工作方式</p><p className="mt-2 text-sm font-semibold text-[var(--ink)]">{getPlayerWorkStyle(state)}</p><p className="mt-2 text-xs leading-5 text-[var(--ink-muted)]">每一次选择都会让这个方式更清晰，但不会把你变成城市的最终决策者。</p></div>
        </div>
        <div className="p-5 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><p className="archive-kicker-dark">PERSONAL RECORD</p><p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--ink-soft)]">{playerProfile.shortDescription}</p><p className="mt-3 max-w-2xl text-xs leading-6 text-[var(--ink-muted)]">{playerProfile.background}</p></div>
            <Badge className="archive-badge"><Eye size={13} className="mr-1" />现场档案</Badge>
          </div>
          <div className="my-6 border-t border-dotted border-[var(--line)]" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="dark-record-cell"><div className="flex items-center gap-2"><ClipboardCheck size={14} className="text-[var(--sage-soft)]" /><p className="archive-kicker-dark">你可以做什么</p></div><div className="mt-3 flex flex-wrap gap-2">{playerProfile.authority.map((item) => <span key={item} className="border border-[var(--line-strong)] px-2 py-1 text-xs text-[var(--ink-soft)]">{item}</span>)}</div></div>
            <div className="dark-record-cell"><div className="flex items-center gap-2"><CircleAlert size={14} className="text-[var(--red-soft)]" /><p className="archive-kicker-dark">你不能做什么</p></div><div className="mt-3 flex flex-wrap gap-2">{playerProfile.boundaries.map((item) => <span key={item} className="border border-[var(--red-soft)]/45 bg-[var(--red-deep)]/20 px-2 py-1 text-xs text-[var(--ink-soft)]">{item}</span>)}</div></div>
          </div>
          <div className="mt-6 border border-[var(--line)] bg-[rgba(255,255,255,.025)] p-4"><div className="flex items-center gap-2"><FileText size={14} className="text-[var(--sage-soft)]" /><p className="archive-kicker-dark">外观与注视方式</p></div><p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">{playerProfile.appearance}</p><p className="mt-3 text-xs leading-6 text-[var(--ink-muted)]">关注重点：{playerProfile.focus}</p></div>
          <div className="mt-6"><div className="mb-3 flex items-center justify-between"><div><p className="archive-kicker-dark">记录中的倾向</p><p className="mt-1 text-xs text-[var(--ink-muted)]">这些是你在城市中留下的工作痕迹</p></div><span className="typewriter text-[10px] text-[var(--ink-faint)]">HIDDEN TENDENCIES</span></div><div className="grid gap-2 sm:grid-cols-2">{tendencies.map(([key, value]) => <div key={key} className="flex items-center gap-3"><span className="w-16 text-xs text-[var(--ink-muted)]">{tendencyLabels[key] ?? key}</span><div className="h-1.5 flex-1 bg-[var(--line)]"><div className="h-full bg-[var(--sage-soft)] transition-all" style={{ width: Math.min(100, Number(value) * 4) + "%" }} /></div><span className="typewriter w-6 text-right text-[10px] text-[var(--ink-faint)]">{value}</span></div>)}</div></div>
          <div className="mt-7"><div className="mb-3 flex items-center gap-2"><UsersRound size={15} className="text-[var(--sage-soft)]" /><div><p className="archive-kicker-dark">你与他们</p><p className="mt-1 text-xs text-[var(--ink-muted)]">关系不是支线收集，而是你的记录能否被他们接住。</p></div></div><div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">{npcIds.map((npcId) => { const profile = getNpcProfile(npcId); const relation = state.relationships[npcId] ?? 0; return <div key={npcId} className="border border-[var(--line)] bg-[rgba(255,255,255,.02)] p-3"><div className="flex items-start justify-between gap-2"><p className="text-sm font-semibold text-[var(--ink)]">{profile.name}</p><span className="typewriter text-[10px] text-[var(--ink-faint)]">{relation > 0 ? "+" : ""}{relation}</span></div><p className="mt-2 text-[11px] leading-5 text-[var(--sage-soft)]">{getNpcRelationshipLabel(npcId, relation)}</p><p className="mt-1 text-[10px] text-[var(--ink-faint)]">{getNpcStatusLabel(state.npcStates[npcId].status)}</p></div>; })}</div></div>
        </div>
      </div>
    </section>
  </div>;
}
