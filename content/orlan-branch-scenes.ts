import type { SceneDefinition } from "@/lib/types";

const choice = (input: SceneDefinition["choices"][number]) => input;

export const branchScenes: Record<string, SceneDefinition> = {
  "p1-public-briefing": {
    id: "p1-public-briefing", chapterId: "part-1", date: "第一部 · 当晚", chapter: "第一部 / 分支记录", title: "广播室的两份底稿", location: "radio", eyebrow: "市政广播室 · 19:10",
    body: "风险被公开以后，广播室收到两份底稿。一份把确认的事实、未知的部分和下一次更新的时间写在同一张纸上；另一份删去了最容易引发恐慌的段落，只留下‘请保持冷静’。你已经把城市推到需要解释的位置，现在还要决定解释能否承受不确定性。",
    dialogue: { speaker: "广播员", text: "如果我们只读结论，明天每个人都会用自己的猜测补上空白。" },
    choices: [
      choice({ id: "briefing-facts", label: "公开已知、未知和下一次更新时间", description: "让市民获得判断风险所需的完整边界。", deltas: { trust: 8, honesty: 7, solidarity: 4, resources: -3 }, tendencyDeltas: { truth: 8, care: 3 }, relationshipDeltas: { rieux: 4 }, flags: ["public_facts_briefing"], clue: "首份公开风险说明", decision: "公开事实、未知与更新时间", consequence: "广播没有承诺事情会很快结束，却给了市民一条可以等待和核对的时间线。", nextScene: "p1-decree", kind: "public" }),
      choice({ id: "briefing-calm", label: "只保留安抚性措辞", description: "让广播听起来稳定，避免新的恐慌抢先发生。", deltas: { trust: -5, epidemic: 7, resources: 4, honesty: -6 }, tendencyDeltas: { order: 6, truth: -5 }, flags: ["public_calm_briefing"], decision: "让广播只保留安抚性措辞", consequence: "广播室暂时安静下来，但人们没有因此更清楚地知道该观察什么。", nextScene: "p1-decree", kind: "public" }),
    ],
  },
  "p2-backchannel": {
    id: "p2-backchannel", chapterId: "part-2", date: "第二部 · 封城第1周", chapter: "第二部 / 分支记录", title: "城门下的窄路", location: "gate", eyebrow: "北门内侧 · 21:20",
    body: "你为离城申请保留的递送渠道没有改变城门，却让几个人知道信件仍可能抵达。门卫发现了药品箱底的折痕，朗贝尔则把下一封申请交到你手里。现在必须决定这条窄路是只服务于熟人，还是变成一份可以被核对的临时名单。",
    dialogue: { speaker: "朗贝尔", npcId: "rambert", text: "秘密能让一封信抵达，但不能让所有人都知道自己为什么被留下。" },
    choices: [
      choice({ id: "backchannel-register", label: "把递送请求登记为公开的临时渠道", description: "让这条路失去秘密，也让它不再只属于少数人。", deltas: { trust: 7, solidarity: 6, resources: -4, honesty: 6 }, tendencyDeltas: { freedom: 8, truth: 5 }, relationshipDeltas: { rambert: 8, rieux: 3 }, flags: ["backchannel_registered"], clue: "封城期间的临时递送名单", decision: "把私下递送渠道登记为临时公共渠道", consequence: "递送变慢了，也更容易被质疑。但每个人至少知道这条路如何申请，而不是只能等待某个熟人点头。", nextScene: "p2-letter", kind: "public" }),
      choice({ id: "backchannel-secret", label: "继续只替紧急个案递送", description: "维持速度，承担选择谁值得被帮助的隐性权力。", deltas: { resources: 2, trust: -4, solidarity: -3, honesty: -4 }, tendencyDeltas: { order: 5, freedom: -5 }, relationshipDeltas: { rambert: 4 }, flags: ["backchannel_secret"], decision: "维持少数人的秘密递送渠道", consequence: "几封信确实更快地出城了，但没有人知道下一份申请会不会拥有同样的机会。", nextScene: "p2-letter", kind: "conversation" }),
    ],
  },
  "p3-volunteer-assembly": {
    id: "p3-volunteer-assembly", chapterId: "part-3", date: "第三部 · 盛夏末", chapter: "第三部 / 分支记录", title: "志愿队第一次公开交班", location: "sanitation", eyebrow: "卫生办公室 · 20:45",
    body: "你加入志愿队以后，塔鲁把一张空白交班表放到桌上。以前的轮班靠熟人记得谁去了哪里，现在队伍已经大到必须让陌生人也能接手。你可以先保护成员的休息边界，也可以先把所有路线填满。",
    dialogue: { speaker: "塔鲁", npcId: "tarrou", text: "一张表格不是队伍，但它能证明一支队伍没有把谁悄悄丢在昨天。" },
    choices: [
      choice({ id: "assembly-rest", label: "先写清休息和隔离边界", description: "允许部分路线暂时空缺，不让志愿者被当成无限资源。", deltas: { resources: -4, epidemic: -3, solidarity: 8, trust: 4 }, tendencyDeltas: { care: 8, truth: 4 }, relationshipDeltas: { tarrou: 8 }, flags: ["volunteer_boundaries"], decision: "先为志愿队写清休息与隔离边界", consequence: "交班表没有填满，但留下来的人知道自己什么时候可以停下，队伍因此更可能走到下一周。", nextScene: "p3-night-route" }),
      choice({ id: "assembly-fill", label: "先把所有路线填满", description: "让城市今晚看起来没有一条街被放弃。", deltas: { resources: 3, epidemic: 5, solidarity: -5, trust: -2 }, tendencyDeltas: { order: 7, care: -5 }, relationshipDeltas: { tarrou: -6 }, flags: ["volunteer_filled_routes"], decision: "先把志愿队所有路线填满", consequence: "地图上没有空白，交班表上却开始出现越来越多临时替代的名字。", nextScene: "p3-night-route" }),
    ],
  },
  "p4-public-hearing": {
    id: "p4-public-hearing", chapterId: "part-4", date: "第四部 · 秋深第4周", chapter: "第四部 / 分支记录", title: "讲话之后的问题", location: "radio", eyebrow: "广播室外 · 20:00",
    body: "帕纳卢完成了公开讲话，但广播结束并不等于解释结束。门外有人带着病历来问，为什么某些名字可以被说出，另一些名字只能被留在数字里。你可以让广播室继续开放，也可以让它恢复原来的播报节奏。",
    dialogue: { speaker: "帕纳卢", npcId: "paneloux", text: "当人们带着具体的名字来提问，任何一句完整的话都必须重新承担重量。" },
    choices: [
      choice({ id: "hearing-open", label: "开放一晚公众核对与提问", description: "让广播成为双向记录，而不只是发布结论的喇叭。", deltas: { trust: 8, solidarity: 8, resources: -5, honesty: 6 }, tendencyDeltas: { care: 7, truth: 7 }, relationshipDeltas: { paneloux: 6, grand: 4 }, flags: ["public_hearing_open"], clue: "广播室公众核对记录", decision: "开放广播室进行公众核对", consequence: "争执持续到深夜，几处错误也因此被及时发现。城市没有得到整齐的答案，却多了一种共同修正的方式。", nextScene: "p4-night", kind: "public" }),
      choice({ id: "hearing-close", label: "结束提问，恢复定时播报", description: "避免错误和情绪继续扩大，让公共声音回到可控范围。", deltas: { resources: 3, trust: -5, honesty: -4 }, tendencyDeltas: { order: 6 }, flags: ["public_hearing_closed"], decision: "结束广播室公众提问", consequence: "播报重新变得整齐，但门外的问题没有因此减少，只是失去了被正式听见的时间。", nextScene: "p4-night", kind: "public" }),
    ],
  },
};
