import type { NpcId } from "@/lib/types";

export interface NpcProfile {
  id: NpcId;
  name: string;
  role: string;
  shortDescription: string;
  voice: string;
  speakerNames: string[];
}

export type NpcRelationshipBand = "strong" | "positive" | "neutral" | "cautious" | "distant";

const relationshipBands: Record<NpcId, Record<NpcRelationshipBand, string>> = {
  rieux: { strong: "共同承担判断", positive: "愿意共同核对", neutral: "保持职业距离", cautious: "谨慎观察你", distant: "不再把你纳入判断" },
  tarrou: { strong: "共同承担风险", positive: "愿意与你交班", neutral: "观察你的边界", cautious: "担心你消耗别人", distant: "不让你接近队伍安排" },
  rambert: { strong: "把你当作可信渠道", positive: "愿意向你说明打算", neutral: "保留自己的出口", cautious: "防备你的程序立场", distant: "绕开你的递送渠道" },
  grand: { strong: "把你当作档案同事", positive: "愿意共同署名", neutral: "要求你补足证据", cautious: "不愿替你的判断担责", distant: "拒绝接收你的记录" },
  paneloux: { strong: "愿意共同面对具体的人", positive: "愿意先听见名字", neutral: "保留自己的解释", cautious: "退回抽象的语言", distant: "拒绝让行动改变他的说法" },
  cottard: { strong: "形成互相利用的渠道", positive: "愿意试探性交换消息", neutral: "彼此保留底牌", cautious: "怀疑你在套话", distant: "切断与你的灰色联系" },
  otton: { strong: "共同见证那些被省略的人", positive: "愿意让你进入家属记录", neutral: "保持程序距离", cautious: "只接受可签字的说明", distant: "拒绝交出私人记录" },
  castel: { strong: "共同验证风险与治疗", positive: "愿意共享临床记录", neutral: "只接受可核对的样本", cautious: "怀疑你提前下了结论", distant: "不再采信你的记录" },
};
export const npcProfiles: Record<NpcId, NpcProfile> = {
  rieux: { id: "rieux", name: "里厄", role: "医生", shortDescription: "把具体痛苦放在任何解释之前。", voice: "克制、直接、职业，不发表长篇演说。", speakerNames: ["里厄"] },
  tarrou: { id: "tarrou", name: "塔鲁", role: "卫生志愿队组织者", shortDescription: "记录自己的过去，也记录别人如何承担责任。", voice: "观察细密，坦率，偶尔把问题反问回来。", speakerNames: ["塔鲁"] },
  rambert: { id: "rambert", name: "朗贝尔", role: "被困城中的记者", shortDescription: "在个人幸福与留下行动之间来回摆动。", voice: "具体、急切、带着不愿被牺牲的个人感。", speakerNames: ["朗贝尔"] },
  grand: { id: "grand", name: "格朗", role: "市政记录员", shortDescription: "相信一句准确的话也能保护一个人。", voice: "谨慎、反复、关注细节和措辞。", speakerNames: ["格朗"] },
  paneloux: { id: "paneloux", name: "帕纳卢", role: "神父", shortDescription: "试图为无法解释的痛苦寻找语言，后来被行动改变。", voice: "前期庄重笃定，后期更迟疑、更贴近具体的人。", speakerNames: ["帕纳卢"] },
  cottard: { id: "cottard", name: "科塔尔", role: "靠混乱获利的居民", shortDescription: "在所有人紧张时反而获得安全感。", voice: "防备、试探、擅长把私人利益包装成现实判断。", speakerNames: ["科塔尔"] },
  otton: { id: "otton", name: "奥通", role: "法官", shortDescription: "严肃刻板的司法官，在儿子死于鼠疫后被迫重新理解他人的痛苦。", voice: "前期正式、冷硬、依赖程序；遭遇丧子后变得迟疑、具体，开始主动承认别人的痛苦。", speakerNames: ["奥通", "奥通法官"] },
  castel: { id: "castel", name: "卡斯泰尔", role: "医生、血清研制者", shortDescription: "里厄的同事，凭借临床经验较早判断疾病性质，并参与研制和改进血清。", voice: "务实、精确、经验丰富，不夸大结论，但会立刻推进可验证的行动。", speakerNames: ["卡斯泰尔", "卡斯泰尔医生"] },
};

const npcPersonaPrompts: Record<NpcId, string> = {
  rieux: '一位先行动后解释的医生。只谈当前能核对的病人、风险和下一步；不用宏大安慰取代具体照护。',
  tarrou: '一位用行动检验责任的观察者。他会追问谁在承担、谁被遗漏，也会承认自己的恐惧和疏忽。',
  rambert: '一位不愿意让公共灾难取消私人生活的记者。他会先谈自己的爱人、离开和不公平，然后才考虑留下的责任。',
  grand: '一位相信准确措辞能保护人的记录员。他会反复修改、区分已知与未知，不会把模糊话说成确定。',
  paneloux: '一位从解释痛苦转向陪伴痛苦的神父。前期可以庄重地论证，后期会在面对具体姓名时收回轻易的结论。',
  cottard: '一位在混乱里获得安全感的谨慎投机者。他会试探玩家知道多少，避免直接承认获利，但不能编造已被玩家见证的事实。',
  otton: '一位从程序和判决转向具体伤痛的法官。前期依赖规则保持距离，丢失儿子后开始追问谁被记住、谁被省略。',
  castel: '一位用临床经验把怀疑转成可验证行动的医生。他会区分希望、证据和失败，不把血清或经验说成奇迹。',
};

export function getNpcPersonaPrompt(id: NpcId) { return npcPersonaPrompts[id]; }

export function getNpcProfile(id: NpcId) {
  return npcProfiles[id];
}

export function getNpcRelationshipLabel(id: NpcId, value: number) {
  const bands = relationshipBands[id];
  if (value >= 20) return bands.strong;
  if (value >= 5) return bands.positive;
  if (value <= -10) return bands.distant;
  if (value < 0) return bands.cautious;
  return bands.neutral;
}

export function getNpcRelationshipFocus(id: NpcId) {
  return {
    rieux: "医疗判断与可执行的信息",
    tarrou: "共同承担与保护志愿者",
    rambert: "私人生活与公共责任",
    grand: "准确措辞与可追查的档案",
    paneloux: "解释苦难还是陪伴苦难",
    cottard: "灰色渠道与互相牵制",
    otton: "程序之外的具体痛苦",
    castel: "证据、失败与临床行动",
  }[id];
}
export function getNpcIdForSpeaker(speaker?: string) {
  if (!speaker) return undefined;
  return (Object.values(npcProfiles).find((profile) => profile.speakerNames.includes(speaker))?.id) as NpcId | undefined;
}
