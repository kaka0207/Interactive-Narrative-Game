"use client";

import { FolderOpen, Pencil, Play, Plus, Save, Settings2, Trash2, X } from "lucide-react";
import { useState } from "react";
import { AiModelConfigDialog } from "@/components/game/ai-model-config-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SaveSlotSummary } from "@/lib/save-slots";

type SaveSlotScreenProps = {
  slots: SaveSlotSummary[];
  loading: boolean;
  onLoad: (saveId: string) => Promise<void>;
  onCreate: (name: string) => Promise<void>;
  onRename: (saveId: string, name: string) => Promise<void>;
  onDelete: (saveId: string) => Promise<void>;
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "时间未知";
  return new Intl.DateTimeFormat("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(date);
}

function slotProgress(slot: SaveSlotSummary) {
  if (!slot.hasState) return "尚未开始";
  return `${slot.day ? `第 ${slot.day} 子幕` : "剧情进行中"}${slot.chapterId ? ` · ${slot.chapterId.toUpperCase()}` : ""}`;
}

export function SaveSlotScreen({ slots, loading, onLoad, onCreate, onRename, onDelete }: SaveSlotScreenProps) {
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);

  async function create() {
    if (!newName.trim() || creating) return;
    setCreating(true);
    try {
      await onCreate(newName);
      setNewName("");
    } finally {
      setCreating(false);
    }
  }

  async function rename(saveId: string) {
    if (!editingName.trim() || busyId) return;
    setBusyId(saveId);
    try {
      await onRename(saveId, editingName);
      setEditingId(null);
    } finally {
      setBusyId(null);
    }
  }

  async function remove(slot: SaveSlotSummary) {
    if (busyId || !window.confirm(`确定删除“${slot.name}”吗？其中的剧情进度和 NPC 记忆都会被永久删除。`)) return;
    setBusyId(slot.saveId);
    try { await onDelete(slot.saveId); } finally { setBusyId(null); }
  }

  return (
    <main className="paper-field min-h-screen bg-[#292a26] px-4 py-8 text-[var(--ink)] sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-[1080px]">
        <header className="mb-8 border-b border-[var(--line)] pb-6 sm:mb-10 sm:pb-8">
          <div className="flex items-start justify-between gap-5">
            <div>
              <p className="archive-kicker text-[var(--red-soft)]">ORAN / MUNICIPAL ARCHIVE</p>
              <h1 className="serif-display mt-3 text-4xl font-semibold tracking-[-0.05em] text-[var(--ink)] sm:text-6xl">选择存档</h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--ink-muted)] sm:text-base">每一份存档都是一条独立的城市记录。剧情状态、NPC 对话与检索记忆不会跨存档混用。</p>
            </div>
            <div className="archive-emblem mt-1 hidden text-[var(--red-soft)] sm:flex" aria-hidden="true"><Save size={22} strokeWidth={1.4} /></div>
          </div>
        </header>

        <section aria-labelledby="save-list-heading">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="archive-kicker text-[var(--red-soft)]">LOCAL RECORDS</p>
              <h2 id="save-list-heading" className="serif-display mt-1 text-2xl font-semibold text-[var(--ink)]">你的记录</h2>
            </div>
            <span className="typewriter text-[10px] tracking-[0.12em] text-[var(--ink-muted)]">{slots.length} SAVE{slots.length === 1 ? "" : "S"}</span>
          </div>

          {loading ? (
            <div className="border border-[var(--line)] bg-[var(--paper-light)]/5 px-5 py-10 text-center text-sm text-[var(--ink-muted)]">正在读取本地存档……</div>
          ) : slots.length === 0 ? (
            <div className="border border-dashed border-[var(--line)] bg-[var(--paper-light)]/5 px-5 py-12 text-center">
              <FolderOpen className="mx-auto mb-3 text-[var(--ink-muted)]" size={28} strokeWidth={1.3} />
              <p className="serif-display text-xl text-[var(--ink)]">还没有城市记录</p>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">新建一份存档，开始你的第一条时间线。</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {slots.map((slot) => {
                const isEditing = editingId === slot.saveId;
                const isBusy = busyId === slot.saveId;
                return (
                  <article key={slot.saveId} className="group border border-[var(--line)] bg-[var(--paper-light)] px-5 py-5 shadow-[0_8px_20px_rgba(0,0,0,.16)] transition-colors hover:border-[var(--red-soft)] sm:px-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        {isEditing ? (
                          <div className="flex gap-2">
                            <input autoFocus value={editingName} onChange={(event) => setEditingName(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void rename(slot.saveId); if (event.key === "Escape") setEditingId(null); }} maxLength={40} className="min-w-0 flex-1 border-b border-[var(--red-soft)] bg-transparent px-0 py-1 font-serif text-xl text-[var(--ink)] outline-none" aria-label="存档名称" />
                            <Button variant="ghost" size="icon" onClick={() => void rename(slot.saveId)} disabled={isBusy} aria-label="保存名称"><Save size={15} /></Button>
                            <Button variant="ghost" size="icon" onClick={() => setEditingId(null)} aria-label="取消重命名"><X size={15} /></Button>
                          </div>
                        ) : (
                          <h3 className="truncate font-serif text-2xl font-semibold text-[var(--ink)]">{slot.name}</h3>
                        )}
                        <p className="mt-2 text-xs text-[var(--ink-muted)]">{slotProgress(slot)}</p>
                      </div>
                      <Badge className="shrink-0 border-[var(--line)] bg-transparent text-[var(--ink-muted)]">{slot.hasState ? "进行中" : "新记录"}</Badge>
                    </div>
                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
                      <span className="typewriter text-[10px] tracking-[0.08em] text-[var(--ink-faint)]">LAST EDIT / {formatDate(slot.updatedAt)}</span>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => { setEditingId(slot.saveId); setEditingName(slot.name); }} disabled={isBusy || isEditing} aria-label="重命名存档"><Pencil size={15} /></Button>
                        <Button variant="ghost" size="icon" onClick={() => void remove(slot)} disabled={isBusy} aria-label="删除存档"><Trash2 size={15} /></Button>
                        <Button size="sm" onClick={() => void onLoad(slot.saveId)} disabled={isBusy} className="ml-1"><Play size={14} className="mr-1" />{slot.hasState ? "继续" : "开始"}</Button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="mt-8 border border-[var(--line)] bg-[var(--paper-light)]/8 p-5 sm:mt-10 sm:p-6" aria-labelledby="new-save-heading">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="archive-kicker text-[var(--red-soft)]">NEW TIMELINE</p>
              <h2 id="new-save-heading" className="serif-display mt-1 text-2xl font-semibold text-[var(--ink)]">新建存档</h2>
            </div>
            <div className="flex w-full gap-2 sm:max-w-[460px]">
              <input value={newName} onChange={(event) => setNewName(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void create(); }} maxLength={40} placeholder="例如：第一次调查" className="min-w-0 flex-1 border border-[var(--line)] bg-[var(--paper-light)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink-faint)] focus:border-[var(--red-soft)]" aria-label="新存档名称" />
              <Button onClick={() => void create()} disabled={!newName.trim() || creating}><Plus size={16} className="mr-1" />创建</Button>
            </div>
          </div>
        </section>

        <section className="mt-5 flex flex-col items-start gap-2 border-t border-[var(--line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-[var(--ink-muted)]">{"\u8fde\u63a5\u4f60\u81ea\u5df1\u7684\u672c\u5730\u6216\u4e91\u7aef OpenAI \u517c\u5bb9\u6a21\u578b\u3002"}</p>
          <Button variant="outline" size="sm" onClick={() => setConfigOpen(true)}><Settings2 size={15} />{"\u6a21\u578b API \u914d\u7f6e"}</Button>
        </section>
        <p className="mt-6 text-center text-[10px] tracking-[0.1em] text-[var(--ink-muted)]">LOCAL SQLITE ARCHIVE / MEMORY ISOLATION ENABLED</p>
        <AiModelConfigDialog open={configOpen} onClose={() => setConfigOpen(false)} />
      </div>
    </main>
  );
}
