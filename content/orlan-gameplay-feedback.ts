import { getNpcProfile } from "@/content/npc-data";
import type { GameState, NpcId, SceneId } from "@/lib/types";
import type { SceneReaction } from "@/content/orlan-feedback";

export function getGameplayReactions(state: Pick<GameState, "stats" | "relationships" | "npcStates" | "flags">, sceneId: SceneId): SceneReaction[] {
  const reactions: SceneReaction[] = [];
  if (state.stats.epidemic >= 70) reactions.push({ title: "病例数字开始反过来安排城市", body: "卫生处不再只是处理已经发生的事情。每一次新的发热都会抢走下一项行动的时间，原本可以稍后处理的工作被迫排到今天。", source: "疫情压力达到危险区", tone: "red" });
  if (state.stats.solidarity < 25) reactions.push({ title: "互助网络出现断口", body: "同一条街上的人开始各自关门。没有人愿意先承担搬运、通报或照看病人的风险，正式队伍因此要花更多时间寻找可以替代的人。", source: "社会团结低于安全线", tone: "ochre" });
  if (state.stats.resources < 25) reactions.push({ title: "每一项帮助都要先取消另一项工作", body: "调度表上出现了越来越多的划线。资源不足不会让问题消失，只会迫使城市决定谁必须继续等待。", source: "医疗资源低于安全线", tone: "red" });
  if (state.stats.trust >= 70) reactions.push({ title: "人们开始主动递送未登记的消息", body: "市民不再只等待广播。他们把地址、症状和失联者的名字交给愿意记录的人，调查范围因此比办公室更快地扩展开来。", source: "公众信任达到高位", tone: "sage" });
  if ((state.relationships.rieux ?? 0) >= 24 && state.npcStates.rieux.available) reactions.push({ title: "里厄把一项判断交给你共同承担", body: "他不再只把完成后的表格递给你，而是让你先看见还没有答案的部分。你获得了更早的线索，也必须承受更早的责任。", source: "里厄关系达到深入记录", tone: "sage" });
  if ((state.relationships.tarrou ?? 0) >= 24 && state.npcStates.tarrou.available) reactions.push({ title: "塔鲁愿意让你看见轮班表背后的争论", body: "卫生队的安排不再只是一个地点列表。谁被保护、谁被留下、谁主动承担风险，都开始成为下一次交班必须解释的内容。", source: "塔鲁关系达到深入记录", tone: "sage" });
  if (sceneId.startsWith("p5-") && state.flags.recovery_inventory) reactions.push({ title: "恢复期仍然保留着使用过的痕迹", body: "仓库里的每一项物资都有去处。城市可以重新开门，但不能再假装自己从未需要过这些东西。", source: "调查留下的长期反应", tone: "ochre" });
  return reactions.slice(0, 2);
}


/**
 * Short, deterministic NPC actions shown after the player has changed the
 * conditions around them. These are authored state reactions, not AI output:
 * the model may add prose, but it never decides who acts or what changes.
 */
export function getNpcAgencyReactions(
  state: Pick<GameState, "flags" | "stats" | "relationships" | "npcStates">,
  sceneId: SceneId,
): SceneReaction[] {
  const reactions: SceneReaction[] = [];
  const add = (npcId: NpcId, title: string, body: string, tone: SceneReaction["tone"]) => {
    reactions.push({
      title: `${getNpcProfile(npcId).name}：${title}`,
      body,
      source: "NPC主动行动 / 你的记录已经改变了他的下一步",
      tone,
    });
  };

  if (sceneId === "p1-clinic" && state.flags.report_sent_clinic) {
    add("rieux", "把你的报告夹进病例复核", "里厄没有把死鼠当成结论，但他把地址、时间和症状交给卡斯泰尔，要求下一班先去核对接触者。", "sage");
  } else if (sceneId === "p1-clinic" && state.flags.report_delayed) {
    add("rieux", "先派人重新寻找第一份记录", "报告还没有抵达诊所。里厄只能依靠口述重建地址，第一轮判断因此被迫从不完整的记忆开始。", "ochre");
  }
  if (sceneId === "p1-townhall" && state.flags.townhall_bed_count) {
    add("rieux", "把床位余量带进会议争论", "他不再只解释病人的症状，而是把今晚会耗尽的床位数字放到市政官员面前。", "sage");
  }
  if (sceneId === "p2-inside" && state.flags.letter_open_channel) {
    add("rambert", "暂时保留这条私人渠道", "朗贝尔没有要求你替他打开城门。他开始把这条递送路线当作仍然可以信任的窄路。", "sage");
  } else if (sceneId === "p2-inside" && state.flags.letter_sealed) {
    add("rambert", "绕开你的桌面寻找出口", "正式申请仍在流程里，但朗贝尔开始自己询问下一班车和城门换岗时间，不再等待你的解释。", "ochre");
  }
  if (sceneId === "p2-ward" && (state.flags.quarantine_supply_list || state.flags.inside_family_check)) {
    add("tarrou", "把隔离区的缺口写进交班表", "塔鲁没有把你的清单当成行政附件，而是要求下一班逐项确认水、毯子和家属联系是否真的抵达。", "sage");
  }
  if (sceneId === "p3-volunteers" && state.flags.dispatch_protected) {
    add("tarrou", "把保护志愿者变成排班规则", "塔鲁划掉发热志愿者的名字，又写下复查日期。队伍少了一双手，但不再把坚持理解成必须继续暴露。", "sage");
  } else if (sceneId === "p3-volunteers" && state.flags.dispatch_pushed) {
    add("tarrou", "要求你解释谁被推上了下一班", "他没有立刻拒绝你的调度，但把带病出勤和空缺都单独记录下来，准备在交班时公开追问。", "red");
  }
  if (sceneId === "p4-pain" && (state.flags.otton_witnessed_ward || state.flags.otton_child_witness)) {
    add("otton", "要求记录里保留孩子的名字", "奥通不再只问程序是否完成。他要求看见病房里的具体经历，并追问这份记录最后会交到谁手里。", "ochre");
  }
  if (sceneId === "p4-night" && state.flags.pain_record_copy) {
    add("otton", "把副本带出病房", "他没有要求广播这段痛苦，只把副本折好带走，让它同时成为家属的记忆和制度之外的证据。", "ochre");
  } else if (sceneId === "p4-night" && state.flags.pain_serum_recorded) {
    add("castel", "把失败反应写进下一轮实验", "卡斯泰尔接受这页记录会让治疗显得更残酷，但他仍把剂量、反应和失败原因放在同一张表上。", "sage");
  }
  if (sceneId === "p4-belief" && state.flags.belief_names_heard) {
    add("paneloux", "在解释之前先问起名字", "帕纳卢没有马上修改整篇讲稿，只要求确认名单来源。语言还没有改变，它面对的人已经改变。", "ochre");
  }
  if (sceneId === "p5-opening" && (state.flags.recovery_watch_kept || state.flags.return_family_contact)) {
    add("grand", "为重新开放保留复核窗口", "格朗把病例下降、家属核对和仍未解释的缺口放在同一份开放记录里，拒绝把恢复写成一句结束语。", "sage");
  }
  if (sceneId === "p5-epilogue" && (state.flags.post_crisis_review || state.flags.final_ledger_complete)) {
    add("rieux", "把最后一页留给下一次异常", "里厄接受城市正在恢复，但不愿把退潮写成保证。他把下一次复核的位置留在你们共同完成的最后一页。", "sage");
  }


  if (sceneId === "p1-decree" && state.flags.briefing_sources_checked) {
    add("grand", "\u628a\u6765\u6e90\u680f\u653e\u8fdb\u6b63\u5f0f\u901a\u544a", "\u683c\u6717\u628a\u5e7f\u64ad\u5e95\u7a3f\u7684\u65f6\u95f4\u548c\u6765\u6e90\u5199\u8fdb\u901a\u544a\u9644\u4ef6\uff0c\u8ba9\u660e\u5929\u7684\u4fee\u6539\u80fd\u591f\u56de\u5230\u4eca\u5929\u7684\u539f\u4ef6\u3002", "sage");
  }
  if (sceneId === "p1-decree" && state.flags.briefing_question_line) {
    add("rieux", "\u4e3a\u5e7f\u64ad\u7559\u4e0b\u56de\u8bbf\u65f6\u95f4", "\u91cc\u5384\u8981\u6c42\u5c06\u5e02\u6c11\u8ffd\u95ee\u4e2d\u6d89\u53ca\u75c7\u72b6\u548c\u5730\u5740\u7684\u90e8\u5206\u9012\u56de\u8bca\u6240\uff0c\u8ba9\u5e7f\u64ad\u4e0d\u53ea\u662f\u4e00\u6b21\u53d1\u5e03\u3002", "sage");
  }
  if (sceneId === "p2-letter" && state.flags.backchannel_recipient_checked) {
    add("rambert", "\u628a\u6536\u4ef6\u4eba\u5199\u6e05", "\u6717\u8d1d\u5c14\u4e0d\u518d\u53ea\u4fdd\u7559\u4e00\u5c01\u6ca1\u6709\u5730\u5740\u7684\u4fe1\uff0c\u4ed6\u5f00\u59cb\u4e3a\u6bcf\u4e00\u4efd\u7533\u8bf7\u7559\u4e0b\u53ef\u4ee5\u88ab\u56de\u590d\u7684\u5177\u4f53\u6536\u4ef6\u4fe1\u606f\u3002", "sage");
  }
  if (sceneId === "p2-letter" && state.flags.backchannel_review_window) {
    add("grand", "\u628a\u4f8b\u5916\u7533\u8bf7\u653e\u8fdb\u516c\u5f00\u590d\u6838", "\u683c\u6717\u5f00\u59cb\u4e3a\u5c01\u57ce\u7533\u8bf7\u5355\u72ec\u7559\u51fa\u590d\u6838\u680f\uff0c\u4e5f\u628a\u8c01\u6ca1\u6709\u88ab\u63a5\u4f4f\u5199\u6210\u4e00\u9879\u9700\u8981\u56de\u8bbf\u7684\u7f3a\u53e3\u3002", "ochre");
  }
  if (sceneId === "p3-night-route" && state.flags.assembly_gap_recorded) {
    add("tarrou", "\u628a\u672a\u5b8c\u6210\u8def\u7ebf\u7eb3\u5165\u4ea4\u73ed", "\u5854\u9c81\u6ca1\u6709\u628a\u7f3a\u53e3\u5f53\u6210\u5931\u8d25\u9690\u85cf\u8d77\u6765\uff0c\u800c\u662f\u6309\u7167\u8868\u4e0a\u6ca1\u6709\u5b8c\u6210\u7684\u90e8\u5206\u91cd\u65b0\u5b89\u6392\u4e0b\u4e00\u73ed\u3002", "sage");
  }
  if (sceneId === "p3-night-route" && state.flags.assembly_safety_boundary) {
    add("tarrou", "\u5728\u6392\u73ed\u8868\u4e0a\u7559\u51fa\u9000\u573a\u4f4d\u7f6e", "\u5854\u9c81\u628a\u53d1\u70ed\u5fd7\u613f\u8005\u7684\u66ff\u73ed\u65e5\u671f\u5199\u6e05\u695a\uff0c\u4e5f\u4e3a\u90a3\u6761\u56e0\u6b64\u53d8\u7a7a\u7684\u8def\u7ebf\u8bf4\u660e\u8c01\u4f1a\u56de\u53bb\u590d\u67e5\u3002", "sage");
  }
  if (sceneId === "p4-night" && state.flags.hearing_names_indexed) {
    add("grand", "\u628a\u516c\u4f17\u95ee\u9898\u63a5\u5165\u590d\u6838", "\u683c\u6717\u5c06\u5e7f\u64ad\u5ba4\u95e8\u5916\u7684\u59d3\u540d\u548c\u63d0\u95ee\u65f6\u95f4\u653e\u8fdb\u540e\u7eed\u6863\u6848\uff0c\u907f\u514d\u5b83\u4eec\u5728\u8bb2\u8bdd\u7ed3\u675f\u540e\u5c31\u6d88\u5931\u3002", "sage");
  }
  if (sceneId === "p4-night" && state.flags.hearing_private_review) {
    add("paneloux", "\u5728\u5e7f\u64ad\u4e4b\u540e\u7ee7\u7eed\u966a\u4f34", "\u5e15\u7eb3\u5362\u6ca1\u6709\u518d\u5199\u4e00\u4e2a\u5b8c\u6574\u7b54\u6848\uff0c\u800c\u662f\u628a\u65e0\u6cd5\u516c\u5f00\u8bf4\u51fa\u7684\u75db\u82e6\u5e26\u56de\u5230\u53ef\u4ee5\u6162\u6162\u8bf4\u5b8c\u7684\u623f\u95f4\u3002", "ochre");
  }
  return reactions.slice(0, 2);
}
