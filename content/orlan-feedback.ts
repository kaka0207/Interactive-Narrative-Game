import { getNpcProfile } from "@/content/npc-data";
import { storyLocations } from "@/content/orlan-story";
import type { ChoiceDefinition, GameState, LocationId, NpcId, SceneId, StatKey } from "@/lib/types";

export interface SceneReaction { title: string; body: string; source: string; tone: "red" | "sage" | "ochre"; }

const visibleStats: Array<[StatKey, string]> = [["epidemic", "疫情压力"], ["trust", "公众信任"], ["resources", "医疗资源"], ["solidarity", "社会团结"]];

function signed(value: number) { return value > 0 ? `+${value}` : `${value}`; }
function locationName(id: LocationId) { return storyLocations.find((location) => location.id === id)?.shortName ?? id; }

export function getChoiceImpactNotes(choice: ChoiceDefinition) {
  const notes: string[] = [];
  if (choice.clue) notes.push(`新线索入档：${choice.clue}`);
  for (const [key, label] of visibleStats) {
    const value = choice.deltas[key];
    if (typeof value === "number" && value !== 0) notes.push(`${label} ${signed(value)}`);
  }
  for (const [id, value] of Object.entries(choice.relationshipDeltas ?? {})) {
    if (typeof value === "number" && value !== 0) notes.push(`${getNpcProfile(id as NpcId).name}关系 ${signed(value)}`);
  }
  if (choice.unlocks?.length) notes.push(`地点开放：${choice.unlocks.map(locationName).join("、")}`);
  return notes.slice(0, 4);
}

export function getSceneReactions(state: Pick<GameState, "flags" | "stats" | "relationships" | "npcStates">, sceneId: SceneId): SceneReaction[] {
  const reactions: SceneReaction[] = [];
  const add = (reaction: SceneReaction) => reactions.push(reaction);

  if (sceneId === "p1-clinic" && state.flags.market_listened) add({ title: "市场的回声已经传到诊所", body: "几名摊主把各自街区的发热情况写在纸袋背面送来。调查不再只来自办公室，它开始沿着买卖和闲谈自己寻找方向。", source: "上一场选择的延迟反应", tone: "sage" });
  if (sceneId === "p1-clinic" && state.flags.market_cleaned) add({ title: "被擦掉的痕迹仍然留下", body: "清洁工说楼道已经恢复原样，但他又提到另一条街也出现了相同的气味。没有编号的消息只能靠口述抵达这里。", source: "上一场选择的延迟反应", tone: "red" });
  if (sceneId === "p1-clinic" && state.flags.market_clinic) add({ title: "里厄提前留了一张空白表", body: "里厄没有追问你在市场说了什么，只把一张接触者登记表放到桌边。他已经把‘可能有人会来’当成了今天的一部分。", source: "上一场选择的延迟反应", tone: "ochre" });

  if (sceneId === "p1-clinic" && state.flags.rats_households_checked) add({ title: "楼道住户把第一张接触表送进诊所", body: "里厄看到的已经不只是一具死鼠。几户住户写下了时间、楼层和共同使用过的水龙头，异常开始拥有可以被追查的路径。", source: "第1日场景行动的延迟反应", tone: "sage" });
  if (sceneId === "p1-clinic" && state.flags.rats_disinfected_first) add({ title: "消毒先于证据抵达了诊所", body: "楼道恢复得很快，卡斯泰尔却发现最早的痕迹已经不完整。城市得到了短暂的安全感，也失去了一部分可以反复核对的事实。", source: "第1日场景行动的延迟反应", tone: "ochre" });
  if (sceneId === "p1-townhall" && state.flags.clinic_castel_review) add({ title: "卡斯泰尔的圈注被带上了会议桌", body: "几处症状差异被夹在报告里。它们还不能命名疾病，却让‘证据不足’不再等于‘什么都没有发生’。", source: "第4日场景行动的延迟反应", tone: "sage" });
  if (sceneId === "p2-inside" && state.flags.gate_medical_channel) add({ title: "绿色通道留下了新的登记方式", body: "城门内出现了一栏专门记录就医者和陪护者。它让一些人及时进城，也让隔离规则第一次承认人的需要并不整齐。", source: "第8日场景行动的延迟反应", tone: "sage" });
  if (sceneId === "p2-ward" && state.flags.inside_family_check) add({ title: "家属改正了隔离名单", body: "有几个人原本只存在于门外的等待里。名单被改过的痕迹保留下来，下一班不能再假装它从一开始就完整。", source: "第10日场景行动的延迟反应", tone: "ochre" });
  if (sceneId === "p3-grand" && state.flags.ration_ward_reserved) add({ title: "病房的配给先到了，港口的质问也到了", body: "病房撑过了最紧的一段时间，但配给表上出现了新的空格。格朗开始记录谁被优先照顾，也记录谁因此等待。", source: "第12日场景行动的延迟反应", tone: "ochre" });
  if (sceneId === "p3-priority" && state.flags.grand_sentence_rewritten) add({ title: "格朗带来了一张没有漂亮句子的表", body: "表格里只有姓名、时间和还没有答案的空白。它让床位分配更难被一句整齐的话遮过去。", source: "第18日场景行动的延迟反应", tone: "sage" });
  if (sceneId === "p4-panel" && state.flags.volunteer_refusal_right) add({ title: "志愿队开始把拒绝写进交班", body: "一名志愿者没有出现在今晚的危险班次里，旁边却有清楚的复查日期。保护不再只能等到有人倒下以后才被承认。", source: "第20日场景行动的延迟反应", tone: "sage" });
  if (sceneId === "p2-inside" && state.flags.letter_open_channel) add({ title: "一封信找到了一条窄路", body: "朗贝尔收到回信的消息后暂时安静下来。他没有说会不会离开，只把那张纸折好，放进了自己的口袋。", source: "上一场选择的延迟反应", tone: "sage" });
  if (sceneId === "p2-inside" && state.flags.letter_sealed) add({ title: "城门仍然完整，人的去向变得模糊", body: "申请被收进文件夹，没有人当场拒绝它，也没有人承诺它会被看见。朗贝尔开始更频繁地询问下一班车的时间。", source: "上一场选择的延迟反应", tone: "ochre" });
  if (sceneId === "p2-inside" && state.flags.letter_public) add({ title: "私人请求变成了公共争论", body: "广播室收到一封不适合播出的信。它没有被读出来，却让几名工作人员开始讨论：封城是否也应该解释自己让谁留下。", source: "上一场选择的延迟反应", tone: "red" });

  if (sceneId === "p3-grand" && state.flags.dispatch_protected) add({ title: "卫生队少了一双手，多了一条边界", body: "塔鲁重新排了今晚的班次，把发热志愿者的名字从名单上划掉，又在旁边写上复查日期。保护人不再只是口头的原则。", source: "上一场选择的延迟反应", tone: "sage" });
  if (sceneId === "p3-grand" && state.flags.dispatch_pushed) add({ title: "‘只完成这一班’开始有了名字", body: "转运表上出现了几处熟悉的笔迹。有人还在工作，也有人已经被写进隔离名单。之前的决定现在变成了需要解释的数字。", source: "上一场选择的延迟反应", tone: "red" });
  if (sceneId === "p3-grand" && state.flags.dispatch_ordered) add({ title: "夜班交接变得更慢，也更清楚", body: "你把排队顺序和理由贴在门边。等待没有缩短，但下一班的人不必重新猜测谁已经被看见。", source: "上一场选择的延迟反应", tone: "ochre" });

  if (sceneId === "p4-belief" && state.flags.lantern_names) add({ title: "灯下的名字被重新抄了一遍", body: "塔鲁把一份没有完整地址的名单交给你。它不能立刻找到所有人，却让纪念不再只停留在一句模糊的‘有人失去’。", source: "上一场选择的延迟反应", tone: "sage" });
  if (sceneId === "p4-belief" && state.flags.lantern_silent) add({ title: "夜巡记录留在了抽屉里", body: "巡查继续进行，但没人知道今晚的名单是否会进入下一次会议。沉默让工作更容易继续，也让它更难被追问。", source: "上一场选择的延迟反应", tone: "ochre" });
  if (sceneId === "p4-belief" && state.flags.lantern_paneloux) add({ title: "帕纳卢先看见了名单，再准备讲话", body: "他没有马上修改讲稿，只要求把每个名字的来源写清楚。语言还没有改变，语言面对的对象已经改变。", source: "上一场选择的延迟反应", tone: "red" });

  if (sceneId === "p4-pain" && state.flags.otton_witnessed_ward) add({ title: "奥通已经听过这段记录", body: "他站在门边，没有要求你删掉任何一句，只问这份记录最后会交到谁手里。制度的旁听变成了一个父亲必须回答的问题。", source: "第22日场景行动的延迟反应", tone: "ochre" });
  if (sceneId === "p4-night" && state.flags.pain_record_copy) add({ title: "一份副本离开了病房", body: "奥通把纸折得很小，放进外套内袋。下一班仍然会看到正式记录，但这一次，痛苦也有了一个不属于档案柜的去处。", source: "第23日场景行动的延迟反应", tone: "sage" });
  if (sceneId === "p4-night" && state.flags.pain_serum_recorded) add({ title: "血清记录多了一行不愿被简化的反应", body: "卡斯泰尔把孩子的治疗反应和失败原因写在同一页。科学获得了经验，旁边也留下了不能被数字抹平的代价。", source: "第23日场景行动的延迟反应", tone: "ochre" });
  if (sceneId === "p4-belief" && state.flags.tarrou_note_shared) add({ title: "塔鲁的沉默已经被志愿队读到", body: "有人在轮班表背面写下了自己的犹豫。队伍没有因此变得一致，却开始承认每一次承担都需要有人说明。", source: "第24日场景行动的延迟反应", tone: "sage" });
  if (sceneId === "p4-night" && state.flags.belief_names_heard) add({ title: "帕纳卢在交接前先问起名字", body: "他没有立刻谈论意义，只问名单上的人是否有人通知过家属。语言还没有完全改变，语言面对的人已经改变。", source: "第26日场景行动的延迟反应", tone: "sage" });
  if (sceneId === "p5-opening" && state.flags.recovery_watch_kept) add({ title: "退潮没有关闭最后一扇报告窗口", body: "城门准备打开时，夜间报告仍有人接听。恢复因此不是一句宣布，而是一段需要继续承担的观察。", source: "第29日场景行动的延迟反应", tone: "sage" });
  if (sceneId === "p5-memory" && state.flags.cleanup_family_claims) add({ title: "清理前有人认领了病房里的东西", body: "一只杯子、一条围巾和几张没有归档的纸回到了家属手里。临时病房没有被完整地抹掉。", source: "第32日场景行动的延迟反应", tone: "ochre" });
  if (sceneId === "p5-after" && state.flags.memory_missing_names) add({ title: "纪念墙留下了没有结论的姓名", body: "失踪者名单没有被藏进附录。它让城市的恢复显得不那么整齐，却提醒人们有些等待没有随着城门打开结束。", source: "第33日场景行动的延迟反应", tone: "sage" });
  if (sceneId === "p5-epilogue" && state.flags.post_crisis_review) add({ title: "最后一页仍然允许被重新打开", body: "档案没有把复核窗口关成一个漂亮的结论。下一任记录员知道，城市可以继续生活，也必须继续检查自己遗漏了什么。", source: "第34日场景行动的延迟反应", tone: "sage" });
  if (sceneId === "p5-memory" && state.flags.cleanup_archived) add({ title: "临时病房没有被完全清空", body: "木板被拆走了，交接表和床位记录被留下来。它们占不了多少空间，却让恢复不再等同于删除。", source: "上一场选择的延迟反应", tone: "sage" });
  if (sceneId === "p5-memory" && state.flags.cleanup_burned) add({ title: "灰烬比纸更轻，问题没有因此消失", body: "清理工作完成得很快。有人因此松了一口气，也有人在寻找一份旧记录时发现，某些名字已经没有第二个出处。", source: "上一场选择的延迟反应", tone: "red" });
  if (sceneId === "p5-memory" && state.flags.cleanup_shared) add({ title: "档案馆的门第一次在晚上打开", body: "市民带着自己的纸张来核对名字和日期。争执变多了，错误也更容易被发现，城市开始用不整齐的方式修补记忆。", source: "上一场选择的延迟反应", tone: "ochre" });

  if (sceneId === "p3-volunteers" && state.flags.dispatch_cost_recorded) add({ title: "缺席者被写进了下一班", body: "格朗把带病出勤造成的空位单独列出。塔鲁不再只问谁能来，而是先确认谁已经安全、谁需要被替换。", source: "对上一幕代价的后续处理", tone: "ochre" });
  if (sceneId === "p4-tarrou" && state.flags.volunteer_refusal_right) add({ title: "志愿不再等于必须牺牲", body: "新的交班表留出了拒绝危险班次的位置。有人因此抱怨路线变慢，也有人第一次相信自己可以回来，而不是只能倒下。", source: "上一场选择的制度化反应", tone: "sage" });
  if (sceneId === "p4-night" && state.flags.memory_wall_family_care) add({ title: "一份记录先回到了家属手里", body: "奥通把副本收好，没有要求它立刻进入广播。痛苦没有被公开消费，却也没有从这座城市的记忆里消失。", source: "上一场选择的私人回声", tone: "ochre" });
  if (sceneId === "p5-opening" && state.flags.cottard_ledger_verified) add({ title: "第二本账让恢复变得不那么整齐", body: "仓库复核发现，几批药品确实绕过了正式配给。城市可以重新开门，但不能把“有人得到了帮助”和“分配没有问题”写成同一句话。", source: "对灰色合作的后续追问", tone: "red" });
  if (sceneId === "p5-epilogue" && state.flags.rambert_read_names) add({ title: "朗贝尔读完了名单才走下城门", body: "他没有替名单上的人解释，也没有把自己的离开说成答案。城门恢复了流动，缺席者仍然占据着广播结束后的那段安静。", source: "朗贝尔人物线的最终回收", tone: "sage" });
  if (sceneId.startsWith("p2-") && state.stats.trust < 38) add({ title: "城市开始自己填补空白", body: "街上的传闻比公告更快抵达。每一次没有解释的变化，都会被人用自己的猜测补上。", source: "公众信任低于安全线", tone: "red" });
  if (sceneId.startsWith("p3-") && state.stats.resources < 30) add({ title: "资源表上的红线被划掉了", body: "调度员把几项原本默认存在的服务改成了‘视情况安排’。接下来每一次帮助都要先找到可以取消的另一项工作。", source: "医疗资源低于安全线", tone: "ochre" });
  if (sceneId.startsWith("p4-") && state.stats.solidarity >= 60) add({ title: "病房门口出现了主动留下的人", body: "有人带来洗好的床单，有人替夜班写下家属电话。它们没有让病房变得轻松，却让下一班不必独自面对它。", source: "社会团结达到可见水平", tone: "sage" });

  return reactions.slice(0, 2);
}
