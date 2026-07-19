import { POST as handleNpcRequest } from "@/app/api/npc/route";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const payload = await request.json() as Record<string, unknown>;
    const forwarded = new Request(request.url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, npcId: "rieux" }) });
    return handleNpcRequest(forwarded);
  } catch {
    return new Response(JSON.stringify({ error: "请求格式无效", code: "INVALID_JSON" }), { status: 400, headers: { "Content-Type": "application/json" } });
  }
}
