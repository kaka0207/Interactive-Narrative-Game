"use client";

import { Check, Headphones, Music2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { chapterMusicProfiles, chapterMusicSelectionKey, getChapterMusicOptions } from "@/content/chapter-music";
import { ChapterAudioPlayer } from "@/components/game/chapter-audio-player";

export function MusicPage({ currentChapterId }: { currentChapterId: string }) {
  const [previewChapter, setPreviewChapter] = useState(currentChapterId);
  const [selections, setSelections] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(chapterMusicSelectionKey) ?? "{}") as Record<string, unknown>;
      setSelections(Object.fromEntries(Object.entries(saved).filter((entry): entry is [string, string] => typeof entry[1] === "string")));
    } catch {
      setSelections({});
    }
  }, []);

  const chapters = useMemo(() => Object.values(chapterMusicProfiles), []);
  const currentProfile = chapterMusicProfiles[previewChapter] ?? chapters[0];
  const options = getChapterMusicOptions(previewChapter);
  const selectedOptionId = selections[previewChapter] ?? "main";

  function chooseOption(optionId: string) {
    const next = { ...selections, [previewChapter]: optionId };
    setSelections(next);
    try { window.localStorage.setItem(chapterMusicSelectionKey, JSON.stringify(next)); } catch { /* optional */ }
    window.dispatchEvent(new CustomEvent("orlan-music-selection-change", { detail: { chapterId: previewChapter } }));
  }

  return (
    <section className="archive-subpage">
      <div className="archive-page-heading">
        <div>
          <p className="archive-kicker text-[var(--red-soft)]">ORAN / CHAPTER SOUNDTRACK</p>
          <h2 className="serif-display mt-2 text-3xl font-semibold tracking-[-0.04em] text-[var(--ink)] sm:text-4xl">章节音乐</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--ink-muted)]">每一章独立保存音乐配置。选择不同的声音版本后，顶部播放器和本章播放都会使用对应的程序化音景；设置保存在当前浏览器中。</p>
        </div>
        <span className="archive-badge inline-flex items-center gap-1 border px-2 py-1 text-[10px]"><Headphones size={12} />按章节配置</span>
      </div>

      <div className="mt-6 music-page-grid">
        <div className="music-chapter-list">
          <p className="archive-kicker mb-2">CHAPTERS / 章节</p>
          {chapters.map((chapter) => {
            const selected = chapter.chapterId === previewChapter;
            const isCurrent = chapter.chapterId === currentChapterId;
            return (
              <button
                key={chapter.chapterId}
                type="button"
                className={"music-chapter-button " + (selected ? "is-selected" : "")}
                onClick={() => setPreviewChapter(chapter.chapterId)}
              >
                <span className="typewriter">0{chapter.chapterNumber}</span>
                <span className="min-w-0 flex-1 text-left"><strong className="block truncate">{chapter.title}</strong><small className="block">{isCurrent ? "当前剧情章节" : chapter.mood}</small></span>
                {selected && <Check size={14} />}
              </button>
            );
          })}
        </div>

        <div className="music-config-panel">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--line-strong)] pb-4">
            <div>
              <p className="archive-kicker text-[var(--red-soft)]">CHAPTER {currentProfile.chapterNumber}</p>
              <h3 className="serif-display mt-2 text-2xl font-semibold text-[var(--ink)]">{currentProfile.title}</h3>
              <p className="mt-2 text-xs text-[var(--ink-muted)]">{currentProfile.description}</p>
            </div>
            <Music2 size={20} className="text-[var(--red-soft)]" />
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {options.map((option) => {
              const selected = option.optionId === selectedOptionId;
              return (
                <button
                  key={option.optionId}
                  type="button"
                  className={"music-option-card " + (selected ? "is-selected" : "")}
                  onClick={() => chooseOption(option.optionId ?? "main")}
                >
                  <div className="flex items-center justify-between gap-2"><span className="archive-kicker">{option.optionLabel}</span>{selected && <Check size={14} className="text-[var(--red-soft)]" />}</div>
                  <strong className="mt-3 block text-sm text-[var(--ink)]">{option.title}</strong>
                  <span className="mt-2 block text-[11px] leading-5 text-[var(--ink-muted)]">{option.mood}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <ChapterAudioPlayer chapterId={previewChapter} />
            <div className="music-config-note">
              <p className="archive-kicker text-[var(--red-soft)]">CONFIGURATION NOTE</p>
              <p className="mt-2 text-xs leading-6 text-[var(--ink-muted)]">当前选择：{options.find((option) => option.optionId === selectedOptionId)?.optionLabel ?? "章节主旋"}。切回“纪事”后，播放器会自动跟随正在游玩的章节。</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}