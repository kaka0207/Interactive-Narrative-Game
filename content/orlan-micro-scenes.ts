import type { ChoiceDefinition, GameState, LocationId, NpcId } from "../lib/types";

export interface MicroSceneBlueprint {
  id: string;
  chapterId: string;
  minDay: number;
  maxDay: number;
  location: LocationId;
  npcIds: NpcId[];
  title: string;
  fallbackBody: string;
  actionIds: string[];
  priority: number;
  requiredFlags?: string[];
  forbiddenFlags?: string[];
  requiredClue?: string;
}

export const microSceneActions: Record<string, ChoiceDefinition> = {
  "micro-record-names": {
    id: "micro-record-names",
    label: "把姓名补进正式记录",
    description: "让这条记录留下可被核对的名字。",
    deltas: { honesty: 2, trust: 1 },
    flags: ["micro_names_recorded"],
    clue: "一份被补全的姓名记录",
    decision: "把姓名补进正式记录",
    consequence: "这份记录暂时不会从档案里消失。",
    actionCost: 1,
    kind: "decision",
  },
  "micro-send-supplies": {
    id: "micro-send-supplies",
    label: "先把物资送进病房",
    description: "把有限的药品和消毒用品交给正在值班的人。",
    deltas: { epidemic: -1, resources: -2, solidarity: 1 },
    relationshipDeltas: { rieux: 1 },
    decision: "把物资送进病房",
    consequence: "病房得到短暂缓冲，但仓库的空缺更加明显。",
    actionCost: 1,
    kind: "decision",
  },
  "micro-question-clerk": {
    id: "micro-question-clerk",
    label: "询问负责登记的人",
    description: "先弄清楚记录为什么会缺页，再决定是否介入。",
    deltas: { trust: 1, honesty: 1 },
    flags: ["micro_clerk_questioned"],
    decision: "询问负责登记的人",
    consequence: "你得到了一条不完整但可以继续追查的解释。",
    actionCost: 1,
    kind: "investigation",
  },
  "micro-publish-rumor": {
    id: "micro-publish-rumor",
    label: "把消息写进公开简报",
    description: "让公众知道记录存在，但不保证他们会保持冷静。",
    deltas: { trust: 2, honesty: 1, epidemic: 1 },
    flags: ["micro_public_rumor"],
    decision: "把消息写进公开简报",
    consequence: "透明度提高了，城市的不安也被更多人看见。",
    actionCost: 1,
    kind: "public",
  },
  "micro-protect-volunteer": {
    id: "micro-protect-volunteer",
    label: "替志愿者承担这次登记",
    description: "让一个已经疲惫的人先离开门口，自己接手剩下的工作。",
    deltas: { solidarity: 2, resources: -1 },
    relationshipDeltas: { tarrou: 1 },
    flags: ["micro_volunteer_protected"],
    decision: "替志愿者承担登记工作",
    consequence: "志愿队更愿意继续工作，但你消耗了本可用于其他事的时间和物资。",
    actionCost: 1,
    kind: "decision",
  },
  "micro-share-record": {
    id: "micro-share-record",
    label: "把记录交给里厄核对",
    description: "先让医生看到原始记录，再决定哪些内容可以公开。",
    deltas: { trust: 1, honesty: 1 },
    relationshipDeltas: { rieux: 1 },
    flags: ["micro_record_shared"],
    decision: "把记录交给里厄核对",
    consequence: "里厄获得了更完整的判断依据，但记录也进入了更严格的审查。",
    actionCost: 1,
    kind: "conversation",
  },
  "micro-follow-trail": {
    id: "micro-follow-trail",
    label: "沿着这条痕迹继续查",
    description: "把今天看到的细节和已经发现的线索放在一起核对。",
    deltas: { honesty: 1 },
    clue: "一条尚未闭合的城市线索",
    flags: ["micro_trail_followed"],
    decision: "沿着痕迹继续调查",
    consequence: "你没有得到完整答案，但知道下一次应该从哪里开始。",
    actionCost: 1,
    kind: "investigation",
  },
  "micro-allocate-ration": {
    id: "micro-allocate-ration",
    label: "重新分配这一批物资",
    description: "让最急迫的人先拿到物资，同时承担其他人不满的风险。",
    deltas: { resources: -2, solidarity: 2, trust: -1 },
    flags: ["micro_ration_reallocated"],
    decision: "重新分配这一批物资",
    consequence: "最急迫的病人得到帮助，但分配决定留下了争议。",
    actionCost: 1,
    kind: "decision",
  },
  "micro-open-radio": {
    id: "micro-open-radio",
    label: "让广播站播出这条消息",
    description: "把一条尚未完全核实的消息交给广播站。",
    deltas: { trust: 1, honesty: 1, epidemic: 1 },
    flags: ["micro_radio_opened"],
    decision: "让广播站播出这条消息",
    consequence: "城市听见了消息，但每个人开始用自己的方式解释它。",
    actionCost: 1,
    kind: "public",
  },
  "micro-preserve-archive": {
    id: "micro-preserve-archive",
    label: "把原件保存进档案柜",
    description: "牺牲一点物资和时间，保住一份以后可以复核的原件。",
    deltas: { honesty: 2, resources: -1 },
    flags: ["micro_archive_preserved"],
    decision: "把原件保存进档案柜",
    consequence: "这份原件不会立刻改变城市，但以后仍然能够证明某些事发生过。",
    actionCost: 1,
    kind: "decision",
  },
  "micro-hear-preacher": {
    id: "micro-hear-preacher",
    label: "听完帕纳卢的解释",
    description: "不急着反驳，先确认他现在究竟在试图解释什么。",
    deltas: { trust: 1, honesty: 1 },
    relationshipDeltas: { paneloux: 1 },
    flags: ["micro_paneloux_heard"],
    decision: "听完帕纳卢的解释",
    consequence: "你未必接受他的判断，但知道他已经开始怀疑原来的说法。",
    actionCost: 0,
    kind: "conversation",
  },
  "micro-leave-unresolved": {
    id: "micro-leave-unresolved",
    label: "暂时不介入",
    description: "让这件事继续留在城市的空白处。",
    deltas: { trust: -1 },
    flags: ["micro_unresolved_thread"],
    decision: "暂时不介入",
    consequence: "事情没有立刻恶化，但它也没有被任何人真正解决。",
    actionCost: 0,
    kind: "decision",
  },
  "micro-castel-serum": {
    id: "micro-castel-serum",
    label: "把病例交给卡斯泰尔核对",
    description: "让临床经验与现有记录互相校验，再决定血清实验应该怎样继续。",
    deltas: { epidemic: -1, resources: -1, honesty: 2 },
    relationshipDeltas: { castel: 3, rieux: 1 },
    flags: ["castel_serum_notes"],
    clue: "卡斯泰尔的早期血清记录",
    decision: "请卡斯泰尔核对病例并改进血清记录",
    consequence: "卡斯泰尔没有承诺血清会立刻解决问题，只把病例差异、剂量和反应逐项补进实验记录。",
    actionCost: 1,
    kind: "investigation",
  },
  "micro-otton-witness": {
    id: "micro-otton-witness",
    label: "替奥通记录病房里的具体痛苦",
    description: "让一位习惯抽象判断的司法官先看见一个人，而不是一条案件记录。",
    deltas: { trust: 1, solidarity: 2, honesty: 2 },
    relationshipDeltas: { otton: 4, rieux: 1 },
    flags: ["otton_child_witness"],
    clue: "奥通法官儿子的病房记录",
    decision: "记录奥通法官儿子病中的具体经历",
    consequence: "奥通仍然保持着法官的姿态，却第一次没有用程序性的词替代病床边的人。",
    actionCost: 1,
    kind: "conversation",
  },
};

const blueprints = [
  ["p1-market-whisper", "part-1", 1, 7, "hall", ["grand"], "市场后门的低声传闻", "市场后门有人把发热名单折成了很小的一页。没有人承认见过它，但每个人都在等别人先开口。", ["micro-question-clerk", "micro-record-names", "micro-leave-unresolved"], 72],
  ["p1-clinic-ledger", "part-1", 1, 7, "clinic", ["rieux"], "诊所里缺少的一页", "里厄发现病房登记表少了一页。缺口不大，却刚好覆盖了最需要被核对的那一天。", ["micro-share-record", "micro-follow-trail", "micro-leave-unresolved"], 75],
  ["p1-townhall-copy", "part-1", 1, 7, "hall", ["grand"], "公告的第二份抄本", "格朗把一份公告抄了两遍。第二份上的一个词被反复涂改，像是有人不希望它被准确记住。", ["micro-preserve-archive", "micro-publish-rumor", "micro-leave-unresolved"], 68],
  ["p1-castel-serum", "part-1", 1, 7, "clinic", ["castel", "rieux"], "药瓶边的判断", "卡斯泰尔医生把几份病例摊在药瓶旁。他较早怀疑这不是普通发热，却只愿意把已经验证的部分写进记录。", ["micro-castel-serum", "micro-share-record", "micro-leave-unresolved"], 96],
  ["p1-gate-question", "part-1", 1, 7, "gate", ["rieux"], "城门口的第一个问题", "守门人问的不是谁可以进城，而是谁会为离开的人负责。", ["micro-share-record", "micro-question-clerk", "micro-leave-unresolved"], 60],

  ["p2-gate-names", "part-2", 2, 14, "gate", ["rambert"], "城门登记册上的空白", "登记册上有几行没有姓名，只有时间和方向。兰贝尔站在旁边，像是在等其中一行属于自己。", ["micro-record-names", "micro-follow-trail", "micro-leave-unresolved"], 88],
  ["p2-letter-unclaimed", "part-2", 8, 21, "gate", ["rambert"], "没有收件人的信", "一封信被退回城门。收件人已经离开，寄信人却还在城里。", ["micro-preserve-archive", "micro-share-record", "micro-leave-unresolved"], 78],
  ["p2-ward-lost-name", "part-2", 15, 28, "ward", ["rieux"], "病房门口的名字", "夜班交接时，一张名单被压在药箱下面。纸上有床号，却没有姓名。", ["micro-record-names", "micro-send-supplies", "micro-question-clerk"], 96],
  ["p2-ration-queue", "part-2", 22, 35, "stadium", ["tarrou"], "配给队伍的最后一箱", "队伍后面的人说他们已经等了两天。队伍前面的人说他们也没有多拿。", ["micro-allocate-ration", "micro-protect-volunteer", "micro-leave-unresolved"], 91],
  ["p2-closed-window", "part-2", 29, 42, "clinic", ["rieux"], "诊所窗户没有关严", "窗户留了一条缝，外面的声音因此进得比药品更快。", ["micro-send-supplies", "micro-share-record", "micro-leave-unresolved"], 70],
  ["p2-night-watch", "part-2", 36, 49, "gate", ["tarrou"], "夜班交接的缺口", "志愿者名单上有人连续三天没有出现，但没人愿意把他的名字划掉。", ["micro-protect-volunteer", "micro-record-names", "micro-leave-unresolved"], 83],
  ["p2-radio-silence", "part-2", 43, 50, "radio", ["grand"], "广播站的空白时段", "播音员在一段本该出现的消息前停了下来。停顿比公告本身更快传遍城市。", ["micro-open-radio", "micro-preserve-archive", "micro-leave-unresolved"], 86],

  ["p3-volunteer-roster", "part-3", 50, 63, "sanitation", ["tarrou"], "志愿队名单上的手印", "有人没有签名，只在名单边缘按下了一个湿漉漉的手印。", ["micro-protect-volunteer", "micro-record-names", "micro-leave-unresolved"], 90],
  ["p3-night-watch", "part-3", 57, 70, "ward", ["rieux", "tarrou"], "夜班脚步的缺口", "走廊上少了一双鞋，却多了一张写着交接时间的纸条。", ["micro-follow-trail", "micro-send-supplies", "micro-share-record"], 84],
  ["p3-dispatch-route", "part-3", 64, 77, "port", ["tarrou"], "两条街，一辆车", "调度员说车只走了一条街，司机却坚持自己经过了两处封锁线。", ["micro-question-clerk", "micro-preserve-archive", "micro-leave-unresolved"], 87],
  ["p3-stadium-beds", "part-3", 70, 84, "stadium", ["rieux"], "临时病床之间", "体育场里多出了一张床。没人知道它属于谁，但有人每天替它换水。", ["micro-send-supplies", "micro-record-names", "micro-leave-unresolved"], 80],
  ["p3-water-cart", "part-3", 74, 91, "clinic", ["tarrou"], "水车晚到了一个小时", "水车终于抵达时，等候的人已经开始自己安排顺序。", ["micro-allocate-ration", "micro-protect-volunteer", "micro-send-supplies"], 76],
  ["p3-quarantine-note", "part-3", 78, 91, "gate", ["grand"], "隔离区外的便条", "便条上只有一句话：不要把这里的人只写成数字。", ["micro-record-names", "micro-preserve-archive", "micro-leave-unresolved"], 93],
  ["p3-grand-sentence", "part-3", 70, 84, "hall", ["grand"], "格朗删掉的一个词", "格朗在公告上删掉一个词，又把它写在自己的袖口上。", ["micro-preserve-archive", "micro-question-clerk", "micro-leave-unresolved"], 82],
  ["p3-radio-message", "part-3", 82, 98, "radio", ["rambert"], "没有播出的求助", "广播站收到一段求助录音。它没有被播出，却被保存了下来。", ["micro-open-radio", "micro-preserve-archive", "micro-leave-unresolved"], 88],

  ["p4-clinic-guilt", "part-4", 94, 105, "clinic", ["rieux"], "病房里的沉默", "里厄没有解释为什么某张床位空了。他只是把登记表翻到下一页。", ["micro-share-record", "micro-send-supplies", "micro-leave-unresolved"], 86],
  ["p4-otton-son", "part-4", 88, 110, "ward", ["otton", "rieux", "castel"], "病房里的判决", "奥通法官的儿子感染后，病房里没有任何一句判决可以缩短痛苦。卡斯泰尔检查血清反应，里厄继续守在床边，奥通第一次只能作为父亲等待。", ["micro-otton-witness", "micro-castel-serum", "micro-leave-unresolved"], 99],
  ["p4-cemetery-name", "part-4", 95, 107, "cemetery", ["grand"], "墓园登记册的另一份来源", "墓园登记册里出现了一种和医院完全不同的笔迹。", ["micro-follow-trail", "micro-preserve-archive", "micro-record-names"], 94],
  ["p4-lantern-record", "part-4", 108, 115, "cemetery", ["tarrou"], "灯下的姓名", "塔鲁在灯下重新抄了一遍名单。他没有解释为什么不直接使用原件。", ["micro-record-names", "micro-share-record", "micro-leave-unresolved"], 98],
  ["p4-hearing-whisper", "part-4", 109, 119, "hall", ["paneloux", "grand"], "听证会外的低声争论", "人们在门外争论的不是谁说得对，而是谁有资格留下最后一份记录。", ["micro-publish-rumor", "micro-preserve-archive", "micro-leave-unresolved"], 92],
  ["p4-missing-names", "part-4", 114, 127, "hall", ["grand"], "缺失姓名的名单", "有人带来一份名单，要求把其中几个名字重新写回去。", ["micro-record-names", "micro-question-clerk", "micro-leave-unresolved"], 96],
  ["p4-radio-apology", "part-4", 118, 132, "radio", ["rambert"], "广播站的一次道歉", "广播站准备承认一条消息曾经被延迟，但不知道应该从哪一句开始。", ["micro-open-radio", "micro-preserve-archive", "micro-leave-unresolved"], 78],
  ["p4-cottard-trade", "part-4", 112, 128, "gate", ["cottard"], "科塔尔的交换条件", "科塔尔说他能弄到一份名单，但他要先知道这份名单会被谁看见。", ["micro-question-clerk", "micro-publish-rumor", "micro-leave-unresolved"], 89],

  ["p5-return-baggage", "part-5", 136, 151, "gate", ["rambert"], "归来者的行李", "城门重新开放后，第一批行李里没有纪念品，只有几张折坏的纸。", ["micro-preserve-archive", "micro-share-record", "micro-leave-unresolved"], 84],
  ["p5-warehouse-list", "part-5", 143, 160, "sanitation", ["grand"], "仓库里的旧清单", "仓库管理员发现一份旧清单，它记录的数字和档案中的数字不一样。", ["micro-follow-trail", "micro-preserve-archive", "micro-record-names"], 92],
  ["p5-opening-window", "part-5", 178, 181, "clinic", ["rieux"], "重新打开的窗户", "窗户终于可以打开，但屋里的人还没有习惯外面的声音。", ["micro-send-supplies", "micro-share-record", "micro-leave-unresolved"], 76],
  ["p5-cleanup-names", "part-5", 180, 183, "cemetery", ["grand"], "清理之前的姓名", "清理工作开始前，格朗要求先把最后一批名字抄完。", ["micro-record-names", "micro-preserve-archive", "micro-leave-unresolved"], 98],
  ["p5-memory-shelf", "part-5", 181, 184, "hall", ["tarrou"], "记忆应该放在哪里", "塔鲁问，档案应该放在市政厅，还是放在每个人都能看见的地方。", ["micro-publish-rumor", "micro-preserve-archive", "micro-leave-unresolved"], 90],
  ["p5-after-letter", "part-5", 182, 184, "apartment", ["rambert"], "记录末页之后的一封信", "一封没有寄出的信被夹在旧记录里，落款日期比最后一页还晚。", ["micro-share-record", "micro-preserve-archive", "micro-leave-unresolved"], 86],
] as const;

export const microSceneBlueprints: MicroSceneBlueprint[] = blueprints.map(([id, chapterId, minDay, maxDay, location, npcIds, title, fallbackBody, actionIds, priority]) => ({
  id,
  chapterId,
  minDay,
  maxDay,
  location,
  npcIds: [...npcIds],
  title,
  fallbackBody,
  actionIds: [...actionIds],
  priority,
}));

export function getMicroSceneAction(actionId: string) {
  return microSceneActions[actionId];
}

const OLD_CHAPTER_WINDOWS: Record<string, [number, number]> = {
  "part-1": [1, 7],
  "part-2": [2, 50],
  "part-3": [51, 87],
  "part-4": [88, 129],
  "part-5": [130, 184],
};
const NEW_CHAPTER_WINDOWS: Record<string, [number, number]> = {
  "part-1": [1, 7],
  "part-2": [8, 14],
  "part-3": [15, 21],
  "part-4": [22, 28],
  "part-5": [29, 35],
};

function normalizeBlueprintDay(day: number, chapterId: string) {
  const oldWindow = OLD_CHAPTER_WINDOWS[chapterId] ?? [1, 184];
  const newWindow = NEW_CHAPTER_WINDOWS[chapterId] ?? [1, 35];
  const ratio = oldWindow[1] === oldWindow[0] ? 0 : (day - oldWindow[0]) / (oldWindow[1] - oldWindow[0]);
  return Math.max(newWindow[0], Math.min(newWindow[1], Math.round(newWindow[0] + ratio * (newWindow[1] - newWindow[0]))));
}

export function isMicroSceneEligible(blueprint: MicroSceneBlueprint, state: GameState) {
  const minDay = normalizeBlueprintDay(blueprint.minDay, blueprint.chapterId);
  const maxDay = normalizeBlueprintDay(blueprint.maxDay, blueprint.chapterId);
  if (blueprint.chapterId !== state.chapterId || state.day < minDay || state.day > maxDay) return false;
  if (state.microSceneHistory.some((entry) => entry.blueprintId === blueprint.id)) return false;
  if (blueprint.requiredFlags?.some((flag) => !state.flags[flag])) return false;
  if (blueprint.forbiddenFlags?.some((flag) => state.flags[flag])) return false;
  if (blueprint.requiredClue && !state.discoveredClues.includes(blueprint.requiredClue)) return false;
  return blueprint.npcIds.every((npcId) => state.npcStates[npcId]?.available || state.npcStates[npcId]?.alive);
}
