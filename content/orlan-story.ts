import type { ChoiceDefinition, LocationId, SceneDefinition, SceneId } from "@/lib/types";

export const storyLocations: Array<{
  id: LocationId;
  name: string;
  shortName: string;
  description: string;
  coordinate: { left: string; top: string };
}> = [
  { id: "apartment", name: "圣马克公寓", shortName: "公寓", description: "第一份异常记录从这里开始。", coordinate: { left: "17%", top: "26%" } },
  { id: "clinic", name: "里厄诊所", shortName: "诊所", description: "消毒水、病历和无法命名的高热。", coordinate: { left: "48%", top: "48%" } },
  { id: "hall", name: "奥兰市政厅", shortName: "市政厅", description: "秩序、账本与一扇不愿打开的门。", coordinate: { left: "76%", top: "20%" } },
  { id: "gate", name: "城市北门", shortName: "城门", description: "一条路被封住，另一条路也没有真正打开。", coordinate: { left: "86%", top: "53%" } },
  { id: "ward", name: "隔离病房", shortName: "病房", description: "夜班、床位与一张张没有时间写完的表。", coordinate: { left: "37%", top: "69%" } },
  { id: "stadium", name: "临时隔离区", shortName: "隔离区", description: "看台下的床位和广播里的每日数字。", coordinate: { left: "69%", top: "72%" } },
  { id: "port", name: "奥兰港口", shortName: "港口", description: "货船停在水面，城市却不再拥有远方。", coordinate: { left: "9%", top: "77%" } },
  { id: "cemetery", name: "城外墓园", shortName: "墓园", description: "名字被一遍遍核对，仍然有人没有被记住。", coordinate: { left: "19%", top: "57%" } },
  { id: "sanitation", name: "卫生办公室", shortName: "卫生处", description: "志愿队、消毒车和一摞摞临时表格。", coordinate: { left: "51%", top: "19%" } },
  { id: "radio", name: "广播室", shortName: "广播室", description: "把事实说出去，也要承受它在城市里回响。", coordinate: { left: "90%", top: "29%" } },
];

const openingChoices: ChoiceDefinition[] = [
  { id: "opening-report", label: "立即提交异常报告", description: "把死鼠的时间、位置和状态写进当天的正式档案。", deltas: { trust: 5, honesty: 10 }, relationshipDeltas: { rieux: 3 }, clue: "第一份异常动物死亡报告", decision: "公开记录死鼠异常", consequence: "这可能制造不安，但也使异常首次进入正式档案。报告被盖上红色收件章，里厄诊所收到了一份副本。", unlocks: ["clinic"], nextScene: "p1-clinic" },
  { id: "opening-doctor", label: "先联系医生，暂不公开", description: "将样本送往里厄诊所，等待一份更接近事实的判断。", deltas: { resources: 5, rieuxRelation: 10, honesty: 3 }, relationshipDeltas: { rieux: 10 }, clue: "送往诊所的死鼠样本", decision: "进行内部医学核实", consequence: "城市继续保持平静，但平静可能是准备，也可能是迟疑。样本被装进旧铁盒，随一名骑车的勤务员出发。", unlocks: ["clinic"], nextScene: "p1-clinic" },
  { id: "opening-clean", label: "按照普通卫生事件处理", description: "让管理员清洗楼道，不为这件小事留下正式记录。", deltas: { trust: -5, epidemic: 5, honesty: -10 }, relationshipDeltas: { rieux: -2 }, decision: "未记录最初异常", consequence: "楼道被清洗，档案中没有留下记录，但当天其他街区出现更多死鼠。水迹顺着台阶流下去，像一条被擦掉的线索。", unlocks: ["clinic"], nextScene: "p1-clinic" },
];

const clinicChoices: ChoiceDefinition[] = [
  { id: "clinic-expand", label: "支持里厄扩大调查", description: "让诊所把有限的人手和车辆投入更多街区。", deltas: { resources: -8, trust: 5, rieuxRelation: 10, honesty: 5 }, relationshipDeltas: { rieux: 10 }, clue: "第一例异常发热病例", decision: "支持扩大公共卫生调查", consequence: "几辆本就疲惫的车被重新调度。代价立刻可见，但更多病人的名字进入了同一份表格。", unlocks: ["hall"], nextScene: "p1-townhall" },
  { id: "clinic-wait", label: "要求等待实验结果", description: "先把样本送检，等名称和证据都足够准确再行动。", deltas: { resources: 3, epidemic: 5, rieuxRelation: -5 }, relationshipDeltas: { rieux: -5 }, clue: "尚未确认的病例", decision: "等待实验结果再行动", consequence: "试管被放进保温箱。等待让物资多留了一点余量，也让这名病人的发热又向前走了一步。", unlocks: ["hall"], nextScene: "p1-townhall" },
  { id: "clinic-language", label: "要求里厄不要使用传染病相关措辞", description: "暂时避开最容易引发恐慌的词，让报告停留在‘不明发热’。", deltas: { trust: -5, epidemic: 8, rieuxRelation: -10, honesty: -5 }, relationshipDeltas: { rieux: -10 }, decision: "淡化病例风险措辞", consequence: "里厄没有争辩，只把笔放在桌边。报告里少了一个词，病人的呼吸却没有因此变得轻松。", unlocks: ["hall"], nextScene: "p1-townhall" },
];

const townhallChoices: ChoiceDefinition[] = [
  { id: "hall-publish", label: "建议立即公开风险并启动应急措施", description: "把已知的不完整事实交给市民，同时调动医院、交通与物资。", deltas: { trust: 15, resources: -15, solidarity: 10, honesty: 10, epidemic: -5 }, decision: "公开风险并启动应急措施", consequence: "会议纪要被当场分成两份：一份送往广播台，一份送往医院。城市会听见警报，也终于拥有了准备的时间。", unlocks: ["gate"], nextScene: "p2-gates" },
  { id: "hall-prepare", label: "建议内部准备，暂缓公开", description: "先悄悄调配病床和物资，把未确认的消息留在会议室内。", deltas: { resources: 5, trust: -3, epidemic: 5, honesty: 2 }, decision: "内部准备，暂缓公开", consequence: "仓库收到一张没有抬头的调拨单。有人已经开始准备，但街上的人仍按原来的速度走路。", unlocks: ["gate"], nextScene: "p2-gates" },
  { id: "hall-order", label: "支持维持正常秩序", description: "以证据不足为由，暂时维持商业、运输和公共活动。", deltas: { trust: -10, resources: 8, epidemic: 15, honesty: -10 }, decision: "支持维持正常秩序", consequence: "窗外的电车照常经过。会议记录写着‘暂不扩大影响’，而看不见的传播沿着人群继续移动。", unlocks: ["gate"], nextScene: "p2-gates" },
];

const gatesChoices: ChoiceDefinition[] = [
  { id: "gates-names", label: "帮助登记被隔在城外的人", description: "把探亲者、旅客和离城者的名字写进一份临时名单。", deltas: { trust: 5, solidarity: 5, honesty: 4 }, relationshipDeltas: { rambert: 10 }, clue: "封城名单上缺失的人", decision: "替被隔离者登记姓名", consequence: "名单越来越长，纸张却越来越薄。有人至少获得了一个可以被查找的名字，而不是被城市默认为不存在。", unlocks: ["ward"], nextScene: "p2-ward" },
  { id: "gates-strict", label: "支持严格执行通行限制", description: "以防止传播为由，不为个别请求开口子。", deltas: { resources: 4, trust: -4, solidarity: -3, honesty: -2 }, decision: "支持严格执行封城命令", consequence: "城门前的争执很快结束。秩序因此变得清楚，但每一张被退回的申请都让城市内部的沉默更厚。", unlocks: ["ward"], nextScene: "p2-ward" },
  { id: "gates-channel", label: "为离城申请保留私下递送渠道", description: "不公开挑战命令，只让一小部分请求继续流动。", deltas: { trust: 2, solidarity: 3, honesty: 5, rieuxRelation: 5 }, relationshipDeltas: { rambert: 6, rieux: 5 }, clue: "私下递送的通行请求", decision: "保留一条私下递送通道", consequence: "信件被折成很小的方块，放进药品箱底。它没有改变城门，却让一段关系还保持着抵达的可能。", unlocks: ["ward"], nextScene: "p2-ward" },
];

const wardChoices: ChoiceDefinition[] = [
  { id: "ward-volunteer", label: "支持夜间卫生志愿班", description: "把记录员也编入轮班，协助消毒、转运和登记。", deltas: { resources: -8, solidarity: 8, rieuxRelation: 5 }, relationshipDeltas: { rieux: 5, tarrou: 8 }, clue: "卫生志愿队名册", decision: "加入夜间卫生志愿班", consequence: "轮班表上出现了很多不熟悉的名字。人手仍然不够，但病房门口有人开始互相叫出对方的名字。", unlocks: ["stadium"], nextScene: "p2-stadium" },
  { id: "ward-forms", label: "优先整理等待盖章的病历", description: "让行政手续先跑顺，避免混乱继续消耗物资。", deltas: { resources: 2, trust: 2, epidemic: 5 }, relationshipDeltas: { grand: 5 }, clue: "等待盖章的病历", decision: "优先整理等待盖章的病历", consequence: "纸张的顺序被理清了，病床却没有增加。每一份完整的表格都在提醒你，手续和病痛并不共享同一个速度。", unlocks: ["stadium"], nextScene: "p2-stadium" },
  { id: "ward-wait", label: "留在走廊外等待更明确的指示", description: "不主动进入病房，避免让自己成为新的负担。", deltas: { trust: -3, epidemic: 8, honesty: -3, rieuxRelation: -5 }, relationshipDeltas: { rieux: -5 }, decision: "在走廊外等待明确指示", consequence: "你听见门里不断有人走动。等候让自己安全了一点，却也让另一个人少了一只可以握住病历的手。", unlocks: ["stadium"], nextScene: "p2-stadium" },
];

const stadiumChoices: ChoiceDefinition[] = [
  { id: "stadium-facts", label: "广播每日可确认的事实", description: "公布新增病例、可用床位与仍未确认的部分。", deltas: { trust: 7, solidarity: 5, honesty: 5 }, clue: "隔离区广播稿", decision: "通过广播公开每日事实", consequence: "广播没有给出安慰性的结论，只给出数字和下一次更新的时间。市民仍会猜测，但不必只依靠猜测生活。", unlocks: ["radio"], nextScene: "p3-summer" },
  { id: "stadium-vague", label: "只播报稳定和秩序", description: "避免公布具体数字，让人们继续维持日常。", deltas: { trust: -4, epidemic: 5, honesty: -4 }, decision: "广播只保留安抚性措辞", consequence: "声音听起来平稳，床位却在另一张表上迅速减少。人们得到的是安静，不是判断所需的材料。", unlocks: ["radio"], nextScene: "p3-summer" },
  { id: "stadium-message", label: "把一封离城请求交给广播室保管", description: "不公开播放，只让这份请求进入一条可能抵达的渠道。", deltas: { solidarity: 3, honesty: 3 }, relationshipDeltas: { rambert: 10 }, clue: "被折起的离城申请", decision: "替离城者递送私人请求", consequence: "信没有被读出来，但被登记在广播室的抽屉里。公共声音之外，私人牵挂也在努力寻找出口。", unlocks: ["radio"], nextScene: "p3-summer" },
];

const summerChoices: ChoiceDefinition[] = [
  { id: "summer-names", label: "逐一记录死亡者的姓名", description: "不只统计总数，也保留每个家庭可以辨认的名字。", deltas: { honesty: 8, trust: 3, epidemic: 3 }, clue: "不完整的死亡登记", decision: "逐一记录死亡者姓名", consequence: "这份登记很慢，也不完整。它无法改变死亡，但让数字不再轻易吞没每个人曾经拥有的称呼。", unlocks: ["cemetery"], nextScene: "p3-grand" },
  { id: "summer-totals", label: "只公布汇总数字", description: "提高统计效率，避免个体信息引发更多恐慌。", deltas: { trust: 2, resources: 2, honesty: -4, epidemic: 5 }, decision: "只公布病例汇总数字", consequence: "报表很快完成，城市得到一个整齐的总数。总数便于管理，却不再告诉人们谁在其中消失。", unlocks: ["cemetery"], nextScene: "p3-grand" },
  { id: "summer-rounds", label: "跟随夜班进入病房", description: "把记录工作放到床边，直接确认病人的需要。", deltas: { resources: -5, solidarity: 6, rieuxRelation: 5 }, relationshipDeltas: { rieux: 5 }, clue: "夜班脚步", decision: "跟随夜班进入病房", consequence: "夜班的脚步有自己的节奏：停下、询问、记录、再往前走。你发现许多决定并不是在办公室里完成的。", unlocks: ["cemetery"], nextScene: "p3-grand" },
];

const grandChoices: ChoiceDefinition[] = [
  { id: "grand-sentence", label: "帮助格朗完成那句迟迟写不完的话", description: "让他把反复修改的句子先写下来，而不是等到完美。", deltas: { solidarity: 5, honesty: 3 }, relationshipDeltas: { grand: 10 }, clue: "写到一半的句子", decision: "帮助格朗完成未完的句子", consequence: "句子终于被放到纸上，仍然不够漂亮，却比一直停在脑中更接近一个可以被看见的事实。", unlocks: ["sanitation"], nextScene: "p3-volunteers" },
  { id: "grand-statistics", label: "请他协助整理病例统计", description: "把他对细节的耐心转向一张更大的表格。", deltas: { resources: 3, honesty: 3, epidemic: 2 }, relationshipDeltas: { grand: 5 }, decision: "请格朗协助整理病例统计", consequence: "格朗把每一列数字都重新核对。他不擅长宏大的判断，却让一张表少了几个容易被忽略的错误。", unlocks: ["sanitation"], nextScene: "p3-volunteers" },
  { id: "grand-alone", label: "不打扰他，继续自己的记录", description: "承认每个人都有需要独自完成的事情。", deltas: { trust: -2, epidemic: 4 }, relationshipDeltas: { grand: -3 }, decision: "不打扰格朗的私人工作", consequence: "格朗继续低头写字。你没有知道那句话最后去了哪里，只知道它在这一晚没有进入公共档案。", unlocks: ["sanitation"], nextScene: "p3-volunteers" },
  { id: "grand-absence", label: "把带病出勤者单独列出", description: "承认前一班的代价，让下一班知道哪些空位不是自然出现的。", deltas: { honesty: 6, trust: 2, solidarity: -2, resources: -2 }, tendencyDeltas: { truth: 6, care: 2 }, relationshipDeltas: { grand: 5, tarrou: -2 }, flags: ["dispatch_cost_recorded"], clue: "发热志愿者的交接记录", decision: "把带病出勤造成的缺席单独记录", consequence: "格朗没有把缺席者归入普通流失，而是在总数旁边另列一栏。塔鲁看见那一栏后，第一次要求下一班先确认谁已经安全。", nextScene: "p3-volunteers", requires: [{ type: "flag", flag: "dispatch_pushed", label: "上一班允许发热志愿者继续工作" }], kind: "investigation" },
];

const volunteerChoices: ChoiceDefinition[] = [
  { id: "volunteer-join", label: "加入塔鲁组织的卫生志愿队", description: "把记录、搬运、消毒和夜间巡查纳入同一张轮班表。", deltas: { resources: -7, solidarity: 10, epidemic: -2 }, relationshipDeltas: { tarrou: 15 }, clue: "卫生志愿队名册", decision: "加入塔鲁组织的卫生志愿队", consequence: "志愿队没有承诺胜利，只承诺在下一班交接前把该做的事情做完。名单上出现了来自不同阶层的人。", unlocks: ["ward"], nextScene: "p4-panel" },
  { id: "volunteer-record", label: "留在卫生处做正式记录员", description: "保持行政工作的连续性，整理志愿队反馈。", deltas: { honesty: 5, trust: 3, resources: 1 }, relationshipDeltas: { tarrou: 5 }, decision: "留在卫生处维持正式记录", consequence: "你没有穿上志愿队的外衣，却让他们带回来的消息不至于在办公室门口散失。行动和记录开始互相追赶。", unlocks: ["ward"], nextScene: "p4-panel" },
  { id: "volunteer-doubt", label: "认为志愿队只是象征性的安慰", description: "把有限的人手留给更正式的机构。", deltas: { solidarity: -5, trust: -3, epidemic: 6 }, relationshipDeltas: { tarrou: -8 }, decision: "质疑卫生志愿队的意义", consequence: "塔鲁没有辩解，只把名单收回去。没有人能证明一支队伍足以改变城市，但少一支队伍的后果很快就会出现。", unlocks: ["ward"], nextScene: "p4-panel" },
];

const panelChoices: ChoiceDefinition[] = [
  { id: "panel-witness", label: "如实写下病床边发生的事", description: "不把痛苦压缩成一句‘治疗无效’，保留它的具体重量。", deltas: { honesty: 10, trust: 2, solidarity: 5 }, relationshipDeltas: { rieux: 6 }, clue: "无法被摘要的病历", decision: "如实记录病床边的痛苦", consequence: "你写得很慢，因为每一行都像在阻止一个具体的人再次变成数字。里厄没有催你，只把下一张病历递过来。", unlocks: ["cemetery"], nextScene: "p4-tarrou" },
  { id: "panel-protocol", label: "只保留流程和处置结果", description: "让病历更短、更清楚，也避免让记录员被情绪拖住。", deltas: { resources: 2, honesty: -4, solidarity: -2 }, relationshipDeltas: { rieux: -2 }, decision: "按流程压缩病历内容", consequence: "病历变得整洁，读者不必停留太久。可那段被删去的时间，仍然留在病房里，没人替它命名。", unlocks: ["cemetery"], nextScene: "p4-tarrou" },
  { id: "panel-leave", label: "离开病房，把记录留给医护人员", description: "承认自己无法承受所有现场，暂时退到门外。", deltas: { honesty: -5, epidemic: 4, rieuxRelation: -5 }, relationshipDeltas: { rieux: -5 }, decision: "离开病房暂缓现场记录", consequence: "门在身后合上。你仍然可以写下结果，却不再知道那一刻病人的手放在哪里。", unlocks: ["cemetery"], nextScene: "p4-tarrou" },
  { id: "panel-boundary", label: "把拒绝权写进病房制度", description: "既然志愿者已被允许停下，就不要让下一班再靠勇气决定谁能休息。", deltas: { trust: 4, solidarity: 5, resources: -3 }, tendencyDeltas: { care: 7, truth: 3 }, relationshipDeltas: { tarrou: 8, rieux: 2 }, flags: ["volunteer_refusal_right"], decision: "把志愿者拒绝危险班次的权利写进制度", consequence: "病房外的交班表多了一行：谁可以拒绝、谁负责复查。队伍失去一点速度，却不再把人当成可无限替换的工具。", nextScene: "p4-tarrou", requires: [{ type: "flag", flag: "volunteer_protection", label: "之前选择保护发热志愿者" }], kind: "public" },
];

const tarrouChoices: ChoiceDefinition[] = [
  { id: "tarrou-listen", label: "听完塔鲁的个人记录", description: "让他的过去和他今天的行动都被放在同一张桌上。", deltas: { honesty: 6, solidarity: 4 }, relationshipDeltas: { tarrou: 12 }, clue: "塔鲁的个人记录", decision: "听取并记录塔鲁的个人经历", consequence: "塔鲁谈到自己为什么害怕成为伤害的一部分。谈话没有结论，只让你明白，人的选择常常从更早的地方开始。", unlocks: ["cemetery"], nextScene: "p4-night" },
  { id: "tarrou-duty", label: "请他回到志愿队继续工作", description: "把私人谈话放到以后，先让城市的下一班有人接手。", deltas: { resources: 5, solidarity: 3 }, relationshipDeltas: { tarrou: 3 }, decision: "请塔鲁回到志愿队工作", consequence: "塔鲁点头。他没有因为被理解而停止工作，也没有因为工作而假装自己没有过去。", unlocks: ["cemetery"], nextScene: "p4-night" },
  { id: "tarrou-avoid", label: "避开他的私人历史", description: "只讨论名单、车辆和消毒安排。", deltas: { honesty: -3 }, relationshipDeltas: { tarrou: -5 }, decision: "避开塔鲁的私人历史", consequence: "你们把谈话维持在表格和路线之间。工作仍然进行，但有一部分人始终没有被看见。", unlocks: ["cemetery"], nextScene: "p4-night" },
];

const nightChoices: ChoiceDefinition[] = [
  { id: "night-work", label: "和里厄一起完成夜班交接", description: "继续记录床位、症状和需要被接手的病人。", deltas: { resources: -8, solidarity: 8, epidemic: -3, rieuxRelation: 10 }, relationshipDeltas: { rieux: 10 }, clue: "夜班交接表", decision: "与里厄共同完成夜班交接", consequence: "天亮前，最后一张表被推到门边。它不代表城市已经获救，只代表有人把这段夜晚交给了下一双手。", unlocks: ["port"], nextScene: "p5-recede" },
  { id: "night-rest", label: "保留体力，按时离开病房", description: "承认个人的限度，不把疲惫伪装成勇气。", deltas: { resources: 3, solidarity: -2, epidemic: 4 }, relationshipDeltas: { rieux: 2 }, decision: "保留体力并按时离开病房", consequence: "你按时离开了。第二天仍能回来，有时也是一种责任；只是今晚的记录需要由别人补上。", unlocks: ["port"], nextScene: "p5-recede" },
  { id: "night-praise", label: "请求为志愿者制作公开表扬名单", description: "让行动获得可见的认可，也让市民看见仍有人在工作。", deltas: { trust: -4, honesty: -2 }, relationshipDeltas: { rieux: -3, tarrou: -2 }, decision: "请求制作志愿者表扬名单", consequence: "名单被讨论了很久，却没有立刻解决任何一张床位的问题。行动需要被看见，但表扬不能代替下一次交接。", unlocks: ["port"], nextScene: "p5-recede" },
  { id: "night-private-copy", label: "给家属保留一份非公开副本", description: "不把私人痛苦再次推到广众面前，但也不让这段经历从世界上消失。", deltas: { honesty: 5, trust: 2, solidarity: 3, resources: -2 }, tendencyDeltas: { care: 8, freedom: 5 }, relationshipDeltas: { otton: 8, rieux: 2 }, flags: ["memory_wall_family_care"], clue: "家属保存的病房记录副本", decision: "为家属保留非公开病房副本", consequence: "奥通把副本折好放进外套。它没有进入广播，却也没有被档案柜彻底留在无人可以触及的地方。", nextScene: "p5-recede", requires: [{ type: "flag", flag: "child_private_record", label: "之前选择尊重家属意愿" }], kind: "investigation" },
];

const recedeChoices: ChoiceDefinition[] = [
  { id: "recede-record", label: "继续谨慎记录退潮迹象", description: "把好转写成趋势，而不是写成已经结束的故事。", deltas: { honesty: 6, trust: 4 }, clue: "疫情退潮的第一条记录", decision: "谨慎记录疫情退潮迹象", consequence: "数字开始向下移动，街上的人却没有立刻欢呼。你在页边注明：好转不等于免疫，明天仍然需要被观察。", unlocks: ["gate"], nextScene: "p5-opening" },
  { id: "recede-victory", label: "立即宣布城市已经恢复", description: "给疲惫的人一个明确的好消息，让商业和交通先恢复。", deltas: { trust: 6, epidemic: 3, honesty: -4 }, decision: "提前宣布疫情已经结束", consequence: "好消息比坏消息跑得更快。商店重新开门，许多人也把口罩收起来；一份仍未完成的报告被压在欢呼声下面。", unlocks: ["gate"], nextScene: "p5-opening" },
  { id: "recede-routine", label: "不改变现有防疫节奏", description: "让一切继续观察，避免新的松懈和新的恐慌。", deltas: { resources: 2, solidarity: 2 }, decision: "维持原有观察节奏", consequence: "城市没有立刻改变姿态。人们开始期待开门，但你知道，谨慎本身也需要被解释。", unlocks: ["gate"], nextScene: "p5-opening" },
  { id: "recede-ledger", label: "让科塔尔交出第二本账", description: "既然曾经利用他的渠道，就必须要求他为那条渠道留下可核对的记录。", deltas: { trust: 5, honesty: 5, resources: -2, epidemic: -1 }, tendencyDeltas: { truth: 6, order: 3 }, relationshipDeltas: { cottard: -2, grand: 3 }, flags: ["cottard_ledger_verified"], clue: "科塔尔交出的第二本账", decision: "让科塔尔交出第二本账", consequence: "科塔尔交出另一本账。它不能让之前的事变得干净，却让城市知道那些“没有记录”的药品究竟去了哪里。", nextScene: "p5-opening", requires: [{ type: "flag", flag: "cottard_informant", label: "之前与科塔尔保持私下合作" }], kind: "investigation" },
];

const reopeningChoices: ChoiceDefinition[] = [
  { id: "reopening-warn", label: "带着警告准备重新开放", description: "让城市恢复流动，同时把卫生习惯和风险记录留在公共生活里。", deltas: { trust: 8, solidarity: 8, resources: -5, honesty: 6 }, decision: "带着风险警告准备重新开放", consequence: "城门准备打开，广播没有许诺永远安全，只提醒人们继续观察、继续报告、继续照顾彼此。", unlocks: ["port"], nextScene: "p5-epilogue" },
  { id: "reopening-celebrate", label: "立即庆祝恢复正常", description: "让人们把这段漫长的隔离尽快甩在身后。", deltas: { trust: 4, resources: 4, epidemic: 7, honesty: -3 }, decision: "以庆祝迎接城市重新开放", consequence: "街道很快恢复拥挤。人们需要庆祝，但庆祝让一些人忘记，疾病从来不会因为掌声而签署离场证明。", unlocks: ["port"], nextScene: "p5-epilogue" },
  { id: "reopening-restrict", label: "继续维持限制与观察", description: "把恢复推迟一点，等待更多连续的好消息。", deltas: { trust: -6, resources: -5, solidarity: 4 }, decision: "继续维持限制与观察", consequence: "城市继续等待。有人认为你过于谨慎，也有人感谢这份迟疑；所有人都在问，平静要持续多久才算真正回来。", unlocks: ["port"], nextScene: "p5-epilogue" },
  { id: "reopening-rambert", label: "让朗贝尔先读出内部名单", description: "在城门重新打开之前，先让那些没有回来的人获得一次被说出的机会。", deltas: { trust: 5, honesty: 5, solidarity: 4, resources: -2 }, tendencyDeltas: { freedom: 8, truth: 5, care: 3 }, relationshipDeltas: { rambert: 10, grand: 3 }, flags: ["rambert_read_names"], decision: "让朗贝尔在开放前读出失踪者名单", consequence: "朗贝尔读得很慢。城门没有因此晚开，却不再能把“恢复”写成一条没有缺口的直线。", unlocks: ["radio"], nextScene: "p5-epilogue", requires: [{ type: "flag", flag: "missing_names_internal", label: "之前将失踪者名单留在内部档案" }], kind: "public" },
];

const epilogueChoices: ChoiceDefinition[] = [
  { id: "epilogue-open", label: "提醒城市：记录不能因为开门而结束", description: "把这场灾难留下的经验放进下一次公共决定中。", deltas: { trust: 10, honesty: 10, solidarity: 8, epidemic: -4 }, decision: "提醒城市保持开放的公共记录", consequence: "城门打开了，档案没有合上。你把最后一页留出空白，因为没有人能保证历史只来一次。", nextScene: null },
  { id: "epilogue-close", label: "把档案归档，尽快回到日常", description: "让城市从一份沉重的记录中解脱出来。", deltas: { resources: 5, trust: -2, honesty: -3 }, decision: "将疫情档案正式封存", consequence: "文件被装入箱子，街上的声音逐渐恢复。箱子没有消失，只是被放到了更难打开的地方。", nextScene: null },
  { id: "epilogue-safe", label: "宣布奥兰已经安全", description: "用一句明确的结论结束漫长的不确定。", deltas: { trust: -8, epidemic: 10, honesty: -8 }, decision: "宣布城市已经完全安全", consequence: "人们终于得到了一句简单的话。可在城市最安静的角落，仍有一只看不见的耳朵贴着墙，等待下一次抓挠声。", nextScene: null },
  { id: "epilogue-audit", label: "把独立复核窗口写进城市条例", description: "让疫情后的复核不只是一次善意，而是下一次决定必须留下的位置。", deltas: { trust: 8, honesty: 8, solidarity: 4, epidemic: -2 }, tendencyDeltas: { truth: 8, order: 5 }, relationshipDeltas: { grand: 5, rieux: 3 }, flags: ["public_review_charter"], decision: "把独立复核窗口写进城市条例", consequence: "最后一页没有被封死。条例留下一个可以重新提问的窗口，下一任记录员拿到的不是一份结论，而是一项需要继续履行的责任。", nextScene: null, requires: [{ type: "flag", flag: "post_crisis_review", label: "之前保留疫情后的独立复核窗口" }], kind: "public" },
];

export const storyScenes: Record<SceneId, SceneDefinition> = {
  "p1-rats": { id: "p1-rats", chapterId: "part-1", date: "第一部 · 4月16日 / 清晨", chapter: "第一部 / 记录一", title: "楼道里的死鼠", location: "apartment", eyebrow: "圣马克公寓 · 07:10", body: "电话接通时，管理员的声音还带着睡意。他说圣马克公寓的三楼楼道里躺着一只死鼠，嘴角有暗红色的痕迹。管理员认为这不过是孩子们的恶作剧，清扫工也已经拿来了水桶。\n\n可在电话那头，住户们正隔着门交换猜测。有人说昨夜听见墙里有抓挠声，有人说附近的面包店也看见过同样的东西。你负责把城市里不值得被记住的小事，整理成一份可供别人判断的记录。今天早上，笔尖落下之前，城市还没有被宣布为危险。", dialogue: { speaker: "管理员", text: "如果只是死鼠，就别把它写得像一场灾难。可要是它不是呢？" }, choices: openingChoices },
  "p1-clinic": { id: "p1-clinic", chapterId: "part-1", date: "第一部 · 4月16日 / 上午", chapter: "第一部 / 记录二", title: "诊所里没有合适的词", location: "clinic", eyebrow: "里厄诊所 · 10:35", body: "里厄诊所比街道安静。候诊室的长椅坐满了人，却没有谁愿意先承认自己在害怕。里厄医生正在给一名年轻工人测量体温：高热、虚弱，颈侧的淋巴结异常肿胀。\n\n他没有把病因写死，只在病历边缘画了一个小小的问号。可他也清楚，等一个漂亮的名称出现之前，病人的痛苦不会停在原地。你把从公寓带来的记录放到桌上，纸上的时间、位置和症状第一次被放在同一个房间里。", dialogue: { speaker: "里厄", text: "我还不能确认它是什么。但我能确认，应该先去找更多这样的病例。" }, choices: clinicChoices },
  "p1-townhall": { id: "p1-townhall", chapterId: "part-1", date: "第一部 · 4月16日 / 黄昏", chapter: "第一部 / 记录三", title: "一扇不愿打开的门", location: "hall", eyebrow: "奥兰市政厅 · 18:20", body: "市政厅的会议室有很高的窗。夕阳照在长桌上，照亮了账本里关于运输、旅馆和港口的数字。官员们反复强调证据不足：一只死鼠、一名高热病人，还不足以让城市为一个尚未被命名的危险停下来。\n\n里厄站在窗边，手里仍捏着那张病历。他没有提高声音，只说医院需要时间、床位和清楚的告知。你的记录被推到桌面中央，前两处地点留下的痕迹，决定了这场争论究竟像提醒，像准备，还是像一场已经太迟的解释。", dialogue: { speaker: "市政官员", text: "我们需要保护城市的日常。恐慌本身，也可能成为另一种灾难。" }, choices: townhallChoices },
  "p2-gates": { id: "p2-gates", chapterId: "part-2", date: "第二部 · 封城第1周", chapter: "第二部 / 记录四", title: "城门合上以后", location: "gate", eyebrow: "城市北门 · 09:00", body: "命令在一天之内传遍奥兰：城门关闭，出入需要新的证明。有人刚刚赶到门外，有人还在站台上等一班不会再来的车。城市第一次意识到，隔离不只是地图上的一条线，它会切断家庭、工作和每一个原本可以被解释的迟到。\n\n你被调去整理通行申请。纸上写着许多理由：探亲、看病、送货、回家。每个理由都具体到一个人的生活，却必须被压进同一枚公章的大小。", dialogue: { speaker: "朗贝尔", text: "我只想把一件已经开始的生活接回来。你们能不能替我把这句话送进去？" }, choices: gatesChoices },
  "p2-ward": { id: "p2-ward", chapterId: "part-2", date: "第二部 · 封城第3周", chapter: "第二部 / 记录五", title: "病房的夜班", location: "ward", eyebrow: "临时病房 · 23:40", body: "床位已经不再按房间分配，而是按今天还能不能腾出一张床来计算。消毒水的气味和汗味混在一起，医护人员靠交接表记住彼此尚未说完的句子。\n\n塔鲁开始组织卫生志愿队。他不承诺这支队伍能够赢，只要求每个人在下一班来之前把该擦的地面擦完，把该送的病人送到，把一张写着名字的纸放到正确的桌上。", dialogue: { speaker: "塔鲁", text: "我们不需要先证明自己会赢。先把下一件能减少伤害的事做完。" }, choices: wardChoices },
  "p2-stadium": { id: "p2-stadium", chapterId: "part-2", date: "第二部 · 封城第6周", chapter: "第二部 / 记录六", title: "隔离区的广播", location: "stadium", eyebrow: "临时隔离区 · 17:30", body: "体育场的看台下铺满了临时床位。每天傍晚，广播室都会播出一份简短通知：新增病人、空余床位、需要的物资，以及下一次消息的时间。数字从扩音器里传出去，像一群没有面孔的人在城市上空排队。\n\n有人要求把所有坏消息压低一点，免得人们把恐惧传给彼此。也有人认为，不完整的事实仍然比没有事实更接近一种共同生活。你站在麦克风旁，手里还有一封没有播放的私人请求。", dialogue: { speaker: "广播员", text: "说得太清楚，人们会害怕；说得太含糊，他们会自己编出更糟的答案。" }, choices: stadiumChoices },
  "p3-summer": { id: "p3-summer", chapterId: "part-3", date: "第三部 · 盛夏", chapter: "第三部 / 记录七", title: "热浪中的统计", location: "cemetery", eyebrow: "城外墓园 · 16:10", body: "盛夏让城市像一间没有窗的屋子。死亡数字一天天变厚，名字却越来越难以核对：有人没有家属，有人的证件留在城外，有人的亲人只在电话里说出一个不完整的姓。\n\n你开始发现，统计有两种速度。一种适合交给会议室，让人快速判断资源；另一种必须慢下来，确保某个人没有在总数里第二次消失。", dialogue: { speaker: "记录员同事", text: "总数能让他们下命令。名字能让某个人知道，自己并没有被忘掉。" }, choices: summerChoices },
  "p3-grand": { id: "p3-grand", chapterId: "part-3", date: "第三部 · 盛夏末", chapter: "第三部 / 记录八", title: "一页没有写完的句子", location: "sanitation", eyebrow: "卫生办公室 · 12:05", body: "格朗总在一张纸上改同一句话。他把一个形容词换成另一个，再把整行划掉。周围的人忙着统计病床、安排消毒车、回复家属，他却坚持认为一句话必须先被准确地写下来，才有资格离开桌面。\n\n你知道这看上去和疫情无关，却又不能说它完全无关。城市正在用数字保护自己，也正在用那些迟迟写不完的句子保持人的形状。", dialogue: { speaker: "格朗", text: "我只是想让第一句话不要辜负它要说的人。" }, choices: grandChoices },
  "p3-volunteers": { id: "p3-volunteers", chapterId: "part-3", date: "第三部 · 秋初", chapter: "第三部 / 记录九", title: "志愿队的名单", location: "sanitation", eyebrow: "卫生办公室 · 06:45", body: "卫生志愿队的名单被钉在墙上，旁边是已经划掉的名字和临时补上的名字。有人因为病倒离开，有人因为失去亲人停了一天，又在第二天回来。没有人把这称作英雄事迹，大家只是把它称作下一班。\n\n塔鲁把工作拆得很小：运输、消毒、登记、陪护、寻找失散的人。事情越小，越能在一天结束时被确认完成；确认完成的事情越多，城市才不至于只剩下一句空泛的坚持。", dialogue: { speaker: "塔鲁", text: "一支队伍的意义，不在于它听起来多么动人，而在于它是否真的到过需要它的地方。" }, choices: volunteerChoices },
  "p4-panel": { id: "p4-panel", chapterId: "part-4", date: "第四部 · 秋深", chapter: "第四部 / 记录十", title: "一场被允许的痛苦", location: "ward", eyebrow: "儿科病房 · 21:15", body: "病房里出现了一个让所有人都不愿意写进表格的孩子。治疗按程序进行，药物按剂量使用，医生和护士轮流守在床边，可程序并没有因此变成保证。房间里每个人都知道某种结局正在逼近，却仍然一遍遍完成手上的动作。\n\n你拿着记录板站在床尾。把这段经历写成‘病情恶化’很容易，也很准确；可准确有时仍然不够，因为它没有告诉后来的人，一个具体的人怎样被众人共同守住，又怎样没有被守住。", dialogue: { speaker: "里厄", text: "我们能做的事不多，但少做一件，病人的处境就会更糟一点。" }, choices: panelChoices },
  "p4-tarrou": { id: "p4-tarrou", chapterId: "part-4", date: "第四部 · 深夜", chapter: "第四部 / 记录十一", title: "塔鲁的个人记录", location: "cemetery", eyebrow: "城外墓园 · 00:20", body: "夜里，塔鲁把自己的笔记摊开。他谈到年轻时见过的审判、被合法语言遮住的暴力，以及一个人如何在不知不觉间站到伤害的一边。他没有把自己放在清白的位置上，也没有把志愿队说成一条通往救赎的路。\n\n你听见远处的车声。城市还在请求更多的床位和药品，而这段谈话让你意识到，责任并不只发生在灾难最响亮的时候，也发生在一个人决定不再把伤害交给别人去承担的时刻。", dialogue: { speaker: "塔鲁", text: "我不相信有人能够永远无辜。我只想尽量不要成为下一个把痛苦推向别人的人。" }, choices: tarrouChoices },
  "p4-night": { id: "p4-night", chapterId: "part-4", date: "第四部 · 雨夜", chapter: "第四部 / 记录十二", title: "夜班交接", location: "ward", eyebrow: "临时病房 · 04:50", body: "雨落在临时病房的铁皮屋顶上，声音盖过了走廊里的脚步。里厄已经连续工作了很久，仍然在每次交接前确认同一件事：谁需要被转移，谁需要被陪护，谁的家属还没有得到消息。\n\n你把表格一张张对齐。没有人说这会改变整座城市，但每一次准确交接都让下一班的人少一点猜测，少一点迟疑，少一点因为不知道而造成的伤害。", dialogue: { speaker: "里厄", text: "我们不是在等待一个奇迹。我们只是在尽量不把今天的痛苦交给明天重复。" }, choices: nightChoices },
  "p5-recede": { id: "p5-recede", chapterId: "part-5", date: "第五部 · 冬初", chapter: "第五部 / 记录十三", title: "热度开始下降", location: "port", eyebrow: "奥兰港口 · 11:25", body: "变化先出现在最容易被忽略的地方：一张床空出来后没有立刻被占用，一辆消毒车晚了几分钟才收到调度，广播室第一次需要重新确认一条下降的曲线是否真的意味着下降。\n\n人们不敢太快高兴。过去的几个月教会他们，城市可以在一天里改变方向；一份好消息也必须经过观察、复核和下一次交接，才能获得一个稍微可靠的名字。", dialogue: { speaker: "广播员", text: "我们可以说情况在好转，但还不能把‘好转’说成‘结束’。" }, choices: recedeChoices },
  "p5-opening": { id: "p5-opening", chapterId: "part-5", date: "第五部 · 冬末", chapter: "第五部 / 记录十四", title: "城门重新打开", location: "gate", eyebrow: "城市北门 · 08:00", body: "城门前重新出现队伍。有人带着行李，有人带着已经过期的证明，有人只是站在那里确认这条路确实可以走了。商店开始准备开门，港口重新计算船期，广播室里却还保留着一份关于病例和隔离的每日表。\n\n你被要求为重新开放写一段说明。它可以很短，只说城市已经恢复；也可以更长，提醒人们恢复并不代表遗忘，公共卫生不是一道用完就能拆掉的围墙。", dialogue: { speaker: "朗贝尔", text: "我曾经只想离开。现在我想知道，留下来的人准备怎样记住这段时间。" }, choices: reopeningChoices },
  "p5-epilogue": { id: "p5-epilogue", chapterId: "part-5", date: "第五部 · 记录末页", chapter: "第五部 / 记录十五", title: "记录结束，疾病未眠", location: "port", eyebrow: "奥兰港口 · 日落", body: "城市重新拥有了人群、货物和远方。有人在拥抱，有人在清点损失，有人把临时病房的木板拆下来，也有人把那段时间里写满名字的纸悄悄保存起来。你把所有记录整理成一份编年史，却没有把最后一页写满。\n\n因为城市恢复并不意味着危险从此消失。它只意味着人们再次拥有选择：是把经历封进箱子，还是让它继续参与下一次关于责任、秩序和彼此照护的决定。", dialogue: { speaker: "里厄", text: "记录不是为了证明我们赢过什么。它是为了让下一次有人需要行动时，不必从遗忘开始。" }, choices: epilogueChoices },
};

export function getStorySceneBody(sceneId: SceneId) {
  return storyScenes[sceneId]?.body ?? storyScenes["p1-rats"].body;
}

export function getStoryLocationName(location: LocationId) {
  return storyLocations.find((item) => item.id === location)?.name ?? location;
}
