import { PLAYER_DISPLAY_NAME } from "@/lib/player-identity";

export interface PlayerProfile {
  id: "player";
  name: string;
  role: string;
  department: string;
  shortDescription: string;
  appearance: string;
  background: string;
  focus: string;
  authority: string[];
  boundaries: string[];
}

export const playerProfile: PlayerProfile = {
  id: "player",
  name: PLAYER_DISPLAY_NAME,
  role: "卫生处临时调查与联络官",
  department: "奥兰市卫生处",
  shortDescription: "你负责让异常被看见，让事实被核对，让建议找到能够承担它的人。",
  appearance: "瘦长脸、高额头、短而微卷的黑发、深眼窝与略显疲惫的目光；常穿旧深色外套，随身带着黑色记录本。",
  background: "没有人把你写进城市的英雄名单。你被派来整理异常、递送信息，并在决定落地之前问一句：谁会先承担代价？",
  focus: "事实、责任与私人选择如何在同一张记录上相遇",
  authority: ["记录现场事实", "核对来源与证据", "向城市提交建议", "协调一项紧急行动"],
  boundaries: ["不代替医生诊断", "不单方面发布命令", "不为结果做保证"],
};
