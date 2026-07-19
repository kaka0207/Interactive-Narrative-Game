"use client";

import { Building2, Check, ClipboardList, Crosshair, Hospital, Landmark, LockKeyhole, Map as MapIcon, MapPinned, Maximize2, Radio, ShipWheel, Stethoscope, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { storyLocations } from "@/content/orlan-story";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getLocationStatus } from "@/lib/game-engine";
import { locationImagePositions, sceneSheetSize } from "@/lib/visual-assets";
import type { GameState, LocationId } from "@/lib/types";
import { cn } from "@/lib/utils";

const locationIcons: Record<LocationId, LucideIcon> = { apartment: Building2, clinic: Stethoscope, hall: Landmark, gate: MapPinned, ward: Hospital, stadium: Landmark, port: ShipWheel, cemetery: MapPinned, sanitation: ClipboardList, radio: Radio };
const text = {
  oldPort: "OLD PORT / \u6d77\u6e2f\u533a",
  eastQuarter: "EAST QUARTER / \u4e1c\u8857\u533a",
  mapHint: "\u2014 \u70b9\u51fb\u5730\u70b9\u67e5\u770b\u6863\u6848 / LOCATION DOSSIER \u2014",
  mapTitle: "\u5965\u5170\u8857\u533a\u56fe",
  dossier: "\u5730\u70b9\u6863\u6848",
  clickStory: "\u70b9\u51fb\u67e5\u770b\u6545\u4e8b",
  expand: "\u653e\u5927\u5730\u56fe",
  mapDescription: "\u70b9\u51fb\u5df2\u89e3\u9501\u5730\u70b9\u67e5\u770b\u4ecb\u7ecd\u3001\u5df2\u7ecf\u53d1\u751f\u7684\u6545\u4e8b\u548c\u4f60\u7559\u4e0b\u7684\u9009\u62e9\uff0c\u4e0d\u4f1a\u8df3\u8f6c\u5f53\u524d\u6b63\u6587\u3002",
  newLocation: "\u65b0\u5730\u70b9\u5df2\u6807\u8bb0",
  expandedTitle: "\u5965\u5170\u57ce\u5e02\u8c03\u67e5\u5730\u56fe",
  close: "\u5173\u95ed\u5730\u56fe",
};
interface CityMapProps { state: GameState; recentlyUnlocked?: LocationId; onTravel: (location: LocationId) => void; }
interface MapCanvasProps { state: GameState; recentlyUnlocked?: LocationId; onTravel: (location: LocationId) => void; expanded?: boolean; }

function MapCanvas({ state, recentlyUnlocked, onTravel, expanded = false }: MapCanvasProps) {
  return <div className={cn("map-paper map-grid ai-map", expanded && "map-paper-expanded h-full min-h-0")} style={{ backgroundImage: "url('/images/map/oran-map-base.png')" }}><div className="map-atmosphere" /><div className="absolute left-6 top-5 z-[2] typewriter text-[9px] uppercase tracking-[0.18em] text-[var(--map-ink)]">N</div><div className="absolute left-[22px] top-[27px] z-[2] h-5 w-px bg-[var(--map-ink)]" /><div className="absolute right-6 top-5 z-[2] archive-kicker map-label">ORAN / FIVE PARTS</div><div className="absolute bottom-5 left-6 z-[2] rotate-[-7deg] typewriter text-[9px] uppercase tracking-[0.18em] text-[var(--red-soft)]">{text.oldPort}</div><div className="absolute bottom-6 right-6 z-[2] rotate-[4deg] typewriter text-[9px] uppercase tracking-[0.18em] text-[var(--map-ink)]">{text.eastQuarter}</div><div className="map-road one" /><div className="map-road two" /><div className="map-road three" />{storyLocations.map((location) => { const Icon = locationIcons[location.id]; const status = getLocationStatus(location.id, state); const locked = status === "\u672a\u89e3\u9501"; const current = status === "\u5f53\u524d\u6240\u5728\u4f4d\u7f6e"; const investigated = status === "\u5df2\u8c03\u67e5"; const canInspect = !locked; return <button key={location.id} type="button" disabled={!canInspect} onClick={() => onTravel(location.id)} style={{ left: location.coordinate.left, top: location.coordinate.top }} className={cn("map-location group absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 text-left transition-transform duration-200", canInspect && "hover:scale-105", current && "current", investigated && !current && "investigated", locked && "locked", recentlyUnlocked === location.id && "animate-floatIn")} aria-label={`${location.name}\uff1a${status}`}><span className="map-marker relative shrink-0"><span className="map-thumb" style={{ backgroundImage: "url('/images/scenes/oran-scenes-sheet.png')", backgroundPosition: locationImagePositions[location.id] ?? "0% 0%", backgroundSize: sceneSheetSize }} /><span className="map-marker-icon">{locked ? <LockKeyhole size={13} /> : current ? <Crosshair size={14} /> : investigated ? <Check size={14} /> : <Icon size={14} />}</span>{recentlyUnlocked === location.id && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 border border-[var(--paper)] bg-[var(--red)]" />}</span><span className="min-w-0"><span className={cn("block whitespace-nowrap text-xs font-semibold", locked ? "text-[var(--map-ink-muted)]" : "text-[var(--map-ink-strong)]")}>{location.name}</span><span className={cn("typewriter block text-[9px] tracking-[0.05em]", current ? "text-[var(--red-soft)]" : locked ? "text-[var(--map-ink-muted)]" : "text-[var(--sage-soft)]")}>{status}</span></span></button>; })}<div className="absolute bottom-5 left-1/2 z-[2] -translate-x-1/2 typewriter text-[9px] tracking-[0.15em] text-[var(--map-ink)]">{text.mapHint}</div>{recentlyUnlocked && <div className="absolute right-5 top-12 z-[4] animate-floatIn border border-[var(--red)] bg-[var(--red-deep)]/90 px-2 py-1 text-[10px] text-[var(--red-pale)]">{text.newLocation}</div>}</div>;
}

export function CityMap({ state, recentlyUnlocked, onTravel }: CityMapProps) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [expanded]);

  return <><Card className="map-card"><CardHeader className="archive-header px-5 py-4"><div className="flex items-start justify-between gap-3"><div><p className="archive-kicker mb-2">ORAN / FIELD MAP 01</p><CardTitle className="flex items-center gap-2 text-xl"><MapIcon size={17} strokeWidth={1.5} />{text.mapTitle}</CardTitle></div><div className="flex items-start gap-2"><div className="text-right"><p className="archive-kicker">{text.dossier}</p><p className="typewriter mt-1 text-[11px] text-[var(--ink-faint)]">{text.clickStory}</p></div><button type="button" className="icon-button-dark" onClick={() => setExpanded(true)} aria-label={text.expand}><Maximize2 size={15} /></button></div></div><div className="mt-4 print-rule-heavy" /></CardHeader><CardContent className="p-4"><MapCanvas state={state} recentlyUnlocked={recentlyUnlocked} onTravel={onTravel} /><div className="mt-4 flex items-start gap-3 border-t border-dotted border-[var(--line)] pt-3"><span className="mt-1 h-2 w-2 shrink-0 border border-[var(--red)] bg-[var(--red-muted)]" /><p className="text-xs leading-5 text-[var(--ink-muted)]">{text.mapDescription}</p></div></CardContent></Card>{expanded && <div className="map-modal fixed inset-0 z-50 flex items-center justify-center overflow-hidden p-3 sm:p-7" onClick={() => setExpanded(false)}><section className="map-modal-sheet relative flex h-full max-h-none w-full max-w-7xl flex-col overflow-hidden border border-[var(--line-strong)] shadow-[0_30px_120px_rgba(0,0,0,.7)]" role="dialog" aria-modal="true" aria-labelledby="expanded-map-title" onClick={(event) => event.stopPropagation()}><div className="flex shrink-0 items-center justify-between border-b border-[var(--line)] bg-[var(--paper-deep)] px-4 py-3 sm:px-6"><div><p className="archive-kicker">ORAN / CARTOGRAPHIC RECORD / EXPANDED VIEW</p><h2 id="expanded-map-title" className="serif-display mt-1 text-xl text-[var(--ink)]">{text.expandedTitle}</h2></div><button type="button" className="icon-button-dark" onClick={() => setExpanded(false)} aria-label={text.close}><X size={18} /></button></div><div className="min-h-0 flex-1 overflow-hidden p-3 sm:p-6"><MapCanvas expanded state={state} recentlyUnlocked={recentlyUnlocked} onTravel={(location) => { onTravel(location); setExpanded(false); }} /></div><div className="flex shrink-0 items-center justify-between border-t border-[var(--line)] bg-[var(--paper-deep)] px-4 py-3 typewriter text-[9px] tracking-[0.1em] text-[var(--ink-faint)] sm:px-6"><span>AI GENERATED BASE MAP / LOCAL ARCHIVE</span><Badge className="archive-badge">{state.unlockedLocations.length} / {storyLocations.length} LOCATIONS OPEN</Badge></div></section></div>}</>;
}
