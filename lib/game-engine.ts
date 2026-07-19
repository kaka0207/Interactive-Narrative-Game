import { storyEndings } from "@/content/orlan-endings";
import { getNpcRelationshipLabel } from "@/content/npc-data";
import { getDelayedChoiceGate, getDelayedConsequenceDefinition } from "@/content/orlan-delayed-consequences";
import { getStoryLocationName, storyScenes } from "@/content/orlan-v1-registry";
import { getChoiceImpactNotes } from "@/content/orlan-feedback";
import { getDailyActions } from "@/content/orlan-daily-actions";
import { getMicroSceneAction } from "@/content/orlan-micro-scenes";
import { getInterludeForDay, interludeById } from "@/content/orlan-interludes";
import { cloneNpcRelations, initialNpcRelations, npcRelationKey } from "@/lib/npc-relations";
import { getDailyPlan, getDailyPlanCount } from "@/lib/daily-plans";
import { spawnMicroScene } from "@/lib/micro-scenes";
import type { ChoiceDefinition, ChoiceRequirement, ChoiceResult, ChapterSettlement, ChronicleEntry, EndingDefinition, GameState, GameStateSnapshot, HiddenTendencyKey, InterludeStatKey, InvestigationEvent, LocationId, MicroSceneHistoryEntry, NpcId, NpcState, NpcStatus, SceneId, StatKey, EndingExplanation, NpcFinalFate, NpcFinalFateKind } from "@/lib/types";

export const DAILY_ACTION_POINT_LIMIT = 3;
export const MAIN_ACTION_POINT_RESERVE = 1;

export const chapterOrder = ["part-1", "part-2", "part-3", "part-4", "part-5"] as const;
const chapterTitles: Record<string, string> = {
  "part-1": "死鼠进入记录",
  "part-2": "城门关闭以后",
  "part-3": "漫长夏季的轮班",
  "part-4": "无辜者的名字",
  "part-5": "城门重新打开",
};
const defaultNpcStates: Record<NpcId, NpcState> = {
  rieux: { status: "active", alive: true, available: true },
  tarrou: { status: "active", alive: true, available: true },
  rambert: { status: "active", alive: true, available: true },
  grand: { status: "active", alive: true, available: true },
  paneloux: { status: "active", alive: true, available: true },
  cottard: { status: "active", alive: true, available: true },
  otton: { status: "active", alive: true, available: true },
  castel: { status: "active", alive: true, available: true },
};
const boundedStats: StatKey[] = ["epidemic", "trust", "resources", "solidarity", "honesty", "rieuxRelation"];
const tendencyKeys: HiddenTendencyKey[] = ["truth", "order", "care", "freedom"];

const subactSequence: SceneId[] = [
  "p1-rats", "p1-report", "p1-street-rounds", "p1-clinic", "p1-fever", "p1-ward-prep", "p1-townhall", "p1-public-briefing", "p1-decree", "p1-first-night",
  "p2-gates", "p2-backchannel", "p2-letter", "p2-inside", "p2-ward-admission", "p2-ward", "p2-ration", "p2-stadium", "p2-radio", "p2-lockdown-routine",
  "p3-summer", "p3-night", "p3-dispatch", "p3-grand", "p3-priority", "p3-volunteers", "p3-volunteer-assembly", "p3-night-route", "p3-quarantine", "p3-boundary-settlement",
  "p4-panel", "p4-pain", "p4-otton-hearing", "p4-tarrou", "p4-lantern", "p4-belief", "p4-public-hearing", "p4-night", "p4-messages", "p4-aftershock",
  "p5-recede", "p5-return", "p5-family-return", "p5-opening", "p5-cleanup", "p5-memory", "p5-after", "p5-oversight", "p5-final-ledger", "p5-epilogue",
];
const v1Progression: Record<string, SceneId> = Object.fromEntries(
  subactSequence.slice(0, -1).map((sceneId, index) => [sceneId, subactSequence[index + 1]]),
);
const branchProgression: Record<string, Record<string, SceneId>> = {
  "p1-townhall": { "hall-publish": "p1-public-briefing" },
  "p2-gates": { "gates-channel": "p2-backchannel" },
  "p3-volunteers": { "volunteer-join": "p3-volunteer-assembly" },
  "p4-belief": { "belief-speech": "p4-public-hearing" },
};

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}
function cloneNpcStates(states: Record<NpcId, NpcState>) {
  return Object.fromEntries(Object.entries(states).map(([id, value]) => [id, { ...value }])) as Record<NpcId, NpcState>;
}
function cloneImpactLog(impactLog: GameState["impactLog"]) {
  return impactLog.map((impact) => ({
    ...impact,
    deltas: { ...impact.deltas },
    tendencyDeltas: { ...impact.tendencyDeltas },
    relationshipDeltas: { ...impact.relationshipDeltas },
    unlockedLocations: [...impact.unlockedLocations],
    notes: [...impact.notes],
  }));
}
function cloneSettlements(settlements: ChapterSettlement[]) {
  return settlements.map((settlement) => ({
    ...settlement,
    highlights: [...settlement.highlights],
    pressures: [...settlement.pressures],
    carryovers: [...settlement.carryovers],
    criteria: [...settlement.criteria],
    failedCriteria: [...settlement.failedCriteria],
    stats: { ...settlement.stats },
  }));
}
function cloneChronicles(chronicles: ChronicleEntry[]) {
  return chronicles.map((chronicle) => ({ ...chronicle }));
}
function snapshotFromState(state: GameState): GameStateSnapshot {
  return {
    day: state.day,
    chapterId: state.chapterId,
    scene: state.scene,
    currentDayChoiceId: state.currentDayChoiceId,
    currentLocation: state.currentLocation,
    unlockedLocations: [...state.unlockedLocations],
    investigatedLocations: [...state.investigatedLocations],
    discoveredClues: [...state.discoveredClues],
    decisions: [...state.decisions],
    choices: { ...state.choices },
    flags: { ...state.flags },
    relationships: { ...state.relationships },
    npcRelations: cloneNpcRelations(state.npcRelations ?? initialNpcRelations),
    npcStates: cloneNpcStates(state.npcStates),
    tendencies: { ...state.tendencies },
    stats: { ...state.stats },
    impactLog: cloneImpactLog(state.impactLog),
    completedInvestigations: [...state.completedInvestigations],
    dailyActionsUsed: [...state.dailyActionsUsed],
    optionalActionUsed: state.optionalActionUsed ? { ...state.optionalActionUsed } : null,
    pendingConsequences: state.pendingConsequences.map((entry) => ({ ...entry, deltas: { ...entry.deltas }, tendencyDeltas: { ...entry.tendencyDeltas }, relationshipDeltas: { ...entry.relationshipDeltas }, flags: [...(entry.flags ?? [])], npcEffects: { ...entry.npcEffects } })),
    recentDelayedConsequences: state.recentDelayedConsequences.map((entry) => ({ ...entry, deltas: { ...entry.deltas }, tendencyDeltas: { ...entry.tendencyDeltas }, relationshipDeltas: { ...entry.relationshipDeltas }, flags: [...(entry.flags ?? [])], npcEffects: { ...entry.npcEffects } })),
    microSceneWeek: state.microSceneWeek,
    microScenesThisWeek: state.microScenesThisWeek,
    microSceneHistory: state.microSceneHistory.map((entry) => ({ ...entry })),
    chapterSettlements: cloneSettlements(state.chapterSettlements),
    completedForcedDialogues: [...state.completedForcedDialogues],
    completedInterludes: [...(state.completedInterludes ?? [])],
    interludeHistory: (state.interludeHistory ?? []).map((entry) => ({ ...entry })),
    chronicles: cloneChronicles(state.chronicles),
  };
}

function makeInitialState(): GameState {
  const state = {
    saveVersion: 10,
    day: 1,
    chapterId: "part-1",
    scene: "p1-rats",
    phase: "intro" as const,
    currentLocation: "apartment" as LocationId,
    unlockedLocations: ["apartment"] as LocationId[],
    investigatedLocations: [] as LocationId[],
    discoveredClues: [] as string[],
    decisions: [],
    choices: {},
    flags: {},
    relationships: { rieux: 0, tarrou: 0, rambert: 0, grand: 0, paneloux: 0, cottard: 0, otton: 0, castel: 0 },
    npcRelations: cloneNpcRelations(initialNpcRelations),
    npcStates: cloneNpcStates(defaultNpcStates),
    tendencies: { truth: 0, order: 0, care: 0, freedom: 0 },
    stats: { epidemic: 15, trust: 50, resources: 45, solidarity: 35, honesty: 50, actionPoints: DAILY_ACTION_POINT_LIMIT, rieuxRelation: 0 },
    impactLog: [],
    completedInvestigations: [],
    dailyActionsUsed: [],
    optionalActionUsed: null,
    pendingConsequences: [],
    recentDelayedConsequences: [],
    microSceneWeek: 1,
    microScenesThisWeek: 0,
    microSceneHistory: [],
    chapterSettlements: [],
    completedForcedDialogues: [],
    completedInterludes: [],
    interludeHistory: [],
    chatQuestionsUsed: 0,
    chatQuestionsByNpc: {},
    chatMessages: [],
    chatConversations: [],
    chronicles: [],
    chapterSnapshots: {},
  } satisfies GameState;
  state.chapterSnapshots = { "part-1": snapshotFromState(state) };
  return state;
}

export const initialGameState = makeInitialState();

export function getNextSceneId(sceneId: SceneId, choice?: ChoiceDefinition): SceneId | null | undefined {
  const branch = choice ? branchProgression[sceneId]?.[choice.id] : undefined;
  if (branch) return branch;
  if (choice && Object.prototype.hasOwnProperty.call(choice, "nextScene")) return choice.nextScene;
  return v1Progression[sceneId];
}

const HIGH_STAKES_CHOICE_IDS = new Set([
  "clinic-expand", "fever-households", "decree-clear", "letter-open-channel", "inside-channel",
  "ration-ward", "radio-facts", "night-prognosis", "priority-risk", "quarantine-protect",
  "pain-witness", "belief-stay", "messages-report", "return-names", "memory-wall", "epilogue-open",
]);

const RELATIONSHIP_BLUEPRINTS: Record<string, Partial<Record<NpcId, number>>> = {
  "clinic-expand": { castel: 4 },
  "clinic-wait": { castel: 5 },
  "clinic-language": { castel: -5 },
  "fever-households": { castel: 5 },
  "fever-lab": { castel: 7 },
  "pain-witness": { otton: 10, castel: 5 },
  "pain-private": { otton: 4, castel: 2 },
  "panel-witness": { otton: 6, castel: 3 },
  "panel-protocol": { otton: -3, castel: 4 },
  "panel-leave": { otton: -6, castel: -3 },
  "night-prognosis": { castel: 5 },
  "night-lottery": { castel: -4 },
  "belief-stay": { castel: 3 },
  "messages-report": { castel: 3 },
};

export function getChoiceActionCost(choice: ChoiceDefinition): number {
  if (choice.actionCost !== undefined) return choice.actionCost;
  if (choice.kind === "conversation") return 0;
  if (choice.kind === "investigation") return 1;
  return HIGH_STAKES_CHOICE_IDS.has(choice.id) ? 2 : 1;
}

export function getChoiceRelationshipDeltas(choice: ChoiceDefinition): Partial<Record<NpcId, number>> {
  return { ...RELATIONSHIP_BLUEPRINTS[choice.id], ...choice.relationshipDeltas };
}

function requirementMet(state: GameState, requirement: ChoiceRequirement) {
  if (requirement.type === "stat") {
    const value = state.stats[requirement.key];
    return (requirement.min === undefined || value >= requirement.min) && (requirement.max === undefined || value <= requirement.max);
  }
  if (requirement.type === "relationship") {
    const value = state.relationships[requirement.npcId] ?? 0;
    return (requirement.min === undefined || value >= requirement.min) && (requirement.max === undefined || value <= requirement.max);
  }
  if (requirement.type === "flag") return Boolean(state.flags[requirement.flag]) === (requirement.value ?? true);
  if (requirement.type === "clue") return state.discoveredClues.includes(requirement.clue) === (requirement.present ?? true);
  const npc = state.npcStates[requirement.npcId];
  return Boolean(npc) && (requirement.status ? npc.status === requirement.status : npc.available);
}

export function getChoiceAvailability(state: GameState, choice: ChoiceDefinition): { available: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const cost = getChoiceActionCost(choice);
  if (state.stats.actionPoints < cost) reasons.push("行动点不足，需要 " + cost + " 点，当前只有 " + state.stats.actionPoints + " 点");
  for (const requirement of choice.requires ?? []) if (!requirementMet(state, requirement)) reasons.push(requirement.label);
  const delayedGate = getDelayedChoiceGate(state, choice.id);
  if (delayedGate) reasons.push(delayedGate.label);
  return { available: reasons.length === 0, reasons };
}

export function getOptionalActionAvailability(state: GameState, choice: ChoiceDefinition): { available: boolean; reasons: string[] } {
  const availability = getChoiceAvailability(state, choice);
  const reasons = [...availability.reasons];
  const cost = getChoiceActionCost(choice);
  if (state.optionalActionUsed) {
    reasons.push("本子幕已经执行过一项可选介入");
  } else if (state.currentDayChoiceId) {
    reasons.push("今日主线决定已经记录，不能再追加行动");
  } else if (availability.available && state.stats.actionPoints - cost < MAIN_ACTION_POINT_RESERVE) {
    reasons.push("至少保留 1 点行动点给今日主线决定");
  }
  return { available: reasons.length === 0, reasons };
}

function applyDailyPressure(state: GameState) {
  const basePressure = state.chapterId === "part-5" ? 0 : 1;
  const deltas: Partial<Record<StatKey, number>> = { epidemic: basePressure };
  if (state.stats.resources < 30) {
    deltas.epidemic = (deltas.epidemic ?? 0) + 2;
    deltas.trust = -1;
  }
  if (state.stats.solidarity < 25) {
    deltas.epidemic = (deltas.epidemic ?? 0) + 1;
    deltas.trust = (deltas.trust ?? 0) - 1;
  }
  if (state.stats.trust < 35) deltas.solidarity = -1;
  return deltas;
}

function applyStats(stats: GameState["stats"], deltas: Partial<Record<StatKey, number>>) {
  const next = { ...stats };
  for (const key of boundedStats) next[key] = clamp(next[key] + (deltas[key] ?? 0));
  return next;
}

function createDelayedConsequence(state: GameState, choice: ChoiceDefinition, sceneId: SceneId): GameState["pendingConsequences"][number] | undefined {
  // There is no future turn in the epilogue; do not create a debt the player can never answer.
  if (state.day >= getDailyPlanCount()) return undefined;
  const definition = getDelayedConsequenceDefinition(choice);
  if (!definition) return undefined;
  return {
    ...definition,
    id: `${sceneId}-${state.day}-${choice.id}`,
    sourceScene: sceneId,
    sourceDay: state.day,
    sourceChoiceId: choice.id,
    sourceLabel: choice.label,
    triggerDay: state.day + Math.max(1, definition.delay),
    deltas: { ...definition.deltas },
    tendencyDeltas: { ...definition.tendencyDeltas },
    relationshipDeltas: { ...definition.relationshipDeltas },
    flags: [...(definition.flags ?? [])],
    npcEffects: { ...definition.npcEffects },
  };
}

function createImpact(state: GameState, choice: ChoiceDefinition, sceneId: SceneId, sceneTitle: string, kind: ChoiceDefinition["kind"]): GameState["impactLog"][number] {
  return {
    id: sceneId + "-" + (state.decisions.length + 1),
    scene: sceneId,
    sceneTitle,
    choiceId: choice.id,
    choiceLabel: choice.label,
    consequence: choice.consequence,
    deltas: { ...choice.deltas },
    tendencyDeltas: { ...choice.tendencyDeltas },
    relationshipDeltas: { ...getChoiceRelationshipDeltas(choice) },
    unlockedLocations: [...(choice.unlocks ?? [])],
    clue: choice.clue,
    notes: getChoiceImpactNotes(choice),
    kind: kind ?? "decision",
    actionCost: getChoiceActionCost(choice),
  };
}

function applyChoiceEffects(state: GameState, choice: ChoiceDefinition, sceneId: SceneId, sceneTitle: string, kind: ChoiceDefinition["kind"], isMainChoice: boolean): ChoiceResult {
  const cost = getChoiceActionCost(choice);
  const lastActionSnapshot = state.lastActionSnapshot ?? snapshotFromState(state);
  const nextStats = { ...state.stats, actionPoints: Math.max(0, state.stats.actionPoints - cost) };
  const nextTendencies = { ...state.tendencies };
  const nextRelationships = { ...state.relationships };
  const nextFlags = { ...state.flags };
  const nextNpcStates = cloneNpcStates(state.npcStates);

  for (const key of boundedStats) nextStats[key] = clamp(nextStats[key] + (choice.deltas[key] ?? 0));
  for (const key of tendencyKeys) nextTendencies[key] = clamp(nextTendencies[key] + (choice.tendencyDeltas?.[key] ?? 0), -100, 100);
  const relationshipDeltas = getChoiceRelationshipDeltas(choice);
  for (const [name, delta] of Object.entries(relationshipDeltas)) {
    const npcId = name as NpcId;
    nextRelationships[npcId] = clamp((nextRelationships[npcId] ?? 0) + (delta ?? 0), -100, 100);
  }
  for (const flag of choice.flags ?? []) nextFlags[flag] = true;
  for (const [id, effect] of Object.entries(choice.npcEffects ?? {})) {
    const npcId = id as NpcId;
    const current = nextNpcStates[npcId];
    if (!current) continue;
    const status = effect?.status ?? current.status;
    nextNpcStates[npcId] = { ...current, ...effect, status, alive: status !== "dead", available: !["dead", "left", "isolated", "withdrawn"].includes(status) };
    if (effect?.relationshipDelta) nextRelationships[npcId] = clamp((nextRelationships[npcId] ?? 0) + effect.relationshipDelta, -100, 100);
  }

  const newClue = choice.clue && !state.discoveredClues.includes(choice.clue) ? choice.clue : undefined;
  const nextLocations = Array.from(new Set([...state.unlockedLocations, ...(choice.unlocks ?? [])]));
  const sourceScene = storyScenes[state.scene];
  const decision = {
    scene: sceneId,
    sceneTitle,
    choiceId: choice.id,
    label: choice.decision,
    timestamp: "第" + state.day + "日 · " + (sourceScene?.title ?? sceneTitle),
    kind: kind ?? "decision",
    actionCost: cost,
  };
  const impact = createImpact(state, choice, sceneId, sceneTitle, kind);
  const delayedConsequence = createDelayedConsequence(state, choice, sceneId);
  const nextState: GameState = {
    ...state,
    phase: "playing",
    currentDayChoiceId: isMainChoice ? choice.id : state.currentDayChoiceId,
    choices: isMainChoice ? { ...state.choices, [state.scene]: choice.id } : state.choices,
    unlockedLocations: nextLocations,
    discoveredClues: newClue ? [...state.discoveredClues, newClue] : state.discoveredClues,
    decisions: [...state.decisions, decision],
    flags: nextFlags,
    relationships: nextRelationships,
    npcStates: nextNpcStates,
    tendencies: nextTendencies,
    stats: nextStats,
    impactLog: [...state.impactLog, impact],
    pendingConsequences: delayedConsequence ? [...state.pendingConsequences, delayedConsequence] : state.pendingConsequences,
    recentDelayedConsequences: state.recentDelayedConsequences,
    lastActionSnapshot,
  };
  return {
    state: nextState,
    deltas: choice.deltas,
    newClue,
    unlockedLocation: choice.unlocks?.find((location) => !state.unlockedLocations.includes(location)),
    impact,
  };
}

function queueInterlude(state: GameState) {
  if (state.activeInterlude || state.lastSettlement || state.phase !== "playing") return state;
  const interlude = getInterludeForDay(state.day, state.completedInterludes ?? []);
  return interlude ? { ...state, activeInterlude: interlude.id } : state;
}

export function resolveInterlude(state: GameState, choiceId: string): GameState {
  const interlude = state.activeInterlude ? interludeById[state.activeInterlude] : undefined;
  if (!interlude || (state.completedInterludes ?? []).includes(interlude.id)) return state;
  const selected = interlude.choices.find((choice) => choice.id === choiceId);
  if (!selected) return state;

  const nextStats = { ...state.stats };
  for (const [key, delta] of Object.entries(selected.deltas ?? {})) {
    const statKey = key as InterludeStatKey;
    nextStats[statKey] = clamp(nextStats[statKey] + (delta ?? 0));
  }
  const nextRelationships = { ...state.relationships };
  for (const [npcId, delta] of Object.entries(selected.relationshipDeltas ?? {})) {
    nextRelationships[npcId as NpcId] = clamp((nextRelationships[npcId as NpcId] ?? 0) + (delta ?? 0), -100, 100);
  }
  const nextNpcRelations = cloneNpcRelations({ ...initialNpcRelations, ...(state.npcRelations ?? {}) });
  for (const [key, delta] of Object.entries(selected.npcRelationDeltas)) {
    const current = nextNpcRelations[key] ?? { trust: 40, tension: 20 };
    nextNpcRelations[key] = {
      trust: clamp(current.trust + (delta?.trust ?? 0)),
      tension: clamp(current.tension + (delta?.tension ?? 0)),
      lastChangedDay: state.day,
    };
  }
  const nextFlags = { ...state.flags, ...Object.fromEntries((selected.flags ?? []).map((flag) => [flag, true])) };
  const nextNpcStates = cloneNpcStates(state.npcStates);
  const delayedInterludeChoice: ChoiceDefinition = {
    id: selected.id,
    label: selected.label,
    description: selected.description,
    deltas: selected.deltas ?? {},
    relationshipDeltas: selected.relationshipDeltas,
    flags: selected.flags,
    decision: selected.label,
    consequence: selected.consequence,
    kind: "conversation",
  };
  const delayedConsequence = createDelayedConsequence(state, delayedInterludeChoice, state.scene);
  for (const [npcId, effect] of Object.entries(interlude.fixedNpcEffects ?? {})) {
    const current = nextNpcStates[npcId as NpcId];
    if (!current || !effect) continue;
    const status = effect.status ?? current.status;
    nextNpcStates[npcId as NpcId] = {
      ...current,
      ...effect,
      status,
      alive: status !== "dead",
      available: !["dead", "left", "isolated", "withdrawn"].includes(status),
    };
  }
  if (selected.id === "rambert-leave") {
    nextNpcStates.rambert = {
      ...nextNpcStates.rambert,
      status: "left",
      alive: true,
      available: false,
      note: "\u6717\u8d1d\u5c14\u6309\u81ea\u5df1\u7684\u7533\u8bf7\u79bb\u5f00\u4e86\u5965\u5170\u3002",
    };
  }
  const historyEntry = {
    id: `${interlude.id}:${state.day}`,
    interludeId: interlude.id,
    day: state.day,
    chapterId: state.chapterId,
    title: interlude.title,
    choiceId: selected.id,
    choiceLabel: selected.label,
    consequence: selected.consequence,
    memory: selected.memory,
  };
  return {
    ...state,
    activeInterlude: undefined,
    completedInterludes: [...(state.completedInterludes ?? []), interlude.id],
    interludeHistory: [...(state.interludeHistory ?? []), historyEntry],
    stats: nextStats,
    relationships: nextRelationships,
    npcRelations: nextNpcRelations,
    flags: nextFlags,
    npcStates: nextNpcStates,
    pendingConsequences: delayedConsequence ? [...state.pendingConsequences, delayedConsequence] : state.pendingConsequences,
    recentDelayedConsequences: state.recentDelayedConsequences,
  };
}

export function applyChoice(state: GameState, choice: ChoiceDefinition): ChoiceResult {
  const result = applyChoiceEffects(state, choice, state.scene, storyScenes[state.scene]?.title ?? "????", choice.kind ?? "decision", true);
  return { ...result, state: queueInterlude(result.state) };
}

export function applyInvestigationChoice(state: GameState, event: InvestigationEvent, choice: ChoiceDefinition): ChoiceResult {
  const investigation = { ...choice, kind: choice.kind ?? "investigation" };
  const result = applyChoiceEffects(state, investigation, event.id, event.title, investigation.kind, false);
  return {
    ...result,
    state: {
      ...result.state,
      completedInvestigations: Array.from(new Set([...state.completedInvestigations, event.id])),
      investigatedLocations: Array.from(new Set([...state.investigatedLocations, event.location])),
      optionalActionUsed: { kind: "investigation", actionId: choice.id },
    },
  };
}

export function applyDailyAction(state: GameState, choice: ChoiceDefinition): ChoiceResult {
  const result = applyChoiceEffects(state, choice, state.scene, choice.label, choice.kind ?? "decision", false);
  return {
    ...result,
    state: {
      ...result.state,
      dailyActionsUsed: [...state.dailyActionsUsed, choice.id],
      optionalActionUsed: { kind: "scene", actionId: choice.id },
    },
  };
}

export function applyMicroSceneAction(state: GameState, actionId: string): ChoiceResult | null {
  const active = state.activeMicroScene;
  const action = getMicroSceneAction(actionId);
  if (!active || !action || !active.actionIds.includes(actionId)) return null;
  if (!getOptionalActionAvailability(state, action).available) return null;
  const result = applyChoiceEffects(state, action, "micro-" + active.id, active.title, action.kind ?? "decision", false);
  const historyEntry: MicroSceneHistoryEntry = {
    id: active.id,
    blueprintId: active.blueprintId,
    day: active.day,
    week: active.week,
    title: active.title,
    actionId,
    outcome: "resolved",
    consequence: action.consequence,
  };
  return {
    ...result,
    state: {
      ...result.state,
      activeMicroScene: undefined,
      optionalActionUsed: { kind: "micro-scene", actionId },
      microSceneHistory: [...state.microSceneHistory, historyEntry],
    },
  };
}

export function dismissMicroScene(state: GameState): GameState {
  const active = state.activeMicroScene;
  if (!active) return state;
  const historyEntry: MicroSceneHistoryEntry = {
    id: active.id,
    blueprintId: active.blueprintId,
    day: active.day,
    week: active.week,
    title: active.title,
    outcome: "ignored",
    consequence: "玩家暂时没有介入这个事件。",
  };
  return { ...state, activeMicroScene: undefined, microSceneHistory: [...state.microSceneHistory, historyEntry] };
}

type ChapterGate = {
  objective: string;
  coreDecisionLabel: string;
  coreChoiceIds: string[];
  objectiveMet: (state: GameState) => boolean;
  criteria: Array<{ label: string; pass: (state: GameState) => boolean }>;
  hardFailure?: (state: GameState) => string | undefined;
};

const chapterGates: Record<string, ChapterGate> = {
  "part-1": {
    objective: "让疫情进入可追踪的公共记录",
    coreDecisionLabel: "完成第一幕的公开判断",
    coreChoiceIds: ["hall-publish", "hall-prepare", "hall-order"],
    objectiveMet: (state) => state.discoveredClues.length > 0 || state.stats.honesty >= 55,
    criteria: [
      { label: "疫情压力低于 70", pass: (state) => state.stats.epidemic < 70 },
      { label: "公众信任不低于 25", pass: (state) => state.stats.trust >= 25 },
      { label: "资源不低于 15", pass: (state) => state.stats.resources >= 15 },
      { label: "团结不低于 20", pass: (state) => state.stats.solidarity >= 20 },
    ],
    hardFailure: (state) => state.stats.epidemic >= 95 ? "疫情压力已超过本幕可承受的上限" : undefined,
  },
  "part-2": {
    objective: "在封城期间保住一条可实际运作的公共卫生链",
    coreDecisionLabel: "决定城市如何对外说话",
    coreChoiceIds: ["radio-facts", "radio-calm"],
    objectiveMet: (state) => state.stats.solidarity >= 45 || state.completedInvestigations.length >= 2 || state.stats.trust >= 60,
    criteria: [
      { label: "疫情压力低于 80", pass: (state) => state.stats.epidemic < 80 },
      { label: "信任不低于 25", pass: (state) => state.stats.trust >= 25 },
      { label: "资源不低于 10", pass: (state) => state.stats.resources >= 10 },
      { label: "团结不低于 15", pass: (state) => state.stats.solidarity >= 15 },
    ],
    hardFailure: (state) => state.stats.resources <= 0 ? "公共物资已经耗尽，后续行动无法运转" : undefined,
  },
  "part-3": {
    objective: "让志愿队与病房完成交班",
    coreDecisionLabel: "决定志愿者是否必须承担风险",
    coreChoiceIds: ["quarantine-protect", "quarantine-stay"],
    objectiveMet: (state) => state.stats.solidarity >= 45 || (state.relationships.tarrou ?? 0) >= 15 || state.completedInvestigations.length >= 4,
    criteria: [
      { label: "疫情压力低于 88", pass: (state) => state.stats.epidemic < 88 },
      { label: "信任不低于 20", pass: (state) => state.stats.trust >= 20 },
      { label: "\u8d44\u6e90\u4e0d\u4f4e\u4e8e 0", pass: (state) => state.stats.resources >= 0 },
      { label: "团结不低于 20", pass: (state) => state.stats.solidarity >= 20 },
    ],
  },
  "part-4": {
    objective: "保留至少一条可核对的人名与事实记录",
    coreDecisionLabel: "决定如何记录孩子病房里的痛苦",
    coreChoiceIds: ["pain-witness", "pain-private"],
    objectiveMet: (state) => state.stats.honesty >= 60 || state.discoveredClues.length >= 3 || state.stats.trust >= 65,
    criteria: [
      { label: "疫情压力低于 92", pass: (state) => state.stats.epidemic < 92 },
      { label: "信任不低于 15", pass: (state) => state.stats.trust >= 15 },
      { label: "资源不低于 0", pass: (state) => state.stats.resources >= 0 },
      { label: "团结不低于 10", pass: (state) => state.stats.solidarity >= 10 },
    ],
  },
};

function buildChapterSettlement(state: GameState, chapterId: string): ChapterSettlement {
  const gate = chapterGates[chapterId];
  const recent = state.decisions.slice(-5).map((decision) => decision.label).filter(Boolean);
  const highlights = recent.length > 0 ? recent.slice(-3) : ["本幕没有留下可追溯的行动记录"];
  const pressures: string[] = [];
  if (state.stats.epidemic >= 65) pressures.push("疫情压力已进入危险区");
  if (state.stats.resources < 30) pressures.push("医疗资源不足，后续救援将需要先放弃其他工作");
  if (state.stats.trust < 35) pressures.push("公众信任偏低，传言正在接管城市解释权");
  if (state.stats.solidarity >= 60) pressures.push("互助网络已经形成，志愿者路线可能在下一幕开放");
  if (pressures.length === 0) pressures.push("城市暂时维持住了表面秩序，但没有任何压力真正消失");
  const carryovers: string[] = [];
  if (state.discoveredClues.length > 0) carryovers.push("已保留 " + state.discoveredClues.length + " 条线索，后续公开或核实行动会参考它们");
  if ((state.relationships.rieux ?? 0) >= 18) carryovers.push("里厄开始把你视为可以共同承担判断的人");
  if ((state.relationships.tarrou ?? 0) >= 18) carryovers.push("塔鲁愿意让你参与卫生队的内部安排");
  if (carryovers.length === 0) carryovers.push("没有稳定的私人关系可以替你承担下一幕的风险");

  const coreDecisionMet = gate ? state.decisions.some((decision) => gate.coreChoiceIds.includes(decision.choiceId)) : true;
  const criteria = gate ? [gate.coreDecisionLabel, ...gate.criteria.map((criterion) => criterion.label)] : [];
  const objectiveCriteriaMet = gate ? gate.objectiveMet(state) : true;
  const failedOperatingCriteria = gate?.criteria.filter((criterion) => !criterion.pass(state)).map((criterion) => criterion.label) ?? [];
  const failedCriteria = [...failedOperatingCriteria];
  if (gate && !objectiveCriteriaMet) failedCriteria.unshift("本幕目标未完成：" + gate.objective);
  if (gate && !coreDecisionMet) failedCriteria.unshift(gate.coreDecisionLabel);
  const objectiveMet = objectiveCriteriaMet && coreDecisionMet;
  const hardFailure = gate?.hardFailure?.(state);
  // 目标和关键决定是必过项；普通状态指标允许最多一项未达标，避免单条警告线直接吞掉整幕进度。
  const passed = Boolean(gate ? objectiveMet && failedOperatingCriteria.length <= 1 && !hardFailure : true);
  if (hardFailure) failedCriteria.unshift(hardFailure);
  return {
    id: chapterId + "-" + state.day,
    chapterId,
    title: chapterTitles[chapterId] ?? "阶段结算",
    day: state.day,
    highlights,
    pressures,
    carryovers,
    passed,
    objective: gate?.objective ?? "本幕已完成",
    objectiveMet,
    criteria,
    failedCriteria,
    stats: {
      epidemic: state.stats.epidemic,
      trust: state.stats.trust,
      resources: state.stats.resources,
      solidarity: state.stats.solidarity,
      honesty: state.stats.honesty,
    },
  };
}

function makePressureImpact(state: GameState, sceneTitle: string, day: number, deltas: Partial<Record<StatKey, number>>) {
  return {
    id: state.scene + "-pressure-" + day,
    scene: state.scene,
    sceneTitle,
    choiceId: "daily-pressure",
    choiceLabel: "城市自行推进",
    consequence: "没有被处理的压力继续积累。",
    deltas,
    relationshipDeltas: {},
    unlockedLocations: [],
    notes: ["子幕压力结算"],
    kind: "decision" as const,
    actionCost: 0,
  };
}

export function normalizeStoryPosition(state: GameState): GameState {
  if (state.phase !== "playing") return state;
  const plan = getDailyPlan(state.day);
  if (plan.sceneIds.includes(state.scene)) return state;
  const planScene = storyScenes[plan.sceneId];
  if (!planScene) return state;
  return {
    ...state,
    scene: plan.sceneId,
    currentLocation: planScene.location,
    currentDayChoiceId: undefined,
    lastSettlement: undefined,
    activeMicroScene: undefined,
    activeInterlude: undefined,
  };
}

function resolveDelayedConsequences(state: GameState, day: number): GameState {
  const due = state.pendingConsequences.filter((entry) => entry.triggerDay <= day);
  const pending = state.pendingConsequences.filter((entry) => entry.triggerDay > day);
  if (due.length === 0) return { ...state, pendingConsequences: pending, recentDelayedConsequences: [] };

  const statDeltas: Partial<Record<StatKey, number>> = {};
  const tendencyDeltas: Partial<Record<HiddenTendencyKey, number>> = {};
  const relationshipDeltas: Partial<Record<NpcId, number>> = {};
  const flags = { ...state.flags };
  const npcStates = cloneNpcStates(state.npcStates);
  for (const entry of due) {
    for (const [key, value] of Object.entries(entry.deltas ?? {})) statDeltas[key as StatKey] = (statDeltas[key as StatKey] ?? 0) + (value ?? 0);
    for (const [key, value] of Object.entries(entry.tendencyDeltas ?? {})) tendencyDeltas[key as HiddenTendencyKey] = (tendencyDeltas[key as HiddenTendencyKey] ?? 0) + (value ?? 0);
    for (const [key, value] of Object.entries(entry.relationshipDeltas ?? {})) relationshipDeltas[key as NpcId] = (relationshipDeltas[key as NpcId] ?? 0) + (value ?? 0);
    for (const flag of entry.flags ?? []) flags[flag] = true;
    for (const [id, effect] of Object.entries(entry.npcEffects ?? {})) {
      const npcId = id as NpcId;
      const current = npcStates[npcId];
      if (!current || !effect) continue;
      const status = effect.status ?? current.status;
      npcStates[npcId] = { ...current, ...effect, status, alive: status !== "dead", available: !["dead", "left", "isolated", "withdrawn"].includes(status) };
      if (effect.relationshipDelta) relationshipDeltas[npcId] = (relationshipDeltas[npcId] ?? 0) + effect.relationshipDelta;
    }
  }
  const nextTendencies = { ...state.tendencies };
  for (const key of tendencyKeys) nextTendencies[key] = clamp(nextTendencies[key] + (tendencyDeltas[key] ?? 0), -100, 100);
  const nextRelationships = { ...state.relationships };
  for (const [npcId, delta] of Object.entries(relationshipDeltas)) nextRelationships[npcId as NpcId] = clamp((nextRelationships[npcId as NpcId] ?? 0) + (delta ?? 0), -100, 100);
  const delayedImpacts = due.map((entry, index) => ({
    id: `delayed-${entry.id}-${index}`,
    scene: entry.sourceScene,
    sceneTitle: entry.title,
    choiceId: entry.sourceChoiceId,
    choiceLabel: entry.sourceLabel,
    consequence: entry.body,
    deltas: { ...entry.deltas },
    tendencyDeltas: { ...entry.tendencyDeltas },
    relationshipDeltas: { ...entry.relationshipDeltas },
    unlockedLocations: [],
    notes: ["delayed-consequence"],
    kind: "decision" as const,
    actionCost: 0,
  }));
  return {
    ...state,
    stats: applyStats(state.stats, statDeltas),
    tendencies: nextTendencies,
    relationships: nextRelationships,
    flags,
    npcStates,
    pendingConsequences: pending,
    recentDelayedConsequences: due.slice(-3),
    impactLog: [...state.impactLog, ...delayedImpacts],
  };
}

export function endDay(state: GameState): GameState {
  if (state.phase !== "playing" || state.activeMicroScene || state.activeInterlude) return state;
  const normalizedState = normalizeStoryPosition(state);
  if (normalizedState !== state) return normalizedState;
  const currentPlan = getDailyPlan(state.day);
  const currentScene = storyScenes[state.scene];
  const selectedChoice = state.currentDayChoiceId ? currentScene?.choices.find((choice) => choice.id === state.currentDayChoiceId) : undefined;
  if (currentPlan.requiresChoice && !selectedChoice) return state;

  const nextSceneId = selectedChoice ? getNextSceneId(state.scene, selectedChoice) : undefined;
  const isSameDayBranch = Boolean(
    nextSceneId && nextSceneId !== currentPlan.sceneId && currentPlan.sceneIds.includes(nextSceneId),
  );
  if (isSameDayBranch && nextSceneId && storyScenes[nextSceneId]) {
    const nextScene = storyScenes[nextSceneId];
    return {
      ...state,
      scene: nextSceneId,
      currentDayChoiceId: undefined,
      currentLocation: nextScene.location,
      unlockedLocations: Array.from(new Set([...state.unlockedLocations, nextScene.location])),
      lastSettlement: undefined,
      gameOverReason: undefined,
    };
  }

  const previousSnapshot = state.lastActionSnapshot ?? snapshotFromState(state);
  if (state.day >= getDailyPlanCount()) {
    // Mature any remaining consequences in the epilogue so the final screen never hides an unresolved debt.
    const finalized = resolveDelayedConsequences(state, state.day + 1);
    return {
      ...finalized,
      day: state.day,
      phase: "ended",
      currentDayChoiceId: undefined,
      lastActionSnapshot: previousSnapshot,
      lastSettlement: undefined,
    };
  }

  const nextDay = state.day + 1;
  const nextPlan = getDailyPlan(nextDay);
  const nextScene = storyScenes[nextPlan.sceneId] ?? storyScenes[state.scene];
  const pressureDeltas = applyDailyPressure(state);
  const pressuredStats = applyStats(state.stats, pressureDeltas);
  const pressureImpact = makePressureImpact(state, currentScene?.title ?? currentPlan.title, nextDay, pressureDeltas);
  const nextState: GameState = resolveDelayedConsequences({
    ...state,
    day: nextDay,
    chapterId: nextPlan.partId,
    scene: nextPlan.sceneId,
    currentDayChoiceId: undefined,
    currentLocation: nextScene.location,
    phase: "playing",
    unlockedLocations: Array.from(new Set([...state.unlockedLocations, nextScene.location])),
    stats: { ...pressuredStats, actionPoints: DAILY_ACTION_POINT_LIMIT },
    dailyActionsUsed: [],
    optionalActionUsed: null,
    impactLog: [...state.impactLog, pressureImpact],
    lastActionSnapshot: undefined,
    lastSettlement: undefined,
    gameOverReason: undefined,
    activeMicroScene: undefined,
    activeInterlude: undefined,
  }, nextDay);

  if (nextPlan.partId !== state.chapterId) {
    const settlement = buildChapterSettlement(nextState, state.chapterId);
    nextState.chapterSettlements = [...state.chapterSettlements, settlement];
    nextState.lastSettlement = settlement;
    if (!settlement.passed) {
      nextState.phase = "game-over";
      nextState.gameOverReason = settlement.failedCriteria.join("；");
      nextState.lastActionSnapshot = previousSnapshot;
    } else if (!nextState.chapterSnapshots[nextPlan.partId]) {
      nextState.chapterSnapshots = { ...nextState.chapterSnapshots, [nextPlan.partId]: snapshotFromState(nextState) };
    }
  }

  if (nextState.phase === "playing") return spawnMicroScene(nextState);
  return nextState;
}

export function advanceToNextScene(state: GameState): GameState {
  return endDay(state);
}

export function dismissSettlement(state: GameState): GameState {
  const nextState = { ...state, lastSettlement: undefined };
  return nextState.phase === "playing" ? spawnMicroScene(nextState) : nextState;
}

export function rewindToPreviousDay(state: GameState): GameState {
  const snapshot = state.lastActionSnapshot;
  if (!snapshot) return state;
  return {
    ...state,
    ...snapshot,
    phase: "playing",
    chatQuestionsUsed: 0,
    chatQuestionsByNpc: {},
    chatMessages: [],
    lastSettlement: undefined,
    gameOverReason: undefined,
    lastActionSnapshot: undefined,
    activeMicroScene: undefined,
    activeInterlude: undefined,
    chapterSnapshots: state.chapterSnapshots,
  };
}

export function rewindToChapter(state: GameState, chapterId: string): GameState {
  const snapshot = state.chapterSnapshots[chapterId];
  if (!snapshot) return state;
  return {
    ...state,
    ...snapshot,
    phase: "playing",
    chatQuestionsUsed: 0,
    chatQuestionsByNpc: {},
    chatMessages: [],
    lastSettlement: undefined,
    gameOverReason: undefined,
    lastActionSnapshot: undefined,
    activeMicroScene: undefined,
    activeInterlude: undefined,
    chapterSnapshots: state.chapterSnapshots,
  };
}

export function sceneForLocation(location: LocationId): SceneId {
  return Object.values(storyScenes).find((scene) => scene.location === location)?.id ?? "p1-rats";
}
export function getLocationStatus(location: LocationId, state: Pick<GameState, "currentLocation" | "unlockedLocations" | "investigatedLocations">) {
  if (location === state.currentLocation) return "当前所在位置";
  if (state.investigatedLocations.includes(location)) return "已调查";
  if (state.unlockedLocations.includes(location)) return "可以调查";
  return "未解锁";
}
export function getRelationLabel(value: number, npcId?: NpcId) {
  if (npcId) return getNpcRelationshipLabel(npcId, value);
  if (value >= 20) return "并肩行动";
  if (value >= 5) return "逐渐信任";
  if (value <= -10) return "保持距离";
  if (value < 0) return "谨慎相处";
  return "初次接触";
}
export function getPlayerWorkStyle(state: Pick<GameState, "tendencies">) {
  const styles: Array<[HiddenTendencyKey, string]> = [
    ["truth", "事实优先"],
    ["order", "秩序优先"],
    ["care", "照护优先"],
    ["freedom", "保留私人出口"],
  ];
  const [key, label] = styles.reduce((best, current) => state.tendencies[current[0]] > state.tendencies[best[0]] ? current : best, styles[0]);
  return state.tendencies[key] < 8 ? "尚未定型" : label;
}
export type EndingKey = "early" | "silent" | "late" | "solidarity" | "departure" | "memory" | "unresolved";
function getPairTrust(state: GameState, left: NpcId, right: NpcId) {
  return state.npcRelations?.[npcRelationKey(left, right)]?.trust ?? 0;
}
function getPairTension(state: GameState, left: NpcId, right: NpcId) {
  return state.npcRelations?.[npcRelationKey(left, right)]?.tension ?? 0;
}
const npcFinalFateMeta: Record<NpcFinalFateKind, { title: string; summary: string }> = {
  continue: { title: "\u7ee7\u7eed\u884c\u52a8", summary: "\u4ecd\u7136\u613f\u610f\u628a\u4f60\u4eec\u7684\u5171\u540c\u5de5\u4f5c\u5e26\u8fdb\u4e0b\u4e00\u6b21\u4ea4\u73ed\u3002" },
  distant: { title: "\u4fdd\u6301\u8ddd\u79bb", summary: "\u4ed6\u6ca1\u6709\u79bb\u5f00\u57ce\u5e02\uff0c\u4f46\u4e0d\u518d\u628a\u91cd\u8981\u5224\u65ad\u4ea4\u7ed9\u4f60\u3002" },
  withdrawn: { title: "\u9000\u51fa\u516c\u5171\u4e8b\u52a1", summary: "\u4ed6\u4ecd\u7136\u7559\u5728\u57ce\u5e02\uff0c\u5374\u4e0d\u518d\u53c2\u4e0e\u516c\u5171\u51b3\u5b9a\u3002" },
  ill_recorded: { title: "\u75c5\u4e2d\u4f46\u7559\u4e0b\u8bb0\u5f55", summary: "\u4ed6\u6ca1\u6709\u5b8c\u5168\u56de\u5230\u524d\u7ebf\uff0c\u4f46\u5c06\u81ea\u5df1\u770b\u89c1\u7684\u4eba\u548c\u4e8b\u7559\u4e86\u4e0b\u6765\u3002" },
  dead: { title: "\u6b7b\u4ea1", summary: "\u4ed6\u7684\u884c\u52a8\u505c\u5728\u4e86\u8fd9\u573a\u5371\u673a\u91cc\u3002" },
  investigated: { title: "\u63a5\u53d7\u8c03\u67e5", summary: "\u4ed6\u4e0d\u518d\u5c5e\u4e8e\u516c\u5171\u534f\u4f5c\u7f51\u7edc\uff0c\u5176\u8d23\u4efb\u88ab\u7559\u5728\u8ffd\u67e5\u4e2d\u3002" },
};

function isFinalTerminalStatus(status: NpcStatus) {
  return ["dead", "left", "isolated", "ill", "distant", "withdrawn"].includes(status);
}

function getFinalFateOutcome(status: NpcStatus): NpcFinalFateKind {
  if (status === "dead") return "dead";
  if (status === "isolated") return "investigated";
  if (status === "ill") return "ill_recorded";
  if (status === "left" || status === "withdrawn") return "withdrawn";
  if (status === "distant") return "distant";
  return "continue";
}

function setDerivedNpcState(finalStates: Record<NpcId, NpcState>, npcId: NpcId, status: NpcStatus, note: string) {
  const current = finalStates[npcId];
  if (!current || isFinalTerminalStatus(current.status)) return;
  finalStates[npcId] = {
    ...current,
    status,
    alive: status !== "dead",
    available: !["dead", "left", "isolated", "withdrawn"].includes(status),
    note,
  };
}

export function getFinalNpcStates(state: GameState): Record<NpcId, NpcState> {
  const finalStates = cloneNpcStates(state.npcStates);
  const r = state.relationships;
  const trust = state.stats.trust;
  const care = state.tendencies.care;
  const pair = (left: NpcId, right: NpcId) => getPairTrust(state, left, right);
  const rambertRelationship = r.rambert ?? 0;
  const cottardRelationship = r.cottard ?? 0;

  if (state.flags.rambert_left_by_choice || (!state.flags.rambert_stayed && rambertRelationship <= -8 && trust < 38)) {
    finalStates.rambert = {
      ...finalStates.rambert,
      status: "left",
      alive: true,
      available: false,
      note: state.flags.rambert_left_by_choice ? "\u6717\u8d1d\u5c14\u6309\u7533\u8bf7\u79bb\u57ce\u3002" : "\u6717\u8d1d\u5c14\u5931\u53bb\u5bf9\u9012\u9001\u4e0e\u8bb0\u5f55\u6e20\u9053\u7684\u4fe1\u4efb\uff0c\u9009\u62e9\u79bb\u5f00\u3002",
    };
  } else if (rambertRelationship < 15 || pair("rambert", "rieux") < 30) {
    setDerivedNpcState(finalStates, "rambert", "distant", "\u4e2a\u4eba\u51fa\u53e3\u4ecd\u7136\u5b58\u5728\uff0c\u4f46\u4ed6\u4e0d\u518d\u628a\u8fd9\u6761\u8def\u4ea4\u7ed9\u4f60\u3002");
  }

  if (finalStates.cottard.status === "active" && cottardRelationship <= -12 && state.stats.honesty >= 55) {
    finalStates.cottard = {
      ...finalStates.cottard,
      status: "isolated",
      alive: true,
      available: false,
      note: "\u8ffd\u67e5\u6301\u7eed\u63a8\u8fdb\uff0c\u79d1\u5854\u5c14\u9000\u51fa\u516c\u5171\u914d\u7ed9\u7f51\u7edc\u3002",
    };
  } else if (finalStates.cottard.status === "active" && cottardRelationship < 0) {
    setDerivedNpcState(finalStates, "cottard", "distant", "\u4ed6\u4ecd\u5728\u57ce\u91cc\uff0c\u4f46\u4e0d\u518d\u628a\u4f60\u5f53\u4f5c\u53ef\u4ee5\u4e92\u76f8\u5229\u7528\u7684\u4eba\u3002");
  }

  const rieuxRelationship = r.rieux ?? 0;
  if (finalStates.rieux.status === "active" && state.stats.epidemic >= 98 && state.stats.resources <= 0 && rieuxRelationship <= -10) {
    setDerivedNpcState(finalStates, "rieux", "dead", "\u533b\u7597\u7f51\u7edc\u6ca1\u80fd\u5728\u7f3a\u53e3\u51fa\u73b0\u524d\u4fdd\u4f4f\u4ed6\u3002");
  } else if (finalStates.rieux.status === "active" && (rieuxRelationship <= -12 || (trust < 25 && pair("rieux", "castel") < 30))) {
    setDerivedNpcState(finalStates, "rieux", "withdrawn", "\u4ed6\u4e0d\u518d\u613f\u610f\u4e0e\u4f60\u5171\u540c\u627f\u62c5\u533b\u7597\u5224\u65ad\u3002");
  } else if (finalStates.rieux.status === "active" && (rieuxRelationship < 20 || pair("rieux", "castel") < 30)) {
    setDerivedNpcState(finalStates, "rieux", "distant", "\u4ed6\u4ecd\u7136\u6551\u4eba\uff0c\u4f46\u5c06\u5173\u952e\u5224\u65ad\u9650\u5b9a\u5728\u81ea\u5df1\u7684\u533b\u7597\u73af\u8282\u3002");
  }

  const grandRelationship = r.grand ?? 0;
  if (finalStates.grand.status === "active" && (grandRelationship <= -12 || (state.stats.honesty < 35 && trust < 30))) {
    setDerivedNpcState(finalStates, "grand", "withdrawn", "\u4ed6\u4e0d\u518d\u628a\u4f60\u7684\u8bdd\u5f53\u4f5c\u53ef\u8ffd\u6eaf\u7684\u6863\u6848\u6750\u6599\u3002");
  } else if (finalStates.grand.status === "active" && (grandRelationship < 20 || pair("grand", "rieux") < 30)) {
    setDerivedNpcState(finalStates, "grand", "distant", "\u4ed6\u4ecd\u5728\u8bb0\u5f55\uff0c\u4f46\u4e0d\u518d\u628a\u4f60\u7eb3\u5165\u6838\u5fc3\u4ea4\u63a5\u3002");
  }

  const castelRelationship = r.castel ?? 0;
  if (finalStates.castel.status === "active" && state.stats.epidemic >= 96 && state.stats.resources <= 0 && castelRelationship <= 0) {
    setDerivedNpcState(finalStates, "castel", "dead", "\u8840\u6e05\u4e0e\u75c5\u623f\u6ca1\u6709\u7b49\u5230\u8db3\u591f\u7684\u4fdd\u62a4\u3002");
  } else if (finalStates.castel.status === "active" && (castelRelationship <= -12 || (state.stats.resources <= 0 && castelRelationship < 10))) {
    setDerivedNpcState(finalStates, "castel", "withdrawn", "\u4ed6\u9000\u56de\u53ea\u5bf9\u6837\u672c\u8d1f\u8d23\u7684\u533b\u7597\u5de5\u4f5c\u3002");
  } else if (finalStates.castel.status === "active" && (castelRelationship < 20 || pair("castel", "rieux") < 28)) {
    setDerivedNpcState(finalStates, "castel", "distant", "\u4ed6\u4ecd\u7136\u63d0\u4f9b\u8bc1\u636e\uff0c\u4f46\u4e0d\u518d\u4f7f\u7528\u4f60\u7684\u8bb0\u5f55\u4f5c\u4e3a\u9996\u8981\u4f9d\u636e\u3002");
  }

  const tarrouRelationship = r.tarrou ?? 0;
  if (finalStates.tarrou.status === "active" && state.stats.epidemic >= 92 && state.stats.solidarity < 25 && tarrouRelationship < 0) {
    setDerivedNpcState(finalStates, "tarrou", "dead", "\u5fd7\u613f\u7f51\u7edc\u6ca1\u80fd\u4fdd\u4f4f\u4ed6\u7684\u4f11\u606f\u4e0e\u9694\u79bb\u4f4d\u7f6e\u3002");
  } else if (finalStates.tarrou.status === "active" && (tarrouRelationship <= -12 || state.stats.solidarity < 20)) {
    setDerivedNpcState(finalStates, "tarrou", "withdrawn", "\u4ed6\u4e0d\u518d\u4e3a\u4e00\u4e2a\u4e0d\u613f\u610f\u627f\u62c5\u8fb9\u754c\u7684\u7f51\u7edc\u62c5\u4fdd\u3002");
  } else if (finalStates.tarrou.status === "active" && (tarrouRelationship < 15 || pair("tarrou", "rieux") < 30)) {
    setDerivedNpcState(finalStates, "tarrou", "distant", "\u4ed6\u4ecd\u5728\u5fd7\u613f\u961f\uff0c\u4f46\u4e0d\u518d\u8ba9\u4f60\u4ecb\u5165\u8f6e\u73ed\u8fb9\u754c\u3002");
  }

  const panelouxRelationship = r.paneloux ?? 0;
  if (finalStates.paneloux.status === "active" && panelouxRelationship <= -12 && care < 25) {
    setDerivedNpcState(finalStates, "paneloux", "withdrawn", "\u4ed6\u56de\u5230\u4e86\u62bd\u8c61\u7684\u8bb2\u8ff0\uff0c\u4e0d\u518d\u53c2\u4e0e\u5177\u4f53\u7167\u62a4\u3002");
  } else if (finalStates.paneloux.status === "active" && (panelouxRelationship < 15 || care < 40)) {
    setDerivedNpcState(finalStates, "paneloux", "distant", "\u4ed6\u613f\u610f\u542c\u89c1\u75db\u82e6\uff0c\u4f46\u4e0d\u518d\u628a\u4f60\u7684\u5224\u65ad\u5f53\u4f5c\u884c\u52a8\u8d77\u70b9\u3002");
  }

  const ottonRelationship = r.otton ?? 0;
  if (finalStates.otton.status === "active" && ottonRelationship <= -12 && state.stats.honesty >= 55) {
    setDerivedNpcState(finalStates, "otton", "isolated", "\u4ed6\u7684\u8d23\u4efb\u4e0e\u5bb6\u5c5e\u8bb0\u5f55\u88ab\u6b63\u5f0f\u62c9\u8fdb\u8c03\u67e5\u3002");
  } else if (finalStates.otton.status === "active" && ottonRelationship < 15) {
    setDerivedNpcState(finalStates, "otton", "distant", "\u4ed6\u53ea\u5141\u8bb8\u4f60\u63a5\u89e6\u5df2\u7ecf\u516c\u5f00\u7684\u6587\u4ef6\u3002");
  }

  return finalStates;
}

export function getFinalNpcFates(state: GameState): Record<NpcId, NpcFinalFate> {
  const finalStates = getFinalNpcStates(state);
  const pairNpc: Partial<Record<NpcId, NpcId>> = { rieux: "castel", castel: "rieux", grand: "rieux", tarrou: "rieux", rambert: "rieux", paneloux: "rieux", otton: "rieux", cottard: "grand" };
  return Object.fromEntries((Object.keys(finalStates) as NpcId[]).map((npcId) => {
    const npc = finalStates[npcId];
    const outcome = getFinalFateOutcome(npc.status);
    const relationship = state.relationships[npcId] ?? 0;
    const pairedNpc = pairNpc[npcId];
    const pairTrust = pairedNpc ? getPairTrust(state, npcId, pairedNpc) : undefined;
    const relationText = `\u4e0e\u4f60\u5173\u7cfb ${relationship}`;
    const networkText = pairTrust === undefined ? "" : `\uff0c\u5171\u540c\u7f51\u7edc\u4fe1\u4efb ${pairTrust}`;
    return [npcId, {
      npcId,
      outcome,
      status: npc.status,
      title: npcFinalFateMeta[outcome].title,
      summary: npcFinalFateMeta[outcome].summary,
      reason: `${npc.note ?? npcFinalFateMeta[outcome].summary}${relationText}${networkText}`,
      relationship,
      pairTrust,
    } satisfies NpcFinalFate];
  })) as Record<NpcId, NpcFinalFate>;
}

export function getEndingKey(state: GameState): EndingKey {
  const { epidemic, trust, resources, solidarity, honesty } = state.stats;
  const { truth, order, care, freedom } = state.tendencies;
  const r = state.relationships;
  const finalNpcStates = getFinalNpcStates(state);
  const medicalNetwork = finalNpcStates.rieux.alive && finalNpcStates.castel.alive && (r.rieux ?? 0) >= 10 && (r.castel ?? 0) >= 8;
  const recordNetwork = finalNpcStates.grand.alive && (r.grand ?? 0) >= 10;
  const rieuxCastelTrust = getPairTrust(state, "rieux", "castel");
  const rieuxGrandTrust = getPairTrust(state, "rieux", "grand");
  const rieuxTarrouTrust = getPairTrust(state, "rieux", "tarrou");
  const publicNetworkTension = Math.max(getPairTension(state, "rieux", "grand"), getPairTension(state, "rieux", "tarrou"));
  // Route-specific outcomes take precedence over the broad pressure fallback.
  if (epidemic >= 90 && resources <= 10 && !state.flags.paneloux_served_ward) return "late";
  if (epidemic >= 72 && (trust < 42 || !medicalNetwork || rieuxCastelTrust < 30)) return "late";
  if ((state.flags.surveillance_kept || state.flags.quarantine_family_line || state.flags.volunteer_refusal_right) && solidarity >= 55 && epidemic <= 60 && (r.tarrou ?? 0) >= 22 && (r.rieux ?? 0) >= 15 && rieuxTarrouTrust >= 35 && publicNetworkTension < 65) return "solidarity";
  if ((state.flags.missing_names_internal || state.flags.return_family_contact || state.flags.rambert_left_by_choice) && freedom >= 30 && trust >= 50 && (r.rambert ?? 0) >= 18 && finalNpcStates.rambert.status === "left") return "departure";
  if ((state.flags.public_memorial || state.flags.memory_wall_family_care || state.flags.memory_missing_names) && solidarity >= 55 && care >= 70 && ((r.grand ?? 0) >= 16 || (r.otton ?? 0) >= 12) && recordNetwork && rieuxGrandTrust >= 35) return "memory";
  if ((r.cottard ?? 0) >= 20 && honesty < 40) return "unresolved";
  if (finalNpcStates.paneloux.status === "ill" && care < 25 && honesty < 55) return "unresolved";
  if (truth >= 42 && trust >= 62 && epidemic <= 45 && honesty >= 64 && (r.rieux ?? 0) >= 18 && (r.castel ?? 0) >= 10 && medicalNetwork && rieuxCastelTrust >= 40) return "early";
  if (order >= 80 && resources >= 48 && trust >= 60 && honesty >= 70 && (r.grand ?? 0) >= 10 && recordNetwork && rieuxGrandTrust >= 35) return "silent";
  return "unresolved";
}
export function getEndingExplanation(state: GameState): EndingExplanation {
  const endingKey = getEndingKey(state);
  const finalStates = getFinalNpcStates(state);
  const finalFates = getFinalNpcFates(state);
  const r = state.relationships;
  const pairTrust = (left: NpcId, right: NpcId) => getPairTrust(state, left, right);
  const coreNpcIds: Record<EndingKey, NpcId[]> = {
    early: ["rieux", "castel"],
    silent: ["grand", "rieux"],
    late: ["rieux", "castel"],
    solidarity: ["tarrou", "rieux"],
    departure: ["rambert", "rieux"],
    memory: ["grand", "otton"],
    unresolved: ["paneloux", "cottard"],
  };
  const corePairs: Partial<Record<NpcId, NpcId>> = { rieux: "castel", castel: "rieux", grand: "rieux", tarrou: "rieux", rambert: "rieux", otton: "rieux", paneloux: "rieux", cottard: "grand" };
  const coreRelations = coreNpcIds[endingKey].map((npcId) => {
    const value = r[npcId] ?? 0;
    const pairedNpc = corePairs[npcId];
    const sharedTrust = pairedNpc ? pairTrust(npcId, pairedNpc) : undefined;
    return {
      npcId,
      value,
      label: getNpcRelationshipLabel(npcId, value),
      detail: sharedTrust === undefined ? `\u4e0e\u4f60\u5173\u7cfb ${value}` : `\u4e0e\u4f60\u5173\u7cfb ${value}\uff0c\u5171\u540c\u4fe1\u4efb ${sharedTrust}`,
      pairTrust: sharedTrust,
    };
  });
  const trustedNpcs = (Object.keys(finalStates) as NpcId[]).filter((npcId) => {
    const status = finalStates[npcId].status;
    return (r[npcId] ?? 0) >= 20 && !["dead", "left", "isolated", "withdrawn"].includes(status);
  });
  const brokenNetworks: string[] = [];
  const addBrokenNetwork = (label: string, broken: boolean) => { if (broken) brokenNetworks.push(label); };
  addBrokenNetwork("\u91cc\u5384\u2014\u5361\u65af\u6cf0\u5c14\u533b\u7597\u7f51\u7edc", !finalStates.rieux.alive || !finalStates.castel.alive || (r.rieux ?? 0) < 10 || (r.castel ?? 0) < 8 || pairTrust("rieux", "castel") < 30);
  addBrokenNetwork("\u683c\u6717\u8bb0\u5f55\u7f51\u7edc", !finalStates.grand.alive || (r.grand ?? 0) < 10 || pairTrust("rieux", "grand") < 35);
  addBrokenNetwork("\u5854\u9c81\u5fd7\u613f\u961f\u7f51\u7edc", finalStates.tarrou.status !== "active" || (r.tarrou ?? 0) < 15 || pairTrust("rieux", "tarrou") < 35 || state.stats.solidarity < 55);
  addBrokenNetwork("\u6717\u8d1d\u5c14\u79c1\u4eba\u9012\u9001\u7f51\u7edc", ["left", "distant", "withdrawn"].includes(finalStates.rambert.status));
  addBrokenNetwork("\u5965\u901a\u5bb6\u5c5e\u8bb0\u5f55\u7f51\u7edc", ["isolated", "distant", "withdrawn"].includes(finalStates.otton.status) || (r.otton ?? 0) < 12);
  addBrokenNetwork("\u533b\u7597\u8d44\u6e90\u50a8\u5907", state.stats.resources <= 10);
  if (brokenNetworks.length === 0) brokenNetworks.push("\u5f53\u524d\u6ca1\u6709\u660e\u663e\u65ad\u88c2\u7684\u534f\u4f5c\u7f51\u7edc");

  const decisiveChoiceIds: Record<EndingKey, string[]> = {
    early: ["opening-report", "clinic-expand", "decree-clear", "radio-facts"],
    silent: ["clinic-wait", "fever-lab", "backchannel-secret", "ration-ward", "memory-archive"],
    late: ["clinic-expand", "fever-households", "night-prognosis", "priority-risk", "quarantine-protect", "boundary-enforce"],
    solidarity: ["quarantine-protect", "day-volunteer-roster", "day-quarantine-family", "volunteer-record"],
    departure: ["letter-open-channel", "inside-channel", "return-names", "day-return-family", "reopening-rambert"],
    memory: ["belief-stay", "day-memory-wall", "day-memory-kin", "day-return-names", "day-return-family", "epilogue-open"],
    unresolved: ["decree-soft", "clinic-language", "belief-speech", "messages-ignore"],
  };
  const choiceReasons: Record<EndingKey, string> = {
    early: "\u4e8b\u5b9e\u548c\u533b\u7597\u534f\u4f5c\u5728\u65e9\u671f\u5f62\u6210\u4e86\u95ed\u73af\u3002",
    silent: "\u4f60\u4f18\u5148\u4fdd\u4f4f\u79e9\u5e8f\u4e0e\u8d44\u6e90\uff0c\u628a\u516c\u5f00\u89e3\u91ca\u538b\u7f29\u8fdb\u5185\u90e8\u6863\u6848\u3002",
    late: "\u8fde\u7eed\u7684\u9ad8\u4ee3\u4ef7\u533b\u7597\u51b3\u7b56\u4fdd\u4f4f\u4e86\u4e00\u90e8\u5206\u4e8b\u5b9e\uff0c\u4f46\u8d44\u6e90\u4e0e\u75ab\u60c5\u538b\u529b\u5148\u4e8e\u6062\u590d\u5230\u5b89\u5168\u6c34\u4f4d\u3002",
    solidarity: "\u4f60\u628a\u4f11\u606f\u3001\u9694\u79bb\u548c\u4ea4\u73ed\u5199\u8fdb\u4e86\u5fd7\u613f\u7f51\u7edc\u3002",
    departure: "\u4f60\u4e3a\u4e2a\u4eba\u79bb\u5f00\u4fdd\u7559\u4e86\u53ef\u8ffd\u6eaf\u7684\u516c\u5171\u51fa\u53e3\u3002",
    memory: "\u4f60\u628a\u59d3\u540d\u3001\u7167\u62a4\u548c\u516c\u5171\u8bb0\u5f55\u7559\u5230\u4e86\u6062\u590d\u4e4b\u540e\u3002",
    unresolved: "\u4f60\u4fdd\u7559\u4e86\u4e00\u90e8\u5206\u8bb0\u5f55\uff0c\u4f46\u6ca1\u6709\u5f62\u6210\u7a33\u5b9a\u7684\u5171\u540c\u627f\u62c5\u3002",
  };
  const selectedIds = decisiveChoiceIds[endingKey];
  const selectedDecisions = state.decisions.filter((decision) => selectedIds.includes(decision.choiceId)).slice(-3);
  const fallbackDecisions = selectedDecisions.length > 0 ? selectedDecisions : state.decisions.slice(-3);
  const decisiveChoices = fallbackDecisions.map((decision) => ({ choiceId: decision.choiceId, label: decision.label, reason: choiceReasons[endingKey] }));
  return { coreRelations, trustedNpcs, brokenNetworks, decisiveChoices };
}

export function getEnding(state: GameState): EndingDefinition {
  return storyEndings[getEndingKey(state)];
}
export function getEndingEvidence(state: GameState): string[] {
  const endingKey = getEndingKey(state);
  const r = state.relationships;
  const evidence: string[] = [];
  if (endingKey === "early") {
    evidence.push("\u4e8b\u5b9e\u503e\u5411\u8f83\u9ad8\uff0c\u8bb0\u5f55\u8bda\u5b9e\u5ea6\u652f\u6491\u4e86\u63d0\u524d\u884c\u52a8");
    evidence.push(`\u91cc\u5384\u5173\u7cfb ${r.rieux ?? 0}\uff0c\u5361\u65af\u6cf0\u5c14\u5173\u7cfb ${r.castel ?? 0}\uff0c\u533b\u7597\u534f\u4f5c\u7f51\u7edc\u4ecd\u7136\u6210\u7acb`);
    evidence.push(`\u91cc\u5384\u4e0e\u5361\u65af\u6cf0\u5c14\u7684\u5171\u540c\u4fe1\u4efb\u4e3a ${getPairTrust(state, "rieux", "castel")}`);
  } else if (endingKey === "silent") {
    evidence.push("\u79e9\u5e8f\u4e0e\u8d44\u6e90\u88ab\u4f18\u5148\u4fdd\u4f4f\uff0c\u516c\u5f00\u89e3\u91ca\u88ab\u538b\u7f29\u5230\u5185\u90e8\u6863\u6848");
    evidence.push(`\u683c\u6717\u5173\u7cfb ${r.grand ?? 0}\uff0c\u8bb0\u5f55\u534f\u4f5c\u4ecd\u7136\u6210\u7acb`);
    evidence.push(`\u91cc\u5384\u4e0e\u683c\u6717\u7684\u5171\u540c\u4fe1\u4efb\u4e3a ${getPairTrust(state, "rieux", "grand")}`);
  } else if (endingKey === "late") {
    evidence.push(`\u75ab\u60c5\u538b\u529b ${state.stats.epidemic}\uff0c\u57ce\u5e02\u5931\u53bb\u4e86\u8db3\u591f\u7684\u51c6\u5907\u65f6\u95f4`);
    if (state.stats.resources <= 10) evidence.push(`\u533b\u7597\u8d44\u6e90\u4ec5\u5269 ${state.stats.resources}\uff0c\u57ce\u5e02\u5728\u5b8c\u6210\u8bb0\u5f55\u4e4b\u524d\u5df2\u7ecf\u8017\u5c3d\u50a8\u5907`);
    else evidence.push("\u516c\u4f17\u4fe1\u4efb\u3001\u533b\u7597\u534f\u4f5c\u6216\u5173\u952e\u4e8b\u5b9e\u7f51\u7edc\u81f3\u5c11\u6709\u4e00\u9879\u5df2\u7ecf\u65ad\u88c2");
  } else if (endingKey === "solidarity") {
    evidence.push(`\u56e2\u7ed3 ${state.stats.solidarity}\uff0c\u536b\u751f\u961f\u5173\u7cfb\u4ecd\u80fd\u652f\u6491\u4ea4\u73ed`);
    evidence.push(`\u5854\u9c81\u5173\u7cfb ${r.tarrou ?? 0}\uff0c\u91cc\u5384\u5173\u7cfb ${r.rieux ?? 0}`);
    evidence.push(`\u91cc\u5384\u4e0e\u5854\u9c81\u7684\u5171\u540c\u4fe1\u4efb\u4e3a ${getPairTrust(state, "rieux", "tarrou")}`);
  } else if (endingKey === "departure") {
    evidence.push("\u4f60\u4e3a\u6717\u8d1d\u5c14\u4fdd\u7559\u4e86\u79c1\u4eba\u51fa\u53e3\uff0c\u5e76\u627f\u62c5\u4e86\u516c\u5f00\u8bb0\u5f55\u7684\u4ee3\u4ef7");
    evidence.push(`\u6717\u8d1d\u5c14\u5173\u7cfb ${r.rambert ?? 0}\uff0c\u6700\u7ec8\u72b6\u6001\u4e3a${getNpcStatusLabel(getFinalNpcStates(state).rambert.status)}`);
  } else if (endingKey === "memory") {
    evidence.push("\u4f60\u4fdd\u7559\u4e86\u516c\u5f00\u7eaa\u5ff5\u6216\u5931\u8e2a\u8005\u8bb0\u5f55\uff0c\u6062\u590d\u6ca1\u6709\u62b9\u6389\u5177\u4f53\u59d3\u540d");
    evidence.push(`\u56e2\u7ed3 ${state.stats.solidarity}\uff0c\u7167\u62a4\u503e\u5411 ${state.tendencies.care}`);
    evidence.push(`\u683c\u6717\u5173\u7cfb ${r.grand ?? 0}\uff0c\u91cc\u5384\u4e0e\u683c\u6717\u7684\u5171\u540c\u4fe1\u4efb\u4e3a ${getPairTrust(state, "rieux", "grand")}`);
  } else {
    evidence.push("\u5173\u952e\u5173\u7cfb\u3001\u8d44\u6e90\u6216\u8bb0\u5f55\u7f51\u7edc\u6ca1\u6709\u5f62\u6210\u8db3\u591f\u7a33\u5b9a\u7684\u5171\u540c\u627f\u62c5");
    if (state.npcStates.paneloux.status === "ill") evidence.push("\u5e15\u7eb3\u5362\u4ecd\u5904\u4e8e\u75c5\u4e2d\uff0c\u7167\u62a4\u4e0e\u89e3\u91ca\u4e4b\u95f4\u7559\u4e0b\u4e86\u672a\u5b8c\u6210\u7684\u51b2\u7a81");
    if ((r.cottard ?? 0) >= 20 && state.stats.honesty < 40) evidence.push("\u79d1\u5854\u5c14\u5173\u7cfb\u88ab\u4fdd\u7559\u4e0b\u6765\uff0c\u4f46\u8bb0\u5f55\u8bda\u5b9e\u5ea6\u4e0d\u8db3\u4ee5\u5b8c\u6210\u8ffd\u67e5");
  }
  const finalNpcStates = getFinalNpcStates(state);
  for (const [id, npc] of Object.entries(finalNpcStates)) {
    if (["dead", "left", "isolated", "withdrawn", "distant"].includes(npc.status)) evidence.push(`${id}\u7684\u6700\u7ec8\u72b6\u6001\u4e3a${getNpcStatusLabel(npc.status)}`);
  }
  return Array.from(new Set(evidence)).slice(0, 4);
}
export function formatDelta(value: number) {
  return value > 0 ? "+" + value : String(value);
}
export const statLabels: Record<StatKey, string> = {
  epidemic: "疫情压力",
  trust: "公众信任",
  resources: "医疗资源",
  solidarity: "社会团结",
  honesty: "记录诚实",
  rieuxRelation: "与里厄的关系",
};
export function getStatImpactTone(key: StatKey, value: number): "positive" | "negative" | "neutral" {
  if (value === 0) return "neutral";
  if (key === "epidemic") return value < 0 ? "positive" : "negative";
  return value > 0 ? "positive" : "negative";
}
export function describeStatDelta(key: StatKey, value: number) {
  return statLabels[key] + " " + formatDelta(value);
}
export function describeUnlock(location: LocationId) {
  return getStoryLocationName(location) + "已解锁";
}
export function getNpcStatusLabel(status: NpcState["status"]) {
  return {
    active: "仍在行动",
    ill: "病中",
    dead: "已故",
    left: "已离开",
    isolated: "接受调查",
    distant: "保持距离",
    withdrawn: "退出公共事务",
  }[status];
}

