import type { SceneDefinition } from "@/lib/types";

const choice = (input: SceneDefinition["choices"][number]) => input;

export const interludeScenes: Record<string, SceneDefinition> = {
  "p1-street-rounds": {
    id: "p1-street-rounds", chapterId: "part-1", date: "第一部 · 4月16日 / 10:05", chapter: "第一部 / 记录三", title: "市场里的第二种声音", location: "sanitation", eyebrow: "旧市场外侧 · 10:05",
    body: "报告送出以后，你没有立刻回到登记室。市场里的人已经听见了关于死鼠的说法，有人把它当作笑话，有人开始数自己门口的脚印。一个卖香料的摊主说，昨夜隔壁街有两个人发热，却不知道应该把这件事告诉谁。\n\n你可以把这些口述带回正式档案，也可以让清洁队先把市场恢复安静。这里没有化验结果，只有一群人对同一座城市的不同记忆。",
    dialogue: { speaker: "市场摊主", text: "你们如果只在纸上问，纸不会告诉你昨晚谁没有来开门。" },
    choices: [
      choice({ id: "market-listen", label: "逐一记录摊主和缺席者", description: "把没有正式编号的口述先收进调查表。", deltas: { trust: 4, epidemic: -1, solidarity: 4, honesty: 4 }, tendencyDeltas: { truth: 6, care: 5 }, relationshipDeltas: { grand: 3 }, flags: ["market_listened"], clue: "市场口述的发热登记", decision: "记录市场里的口述与缺席者", consequence: "摊主们开始互相补充地址。它们还不是病例，却让诊所稍后收到了一份比空白表更接近现实的名单。", nextScene: "p1-clinic" }),
      choice({ id: "market-clean", label: "先让清洁队恢复市场秩序", description: "把可见的混乱处理掉，避免传闻继续扩散。", deltas: { resources: 3, trust: -4, epidemic: 4, honesty: -4 }, tendencyDeltas: { order: 6, truth: -4 }, flags: ["market_cleaned"], decision: "先清理市场并维持表面秩序", consequence: "水和消毒粉覆盖了石板路。人们恢复了讨价还价，却没人因此知道下一次应该向谁报告发热。", nextScene: "p1-clinic" }),
      choice({ id: "market-clinic", label: "请摊主把发热者直接带到里厄诊所", description: "跳过口头登记，把最具体的人交给医生判断。", deltas: { resources: -3, trust: 2, solidarity: 3 }, tendencyDeltas: { care: 6, truth: 3 }, relationshipDeltas: { rieux: 6 }, flags: ["market_clinic"], clue: "市场送往诊所的发热名单", decision: "把市场发热者直接送往诊所", consequence: "两名摊主答应带人去诊所。市场少了几张熟悉的脸，诊所却提前知道了一个街区正在发生什么。", nextScene: "p1-clinic" }),
    ],
  },
  "p2-letter": {
    id: "p2-letter", chapterId: "part-2", date: "第二部 · 封城第2周", chapter: "第二部 / 记录二", title: "城门内的一封信", location: "gate", eyebrow: "城市北门 · 16:35",
    body: "城门关闭后的第二周，一封没有寄出地址的信被夹在通行申请里。朗贝尔说那是写给城外某个人的私人消息，门卫说文件太多，没人有义务替每个人寻找出口。\n\n信很轻，却让封城这件事突然有了一个具体的收件人。你可以让它沿着卫生队的物资渠道出去，也可以把它留在官方文件夹里，或者要求朗贝尔把这份私人请求交给公众讨论。",
    dialogue: { speaker: "朗贝尔", npcId: "rambert", text: "我知道一封信救不了城市。但它至少证明，城门两边还各有一个人在等。" },
    choices: [
      choice({ id: "letter-open-channel", label: "把信放进药品箱的递送渠道", description: "利用已经存在的公共卫生路线，为私人消息留下一次抵达机会。", deltas: { solidarity: 6, trust: 2, honesty: 5, resources: -2 }, tendencyDeltas: { freedom: 7, care: 4 }, relationshipDeltas: { rambert: 10 }, flags: ["letter_open_channel"], clue: "药品箱底的私人信件", decision: "用卫生物资渠道递送私人信件", consequence: "信被折成很小的方块，压在药品清单下面。它没有改变命令，却让朗贝尔第一次相信，城市里仍有人愿意替陌生人保留一条细线。", nextScene: "p2-inside" }),
      choice({ id: "letter-sealed", label: "把信封存进通行申请档案", description: "不让私人请求绕开封城程序，保持记录的可追溯性。", deltas: { resources: 3, trust: -3, solidarity: -3, honesty: 2 }, tendencyDeltas: { order: 7, freedom: -4 }, relationshipDeltas: { rambert: -4 }, flags: ["letter_sealed"], decision: "将私人信件封存进通行档案", consequence: "信封盖上了日期和编号。程序因此更完整，朗贝尔却开始把每一条可能的离城路线写在自己的袖口上。", nextScene: "p2-inside" }),
      choice({ id: "letter-public", label: "把信交给广播室讨论封城的代价", description: "不朗读私人内容，只公开提出一个人能否被困在城市里的问题。", deltas: { trust: 6, epidemic: 3, solidarity: 5, honesty: 5 }, tendencyDeltas: { truth: 7, freedom: 5 }, relationshipDeltas: { rambert: 4 }, flags: ["letter_public"], clue: "关于城门两侧的广播提纲", decision: "把离城请求转化为公共讨论", consequence: "信没有被读出，但广播室开始收到更多类似的请求。封城不再只是一道门，也变成了城市必须解释的关系。", nextScene: "p2-inside" }),
    ],
  },
  "p3-dispatch": {
    id: "p3-dispatch", chapterId: "part-3", date: "第三部 · 盛夏第3周", chapter: "第三部 / 记录九", title: "交班前的空位", location: "sanitation", eyebrow: "卫生处车库 · 05:40",
    body: "夜班结束前，卫生队少了一个人。那名志愿者在最后一趟消毒回来时承认自己发热，车库里却只剩一辆车和两条需要立刻处理的街区路线。有人说让他坐在车里完成最后一趟，有人说如果他留下，整支队伍的风险都会上升。\n\n你负责把决定写进交班表。它不会只影响今天的工作，也会告诉其他人：这支队伍把人看作可以替换的手，还是看作必须被保护的成员。",
    dialogue: { speaker: "塔鲁", npcId: "tarrou", text: "如果一支队伍只能靠消耗病人和志愿者来运转，它已经不再是在保护城市。" },
    choices: [
      choice({ id: "dispatch-protect", label: "让志愿者退出并安排隔离", description: "承认卫生队也必须受到保护，重新拆分今晚的路线。", deltas: { resources: -5, epidemic: -3, solidarity: 8, trust: 3 }, tendencyDeltas: { care: 7, truth: 4 }, relationshipDeltas: { tarrou: 10 }, flags: ["dispatch_protected"], decision: "保护发热志愿者并重新安排路线", consequence: "队伍少了一双手，却多了一条清楚的边界。重新排好的路线更慢，但没有人再需要用感染自己证明负责。", nextScene: "p3-grand" }),
      choice({ id: "dispatch-pushed", label: "让他完成最后一趟再离开", description: "先把眼前的任务做完，再观察症状和传播风险。", deltas: { resources: 4, epidemic: 9, solidarity: -5 }, tendencyDeltas: { order: 5, care: -6 }, relationshipDeltas: { tarrou: -8 }, flags: ["dispatch_pushed"], decision: "让发热志愿者完成最后一趟任务", consequence: "清洁车按时出发了。两天后，病房名单上出现了几个熟悉的名字，没人再把‘只是这一趟’说得很轻。", nextScene: "p3-grand" }),
      choice({ id: "dispatch-ordered", label: "停下车辆，先把排队理由写清楚", description: "不立即决定谁先出发，先让所有人看到风险和优先级。", deltas: { resources: -2, trust: 5, honesty: 6 }, tendencyDeltas: { order: 5, truth: 5 }, relationshipDeltas: { grand: 6 }, flags: ["dispatch_ordered"], clue: "卫生队交班优先级表", decision: "先记录卫生队交班优先级", consequence: "车晚出发了几分钟，交接却少了争吵。每个人都看见了路线为什么这样排，也看见下一班需要承担什么。", nextScene: "p3-grand" }),
    ],
  },
  "p4-lantern": {
    id: "p4-lantern", chapterId: "part-4", date: "第四部 · 秋深第4周", chapter: "第四部 / 记录十四", title: "灯下的名单", location: "cemetery", eyebrow: "城外墓园 · 19:10",
    body: "塔鲁的个人记录结束后，你们在墓园入口看见一盏没有熄灭的灯。灯下放着几张没有完整姓名的纸：有人只有住址，有人只有一个外号，还有人只被记作‘某人的孩子’。\n\n这些纸还不能成为正式名册，但它们已经说明，城市的统计表漏掉了很多无法被标准格式容纳的人。你可以把名单交给档案室，也可以把它留在灯下，或者让帕纳卢先看见这些名字，再决定他下一次要说什么。",
    dialogue: { speaker: "塔鲁", npcId: "tarrou", text: "一个人没有完整的名字，不代表他应该只有一个模糊的结局。" },
    choices: [
      choice({ id: "lantern-names", label: "把名单抄入可追查的档案", description: "保留不完整信息，并为之后的核对留下入口。", deltas: { honesty: 8, solidarity: 6, trust: 2 }, tendencyDeltas: { truth: 8, care: 6 }, relationshipDeltas: { tarrou: 5, grand: 4 }, flags: ["lantern_names"], clue: "墓园灯下的不完整名单", decision: "将无名者名单抄入追查档案", consequence: "名单仍然不完整，但每个模糊称呼旁边都有了日期和来源。未来的人至少知道应该从哪里继续寻找。", nextScene: "p4-belief" }),
      choice({ id: "lantern-silent", label: "把纸张留在灯下，不纳入正式档案", description: "保护这些私人痕迹，不让它们立刻进入行政程序。", deltas: { resources: 3, trust: -4, honesty: -5 }, tendencyDeltas: { order: 6, freedom: 4 }, flags: ["lantern_silent"], decision: "把无名者纸张留在墓园灯下", consequence: "灯还亮着，纸也没有被盖章。它们更像一个等待被理解的角落，而不是一份能被调度的公共记录。", nextScene: "p4-belief" }),
      choice({ id: "lantern-paneloux", label: "先把名单交给帕纳卢", description: "让他的下一次公开讲话先面对具体的人，而不是抽象的苦难。", deltas: { solidarity: 4, honesty: 4, trust: 3 }, tendencyDeltas: { truth: 6, care: 5 }, relationshipDeltas: { paneloux: 8 }, flags: ["lantern_paneloux"], clue: "交给帕纳卢的墓园名单", decision: "让帕纳卢先面对无名者名单", consequence: "帕纳卢没有立刻写讲稿。他先逐行询问名字从哪里来，仿佛语言必须先学会对具体的人负责。", nextScene: "p4-belief" }),
    ],
  },
  "p5-cleanup": {
    id: "p5-cleanup", chapterId: "part-5", date: "第五部 · 冬末第1天", chapter: "第五部 / 记录十五", title: "拆掉临时病房", location: "ward", eyebrow: "临时病房 · 14:25",
    body: "病例下降以后，临时病房开始拆除。木板、床架和消毒桶可以被清点，病历和交接表却不能简单地按材料分类。有人希望把所有东西尽快运走，仿佛病房消失，城市就可以重新相信自己从未被迫改变。\n\n你在最后一张桌子上发现三摞纸：一摞是完整的交接记录，一摞是被退回的申请，还有一摞只有名字和日期。它们要怎样被留下，将决定城市以后如何讲述这场灾难。",
    dialogue: { speaker: "格朗", npcId: "grand", text: "拆掉一间房不难。难的是决定，房间里发生过的事要不要还有地方可去。" },
    choices: [
      choice({ id: "cleanup-archived", label: "保留交接表和退回申请", description: "把完整记录与失败记录一起归档，不只保存已经完成的部分。", deltas: { honesty: 8, trust: 5, resources: -4, solidarity: 5 }, tendencyDeltas: { truth: 8, care: 5 }, relationshipDeltas: { grand: 8 }, flags: ["cleanup_archived"], clue: "临时病房完整交接档案", decision: "保留临时病房的完整档案", consequence: "木板被拆走，纸张被分门编号。城市恢复了空间，却没有把那些没有被及时处理的申请一同清除。", nextScene: "p5-memory" }),
      choice({ id: "cleanup-burned", label: "销毁大部分临时表格", description: "只保留最终统计，把个人信息和失败记录从日常生活中移开。", deltas: { resources: 5, trust: -5, honesty: -9, solidarity: -4 }, tendencyDeltas: { order: 7, care: -5 }, flags: ["cleanup_burned"], decision: "销毁临时病房大部分表格", consequence: "清理工作完成得很快。档案室多出了一排空柜子，寻找某个名字的人却少了一条可以核对的路。", nextScene: "p5-memory" }),
      choice({ id: "cleanup-shared", label: "开放一晚公共核对档案", description: "让家属和志愿者参与确认名字、日期和错误。", deltas: { trust: 7, solidarity: 8, resources: -6, honesty: 6 }, tendencyDeltas: { truth: 7, care: 8 }, relationshipDeltas: { grand: 4, tarrou: 4 }, flags: ["cleanup_shared"], clue: "公众核对后的临时病房档案", decision: "开放公众核对临时病房档案", consequence: "争执变多了，档案也变得不那么整齐。有人补上了错写的名字，有人指出一张表里缺少的日期，记录第一次由许多双手共同修正。", nextScene: "p5-memory" }),
    ],
  },
};
