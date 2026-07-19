import type { ChoiceDefinition, EndingDefinition, LocationId, SceneDefinition, SceneId } from "@/lib/types";

export const locations: Array<{
  id: LocationId;
  name: string;
  shortName: string;
  description: string;
  coordinate: { left: string; top: string };
}> = [
  { id: "apartment", name: "圣马克公寓", shortName: "公寓", description: "第一份异常记录从这里开始。", coordinate: { left: "20%", top: "31%" } },
  { id: "clinic", name: "里厄诊所", shortName: "诊所", description: "消毒水、病历和无法命名的高热。", coordinate: { left: "61%", top: "52%" } },
  { id: "hall", name: "奥兰市政厅", shortName: "市政厅", description: "秩序、账本与一扇不愿打开的门。", coordinate: { left: "78%", top: "24%" } },
];

const openingChoices: ChoiceDefinition[] = [
  {
    id: "opening-report",
    label: "立即提交异常报告",
    description: "把死鼠的时间、位置和状态写进当天的正式档案。",
    deltas: { trust: 5, honesty: 10 },
    clue: "第一份异常动物死亡报告",
    decision: "公开记录死鼠异常",
    consequence: "这可能制造不安，但也使异常首次进入正式档案。报告被盖上红色收件章，里厄诊所收到了一份副本。",
    unlocks: ["clinic"],
  },
  {
    id: "opening-doctor",
    label: "先联系医生，暂不公开",
    description: "将样本送往里厄诊所，等待一份更接近事实的判断。",
    deltas: { resources: 5, rieuxRelation: 10, honesty: 3 },
    clue: "送往诊所的死鼠样本",
    decision: "进行内部医学核实",
    consequence: "城市继续保持平静，但平静可能是准备，也可能是迟疑。样本被装进旧铁盒，随一名骑车的勤务员出发。",
    unlocks: ["clinic"],
  },
  {
    id: "opening-clean",
    label: "按照普通卫生事件处理",
    description: "让管理员清洗楼道，不为这件小事留下正式记录。",
    deltas: { trust: -5, epidemic: 5, honesty: -10 },
    decision: "未记录最初异常",
    consequence: "楼道被清洗，档案中没有留下记录，但当天其他街区出现更多死鼠。水迹顺着台阶流下去，像一条被擦掉的线索。",
    unlocks: ["clinic"],
  },
];

const clinicChoices: ChoiceDefinition[] = [
  {
    id: "clinic-expand",
    label: "支持里厄扩大调查",
    description: "让诊所把有限的人手和车辆投入更多街区。",
    deltas: { resources: -8, trust: 5, rieuxRelation: 10, honesty: 5 },
    clue: "第一例异常发热病例",
    decision: "支持扩大公共卫生调查",
    consequence: "几辆本就疲惫的车被重新调度。代价立刻可见，但更多病人的名字进入了同一份表格。",
    unlocks: ["hall"],
  },
  {
    id: "clinic-wait",
    label: "要求等待实验结果",
    description: "先把样本送检，等名称和证据都足够准确再行动。",
    deltas: { resources: 3, epidemic: 5, rieuxRelation: -5 },
    clue: "尚未确认的病例",
    decision: "等待实验结果再行动",
    consequence: "试管被放进保温箱。等待让物资多留了一点余量，也让这名病人的发热又向前走了一步。",
    unlocks: ["hall"],
  },
  {
    id: "clinic-language",
    label: "要求里厄不要使用传染病相关措辞",
    description: "暂时避开最容易引发恐慌的词，让报告停留在‘不明发热’。",
    deltas: { trust: -5, epidemic: 8, rieuxRelation: -10, honesty: -5 },
    decision: "淡化病例风险措辞",
    consequence: "里厄没有争辩，只把笔放在桌边。报告里少了一个词，病人的呼吸却没有因此变得轻松。",
    unlocks: ["hall"],
  },
];

const hallChoices: ChoiceDefinition[] = [
  {
    id: "hall-publish",
    label: "建议立即公开风险并启动应急措施",
    description: "把已知的不完整事实交给市民，同时调动医院、交通与物资。",
    deltas: { trust: 15, resources: -15, solidarity: 10, honesty: 10, epidemic: -5 },
    decision: "公开风险并启动应急措施",
    consequence: "会议纪要被当场分成两份：一份送往广播台，一份送往医院。城市会听见警报，也终于拥有了准备的时间。",
  },
  {
    id: "hall-prepare",
    label: "建议内部准备，暂缓公开",
    description: "先悄悄调配病床和物资，把未确认的消息留在会议室内。",
    deltas: { resources: 5, trust: -3, epidemic: 5, honesty: 2 },
    decision: "内部准备，暂缓公开",
    consequence: "仓库收到一张没有抬头的调拨单。有人已经开始准备，但街上的人仍按原来的速度走路。",
  },
  {
    id: "hall-order",
    label: "支持维持正常秩序",
    description: "以证据不足为由，暂时维持商业、运输和公共活动。",
    deltas: { trust: -10, resources: 8, epidemic: 15, honesty: -10 },
    decision: "支持维持正常秩序",
    consequence: "窗外的电车照常经过。会议记录写着‘暂不扩大影响’，而看不见的传播沿着人群继续移动。",
  },
];

export const scenes: Record<SceneId, SceneDefinition> = {
  opening: {
    id: "opening",
    date: "4月16日 · 清晨",
    chapter: "第一日 / 记录一",
    title: "楼道里的死鼠",
    location: "apartment",
    eyebrow: "圣马克公寓 · 07:10",
    body: "电话接通时，管理员的声音还带着睡意。他说圣马克公寓的三楼楼道里躺着一只死鼠，嘴角有暗红色的痕迹。管理员认为这不过是孩子们的恶作剧，清扫工也已经拿来了水桶。\n\n可在电话那头，住户们正隔着门交换猜测。有人说昨夜听见墙里有抓挠声，有人说附近的面包店也看见过同样的东西。你负责把城市里不值得被记住的小事，整理成一份可供别人判断的记录。今天早上，笔尖落下之前，城市还没有被宣布为危险。",
    dialogue: { speaker: "管理员", text: "如果只是死鼠，就别把它写得像一场灾难。可要是它不是呢？" },
    choices: openingChoices,
  },
  clinic: {
    id: "clinic",
    date: "4月16日 · 上午",
    chapter: "第一日 / 记录二",
    title: "诊所里没有合适的词",
    location: "clinic",
    eyebrow: "里厄诊所 · 10:35",
    body: "里厄诊所比街道安静。候诊室的长椅坐满了人，却没有谁愿意先承认自己在害怕。里厄医生正在给一名年轻工人测量体温：高热、虚弱，颈侧的淋巴结异常肿胀。\n\n他没有把病因写死，只在病历边缘画了一个小小的问号。可他也清楚，等一个漂亮的名称出现之前，病人的痛苦不会停在原地。你把从公寓带来的记录放到桌上，纸上的时间、位置和症状第一次被放在同一个房间里。",
    dialogue: { speaker: "里厄", text: "我还不能确认它是什么。但我能确认，应该先去找更多这样的病例。" },
    choices: clinicChoices,
  },
  hall: {
    id: "hall",
    date: "4月16日 · 黄昏",
    chapter: "第一日 / 记录三",
    title: "一扇不愿打开的门",
    location: "hall",
    eyebrow: "奥兰市政厅 · 18:20",
    body: "市政厅的会议室有很高的窗。夕阳照在长桌上，照亮了账本里关于运输、旅馆和港口的数字。官员们反复强调证据不足：一只死鼠、一名高热病人，还不足以让城市为一个尚未被命名的危险停下来。\n\n里厄站在窗边，手里仍捏着那张病历。他没有提高声音，只说医院需要时间、床位和清楚的告知。你的记录被推到桌面中央，前两处地点留下的痕迹，决定了这场争论究竟像提醒，像准备，还是像一场已经太迟的解释。",
    dialogue: { speaker: "市政官员", text: "我们需要保护城市的日常。恐慌本身，也可能成为另一种灾难。" },
    choices: hallChoices,
  },
};

export function getSceneBody(sceneId: SceneId, clues: string[]) {
  if (sceneId !== "hall") return scenes[sceneId].body;
  if (clues.length >= 2) {
    return "市政厅的会议室有很高的窗。夕阳照在长桌上，照亮了账本里关于运输、旅馆和港口的数字。你带来的报告不再只有一条线：公寓的异常死亡、诊所里未被命名的高热，以及几名住户口述的相似症状，正在同一页纸上彼此靠近。\n\n官员们仍强调证据不足，也担心公开消息会让商店停摆、港口失去秩序。里厄站在窗边，手里捏着病历，只说医院需要时间、床位和清楚的告知。你的记录被推到桌面中央，这座城市要先保护自己的平静，还是先承认平静正在裂开。";
  }
  return scenes.hall.body;
}

export const endings: Record<"early" | "silent" | "late", EndingDefinition> = {
  early: {
    title: "过早的警报",
    subtitle: "真相先于恐慌抵达",
    narration: "广播在夜里播出风险提示。第二天清晨，商店门口出现了抢购的人群，港口的货车也放慢了速度；城市并没有因此保持体面，却没有让医院在完全无准备的状态下迎接更多病人。你写下的报告被抄送给了几个陌生部门。警报或许太早，但至少没有晚到只能成为追悼。",
    evaluation: "你让事实先获得了位置，也让城市承担了听见事实的代价。",
    seal: "已公开",
  },
  silent: {
    title: "沉默中的准备",
    subtitle: "表面平静，内部开始移动",
    narration: "市面上没有出现大规模恐慌。少数医务人员在夜班交接时交换眼神，仓库悄悄清点了口罩、床单和药品，几张没有抬头的调拨单在城市里流动。公众仍不知道危险正在靠近，而你也明白，准备是一件需要时间的事，沉默同样会消耗时间。",
    evaluation: "你保住了一部分行动空间，却把判断的重量留给了尚未被告知的人。",
    seal: "内部存档",
  },
  late: {
    title: "迟来的真相",
    subtitle: "秩序保住了外表，却失去了准备",
    narration: "城市没有立刻恐慌。电车继续运行，商店照常开门，会议记录里反复出现‘暂不扩大影响’。可异常已经沿着街区和人群扩散。当更多病人出现，真相终于无法被压在档案底部，城市才发现自己失去的不是平静，而是本可以用于准备的那几天。",
    evaluation: "你保护了秩序的外形，却让事实在最需要被看见时变得迟钝。",
    seal: "迟到记录",
  },
};

export function getLocationName(id: LocationId) {
  return locations.find((location) => location.id === id)?.name ?? "未知地点";
}
