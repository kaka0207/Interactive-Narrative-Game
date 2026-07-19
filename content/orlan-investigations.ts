import type { InvestigationEvent } from "@/lib/types";

const choice = (input: InvestigationEvent["choices"][number]) => ({ ...input, kind: input.kind ?? "investigation", actionCost: input.actionCost ?? 1 });

export const investigationEvents: InvestigationEvent[] = [
  {
    id: "p1-apartment-ledger",
    chapterId: "part-1",
    sceneId: "p1-rats",
    title: "楼道清洁记录",
    location: "apartment",
    description: "在正式报告前，先确认这只死鼠是不是孤立事件。",
    body: "管理员的清洁表夹在一叠房租收据中。它没有写‘死鼠’，只写了三次深夜冲水和一户人家连续两天没有开门。",
    choices: [
      choice({ id: "invest-ledger-record", label: "把清洁记录作为旁证入档", description: "不把它直接当成病例，但保留时间和地址。", deltas: { honesty: 5, trust: 2 }, tendencyDeltas: { truth: 5 }, flags: ["apartment_ledger_kept"], clue: "楼道清洁记录", decision: "保留楼道清洁记录作为旁证", consequence: "死鼠不再是唯一一条线索。后续若有相同地址出现，记录之间可以互相校对。" }),
      choice({ id: "invest-ledger-burn", label: "只摘录数量，不保留住户信息", description: "减少私人信息进入档案的范围，让记录更容易流转。", deltas: { resources: 2, honesty: -3 }, tendencyDeltas: { order: 4 }, flags: ["apartment_ledger_trimmed"], decision: "只保留清洁次数和数量", consequence: "表格更轻、更容易递送，但那些没有开门的人失去了被再次找到的地址。" }),
    ],
  },
  {
    id: "p1-market-back-alley",
    chapterId: "part-1",
    sceneId: "p1-street-rounds",
    title: "后巷的两扇门",
    location: "sanitation",
    description: "市场摊主提到的发热者住在后巷，但两户人家对‘谁该负责’有不同说法。",
    body: "后巷没有门牌，只有一面被雨水冲淡的粉笔记号。邻居愿意指路，却不愿意先敲门。你有一次机会决定先保护谁的安全。",
    choices: [
      choice({ id: "invest-alley-knock", label: "先敲门确认是否有人需要帮助", description: "承担一次近距离接触风险，换取具体症状和姓名。", deltas: { resources: -2, epidemic: -2, solidarity: 4 }, relationshipDeltas: { rieux: 3 }, flags: ["alley_witnessed"], clue: "后巷两户发热者口述", decision: "进入后巷确认发热者情况", consequence: "门后的人没有立刻相信你，但至少有人把水和地址交到你手里。诊所收到了一份可以行动的消息。", requires: [{ type: "stat", key: "resources", min: 20, label: "需要至少 20 点医疗资源来承担一次近距离转运" }] }),
      choice({ id: "invest-alley-mark", label: "只留下标记，通知清洁队处理", description: "不进入住户空间，先把风险范围标记出来。", deltas: { resources: 3, epidemic: 3, trust: -2 }, tendencyDeltas: { order: 5 }, flags: ["alley_marked"], decision: "标记后巷并交给清洁队", consequence: "粉笔线很快变得清楚，门后的病情却仍然模糊。秩序先抵达了，照护还在路上。" }),
    ],
  },
  {
    id: "p1-clinic-supplies",
    chapterId: "part-1",
    sceneId: "p1-clinic",
    title: "诊所储物间",
    location: "clinic",
    description: "里厄准备扩大调查，但你发现仓库账面和实际数量对不上。",
    body: "口罩、消毒粉和空白病历各有两套数字。一套适合向市政厅申请，一套适合让今晚的护士知道还能用什么。",
    choices: [
      choice({ id: "invest-supplies-audit", label: "逐项核对并公开短缺", description: "让市政厅看到真实余量，也接受资源会立刻变少。", deltas: { resources: -4, trust: 5, honesty: 6 }, relationshipDeltas: { rieux: 5, grand: 3 }, flags: ["supplies_audited"], clue: "诊所实际物资盘点", decision: "核对诊所实际物资并公开短缺", consequence: "仓库看起来比账面更空，但下一次调拨终于有了不能被轻易改写的数字。", requires: [{ type: "relationship", npcId: "rieux", min: 0, label: "需要里厄至少愿意让你进入储物间" }] }),
      choice({ id: "invest-supplies-buffer", label: "保留一小部分作为紧急备用", description: "不把所有余量一次交出去，给夜间突发病例留下一点缓冲。", deltas: { resources: 3, trust: -3, honesty: -2 }, tendencyDeltas: { order: 4 }, flags: ["supplies_buffered"], decision: "保留诊所物资应急备用", consequence: "今晚的病房多了一点余量，市政厅却继续按照一份过于乐观的表格安排城市。" }),
    ],
  },
  {
    id: "p2-gate-register",
    chapterId: "part-2",
    sceneId: "p2-gates",
    title: "城门登记簿的空行",
    location: "gate",
    description: "封城名单上有很多完整的姓名，也有更多被一笔带过的人。",
    body: "门卫把登记簿翻到最后几页。空行不是因为没人来，而是因为没有人知道这些请求最后去了哪里。",
    choices: [
      choice({ id: "invest-gate-names", label: "把空行逐一追问到去处", description: "让每个未完成申请都拥有一个可追踪的状态。", deltas: { trust: 4, honesty: 6, resources: -3 }, relationshipDeltas: { rambert: 5 }, flags: ["gate_register_traced"], clue: "城门登记簿的未完成申请", decision: "追查城门登记簿中的空行", consequence: "城门没有因此打开，但几份被遗忘的申请终于有了下一步该询问的窗口。", requires: [{ type: "stat", key: "trust", min: 35, label: "需要至少 35 点公众信任，门卫才愿意配合追查" }] }),
      choice({ id: "invest-gate-count", label: "只统计每日进出人数", description: "把混乱压缩成可供调度的数字，暂不追问个人去向。", deltas: { resources: 3, honesty: -3 }, tendencyDeltas: { order: 5 }, flags: ["gate_register_counted"], decision: "把城门登记压缩为每日人数统计", consequence: "统计表很快变得整齐，但那些被拒绝或被遗漏的人仍然只能在城市边缘等待。" }),
    ],
  },
  {
    id: "p2-ward-triage",
    chapterId: "part-2",
    sceneId: "p2-ward",
    title: "病房门口的优先级",
    location: "ward",
    description: "床位不足时，谁应该先被看见？",
    body: "护士把三张病历放在门口：最严重的人、最可能恢复的人、以及没有家属替他说话的人。你不能让三个人同时进入下一张床。",
    choices: [
      choice({ id: "invest-triage-severity", label: "按最紧急症状排序", description: "让当下的生命危险优先于身份和关系。", deltas: { epidemic: -2, resources: -4, trust: 2 }, tendencyDeltas: { care: 4, order: 3 }, flags: ["triage_severity"], decision: "按紧急程度安排病房顺序", consequence: "有人因为没有关系而等待，也有人因为症状最重而先获得了床位。护士知道这不是公平的终点，只是今晚能执行的顺序。", requires: [{ type: "stat", key: "resources", min: 18, label: "需要至少 18 点资源来执行一轮分诊" }] }),
      choice({ id: "invest-triage-voice", label: "优先没有家属代言的人", description: "把无法为自己争取位置的人从队伍里找出来。", deltas: { trust: 4, solidarity: 5, resources: -5 }, tendencyDeltas: { care: 7, truth: 2 }, flags: ["triage_unrepresented"], clue: "病房门口未被代言者名单", decision: "优先照看没有家属代言的病人", consequence: "床位分配更难解释，却让几个人第一次被写进了值班护士真正会寻找的名单。" }),
    ],
  },
  {
    id: "p3-night-watch",
    chapterId: "part-3",
    sceneId: "p3-summer",
    title: "夜班脚步的缺口",
    location: "sanitation",
    description: "夜班队伍每天都少一个人，却没有人愿意承认轮班表已经失效。",
    body: "你可以跟着队伍走一圈，或者留在卫生处把缺席的人数补进报表。一个决定看见人的疲惫，另一个决定让城市看见缺口。",
    choices: [
      choice({ id: "invest-night-follow", label: "跟随夜班走完一条路线", description: "用一次行动点换取对实际风险的直接观察。", deltas: { resources: -3, epidemic: -2, solidarity: 5 }, relationshipDeltas: { tarrou: 6 }, flags: ["night_route_followed"], clue: "夜班实际路线记录", decision: "跟随卫生队完成夜班路线", consequence: "你发现最慢的不是车辆，而是每次停下来等待一个没人认识的地址。路线表开始有了人的重量。", requires: [{ type: "relationship", npcId: "tarrou", min: 0, label: "需要塔鲁允许你进入夜班路线" }] }),
      choice({ id: "invest-night-report", label: "留在办公室核对缺席人数", description: "把连续缺席和可能的感染风险写进正式报表。", deltas: { trust: 3, honesty: 6, resources: 2 }, relationshipDeltas: { grand: 4 }, flags: ["night_absence_reported"], decision: "核对卫生队缺席并写入报表", consequence: "你没有看见那条街，但第二天的调度员看见了队伍已经少了几双手。" }),
    ],
  },
  {
    id: "p3-dispatch-route",
    chapterId: "part-3",
    sceneId: "p3-dispatch",
    title: "两条街，一辆车",
    location: "sanitation",
    description: "一辆车只能先去一个街区，另一条街必须等待。",
    body: "一边是病例更多的街区，一边是没有正式病例但不断有人敲门的街区。数字和声音同时要求你现在作出选择。",
    choices: [
      choice({ id: "invest-route-cases", label: "先去病例最多的街区", description: "优先压低已确认的疫情压力。", deltas: { epidemic: -4, resources: -5, trust: -2 }, tendencyDeltas: { order: 4 }, flags: ["route_cases_first"], decision: "把车辆先派往病例最多的街区", consequence: "确认的数字得到处理，另一条街却学会了：没有进入表格的痛苦必须等得更久。" }),
      choice({ id: "invest-route-doors", label: "先去不断敲门的街区", description: "把尚未被统计的人纳入调查范围。", deltas: { epidemic: 1, resources: -4, solidarity: 7, trust: 4 }, tendencyDeltas: { care: 6, truth: 4 }, flags: ["route_doors_first"], clue: "未进入病例统计的求助地址", decision: "把车辆先派往未登记的求助街区", consequence: "已确认的病例暂时等待，但新的地址终于不再只是传闻。" }),
    ],
  },
  {
    id: "p4-paneloux-notes",
    chapterId: "part-4",
    sceneId: "p4-panel",
    title: "讲稿边缘的修改",
    location: "radio",
    description: "帕纳卢的讲稿里写着抽象的灾难，却没有任何一个人的名字。",
    body: "他把纸摊开，允许你指出一处需要重新面对的地方。你可以要求他写下具体事实，也可以保护他的语言不被现场打断。",
    choices: [
      choice({ id: "invest-sermon-names", label: "要求讲稿面对具体的人", description: "把一名病人、一名志愿者和一份记录放进公开语言。", deltas: { trust: 5, solidarity: 5, honesty: 5 }, tendencyDeltas: { truth: 5, care: 5 }, relationshipDeltas: { paneloux: 7 }, flags: ["sermon_named_people"], clue: "帕纳卢讲稿的具体修订", decision: "让公开讲稿面对具体的人", consequence: "讲稿变得更难朗读，却终于无法把痛苦藏在抽象词语后面。" }),
      choice({ id: "invest-sermon-protect", label: "保留原有措辞，只补充行动指引", description: "不让公开讲话变成新的争论，把重点放在可执行的安排上。", deltas: { resources: 3, trust: -2, honesty: -2 }, tendencyDeltas: { order: 5 }, flags: ["sermon_action_only"], decision: "保留讲稿措辞并补充行动指引", consequence: "广播更容易被听懂，也更容易让人以为事情已经被解释完毕。" }),
    ],
  },
  {
    id: "p4-cemetery-register",
    chapterId: "part-4",
    sceneId: "p4-lantern",
    title: "墓园登记册的另一份来源",
    location: "cemetery",
    description: "墓园里有一份没有盖章的登记册，记录了官方名单之外的人。",
    body: "这份登记册不能直接替代正式档案，却可能让几条无名记录彼此相认。你要决定是把它带进档案室，还是让它留在家属手里。",
    choices: [
      choice({ id: "invest-cemetery-merge", label: "与正式名单逐项核对", description: "接受误差和争执，把两个系统放在同一张桌上。", deltas: { honesty: 7, trust: 4, resources: -3 }, tendencyDeltas: { truth: 7, care: 4 }, flags: ["cemetery_register_merged"], clue: "墓园登记册与正式名单的差异", decision: "核对墓园登记册与正式名单", consequence: "几处错误被发现，几处新的名字也被保留下来。记录变得不整齐，却更接近活着的人记得的样子。", requires: [{ type: "relationship", npcId: "grand", min: 5, label: "需要格朗愿意协助核对格式" }] }),
      choice({ id: "invest-cemetery-private", label: "把副本交给家属保存", description: "不让私人姓名立刻进入行政流程。", deltas: { solidarity: 5, resources: 2, trust: -1 }, tendencyDeltas: { care: 6, freedom: 4 }, flags: ["cemetery_register_private"], decision: "把墓园登记册副本交给家属保存", consequence: "名字暂时没有进入公共系统，却没有被唯一的一份行政表格决定它是否存在。" }),
    ],
  },
  {
    id: "p5-warehouse-recovery",
    chapterId: "part-5",
    sceneId: "p5-recede",
    title: "恢复期仓库",
    location: "ward",
    description: "疫情压力下降后，仓库里剩下的物资和临时病历都等待被重新分类。",
    body: "恢复不是把东西放回原处。每一箱物资都带着它曾经被谁等待、被谁拒绝、又被谁留下的痕迹。",
    choices: [
      choice({ id: "invest-recovery-inventory", label: "保留一份完整的使用清单", description: "记录哪些资源真正被送到过病房。", deltas: { honesty: 6, trust: 5, resources: -2 }, tendencyDeltas: { truth: 6, order: 3 }, flags: ["recovery_inventory"], clue: "恢复期物资使用清单", decision: "保留恢复期物资使用清单", consequence: "城市恢复得更慢一点，却知道下一次危机不能再从一张空白表格开始。" }),
      choice({ id: "invest-recovery-clear", label: "尽快清空临时仓库", description: "让城市看起来已经回到正常生活。", deltas: { resources: 5, trust: -4, honesty: -5 }, tendencyDeltas: { order: 6 }, flags: ["recovery_cleared"], decision: "尽快清空恢复期临时仓库", consequence: "空间很快恢复原样，没人再被迫直视那些没有得到回答的申请。" }),
    ],
  },
];

export function getInvestigationEvents(sceneId: string) { return investigationEvents.filter((event) => event.sceneId === sceneId); }
