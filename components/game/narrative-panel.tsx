"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, FilePenLine, FileSearch, MessageSquareQuote, Sparkles } from "lucide-react";
import { getNpcProfile } from "@/content/npc-data";
import { getStorySceneNpcId } from "@/content/orlan-v1-registry";
import { getSceneReactions } from "@/content/orlan-feedback";
import { getGameplayReactions, getNpcAgencyReactions } from "@/content/orlan-gameplay-feedback";
import { getInvestigationEvents } from "@/content/orlan-investigations";
import { getDailyActions } from "@/content/orlan-daily-actions";
import { NpcDialogue } from "@/components/game/npc-dialogue";
import { SceneReactionPanel } from "@/components/game/scene-reaction";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { describeStatDelta, formatDelta, getChoiceActionCost, getChoiceAvailability, getChoiceRelationshipDeltas, getOptionalActionAvailability, getStatImpactTone } from "@/lib/game-engine";
import { sceneImagePositions, sceneSheetSize } from "@/lib/visual-assets";
import type { ChatConversation, ChoiceDefinition, DayPlan, GameState, InvestigationEvent, NpcId, SceneDefinition, StatKey } from "@/lib/types";

const optionLetters = ["A", "B", "C", "D"];
const copy = {
  actionPoints: "行动点",
  recordEvent: "提交给城市的主线决定",
  dailyAction: "调查 / 协调行动",
  fieldWork: "可选调查",
  selected: "已写入公共记录",
  consequence: "后续影响",
  optional: "不占用 AP",
  dayShift: "每个子幕获得 3 点行动点；主线通常消耗 1 点，高风险决定消耗 2 点。场景行动最多一次，NPC 对话不消耗 AP。",
  roleBoundary: "你的权限是记录、核对、提交建议和协调一项行动；最终决定仍然属于城市中的人。",
};

interface NarrativePanelProps {
  state: GameState;
  scene: SceneDefinition;
  body: string;
  dayPlan: DayPlan;
  selectedChoice?: ChoiceDefinition;
  onRequestChoice: (choice: ChoiceDefinition) => void;
  onDailyAction: (choice: ChoiceDefinition) => void;
  onEndDay: () => void;
  onAskNpc: (npcId: NpcId, question: string) => Promise<string | void>;
  conversations: ChatConversation[];
  activeConversationId: string | null;
  onOpenConversation: (npcId: NpcId, conversationId: string) => void;
  onNewConversation: (npcId: NpcId) => void;
  onOpenInvestigation: (event: InvestigationEvent) => void;
  readOnly?: boolean;
  timelineIndex?: number;
  timelineCount?: number;
  onTimelineNavigate?: (direction: "previous" | "next") => void;
}

function ChoiceEffects({ choice }: { choice: ChoiceDefinition }) {
  const deltas = Object.entries(choice.deltas).filter(([, value]) => Number(value) !== 0) as Array<[StatKey, number]>;
  const relations = Object.entries(getChoiceRelationshipDeltas(choice)).filter(([, value]) => Number(value) !== 0);
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {deltas.map(([key, value]) => <span key={key} className={"delta-chip " + getStatImpactTone(key, value)}>{describeStatDelta(key, value)}</span>)}
      {relations.map(([key, value]) => { const npcId = key as NpcId; return <span key={key} className="delta-chip neutral">{getNpcProfile(npcId).name} ? 关系 {formatDelta(Number(value))}</span>; })}
      {choice.clue && <span className="delta-chip positive">新线索</span>}
      {(choice.flags?.length ?? 0) > 0 && <span className="delta-chip neutral">长期标记 +{choice.flags?.length}</span>}
    </div>
  );
}

export function NarrativePanel({ state, scene, body, dayPlan, selectedChoice, onRequestChoice, onDailyAction, onEndDay, onAskNpc, conversations, activeConversationId, onOpenConversation, onNewConversation, onOpenInvestigation, readOnly = false, timelineIndex, timelineCount, onTimelineNavigate }: NarrativePanelProps) {
  const npcId = getStorySceneNpcId(scene.id);
  const npcAvailable = npcId ? state.npcStates[npcId]?.available : false;
  const hasAnchorScene = dayPlan.requiresChoice && dayPlan.sceneIds.includes(scene.id);
  const scenePosition = sceneImagePositions[scene.chapterId ?? dayPlan.partId] ?? "0% 0%";
  const delayedReactions = state.recentDelayedConsequences.map((entry) => ({
    title: entry.actorNpcId && entry.actorTitle ? getNpcProfile(entry.actorNpcId).name + " / " + entry.actorTitle : entry.title,
    body: entry.actorBody ?? entry.body,
    source: entry.actorNpcId ? "NPC AGENCY / SUBACT " + entry.sourceDay : "DELAYED CONSEQUENCE / SUBACT " + entry.sourceDay,
    tone: entry.tone,
  }));
  const reactions = [...delayedReactions, ...getNpcAgencyReactions(state, scene.id), ...getSceneReactions(state, scene.id), ...getGameplayReactions(state, scene.id)].slice(0, 3);
  const investigations = state.optionalActionUsed ? [] : getInvestigationEvents(scene.id).filter((event) => !state.completedInvestigations.includes(event.id));
  const dailyActions = getDailyActions(state);
  const recordText = scene.body || dayPlan.summary || body;
  const endDayBlocked = readOnly || (hasAnchorScene && !selectedChoice);
  const nextLabel = readOnly ? "\u53ea\u8bfb\u9884\u89c8" : endDayBlocked ? "\u5148\u5b8c\u6210\u4e3b\u7ebf\u8bb0\u5f55" : dayPlan.day >= 50 ? "\u5b8c\u6210\u6574\u90e8\u8bb0\u5f55" : "\u7ed3\u675f\u672c\u5e55 / \u8fdb\u5165\u4e0b\u4e00\u5e55";
  const canPreviousTimeline = readOnly && timelineIndex !== undefined && timelineIndex > 0;
  const canNextTimeline = readOnly && timelineIndex !== undefined && timelineCount !== undefined && timelineIndex < timelineCount - 1;

  function handleEndDay() {
    if (readOnly) return;
    if (endDayBlocked) {
      document.getElementById("main-choice-section")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    onEndDay();
  }

  return (
    <div key={dayPlan.day + "-" + scene.id} className="scene-fade">
      <Card className="narrative-sheet">
        <div className="archive-header px-5 py-4 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 archive-kicker">
              <span className="h-2 w-2 bg-[var(--red)]" />
              {dayPlan.partId.toUpperCase()}
              <span className="text-[var(--ink-faint)]">/</span>
              第{dayPlan.day}子幕
              <span className="text-[var(--ink-faint)]">/</span>
              {dayPlan.period}
            </div>
            <Badge className="archive-badge">{copy.actionPoints} {state.stats.actionPoints} / 3</Badge>
            {readOnly && <Badge className="archive-badge border-[var(--sage-soft)] text-[var(--sage-soft)]">只读预览</Badge>}
          </div>
          <p className="mt-2 typewriter text-[10px] text-[var(--ink-faint)]">{copy.dayShift}</p><p className="mt-1 text-[10px] leading-5 text-[var(--ink-muted)]">{copy.roleBoundary}</p>
          <div className="mt-4 print-rule-heavy" />
        </div>

        <div className="px-5 py-7 sm:px-8 sm:py-9">
          <div className="flex items-start justify-between gap-5">
            <div>
              <p className="archive-kicker text-[var(--red-soft)]">CITY RECORD / STORY</p>
              <h1 className="serif-display mt-3 text-3xl font-semibold leading-tight tracking-[-0.045em] text-[var(--ink)] sm:text-5xl">{hasAnchorScene ? scene.title : dayPlan.title}</h1>
            </div>
            <div className="hidden text-right sm:block">
              <p className="archive-kicker">SUBACT RECORD</p>
              <p className="typewriter mt-1 text-[11px] text-[var(--ink-faint)]">SUBACT-{String(dayPlan.day).padStart(3, "0")}</p>
            </div>
          </div>

          <div className="scene-image mt-6" style={{ backgroundImage: "url('/images/scenes/oran-scenes-sheet.png')", backgroundPosition: scenePosition, backgroundSize: sceneSheetSize }} aria-label={hasAnchorScene ? scene.title : dayPlan.title} />
          <div className="scene-image-caption typewriter">{dayPlan.partId.toUpperCase()} / 第{state.day}子幕 / {dayPlan.period} / {scene.location.toUpperCase()}</div>

          <SceneReactionPanel reactions={reactions} />
          <div className="my-6 newspaper-rule" />
          <div className="story-copy space-y-5">
            {recordText.split(/\n\n+/).map((paragraph, index) => <p key={paragraph + "-" + index}>{paragraph}</p>)}
          </div>

          {hasAnchorScene && scene.dialogue && (
            <div className="dialogue-slip mt-8 px-4 py-4 sm:px-5">
              <div className="mb-2 flex items-center gap-2 archive-kicker text-[var(--red-soft)]"><MessageSquareQuote size={13} />{scene.dialogue.speaker}</div>
              <p className="text-[15px] leading-7 text-[var(--dialogue-ink)]">“{scene.dialogue.text}”</p>
            </div>
          )}

          {!readOnly && dailyActions.length > 0 && (
            <section className="mt-9 border-y border-dashed border-[var(--line-strong)] py-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-[var(--sage-soft)]" />
                  <div><p className="archive-kicker text-[var(--sage-soft)]">{copy.dailyAction} / SCENE ACTIONS</p><h2 className="mt-1 text-sm font-semibold text-[var(--ink)]">在写下主线前，你还能介入一件事</h2></div>
                </div>
                <span className="typewriter text-[10px] text-[var(--ink-faint)]">消耗 1—2 AP；每个子幕最多一次，并至少为主线保留 1 AP。你提交的是行动建议，不是最终命令</span>
              </div>
              <div className="grid gap-2 md:grid-cols-2">
                {dailyActions.map((action) => {
                  const availability = getOptionalActionAvailability(state, action);
                  return <button key={action.id} type="button" disabled={!availability.available || Boolean(selectedChoice)} onClick={() => onDailyAction(action)} className="flex items-start gap-3 border border-[var(--line-strong)] px-3 py-3 text-left transition hover:border-[var(--sage-soft)] hover:bg-[rgba(105,119,100,.12)] disabled:pointer-events-none disabled:opacity-45">
                    <span className="mt-0.5 text-[var(--sage-soft)]">◆</span>
                    <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-[var(--ink)]">{action.label}</span><span className="mt-1 block text-[11px] leading-5 text-[var(--ink-muted)]">{action.description}</span><span className="mt-2 block text-[10px] text-[var(--sage-soft)]">{action.consequence}</span>{!availability.available && <span className="mt-1 block text-[10px] text-[var(--red-soft)]">{availability.reasons.join("；")}</span>}</span>
                    <span className="typewriter shrink-0 text-[9px] text-[var(--ink-faint)]">-{getChoiceActionCost(action)} AP</span>
                  </button>;
                })}
              </div>
            </section>
          )}

          {!readOnly && investigations.length > 0 && (
            <section className="mt-9 border-y border-dashed border-[var(--line-strong)] py-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2"><FileSearch size={16} className="text-[var(--sage-soft)]" /><div><p className="archive-kicker text-[var(--sage-soft)]">{copy.fieldWork} / OPTIONAL FIELD WORK</p><h2 className="mt-1 text-sm font-semibold text-[var(--ink)]">在结束本幕前可以先调查</h2></div></div>
                <span className="typewriter text-[10px] text-[var(--ink-faint)]">各自消耗 1—2 AP；需先保留 1 AP 给主线</span>
              </div>
              <div className="grid gap-2 md:grid-cols-2">{investigations.map((event) => <button key={event.id} type="button" disabled={!event.choices.some((choice) => getOptionalActionAvailability(state, choice).available) || Boolean(selectedChoice)} onClick={() => onOpenInvestigation(event)} className="flex items-start gap-3 border border-[var(--line-strong)] px-3 py-3 text-left transition hover:border-[var(--sage-soft)] hover:bg-[rgba(105,119,100,.12)] disabled:pointer-events-none disabled:opacity-45"><span className="mt-0.5 text-[var(--sage-soft)]">◆</span><span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-[var(--ink)]">{event.title}</span><span className="mt-1 block text-[11px] leading-5 text-[var(--ink-muted)]">{event.description}</span></span><ChevronRight size={14} className="mt-1 shrink-0 text-[var(--ink-faint)]" /></button>)}</div>
            </section>
          )}

          {hasAnchorScene && (
            <div id="main-choice-section" className="mt-10">
              <div className="mb-3 flex items-center justify-between gap-3"><div className="flex items-center gap-2"><FilePenLine size={16} className="text-[var(--red-soft)]" /><h2 className="text-sm font-semibold text-[var(--ink)]">{copy.recordEvent}</h2></div>{selectedChoice && <span className="archive-kicker text-[var(--red-soft)]">{copy.selected}</span>}</div>
              <div className="border-b border-[var(--line)]">{scene.choices.map((choice, index) => {
                const selected = selectedChoice?.id === choice.id;
                const availability = getChoiceAvailability(state, choice);
                const locked = !availability.available && !selected;
                const cost = getChoiceActionCost(choice);
                return <button key={choice.id} type="button" disabled={readOnly || Boolean(selectedChoice) || locked} onClick={() => onRequestChoice(choice)} className={"choice-row gap-4 px-3 py-4 sm:px-4 " + (selected ? "is-selected" : readOnly || locked ? "is-disabled" : "")} title={readOnly ? "只读复盘" : locked ? availability.reasons.join("；") : undefined}>
                  <span className="choice-index">{optionLetters[index] ?? String(index + 1)}</span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-semibold leading-6 text-[var(--ink)]">{choice.label}</span><span className="mt-1 block text-xs leading-5 text-[var(--ink-muted)]">{choice.description}</span><span className="mt-2 block text-[10px] text-[var(--ink-faint)]">{cost === 0 ? copy.optional : "-" + cost + " AP"}</span>{locked && <span className="mt-1 block text-[10px] leading-4 text-[var(--red-soft)]">{availability.reasons.join("；")}</span>}</span>
                  <ChevronRight size={16} className="mt-1 text-[var(--ink-faint)]" />
                </button>;
              })}</div>
            </div>
          )}

          {selectedChoice && hasAnchorScene && <div className="mt-7 animate-floatIn consequence-note"><div className="flex items-start gap-3"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[var(--sage-soft)]" /><div className="min-w-0"><p className="archive-kicker text-[var(--sage-soft)]">{copy.consequence}</p><p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">{selectedChoice.consequence}</p><ChoiceEffects choice={selectedChoice} /></div></div></div>}

          <div className="mt-10 flex items-center justify-between gap-3 border-t border-[var(--line-strong)] pt-5"><p className="typewriter max-w-xl text-[10px] leading-5 text-[var(--ink-muted)]">{readOnly ? "当前时间段为只读复盘；主线选择和行动不会在这里执行。" : endDayBlocked ? "先完成本幕的主线记录，才能进入下一幕。" : copy.dayShift}</p>{readOnly && onTimelineNavigate ? <div className="flex items-center gap-2"><span className="hidden typewriter text-[10px] text-[var(--ink-faint)] sm:inline">第 {(timelineIndex ?? 0) + 1} / {timelineCount ?? 0} 段</span><Button variant="outline" size="sm" onClick={() => onTimelineNavigate("previous")} disabled={!canPreviousTimeline} aria-label="上一幕"><ArrowLeft size={14} />上一幕</Button><Button variant="outline" size="sm" onClick={() => onTimelineNavigate("next")} disabled={!canNextTimeline} aria-label="下一幕">下一幕<ArrowRight size={14} /></Button></div> : <Button onClick={handleEndDay} disabled={readOnly} aria-disabled={endDayBlocked} className={endDayBlocked ? "border-[var(--line-strong)] bg-[var(--paper-light)] text-[var(--ink-muted)] hover:bg-[var(--paper-light)]" : undefined}>{nextLabel}<ArrowRight size={15} /></Button>}</div>
        </div>
      </Card>
      {npcId && npcAvailable && <NpcDialogue npcId={npcId} messages={state.chatMessages.filter((message) => !message.speaker || message.speaker === npcId)} used={state.chatQuestionsByNpc[npcId] ?? 0} onAsk={onAskNpc} conversations={conversations.filter((conversation) => conversation.npcId === npcId)} activeConversationId={activeConversationId} onOpenConversation={onOpenConversation} onNewConversation={onNewConversation} />}
    </div>
  );
}
