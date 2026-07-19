import type { NpcId } from "@/lib/types";

export interface ForcedDialogueDefinition {
  id: string;
  subact: number;
  npcId: NpcId;
  title: string;
  opening: string;
  purpose: string;
  prompts: string[];
  flags: string[];
  relationshipDelta?: number;
}


export type ForcedDialogueApproach = "fact" | "care" | "boundary";

export interface ForcedDialogueApproachDefinition {
  id: ForcedDialogueApproach;
  label: string;
  prompt: string;
  outcome: string;
  flags: string[];
  relationshipDelta: number;
}

const approachCopy: Record<NpcId, Record<ForcedDialogueApproach, { label: string; outcome: string }>> = {
  rieux: {
    fact: { label: "\u5148\u628a\u5f02\u5e38\u53d8\u6210\u4e8b\u5b9e", outcome: "\u91cc\u5384\u4f1a\u4f18\u5148\u628a\u4f60\u7684\u6838\u5bf9\u7ed3\u679c\u5e26\u8fdb\u4e0b\u4e00\u6b21\u533b\u52a1\u5224\u65ad\u3002" },
    care: { label: "\u5148\u770b\u8c01\u4f1a\u53d7\u4f24", outcome: "\u91cc\u5384\u4f1a\u8bb0\u4f4f\u4f60\u6ca1\u6709\u53ea\u95ee\u6570\u5b57\uff0c\u540e\u7eed\u4f1a\u5148\u56de\u770b\u88ab\u540d\u5355\u906e\u4f4f\u7684\u4eba\u3002" },
    boundary: { label: "\u5148\u786e\u8ba4\u80fd\u8d1f\u8d23\u4ec0\u4e48", outcome: "\u4f60\u4eec\u4f1a\u628a\u80fd\u505a\u5230\u54ea\u91cc\u8bf4\u5f97\u66f4\u6e05\u695a\uff0c\u540e\u7eed\u4e0d\u4f1a\u628a\u5efa\u8bae\u5192\u5145\u6210\u4fdd\u8bc1\u3002" },
  },
  tarrou: {
    fact: { label: "\u5148\u6838\u5bf9\u961f\u4f0d\u72b6\u6001", outcome: "\u5854\u9c81\u4f1a\u628a\u4f60\u7684\u8bb0\u5f55\u6539\u6210\u4e0b\u4e00\u6b21\u4ea4\u73ed\u7684\u4eba\u5458\u4f9d\u636e\u3002" },
    care: { label: "\u5148\u4fdd\u62a4\u627f\u62c5\u8005", outcome: "\u5854\u9c81\u4f1a\u5148\u91cd\u65b0\u6392\u67e5\u8c01\u5df2\u7ecf\u627f\u62c5\u8fc7\u591a\uff0c\u5e76\u628a\u4f11\u606f\u5199\u8fdb\u4e0b\u4e00\u6b21\u6392\u73ed\u3002" },
    boundary: { label: "\u5148\u5212\u6e05\u5fd7\u613f\u8fb9\u754c", outcome: "\u5854\u9c81\u4f1a\u628a\u201c\u53ef\u4ee5\u62d2\u7edd\u201d\u4e5f\u5f53\u6210\u516c\u5171\u8d23\u4efb\uff0c\u5176\u540e\u7684\u884c\u52a8\u4f1a\u4fdd\u7559\u9000\u51fa\u53e3\u3002" },
  },
  rambert: {
    fact: { label: "\u5148\u8bf4\u6e05\u7a0b\u5e8f\u4e8b\u5b9e", outcome: "\u6717\u8d1d\u5c14\u4f1a\u8981\u6c42\u628a\u7533\u8bf7\u3001\u56de\u590d\u548c\u7b49\u5f85\u5206\u5f00\u8bb0\u5f55\uff0c\u4e0d\u518d\u7528\u4e00\u53e5\u201c\u5feb\u4e86\u201d\u4ee3\u66ff\u7b54\u6848\u3002" },
    care: { label: "\u5148\u627f\u8ba4\u79c1\u4eba\u751f\u6d3b", outcome: "\u6717\u8d1d\u5c14\u4f1a\u628a\u4f60\u89c6\u4e3a\u613f\u610f\u542c\u5b8c\u4ed6\u7684\u4eba\uff0c\u540e\u7eed\u66f4\u53ef\u80fd\u81ea\u5df1\u544a\u8bc9\u4f60\u771f\u6b63\u7684\u9009\u62e9\u3002" },
    boundary: { label: "\u5148\u95ee\u7559\u4e0b\u7684\u4ee3\u4ef7", outcome: "\u4f60\u4eec\u4f1a\u628a\u201c\u7559\u4e0b\u201d\u548c\u201c\u88ab\u8feb\u7559\u4e0b\u201d\u5206\u5f00\uff0c\u540e\u7eed\u8c08\u8bba\u4f1a\u4fdd\u7559\u4e2a\u4eba\u9009\u62e9\u3002" },
  },
  grand: {
    fact: { label: "\u5148\u628a\u8bcd\u5199\u51c6\u786e", outcome: "\u683c\u6717\u4f1a\u628a\u4f60\u7684\u4fee\u8ba2\u6539\u6210\u516c\u544a\u7684\u53ef\u8ffd\u8d23\u7248\u672c\uff0c\u5e76\u4fdd\u7559\u8bc1\u636e\u4e0d\u8db3\u7684\u90e8\u5206\u3002" },
    care: { label: "\u5148\u95ee\u8c01\u88ab\u9057\u6f0f", outcome: "\u683c\u6717\u4f1a\u5728\u4e0b\u4e00\u6b21\u901a\u544a\u524d\u5148\u627e\u88ab\u8868\u683c\u5ffd\u7565\u7684\u4eba\uff0c\u800c\u4e0d\u53ea\u662f\u4fee\u6539\u53e5\u5b50\u3002" },
    boundary: { label: "\u5148\u7559\u4e0b\u672a\u77e5", outcome: "\u683c\u6717\u4f1a\u628a\u201c\u4e0d\u77e5\u9053\u201d\u4f5c\u4e3a\u4e00\u9879\u9700\u8981\u56de\u8bbf\u7684\u8bb0\u5f55\uff0c\u9632\u6b62\u79e9\u5e8f\u53d8\u6210\u5047\u88c5\u7684\u5b8c\u6574\u3002" },
  },
  paneloux: {
    fact: { label: "\u5148\u627f\u8ba4\u8fd8\u4e0d\u77e5\u9053", outcome: "\u5e15\u7eb3\u5362\u4f1a\u6539\u7528\u66f4\u8c28\u614e\u7684\u8bed\u8a00\uff0c\u4e0d\u518d\u7528\u5b8c\u6574\u89e3\u91ca\u538b\u8fc7\u4ed6\u4eba\u7684\u75db\u82e6\u3002" },
    care: { label: "\u5148\u966a\u4f34\u773c\u524d\u7684\u4eba", outcome: "\u5e15\u7eb3\u5362\u4f1a\u628a\u4e0b\u4e00\u6b21\u8bb2\u8bdd\u6539\u6210\u5bf9\u5177\u4f53\u4f24\u8005\u7684\u966a\u4f34\uff0c\u800c\u4e0d\u662f\u8fdc\u8ddd\u79bb\u8bc4\u8bba\u3002" },
    boundary: { label: "\u5148\u8bf4\u660e\u8bed\u8a00\u7684\u8fb9\u754c", outcome: "\u4f60\u4eec\u4f1a\u5728\u8bb0\u5f55\u4e2d\u533a\u5206\u4fe1\u5ff5\u3001\u8bc1\u636e\u548c\u5b89\u6170\uff0c\u907f\u514d\u5b83\u4eec\u4e92\u76f8\u5192\u5145\u3002" },
  },
  cottard: {
    fact: { label: "\u5148\u6838\u5bf9\u5229\u76ca\u4ea4\u6362", outcome: "\u79d1\u5854\u5c14\u4f1a\u610f\u8bc6\u5230\u4f60\u5728\u770b\u4ea4\u6613\u7684\u8bb0\u5f55\uff0c\u540e\u7eed\u4fe1\u606f\u66f4\u53ef\u80fd\u4f34\u968f\u6761\u4ef6\u800c\u6765\u3002" },
    care: { label: "\u5148\u770b\u88ab\u903c\u5230\u89d2\u843d\u7684\u4eba", outcome: "\u4f60\u4f1a\u7559\u4e0b\u4e00\u6761\u5173\u4e8e\u4ed6\u4eba\u7684\u8bb0\u5f55\uff0c\u8ba9\u79d1\u5854\u5c14\u65e0\u6cd5\u53ea\u7528\u81ea\u4fdd\u89e3\u91ca\u4e00\u5207\u3002" },
    boundary: { label: "\u5148\u7559\u4e0b\u9000\u8def", outcome: "\u79d1\u5854\u5c14\u4f1a\u628a\u4f60\u5f53\u6210\u61c2\u5f97\u8c08\u6761\u4ef6\u7684\u4eba\uff0c\u53ef\u4ee5\u4ea4\u6362\u5230\u66f4\u5177\u4f53\u4f46\u4e5f\u66f4\u5371\u9669\u7684\u4fe1\u606f\u3002" },
  },
  otton: {
    fact: { label: "\u5148\u6309\u7a0b\u5e8f\u6838\u5bf9", outcome: "\u5965\u901a\u4f1a\u5148\u628a\u8bb0\u5f55\u8865\u9f50\uff0c\u4f46\u4e5f\u4f1a\u7ee7\u7eed\u628a\u4eba\u653e\u5728\u7a0b\u5e8f\u7684\u540e\u9762\u3002" },
    care: { label: "\u5148\u770b\u5177\u4f53\u7684\u4eba", outcome: "\u5965\u901a\u4f1a\u5f00\u59cb\u5728\u6848\u5377\u4e2d\u7559\u4e0b\u59d3\u540d\u548c\u7ec6\u8282\uff0c\u4ed6\u7684\u540e\u7eed\u5224\u65ad\u4f1a\u66f4\u5c11\u53ea\u770b\u89c4\u7ae0\u3002" },
    boundary: { label: "\u5148\u95ee\u7a0b\u5e8f\u7684\u8fb9\u754c", outcome: "\u5965\u901a\u4f1a\u627f\u8ba4\u4e00\u6761\u5408\u6cd5\u7a0b\u5e8f\u4e5f\u53ef\u80fd\u9063\u6f0f\u4eba\uff0c\u540e\u7eed\u4f1a\u8981\u6c42\u8865\u4e00\u6b65\u590d\u6838\u3002" },
  },
  castel: {
    fact: { label: "\u5148\u8ffd\u8bc1\u636e", outcome: "\u5361\u65af\u6cf0\u5c14\u4f1a\u628a\u4f60\u7684\u95ee\u9898\u8f6c\u6210\u4e0b\u4e00\u6b21\u68c0\u6d4b\u6e05\u5355\uff0c\u63d0\u9ad8\u8bc1\u636e\u7684\u53ef\u590d\u6838\u6027\u3002" },
    care: { label: "\u5148\u770b\u75c5\u4eba\u627f\u53d7\u4ec0\u4e48", outcome: "\u5361\u65af\u6cf0\u5c14\u4f1a\u5728\u8bc1\u636e\u6e05\u5355\u91cc\u540c\u65f6\u6807\u6ce8\u75c5\u4eba\u7684\u627f\u53d7\u548c\u98ce\u9669\u3002" },
    boundary: { label: "\u5148\u8bf4\u6e05\u5224\u65ad\u8303\u56f4", outcome: "\u5361\u65af\u6cf0\u5c14\u4f1a\u628a\u201c\u5df2\u77e5\u201d\u548c\u201c\u63a8\u6d4b\u201d\u5206\u5f00\uff0c\u907f\u514d\u4e00\u4e2a\u8bca\u65ad\u53d8\u6210\u57ce\u5e02\u547d\u4ee4\u3002" },
  },
};

const approachPrompts: Record<ForcedDialogueApproach, string> = {
  fact: "请把已知、未知和需要复核的部分分开。",
  care: "请先说说哪些人会先承受这个决定的代价。",
  boundary: "请说说谁可以拒绝，以及谁要为无法做到的事承担。",
};

const approachDeltas: Record<NpcId, Record<ForcedDialogueApproach, number>> = {
  rieux: { fact: 2, care: 1, boundary: 1 },
  tarrou: { fact: 1, care: 2, boundary: 3 },
  rambert: { fact: 1, care: 3, boundary: 2 },
  grand: { fact: 2, care: 1, boundary: 2 },
  paneloux: { fact: 2, care: 3, boundary: 1 },
  cottard: { fact: -1, care: 1, boundary: 3 },
  otton: { fact: 2, care: 3, boundary: 1 },
  castel: { fact: 3, care: 1, boundary: 2 },
};

export function getForcedDialogueApproaches(dialogue: ForcedDialogueDefinition): ForcedDialogueApproachDefinition[] {
  const ids: ForcedDialogueApproach[] = ["fact", "care", "boundary"];
  return ids.map((id, index) => ({
    id,
    label: approachCopy[dialogue.npcId][id].label,
    prompt: dialogue.prompts[index] ?? approachPrompts[id],
    outcome: approachCopy[dialogue.npcId][id].outcome,
    flags: [`forced_approach_${dialogue.id}_${id}`],
    relationshipDelta: approachDeltas[dialogue.npcId][id],
  }));
}

/**
 * These are mandatory narrative checkpoints, not AP actions. They make the
 * long intervals of the source material legible and ensure the central NPCs
 * react before the player records the next irreversible choice.
 */
export const forcedDialogues: ForcedDialogueDefinition[] = [
  { id: "fd-01-rieux-signal", subact: 1, npcId: "rieux", title: "里厄先问：你看见了什么", opening: "里厄没有先问你是否害怕，只问你在楼道里看见了什么。死鼠还没有一个能够改变城市的名字，但它已经改变了你看待这条街的方式。", purpose: "把第一条异常从氛围变成可核对的事实。", prompts: ["你认为这只死鼠意味着什么？", "我应该先记录什么？"], flags: ["forced_rieux_first_signal"], relationshipDelta: 2 },
  { id: "fd-05-castel-second-fever", subact: 5, npcId: "castel", title: "卡斯泰尔要求第二份病例", opening: "卡斯泰尔把两份病历并排放在灯下。他不愿意把判断说得比证据更快，却已经不允许你把第二个高热病人当作孤立事件。", purpose: "让医学判断在命名之前先进入行动。", prompts: ["你准备怎样确认病例之间的联系？", "如果证据还不完整，现在能做什么？"], flags: ["forced_castel_second_case"], relationshipDelta: 2 },
  { id: "fd-09-grand-public-word", subact: 9, npcId: "grand", title: "格朗修改第一句公开话", opening: "格朗把通告的第一句读了三遍。他知道一句话不能让疾病消失，却也知道模糊的句子会让每个人自行补写最可怕的部分。", purpose: "把公共语言变成可追责的选择。", prompts: ["怎样的措辞才算诚实？", "为什么一份通告要留下未知？"], flags: ["forced_grand_public_word"], relationshipDelta: 2 },
  { id: "fd-11-rieux-gates", subact: 11, npcId: "rieux", title: "城门关闭前的最后一次确认", opening: "城门还没有完全合上。里厄要求你再看一遍病房和城门的名单，因为一旦封锁开始，任何遗漏都会比现在更难补回。", purpose: "让封城从行政动作变成具体的人命和路径。", prompts: ["封城最先会伤害谁？", "名单里最不能遗漏什么？"], flags: ["forced_rieux_gates"], relationshipDelta: 2 },
  { id: "fd-13-rambert-letter", subact: 13, npcId: "rambert", title: "朗贝尔把私人生活带到桌面", opening: "朗贝尔把信封压在登记表上。他知道城里还有更大的灾难，却拒绝承认自己的生活因此就不再重要。", purpose: "让个人幸福与公共责任正面相遇，而不是互相取消。", prompts: ["你为什么还想离开？", "留下和被迫留下有什么不同？"], flags: ["forced_rambert_private_life"], relationshipDelta: 2 },
  { id: "fd-16-tarrou-ward", subact: 16, npcId: "tarrou", title: "塔鲁在病房门口停下", opening: "塔鲁没有马上走进病房。他先看交班表上那些被划掉的名字，然后问你：一支队伍究竟是在帮助别人，还是在把自己变成另一种消耗品？", purpose: "把志愿行动的伦理边界提前放进玩家视野。", prompts: ["志愿者也应该被保护吗？", "怎样判断自己已经承担够多？"], flags: ["forced_tarrou_ward_boundary"], relationshipDelta: 3 },
  { id: "fd-20-grand-routine", subact: 20, npcId: "grand", title: "格朗记录封锁已经变成日常", opening: "格朗把一周的封锁申请摞成一叠。他说，最危险的时刻不一定是城门关闭，而是所有人开始觉得城门永远不会打开。", purpose: "提醒玩家关注制度化等待带来的隐性代价。", prompts: ["怎样记录那些没有被规程容纳的人？", "秩序什么时候会变成遗忘？"], flags: ["forced_grand_lockdown_routine"], relationshipDelta: 2 },
  { id: "fd-22-rieux-summer", subact: 22, npcId: "rieux", title: "里厄承认夏天不会替人回答", opening: "热浪让病房里的每一次移动都变得更慢。里厄擦掉额头的汗，只说今天仍然要把能做的事情做完。", purpose: "把漫长中段的疲惫转化为持续行动的动力。", prompts: ["如果看不到尽头，为什么还要继续？", "医生最害怕什么？"], flags: ["forced_rieux_summer"], relationshipDelta: 2 },
  { id: "fd-27-tarrou-roster", subact: 27, npcId: "tarrou", title: "塔鲁要求每个人说出边界", opening: "塔鲁把空白交班表推到队伍中央。他不再问谁愿意多做一班，而是问谁已经不能再做下一班。", purpose: "把休息、隔离和互相接替变成玩家可以影响的公共问题。", prompts: ["为什么边界也属于责任？", "一个人停下来时，队伍怎样接住他？"], flags: ["forced_tarrou_roster_boundary"], relationshipDelta: 3 },
  { id: "fd-31-otton-witness", subact: 31, npcId: "otton", title: "奥通第一次不只问程序", opening: "奥通法官仍然带着程序性的语气走到病房门口，但这一次，他先问孩子有没有被叫过名字。", purpose: "让奥通的转变在正式选择前发生，避免人物只靠结局说明改变。", prompts: ["程序之外还剩下什么？", "你现在想让记录留下什么？"], flags: ["forced_otton_witness"], relationshipDelta: 3 },
  { id: "fd-36-paneloux-belief", subact: 36, npcId: "paneloux", title: "帕纳卢放下一个完整答案", opening: "帕纳卢准备再次讲话，却把原本写好的结论折了起来。他说，自己现在更愿意先承认不知道，再谈应该怎样陪伴眼前的人。", purpose: "让信仰从解释痛苦转向承担痛苦。", prompts: ["你还相信原来的解释吗？", "如果不能解释，语言还能做什么？"], flags: ["forced_paneloux_revised_belief"], relationshipDelta: 2 },
  { id: "fd-42-rambert-return", subact: 42, npcId: "rambert", title: "朗贝尔面对重新打开的城门", opening: "城门终于出现了可以通过的时段。朗贝尔没有立刻往外走，他先问第一批回城的人会遇见怎样的名单。", purpose: "让“自由”与“回到他人身边”同时进入结尾段落。", prompts: ["重新开放意味着一切结束了吗？", "你现在最想寻找谁？"], flags: ["forced_rambert_return"], relationshipDelta: 2 },
  { id: "fd-50-rieux-last-page", subact: 50, npcId: "rieux", title: "里厄拒绝把最后一页写成保证", opening: "最后一页只剩下几行空白。里厄看着那些数字和姓名，说城市可以记录一次退潮，却不能替未来保证灾难不会回来。", purpose: "让终局回到主题：记忆、警惕和继续行动。", prompts: ["最后一页应该留下什么？", "如果疾病还会回来，我们能准备什么？"], flags: ["forced_rieux_last_page"], relationshipDelta: 3 },
];

export function getForcedDialogue(subact: number, completed: string[] = []) {
  return forcedDialogues.find((dialogue) => dialogue.subact === subact && !completed.includes(dialogue.id));
}
