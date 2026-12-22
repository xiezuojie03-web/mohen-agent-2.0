import { NextResponse } from "next/server";
import { getTaskEvents } from "../../../../../../lib/studio-research";
import { guardRoute } from "../../../../../../lib/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// API-036 GET /api/studio/research-tasks/:id/events —— 研究事件（对齐 FA-016-01）
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  // REV-G1-04-01 / B3 §13.6.1：事件时间线含私有 payload，按对象 Owner 放行且响应 private, no-store。
  const denied = await guardRoute(params, "public.research_tasks", true);
  if (denied) return denied;
  const { id } = await params;
  const events = await getTaskEvents(id);
  return NextResponse.json({ ok: true, events }, { headers: { "cache-control": "private, no-store" } });
}
