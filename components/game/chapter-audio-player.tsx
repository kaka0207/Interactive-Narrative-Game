"use client";

import { Music2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { chapterMusicSelectionKey, getChapterMusicProfile } from "@/content/chapter-music";

type SoundGraph = {
  audio: HTMLAudioElement;
  play: () => Promise<void>;
  setVolume: (volume: number) => void;
  stop: () => void;
};

type ChapterAudioPlayerProps = {
  chapterId: string;
  showControl?: boolean;
};

export function ChapterAudioPlayer({ chapterId, showControl = true }: ChapterAudioPlayerProps) {
  const [selectedOptionId, setSelectedOptionId] = useState("main");
  const profile = getChapterMusicProfile(chapterId, selectedOptionId);
  const graphRef = useRef<SoundGraph | null>(null);
  const profileKeyRef = useRef(chapterId + ":" + (profile.optionId ?? "main"));
  const [enabled, setEnabled] = useState(false);
  const [volume, setVolume] = useState(55);
  const [error, setError] = useState("");

  function readSelectedOption() {
    try {
      const selections = JSON.parse(window.localStorage.getItem(chapterMusicSelectionKey) ?? "{}") as Record<string, unknown>;
      const selection = selections[chapterId];
      setSelectedOptionId(typeof selection === "string" ? selection : "main");
    } catch {
      setSelectedOptionId("main");
    }
  }

  function shouldAutoPlay() {
    try {
      return window.localStorage.getItem("orlan-chapter-music-enabled") !== "false";
    } catch {
      return true;
    }
  }
  function stopPlayback(message?: string) {
    graphRef.current?.stop();
    graphRef.current = null;
    setEnabled(false);
    if (message) setError(message);
  }

  function makeSoundGraph(): SoundGraph | null {
    if (typeof Audio === "undefined") return null;
    const audio = new Audio(profile.audioSrc);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = Math.max(0.05, Math.min(1, volume / 100));
    return {
      audio,
      play: () => audio.play(),
      setVolume: (nextVolume) => { audio.volume = Math.max(0.05, Math.min(1, nextVolume)); },
      stop: () => {
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute("src");
        audio.load();
      },
    };
  }

  function startPlayback() {
    graphRef.current?.stop();
    graphRef.current = null;
    setEnabled(false);
    try {
      const graph = makeSoundGraph();
      if (!graph) throw new Error("unsupported");
      graphRef.current = graph;
      void graph.play()
        .then(() => {
          if (graphRef.current !== graph) return;
          setEnabled(true);
          setError("");
        })
        .catch(() => {
          if (graphRef.current !== graph) return;
          graph.stop();
          graphRef.current = null;
          setEnabled(false);
          setError("自动播放未获浏览器许可，请点击播放；或检查 " + profile.audioSrc.replace(/^\//, ""));
        });
    } catch {
      graphRef.current?.stop();
      graphRef.current = null;
      setEnabled(false);
      setError("当前浏览器不支持音频播放");
    }
  }

  useEffect(() => {
    readSelectedOption();
    const syncSelection = (event: Event) => {
      const detail = (event as CustomEvent<{ chapterId?: string }>).detail;
      if (!detail?.chapterId || detail.chapterId === chapterId) readSelectedOption();
    };
    window.addEventListener("orlan-music-selection-change", syncSelection);
    return () => window.removeEventListener("orlan-music-selection-change", syncSelection);
  }, [chapterId]);

  useEffect(() => {
    const profileKey = chapterId + ":" + (profile.optionId ?? "main");
    profileKeyRef.current = profileKey;
    stopPlayback();
    if (shouldAutoPlay()) {
      startPlayback();
    } else {
      setError("音乐已暂停，点击播放恢复");
    }
  }, [chapterId, profile.optionId]);

  useEffect(() => {
    try {
      const savedVolume = Number(window.localStorage.getItem("orlan-chapter-music-volume"));
      if (Number.isFinite(savedVolume) && savedVolume > 0) setVolume(Math.min(100, Math.max(10, savedVolume)));
    } catch {
      // Settings are optional; the player remains usable with its defaults.
    }
  }, []);

  useEffect(() => {
    graphRef.current?.setVolume(volume / 100);
  }, [volume]);

  useEffect(() => () => {
    graphRef.current?.stop();
    graphRef.current = null;
  }, []);

  function toggle() {
    if (enabled || graphRef.current) {
      stopPlayback("音乐已暂停");
      try { window.localStorage.setItem("orlan-chapter-music-enabled", "false"); } catch { /* optional */ }
      return;
    }

    startPlayback();
    try { window.localStorage.setItem("orlan-chapter-music-enabled", "true"); } catch { /* optional */ }
  }

  function changeVolume(next: number) {
    setVolume(next);
    try { window.localStorage.setItem("orlan-chapter-music-volume", String(next)); } catch { /* optional */ }
  }

  if (!showControl) return null;

  return (
    <div className="music-control" aria-label="章节音乐控制">
      <div className="flex min-w-0 items-center gap-2">
        <Music2 size={15} className={enabled ? "text-[var(--red-soft)]" : "text-[var(--ink-muted)]"} />
        <div className="min-w-0">
          <p className="archive-kicker truncate">CHAPTER SOUND / 第{profile.chapterNumber}章</p>
          <p className="mt-0.5 truncate text-xs font-semibold text-[var(--ink)]">{profile.title}</p>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <button type="button" className="music-icon-button" onClick={toggle} aria-pressed={enabled} aria-label={enabled ? "暂停章节音乐" : "播放章节音乐"}>
          {enabled ? <Pause size={14} /> : <Play size={14} />}
        </button>
        {enabled ? <Volume2 size={14} className="shrink-0 text-[var(--ink-muted)]" /> : <VolumeX size={14} className="shrink-0 text-[var(--ink-muted)]" />}
        <input className="music-volume" type="range" min="10" max="100" step="5" value={volume} onChange={(event) => changeVolume(Number(event.target.value))} aria-label="音乐音量" />
        <span className="typewriter w-8 text-right text-[10px] text-[var(--ink-muted)]">{volume}%</span>
      </div>
      <p className="mt-2 line-clamp-2 text-[11px] leading-4 text-[var(--ink-muted)]">{error || (profile.mood + " · " + (enabled ? "正在播放" : "点击播放"))}</p>
    </div>
  );
}