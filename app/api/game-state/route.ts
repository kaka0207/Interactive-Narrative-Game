import { NextResponse } from "next/server";
import { deleteGameState, loadGameState, saveGameState } from "@/lib/local-database";
import { DEFAULT_SAVE_ID } from "@/lib/save-config";
import type { GameState } from "@/lib/types";

export const runtime = "nodejs";

function getSaveId(request: Request) {
  const value = new URL(request.url).searchParams.get("saveId") ?? DEFAULT_SAVE_ID;
  return /^[a-zA-Z0-9_-]{1,64}$/.test(value) ? value : DEFAULT_SAVE_ID;
}

export async function GET(request: Request) {
  return NextResponse.json({ state: loadGameState(getSaveId(request)) });
}

export async function PUT(request: Request) {
  try {
    const payload = await request.json() as { state?: unknown };
    if (!payload.state || typeof payload.state !== "object") return NextResponse.json({ error: "INVALID_STATE" }, { status: 400 });
    const updatedAt = saveGameState(getSaveId(request), payload.state as GameState);
    return NextResponse.json({ ok: true, updatedAt });
  } catch {
    return NextResponse.json({ error: "SAVE_FAILED" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  deleteGameState(getSaveId(request));
  return NextResponse.json({ ok: true });
}
