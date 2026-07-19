import { NextResponse } from "next/server";
import { createSaveSlot, deleteSaveSlot, listSaveSlots, renameSaveSlot } from "@/lib/local-database";

export const runtime = "nodejs";

const SAVE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

function readSaveId(request: Request) {
  const saveId = new URL(request.url).searchParams.get("saveId") ?? "";
  return SAVE_ID_PATTERN.test(saveId) ? saveId : null;
}

export async function GET() {
  return NextResponse.json({ slots: listSaveSlots() });
}

export async function POST(request: Request) {
  try {
    const payload = await request.json() as { name?: unknown };
    const name = typeof payload.name === "string" ? payload.name : "";
    return NextResponse.json({ slot: createSaveSlot(name) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "无法创建存档。" }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const saveId = readSaveId(request);
  if (!saveId) return NextResponse.json({ error: "存档编号无效。" }, { status: 400 });
  try {
    const payload = await request.json() as { name?: unknown };
    const name = typeof payload.name === "string" ? payload.name : "";
    if (!renameSaveSlot(saveId, name)) return NextResponse.json({ error: "存档不存在。" }, { status: 404 });
    return NextResponse.json({ slots: listSaveSlots() });
  } catch {
    return NextResponse.json({ error: "无法重命名存档。" }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const saveId = readSaveId(request);
  if (!saveId) return NextResponse.json({ error: "存档编号无效。" }, { status: 400 });
  deleteSaveSlot(saveId);
  return NextResponse.json({ slots: listSaveSlots() });
}
