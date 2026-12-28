import {signDatabaseSessionToken} from "../../../../../../lib/auth";
import { NextResponse } from "next/server";
import { getTaskReceipts, getTaskStatus } from "../../../../../../lib/studio-research";
import { computeResearchNextAllowedActions, readResearchUserState } from "../../../../../../lib/research-task-view";
import { readEvidenceAcceptProjection } from "../../../../../../lib/studio-evidence-accept";
import { readInsightDirectionProjection } from "../../../../../../lib/studio-u2-decision";
import { canAccess } from "../../../../../../lib/ownership";
import { getSession } from "../../../../../../lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// API-039 GET /api/studio/research-tasks/:id/status —— 研究任务状态（对齐 FA-016-01 五节点进展）
// REV-G1-04-01 / B3 §13.6.1：状态/回执为私有数据，只按对象 Owner 放行；响应 private, no-store。
const privateJson=(body:unknown,options:{status?:number}={})=>NextResponse.json(body,{...options,headers:{"cache-control":"private, no-store"}});

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) {
    return privateJson({ ok: false, reason: "login_required" }, { status: 401 });
  }
  const { id } = await params;
  // REV-G1-04-01：状态/checkpoint 为私有数据，只按对象 Owner 放行；旧 roles[] operator 不再跨 Owner 读取。
  const allowed = await canAccess("public.research_tasks", id, session.uid, false);
  if (!allowed) {
    return privateJson({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  // 逐层绑定 Task→Project→主体：服务层查询自带 Owner/ACTIVE Project 范围。
  const task = await getTaskStatus(id, signDatabaseSessionToken(session), session.uid);
  if (!task) {
    return privateJson({ ok: false, reason: "task_not_found" }, { status: 404 });
  }
  const receipts = await getTaskReceipts(id, session.uid);
  const { status, checkpoint } = task as { status?: unknown; checkpoint?: unknown };
  const nextAllowedActions = computeResearchNextAllowedActions({ status, checkpoint }, receipts);
  let checkpointObject: Record<string, unknown> = {};
  try {
    const parsed = typeof checkpoint === "string" ? JSON.parse(checkpoint) : checkpoint;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) checkpointObject = parsed as Record<string, unknown>;
  } catch { checkpointObject = {}; }
  return privateJson({
    ok: true,
    task,
    receipts,
    next_allowed_actions: nextAllowedActions,
    user_state: readResearchUserState(checkpoint),
    u1_evidence_accept: readEvidenceAcceptProjection(checkpointObject, id),
    // U2 认识方向（I09）独立决定回读；与导演方案采纳（director_plans.selected / u2_plan_adoption）分开。
    u2_insight_direction: readInsightDirectionProjection(checkpointObject, id),
  });
}
