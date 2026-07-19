"use client";

import { BookOpen, Clock3, MapPinned, X } from "lucide-react";
import { storyLocations } from "@/content/orlan-story";
import { investigationEvents } from "@/content/orlan-investigations";
import { storyScenes } from "@/content/orlan-v1-registry";
import { Button } from "@/components/ui/button";
import { getLocationStatus } from "@/lib/game-engine";
import { locationDossierImages } from "@/lib/location-assets";
import type { GameState, LocationId } from "@/lib/types";

function sceneLocation(sceneId: string): LocationId | undefined {
  const scene = storyScenes[sceneId];
  if (scene) return scene.location;
  return investigationEvents.find((event) => event.id === sceneId)?.location;
}

function sceneTitle(sceneId: string) {
  return storyScenes[sceneId]?.title ?? investigationEvents.find((event) => event.id === sceneId)?.title ?? "现场记录";
}

function sceneExcerpt(sceneId: string) {
  const scene = storyScenes[sceneId];
  const event = investigationEvents.find((item) => item.id === sceneId);
  const text = scene?.body ?? event?.body;
  if (!text) return "这项调查没有保留完整正文，只在城市档案中留下了行动结果。";
  return text.split("\n\n")[0].slice(0, 150) + (text.length > 150 ? "……" : "");
}

export function LocationCard({ locationId, state, onClose }: { locationId: LocationId; state: GameState; onClose: () => void }) {
  const location = storyLocations.find((item) => item.id === locationId);
  if (!location) return null;
  const status = getLocationStatus(locationId, state);
  const locationImage = locationDossierImages[locationId];
  const records = state.decisions.filter((decision) => sceneLocation(decision.scene) === locationId).map((decision) => ({ decision, impact: state.impactLog.find((impact) => impact.scene === decision.scene && impact.choiceId === decision.choiceId) })).slice(-8).reverse();
  const visitedScenes = Array.from(new Set(records.map(({ decision }) => decision.scene))).map((sceneId) => ({ sceneId, title: sceneTitle(sceneId), excerpt: sceneExcerpt(sceneId) }));

  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090b0b]/80 p-4 backdrop-blur-sm" role="presentation" onMouseDown={onClose}><section className="paper-sheet max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-[var(--paper)] shadow-[0_18px_50px_rgba(0,0,0,.5)]" role="dialog" aria-modal="true" aria-labelledby="location-card-title" onMouseDown={(event) => event.stopPropagation()}><div className="archive-header flex items-start justify-between gap-4 px-5 py-5 sm:px-8"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center border border-[var(--red-soft)] bg-[var(--red-deep)] text-[var(--red-pale)]"><MapPinned size={18} /></span><div><p className="archive-kicker">LOCATION DOSSIER / 地点档案</p><h2 id="location-card-title" className="serif-display mt-1 text-2xl font-semibold text-[var(--ink)]">{location.name}</h2></div></div><Button aria-label="关闭地点档案" variant="ghost" size="icon" onClick={onClose}><X size={17} /></Button></div><div className="p-5 sm:p-8">
        {locationImage && (
          <figure className="mb-7 overflow-hidden border border-[var(--line-strong)] bg-[var(--paper-deep)]">
            <div className="relative aspect-[16/9] overflow-hidden">
              <img src={locationImage} alt={location.name + "场景"} className="block h-full w-full object-cover" />
            </div>
            <figcaption className="border-t border-[var(--line)] px-3 py-2 typewriter text-[9px] tracking-[0.14em] text-[var(--ink-faint)]">
              LOCATION VIEW / {location.id.toUpperCase()}
            </figcaption>
          </figure>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-[var(--red)] bg-[var(--red-deep)]/45 px-4 py-4"><div><p className="text-sm font-semibold text-[var(--ink)]">{location.description}</p><p className="mt-2 text-xs leading-5 text-[var(--ink-muted)]">这里不会改变当前正文。地点卡片只用于查看城市档案。</p></div><span className="archive-badge typewriter border px-2 py-1 text-[10px]">{status}</span></div><section className="mt-7"><div className="mb-3 flex items-center gap-2"><BookOpen size={15} className="text-[var(--red-soft)]" /><h3 className="text-sm font-semibold text-[var(--ink)]">这里发生过的故事</h3></div>{visitedScenes.length > 0 ? <div className="space-y-3">{visitedScenes.map((scene) => <article key={scene.sceneId} className="border border-[var(--line)] bg-[rgba(255,255,255,.025)] px-4 py-3"><p className="archive-kicker text-[var(--red-soft)]">{scene.sceneId}</p><h4 className="mt-1 text-sm font-semibold text-[var(--ink)]">{scene.title}</h4><p className="mt-2 text-xs leading-6 text-[var(--ink-soft)]">{scene.excerpt}</p></article>)}</div> : <p className="border border-dashed border-[var(--line-strong)] px-4 py-5 text-xs leading-6 text-[var(--ink-muted)]">这里还没有进入你的正式故事记录。继续推进正文，地点发生的事情会在这里留下档案。</p>}</section><section className="mt-7"><div className="mb-3 flex items-center gap-2"><Clock3 size={15} className="text-[var(--sage-soft)]" /><h3 className="text-sm font-semibold text-[var(--ink)]">已经留下的选择</h3><span className="typewriter text-[10px] text-[var(--ink-faint)]">{records.length} 条</span></div>{records.length > 0 ? <div className="space-y-2">{records.map(({ decision, impact }) => <article key={`${decision.scene}-${decision.choiceId}`} className="border-l-2 border-[var(--sage-soft)]/70 bg-[rgba(105,119,100,.1)] px-3 py-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-semibold text-[var(--ink)]">{decision.label}</p><span className="typewriter text-[9px] text-[var(--ink-faint)]">{decision.timestamp}</span></div><p className="mt-2 text-[11px] leading-5 text-[var(--ink-soft)]">{impact?.consequence ?? "这项选择已经写入档案，但详细后果已被更晚的记录覆盖。"}</p></article>)}</div> : <p className="border border-dashed border-[var(--line-strong)] px-4 py-5 text-xs leading-6 text-[var(--ink-muted)]">还没有可回看的选择。这里会记录你在该地点做过的决定和调查。</p>}</section></div><div className="border-t border-[var(--line)] px-5 py-4 text-right sm:px-8"><Button onClick={onClose}>返回城市地图</Button></div></section></div>;
}
