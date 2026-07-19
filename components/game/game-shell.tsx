"use client";

import { Archive, ArrowLeft, BookOpen, Map, Music2, Network, Save, ShieldAlert, Trophy, UsersRound } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CityMap } from "@/components/game/city-map";
import { CityRecord } from "@/components/game/city-record";
import { ChapterSettlementPanel } from "@/components/game/chapter-settlement";
import { ConfirmChoice } from "@/components/game/confirm-choice";
import { EndingScreen } from "@/components/game/ending-screen";
import { AchievementsPage } from "@/components/game/achievements-page";
import { GameOverScreen } from "@/components/game/game-over-screen";
import { GameLog } from "@/components/game/game-log";
import { GameStatusStrip } from "@/components/game/game-status-strip";
import { InvestigationModal } from "@/components/game/investigation-modal";
import { LocationCard } from "@/components/game/location-card";
import { MicroScenePanel } from "@/components/game/micro-scene-panel";
import { InterludePanel } from "@/components/game/interlude-panel";
import { NarrativePanel } from "@/components/game/narrative-panel";
import { NpcDossier } from "@/components/game/npc-dossier";
import { PlayerDossier } from "@/components/game/player-dossier";
import { SaveSlotScreen } from "@/components/game/save-slot-screen";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getStoryLocationName, storyScenes } from "@/content/orlan-v1-registry";
import { getDailyPlan } from "@/lib/daily-plans";
import { applyChoice, applyDailyAction, applyInvestigationChoice, applyMicroSceneAction, endDay, dismissMicroScene, dismissSettlement, getChoiceAvailability, normalizeStoryPosition, getOptionalActionAvailability, getStatImpactTone, initialGameState, resolveInterlude, rewindToChapter, rewindToPreviousDay } from "@/lib/game-engine";
import { generateDailyChronicle } from "@/lib/chronicle";
import { generateMicroSceneNarrative } from "@/lib/micro-scenes";
import { getMicroSceneAction } from "@/content/orlan-micro-scenes";
import { getForcedDialogue, getForcedDialogueApproaches } from "@/content/orlan-forced-dialogues";
import { interludeById } from "@/content/orlan-interludes";
import type { ForcedDialogueApproach, ForcedDialogueDefinition } from "@/content/orlan-forced-dialogues";
import { ForcedDialoguePanel } from "@/components/game/forced-dialogue-panel";
import { ChapterAudioPlayer } from "@/components/game/chapter-audio-player";
import { MusicPage } from "@/components/game/music-page";
import { NpcRelationshipGraph } from "@/components/game/npc-relationship-graph";
import { PeoplePage } from "@/components/game/people-page";
import type { SaveSlotSummary } from "@/lib/save-slots";
import { askNpc } from "@/lib/npc";
import { upsertChatConversation } from "@/lib/chat-conversations";
import { isNpcUnlocked } from "@/lib/npc-access";
import type { ChoiceDefinition, GameState, GameStateSnapshot, InvestigationEvent, LocationId, NpcId, StatKey } from "@/lib/types";

type PendingKind = "story" | "daily";
type ArchiveView = "chronicle" | "city" | "people" | "records" | "graph" | "achievements" | "music";

const archiveViews = [
  { id: "chronicle" as const, label: "纪事", hint: "正文与选择", icon: BookOpen },
  { id: "city" as const, label: "城市", hint: "地图与地点", icon: Map },
  { id: "people" as const, label: "人物", hint: "关系与对话", icon: UsersRound },
  { id: "records" as const, label: "记录", hint: "状态与影响", icon: Archive },
  { id: "graph" as const, label: "图谱", hint: "人物关系云", icon: Network },
  { id: "achievements" as const, label: "成就", hint: "选择与结局", icon: Trophy },
  { id: "music" as const, label: "音乐", hint: "分章配置", icon: Music2 },
];
function clone<T>(value: T): T { return JSON.parse(JSON.stringify(value)) as T; }
function freshState(): GameState {
  return {
    ...clone(initialGameState),
    phase: "intro",
    unlockedLocations: ["apartment"],
    investigatedLocations: [],
    discoveredClues: [],
    decisions: [],
    choices: {},
    flags: {},
    relationships: clone(initialGameState.relationships),
    npcRelations: clone(initialGameState.npcRelations),
    npcStates: clone(initialGameState.npcStates),
    tendencies: clone(initialGameState.tendencies),
    stats: clone(initialGameState.stats),
    impactLog: [],
    completedInvestigations: [],
    dailyActionsUsed: [],
    optionalActionUsed: null,
    pendingConsequences: [],
    recentDelayedConsequences: [],
    microSceneWeek: 1,
    microScenesThisWeek: 0,
    microSceneHistory: [],
    activeMicroScene: undefined,
    chapterSettlements: [],
    completedForcedDialogues: [],
    completedInterludes: [],
    interludeHistory: [],
    chatQuestionsUsed: 0,
    chatQuestionsByNpc: {},
    chatMessages: [],
    chatConversations: [],
    chronicles: [],
    chapterSnapshots: clone(initialGameState.chapterSnapshots),
    lastSettlement: undefined,
    gameOverReason: undefined,
  };
}
function normalizeSnapshots(snapshots: Partial<Record<string, GameStateSnapshot>>) {
  const normalized: Partial<Record<string, GameStateSnapshot>> = {};
  for (const [id, snapshot] of Object.entries(snapshots)) if (snapshot) normalized[id] = {
    ...snapshot,
    impactLog: snapshot.impactLog ?? [],
    npcRelations: snapshot.npcRelations ?? clone(initialGameState.npcRelations),
    completedInvestigations: snapshot.completedInvestigations ?? [],
    dailyActionsUsed: snapshot.dailyActionsUsed ?? [],
    optionalActionUsed: snapshot.optionalActionUsed ?? null,
    pendingConsequences: snapshot.pendingConsequences ?? [],
    recentDelayedConsequences: snapshot.recentDelayedConsequences ?? [],
    microSceneWeek: snapshot.microSceneWeek ?? 1,
    microScenesThisWeek: snapshot.microScenesThisWeek ?? 0,
    microSceneHistory: snapshot.microSceneHistory ?? [],
    chapterSettlements: snapshot.chapterSettlements ?? [],
    completedForcedDialogues: snapshot.completedForcedDialogues ?? [],
    completedInterludes: snapshot.completedInterludes ?? [],
    interludeHistory: snapshot.interludeHistory ?? [],
    chronicles: snapshot.chronicles ?? [],
  };
  return normalized;
}
function restoreState(value: unknown): GameState | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<GameState>;
  if (!candidate.phase || !["intro", "playing", "ended", "game-over"].includes(candidate.phase)) return null;
  const base = freshState();
  return {
    ...base,
    ...candidate,
    saveVersion: candidate.saveVersion ?? base.saveVersion,
    stats: { ...base.stats, ...(candidate.stats ?? {}) },
    relationships: { ...base.relationships, ...(candidate.relationships ?? {}) },
    npcRelations: { ...base.npcRelations, ...(candidate.npcRelations ?? {}) },
    npcStates: { ...base.npcStates, ...(candidate.npcStates ?? {}) },
    tendencies: { ...base.tendencies, ...(candidate.tendencies ?? {}) },
    impactLog: candidate.impactLog ?? base.impactLog,
    completedInvestigations: candidate.completedInvestigations ?? base.completedInvestigations,
    dailyActionsUsed: candidate.dailyActionsUsed ?? base.dailyActionsUsed,
    optionalActionUsed: candidate.optionalActionUsed ?? base.optionalActionUsed,
    pendingConsequences: candidate.pendingConsequences ?? base.pendingConsequences,
    recentDelayedConsequences: candidate.recentDelayedConsequences ?? base.recentDelayedConsequences,
    microSceneWeek: candidate.microSceneWeek ?? base.microSceneWeek,
    microScenesThisWeek: candidate.microScenesThisWeek ?? base.microScenesThisWeek,
    microSceneHistory: candidate.microSceneHistory ?? base.microSceneHistory,
    chapterSettlements: candidate.chapterSettlements ?? base.chapterSettlements,
    completedForcedDialogues: candidate.completedForcedDialogues ?? base.completedForcedDialogues,
    completedInterludes: candidate.completedInterludes ?? base.completedInterludes,
    interludeHistory: candidate.interludeHistory ?? base.interludeHistory,
    unlockedLocations: candidate.unlockedLocations ?? base.unlockedLocations,
    investigatedLocations: candidate.investigatedLocations ?? base.investigatedLocations,
    discoveredClues: candidate.discoveredClues ?? base.discoveredClues,
    decisions: candidate.decisions ?? base.decisions,
    choices: candidate.choices ?? base.choices,
    flags: candidate.flags ?? base.flags,
    chatQuestionsByNpc: candidate.chatQuestionsByNpc ?? base.chatQuestionsByNpc,
    chatMessages: candidate.chatMessages ?? base.chatMessages,
    chatConversations: candidate.chatConversations ?? base.chatConversations,
    chronicles: candidate.chronicles ?? base.chronicles,
    chapterSnapshots: normalizeSnapshots(candidate.chapterSnapshots ?? base.chapterSnapshots),
    lastActionSnapshot: candidate.lastActionSnapshot ? normalizeSnapshots({ current: candidate.lastActionSnapshot }).current : undefined,
  };
}

function getDecisionDay(timestamp: string, fallback: number) {
  const match = timestamp.match(/第(\d+)日/);
  return match ? Number(match[1]) : fallback;
}
function buildTimelinePreviewState(state: GameState, decisionIndex: number): GameState {
  const decision = state.decisions[decisionIndex];
  if (!decision) return rewindToPreviousDay(state);
  const base = decisionIndex === state.decisions.length - 1 ? rewindToPreviousDay(state) : state;
  const scene = storyScenes[decision.scene];
  return {
    ...base,
    day: getDecisionDay(decision.timestamp, base.day),
    chapterId: scene?.chapterId ?? base.chapterId,
    scene: decision.scene,
    currentDayChoiceId: decision.choiceId,
    currentLocation: scene?.location ?? base.currentLocation,
    choices: { ...base.choices, [decision.scene]: decision.choiceId },
    phase: "playing",
    chatQuestionsUsed: state.chatQuestionsUsed,
    chatQuestionsByNpc: state.chatQuestionsByNpc,
    chatMessages: state.chatMessages,
    lastSettlement: undefined,
    gameOverReason: undefined,
    lastActionSnapshot: undefined,
    activeMicroScene: undefined,
    activeInterlude: undefined,
    chapterSnapshots: state.chapterSnapshots,
  };
}
export function GameShell() {
  const [state, setState] = useState<GameState>(freshState);
  const [hydrated, setHydrated] = useState(false);
  const [pendingChoice, setPendingChoice] = useState<ChoiceDefinition | null>(null);
  const [pendingKind, setPendingKind] = useState<PendingKind>("story");
  const [selectedNpc, setSelectedNpc] = useState<NpcId | null>(null);
  const [playerDossierOpen, setPlayerDossierOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<LocationId | null>(null);
  const [openInvestigation, setOpenInvestigation] = useState<InvestigationEvent | null>(null);
  const [deltaNotice, setDeltaNotice] = useState<Partial<Record<StatKey, number>> | null>(null);
  const [stampVisible, setStampVisible] = useState(false);
  const [recentlyUnlocked, setRecentlyUnlocked] = useState<LocationId | undefined>();
  const [chronicleLoading, setChronicleLoading] = useState(false);
  const [activeView, setActiveView] = useState<ArchiveView>("chronicle");
  const [selectedSaveId, setSelectedSaveId] = useState<string | null>(null);
  const [endAchievementsOpen, setEndAchievementsOpen] = useState(false);
  const [endFinalSceneOpen, setEndFinalSceneOpen] = useState(false);
  const [timelinePreviewIndex, setTimelinePreviewIndex] = useState<number | null>(null);
  const [saveSlots, setSaveSlots] = useState<SaveSlotSummary[]>([]);
  const [saveSlotsLoading, setSaveSlotsLoading] = useState(true);
  const [activeChatConversationId, setActiveChatConversationId] = useState<string | null>(null);
  const [activeChatNpcId, setActiveChatNpcId] = useState<NpcId | null>(null);
  const previousChatSceneRef = useRef(state.scene);

  function saveNpcConversation(current: GameState, npcId: NpcId | null, conversationId = activeChatConversationId ?? undefined) {
    if (!npcId) return current;
    return upsertChatConversation(current, npcId, current.chatMessages, conversationId);
  }

  function openNpcDossier(npcId: NpcId) {
    setState((current) => ({ ...saveNpcConversation(current, activeChatNpcId ?? npcId, activeChatNpcId === npcId ? activeChatConversationId ?? undefined : undefined), chatMessages: [] }));
    setActiveChatNpcId(npcId);
    setActiveChatConversationId(null);
    setSelectedNpc(npcId);
  }

  function closeNpcDossier() {
    setState((current) => ({ ...saveNpcConversation(current, activeChatNpcId ?? selectedNpc), chatMessages: [] }));
    setActiveChatConversationId(null);
    setActiveChatNpcId(null);
    setSelectedNpc(null);
  }

  function openNpcConversation(npcId: NpcId, conversationId: string) {
    setState((current) => {
      const conversation = current.chatConversations.find((item) => item.id === conversationId && item.npcId === npcId);
      if (!conversation) return current;
      const saved = saveNpcConversation(current, activeChatNpcId ?? npcId, activeChatNpcId === npcId ? activeChatConversationId ?? undefined : undefined);
      return { ...saved, chatMessages: conversation.messages.map((message) => ({ ...message })) };
    });
    setActiveChatNpcId(npcId);
    setActiveChatConversationId(conversationId);
  }

  function startNewNpcConversation(npcId: NpcId) {
    setState((current) => ({ ...saveNpcConversation(current, activeChatNpcId ?? npcId), chatMessages: [] }));
    setActiveChatNpcId(npcId);
    setActiveChatConversationId(null);
  }

  function archiveActiveChat() {
    const npcId = activeChatNpcId ?? state.chatMessages.find((message) => message.speaker)?.speaker ?? null;
    if (!npcId || state.chatMessages.length === 0) return;
    setState((current) => ({ ...saveNpcConversation(current, npcId, activeChatConversationId ?? undefined), chatMessages: [] }));
    setActiveChatNpcId(null);
    setActiveChatConversationId(null);
  }

  useEffect(() => {
    if (previousChatSceneRef.current === state.scene) return;
    previousChatSceneRef.current = state.scene;
    archiveActiveChat();
  }, [state.scene]);

  useEffect(() => {
    if (activeView !== "chronicle") archiveActiveChat();
  }, [activeView]);
  async function persistGameState(saveId: string, nextState: GameState): Promise<boolean> {
    try {
      const response = await fetch(`/api/game-state?saveId=${encodeURIComponent(saveId)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state: nextState }),
      });
      return response.ok;
    } catch {
      return false;
    }
  }
  async function clearPersistedGame(saveId: string) {
    try { await fetch(`/api/game-state?saveId=${encodeURIComponent(saveId)}`, { method: "DELETE" }); } catch { /* optional */ }
  }
  async function requestSaveSlots(): Promise<SaveSlotSummary[]> {
    const response = await fetch("/api/save-slots");
    if (!response.ok) throw new Error("save-slots-unavailable");
    const payload = await response.json() as { slots?: unknown };
    return Array.isArray(payload.slots) ? payload.slots as SaveSlotSummary[] : [];
  }
  async function refreshSaveSlots() {
    try {
      setSaveSlots(await requestSaveSlots());
    } catch {
      setSaveSlots([]);
    }
  }
  useEffect(() => {
    let cancelled = false;
    void requestSaveSlots()
      .then((slots) => { if (!cancelled) setSaveSlots(slots); })
      .catch(() => { if (!cancelled) setSaveSlots([]); })
      .finally(() => { if (!cancelled) { setSaveSlotsLoading(false); setHydrated(true); } });
    return () => { cancelled = true; };
  }, []);
  useEffect(() => {
    if (!hydrated || !selectedSaveId || state.phase === "intro") return;
    const timer = window.setTimeout(() => { void persistGameState(selectedSaveId, state); }, 180);
    return () => window.clearTimeout(timer);
  }, [hydrated, selectedSaveId, state]);

  useEffect(() => {
    const active = state.activeMicroScene;
    if (!active || active.aiGenerated || state.phase !== "playing") return;
    setState((current) => current.activeMicroScene?.id === active.id ? { ...current, activeMicroScene: { ...active, aiGenerated: true } } : current);
    void generateMicroSceneNarrative(active, state).then((narrative) => {
      if (!narrative) return;
      setState((current) => current.activeMicroScene?.id === active.id ? { ...current, activeMicroScene: { ...current.activeMicroScene, ...narrative, aiGenerated: true } } : current);
    });
  }, [state.activeMicroScene?.id, state.phase]);

  const finalSceneReview = endFinalSceneOpen && state.phase === "ended";
  const rewoundViewState = finalSceneReview
    ? timelinePreviewIndex === null ? rewindToPreviousDay(state) : buildTimelinePreviewState(state, timelinePreviewIndex)
    : state;
  const viewState = finalSceneReview
    ? { ...rewoundViewState, chatMessages: state.chatMessages, chatQuestionsUsed: state.chatQuestionsUsed, chatQuestionsByNpc: state.chatQuestionsByNpc }
    : rewoundViewState;
  const scene = storyScenes[viewState.scene] ?? storyScenes["p1-rats"];
  const selectedChoice = useMemo(() => {
    const selectedId = viewState.currentDayChoiceId;
    return scene.choices.find((choice) => choice.id === selectedId);
  }, [scene.choices, viewState.currentDayChoiceId, viewState.scene]);
  const dayPlan = getDailyPlan(viewState.day);
  const body = dayPlan.summary;
  const activeSaveName = saveSlots.find((slot) => slot.saveId === selectedSaveId)?.name ?? selectedSaveId ?? "UNSAVED";
  const activeInterlude = viewState.activeInterlude ? interludeById[viewState.activeInterlude] : undefined;
  const forcedDialogue = !endFinalSceneOpen && viewState.phase === "playing" && !viewState.lastSettlement && !viewState.activeMicroScene && !viewState.activeInterlude
    ? getForcedDialogue(viewState.day, viewState.completedForcedDialogues)
    : undefined;

  function announceResult(result: { deltas: Partial<Record<StatKey, number>>; newClue?: string; unlockedLocation?: LocationId }) {
    const visibleDeltas = Object.fromEntries(Object.entries(result.deltas).filter(([, value]) => Number(value) !== 0)) as Partial<Record<StatKey, number>>;
    if (Object.keys(visibleDeltas).length > 0) {
      setDeltaNotice(visibleDeltas);
      window.setTimeout(() => setDeltaNotice(null), 3200);
    }
    if (result.newClue) {
      setStampVisible(true);
      window.setTimeout(() => setStampVisible(false), 2400);
    }
    if (result.unlockedLocation) {
      setRecentlyUnlocked(result.unlockedLocation);
      window.setTimeout(() => setRecentlyUnlocked(undefined), 3000);
    }
  }
  async function loadSave(saveId: string) {
    try {
      const response = await fetch(`/api/game-state?saveId=${encodeURIComponent(saveId)}`);
      if (!response.ok) throw new Error("save-load-failed");
      const payload = await response.json() as { state?: unknown };
      const restored = payload.state ? restoreState(payload.state) : null;
      const nextState = restored && restored.phase !== "intro" ? normalizeStoryPosition(restored) : { ...freshState(), phase: "playing" as const };
      setSelectedSaveId(saveId);
      setEndFinalSceneOpen(false);
      setTimelinePreviewIndex(null);
      setEndAchievementsOpen(false);
      setActiveView("chronicle");
      setPendingChoice(null);
      setSelectedNpc(null);
      setSelectedLocation(null);
      setOpenInvestigation(null);
      setState(nextState);
    } catch {
      window.alert("读取存档失败，请稍后重试");
    }
  }
  async function createSave(name: string) {
    try {
      const response = await fetch("/api/save-slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!response.ok) throw new Error("save-create-failed");
      const payload = await response.json() as { slot?: SaveSlotSummary };
      if (!payload.slot) throw new Error("save-create-empty");
      await refreshSaveSlots();
      await loadSave(payload.slot.saveId);
    } catch {
      window.alert("保存操作失败，请稍后重试");
    }
  }
  async function renameSave(saveId: string, name: string) {
    try {
      const response = await fetch(`/api/save-slots?saveId=${encodeURIComponent(saveId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!response.ok) throw new Error("save-rename-failed");
      await refreshSaveSlots();
    } catch {
      window.alert("重命名失败，请稍后重试");
    }
  }
  async function deleteSave(saveId: string) {
    try {
      const response = await fetch(`/api/save-slots?saveId=${encodeURIComponent(saveId)}`, { method: "DELETE" });
      if (!response.ok) throw new Error("save-delete-failed");
      await refreshSaveSlots();
    } catch {
      window.alert("保存操作失败，请稍后重试");
    }
  }
  async function saveEnding(): Promise<boolean> {
    if (!selectedSaveId) return false;
    const saved = await persistGameState(selectedSaveId, state);
    if (saved) await refreshSaveSlots();
    return saved;
  }
  async function returnToSaveSlots() {
    if (selectedSaveId) {
      const saved = await persistGameState(selectedSaveId, state);
      if (!saved) {
        window.alert("当前结局保存失败，请重试后再返回存档界面");
        return;
      }
      await refreshSaveSlots();
    }
    setSelectedSaveId(null);
    setEndFinalSceneOpen(false);
      setTimelinePreviewIndex(null);
    setEndAchievementsOpen(false);
    setPendingChoice(null);
    setSelectedNpc(null);
    setPlayerDossierOpen(false);
    setSelectedLocation(null);
    setOpenInvestigation(null);
    setDeltaNotice(null);
    setStampVisible(false);
    setRecentlyUnlocked(undefined);
    setActiveView("chronicle");
    setState(freshState());
  }
  function navigateTimeline(direction: "previous" | "next") {
    if (state.phase !== "ended" || !endFinalSceneOpen || state.decisions.length === 0) return;
    const currentIndex = timelinePreviewIndex ?? state.decisions.length - 1;
    const nextIndex = currentIndex + (direction === "previous" ? -1 : 1);
    if (nextIndex < 0 || nextIndex >= state.decisions.length) return;
    openFinalSceneReview(nextIndex);
  }
  function openFinalSceneReview(decisionIndex?: number) {
    if (state.phase !== "ended") return;
    setTimelinePreviewIndex(typeof decisionIndex === "number" ? decisionIndex : null);
    setEndAchievementsOpen(false);
    setEndFinalSceneOpen(true);
    setActiveView("chronicle");
    setPendingChoice(null);
    setSelectedNpc(null);
    setSelectedLocation(null);
    setOpenInvestigation(null);
  }
  async function resetGame() {
    if (selectedSaveId) await clearPersistedGame(selectedSaveId);
    setSelectedSaveId(null);
    setEndFinalSceneOpen(false);
      setTimelinePreviewIndex(null);
    setEndAchievementsOpen(false);
    setPendingChoice(null);
    setSelectedNpc(null);
    setSelectedLocation(null);
    setOpenInvestigation(null);
    setDeltaNotice(null);
    setStampVisible(false);
    setRecentlyUnlocked(undefined);
    setActiveView("chronicle");
    setState(freshState());
    await refreshSaveSlots();
  }
  function requestChoice(choice: ChoiceDefinition) {
    if (state.phase !== "playing" || selectedChoice || !getChoiceAvailability(state, choice).available) return;
    setPendingKind("story");
    setPendingChoice(choice);
  }
  function requestDailyAction(choice: ChoiceDefinition) {
    if (state.phase !== "playing" || selectedChoice || !getOptionalActionAvailability(state, choice).available) return;
    setPendingKind("daily");
    setPendingChoice(choice);
  }
  function confirmPendingChoice() {
    if (!pendingChoice || state.phase !== "playing") return;
    const pendingAvailability = pendingKind === "daily"
      ? getOptionalActionAvailability(state, pendingChoice)
      : getChoiceAvailability(state, pendingChoice);
    if (!pendingAvailability.available) return;
    const result = pendingKind === "daily" ? applyDailyAction(state, pendingChoice) : applyChoice(state, pendingChoice);
    setState(result.state);
    setPendingChoice(null);
    announceResult(result);
  }
  function confirmInvestigation(choice: ChoiceDefinition) {
    if (!openInvestigation || state.phase !== "playing" || !getOptionalActionAvailability(state, choice).available) return;
    const result = applyInvestigationChoice(state, openInvestigation, choice);
    setState(result.state);
    setOpenInvestigation(null);
    announceResult(result);
  }
  function confirmMicroSceneAction(actionId: string) {
    if (state.phase !== "playing") return;
    const action = state.activeMicroScene?.actionIds.includes(actionId) ? getMicroSceneAction(actionId) : undefined;
    if (!action || !getOptionalActionAvailability(state, action).available) return;
    const result = applyMicroSceneAction(state, actionId);
    if (!result) return;
    setState(result.state);
    announceResult(result);
  }
  function skipMicroScene() {
    setState((current) => dismissMicroScene(current));
  }
  function completeInterlude(choiceId: string) {
    const nextState = resolveInterlude(state, choiceId);
    if (nextState === state) return;
    const statKeys = ["epidemic", "trust", "resources", "solidarity", "honesty", "rieuxRelation"] as StatKey[];
    const deltas = Object.fromEntries(statKeys.filter((key) => nextState.stats[key] !== state.stats[key]).map((key) => [key, nextState.stats[key] - state.stats[key]])) as Partial<Record<StatKey, number>>;
    setState(nextState);
    if (Object.keys(deltas).length > 0) announceResult({ deltas });
  }
  async function askNpcQuestion(npcId: NpcId, question: string): Promise<string> {
    setActiveChatNpcId(npcId);
    const dialogueState = finalSceneReview ? viewState : state;
    if (dialogueState.phase !== "playing" || !isNpcUnlocked(dialogueState, npcId)) return "";
    if (!selectedSaveId) return "";
    const snapshot = dialogueState;
    const messageId = String(Date.now());
    setState((current) => ({ ...current, chatQuestionsUsed: current.chatQuestionsUsed + 1, chatQuestionsByNpc: { ...current.chatQuestionsByNpc, [npcId]: (current.chatQuestionsByNpc[npcId] ?? 0) + 1 }, chatMessages: [...current.chatMessages, { id: messageId, role: "player" as const, speaker: npcId, text: question }] }));
    const answer = await askNpc(npcId, question, snapshot, selectedSaveId, messageId);
    setState((current) => ({ ...current, chatMessages: [...current.chatMessages, { id: messageId + "-reply", role: "npc" as const, speaker: npcId, text: answer }] }));
    return answer;
  }
  function completeForcedDialogue(dialogue: ForcedDialogueDefinition, approach: ForcedDialogueApproach) {
    setState((current) => {
      if (current.completedForcedDialogues.includes(dialogue.id)) return current;
      const resolution = getForcedDialogueApproaches(dialogue).find((item) => item.id === approach);
      const relationship = (dialogue.relationshipDelta ?? 0) + (resolution?.relationshipDelta ?? 0);
      const flags = [...dialogue.flags, ...(resolution?.flags ?? [])];
      return {
        ...current,
        completedForcedDialogues: [...current.completedForcedDialogues, dialogue.id],
        flags: { ...current.flags, ...Object.fromEntries(flags.map((flag) => [flag, true])) },
        relationships: relationship === 0 ? current.relationships : { ...current.relationships, [dialogue.npcId]: Math.max(-100, Math.min(100, (current.relationships[dialogue.npcId] ?? 0) + relationship)) },
      };
    });
  }
  async function createChronicle() {
    if (chronicleLoading || state.phase !== "playing") return;
    setChronicleLoading(true);
    try {
      const snapshot = state;
      const generated = await generateDailyChronicle(snapshot);
      setState((current) => ({ ...current, chronicles: [...current.chronicles, { id: String(Date.now()), day: snapshot.day, scene: snapshot.scene, title: generated.title, body: generated.body, generatedAt: new Date().toISOString() }] }));
    } finally {
      setChronicleLoading(false);
    }
  }
  function rewind(chapterId: string) {
    if (chapterId === state.chapterId || !state.chapterSnapshots[chapterId]) return;
    if (window.confirm("回溯到 " + chapterId.replace("part-", "第") + " 幕开始？当前后续选择会被替换。")) {
      setSelectedNpc(null);
      setSelectedLocation(null);
      setOpenInvestigation(null);
      setState((current) => rewindToChapter(current, chapterId));
    }
  }
  function goNext() {
    if (state.lastSettlement || state.phase !== "playing") return;
    const normalized = normalizeStoryPosition(state);
    if (normalized !== state) {
      setState(normalized);
      return;
    }
    setState((current) => endDay(current));
  }
  function rewindAfterGameOver() {
    if (!state.lastActionSnapshot) return;
    setSelectedNpc(null);
    setSelectedLocation(null);
    setOpenInvestigation(null);
    setState((current) => rewindToPreviousDay(current));
  }
  function rewindFailedChapter() {
    const chapterId = state.lastSettlement?.chapterId;
    if (!chapterId || !state.chapterSnapshots[chapterId]) return;
    setSelectedNpc(null);
    setSelectedLocation(null);
    setOpenInvestigation(null);
    setState((current) => rewindToChapter(current, chapterId));
  }
  function inspectLocation(location: LocationId) {
    if (viewState.phase === "playing" && viewState.unlockedLocations.includes(location)) setSelectedLocation(location);
  }

  if (!hydrated) return <div className="paper-field flex min-h-screen items-center justify-center bg-[#292a26] text-[#c5b79e]"><span className="archive-kicker">正在调取城市档案…</span></div>;
  if (state.phase === "intro") return <SaveSlotScreen slots={saveSlots} loading={saveSlotsLoading} onLoad={loadSave} onCreate={createSave} onRename={renameSave} onDelete={deleteSave} />;
  if (state.phase === "game-over") return <GameOverScreen state={state} onReset={resetGame} onRewindPreviousDay={rewindAfterGameOver} onRewindChapter={rewindFailedChapter} />;
  if (state.phase === "ended" && endAchievementsOpen) return <main className="paper-field min-h-screen bg-[#141615] px-4 py-8 text-[var(--ink)] sm:px-6 sm:py-12"><div className="mx-auto max-w-6xl"><AchievementsPage key={selectedSaveId ?? "unsaved"} state={state} saveId={selectedSaveId} saveName={activeSaveName} onBack={() => setEndAchievementsOpen(false)} /></div></main>;
  if (state.phase === "ended" && !endFinalSceneOpen) return <EndingScreen state={state} onOpenFinalScene={openFinalSceneReview} onSave={saveEnding} onOpenAchievements={() => setEndAchievementsOpen(true)} onBackToSaveSlots={returnToSaveSlots} />;

  return (
    <main className="paper-field min-h-screen text-[var(--ink)]">
      {activeView !== "music" && <ChapterAudioPlayer chapterId={viewState.chapterId} showControl={false} />}
      <header className="archive-header border-b border-[var(--line)] px-4 pt-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="archive-emblem" aria-hidden="true"><ShieldAlert size={18} strokeWidth={1.5} /></div>
            <div className="min-w-0">
              <p className="archive-kicker truncate">ORAN / MUNICIPAL HEALTH OFFICE</p>
              <h1 className="serif-display truncate text-lg font-semibold text-[var(--ink)] sm:text-xl">奥兰纪事：封城前夜</h1><p className="typewriter mt-1 text-[9px] tracking-[.08em] text-[var(--ink-muted)]">临时调查与联络官 · 记录 / 核对 / 协调</p>
            </div>
          </div>
          <div className="flex w-full items-center justify-end gap-2 sm:w-auto sm:gap-3">
            
            <div className="hidden items-center gap-3 md:flex">
              <Badge><Save size={11} className="mr-1" />自动保存</Badge>
              <span className="typewriter text-[10px] tracking-[0.12em] text-[var(--ink-muted)]">{dayPlan.partId.toUpperCase()} / 第{viewState.day}子幕 / {dayPlan.period}</span>
            </div>
          </div>
        </div>
        <nav className="mx-auto mt-5 flex max-w-[1280px] gap-1 overflow-x-auto border-t border-[var(--line)] pt-2" aria-label="游戏页面">
          {archiveViews.map((item) => {
            const Icon = item.icon;
            const selected = activeView === item.id;
            return <button key={item.id} type="button" onClick={() => setActiveView(item.id)} className={`archive-nav-item ${selected ? "is-active" : ""}`} aria-current={selected ? "page" : undefined}>
              <Icon size={15} />
              <span><span className="block text-sm font-semibold">{item.label}</span><span className="hidden text-[10px] sm:block">{item.hint}</span></span>
            </button>;
          })}
        </nav>
      </header>
      <GameStatusStrip state={viewState} />
      {endFinalSceneOpen && <div className="mx-auto flex max-w-[1280px] justify-end px-4 pt-3 sm:px-6 lg:px-8"><Button variant="outline" size="sm" onClick={() => { setTimelinePreviewIndex(null); setEndFinalSceneOpen(false); }}><ArrowLeft size={14} />返回结局</Button></div>}
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="py-6 sm:py-8">
          {activeView === "chronicle" && <NarrativePanel state={viewState} scene={scene} body={body} dayPlan={dayPlan} selectedChoice={selectedChoice} onRequestChoice={requestChoice} onDailyAction={requestDailyAction} onEndDay={goNext} onAskNpc={askNpcQuestion} conversations={viewState.chatConversations} activeConversationId={activeChatConversationId} onOpenConversation={openNpcConversation} onNewConversation={startNewNpcConversation} onOpenInvestigation={setOpenInvestigation} readOnly={finalSceneReview} timelineIndex={finalSceneReview && state.decisions.length > 0 ? timelinePreviewIndex ?? state.decisions.length - 1 : undefined} timelineCount={finalSceneReview ? state.decisions.length : undefined} onTimelineNavigate={finalSceneReview && state.decisions.length > 0 ? navigateTimeline : undefined} />}
          {activeView === "city" && <section className="archive-subpage">
            <div className="archive-page-heading">
              <div><p className="archive-kicker text-[var(--red-soft)]">ORAN / FIELD MAP</p><h2 className="serif-display mt-2 text-3xl font-semibold tracking-[-0.04em] text-[var(--ink)] sm:text-4xl">城市地图</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--ink-muted)]">地点只负责提供线索与现场，不会把正文阅读流打断。点击已解锁地点查看档案，当前所在位置会以红色标记。</p></div>
              <Badge className="archive-badge">{viewState.unlockedLocations.length} / 10 地点已开放</Badge>
            </div>
            <div className="mt-7 grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]"><CityMap state={viewState} recentlyUnlocked={recentlyUnlocked} onTravel={inspectLocation} /><GameLog state={viewState} /></div>
          </section>}
          {activeView === "people" && <PeoplePage state={viewState} onOpenNpc={openNpcDossier} onOpenPlayer={() => setPlayerDossierOpen(true)} />}
          {activeView === "graph" && <NpcRelationshipGraph state={viewState} onOpenNpc={openNpcDossier} />}
          {activeView === "achievements" && <AchievementsPage key={selectedSaveId ?? "unsaved"} state={state} saveId={selectedSaveId} saveName={activeSaveName} />}
          {activeView === "music" && <MusicPage currentChapterId={viewState.chapterId} />}
          {activeView === "records" && <section className="archive-subpage">
            <div className="archive-page-heading"><div><p className="archive-kicker text-[var(--red-soft)]">ORAN / PUBLIC RECORD</p><h2 className="serif-display mt-2 text-3xl font-semibold tracking-[-0.04em] text-[var(--ink)] sm:text-4xl">城市记录</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--ink-muted)]">这里保存状态、行动影响、线索、关键决定和章节回溯；它们是复盘工具，不再和当前子幕正文争夺注意力。</p></div><Badge className="archive-badge">第{viewState.day}子幕</Badge></div>
            <div className="mt-7 grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]"><CityRecord state={viewState} onReset={endFinalSceneOpen ? () => setEndFinalSceneOpen(false) : resetGame} onRewind={endFinalSceneOpen ? () => undefined : rewind} onGenerateChronicle={endFinalSceneOpen ? () => undefined : createChronicle} chronicleLoading={chronicleLoading} onOpenNpc={openNpcDossier} /><GameLog state={viewState} /></div>
          </section>}
        </div>
      </div>
      {deltaNotice && <div className="fixed right-4 top-20 z-40 animate-floatIn border-l-4 border-[var(--red)] bg-[var(--paper-light)] px-4 py-3 shadow-[0_8px_18px_rgba(0,0,0,.28)] sm:right-8"><p className="archive-kicker mb-2 text-[var(--red-soft)]">数值已更新 / FIELD NOTE</p><div className="flex flex-wrap gap-x-3 gap-y-1">{Object.entries(deltaNotice).map(([key, value]) => <span key={key} className={`typewriter text-xs ${getStatImpactTone(key as StatKey, Number(value)) === "negative" ? "text-[var(--red-soft)]" : "text-[var(--sage-soft)]"}`}>{key} {Number(value) > 0 ? "+" : ""}{value}</span>)}</div></div>}
      {stampVisible && <div className="fixed bottom-6 left-1/2 z-40 h-[74px] w-[180px] -translate-x-1/2 animate-stamp red-stamp bg-[var(--paper-light)]/95 text-center">新线索入档<br /><span className="mt-1 block text-[9px] font-normal tracking-[0.08em]">档案已盖章 · 记录不可抹除</span></div>}
      {pendingChoice && <ConfirmChoice choice={pendingChoice} onConfirm={confirmPendingChoice} onCancel={() => setPendingChoice(null)} />}
      {openInvestigation && <InvestigationModal event={openInvestigation} state={viewState} onConfirm={confirmInvestigation} onCancel={() => setOpenInvestigation(null)} />}
      {viewState.lastSettlement && <ChapterSettlementPanel settlement={viewState.lastSettlement} onContinue={() => setState((current) => dismissSettlement(current))} />}
      {viewState.activeMicroScene && <MicroScenePanel scene={viewState.activeMicroScene} state={viewState} onAction={confirmMicroSceneAction} onDismiss={skipMicroScene} />}
      {activeInterlude && <InterludePanel interlude={activeInterlude} onResolve={completeInterlude} />}
      {forcedDialogue && <ForcedDialoguePanel dialogue={forcedDialogue} onAsk={askNpcQuestion} onComplete={completeForcedDialogue} />}
      {selectedLocation && <LocationCard locationId={selectedLocation} state={viewState} onClose={() => setSelectedLocation(null)} />}
      {selectedNpc && <NpcDossier npcId={selectedNpc} state={viewState} onClose={closeNpcDossier} onAsk={askNpcQuestion} conversations={viewState.chatConversations.filter((conversation) => conversation.npcId === selectedNpc)} activeConversationId={activeChatConversationId} onOpenConversation={openNpcConversation} onNewConversation={startNewNpcConversation} />}
      {playerDossierOpen && <PlayerDossier state={viewState} onClose={() => setPlayerDossierOpen(false)} />}
      <footer className="mx-auto flex max-w-[1280px] flex-wrap justify-between gap-2 px-4 pb-6 archive-kicker text-[var(--ink-faint)] sm:px-6 lg:px-8"><span>FICTIONAL PUBLIC RECORD / ORIGINAL NARRATIVE</span><span>{activeView.toUpperCase()} · 第{viewState.day}子幕 · {getStoryLocationName(viewState.currentLocation)}</span></footer>
    </main>
  );
}
