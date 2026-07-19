import { npcRelationKey } from "@/lib/npc-relations";
import type { InterludeChoice, InterludeDefinition, NpcId } from "@/lib/types";

const relation = (left: NpcId, right: NpcId, trust = 0, tension = 0) => ({
  [npcRelationKey(left, right)]: { trust, tension },
});

const choice = (input: InterludeChoice) => input;

export const orlanInterludes: InterludeDefinition[] = [
  {
    id: "interlude-diagnosis",
    day: 4,
    chapterId: "part-1",
    title: "病例还没有名字",
    eyebrow: "群像插曲 / 诊所",
    location: "clinic",
    summary: "里厄和卡斯泰尔在一张尚未归档的病例表前争论：现在是保留不确定，还是先按最坏的可能组织行动。你在门边听见了这场争论。",
    participants: ["rieux", "castel"],
    tier: "core",
    beats: [
      { speaker: "卡斯泰尔", npcId: "castel", text: "如果我们等到名字足够准确，病房可能已经没有空床了。" },
      { speaker: "里厄", npcId: "rieux", text: "先行动并不等于先宣布结论，但每一项行动都必须留下依据。" },
    ],
    choices: [
      choice({ id: "diagnosis-record", label: "把病例按最高风险记录", description: "允许不确定性留在档案里，但先为行动建立共同依据。", consequence: "两人接受了同一份暂时不完整的记录。卡斯泰尔开始把你的整理当成临床判断的一部分。", relationshipDeltas: { castel: 1, rieux: 1 }, npcRelationDeltas: relation("rieux", "castel", 5, -2), flags: ["interlude_diagnosis_record"], memory: "你在诊所把未确诊病例按最高风险记录，里厄和卡斯泰尔因此共享了一份不完整但可行动的判断。" }),
      choice({ id: "diagnosis-wait", label: "等第二份证据再归档", description: "避免过早扩大恐慌，但让第一批行动继续承担猜测的风险。", consequence: "病例暂时没有被公开命名。卡斯泰尔接受了等待，却开始单独保留自己的临床笔记。", relationshipDeltas: { castel: -1 }, npcRelationDeltas: relation("rieux", "castel", -3, 4), flags: ["interlude_diagnosis_wait"], memory: "你在诊所选择等待第二份证据，里厄和卡斯泰尔之间留下了关于行动时机的分歧。" }),
    ],
  },
  {
    id: "interlude-sanitary-squads",
    day: 6,
    chapterId: "part-1",
    title: "谁来承担下一班",
    eyebrow: "群像插曲 / 病房准备室",
    location: "sanitation",
    summary: "塔鲁把一张空白轮班表推到里厄面前。队伍还没有正式成立，但每个人都已经知道，下一班会有人被要求继续留下。",
    participants: ["rieux", "tarrou"],
    tier: "core",
    beats: [
      { speaker: "塔鲁", npcId: "tarrou", text: "如果一支队伍只能靠最不愿意拒绝的人运转，它迟早会把那个人也变成损耗。" },
      { speaker: "里厄", npcId: "rieux", text: "我需要一支能今晚行动的队伍，也需要知道它明天还能不能行动。" },
    ],
    choices: [
      choice({ id: "squads-boundary", label: "先写下休息和替班边界", description: "允许一条路线暂时空着，先证明队伍不会把人当成无限资源。", consequence: "轮班表没有填满，但塔鲁把休息和隔离第一次写进了正式安排。", deltas: { solidarity: 1, resources: -1 }, relationshipDeltas: { tarrou: 1 }, npcRelationDeltas: relation("rieux", "tarrou", 6, -2), flags: ["interlude_squads_boundary"], memory: "你在卫生队成立前支持先写清休息边界，塔鲁因此更相信里厄愿意承担组织的代价。" }),
      choice({ id: "squads-fill", label: "先把今晚的路线填满", description: "让城市先看到一支完整运转的队伍，疲惫留到之后再处理。", consequence: "今晚的地图没有空白，但塔鲁把被迫留下的人单独记在了表格边缘。", deltas: { resources: -1 }, relationshipDeltas: { tarrou: -1 }, npcRelationDeltas: relation("rieux", "tarrou", -3, 6), flags: ["interlude_squads_filled"], memory: "你在卫生队成立前优先填满路线，塔鲁记住了谁被当成了可以继续工作的那双手。" }),
    ],
  },
  {
    id: "interlude-grand-ledger",
    day: 8,
    chapterId: "part-1",
    title: "数字先经过谁的手",
    eyebrow: "群像插曲 / 广播室",
    location: "radio",
    summary: "格朗正在核对第一批统计，里厄担心数字尚不足以公开，格朗却认为不完整的数字也必须留下来源。",
    participants: ["grand", "rieux"],
    tier: "important",
    beats: [
      { speaker: "格朗", npcId: "grand", text: "我可以把没有把握的地方标出来，但不能把它们擦掉。" },
      { speaker: "里厄", npcId: "rieux", text: "一旦播出去，人们会把表格当成比病房更可靠的东西。" },
    ],
    choices: [
      choice({ id: "grand-source", label: "保留来源和空白", description: "让市民看见数字的边界，也让明天可以回头核对。", consequence: "格朗保留了原始来源。广播稿不够整齐，却留下了可复查的入口。", deltas: { honesty: 1 }, relationshipDeltas: { grand: 1 }, npcRelationDeltas: relation("rieux", "grand", 3, -1), flags: ["interlude_grand_source"], memory: "你要求格朗保留数字来源和空白，里厄开始把他的笨拙视为一种可靠。" }),
      choice({ id: "grand-smooth", label: "先把数字整理得更整齐", description: "降低公众理解的门槛，但暂时隐藏统计过程中的不确定。", consequence: "广播听起来更有秩序。格朗没有反驳，只把原始表格折好收进了抽屉。", deltas: { honesty: -1 }, relationshipDeltas: { grand: -1 }, npcRelationDeltas: relation("rieux", "grand", -2, 3), flags: ["interlude_grand_smoothed"], memory: "你让格朗先整理出整齐的数字，原始表格因此成为他与里厄之间没有公开的分歧。" }),
    ],
  },
  {
    id: "interlude-rambert-request",
    day: 11,
    chapterId: "part-2",
    title: "离城申请的门槛",
    eyebrow: "群像插曲 / 城门内侧",
    location: "gate",
    summary: "朗贝尔把离城申请递给里厄。他并不要求你保证成功，只要求你承认，留在城里不是唯一合理的选择。",
    participants: ["rambert", "rieux"],
    tier: "core",
    beats: [
      { speaker: "朗贝尔", npcId: "rambert", text: "我不是来请求你替我高尚起来的。我只是想回到本来等着我的生活。" },
      { speaker: "里厄", npcId: "rieux", text: "如果我处在你的处境，我也许会先想办法离开。" },
    ],
    choices: [
      choice({ id: "rambert-fair-process", label: "给他一条公开申请路径", description: "不保证放行，但让他的请求不必依靠某个熟人的私下判断。", consequence: "朗贝尔没有马上得到离城许可，却知道自己的请求被当成了一件可以公开讨论的事。", relationshipDeltas: { rambert: 2, rieux: 1 }, npcRelationDeltas: relation("rieux", "rambert", 5, -2), flags: ["interlude_rambert_public_request"], memory: "你为朗贝尔保留了一条公开申请路径，里厄因此没有把他的愿望当成道德缺陷。" }),
      choice({ id: "rambert-private-request", label: "替他寻找私下渠道", description: "提高离城成功的可能，但让这份帮助依赖少数人之间的信任。", consequence: "申请没有进入公开名单。朗贝尔感激你，却也知道自己欠下了一份无法公开解释的人情。", relationshipDeltas: { rambert: 2, rieux: -1 }, npcRelationDeltas: relation("rieux", "rambert", 3, 4), flags: ["interlude_rambert_private_request"], memory: "你为朗贝尔寻找私下渠道，里厄记住了你愿意在公开程序之外承担风险。" }),
    ],
  },
  {
    id: "interlude-cottard-channel",
    day: 12,
    chapterId: "part-2",
    title: "窄路上的名字",
    eyebrow: "群像插曲 / 城门下",
    location: "gate",
    summary: "科塔尔告诉朗贝尔，城门并不是唯一的出口。他说得像在介绍一条普通街道，却刻意没有提起这条路会让谁承担风险。",
    participants: ["rambert", "cottard"],
    tier: "important",
    beats: [
      { speaker: "科塔尔", npcId: "cottard", text: "每个人都有自己的门。区别只在于，你要不要知道门后面是谁收钱。" },
      { speaker: "朗贝尔", npcId: "rambert", text: "如果我走这条路，至少要知道它不会只替我一个人存在。" },
    ],
    choices: [
      choice({ id: "cottard-channel-ledger", label: "把渠道要求写成可核对的名单", description: "让这条窄路失去一点速度，换来别人也能知道如何申请。", consequence: "科塔尔不再完全控制这条路。朗贝尔得到一份不够快、却可以被追问的名单。", relationshipDeltas: { rambert: 1, cottard: -1 }, npcRelationDeltas: relation("rambert", "cottard", -2, 5), flags: ["interlude_channel_ledger"], memory: "你把科塔尔掌握的递送渠道写成名单，朗贝尔开始怀疑科塔尔究竟是在帮人还是在经营混乱。" }),
      choice({ id: "cottard-channel-secret", label: "让科塔尔继续保留名单", description: "维持渠道的速度，但接受它只能依靠私人信任运转。", consequence: "几封信更快地离开了城。朗贝尔知道，这条路的门槛也因此更难被别人看见。", relationshipDeltas: { cottard: 1, rambert: -1 }, npcRelationDeltas: relation("rambert", "cottard", 1, 4), flags: ["interlude_channel_secret"], memory: "你让科塔尔保留秘密名单，朗贝尔记住了这条路的速度建立在别人无法核对之上。" }),
    ],
  },
  {
    id: "interlude-paneloux-sermon",
    day: 13,
    chapterId: "part-2",
    title: "一句话落到谁身上",
    eyebrow: "群像插曲 / 教堂外",
    location: "radio",
    summary: "帕纳卢的第一次公开讲话正在被抄写。里厄在门外听见人们把抽象的灾难重新套回自己的家人身上。",
    participants: ["paneloux", "rieux"],
    tier: "important",
    beats: [
      { speaker: "帕纳卢", npcId: "paneloux", text: "如果城市需要一个解释，我不能只给它一张没有重量的安慰。" },
      { speaker: "里厄", npcId: "rieux", text: "解释如果不能面对病房里的具体人，就只是在替痛苦找一个更远的名字。" },
    ],
    choices: [
      choice({ id: "sermon-names", label: "要求讲话保留求助和姓名入口", description: "不替帕纳卢改写信仰，只让抽象的语言能够回到具体的人。", consequence: "帕纳卢保留了讲话的锋利，却同意让听众把名字和问题带回照护现场。", relationshipDeltas: { paneloux: 1, rieux: 1 }, npcRelationDeltas: relation("rieux", "paneloux", 3, -2), flags: ["interlude_sermon_names"], memory: "你让帕纳卢的公开语言保留一条通往具体姓名的入口，里厄因此愿意继续听他解释。" }),
      choice({ id: "sermon-distance", label: "不介入讲话的措辞", description: "让帕纳卢承担自己的语言，避免医生替信仰决定它应该如何面对城市。", consequence: "讲话按原稿完成。里厄没有公开反驳，但把其中几句话记进了自己的私人记录。", relationshipDeltas: { rieux: -1 }, npcRelationDeltas: relation("rieux", "paneloux", -2, 4), flags: ["interlude_sermon_unedited"], memory: "你没有介入帕纳卢的讲话，里厄记住了你选择让语言独自承担后果。" }),
    ],
  },
  {
    id: "interlude-rambert-stay",
    day: 14,
    chapterId: "part-2",
    title: "不能独自幸福",
    eyebrow: "群像插曲 / 诊所走廊",
    location: "clinic",
    summary: "朗贝尔的离城渠道已经出现，但他再次来到里厄面前。此刻没有人能替他把留下说成正确，也没有人能替他承受离开后的解释。",
    participants: ["rambert", "rieux"],
    tier: "core",
    beats: [
      { speaker: "朗贝尔", npcId: "rambert", text: "我本来以为只要离开这里，就能回到自己的生活。现在我开始怀疑，离开之后我还能不能只把它叫作自己的生活。" },
      { speaker: "里厄", npcId: "rieux", text: "留下不是胜利，离开也不是罪。你必须知道是哪一个决定由你自己承担。" },
    ],
    choices: [
      choice({ id: "rambert-stay", label: "请他留下参加卫生队", description: "不把留下包装成高尚，只把城市需要的人手和代价摆在他面前。", consequence: "朗贝尔决定留下。这个决定没有让封城变轻，却让他开始主动承担别人看不见的工作。", deltas: { solidarity: 1 }, relationshipDeltas: { rambert: 2, rieux: 1 }, npcRelationDeltas: relation("rieux", "rambert", 6, -3), flags: ["rambert_stayed", "interlude_rambert_stay"], memory: "你把留下的代价说清楚，朗贝尔仍然选择留下，里厄把这视为一种不需要被赞美的承担。" }),
      choice({ id: "rambert-leave", label: "支持他按申请离开", description: "承认私人生活不是公共责任的敌人，但让他承担离开之后的空缺。", consequence: "朗贝尔保留了离城的决定。里厄没有阻拦，只要求他把未完成的报道和联系人交接清楚。", deltas: { solidarity: -1 }, relationshipDeltas: { rambert: 1, rieux: 1 }, npcRelationDeltas: relation("rieux", "rambert", 2, 2), flags: ["rambert_left_by_choice", "interlude_rambert_leave"], memory: "你支持朗贝尔按申请离开，里厄记住了你没有用公共责任取消一个人的私人生活。" }),
    ],
  },
  {
    id: "interlude-otton-squads",
    day: 28,
    chapterId: "part-3",
    title: "从卷宗走进队伍",
    eyebrow: "群像插曲 / 隔离区出口",
    location: "sanitation",
    summary: "奥通结束隔离后站在卫生队名单外。他仍然习惯用法庭的语言提问，但塔鲁递给他的已经不是一份判决，而是一条今晚要走的路线。",
    participants: ["otton", "tarrou", "rieux"],
    tier: "important",
    beats: [
      { speaker: "奥通", npcId: "otton", text: "我过去只需要确认程序是否完成。现在你们要我确认的是谁还没有被照料。" },
      { speaker: "塔鲁", npcId: "tarrou", text: "路线不会让一个人立刻变得善良，但它会让他看见自己以前没有看见的地方。" },
    ],
    choices: [
      choice({ id: "otton-join", label: "让奥通先从记录和交班开始", description: "不要求他立刻成为志愿者，先让他承担一份可以被核对的工作。", consequence: "奥通加入了交班工作。他仍然生硬，却开始主动追问名单之外的人。", relationshipDeltas: { otton: 1 }, npcRelationDeltas: { ...relation("tarrou", "otton", 5, -2), ...relation("rieux", "otton", 2, -1) }, flags: ["interlude_otton_joined_squads"], memory: "你让奥通从记录和交班开始加入卫生队，塔鲁因此愿意给他一条慢慢改变的路线。" }),
      choice({ id: "otton-observe", label: "先让他旁观一轮轮班", description: "避免让一个尚未准备好的人立刻进入病房，但也让他继续站在队伍外。", consequence: "奥通没有马上加入。塔鲁把他的名字保留在候补栏，等他自己提出下一次请求。", relationshipDeltas: { otton: -1 }, npcRelationDeltas: { ...relation("tarrou", "otton", -2, 4), ...relation("rieux", "otton", 1, 1) }, flags: ["interlude_otton_observes"], memory: "你让奥通先旁观卫生队，塔鲁记住了你没有把悔意直接换算成资格。" }),
    ],
  },
  {
    id: "interlude-child-serum",
    day: 31,
    chapterId: "part-4",
    title: "一个孩子，四种记录",
    eyebrow: "群像插曲 / 病房",
    location: "ward",
    summary: "卡斯泰尔的血清已经进入病房。里厄守着病床，帕纳卢没有离开，奥通站在门边等待一个程序可以回答的问题。",
    participants: ["rieux", "castel", "paneloux", "otton"],
    tier: "core",
    beats: [
      { speaker: "卡斯泰尔", npcId: "castel", text: "我可以把剂量和反应写清楚，但这张表不能替孩子承担疼痛。" },
      { speaker: "帕纳卢", npcId: "paneloux", text: "如果我只在病房外解释它，我说的每一句话都会变得太轻。" },
      { speaker: "奥通", npcId: "otton", text: "我只想知道，他在这张表里是不是还会有名字。" },
    ],
    fixedOutcome: "孩子最终没有被血清救回。变化发生在这场死亡如何被记录，以及在场的人如何继续相处。",
    choices: [
      choice({ id: "child-clinical-record", label: "保留完整医疗记录", description: "让失败、剂量和痛苦都进入下一轮判断，不把治疗包装成奇迹。", consequence: "卡斯泰尔得到一份可以继续使用的失败记录。里厄和帕纳卢都必须面对一张没有安慰作用的表格。", deltas: { honesty: 1 }, relationshipDeltas: { castel: 1 }, npcRelationDeltas: { ...relation("rieux", "castel", 5, -2), ...relation("castel", "paneloux", 2, -1), ...relation("rieux", "otton", 2, 1) }, flags: ["interlude_child_clinical_record"], memory: "你在孩子病房坚持保留完整医疗记录，卡斯泰尔记住了你没有把失败藏在语言之后。" }),
      choice({ id: "child-family-copy", label: "给奥通保留一份副本", description: "让家属拥有一份不必经过公共解释才能成立的记忆。", consequence: "奥通拿到了副本。卡斯泰尔不反对，但要求原始剂量和反应仍留在病房档案中。", deltas: { resources: -1 }, relationshipDeltas: { otton: 2 }, npcRelationDeltas: { ...relation("rieux", "otton", 5, -2), ...relation("castel", "otton", 2, 1), ...relation("paneloux", "otton", 2, -1) }, flags: ["interlude_child_family_copy"], memory: "你让奥通保留孩子病房记录的副本，奥通第一次相信制度记录也可以不替家属说话。" }),
      choice({ id: "child-care-presence", label: "请帕纳卢留下照护", description: "不要求他解释死亡，只要求他在病床旁完成一件具体的事。", consequence: "帕纳卢留下来。里厄没有因此更相信他的解释，却看见他的语言开始被照护限制。", deltas: { solidarity: 1 }, relationshipDeltas: { paneloux: 2, rieux: 1 }, npcRelationDeltas: { ...relation("rieux", "paneloux", 5, -3), ...relation("paneloux", "otton", 4, -2) }, flags: ["interlude_child_care_presence"], memory: "你让帕纳卢留在孩子病房完成照护，里厄记住了他终于让自己的语言靠近了具体的人。" }),
    ],
  },
  {
    id: "interlude-after-child",
    day: 33,
    chapterId: "part-4",
    title: "解释之后没有答案",
    eyebrow: "群像插曲 / 病房外",
    location: "ward",
    summary: "孩子死后，里厄和帕纳卢站在同一条走廊上。一个拒绝把死亡解释成必要，另一个开始怀疑自己过去说过的每一句完整的话。",
    participants: ["rieux", "paneloux", "castel"],
    tier: "core",
    beats: [
      { speaker: "里厄", npcId: "rieux", text: "我不会接受一种把孩子的痛苦变成证明的解释。" },
      { speaker: "帕纳卢", npcId: "paneloux", text: "那我还能说什么？如果我什么都不说，留下的也许只是更大的空白。" },
      { speaker: "卡斯泰尔", npcId: "castel", text: "空白至少不会假装自己已经知道答案。" },
    ],
    choices: [
      choice({ id: "after-child-names", label: "要求他们先谈具体记录", description: "把争论从信仰和反信仰拉回孩子经历过的每一个阶段。", consequence: "帕纳卢同意先看记录。卡斯泰尔把一页失败反应交给里厄，争论因此留下了共同事实。", relationshipDeltas: { rieux: 1, paneloux: 1 }, npcRelationDeltas: { ...relation("rieux", "paneloux", 4, -2), ...relation("castel", "paneloux", 3, -2) }, flags: ["interlude_after_child_records"], memory: "你让里厄、帕纳卢和卡斯泰尔先面对孩子的具体记录，三人形成了一份不完整的共同事实。" }),
      choice({ id: "after-child-silence", label: "让沉默暂时留在病房", description: "不急着把死亡转成任何一方能够掌握的结论。", consequence: "帕纳卢没有继续解释。卡斯泰尔带走了记录，里厄把这次沉默看成一种暂时的诚实。", relationshipDeltas: { paneloux: 1 }, npcRelationDeltas: { ...relation("rieux", "paneloux", 1, -1), ...relation("castel", "paneloux", -1, 3) }, flags: ["interlude_after_child_silence"], memory: "你让孩子病房的沉默暂时保留下来，帕纳卢开始意识到不解释也可能是一种负责。" }),
    ],
  },
  {
    id: "interlude-paneloux-illness",
    day: 36,
    chapterId: "part-4",
    title: "无法归类的病人",
    eyebrow: "群像插曲 / 诊所",
    location: "clinic",
    summary: "帕纳卢发病后拒绝把自己归入一个明确类别。里厄想按病人的需要处理，帕纳卢却想先为自己的状态找到一个不会背叛信仰的名字。",
    participants: ["paneloux", "rieux"],
    tier: "important",
    beats: [
      { speaker: "帕纳卢", npcId: "paneloux", text: "如果我不能确定这是不是鼠疫，我就不能要求别人替我作出最后的判断。" },
      { speaker: "里厄", npcId: "rieux", text: "你可以怀疑病名，但不能因此拒绝照护。" },
    ],
    fixedNpcEffects: { paneloux: { status: "ill", note: "无法归类的病情记录仍在等待结论。" } },
    choices: [
      choice({ id: "paneloux-treatment", label: "按病人的需要收治", description: "先提供照护，再把诊断的不确定写入记录。", consequence: "帕纳卢接受了照护。里厄没有得到信仰上的回答，却保住了医生对病人的责任。", deltas: { resources: -1 }, relationshipDeltas: { paneloux: 1 }, npcRelationDeltas: relation("rieux", "paneloux", 4, -2), flags: ["interlude_paneloux_treated"], memory: "你让帕纳卢按病人的需要接受照护，里厄记住了你没有让诊断的不确定成为拒绝帮助的理由。" }),
      choice({ id: "paneloux-refusal", label: "尊重他暂不接受收治", description: "让帕纳卢承担自己的拒绝，同时保留一条可以回到病房的路。", consequence: "帕纳卢没有立即住院。里厄留下了复查时间，卡斯泰尔则把这份拒绝写进了观察表。", relationshipDeltas: { paneloux: -1 }, npcRelationDeltas: relation("rieux", "paneloux", -2, 5), flags: ["interlude_paneloux_refused"], memory: "你尊重帕纳卢暂不收治的决定，里厄记住了你没有用强制治疗代替他的最后选择。" }),
    ],
  },
  {
    id: "interlude-cottard-profit",
    day: 39,
    chapterId: "part-4",
    title: "混乱中的账本",
    eyebrow: "群像插曲 / 港口仓库",
    location: "port",
    summary: "格朗发现药品流向和公开配给对不上。科塔尔没有否认自己从混乱中获得了好处，只要求大家承认，城市也曾经需要他掌握的渠道。",
    participants: ["cottard", "grand", "rieux"],
    tier: "important",
    beats: [
      { speaker: "科塔尔", npcId: "cottard", text: "你们现在才开始讨厌我，是因为现在终于有时间计算我赚了多少。" },
      { speaker: "格朗", npcId: "grand", text: "账本不能证明一个人是什么，但至少能证明一箱药去了哪里。" },
      { speaker: "里厄", npcId: "rieux", text: "承认渠道存在，不等于承认谁有权从它获利。" },
    ],
    choices: [
      choice({ id: "cottard-audit", label: "给科塔尔一次逐项解释的机会", description: "先固定证据，再决定是否公开指认，避免让追查变成新的传闻。", consequence: "科塔尔没有变得可信，但他的说法留下了几处可以继续核对的矛盾。", relationshipDeltas: { grand: 1, cottard: -1 }, npcRelationDeltas: { ...relation("grand", "cottard", -3, 5), ...relation("rieux", "cottard", -2, 3) }, flags: ["interlude_cottard_audited"], memory: "你让科塔尔解释药品账目，格朗记住了你把追查建立在可核对的矛盾上。" }),
      choice({ id: "cottard-publish", label: "立即把账本交给公开记录", description: "让城市知道谁曾从混乱获利，但承担证据尚不完整的风险。", consequence: "账本进入公开记录。科塔尔开始把你们视为会在疫情结束后继续追问的人。", relationshipDeltas: { cottard: -2, grand: 1 }, npcRelationDeltas: { ...relation("grand", "cottard", -2, 6), ...relation("rieux", "cottard", -3, 4) }, flags: ["interlude_cottard_published"], memory: "你把科塔尔的账本交给公开记录，科塔尔记住了混乱并不会自动抹去获利的责任。" }),
    ],
  },
  {
    id: "interlude-tarrou-final",
    day: 40,
    chapterId: "part-4",
    title: "最后一班之前",
    eyebrow: "群像插曲 / 里厄家中",
    location: "apartment",
    summary: "塔鲁已经病得很重，但仍然要求里厄谈论卫生队下一班的安排。两个人都知道，谈论工作有时是为了不必先谈论死亡。",
    participants: ["rieux", "tarrou"],
    tier: "core",
    beats: [
      { speaker: "塔鲁", npcId: "tarrou", text: "我不想让你把我写成一个最后终于证明了什么的人。" },
      { speaker: "里厄", npcId: "rieux", text: "我也没有能力替任何人证明什么。我只能尽量不让你被一张表格替代。" },
    ],
    fixedOutcome: "塔鲁不会被简单地从死亡线上救回。玩家能影响的是里厄如何陪伴、记录和记住这段关系。",
    fixedNpcEffects: { tarrou: { status: "dead", note: "塔鲁在疫情后段离世，卫生队记录保留了他的名字。" } },
    choices: [
      choice({ id: "tarrou-memory", label: "保留塔鲁的私人记录", description: "让他不只作为卫生队的组织者被记住，也作为一个曾经犹豫和承担的人被记住。", consequence: "里厄把塔鲁的私人记录和轮班表放在一起。两种记录没有互相替代。", relationshipDeltas: { tarrou: 1, rieux: 1 }, npcRelationDeltas: relation("rieux", "tarrou", 6, -3), flags: ["interlude_tarrou_private_memory"], memory: "你保留了塔鲁的私人记录，里厄把这段关系记成共同承担，而不是一份成功的证明。" }),
      choice({ id: "tarrou-roster", label: "先完成最后一张交班表", description: "让下一班知道哪些路线未完成，也让塔鲁的工作真正交给别人继续。", consequence: "交班表完成了。塔鲁没有被浪漫化成不可替代的人，队伍因此有机会继续。", relationshipDeltas: { tarrou: 1 }, npcRelationDeltas: relation("rieux", "tarrou", 4, -1), flags: ["interlude_tarrou_roster"], memory: "你和塔鲁完成最后一张交班表，里厄记住了把工作交给后来者也是一种告别。" }),
    ],
  },
  {
    id: "interlude-grand-recovery",
    day: 44,
    chapterId: "part-5",
    title: "一句话终于写完",
    eyebrow: "群像插曲 / 档案室",
    location: "hall",
    summary: "疫情开始退潮，格朗回到桌前。他仍然没有写完那篇小说，却把一张张真实姓名和日期整理成了可以交给后来人的记录。",
    participants: ["grand", "rieux"],
    tier: "supplement",
    beats: [
      { speaker: "格朗", npcId: "grand", text: "我以前总想把一句话写到不能再修改。现在我只希望它能让下一个人找到原来的那一页。" },
      { speaker: "里厄", npcId: "rieux", text: "那就先把它写下来。完整不是记录开始的条件。" },
    ],
    choices: [
      choice({ id: "grand-names", label: "先整理姓名和日期", description: "让档案先对具体的人负责，而不是等待一句完美的总结。", consequence: "格朗放下了那句迟迟没有完成的开头，先把姓名和日期逐项核对。", relationshipDeltas: { grand: 1 }, npcRelationDeltas: relation("rieux", "grand", 2, -1), flags: ["interlude_grand_names"], memory: "你让格朗先整理姓名和日期，他开始把记录看成对具体的人负责，而不是写给完美句子的练习。" }),
      choice({ id: "grand-sentence", label: "陪他继续修改那句话", description: "保留一个普通人对日常生活的执着，不让疫情占据他全部的语言。", consequence: "格朗继续修改那句话。档案晚了一点完成，却没有失去一个人对日常生活的坚持。", relationshipDeltas: { grand: 1 }, npcRelationDeltas: relation("rieux", "grand", 1, -1), flags: ["interlude_grand_sentence"], memory: "你陪格朗继续修改那句话，里厄记住了记录之外仍然存在普通人的生活。" }),
    ],
  },
  {
    id: "interlude-reopening-ledger",
    day: 49,
    chapterId: "part-5",
    title: "门打开之后",
    eyebrow: "群像插曲 / 城门与档案室",
    location: "gate",
    summary: "城门即将重新开放。科塔尔知道追查会重新开始，格朗担心统计会把缺失的人抹平，里厄则准备把最后一页写成一个没有保证的结尾。",
    participants: ["rieux", "grand", "cottard", "otton"],
    tier: "supplement",
    beats: [
      { speaker: "科塔尔", npcId: "cottard", text: "你们终于要把城市还给那些从来没有被关在里面的人了。那我呢？" },
      { speaker: "格朗", npcId: "grand", text: "重新开放不等于重新统计。少掉的名字还在少掉。" },
      { speaker: "里厄", npcId: "rieux", text: "这份记录不能保证下一次灾难不会来，只能保证我们没有假装它从未发生。" },
    ],
    choices: [
      choice({ id: "reopening-audit", label: "保留独立复核和缺失名单", description: "让开放和追查同时开始，不让恢复的轻松遮住仍未解释的空白。", consequence: "城门按计划打开，格朗和奥通保留了一份可以继续追问的名单，科塔尔的账目没有被自动结案。", deltas: { honesty: 1 }, relationshipDeltas: { grand: 1, otton: 1, cottard: -1 }, npcRelationDeltas: { ...relation("rieux", "grand", 2, -1), ...relation("grand", "cottard", -2, 3), ...relation("rieux", "otton", 2, -1) }, flags: ["interlude_reopening_audit", "post_crisis_review"], memory: "你让城门开放与独立复核同时发生，后来的人仍能找到疫情中被遗漏的名字和责任。" }),
      choice({ id: "reopening-close", label: "先让城市恢复日常", description: "减少重新开放时的冲突，把追查和缺失留到以后再处理。", consequence: "城门开放得更顺利。几份账目和名单被暂时封存，城市获得了轻松，也失去了一部分追问的时间。", deltas: { honesty: -1 }, relationshipDeltas: { cottard: 1 }, npcRelationDeltas: { ...relation("rieux", "grand", -1, 3), ...relation("grand", "cottard", 1, 4) }, flags: ["interlude_reopening_quiet"], memory: "你让城市先恢复日常，科塔尔记住了有些责任会在喧闹的重新开放中暂时失去声音。" }),
    ],
  },
];

export const interludeById = Object.fromEntries(orlanInterludes.map((interlude) => [interlude.id, interlude])) as Record<string, InterludeDefinition>;
export const interludeByDay = Object.fromEntries(orlanInterludes.map((interlude) => [interlude.day, interlude])) as Record<number, InterludeDefinition>;

export function getInterludeForDay(day: number, completedInterludes: string[]) {
  const interlude = interludeByDay[day];
  return interlude && !completedInterludes.includes(interlude.id) ? interlude : undefined;
}

