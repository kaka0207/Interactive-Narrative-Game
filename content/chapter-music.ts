export type ChapterMusicProfile = {
  chapterId: string;
  chapterNumber: number;
  title: string;
  mood: string;
  description: string;
  audioSrc: string;
  optionId?: string;
  optionLabel?: string;
};

export const chapterMusicSelectionKey = "orlan-chapter-music-selection";

/**
 * Put user-provided audio files in public/audio/chapters/.
 * The default mapping expects:
 * part-1-main.mp3, part-1-quiet.mp3, part-1-alert.mp3
 * and the same pattern for parts 2-5.
 */
export const chapterMusicProfiles: Record<string, ChapterMusicProfile> = {
  "part-1": {
    chapterId: "part-1",
    chapterNumber: 1,
    title: "死鼠入城",
    mood: "低沉、迟疑、逐渐逼近",
    description: "稀薄的低频脉冲，像尚未被承认的异常在街巷深处反复回响。",
    audioSrc: "/audio/chapters/part-1-main.mp3",
  },
  "part-2": {
    chapterId: "part-2",
    chapterNumber: 2,
    title: "城门关闭以后",
    mood: "冷硬、封闭、秩序化",
    description: "更规律的节拍和窄频音色，对应铁门、广播与被切断的往来。",
    audioSrc: "/audio/chapters/part-2-main.mp3",
  },
  "part-3": {
    chapterId: "part-3",
    chapterNumber: 3,
    title: "漫长夏季",
    mood: "燥热、疲惫、仍在运转",
    description: "持续的暖色高频和不规则呼吸感，像热浪压在城市上空。",
    audioSrc: "/audio/chapters/part-3-main.mp3",
  },
  "part-4": {
    chapterId: "part-4",
    chapterNumber: 4,
    title: "无辜者的名字",
    mood: "肃穆、空旷、无法回避",
    description: "稀疏的长音与远处钟鸣，给每一个被记录或被遗漏的名字留出空白。",
    audioSrc: "/audio/chapters/part-4-main.mp3",
  },
  "part-5": {
    chapterId: "part-5",
    chapterNumber: 5,
    title: "城门重新打开",
    mood: "克制、微亮、余波未平",
    description: "低音逐渐退开，留下柔和的上行泛音；开放并不等于一切恢复原样。",
    audioSrc: "/audio/chapters/part-5-main.mp3",
  },
};

function audioPath(chapterId: string, variant: string) {
  return "/audio/chapters/" + chapterId + "-" + variant + ".mp3";
}

export function getChapterMusicOptions(chapterId: string): ChapterMusicProfile[] {
  const base = chapterMusicProfiles[chapterId] ?? chapterMusicProfiles["part-1"];
  return [
    { ...base, optionId: "main", optionLabel: "章节主旋", audioSrc: audioPath(base.chapterId, "main") },
    { ...base, optionId: "quiet", optionLabel: "静默档案", title: base.title + " · 静默档案", audioSrc: audioPath(base.chapterId, "quiet") },
    { ...base, optionId: "alert", optionLabel: "警戒脉冲", title: base.title + " · 警戒脉冲", audioSrc: audioPath(base.chapterId, "alert") },
  ];
}

export function getChapterMusicProfile(chapterId: string, optionId = "main"): ChapterMusicProfile {
  const options = getChapterMusicOptions(chapterId);
  return options.find((option) => option.optionId === optionId) ?? options[0];
}