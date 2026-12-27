import { NextResponse } from "next/server";
import { getTaskStatus, resumeResearchTask } from "../../../../../../lib/studio-research";
import {getSession} from "../../../../../../lib/session";
import {signDatabaseSessionToken} from "../../../../../../lib/auth";
import { guardRoute } from "../../../../../../lib/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const privateJson=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{"cache-control":"private, no-store"}});

// Resume stays within the persisted ceiling; client numbers cannot grant credit.
// Unknown provider costs / settlement receipts require reconciliation first.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  // REV-G1-04-01：恢复入口按对象 Owner 放行；旧 roles[] operator 不再跨 Owner 恢复他人任务。
  const denied = await guardRoute(params, "public.research_tasks", true);
  if (denied) { denied.headers.set("cache-control", "private, no-store"); return denied; }
  const { id } = await params;
  const session=await getSession();
  if(!session)return privateJson({ok:false,reason:"login_required"},401);
  // REV-G1-04-01：任务读取同样带 Task→Project→主体范围，与 status/events 一致。
  const task = await getTaskStatus(id, signDatabaseSessionToken(session), session.uid);
  if (!task) {
    return privateJson({ ok: false, reason: "task_not_found" }, 404);
  }
  if (task.status !== "hold") {
    return privateJson({ ok: false, reason: "not_hold" }, 409);
  }

  let additionalCeiling: unknown;
  let recoverUnderstanding = false;
  try {
    const raw = await req.text();
    const body: unknown = raw.trim() ? JSON.parse(raw) : {};
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("BAD_REQUEST");
    const options = body as {additionalCeiling?: unknown; recover_understanding?: unknown};
    additionalCeiling = options.additionalCeiling;
    if (options.recover_understanding !== undefined && options.recover_understanding !== true) throw new Error("BAD_REQUEST");
    recoverUnderstanding = options.recover_understanding === true;
    if (recoverUnderstanding && req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json")
      throw new Error("BAD_REQUEST");
  } catch {
    return privateJson({ ok: false, reason: "bad_request" }, 400);
  }
  if (additionalCeiling !== undefined && (typeof additionalCeiling !== "number" || !Number.isFinite(additionalCeiling) ||
      additionalCeiling <= 0)) {
    return privateJson({ ok: false, reason: "additional_budget_required" }, 400);
  }
  if (additionalCeiling !== undefined) {
    return privateJson({ok:false,reason:"additional_budget_requires_authorization"},409);
  }
  const result = await resumeResearchTask(id,undefined,signDatabaseSessionToken(session),recoverUnderstanding?session.uid:undefined,session.uid);
  if (result.holdReason === "task_not_accessible")
    return privateJson({ ok: false, reason: "forbidden" }, 403);
  if (result.holdReason === "understanding_recovered")
    return privateJson({ok:true,recovered:true});
  if (result.status !== "done") {
    return privateJson({ ok: false, reason: result.holdReason || "resume_hold" }, 409);
  }
  return privateJson({ ok: true });
}
