import { NextResponse } from "next/server";
import { getTaskEvents, getTaskStatus } from "../../../../../../lib/studio-research";
import { signDatabaseSessionToken } from "../../../../../../lib/auth";
import { guardRoute } from "../../../../../../lib/guard";
import { getSession } from "../../../../../../lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const privateJson = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "cache-control": "private, no-store" } });

// API-036 GET /api/studio/research-tasks/:id/events —— 研究事件（对齐 FA-016-01）
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  // REV-G1-04-01 / B3 §13.6.1：事件时间线含私有 payload，按对象 Owner 放行且响应 private, no-store。
  const denied = await guardRoute(params, "public.research_tasks", true);
  // RC-SHARED-04：守卫拒绝分支（匿名/异主/越权）同样属于私有数据响应，必须 private, no-store。
  if (denied) { denied.headers.set("cache-control", "private, no-store"); return denied; }
  const { id } = await params;
  const session = await getSession();
  if (!session) return privateJson({ ok: false, reason: "login_required" }, 401);
  // 逐层绑定 Task→Project→主体：项目缺失/停用或异主一律失败关闭，不以空事件冒充可读。
  const task = await getTaskStatus(id, signDatabaseSessionToken(session), session.uid);
  if (!task) return privateJson({ ok: false, reason: "forbidden" }, 403);
  // 查询自带 Owner/ACTIVE Project 范围，异主读不到任何事件。
  const events = await getTaskEvents(id, session.uid);
  return privateJson({ ok: true, events });
}
