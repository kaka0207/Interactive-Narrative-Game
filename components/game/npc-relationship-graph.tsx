"use client";

import { Move, RotateCcw, UserRound } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { getNpcProfile, getNpcRelationshipLabel } from "@/content/npc-data";
import { getNpcRelationTone } from "@/lib/npc-relations";
import { isNpcUnlocked } from "@/lib/npc-access";
import { PLAYER_DISPLAY_NAME, PLAYER_NAME } from "@/lib/player-identity";
import { npcPortraits, playerPortrait } from "@/lib/visual-assets";
import type { GameState, NpcId, NpcRelationState } from "@/lib/types";

type GraphNodeId = NpcId | "player";
type NodePosition = { x: number; y: number };
type DragState = { nodeId: GraphNodeId; offsetX: number; offsetY: number };
type GraphRelation = { key: string; otherId: GraphNodeId; relation: NpcRelationState; playerValue?: number };

const playerRole = "记录者 / 参与者";
const defaultNodePositions: Record<GraphNodeId, NodePosition> = {
  player: { x: 50, y: 55 },
  rieux: { x: 50, y: 32 },
  tarrou: { x: 22, y: 22 },
  rambert: { x: 76, y: 20 },
  grand: { x: 16, y: 65 },
  paneloux: { x: 84, y: 59 },
  cottard: { x: 66, y: 82 },
  otton: { x: 31, y: 84 },
  castel: { x: 50, y: 11 },
};

const graphNpcIds = Object.keys(defaultNodePositions).filter((id) => id !== "player") as NpcId[];
const graphNodeIds: GraphNodeId[] = ["player", ...graphNpcIds];

function clamp(value: number, minimum: number, maximum: number) {
  return Math.max(minimum, Math.min(maximum, value));
}

function relationValue(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function playerTrust(value: number) {
  return clamp(50 + value, 0, 100);
}

function playerTension(value: number) {
  return clamp(20 - value, 0, 100);
}

function getPlayerGraphRelation(state: GameState, npcId: NpcId, otherId: GraphNodeId): GraphRelation {
  const value = state.relationships[npcId] ?? 0;
  return {
    key: `player:${npcId}`,
    otherId,
    playerValue: value,
    relation: { trust: playerTrust(value), tension: playerTension(value) },
  };
}

export function NpcRelationshipGraph({ state, onOpenNpc }: { state: GameState; onOpenNpc: (npcId: NpcId) => void }) {
  const graphRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const draggedRef = useRef(false);
  const [positions, setPositions] = useState(defaultNodePositions);
  const [selectedNode, setSelectedNode] = useState<GraphNodeId | null>("player");

  const selectedProfile = selectedNode && selectedNode !== "player" ? getNpcProfile(selectedNode) : undefined;
  const selectedRelations = useMemo<GraphRelation[]>(() => {
    if (!selectedNode) return [];

    if (selectedNode === "player") {
      return graphNpcIds.map((npcId) => getPlayerGraphRelation(state, npcId, npcId));
    }

    const playerRelation = getPlayerGraphRelation(state, selectedNode, "player");
    const npcRelations = Object.entries(state.npcRelations)
      .filter(([key]) => key.split(":").includes(selectedNode))
      .map(([key, relation]) => {
        const ids = key.split(":") as [NpcId, NpcId];
        const otherId = ids[0] === selectedNode ? ids[1] : ids[0];
        return { key, otherId, relation } satisfies GraphRelation;
      });
    return [playerRelation, ...npcRelations];
  }, [selectedNode, state.npcRelations, state.relationships]);

  function startDrag(event: React.PointerEvent<HTMLButtonElement>, nodeId: GraphNodeId) {
    const rect = graphRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { nodeId, offsetX: x - positions[nodeId].x, offsetY: y - positions[nodeId].y };
    draggedRef.current = false;
    setSelectedNode(nodeId);
  }

  function moveNode(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current || !graphRef.current) return;
    const rect = graphRef.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    const nodeId = dragRef.current.nodeId;
    if (Math.abs(x - positions[nodeId].x) > 1 || Math.abs(y - positions[nodeId].y) > 1) draggedRef.current = true;
    setPositions((current) => ({
      ...current,
      [nodeId]: {
        x: clamp(x - dragRef.current!.offsetX, 8, 92),
        y: clamp(y - dragRef.current!.offsetY, 8, 88),
      },
    }));
  }

  function finishDrag() {
    dragRef.current = null;
  }

  function selectNode(nodeId: GraphNodeId) {
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    setSelectedNode(nodeId);
  }

  function relationTone(item: GraphRelation) {
    if (item.playerValue !== undefined) {
      return getNpcRelationshipLabel(item.otherId === "player" ? (selectedNode as NpcId) : item.otherId, item.playerValue);
    }
    return getNpcRelationTone(item.relation);
  }

  return (
    <section className="archive-subpage">
      <div className="archive-page-heading">
        <div>
          <p className="archive-kicker text-[var(--red-soft)]">ORAN / RELATION CLOUD</p>
          <h2 className="serif-display mt-2 text-3xl font-semibold tracking-[-0.04em] text-[var(--ink)] sm:text-4xl">人物关系图谱</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--ink-muted)]">人物图像代表节点，线条记录信任与张力。新增的“我（加缪）”节点连接你与每位人物的关系；拖拽节点重新整理视线，点击查看关系明细。图谱只读，不会改变剧情状态。</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="archive-badge inline-flex items-center gap-1 border px-2 py-1 text-[10px]"><Move size={12} />可拖拽</span>
          <button type="button" className="music-icon-button" onClick={() => setPositions(defaultNodePositions)} aria-label="重置图谱布局"><RotateCcw size={14} /></button>
        </div>
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div
          ref={graphRef}
          className="relation-graph"
          onPointerMove={moveNode}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
        >
          <svg className="relation-graph-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {Object.entries(state.npcRelations).map(([key, relation]) => {
              const ids = key.split(":") as [NpcId, NpcId];
              const left = positions[ids[0]];
              const right = positions[ids[1]];
              if (!left || !right) return null;
              const highlighted = selectedNode === ids[0] || selectedNode === ids[1];
              return (
                <line
                  key={key}
                  x1={left.x}
                  y1={left.y}
                  x2={right.x}
                  y2={right.y}
                  stroke={relation.tension >= 35 ? "var(--red-soft)" : "var(--sage-soft)"}
                  strokeDasharray={relation.tension >= 35 ? "1.2 1" : undefined}
                  strokeWidth={highlighted ? 0.72 : 0.38}
                  opacity={selectedNode ? (highlighted ? 0.95 : 0.14) : 0.58}
                />
              );
            })}
            {graphNpcIds.map((npcId) => {
              const relation = getPlayerGraphRelation(state, npcId, npcId).relation;
              const player = positions.player;
              const npc = positions[npcId];
              const highlighted = selectedNode === "player" || selectedNode === npcId;
              return (
                <line
                  key={`player-${npcId}`}
                  x1={player.x}
                  y1={player.y}
                  x2={npc.x}
                  y2={npc.y}
                  stroke={relation.tension >= 35 ? "var(--red-soft)" : "var(--sage-soft)"}
                  strokeDasharray={relation.tension >= 35 ? "1.2 1" : undefined}
                  strokeWidth={highlighted ? 0.88 : 0.48}
                  opacity={selectedNode ? (highlighted ? 0.95 : 0.18) : 0.68}
                />
              );
            })}
          </svg>

          <div className="relation-graph-hint"><Move size={13} />按住人物节点拖动 · 点击查看关系</div>
          {graphNodeIds.map((nodeId) => {
            const isPlayer = nodeId === "player";
            const profile = isPlayer ? undefined : getNpcProfile(nodeId);
            const portrait = isPlayer ? playerPortrait : npcPortraits[nodeId];
            const unlocked = isPlayer || isNpcUnlocked(state, nodeId);
            const selected = selectedNode === nodeId;
            const nodePosition = positions[nodeId];
            return (
              <button
                key={nodeId}
                type="button"
                className={`relation-node ${isPlayer ? "relation-node-player " : ""}${selected ? "is-selected " : ""}${!unlocked ? "is-locked" : ""}`}
                style={{ left: nodePosition.x + "%", top: nodePosition.y + "%" }}
                onPointerDown={(event) => startDrag(event, nodeId)}
                onClick={() => selectNode(nodeId)}
                aria-label={isPlayer ? `查看${PLAYER_DISPLAY_NAME}的关系` : `查看${profile!.name}的关系`}
              >
                <span className="relation-node-portrait" style={{ backgroundImage: `url(${portrait.src})`, backgroundPosition: portrait.position, backgroundSize: portrait.size }}>
                  {!unlocked && <span className="relation-node-lock">未解锁</span>}
                </span>
                <span className="relation-node-label">
                  <strong>{isPlayer ? PLAYER_DISPLAY_NAME : profile!.name}</strong>
                  <small>{isPlayer ? playerRole : profile!.role}</small>
                </span>
              </button>
            );
          })}
        </div>

        <aside className="relation-inspector">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="archive-kicker text-[var(--red-soft)]">SELECTED NODE</p>
              <h3 className="serif-display mt-2 text-2xl font-semibold text-[var(--ink)]">{selectedNode === "player" ? PLAYER_DISPLAY_NAME : selectedProfile?.name ?? "选择一个人物"}</h3>
            </div>
            {selectedNode && <UserRound size={18} className="mt-1 text-[var(--red-soft)]" />}
          </div>

          {selectedNode === "player" ? (
            <>
              <p className="mt-2 text-xs leading-5 text-[var(--ink-muted)]">{playerRole} · 你的决定、记录和沉默正在改变这座城市的人际网络。</p>
              <div className="mt-5 space-y-3">
                {selectedRelations.map((item) => {
                  const other = item.otherId === "player" ? undefined : getNpcProfile(item.otherId);
                  const isTense = item.relation.tension >= 35;
                  const value = item.playerValue ?? 0;
                  return (
                    <div key={item.key} className="relation-inspector-row">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[var(--ink)]">{other?.name}</span>
                        <span className={isTense ? "text-[var(--red-soft)]" : "text-[var(--sage-soft)]"}>{relationTone(item)}</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-[var(--ink-faint)]"><span>与你的关系</span><span className="typewriter">{value > 0 ? "+" : ""}{value}</span></div>
                      <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                        <span className="relation-stat trust">信任 {relationValue(item.relation.trust)}</span>
                        <span className="relation-stat tension">张力 {relationValue(item.relation.tension)}</span>
                      </div>
                      <div className="mt-2 relation-meter" aria-hidden="true"><span style={{ width: relationValue(item.relation.trust) + "%" }} /><i style={{ width: relationValue(item.relation.tension) + "%" }} /></div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : selectedNode && selectedProfile ? (
            <>
              <p className="mt-2 text-xs leading-5 text-[var(--ink-muted)]">{selectedProfile.role} · {selectedProfile.shortDescription}</p>
              <div className="mt-5 space-y-3">
                {selectedRelations.map((item) => {
                  const other = item.otherId === "player" ? undefined : getNpcProfile(item.otherId);
                  const isTense = item.relation.tension >= 35;
                  const value = item.playerValue;
                  return (
                    <div key={item.key} className="relation-inspector-row">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[var(--ink)]">{item.otherId === "player" ? PLAYER_DISPLAY_NAME : other?.name}</span>
                        <span className={isTense ? "text-[var(--red-soft)]" : "text-[var(--sage-soft)]"}>{relationTone(item)}</span>
                      </div>
                      {value !== undefined && <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-[var(--ink-faint)]"><span>与你的关系</span><span className="typewriter">{value > 0 ? "+" : ""}{value}</span></div>}
                      <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                        <span className="relation-stat trust">信任 {relationValue(item.relation.trust)}</span>
                        <span className="relation-stat tension">张力 {relationValue(item.relation.tension)}</span>
                      </div>
                      <div className="mt-2 relation-meter" aria-hidden="true"><span style={{ width: relationValue(item.relation.trust) + "%" }} /><i style={{ width: relationValue(item.relation.tension) + "%" }} /></div>
                      <p className="mt-2 text-[10px] leading-4 text-[var(--ink-faint)]">{item.relation.lastChangedDay ? `第${item.relation.lastChangedDay}子幕发生变化` : value !== undefined ? "关系值来自你的长期选择" : "尚未有新的共同记录"}</p>
                    </div>
                  );
                })}
              </div>
              {isNpcUnlocked(state, selectedNode) && <button type="button" className="mt-5 w-full border-b border-[var(--line-strong)] py-2 text-left text-xs font-semibold text-[var(--red-soft)] hover:text-[var(--ink)]" onClick={() => onOpenNpc(selectedNode)}>打开人物档案 →</button>}
            </>
          ) : (
            <p className="mt-5 border-t border-[var(--line)] pt-4 text-xs leading-6 text-[var(--ink-muted)]">图谱中的每一条线都对应一组人物关系。先点击一个节点，再从右侧查看信任、张力和最近变化。</p>
          )}
        </aside>
      </div>
    </section>
  );
}