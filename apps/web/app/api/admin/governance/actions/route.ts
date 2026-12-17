import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { OPERATOR_COOKIE, getSessionUser, signDatabaseSessionToken } from "../../../../../lib/auth";
import {
  listGovernanceActions,
  recordGovernanceAction,
  type GovernanceActionKind,
} from "../../../../../lib/admin-governance-tasks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET/POST /api/admin/governance/actions —— 治理动作账本（派发／观察／回执／复审决定）
// 只追加记录，不改任何源业务行状态：DB 函数自己校验身份、源表白名单与决定码，
// 并把「已记录但业务效果未落地」如实标成 RECORDED_NOT_ROUTED。
// 管理台不代签 Gate、不代 Operator 下架、不代 Studio 补证。
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SOURCE_TABLES = new Set([
  "control.production_runs",
  "studio.delegations",
  "control.gate_candidates",
  "control.owner_reviews",
  "public.research_tasks",
  "control.invalidation_events",
  "control.gate_audits",
]);
const ACTION_KINDS = new Set<GovernanceActionKind>(["DISPATCH", "OBSERVE", "RECEIPT", "REREVIEW_DECISION"]);

export async function GET(req: NextRequest) {
  const token = req.cookies.get(OPERATOR_COOKIE)?.value;
  const session = await getSessionUser(token);
  if (!session || (!session.r.includes("operator") && !session.r.includes("reviewer"))) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  const limit = Number(req.nextUrl.searchParams.get("limit") ?? 60);
  const rows = await listGovernanceActions(signDatabaseSessionToken(session), Number.isFinite(limit) ? limit : 60);
  return NextResponse.json({ ok: true, rows }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: NextRequest) {
  const token = req.cookies.get(OPERATOR_COOKIE)?.value;
  const session = await getSessionUser(token);
  if (!session || (!session.r.includes("operator") && !session.r.includes("reviewer"))) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }

  const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const actionKind = text(body.action_kind) as GovernanceActionKind;
  if (!ACTION_KINDS.has(actionKind)) {
    return NextResponse.json({ ok: false, reason: "invalid_action_kind" }, { status: 400 });
  }
  const sourceTable = text(body.source_table);
  if (!SOURCE_TABLES.has(sourceTable)) {
    // 只接受白名单表名；不接受客户端自报的新表，也不替它推断。
    return NextResponse.json({ ok: false, reason: "source_table_not_allowed" }, { status: 400 });
  }
  if (!text(body.source_id) || !UUID_RE.test(text(body.source_id))) {
    return NextResponse.json({ ok: false, reason: "invalid_source_id" }, { status: 400 });
  }
  const taskRef = text(body.task_ref);
  if (taskRef === "") return NextResponse.json({ ok: false, reason: "task_ref_required" }, { status: 400 });
  const reason = text(body.reason);
  if (reason.length < 2) return NextResponse.json({ ok: false, reason: "reason_required" }, { status: 400 });

  const decisionCode = text(body.decision_code) === "" ? null : text(body.decision_code);
  if (actionKind === "REREVIEW_DECISION" && decisionCode == null) {
    return NextResponse.json({ ok: false, reason: "decision_code_required" }, { status: 400 });
  }
  if (actionKind !== "REREVIEW_DECISION" && decisionCode != null) {
    return NextResponse.json({ ok: false, reason: "decision_code_not_allowed" }, { status: 400 });
  }

  const evidence = Array.isArray(body.evidence_refs)
    ? body.evidence_refs.filter((v): v is string => typeof v === "string" && v.trim() !== "")
    : [];
  const key = text(body.idempotency_key) === "" ? randomUUID() : text(body.idempotency_key);

  const result = await recordGovernanceAction({
    token: signDatabaseSessionToken(session), actor: session.uid, taskRef, sourceTable,
    sourceId: text(body.source_id), objectRevision: text(body.object_revision) === "" ? null : text(body.object_revision),
    actionKind, decisionCode, reason, evidenceRefs: evidence,
    expectedVersion: text(body.expected_version) === "" ? null : text(body.expected_version),
    idempotencyKey: key,
  });

  if (!result.ok) {
    const status = result.reason === "forbidden" || result.reason === "operator_required"
      || result.reason === "owner_required" || result.reason === "reviewer_required" ? 403
      : result.reason.endsWith("_required") || result.reason.startsWith("invalid_") || result.reason === "source_table_not_allowed" ? 400
      : result.reason === "source_not_found" || result.reason.endsWith("_not_found") ? 404
      : 409;
    return NextResponse.json({ ok: false, reason: result.reason }, { status });
  }

  // effectState 为 null 表示调用方读不到动作账本（非运营/审核），此时不宣称任何业务效果。
  return NextResponse.json({ ok: true, reason: "recorded", effect_state: result.effectState });
}
