import { NextResponse } from "next/server";
import { getTaskStatus, requestProduction } from "../../../../../../lib/studio-research";
import { readLatestD00Authorization } from "../../../../../../lib/studio-d00-authorization";
import { canAccess } from "../../../../../../lib/ownership";
import { signDatabaseSessionToken } from "../../../../../../lib/auth";
import { createPrivateOriginalRepository, getNodePgPool, queryRows } from "@mohen/data-access";
import type { ProductionOriginal, ProductionEndStage, StageResume } from "../../../../../../lib/studio-production";
import { createPrivateSourceRegistrationRepository } from "../../../../../../../../packages/data-access/src/private-source-registration-repository.mjs";
import { getSession } from "../../../../../../lib/session";
import { computeDlg008ResumeStage, projectDlg008FailureNavigation, type Dlg008ProductionReadback } from "../../../../../../lib/studio-dlg008-recovery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

// API POST /api/studio/research-tasks/:id/production —— 触发该研究任务进入 D 链生产
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STAGES=["D00","D01","D02","D03","D04","D05"] as const;
const stageNumber=(stage:string)=>Number(stage.slice(1));
// 每个阶段都只推进一个阶段：D00 接收一次，之后每个 D0n 都由该阶段自己的独立
// 授权签发一次性阶段令牌。跨两个阶段的派发需要第二枚本 run 从未被签发的令牌，
// 所以这里不做承诺、也不接受。
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401 });
  }
  const { id } = await params;
  // Operator may inspect authorized records but cannot spend another Creator's
  // research budget or start production in their Studio project.
  const allowed = await canAccess("public.research_tasks", id, session.uid, false);
  if (!allowed) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }

  const task=await getTaskStatus(id);
  if(!task)return NextResponse.json({ok:false,reason:"task_not_found"},{status:404});
  if(task.status!=="done")return NextResponse.json({ok:false,reason:"task_not_ready"},{status:409});
  const checkpoint=typeof task.checkpoint==="string"
    ? (()=>{try{return JSON.parse(task.checkpoint);}catch{return null;}})()
    : task.checkpoint;
  const projectId=checkpoint&&typeof checkpoint==="object"&&!Array.isArray(checkpoint)
    ? (checkpoint as Record<string,unknown>).studio : null;
  const project=projectId&&typeof projectId==="object"&&!Array.isArray(projectId)
    ? (projectId as Record<string,unknown>).project_id : null;
  if(typeof project!=="string"||!UUID.test(project))
    return NextResponse.json({ok:false,reason:"production_project_binding_required"},{status:409});
  if(!(req.headers.get("content-type")??"").includes("application/json"))
    return NextResponse.json({ok:false,reason:"production_original_selection_required"},{status:409});
  let body:unknown;
  try{body=await req.json();}catch{return NextResponse.json({ok:false,reason:"bad_request"},{status:400});}
  const data=body&&typeof body==="object"&&!Array.isArray(body)?body as Record<string,unknown>:{};
  if (data.to_stage !== undefined &&
      (typeof data.to_stage !== "string" || !(STAGES as readonly string[]).includes(data.to_stage)))
    return NextResponse.json({ok:false,reason:"production_stage_invalid"},{status:400});
  if (data.from_stage !== undefined &&
      (typeof data.from_stage !== "string" || data.from_stage === "D00" ||
       !(STAGES as readonly string[]).includes(data.from_stage)))
    return NextResponse.json({ok:false,reason:"production_from_stage_invalid"},{status:400});
  if (data.to_stage === "D00" && data.from_stage !== undefined)
    return NextResponse.json({ok:false,reason:"production_stage_conflict"},{status:400});
  if (data.to_stage !== undefined && data.from_stage !== undefined &&
      stageNumber(data.to_stage as string) < stageNumber(data.from_stage as string))
    return NextResponse.json({ok:false,reason:"production_stage_conflict"},{status:400});
  if (data.renew_authorization !== undefined && typeof data.renew_authorization !== "boolean")
    return NextResponse.json({ok:false,reason:"production_authorization_request_invalid"},{status:400});
  const renewAuthorization = data.renew_authorization === true;
  const endStage = data.to_stage as ProductionEndStage | undefined;
  const resumeFromStage = data.from_stage as StageResume["fromStage"] | undefined;
  const resumeRunId = resumeFromStage !== undefined
    ? (checkpoint && typeof checkpoint==="object" && !Array.isArray(checkpoint)
        ? (checkpoint as Record<string,unknown>).production_run_id : null)
    : null;
  if (resumeFromStage !== undefined && (typeof resumeRunId!=="string"||!UUID.test(resumeRunId)))
    return NextResponse.json({ok:false,reason:"production_resume_run_binding_required"},{status:409});
  const originalId=data.original_id,page=data.page_number;
  if(typeof originalId!=="string"||!UUID.test(originalId)||!Number.isSafeInteger(page)||
     (page as number)<1||(page as number)>10000)
    return NextResponse.json({ok:false,reason:"production_original_selection_required"},{status:409});
  // Same short-lived Owner RLS identity as Studio's original inventory. Merely
  // passing an original_id from the browser never supplies production authority.
  let source:ProductionOriginal;
  let ownerSessionToken:string;
  try{
    const pool=getNodePgPool(),token=signDatabaseSessionToken(session,300_000);
    ownerSessionToken=token;
    const original=await createPrivateOriginalRepository(pool).getStored(originalId,token);
    if(!original||original.project_id!==project||original.state!=="STORED_VERIFIED"||
       !original.asset_revision_id||!original.sha256||!original.content_type)
      return NextResponse.json({ok:false,reason:"production_original_forbidden"},{status:403});
    const registration=await createPrivateSourceRegistrationRepository(pool).lookup(originalId,token);
    if(registration.original_id!==originalId||registration.project_id!==project||
       registration.sha256!==original.sha256||registration.content_type!==original.content_type||
       registration.asset_revision_id!==original.asset_revision_id||
       Number(registration.byte_size)!==Number(original.byte_size))
      return NextResponse.json({ok:false,reason:"production_original_not_bound"},{status:409});
    const uploadStartedAt=original.upload_started_at instanceof Date
      ? original.upload_started_at.toISOString():String(original.upload_started_at??"");
    const uploadVerifiedAt=original.upload_verified_at instanceof Date
      ? original.upload_verified_at.toISOString():String(original.upload_verified_at??"");
    if(!Number.isFinite(Date.parse(uploadStartedAt))||!Number.isFinite(Date.parse(uploadVerifiedAt))||
       Date.parse(uploadStartedAt)>Date.parse(uploadVerifiedAt))
      return NextResponse.json({ok:false,reason:"production_acquisition_receipt_required"},{status:409});
    source={originalId,pageNumber:page as number,sourceVersionId:registration.source_version_id,
      sha256:original.sha256,assetRevisionId:original.asset_revision_id,
      contentType:original.content_type,byteSize:Number(original.byte_size),uploadStartedAt,uploadVerifiedAt};
  }catch(error){
    const code=error instanceof Error?error.message:"";
    if(code==="PRIVATE_SOURCE_REGISTRATION_INVALID")
      return NextResponse.json({ok:false,reason:"production_original_not_bound"},{status:409});
    return NextResponse.json({ok:false,reason:"production_original_check_unavailable"},{status:503});
  }

  const result = await requestProduction(id, session.uid, undefined, undefined, source, ownerSessionToken, endStage,
    resumeFromStage !== undefined ? { runId: resumeRunId as string, fromStage: resumeFromStage } : undefined,
    renewAuthorization ? { renewAuthorization: true } : undefined);
  if (!result.ok) {
    const authorizationReasons = [
      "production_d00_execution_authorization_rejected",
      "production_d00_execution_authorization_revoked",
      "production_d00_execution_authorization_expired",
      "production_d00_execution_authorization_consumed",
      "production_d00_execution_authorization_stale",
    ];
    const pending = result.reason === "production_d00_execution_authorization_pending";
    const status = result.reason === "task_not_found" ? 404
      : result.reason === "task_not_ready" ? 409
      : result.reason === "forbidden" || result.reason === "production_project_forbidden" ? 403
      : result.reason === "production_d00_cloud_executor_required" ? 503
      : pending ? 202
      : result.reason && authorizationReasons.includes(result.reason) ? 409
      : result.reason === "production_project_binding_required" ? 409
      : result.reason?.startsWith("production_private_")||result.reason?.startsWith("production_acquisition_")?409
      : 400;
    return NextResponse.json({
      ok: false, reason: result.reason,
      ...(pending ? { pending: true } : {}),
      ...(result.run_id ? { run_id: result.run_id } : {}),
      ...(result.authorization_id ? { authorization_id: result.authorization_id } : {}),
      ...(result.authorization_status ? { authorization_status: result.authorization_status } : {}),
      ...(result.decision_reason != null ? { decision_reason: result.decision_reason } : {}),
    }, { status });
  }

  return NextResponse.json({ ok: true, run_id: result.run_id });
}

// API GET /api/studio/research-tasks/:id/production —— 查询该任务对应的真实生产运行状态
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  // RC-SHARED-04 同族（WP-G4-04 交办）：生产状态与运行快照同属私有读取，
  // 成功与拒绝（401/403/404）响应一律 private, no-store，不得被共享缓存。
  const privateJson = (body: unknown, status = 200) =>
    NextResponse.json(body, { status, headers: { "cache-control": "private, no-store" } });
  const session = await getSession();
  if (!session) {
    return privateJson({ ok: false, reason: "login_required" }, 401);
  }
  const { id } = await params;
  // REV-G1-04-01：生产状态与运行快照同属私有读取，Operator 不得跨 Owner 旁路。
  const allowed = await canAccess("public.research_tasks", id, session.uid, false);
  if (!allowed) {
    return privateJson({ ok: false, reason: "forbidden" }, 403);
  }
  const task = await getTaskStatus(id, signDatabaseSessionToken(session), session.uid);
  if (!task) {
    return privateJson({ ok: false, reason: "task_not_found" }, 404);
  }

  const checkpoint = (task as { checkpoint?: unknown }).checkpoint;
  // psql --csv 驱动下 jsonb 列以 JSON 字符串返回，读取前必须先解析。
  let checkpointObj: Record<string, unknown> | null = null;
  if (checkpoint && typeof checkpoint === "object") checkpointObj = checkpoint as Record<string, unknown>;
  else if (typeof checkpoint === "string") {
    try { checkpointObj = JSON.parse(checkpoint) as Record<string, unknown>; } catch { checkpointObj = null; }
  }
  let d00Authorization: Record<string, unknown> | null = null;
  try {
    const latest = await readLatestD00Authorization(id);
    if (latest) {
      const effectiveStatus = latest.status === "approved" && latest.expiresAt &&
        Date.parse(latest.expiresAt) <= Date.now() ? "expired" : latest.status;
      d00Authorization = {
        authorization_id: latest.authorizationId,
        status: effectiveStatus,
        requested_at: latest.requestedAt,
        decided_at: latest.decidedAt,
        decision_reason: latest.decisionReason,
        revocation_reason: latest.revocationReason,
        expires_at: latest.expiresAt,
        consumed_at: latest.consumedAt,
        run_id: ["approved", "consumed"].includes(latest.status) ? latest.runId : null,
        can_renew: ["rejected", "revoked", "expired", "consumed"].includes(effectiveStatus),
      };
    }
  } catch { d00Authorization = null; }
  const runId = checkpointObj?.production_run_id as string | undefined ?? null;
  if (!runId) {
    return privateJson({ ok: true, production: null, reason: "no_production", d00_authorization: d00Authorization });
  }

  const { getProductionStatus } = await import("../../../../../../lib/studio-production");
  const production = await getProductionStatus(runId);
  // Resume eligibility is derived from CURRENT independent qualifications of this
  // exact run, never from a client-claimed stage PASS. Fail closed: a read error
  // offers no continuation at all.
  const qualifiedStages = new Set<string>();
  try {
    const rows = await queryRows(
      `select distinct a.stage as stage from control.qualification_current q
       join control.gate_audits a on a.gate_audit_id = q.gate_audit_id
       where q.consumer = 'producer'
         and a.run_id = :'run'::uuid
         and a.result = 'PASS' and a.decision_origin = 'independent_gate'
         and a.current_valid = true`,
      { run: runId });
    for (const row of rows as Array<{ stage?: unknown }>)
      if (typeof row.stage === "string") qualifiedStages.add(row.stage);
  } catch { /* fail closed */ }
  // DLG-008：精确下一阶段 = D01—D05 中前置阶段已取得当前独立资格、本阶段尚未取得的第一段。
  // 旧实现取的是「前置门不是 CURRENT 的第一段」，会给出比真实下一阶段高一阶段的错误建议。
  const resumeFromStage = computeDlg008ResumeStage(qualifiedStages);
  const failureNavigation = projectDlg008FailureNavigation({
    production: (production ?? null) as Dlg008ProductionReadback | null,
    qualifiedStages,
    d00AuthorizationStatus: d00Authorization ? String(d00Authorization.status ?? "") : null,
  });
  return privateJson({ ok: true, production, resume_d01_eligible: resumeFromStage === "D01",
    resume_from_stage: resumeFromStage, failure_navigation: failureNavigation,
    d00_authorization: d00Authorization });
}
