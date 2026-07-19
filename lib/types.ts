export type SceneId = string;
export type LocationId = "apartment" | "clinic" | "hall" | "gate" | "ward" | "stadium" | "port" | "cemetery" | "sanitation" | "radio";
export type GamePhase = "intro" | "playing" | "ended" | "game-over";
export type TimeSlot = "清晨" | "上午" | "午后" | "黄昏" | "夜间" | "深夜" | "记录";
export interface TimelinePosition { day: number; timeSlot: TimeSlot; period: string; }
export interface SourceRef { chunkId: string; partId: string; source: string; chunkIndex: number; }
export type DayPlanType = "anchor" | "routine" | "transition";
export interface DayPlan {
  day: number;
  partId: string;
  type: DayPlanType;
  sceneId: SceneId;
  sceneIds: SceneId[];
  title: string;
  period: string;
  summary: string;
  sourceRefs: SourceRef[];
  npcIds: NpcId[];
  requiresChoice: boolean;
}
export type StatKey = "epidemic" | "trust" | "resources" | "solidarity" | "honesty" | "rieuxRelation";
export type HiddenTendencyKey = "truth" | "order" | "care" | "freedom";
export type NpcId = "rieux" | "tarrou" | "rambert" | "grand" | "paneloux" | "cottard" | "otton" | "castel";
export type NpcStatus = "active" | "ill" | "dead" | "left" | "isolated" | "distant" | "withdrawn";
export type NpcRelationKey = string;
export type InterludeTier = "core" | "important" | "supplement";
export type InterludeStatKey = Exclude<StatKey, "actionPoints" | "rieuxRelation">;
export type MessageRole = "player" | "npc";
export type ChoiceKind = "decision" | "investigation" | "conversation" | "public";

export interface CityStats { epidemic: number; trust: number; resources: number; solidarity: number; honesty: number; actionPoints: number; rieuxRelation: number; }
export interface NpcState { status: NpcStatus; alive: boolean; available: boolean; note?: string; }
export type NpcFinalFateKind = "continue" | "distant" | "withdrawn" | "ill_recorded" | "dead" | "investigated";
export interface NpcFinalFate { npcId: NpcId; outcome: NpcFinalFateKind; status: NpcStatus; title: string; summary: string; reason: string; relationship: number; pairTrust?: number; }
export interface NpcEffect { status?: NpcStatus; relationshipDelta?: number; note?: string; }
export interface NpcRelationState { trust: number; tension: number; lastChangedDay?: number; }
export interface DecisionRecord { scene: SceneId; sceneTitle: string; choiceId: string; label: string; timestamp: string; kind?: ChoiceKind; actionCost?: number; }
export interface ChatMessage { id: string; role: MessageRole; speaker?: NpcId; text: string; }
export interface ChatConversation { id: string; npcId: NpcId; scene: SceneId; sceneTitle: string; day: number; createdAt: string; updatedAt: string; messages: ChatMessage[]; }
export interface ChronicleEntry { id: string; day: number; scene: SceneId; title: string; body: string; generatedAt: string; }

export interface MicroSceneInstance {
  id: string;
  blueprintId: string;
  day: number;
  week: number;
  chapterId: string;
  location: LocationId;
  npcIds: NpcId[];
  title: string;
  body: string;
  actionIds: string[];
  aiGenerated: boolean;
}

export interface MicroSceneHistoryEntry {
  id: string;
  blueprintId: string;
  day: number;
  week: number;
  title: string;
  actionId?: string;
  outcome: "resolved" | "ignored";
  consequence: string;
}

export interface InterludeBeat { speaker: string; npcId?: NpcId; text: string; }
export interface InterludeChoice {
  id: string;
  label: string;
  description: string;
  consequence: string;
  deltas?: Partial<Record<InterludeStatKey, number>>;
  relationshipDeltas?: Partial<Record<NpcId, number>>;
  npcRelationDeltas: Partial<Record<NpcRelationKey, { trust?: number; tension?: number }>>;
  flags?: string[];
  memory: string;
}
export interface InterludeDefinition {
  id: string;
  day: number;
  chapterId: string;
  title: string;
  eyebrow: string;
  location: LocationId;
  summary: string;
  participants: NpcId[];
  tier: InterludeTier;
  beats: InterludeBeat[];
  choices: InterludeChoice[];
  fixedOutcome?: string;
  fixedNpcEffects?: Partial<Record<NpcId, NpcEffect>>;
}
export interface InterludeHistoryEntry {
  id: string;
  interludeId: string;
  day: number;
  chapterId: string;
  title: string;
  choiceId: string;
  choiceLabel: string;
  consequence: string;
  memory: string;
}

export interface ChoiceImpact {
  id: string;
  scene: SceneId;
  sceneTitle: string;
  choiceId: string;
  choiceLabel: string;
  consequence: string;
  deltas: Partial<Record<StatKey, number>>;
  tendencyDeltas?: Partial<Record<HiddenTendencyKey, number>>;
  relationshipDeltas: Partial<Record<NpcId, number>>;
  unlockedLocations: LocationId[];
  clue?: string;
  notes: string[];
  kind?: ChoiceKind;
  actionCost?: number;
}

export interface DelayedConsequenceDefinition {
  delay: number;
  title: string;
  body: string;
  tone: "red" | "sage" | "ochre";
  actorNpcId?: NpcId;
  actorTitle?: string;
  actorBody?: string;
  deltas?: Partial<Record<StatKey, number>>;
  tendencyDeltas?: Partial<Record<HiddenTendencyKey, number>>;
  relationshipDeltas?: Partial<Record<NpcId, number>>;
  flags?: string[];
  npcEffects?: Partial<Record<NpcId, NpcEffect>>;
}

export interface DelayedConsequence extends DelayedConsequenceDefinition {
  id: string;
  sourceScene: SceneId;
  sourceDay: number;
  sourceChoiceId: string;
  sourceLabel: string;
  triggerDay: number;
}

export type ChoiceRequirement =
  | { type: "stat"; key: StatKey; min?: number; max?: number; label: string }
  | { type: "relationship"; npcId: NpcId; min?: number; max?: number; label: string }
  | { type: "flag"; flag: string; value?: boolean; label: string }
  | { type: "clue"; clue: string; present?: boolean; label: string }
  | { type: "npc"; npcId: NpcId; status?: NpcStatus; label: string };

export interface InvestigationEvent {
  id: string;
  chapterId: string;
  sceneId: SceneId;
  title: string;
  location: LocationId;
  description: string;
  body: string;
  choices: ChoiceDefinition[];
}

export interface ChapterSettlement {
  id: string;
  chapterId: string;
  title: string;
  day: number;
  highlights: string[];
  pressures: string[];
  carryovers: string[];
  passed: boolean;
  objective: string;
  objectiveMet: boolean;
  criteria: string[];
  failedCriteria: string[];
  stats: Pick<CityStats, "epidemic" | "trust" | "resources" | "solidarity" | "honesty">;
}

export interface GameStateSnapshot {
  day: number;
  chapterId: string;
  scene: SceneId;
  currentDayChoiceId?: string;
  currentLocation: LocationId;
  unlockedLocations: LocationId[];
  investigatedLocations: LocationId[];
  discoveredClues: string[];
  decisions: DecisionRecord[];
  choices: Partial<Record<SceneId, string>>;
  flags: Record<string, boolean>;
  relationships: Record<NpcId, number>;
  npcRelations: Record<NpcRelationKey, NpcRelationState>;
  npcStates: Record<NpcId, NpcState>;
  tendencies: Record<HiddenTendencyKey, number>;
  stats: CityStats;
  impactLog: ChoiceImpact[];
  completedInvestigations: string[];
  dailyActionsUsed: string[];
  optionalActionUsed: { kind: "scene" | "investigation" | "micro-scene"; actionId: string } | null;
  pendingConsequences: DelayedConsequence[];
  recentDelayedConsequences: DelayedConsequence[];
  microSceneWeek: number;
  microScenesThisWeek: number;
  microSceneHistory: MicroSceneHistoryEntry[];
  chapterSettlements: ChapterSettlement[];
  completedForcedDialogues: string[];
  completedInterludes: string[];
  interludeHistory: InterludeHistoryEntry[];
  chronicles: ChronicleEntry[];
}

export interface GameState extends GameStateSnapshot {
  saveVersion: number;
  phase: GamePhase;
  chatQuestionsUsed: number;
  chatQuestionsByNpc: Partial<Record<NpcId, number>>;
  chatMessages: ChatMessage[];
  chatConversations: ChatConversation[];
  chapterSnapshots: Partial<Record<string, GameStateSnapshot>>;
  lastSettlement?: ChapterSettlement;
  gameOverReason?: string;
  lastActionSnapshot?: GameStateSnapshot;
  activeMicroScene?: MicroSceneInstance;
  activeInterlude?: string;
}

export interface ChoiceDefinition {
  id: string;
  label: string;
  description: string;
  deltas: Partial<Record<StatKey, number>>;
  tendencyDeltas?: Partial<Record<HiddenTendencyKey, number>>;
  relationshipDeltas?: Partial<Record<NpcId, number>>;
  npcEffects?: Partial<Record<NpcId, NpcEffect>>;
  flags?: string[];
  clue?: string;
  decision: string;
  consequence: string;
  unlocks?: LocationId[];
  nextScene?: SceneId | null;
  requires?: ChoiceRequirement[];
  actionCost?: number;
  kind?: ChoiceKind;
}

export interface SceneDefinition {
  id: SceneId;
  chapterId?: string;
  date: string;
  chapter: string;
  title: string;
  location: LocationId;
  eyebrow: string;
  body: string;
  dialogue?: { speaker: string; npcId?: NpcId; text: string };
  choices: ChoiceDefinition[];
}

export interface EndingDefinition { title: string; subtitle: string; narration: string; evaluation: string; seal: string; }
export interface EndingRelationEvidence { npcId: NpcId; value: number; label: string; detail: string; pairTrust?: number; }
export interface EndingExplanation {
  coreRelations: EndingRelationEvidence[];
  trustedNpcs: NpcId[];
  brokenNetworks: string[];
  decisiveChoices: Array<{ choiceId: string; label: string; reason: string }>;
}
export interface ChoiceResult { state: GameState; deltas: Partial<Record<StatKey, number>>; newClue?: string; unlockedLocation?: LocationId; impact: ChoiceImpact; }

