import type { SceneDefinition } from "@/lib/types";

const choice = (input: SceneDefinition["choices"][number]) => input;

/**
 * The source material covers more than one hundred calendar days. These bridge
 * scenes turn the long intervals between the anchor scenes into playable
 * narrative beats without pretending that every beat is a literal day.
 */
export const subactScenes: Record<string, SceneDefinition> = {
  "p1-ward-prep": {
    id: "p1-ward-prep", chapterId: "part-1", date: "第一部 · 4月16日—17日 / 夜间", chapter: "第一部 / 过渡记录", title: "诊所开始备床", location: "clinic", eyebrow: "里厄诊所 · 夜间交班",
    body: "第二个高热病例还没有一个足够稳妥的名称，诊所却已经必须为更多人腾出位置。卡斯泰尔把空床、缺药和可用的隔离布帘写在同一张纸上；里厄则要求先把下一班会遇到的风险写清楚。\n\n你可以先把有限的空间留给最可能需要急救的人，也可以先让诊所对所有来求助的人开放登记。前者更有效率，后者更不容易让某个名字在门外消失。",
    dialogue: { speaker: "卡斯泰尔", npcId: "castel", text: "我们没有足够的床，但可以先决定不让哪一种混乱占用它们。" },
    choices: [
      choice({ id: "ward-prep-triage", label: "先按急救风险预留床位", description: "接受有人必须等待，把最紧急的照护位置先固定下来。", deltas: { epidemic: -2, resources: -3, trust: -2 }, tendencyDeltas: { care: 7, order: 6 }, relationshipDeltas: { castel: 6, rieux: 3 }, flags: ["clinic_beds_prepared"], clue: "诊所首份预留床位表", decision: "按急救风险预留诊所床位", consequence: "床位表不讨人喜欢，却让下一班知道哪些位置不能被临时占用。诊所第一次用一张表承认了资源确实有限。", nextScene: "p1-townhall", actionCost: 1 }),
      choice({ id: "ward-prep-open", label: "先开放登记，再现场分流", description: "让所有来求助的人先留下姓名和症状，避免门口形成无名的队伍。", deltas: { trust: 5, solidarity: 4, resources: -5, epidemic: 2 }, tendencyDeltas: { care: 7, truth: 3 }, relationshipDeltas: { castel: 3, rieux: 2 }, flags: ["clinic_open_register"], decision: "开放诊所登记并现场分流", consequence: "候诊室变得拥挤，但每个人至少拿到了一张写有时间的纸。混乱没有消失，却变得可以被追问。", nextScene: "p1-townhall", actionCost: 1 }),
    ],
  },
  "p1-first-night": {
    id: "p1-first-night", chapterId: "part-1", date: "第一部 · 4月17日 / 深夜", chapter: "第一部 / 过渡记录", title: "第一夜的交接", location: "ward", eyebrow: "临时病房 · 23:50",
    body: "通告已经发出，城市仍然听得见市场收摊和港口装卸的声音。临时病房里，第一班工作人员把几张不完整的病历推给下一班：有的地址写错了，有的联系人只有一个姓，有的床位已经被口头承诺给了还没有到达的人。\n\n你可以把夜班交接压缩成几句结论，也可以花时间把不确定的部分逐一标出。前者能让人尽快休息，后者则会让明天少一点猜测。",
    dialogue: { speaker: "里厄", npcId: "rieux", text: "今晚最重要的不是写出一个名字，而是让下一班知道哪些地方还不能确定。" },
    choices: [
      choice({ id: "first-night-brief", label: "用结论快速交班", description: "先让疲惫的工作人员离开，把没有答案的问题留到明天。", deltas: { resources: 3, trust: -3, epidemic: 4, honesty: -3 }, tendencyDeltas: { order: 5, truth: -5 }, relationshipDeltas: { rieux: -3 }, flags: ["night_handover_short"], decision: "用结论压缩第一夜交接", consequence: "灯很快熄灭了几盏。第二天有人必须重新询问同样的问题，因为交接表没有留下那些空白。", nextScene: "p2-gates", actionCost: 1 }),
      choice({ id: "first-night-record", label: "把不确定之处逐项标出", description: "牺牲一点休息时间，让下一班知道哪些事实尚待核对。", deltas: { honesty: 6, trust: 3, resources: -3, epidemic: -1 }, tendencyDeltas: { truth: 7, care: 3 }, relationshipDeltas: { rieux: 6, grand: 2 }, flags: ["night_handover_kept"], clue: "第一夜未决事项交接表", decision: "逐项记录第一夜的未决事项", consequence: "交接表比人更晚合上。它没有解决任何病例，却让第二天的第一项工作不必从猜测开始。", nextScene: "p2-gates", actionCost: 1 }),
    ],
  },
  "p2-ward-admission": {
    id: "p2-ward-admission", chapterId: "part-2", date: "第二部 · 封城第2周—第3周", chapter: "第二部 / 过渡记录", title: "病房门口的登记", location: "ward", eyebrow: "隔离病房 · 午后",
    body: "封城以后，病房门口多了一张登记桌。进来的人要留下姓名、住址和最后一次接触的时间；没有家属的人则常常只能说出一个街区。登记员希望把表格做得更短，里厄坚持保留那些看似琐碎的字段。\n\n你需要决定这张表首先服务于速度，还是服务于之后寻找一个人的能力。两种选择都会影响今晚的床位和明天的回访。",
    dialogue: { speaker: "里厄", npcId: "rieux", text: "一个人不该因为说不出完整的地址，就变成病房里没有来处的人。" },
    choices: [
      choice({ id: "ward-admission-short", label: "采用最短登记表", description: "减少排队，让病人尽快进入观察和治疗。", deltas: { resources: 4, epidemic: 2, honesty: -3, solidarity: -2 }, tendencyDeltas: { order: 6, care: -3 }, relationshipDeltas: { rieux: -3 }, flags: ["ward_fast_register"], decision: "采用最短病房登记表", consequence: "门口的队伍缩短了。几天后，回访人员却发现一部分地址和联系人无法再被准确还原。", nextScene: "p2-ward", actionCost: 1 }),
      choice({ id: "ward-admission-complete", label: "保留联系人和最后接触时间", description: "让登记同时成为后续追踪和通知家属的起点。", deltas: { resources: -4, honesty: 6, solidarity: 5, epidemic: -1 }, tendencyDeltas: { truth: 6, care: 5 }, relationshipDeltas: { rieux: 5, grand: 3 }, flags: ["ward_contact_register"], clue: "病房联系人与接触时间表", decision: "保留病房联系人和接触时间", consequence: "登记变慢了，但病房里的名字开始拥有来处。下一班可以从一条具体的线索继续，而不是重新向整座城市发问。", nextScene: "p2-ward", actionCost: 1 }),
    ],
  },
  "p2-lockdown-routine": {
    id: "p2-lockdown-routine", chapterId: "part-2", date: "第二部 · 封城第8周", chapter: "第二部 / 过渡记录", title: "封锁成为日常以后", location: "gate", eyebrow: "城门内侧 · 傍晚",
    body: "封锁已经持续到人们不再每天谈论它。城门岗亭里，新的申请和旧的拒绝叠在同一只盒子里；市场开始适应缩短的营业时间，隔离区则把每天的广播当作一种钟声。\n\n朗贝尔仍然在等待，格朗仍在整理名单。你可以把这段漫长的等待写成秩序已经建立，也可以留下那些没有被秩序安置的人。",
    dialogue: { speaker: "朗贝尔", npcId: "rambert", text: "最难的不是门关上的那一天，是大家开始把门关着当成理所当然以后。" },
    choices: [
      choice({ id: "lockdown-routine-normalize", label: "把封锁流程固定成日常规程", description: "减少临时争执，让每个岗位都知道下一步该做什么。", deltas: { resources: 5, trust: 2, solidarity: -3, honesty: -2 }, tendencyDeltas: { order: 8 }, relationshipDeltas: { rambert: -4, grand: 3 }, flags: ["lockdown_routine_recorded"], decision: "把封锁流程固定为日常规程", consequence: "岗亭里的动作变得熟练。熟练带来安全感，也让那些不符合表格的人更难被看见。", nextScene: "p3-summer", actionCost: 1 }),
      choice({ id: "lockdown-routine-review", label: "每周公开复核例外申请", description: "让封锁不只是一套自动拒绝的流程，保留重新说明处境的机会。", deltas: { trust: 6, solidarity: 6, resources: -4, honesty: 5 }, tendencyDeltas: { freedom: 6, truth: 5 }, relationshipDeltas: { rambert: 7, grand: 2 }, flags: ["lockdown_exceptions_reviewed"], clue: "封锁例外申请复核表", decision: "公开复核封锁期间的例外申请", consequence: "城门的队伍更长了，但申请人知道自己的处境至少会被重新读一遍，而不是在一枚印章下结束。", nextScene: "p3-summer", actionCost: 2 }),
    ],
  },
  "p3-night-route": {
    id: "p3-night-route", chapterId: "part-3", date: "第三部 · 盛夏第3周—第4周", chapter: "第三部 / 过渡记录", title: "夜里还有多少条路线", location: "sanitation", eyebrow: "卫生队调度室 · 01:40",
    body: "志愿队扩大以后，地图上的路线开始互相重叠。白天的调度表看起来没有空白，到了夜里却总有一条街等不到车辆。塔鲁把两份路线图摊在桌上：一份优先保护已有登记的街区，另一份专门寻找尚未进入登记的人。\n\n你可以选择让队伍先守住已知的数字，也可以让他们去接近那些还没有数字的人。两条路线都需要更多人，而城市并没有更多人。",
    dialogue: { speaker: "塔鲁", npcId: "tarrou", text: "一张没有标记的街区不等于没有人。它只说明我们还没有走到那里。" },
    choices: [
      choice({ id: "night-route-known", label: "先守住已登记街区", description: "让已有病历和隔离安排不在夜里断掉。", deltas: { epidemic: -3, resources: -3, trust: 2 }, tendencyDeltas: { order: 6, care: 3 }, relationshipDeltas: { tarrou: 3, rieux: 2 }, flags: ["night_route_known"], decision: "优先守住已登记街区", consequence: "已知路线得到稳定照料，漏报的街区却继续留在地图边缘。塔鲁把那片空白折进了自己的口袋。", nextScene: "p3-quarantine", actionCost: 1 }),
      choice({ id: "night-route-unknown", label: "把一支小队派去未登记街区", description: "承认未知本身就是一种风险，先去寻找还没有名字的人。", deltas: { epidemic: -1, resources: -6, solidarity: 8, trust: 4 }, tendencyDeltas: { care: 8, truth: 5 }, relationshipDeltas: { tarrou: 8 }, flags: ["night_route_unknown"], clue: "未登记街区的第一份回报", decision: "派队伍寻找未登记街区", consequence: "天亮前，地图上多了几个地址和更多需要复查的名字。队伍更累了，但城市的危险不再只由已有记录决定。", nextScene: "p3-quarantine", actionCost: 2 }),
    ],
  },
  "p3-boundary-settlement": {
    id: "p3-boundary-settlement", chapterId: "part-3", date: "第三部 · 盛夏末 / 交班", chapter: "第三部 / 过渡记录", title: "谁有资格停下来", location: "sanitation", eyebrow: "卫生办公室 · 黄昏",
    body: "志愿队终于有了一套可以执行的交班表，但它也带来新的争执：有人认为连续工作的人应该优先休息，有人担心休息会让某个街区失去保护。塔鲁不再试图把争论压回去，他要求每个人说出自己还能承担什么、不能再承担什么。\n\n这是一次关于边界的决定。城市需要行动，但如果行动只能靠不断消耗同一批人维持，它就已经在制造下一次崩溃。",
    dialogue: { speaker: "塔鲁", npcId: "tarrou", text: "真正的队伍不是永远有人往前走，而是有人可以说‘我到这里为止’，别人也会接住。" },
    choices: [
      choice({ id: "boundary-enforce", label: "把休息和隔离写成硬规则", description: "允许路线出现短暂空档，也不让发热者继续承担任务。", deltas: { resources: -4, epidemic: -2, solidarity: 8, trust: 3 }, tendencyDeltas: { care: 9, order: 3 }, relationshipDeltas: { tarrou: 8, rieux: 2 }, flags: ["boundary_agreed"], decision: "把志愿队休息与隔离写成硬规则", consequence: "地图上出现几块暂时无人覆盖的区域，但队伍第一次知道，保护别人不等于放弃保护自己。", nextScene: "p4-panel", actionCost: 1 }),
      choice({ id: "boundary-flex", label: "保留临时调度的弹性", description: "让现场负责人根据当晚的风险决定谁继续留下。", deltas: { resources: 3, epidemic: 5, solidarity: -5, trust: -2 }, tendencyDeltas: { order: 4, care: -5 }, relationshipDeltas: { tarrou: -7 }, flags: ["boundary_flexible"], decision: "保留志愿队临时调度弹性", consequence: "今晚的空档被补上了，疲惫也被悄悄推迟。几天后，交班表上出现了更多需要别人替写的名字。", nextScene: "p4-panel", actionCost: 1 }),
    ],
  },
  "p4-otton-hearing": {
    id: "p4-otton-hearing", chapterId: "part-4", date: "第四部 · 秋深第2周", chapter: "第四部 / 过渡记录", title: "法官不再只问程序", location: "ward", eyebrow: "病房外的长椅 · 午后",
    body: "奥通法官的儿子病倒以后，他仍然试图用判决书的语气询问病房里发生了什么。里厄没有阻止他看记录，只把每一项程序后面的人名、等待和无法保证的结果都留在纸上。\n\n你可以把这次谈话整理成一份冷静的医疗说明，也可以让奥通先听见病房里那些无法被程序替代的细节。你不知道哪一种更能帮助他，也不能保证它会改变任何结局。",
    dialogue: { speaker: "奥通", npcId: "otton", text: "我以前只需要知道程序是否被遵守。现在有人告诉我，程序之外还有一个孩子。" },
    choices: [
      choice({ id: "otton-hearing-procedure", label: "先说明程序和治疗步骤", description: "给奥通一份清楚、可核对、不替结果做保证的说明。", deltas: { trust: 3, honesty: 5, resources: -1 }, tendencyDeltas: { order: 6, truth: 4 }, relationshipDeltas: { otton: 6, rieux: 2 }, flags: ["otton_hearing_procedure"], decision: "向奥通说明治疗程序和边界", consequence: "奥通逐条询问，终于承认有些问题没有可以签字的答案。说明没有安慰他，却让他知道自己正在面对什么。", nextScene: "p4-tarrou", actionCost: 1 }),
      choice({ id: "otton-hearing-person", label: "先读出病房里的具体经历", description: "让他先听见孩子如何等待、呼吸和被照料，而不是先听见一串程序。", deltas: { solidarity: 7, honesty: 7, trust: -2, resources: -2 }, tendencyDeltas: { care: 9, truth: 6 }, relationshipDeltas: { otton: 10, rieux: 3 }, flags: ["otton_hearing_record"], clue: "奥通听取的病房见证", decision: "让奥通先听见孩子的具体经历", consequence: "奥通没有再追问哪条规则允许这一切。他把那几页纸带走，第一次要求把病房里的名字而不是案号写进自己的记录。", nextScene: "p4-tarrou", actionCost: 2 }),
    ],
  },
  "p4-aftershock": {
    id: "p4-aftershock", chapterId: "part-4", date: "第四部 · 秋深第5周", chapter: "第四部 / 过渡记录", title: "讲话之后，夜班继续", location: "ward", eyebrow: "夜班交接室 · 23:15",
    body: "公开讲话结束后，城市没有因此获得一个统一的答案。病房依旧需要换药，卫生队依旧要处理新的发热，广播室则收到更多带着名字的质问。帕纳卢的声音被人记住，也被人要求承担后果。\n\n你可以把讲话当作一个已经完成的公共事件，也可以把它接回夜班的具体工作里。前者更容易让城市恢复秩序，后者则会让解释继续受到行动检验。",
    dialogue: { speaker: "帕纳卢", npcId: "paneloux", text: "如果一句话不能让人更愿意照料眼前的人，它至少应该承认自己的不足。" },
    choices: [
      choice({ id: "aftershock-speech", label: "把讲话整理成正式文稿", description: "留下清楚的观点和责任边界，避免后续传播只剩一句口号。", deltas: { honesty: 4, trust: 2, resources: 2 }, tendencyDeltas: { order: 5, truth: 3 }, relationshipDeltas: { paneloux: 5, grand: 3 }, flags: ["speech_archived"], decision: "把公开讲话整理成正式文稿", consequence: "文稿进入档案，城市获得了一份可以反复核对的解释。它仍然无法回答所有痛苦，却不再任由传闻替它改写。", nextScene: "p5-recede", actionCost: 1 }),
      choice({ id: "aftershock-ward", label: "让讲话之后的人回到病房", description: "把公共表达转成一班具体的照护，让语言接受行动检验。", deltas: { solidarity: 6, epidemic: -2, resources: -4, trust: 3 }, tendencyDeltas: { care: 8, truth: 4 }, relationshipDeltas: { paneloux: 7, rieux: 3 }, flags: ["aftershock_review"], decision: "让讲话之后的人回到病房照护", consequence: "帕纳卢在夜班里学会了少说一句、多做一步。第二天的广播仍然需要准备，但病房里多了一双愿意留下的手。", nextScene: "p5-recede", actionCost: 1 }),
    ],
  },
  "p5-family-return": {
    id: "p5-family-return", chapterId: "part-5", date: "第五部 · 冬初第2周", chapter: "第五部 / 过渡记录", title: "回城的人先寻找谁", location: "gate", eyebrow: "重新开放的城门 · 上午",
    body: "城门开始允许有限的人员进出，第一批回到城市的人没有先去市场，而是拿着旧地址寻找家属。名单、病历和失踪报告彼此对不上，格朗不得不把几份已经归档的记录重新摊开。\n\n重新开放让城市恢复流动，也让被封锁期间延迟的告别一起到来。你可以先恢复通行速度，也可以先让回城的人获得一条寻找和核对的路径。",
    dialogue: { speaker: "格朗", npcId: "grand", text: "城门打开以后，最先回来的是问题。名字会比货物更早要求我们解释。" },
    choices: [
      choice({ id: "family-return-flow", label: "先恢复通行，再补做核对", description: "让城市尽快恢复流动，避免开放本身被新的队伍堵住。", deltas: { resources: 5, trust: -3, honesty: -3, epidemic: 2 }, tendencyDeltas: { order: 6, freedom: 3 }, relationshipDeltas: { grand: -2, rambert: 2 }, flags: ["return_flow_first"], decision: "先恢复通行再补做家属核对", consequence: "城门前的队伍缩短了。几份寻找家属的申请却被推迟，开放的第一天因此显得比实际更轻松。", nextScene: "p5-opening", actionCost: 1 }),
      choice({ id: "family-return-contact", label: "先为家属设立核对窗口", description: "让姓名、地址和病房记录在重新开放的第一批人之间重新接上。", deltas: { trust: 5, solidarity: 7, honesty: 6, resources: -5 }, tendencyDeltas: { care: 7, truth: 6 }, relationshipDeltas: { grand: 7, rambert: 3 }, flags: ["family_return_contact"], clue: "重新开放后的家属核对窗口", decision: "先设立重新开放后的家属核对窗口", consequence: "通行速度慢了一些，但几个人终于知道该先去哪里寻找答案。城门不再只是通过和拒绝的地方，也成为重新接上关系的入口。", nextScene: "p5-opening", actionCost: 1 }),
    ],
  },
  "p5-oversight": {
    id: "p5-oversight", chapterId: "part-5", date: "第五部 · 冬末第3天", chapter: "第五部 / 过渡记录", title: "退潮后的复核窗口", location: "hall", eyebrow: "市政档案室 · 16:20",
    body: "病例数字下降以后，市政厅开始清理桌面。有人建议把临时登记、例外申请和物资账目全部封存，等城市真正恢复以后再说；也有人担心，正是这段“以后”会让最不愿被追问的部分消失。\n\n你需要决定危机结束后，城市还愿意为复核保留多少空间。没有人会因为今天多一张表而立刻获救，但下一次异常出现时，别人会从哪里开始判断，取决于现在留下什么。",
    dialogue: { speaker: "格朗", npcId: "grand", text: "档案不是为了证明我们当时总是正确，而是为了让后来的人看见我们在哪里迟疑过。" },
    choices: [
      choice({ id: "oversight-close", label: "按程序封存临时档案", description: "让工作人员回到正常行政节奏，避免旧争议持续拖住恢复。", deltas: { resources: 4, trust: -4, honesty: -4 }, tendencyDeltas: { order: 7, truth: -4 }, relationshipDeltas: { grand: -5 }, flags: ["oversight_closed"], decision: "按程序封存临时档案", consequence: "纸箱被封上，桌面很快恢复整洁。没人再为旧账争论，旧账也因此更难被重新打开。", nextScene: "p5-final-ledger", actionCost: 1 }),
      choice({ id: "oversight-keep", label: "保留独立复核窗口", description: "让名单、物资和开放决定在恢复后仍能被具体追问。", deltas: { honesty: 6, trust: 5, resources: -3, solidarity: 2 }, tendencyDeltas: { truth: 8, freedom: 3 }, relationshipDeltas: { grand: 8, castel: 2 }, flags: ["oversight_kept"], clue: "退潮后的独立复核窗口", decision: "保留危机后的独立复核窗口", consequence: "城市少了一点“终于翻篇”的轻松，却为错误留下了被指出的位置。格朗把窗口的钥匙交给下一班。", nextScene: "p5-final-ledger", actionCost: 1 }),
    ],
  },
  "p5-final-ledger": {
    id: "p5-final-ledger", chapterId: "part-5", date: "第五部 · 冬末最后一班", chapter: "第五部 / 过渡记录", title: "最后一页不是结论", location: "hall", eyebrow: "公共档案室 · 夜间",
    body: "最后一班整理档案时，桌上同时放着三种东西：统计数字、没有被统计完整的名字，以及每个人在不同时间做过的选择。里厄不愿意把它们装订成一个“胜利”的结论，格朗则坚持至少要留下下一次可以继续填写的字段。\n\n你可以把记录收束成一份漂亮的总结，也可以承认这座城市只是暂时走出了最危险的阶段。最后一页如何写，会决定这场经历被记成一段结束，还是一项需要继续承担的责任。",
    dialogue: { speaker: "里厄", npcId: "rieux", text: "我们能做的不是保证灾难不会回来，而是让它回来时，城市不必从遗忘开始。" },
    choices: [
      choice({ id: "final-ledger-summary", label: "写下已经恢复的秩序", description: "把重新开放、物资恢复和病例下降整理成一份清楚的总结。", deltas: { trust: 3, resources: 3, honesty: -2 }, tendencyDeltas: { order: 7 }, relationshipDeltas: { grand: 2, rieux: 1 }, flags: ["final_ledger_summary"], decision: "把恢复后的秩序写成总结", consequence: "总结读起来完整而安静。它让城市更容易向前走，也把那些尚未解决的问题压到了纸页底部。", nextScene: "p5-epilogue", actionCost: 1 }),
      choice({ id: "final-ledger-open", label: "为下一次异常留下开放字段", description: "同时记录恢复、损失和仍然无法解释的空白。", deltas: { honesty: 8, solidarity: 5, trust: 2, resources: -2 }, tendencyDeltas: { truth: 9, care: 5 }, relationshipDeltas: { rieux: 7, grand: 7, castel: 3 }, flags: ["final_ledger_complete"], clue: "留有开放字段的最后一页", decision: "为下一次异常留下开放字段", consequence: "最后一页没有宣布永远安全。它留下了姓名、时间、未知和下一次复核的位置，像一扇不该被锁死的门。", nextScene: "p5-epilogue", actionCost: 2 }),
    ],
  },
};
