import type { SceneDefinition } from "@/lib/types";

const choice = (input: SceneDefinition["choices"][number]) => input;

export const v1Scenes: Record<string, SceneDefinition> = {
  "p1-report": {
    id: "p1-report", chapterId: "part-1", date: "第一部 · 4月16日 / 08:20", chapter: "第一部 / 记录二", title: "盖章之前", location: "sanitation", eyebrow: "卫生处登记室 · 08:20",
    body: "第一份报告被推到登记室的窗口。纸上只有一只死鼠、一个地址和管理员不太确定的签名，远远谈不上结论。值班员提醒你，正式盖章意味着这件小事会进入所有人都能追溯的档案；不盖章，则意味着它只能留在你的私人笔记里。\n\n窗外的市场刚刚开门，搬运工把麻袋拖过石板路。城市仍按原来的速度运转，仿佛速度本身可以证明没有什么正在发生。",
    dialogue: { speaker: "格朗", npcId: "grand", text: "一份记录未必能改变事情，但没有记录，后来的人连判断从哪里开始都不知道。" },
    choices: [
      choice({ id: "report-stamp", label: "盖章并把报告送入公共档案", description: "接受一份不完整报告会带来的行政后果。", deltas: { trust: 4, honesty: 7 }, tendencyDeltas: { truth: 7, order: 2 }, relationshipDeltas: { grand: 5 }, clue: "带有正式收件章的死鼠报告", decision: "将死鼠报告盖章入档", consequence: "报告获得了编号。它没有立即引起警报，却让之后出现的每一份记录都有了可以追溯的起点。", nextScene: "p1-clinic" }),
      choice({ id: "report-drawer", label: "把报告暂存抽屉，等更多证据", description: "保持登记室的整洁，避免一份孤立记录被过度解释。", deltas: { resources: 2, trust: -2, honesty: -5 }, tendencyDeltas: { order: 5, truth: -4 }, relationshipDeltas: { grand: -3 }, flags: ["report_delayed"], decision: "暂存死鼠报告等待证据", consequence: "抽屉合上了。城市没有收到一声警报，而你知道，等待并没有让那只死鼠重新变得普通。", nextScene: "p1-clinic" }),
    ],
  },
  "p1-fever": {
    id: "p1-fever", chapterId: "part-1", date: "第一部 · 4月16日 / 13:10", chapter: "第一部 / 记录四", title: "第二个高热病人", location: "clinic", eyebrow: "里厄诊所 · 13:10",
    body: "午后，候诊室又来了一个人。他和第一名病人住在不同街区，却带着相近的高热和疲惫。里厄把两份病历并排放在桌上，要求有人回到两个街区询问接触者。\n\n卫生处只剩一辆车，司机已经连续工作了几个小时。扩大调查会消耗今天本就不多的资源；不扩大，则可以等一份更清楚的实验结果。你第一次感到，‘等待’也会占用一种看不见的资源。",
    dialogue: { speaker: "里厄", npcId: "rieux", text: "第二个相似的病例不是证明，但足够让我们去问第三个人。" },
    choices: [
      choice({ id: "fever-households", label: "把车辆派去调查两个街区", description: "先找接触者，再等待一个更漂亮的名称。", deltas: { resources: -7, trust: 5, epidemic: -2 }, tendencyDeltas: { care: 6, truth: 5 }, relationshipDeltas: { rieux: 8 }, clue: "两个街区的接触者名单", decision: "派车调查高热病人接触者", consequence: "车辆离开诊所时只带走了几张空白表格。晚上回来时，表格已经写满了名字和需要复查的地址。", nextScene: "p1-townhall" }),
      choice({ id: "fever-lab", label: "暂缓外出，先等待实验结果", description: "保留车辆和人手，避免在证据不足时制造更大的混乱。", deltas: { resources: 4, epidemic: 6, trust: -3 }, tendencyDeltas: { order: 5, truth: 2 }, relationshipDeltas: { rieux: -5 }, flags: ["lab_wait"], decision: "等待实验结果再扩大调查", consequence: "试管被送进保温箱。节省下来的车辆没有真正闲着，因为诊所很快又收到了新的来电。", nextScene: "p1-townhall" }),
    ],
  },
  "p1-decree": {
    id: "p1-decree", chapterId: "part-1", date: "第一部 · 4月16日 / 20:40", chapter: "第一部 / 记录六", title: "命令的措辞", location: "hall", eyebrow: "市政厅印刷室 · 20:40",
    body: "市政厅决定先发布一份措辞谨慎的通告。‘异常发热’、‘加强卫生’、‘避免不必要聚集’，每个词都被反复推敲，仿佛换一个词就能换一种后果。广播员在门外等着，里厄则要求通告至少说清楚市民应该报告什么。\n\n你被允许改动一行文字。这一行会成为许多人对城市状况的第一次判断。",
    dialogue: { speaker: "市政官员", text: "我们不是要隐瞒，只是不能让一个尚未确认的词先替城市作决定。" },
    choices: [
      choice({ id: "decree-clear", label: "加入可核对的症状与报告渠道", description: "让市民知道该观察什么、该向谁报告。", deltas: { trust: 8, solidarity: 4, honesty: 8 }, tendencyDeltas: { truth: 8, care: 4 }, relationshipDeltas: { grand: 3 }, flags: ["first_public_notice"], decision: "在通告中写清症状和渠道", consequence: "通告没有说出一个确定的病名，却给了市民一份可以执行的清单。恐慌没有消失，但传言少了一条独占信息的理由。", nextScene: "p2-gates" }),
      choice({ id: "decree-soft", label: "保留安抚措辞，避免提及病例", description: "先把市场和交通的日常保留下来。", deltas: { trust: -5, epidemic: 8, resources: 4 }, tendencyDeltas: { order: 6, truth: -7 }, flags: ["soft_notice"], decision: "让首份通告保持安抚语气", consequence: "广播听起来平静。人们继续买菜、装船、排队，却没有得到判断风险所需的那一部分事实。", nextScene: "p2-gates" }),
    ],
  },
  "p2-inside": {
    id: "p2-inside", chapterId: "part-2", date: "第二部 · 封城第2周", chapter: "第二部 / 记录五", title: "一封没有寄出的信", location: "gate", eyebrow: "北门通行处 · 14:30",
    body: "封城后的第二周，朗贝尔把一封信交给你。他没有请求特权，只希望有人把他正在城外等待的伴侣写进通行名单。值班官员说，所有人都在等待，不能因为一段关系改变规则。\n\n信封很薄，里面只有几行字。你可以把它送进正式程序，也可以利用一条还没有被公开的内部递送渠道。两种做法都不真正解决离开的问题，却会决定谁被允许继续请求。",
    dialogue: { speaker: "朗贝尔", npcId: "rambert", text: "我知道城里还有更严重的事，但我的生活没有因此变成一件可以取消的事。" },
    choices: [
      choice({ id: "inside-formal", label: "把信附在正式申请后面", description: "让它进入所有人都能使用的程序。", deltas: { trust: 4, honesty: 5, solidarity: 3 }, tendencyDeltas: { order: 5, freedom: 3 }, relationshipDeltas: { rambert: 5 }, clue: "封城申请中的私人信件", decision: "将朗贝尔的信附入正式申请", consequence: "申请编号变长了一位。它未必更快，却不再依靠某个熟人的善意才能被看见。", nextScene: "p2-ward" }),
      choice({ id: "inside-channel", label: "通过私下渠道替他递送", description: "让一段私人关系先获得抵达的机会。", deltas: { solidarity: 6, honesty: -2, trust: -2 }, tendencyDeltas: { freedom: 8, care: 3 }, relationshipDeltas: { rambert: 10, rieux: -2 }, clue: "私下递送的第二封信", decision: "替朗贝尔保留私下递送渠道", consequence: "信被夹进药品箱底。它没有打开城门，却让朗贝尔知道，城内仍有人把他的生活当作生活。", nextScene: "p2-ward" }),
    ],
  },
  "p2-ration": {
    id: "p2-ration", chapterId: "part-2", date: "第二部 · 封城第4周", chapter: "第二部 / 记录六", title: "谁先得到一袋面粉", location: "port", eyebrow: "港口配给仓 · 11:05",
    body: "港口的货船还停在水面上，卸货却已经变得缓慢。仓库里只够维持几天的面粉和药品，卫生处、市场和隔离区同时递来了申请。\n\n市政官员要求你提出一个排序方案。按疾病风险分配，意味着部分居民会暂时排在后面；按市场稳定分配，则能避免街头出现抢购，却可能让病房更早缺药。没有一种表格能把每个人的需要排成完全公平的队列。",
    dialogue: { speaker: "格朗", npcId: "grand", text: "如果我们不写清楚规则，最后就只能由声音最大的人先拿到东西。" },
    choices: [
      choice({ id: "ration-ward", label: "优先保障病房与基础食品", description: "先保护最脆弱的人和维持照护所需的最低供给。", deltas: { resources: -8, epidemic: -3, solidarity: 6, trust: 3 }, tendencyDeltas: { care: 8, order: 2 }, relationshipDeltas: { rieux: 5, grand: 4 }, flags: ["ration_medical_first"], decision: "优先给病房和基础食品配给", consequence: "市场的货架变得稀疏，病房却暂时没有因为缺药停下。你把排序理由贴在仓门上，接受每一次质问。", nextScene: "p2-stadium" }),
      choice({ id: "ration-market", label: "优先维持市场与港口运转", description: "先保住城市的流通，让更多物资有机会进入。", deltas: { resources: 6, trust: -4, epidemic: 7 }, tendencyDeltas: { order: 7, care: -4 }, relationshipDeltas: { grand: 2, rieux: -5 }, decision: "优先维持市场和港口运转", consequence: "仓库的门继续打开，港口没有完全停摆。病房得到的药品数量却开始需要一再解释。", nextScene: "p2-stadium" }),
    ],
  },
  "p2-radio": {
    id: "p2-radio", chapterId: "part-2", date: "第二部 · 封城第7周", chapter: "第二部 / 记录七", title: "扩音器里的城市", location: "radio", eyebrow: "广播室 · 18:00",
    body: "广播室的窗户朝向封闭的街道。每天的数字越来越多，广播员却只能用几分钟把它们说完。有人建议只公布‘情况稳定’，有人坚持公布床位、死亡和物资缺口。\n\n你负责把一份来自志愿队的短讯放进稿件。短讯里有一名老人找不到家属，也有一名孩子需要跨区转移。它们不适合被压缩成一个总数，却会让整个城市听见不安。",
    dialogue: { speaker: "广播员", text: "声音传得比文件快。它可以让人共同判断，也可以让每个人各自害怕。" },
    choices: [
      choice({ id: "radio-facts", label: "播报数字，并保留个案求助", description: "让公共信息和具体求助同时出现。", deltas: { trust: 9, honesty: 7, solidarity: 5 }, tendencyDeltas: { truth: 8, care: 5 }, flags: ["daily_broadcast_truth"], decision: "广播数字与具体求助", consequence: "广播结束后，街上的声音变多了。有人抱怨，有人打电话提供帮助；城市第一次听见了同一份消息的不同回声。", nextScene: "p3-summer" }),
      choice({ id: "radio-calm", label: "只播报秩序与稳定", description: "把具体病例和求助留在内部渠道。", deltas: { trust: -7, epidemic: 8, resources: 3 }, tendencyDeltas: { order: 8, truth: -6 }, flags: ["calm_broadcast"], decision: "广播只保留稳定和秩序", consequence: "声音变得整齐。人们得到了一种安静，却要在没有共同事实的情况下自行猜测接下来会发生什么。", nextScene: "p3-summer" }),
    ],
  },
  "p3-night": {
    id: "p3-night", chapterId: "part-3", date: "第三部 · 盛夏第2周", chapter: "第三部 / 记录八", title: "夜班的名单", location: "ward", eyebrow: "临时病房 · 02:15",
    body: "夜班开始后，三张床同时空出来。两名病人需要氧气，一名老人已经连续两天没有进食。护士把三份病历放在你面前，问谁先进入转运名单。\n\n所谓优先级在纸上很清楚，落到具体的人身上却会变成一张张脸。你可以坚持以存活机会排序，也可以让志愿队抽签，至少让决定不完全由办公室里的判断承担。",
    dialogue: { speaker: "里厄", npcId: "rieux", text: "先救谁不是一道能让人安心的题。我们只能让理由经得起复核。" },
    choices: [
      choice({ id: "night-prognosis", label: "按病情和存活机会排序", description: "接受残酷的医学判断，并留下可复核的理由。", deltas: { epidemic: -4, resources: -6, trust: 3 }, tendencyDeltas: { care: 7, order: 5 }, relationshipDeltas: { rieux: 8 }, clue: "夜班转运排序表", decision: "按病情与存活机会安排转运", consequence: "第一张床被推走时，没有人认为这个排序公平。至少每个人都能看到它为什么这样发生。", nextScene: "p3-grand" }),
      choice({ id: "night-lottery", label: "让三名病人进入公开抽签", description: "避免让一个人独自承担选择谁先被救的责任。", deltas: { solidarity: 7, trust: 2, epidemic: 5 }, tendencyDeltas: { freedom: 5, order: -3, care: 2 }, relationshipDeltas: { rieux: -4, tarrou: 4 }, flags: ["triage_lottery"], decision: "用公开抽签决定转运顺序", consequence: "纸片被折成三个小方块。抽签没有消除痛苦，却让走廊里的人知道，决定没有在门后悄悄完成。", nextScene: "p3-grand" }),
    ],
  },
  "p3-priority": {
    id: "p3-priority", chapterId: "part-3", date: "第三部 · 盛夏第4周", chapter: "第三部 / 记录十", title: "病床的第二次分配", location: "sanitation", eyebrow: "卫生处调度桌 · 16:50",
    body: "新的床位表只有十二个空格，申请却来自三个区域。格朗建议把每个区域的床位平均分配，避免任何街区觉得自己被放弃；里厄认为疾病并不会因为行政平均而平均发生。\n\n你必须在今天的调度单上留下一个可执行的决定。决定不会只影响数字，也会决定志愿队今晚把车开向哪里。",
    dialogue: { speaker: "格朗", npcId: "grand", text: "平均看上去最整齐，但整齐不一定等于没有人被遗漏。" },
    choices: [
      choice({ id: "priority-risk", label: "按风险最高的区域集中床位", description: "让资源先抵达最可能迅速恶化的地方。", deltas: { epidemic: -5, resources: -5, trust: -3 }, tendencyDeltas: { care: 8, order: 2 }, relationshipDeltas: { rieux: 5, grand: -3 }, flags: ["risk_concentration"], decision: "把床位集中给高风险区域", consequence: "一个街区暂时得到更多床位，另外两个街区则开始质疑这份表格。你把判断依据附在调度单后，准备面对下一轮争论。", nextScene: "p3-volunteers" }),
      choice({ id: "priority-equal", label: "在三个区域之间平均分配", description: "让每个街区都知道自己没有被完全放弃。", deltas: { trust: 6, solidarity: 6, epidemic: 4, resources: -3 }, tendencyDeltas: { order: 6, care: 3 }, relationshipDeltas: { grand: 6, tarrou: 2 }, decision: "把床位平均分配给三个区域", consequence: "调度表看起来平衡了。车队要走更多路，护士却至少知道，下一张申请不会因为地址不同而自动失去机会。", nextScene: "p3-volunteers" }),
    ],
  },
  "p3-quarantine": {
    id: "p3-quarantine", chapterId: "part-3", date: "第三部 · 盛夏末", chapter: "第三部 / 记录十二", title: "志愿者也会发热", location: "ward", eyebrow: "临时病房门口 · 07:30",
    body: "一名志愿者在交班时承认自己发热。塔鲁要求他立刻离开队伍，旁边的工作人员却说，如果今天少一个人，消毒和转运都可能停下来。\n\n这是一个比表格更容易引起争吵的决定：让他留下，可能增加病房的风险；让他离开，意味着其他人必须把他的工作分摊到更疲惫的夜班里。",
    dialogue: { speaker: "塔鲁", npcId: "tarrou", text: "志愿不是把人变成工具。我们要保护病人，也要保护那些来帮忙的人。" },
    choices: [
      choice({ id: "quarantine-protect", label: "让志愿者退出并安排隔离", description: "承认卫生队也必须受到保护。", deltas: { epidemic: -4, resources: -5, solidarity: 5 }, tendencyDeltas: { care: 8, truth: 4 }, relationshipDeltas: { tarrou: 8 }, npcEffects: { tarrou: { relationshipDelta: 3, note: "支持卫生队保护成员" } }, flags: ["volunteer_protection"], decision: "让发热志愿者退出并隔离", consequence: "队伍少了一双手，却多了一条清楚的边界：没有人必须用感染自己来证明负责。", nextScene: "p4-panel" }),
      choice({ id: "quarantine-stay", label: "让他完成这一班再离开", description: "先把当前任务做完，之后再观察症状。", deltas: { resources: 5, epidemic: 10, solidarity: -4 }, tendencyDeltas: { order: 5, care: -6 }, relationshipDeltas: { tarrou: -7 }, npcEffects: { tarrou: { relationshipDelta: -4, note: "认为志愿队被当作消耗品" } }, decision: "让发热志愿者完成当前班次", consequence: "清洁车按时出发了。两天后，病房名单上出现了几个熟悉的名字，没人再把‘只是这一班’说得很轻。", nextScene: "p4-panel" }),
    ],
  },
  "p4-pain": {
    id: "p4-pain", chapterId: "part-4", date: "第四部 · 秋深第2周", chapter: "第四部 / 记录十一", title: "孩子的房间", location: "ward", eyebrow: "儿科病房 · 22:05",
    body: "儿科病房里，一个孩子的呼吸越来越浅。医生们继续换药、记录和观察，所有动作都很准确，却没有人能保证准确会带来结果。孩子的父亲要求你不要把细节写进档案，他害怕这些文字有一天会被陌生人当作一段故事阅读。\n\n里厄说记录不是为了满足旁观者，而是为了让下一班知道发生过什么。你仍然可以决定，这一页要写到什么程度。",
    dialogue: { speaker: "里厄", npcId: "rieux", text: "痛苦不会因为我们少写一行就减少。至少让后来的人知道，我们没有把他交给一句空话。" },
    choices: [
      choice({ id: "pain-witness", label: "如实写下病房里的过程", description: "保留具体的人、动作和等待，不把它压缩成一句结果。", deltas: { honesty: 10, solidarity: 5, trust: 3 }, tendencyDeltas: { truth: 8, care: 6 }, relationshipDeltas: { rieux: 8 }, flags: ["child_witness_record"], decision: "如实记录孩子病房里的过程", consequence: "你写下了药物、停顿、家属的手和每一次重新检查。它不能改变结局，却阻止了一个具体的人被一句‘病情恶化’完全覆盖。", nextScene: "p4-tarrou" }),
      choice({ id: "pain-private", label: "尊重家属请求，只记录医学结果", description: "不给家属留下可能再次伤害他们的细节。", deltas: { resources: 2, honesty: -5, trust: -2 }, tendencyDeltas: { freedom: 6, truth: -4, care: 2 }, relationshipDeltas: { rieux: -4 }, flags: ["child_private_record"], decision: "只记录孩子的医学结果", consequence: "档案变得简短，家属也少了一层被观看的感觉。多年以后，别人将很难从这几行字里知道房间里曾经发生过什么。", nextScene: "p4-tarrou" }),
    ],
  },
  "p4-belief": {
    id: "p4-belief", chapterId: "part-4", date: "第四部 · 秋深第3周", chapter: "第四部 / 记录十三", title: "帕纳卢的第二次讲道", location: "cemetery", eyebrow: "临时礼拜室 · 18:35",
    body: "帕纳卢的第一次讲道把疫情解释成一种必须承受的考验。孩子病房之后，他没有再使用同样的语气，只说自己无法站在痛苦之外替别人解释痛苦。\n\n他准备第二次讲话，想把‘信仰’从结论改成陪伴。有人认为这会削弱秩序，有人认为这是第一次真正靠近病人的语言。你可以帮他整理一份病房记录，也可以要求他把话说得更明确。",
    dialogue: { speaker: "帕纳卢", npcId: "paneloux", text: "我曾经以为解释就是帮助。现在我只知道，至少要先留下来。" },
    choices: [
      choice({ id: "belief-stay", label: "陪他进入病房做一次志愿照护", description: "让语言接受具体工作的检验。", deltas: { solidarity: 8, resources: -4, trust: 4 }, tendencyDeltas: { care: 9, truth: 4 }, relationshipDeltas: { paneloux: 10, rieux: 3 }, npcEffects: { paneloux: { status: "ill", note: "在病房照护后出现发热症状" } }, flags: ["paneloux_served_ward"], decision: "陪帕纳卢进入病房照护", consequence: "帕纳卢把袖口卷起来，和其他人一起清洗床边。几天后他开始发热，没人能说这份改变是否值得，却有人记住了他确实留下来过。", nextScene: "p4-night" }),
      choice({ id: "belief-speech", label: "要求他先完成一篇清楚的公开讲话", description: "让公众先获得可以理解的解释，再决定是否参与行动。", deltas: { trust: 5, solidarity: 2, resources: 1 }, tendencyDeltas: { order: 5, freedom: 3, care: 1 }, relationshipDeltas: { paneloux: 5 }, flags: ["paneloux_public_speech"], decision: "要求帕纳卢先完成公开讲话", consequence: "讲话写得很庄重。人们听见了一个更谨慎的帕纳卢，却仍有人问：明白痛苦之后，谁来搬下一张床？", nextScene: "p4-night" }),
    ],
  },
  "p4-messages": {
    id: "p4-messages", chapterId: "part-4", date: "第四部 · 秋深第5周", chapter: "第四部 / 记录十五", title: "混乱里的生意", location: "port", eyebrow: "港口仓库 · 15:40",
    body: "科塔尔在封城以后反而过得顺利。他替人寻找药品、安排住宿，也替一些商人保存货物，所有事情都有一个比平时更高的价格。有人说他只是利用规则漏洞，有人说在混乱里做成交易也是一种生存。\n\n你发现他的账本里有一份被截留的药品清单。清单没有足够证据证明他违法，却足够说明病房里缺少的某些东西曾经经过他的手。",
    dialogue: { speaker: "科塔尔", npcId: "cottard", text: "别把我写成坏人。城市需要有人把东西送到愿意付钱的人手里。" },
    choices: [
      choice({ id: "messages-report", label: "把药品清单交给调查小组", description: "让事实进入程序，即使它暂时不能证明全部问题。", deltas: { trust: 6, resources: 4, solidarity: 4, epidemic: -2 }, tendencyDeltas: { truth: 8, order: 4 }, relationshipDeltas: { cottard: -8 }, npcEffects: { cottard: { status: "isolated", note: "接受调查，停止接触配给仓" } }, clue: "科塔尔截留药品的账目", decision: "提交科塔尔的药品清单", consequence: "调查小组没有立即宣布结论，但仓库开始逐项复核。科塔尔第一次发现，自己的名字也可以被写进一张限制名单。", nextScene: "p5-recede" }),
      choice({ id: "messages-ignore", label: "暂不提交，换取他提供仓库情报", description: "先利用他掌握的渠道，让更多物资抵达病房。", deltas: { resources: 8, trust: -5, honesty: -6, epidemic: 3 }, tendencyDeltas: { order: 3, freedom: 6, truth: -6 }, relationshipDeltas: { cottard: 10 }, flags: ["cottard_informant"], decision: "暂缓调查并换取科塔尔情报", consequence: "几箱药品在夜里抵达了病房。你也知道，这份合作没有收据，未来很可能有人问：为了结果，记录到底少写了什么。", nextScene: "p5-recede" }),
    ],
  },
  "p5-return": {
    id: "p5-return", chapterId: "part-5", date: "第五部 · 冬初第2周", chapter: "第五部 / 记录十四", title: "回到名单的人", location: "cemetery", eyebrow: "城外墓园 · 10:10",
    body: "疫情退潮以后，失踪人口的名单比病例表更难处理。有人已经回家，有人死在没有登记的地方，有人的名字被不同的人写成了不同的样子。朗贝尔提议用广播逐一念出仍未找到的人，市政厅担心这会让城市再次陷入哀伤。\n\n你需要决定，重建秩序是否必须先面对这些空缺。",
    dialogue: { speaker: "朗贝尔", npcId: "rambert", text: "如果重新开门意味着假装没有人留在门后，那不算真正回来。" },
    choices: [
      choice({ id: "return-names", label: "公开未找到者名单并保留申诉渠道", description: "把失去也纳入重新开放的公共记录。", deltas: { trust: 7, honesty: 8, solidarity: 7 }, tendencyDeltas: { truth: 8, care: 7 }, relationshipDeltas: { rambert: 8, grand: 3 }, flags: ["missing_names_public"], decision: "公开未找到者名单", consequence: "广播多了一段不容易听完的名单。城市没有因此停摆，却终于知道恢复的街道里还缺着哪些人。", nextScene: "p5-opening" }),
      choice({ id: "return-routine", label: "先恢复日常，名单留作内部档案", description: "避免在重新开放前再次扩大公众情绪。", deltas: { resources: 5, trust: -4, honesty: -4 }, tendencyDeltas: { order: 8, truth: -5 }, relationshipDeltas: { rambert: -5 }, flags: ["missing_names_internal"], decision: "将失踪名单留作内部档案", consequence: "城门前的人流恢复了。名单被装入一只盒子，里面的人没有消失，却暂时没有公共的声音。", nextScene: "p5-opening" }),
    ],
  },
  "p5-memory": {
    id: "p5-memory", chapterId: "part-5", date: "第五部 · 冬末第2天", chapter: "第五部 / 记录十六", title: "给谁留下纪念", location: "cemetery", eyebrow: "临时纪念墙 · 17:20",
    body: "城门打开后，市政厅想拆除临时病房和纪念墙。商人希望尽快恢复街道原来的样子，家属则希望至少保留一块写有名字的地方。格朗带来一份设计得很慢的名单，塔鲁的旧笔记也被放在墙边。\n\n你可以让纪念进入城市的日常，也可以把所有记录收进档案馆，避免一座城市永远停留在灾难里。",
    dialogue: { speaker: "格朗", npcId: "grand", text: "纪念不是让城市一直悲伤，而是承认它曾经有理由悲伤。" },
    choices: [
      choice({ id: "memory-wall", label: "保留纪念墙和公开档案日", description: "让记忆成为恢复秩序的一部分。", deltas: { trust: 6, solidarity: 8, honesty: 7 }, tendencyDeltas: { care: 8, truth: 6 }, relationshipDeltas: { grand: 8, tarrou: 4 }, flags: ["public_memorial"], decision: "保留纪念墙和公开档案日", consequence: "纪念墙没有挡住街道的交通。人们每天经过它，有人停下，有人避开，但没有人能说这段时间从未发生。", nextScene: "p5-epilogue" }),
      choice({ id: "memory-archive", label: "把纪念物收进档案馆", description: "让城市回到日常，把哀伤交给愿意查阅的人。", deltas: { resources: 4, trust: -3, solidarity: -5 }, tendencyDeltas: { order: 7, freedom: 3, care: -4 }, relationshipDeltas: { grand: -4 }, flags: ["closed_memorial"], decision: "将纪念物收进档案馆", consequence: "墙被拆下，石板路重新变得通畅。档案馆保留了名字，却不再要求路过的人看见它们。", nextScene: "p5-epilogue" }),
    ],
  },
  "p5-after": {
    id: "p5-after", chapterId: "part-5", date: "第五部 · 记录末页之后", chapter: "第五部 / 记录十七", title: "还要不要值班", location: "sanitation", eyebrow: "卫生处夜班桌 · 23:00",
    body: "最后一张疫情日报已经连续几天没有新增病例。卫生处决定是否保留夜班和监测小组。有人认为警报既然解除，就不该继续消耗资源；也有人提醒，城市最容易在相信事情结束时忘记下一次该从哪里开始。\n\n你的签字会决定这份队伍是暂时休息，还是保留一盏夜里的灯。",
    dialogue: { speaker: "塔鲁", npcId: "tarrou", text: "我们不可能永远守在门口。但如果要离开，至少要把钥匙交给下一个人。" },
    choices: [
      choice({ id: "after-monitor", label: "保留小规模监测和夜班交接", description: "用较小代价保存城市的应变能力。", deltas: { resources: -5, trust: 5, epidemic: -5, solidarity: 5 }, tendencyDeltas: { care: 6, truth: 5, order: 2 }, relationshipDeltas: { tarrou: 7, rieux: 5 }, flags: ["surveillance_kept"], decision: "保留小规模疫情监测", consequence: "夜班缩短了，却没有完全消失。新的值班员拿到钥匙时，第一张交接表已经替他们留在桌上。", nextScene: "p5-epilogue" }),
      choice({ id: "after-disband", label: "解散队伍，把资源还给日常部门", description: "确认城市已经恢复，不让临时机制继续膨胀。", deltas: { resources: 7, trust: -3, epidemic: 6, solidarity: -4 }, tendencyDeltas: { order: 6, freedom: 5, care: -5 }, npcEffects: { tarrou: { status: "left", note: "志愿队解散后离开卫生处" } }, flags: ["surveillance_closed"], decision: "解散夜班监测队伍", consequence: "钥匙被收回，临时表格被清理。城市重新获得一部分资源，也失去了一支熟悉如何在不确定中行动的队伍。", nextScene: "p5-epilogue" }),
    ],
  },
};
