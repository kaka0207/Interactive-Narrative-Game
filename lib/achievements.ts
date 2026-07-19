import { getEndingKey, getFinalNpcFates } from "@/lib/game-engine";
import type { GameState, NpcId } from "@/lib/types";

export type AchievementCategory = "record" | "relationships" | "choices" | "people" | "endings" | "hidden";

export interface AchievementDefinition {
  id: string;
  title: string;
  category: AchievementCategory;
  summary: string;
  hint: string;
  secret?: boolean;
  evaluate: (state: GameState) => boolean;
  evidence: (state: GameState) => string;
}

export interface AchievementStatus extends AchievementDefinition {
  unlocked: boolean;
  evidenceText?: string;
}

const categoryLabels: Record<AchievementCategory, string> = {
  record: "城市记录",
  relationships: "人物关系",
  choices: "关键选择",
  people: "人物命运",
  endings: "结局档案",
  hidden: "隐藏记录",
};

export function getAchievementCategoryLabel(category: AchievementCategory) {
  return categoryLabels[category];
}

const endingLabels: Record<"early" | "silent" | "late" | "solidarity" | "departure" | "memory" | "unresolved", string> = {
  early: "提前听见警报",
  silent: "沉默中的准备",
  late: "迟来的真相",
  solidarity: "共同守夜",
  departure: "离开者的城市",
  memory: "名字没有被拆下",
  unresolved: "未完成的和解",
};
function runIds(state: GameState) {
  return new Set([
    ...state.decisions.map((decision) => decision.choiceId),
    ...Object.values(state.choices),
    ...state.dailyActionsUsed,
    ...state.interludeHistory.map((entry) => entry.choiceId),
    ...state.completedForcedDialogues,
    ...state.completedInterludes,
  ]);
}

function hasAnyId(state: GameState, ids: string[]) {
  const known = runIds(state);
  return ids.some((id) => known.has(id));
}

function relation(state: GameState, npcId: NpcId) {
  return state.relationships[npcId] ?? 0;
}

function pairTrust(state: GameState, left: NpcId, right: NpcId) {
  const direct = state.npcRelations[`${left}:${right}`]?.trust;
  const reverse = state.npcRelations[`${right}:${left}`]?.trust;
  return direct ?? reverse ?? 0;
}

function endedAs(state: GameState, ending: ReturnType<typeof getEndingKey>) {
  return state.phase === "ended" && getEndingKey(state) === ending;
}

function evidence(text: string, state: GameState) {
  return `${text} · 第${state.day}子幕，已记录 ${state.decisions.length} 次关键选择`;
}

function achievementEvidence(text: string) {
  return (state: GameState) => evidence(text, state);
}

export const achievementDefinitions: AchievementDefinition[] = [
  {
    id: "record-first-evidence",
    title: "第一份记录",
    category: "record",
    summary: "让第一条线索进入城市档案。",
    hint: "调查一个地点，或让一条线索被正式记录。",
    evaluate: (state) => state.discoveredClues.length > 0 || state.completedInvestigations.length > 0,
    evidence: achievementEvidence("线索已经进入档案"),
  },
  {
    id: "record-first-interlude",
    title: "旁观者的第一页",
    category: "record",
    summary: "完成一次 NPC 之间的群像插曲。",
    hint: "观察一次人物之间不由你代言的谈话。",
    evaluate: (state) => state.completedInterludes.length > 0,
    evidence: achievementEvidence("群像插曲已留下记录"),
  },
  {
    id: "record-five-acts",
    title: "五幕结案",
    category: "record",
    summary: "走完五个章节，并让城市进入结局。",
    hint: "完成完整主线。",
    evaluate: (state) => state.phase === "ended" && state.chapterSettlements.length >= 5,
    evidence: (state) => `五幕结算完成 · 当前结局为 ${getEndingKey(state)}`,
  },
  {
    id: "choice-unknown-kept",
    title: "不替未知填空",
    category: "choices",
    summary: "在证据不足时保留未知，而不是强行下结论。",
    hint: "保持诚信，并在记录中留下空白或来源。",
    evaluate: (state) => state.stats.honesty >= 58 && hasAnyId(state, ["briefing-facts", "grand-source", "child-clinical-record", "day-briefing-question-line"]),
    evidence: achievementEvidence("诚信记录与来源选择保持一致"),
  },
  {
    id: "choice-action-evidence",
    title: "行动留下依据",
    category: "choices",
    summary: "让行动和证据在同一份档案里彼此对应。",
    hint: "完成多次关键选择，同时保留调查线索。",
    evaluate: (state) => state.decisions.length >= 5 && state.discoveredClues.length >= 2 && state.stats.honesty >= 55,
    evidence: achievementEvidence("行动、线索与诚信值形成了可追溯记录"),
  },
  {
    id: "relationship-grand-sentence",
    title: "一句话的重量",
    category: "relationships",
    summary: "让格朗相信，准确的句子仍然值得被留下。",
    hint: "长期支持格朗的记录工作。",
    evaluate: (state) => relation(state, "grand") >= 16 || hasAnyId(state, ["grand-source", "grand-names", "grand-sentence", "day-grand-proof", "day-grand-rewrite"]),
    evidence: achievementEvidence("格朗的记录网络保持了可用状态"),
  },
  {
    id: "relationship-tarrou-tomorrow",
    title: "让队伍活到明天",
    category: "relationships",
    summary: "让志愿队拥有边界、交班和继续行动的可能。",
    hint: "不要只要求队伍承担更多，也要留下休息和交班。",
    evaluate: (state) => relation(state, "tarrou") >= 18 && pairTrust(state, "rieux", "tarrou") >= 30 && hasAnyId(state, ["assembly-rest", "squads-boundary", "day-volunteers-rest", "quarantine-protect"]),
    evidence: achievementEvidence("塔鲁与里厄的协作网络仍能继续行动"),
  },
  {
    id: "relationship-rambert-door",
    title: "尊重一扇门",
    category: "relationships",
    summary: "承认个人生活不是公共责任可以直接没收的东西。",
    hint: "正面回应朗贝尔关于留下或离开的选择。",
    evaluate: (state) => relation(state, "rambert") >= 15 && hasAnyId(state, ["rambert-stay", "rambert-leave", "backchannel-register", "backchannel-secret", "return-family"]),
    evidence: achievementEvidence("朗贝尔的个人选择被写进公共记录"),
  },
  {
    id: "relationship-otton-witness",
    title: "不只剩程序",
    category: "relationships",
    summary: "让奥通看到，记录中的人不只是案件编号。",
    hint: "在程序与照护之间，为奥通保留见证位置。",
    evaluate: (state) => relation(state, "otton") >= 12 && hasAnyId(state, ["pain-witness", "otton-join", "child-family-copy", "day-otton-witness", "day-panel-otton"]),
    evidence: achievementEvidence("奥通的记录开始承认具体的痛苦"),
  },
  {
    id: "relationship-cottard-ledger",
    title: "把账本摊开",
    category: "relationships",
    summary: "让科塔尔的利益渠道进入可追查的记录。",
    hint: "不要只判断科塔尔，也要追问渠道、账目与受益者。",
    evaluate: (state) => state.stats.honesty >= 45 && hasAnyId(state, ["cottard-audit", "cottard-publish", "day-messages-cottard-audit", "day-after-cottard-ledger"]),
    evidence: achievementEvidence("科塔尔的渠道已经留下审计痕迹"),
  },
  {
    id: "people-medical-evidence",
    title: "病房里的证据",
    category: "people",
    summary: "让卡斯泰尔的失败和成功都保留在医疗记录中。",
    hint: "让临床判断、血清实验和失败经验互相校对。",
    evaluate: (state) => relation(state, "castel") >= 12 && hasAnyId(state, ["clinic-expand", "fever-lab", "child-clinical-record", "day-serum-notes", "day-clinic-castel"]),
    evidence: achievementEvidence("卡斯泰尔获得了可以继续使用的医疗记录"),
  },
  {
    id: "people-paneloux-presence",
    title: "陪伴而非解释",
    category: "people",
    summary: "让帕纳卢进入病房，而不只停留在病房外。",
    hint: "让他的语言面对具体的人和具体的痛苦。",
    evaluate: (state) => relation(state, "paneloux") >= 10 && hasAnyId(state, ["belief-stay", "panel-witness", "paneloux-treatment", "sermon-names", "day-belief-visit"]),
    evidence: achievementEvidence("帕纳卢的命运被照护选择改变"),
  },
  {
    id: "network-three-trusts",
    title: "三条线没有断",
    category: "people",
    summary: "同时维持三组以上人物协作网络的信任。",
    hint: "关系不是单点数值，注意人物之间的共同信任。",
    evaluate: (state) => state.decisions.length >= 5 && Object.values(state.npcRelations).filter((item) => item.trust >= 35).length >= 3,
    evidence: achievementEvidence("至少三组人物协作网络保持了较高信任"),
  },
  ...(["early", "silent", "late", "solidarity", "departure", "memory", "unresolved"] as const).map((ending) => ({
    id: `ending-${ending}`,
    title: `结局档案：${endingLabels[ending]}`,
    category: "endings" as const,
    summary: "完成一次独立的城市结局记录。",
    hint: "抵达一个尚未记录的结局。",
    secret: true,
    evaluate: (state: GameState) => endedAs(state, ending),
    evidence: (state: GameState) => `结局 ${getEndingKey(state)} 已写入档案`,
  })),
  {
    id: "hidden-no-one-unchanged",
    title: "没有人原样离开",
    category: "hidden",
    summary: "结局时，至少四名核心人物的命运都发生了明确偏转。",
    hint: "经营关系，也承担关系带来的后果。",
    secret: true,
    evaluate: (state) => state.phase === "ended" && Object.values(getFinalNpcFates(state)).filter((fate) => fate.outcome !== "continue").length >= 4,
    evidence: achievementEvidence("至少四名核心 NPC 的最终命运偏离了默认轨迹"),
  },
  {
    id: "hidden-record-without-heroics",
    title: "没有英雄名单",
    category: "hidden",
    summary: "完成结局时，城市被记录为一组可交接的工作，而不是一张英雄名单。",
    hint: "让责任分散到具体的人、具体的行动和具体的记录。",
    secret: true,
    evaluate: (state) => state.phase === "ended" && state.stats.honesty >= 60 && state.stats.solidarity >= 45 && state.decisions.length >= 20,
    evidence: achievementEvidence("诚信、团结与长期选择共同完成了这份档案"),
  },
];

export function getAchievementStatuses(state: GameState): AchievementStatus[] {
  return achievementDefinitions.map((achievement) => {
    const unlocked = achievement.evaluate(state);
    return { ...achievement, unlocked, evidenceText: unlocked ? achievement.evidence(state) : undefined };
  });
}

export function getAchievementSummary(state: GameState) {
  const achievements = getAchievementStatuses(state);
  const unlocked = achievements.filter((achievement) => achievement.unlocked);
  return { achievements, unlocked, unlockedCount: unlocked.length, total: achievements.length };
}
