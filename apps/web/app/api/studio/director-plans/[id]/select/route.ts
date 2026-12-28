import { NextResponse } from "next/server";
import { getDirectorPlan, selectDirectorPlan, verifySelectionReadback } from "../../../../../../lib/studio-director";
import { grantForStudioLlm } from "../../../../../../lib/studio/dispatch-grant";
import { guardRoute } from "../../../../../../lib/guard";
import { getSession } from "../../../../../../lib/session";
import { signDatabaseSessionToken } from "../../../../../../lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// API-066 POST /api/studio/director-plans/:id/select —— 采纳方案并生成节拍（对齐 FA-018-01）
// M5 批次 G：带 delegation_id 时走受控 dispatcher 正道（grant，来源取 plan 行服务端绑定）。
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardRoute(params, "public.director_plans");
  if (denied) return denied;
  const { id } = await params;
  let which: unknown;
  let delegationId: unknown;
  try {
    const body = (await req.json()) as { which?: unknown; delegation_id?: unknown };
    which = body.which;
    delegationId = body.delegation_id;
  } catch {
    return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }
  if (which !== "A" && which !== "B") {
    return NextResponse.json({ ok: false, reason: "which_required" }, { status: 400 });
  }
  let auth: unknown;
  const session = await getSession();
  // H3 Provider 调用最坏 30s，回执在此之后用该令牌写入；默认 30s 令牌会过期，
  // 按既有 300s 生产运行跨度先例显式放宽。同一令牌也用于 U2 证据快照的当前核验。
  const sessionToken = session ? signDatabaseSessionToken(session, 300_000) : undefined;
  if (typeof delegationId === "string" && delegationId) {
    if (!session || !sessionToken) return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401 });
    const row = await getDirectorPlan(id);
    if (!row || typeof row.project_id !== "string")
      return NextResponse.json({ok:false,state:"HOLD",reason:"director_plan_project_binding_missing"},
        {status:409,headers:{"Cache-Control":"no-store"}});
    const sids = typeof row.source_ids === "string" ? JSON.parse(row.source_ids) : row.source_ids;
    const sourceIds = Array.isArray(sids) ? sids.filter((s: unknown) => typeof s === "string") : [];
    const outcome = await grantForStudioLlm({
      delegationId, projectId: row.project_id, sessionToken,
      actions: ["llm_director_h3"], sourceIds, maxCalls: 1,
    });
    if (!("grant" in outcome))
      return NextResponse.json({ ok: false, state: "HOLD", reason: outcome.reason },
        { status: 409, headers: { "Cache-Control": "no-store" } });
    auth = outcome.grant;
  }
  const result = await selectDirectorPlan(id, which, auth, session?.uid ?? undefined, sessionToken);
  if (!result) {
    return NextResponse.json({ ok: false, reason: "plan_not_found_or_llm" });
  }
  // U2 两项决定（02-02）：认识方向未确认/已退回、采纳被替换、或 H3 失败时失败关闭；
  // 采纳回执在生成节拍之前已持久化，失败时仍如实带回回执标识供读回，不吞决定。
  if (result.ok === false) {
    return NextResponse.json(
      {
        ok: false,
        state: "HOLD",
        reason: result.reason,
        adoption_receipt: result.adoption_receipt ?? null,
        direction_receipt_id: result.direction_receipt_id ?? null,
      },
      { status: 409, headers: { "Cache-Control": "no-store" } }
    );
  }
  // STC-06 Wave-1 REV-G1-02-READBACK：选择后读回核对——比较完整规范化内容、研究快照和版本绑定，
  // 不再只比选项/条数/哈希格式。等长异内容、快照变化、并发竞争均失败关闭（409 明确拒绝），
  // 不以内存结果或旧内容冒充已持久化回执。
  const persisted = await getDirectorPlan(id);
  const readback = verifySelectionReadback(result.expected, persisted);
  if (!readback.ok) {
    return NextResponse.json(
      { ok: false, state: "HOLD", reason: readback.reason },
      { status: 409, headers: { "Cache-Control": "no-store" } }
    );
  }
  const snapshotHash = readback.snapshotHash;
  return NextResponse.json({
    ok: true, beats: result.beats,
    plan_id: persisted!.plan_id ?? id, selected: persisted!.selected,
    research_snapshot_hash: snapshotHash,
    project_id: persisted.project_id ?? null,
    delegation_id: persisted.delegation_id ?? null,
    root_task_ref: persisted.root_task_ref ?? null,
    u2: result.u2 ?? null,
  }, { headers: { "Cache-Control": "no-store" } });
}
