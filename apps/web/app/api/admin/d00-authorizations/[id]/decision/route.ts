import { NextResponse } from "next/server";
import { getSession, hasRole } from "../../../../../../lib/session";
import {
  approveD00Authorization,
  rejectD00Authorization,
} from "../../../../../../lib/studio-d00-authorization";
import { d00RegistryPolicy } from "../../../../../../lib/studio-production";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function failure(reason: string | undefined) {
  const status = reason === "authorization_not_found" ? 404
    : reason === "authorization_already_decided" || reason === "authorization_stale_registry" ||
      reason === "authorization_stale_hold_epoch" ? 409
    : 400;
  return NextResponse.json({ ok: false, reason }, { status });
}

// POST /api/admin/d00-authorizations/:id/decision —— Owner/运营对精确 D00 执行授权申请作批准或拒绝
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401 });
  // 执行决定只能由持 operator 角色的已登录主体作出；Agent、Producer、Creator 不能自批。
  if (!hasRole(session, "operator")) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  const { id } = await params;
  if (!UUID.test(id)) return NextResponse.json({ ok: false, reason: "authorization_id_invalid" }, { status: 400 });
  let body: Record<string, unknown>;
  try {
    const raw = await req.json();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw Error();
    body = raw as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }
  const decision = body.decision;
  const rawReason = body.reason;
  if (rawReason !== undefined && (typeof rawReason !== "string" || rawReason.length > 500)) {
    return NextResponse.json({ ok: false, reason: "authorization_reason_invalid" }, { status: 400 });
  }
  const reason = typeof rawReason === "string" ? rawReason.trim() : "";

  if (decision === "reject") {
    if (!reason) return NextResponse.json({ ok: false, reason: "authorization_reason_required" }, { status: 400 });
    try {
      const result = await rejectD00Authorization({ authorizationId: id, actorUserId: session.uid, reason });
      if (!result.ok) return failure(result.reason);
      return NextResponse.json({ ok: true, authorization: result.authorization });
    } catch {
      return NextResponse.json({ ok: false, reason: "authorization_decision_unavailable" }, { status: 503 });
    }
  }

  if (decision !== "approve") {
    return NextResponse.json({ ok: false, reason: "invalid_decision" }, { status: 400 });
  }
  const policy = d00RegistryPolicy();
  if (!policy) {
    return NextResponse.json({ ok: false, reason: "d00_registry_policy_unavailable" }, { status: 503 });
  }
  // 批准主体必须明确确认当前 Registry 的每一项 D00 执行条件；服务端核对键集合与全 true，
  // 不接受通配模式或遗漏条件，也不接受 Agent 代写。
  const conditions = body.conditions;
  if (!conditions || typeof conditions !== "object" || Array.isArray(conditions)) {
    return NextResponse.json({ ok: false, reason: "authorization_conditions_required" }, { status: 400 });
  }
  const provided = conditions as Record<string, unknown>;
  const keys = Object.keys(provided);
  if (keys.length !== policy.requiredConditions.length ||
      !policy.requiredConditions.every((key) => provided[key] === true)) {
    return NextResponse.json({ ok: false, reason: "authorization_conditions_invalid" }, { status: 400 });
  }
  const rawMinutes = body.valid_minutes;
  const validMinutes = rawMinutes === undefined ? 30 : rawMinutes;
  if (typeof validMinutes !== "number" || !Number.isInteger(validMinutes) ||
      validMinutes < 1 || validMinutes > 120) {
    return NextResponse.json({ ok: false, reason: "invalid_valid_minutes" }, { status: 400 });
  }
  try {
    const result = await approveD00Authorization({
      authorizationId: id, actorUserId: session.uid, reason, validMinutes,
      registryDigest: policy.registryDigest, authorizedConditions: policy.expectedConditions,
    });
    if (!result.ok) return failure(result.reason);
    return NextResponse.json({ ok: true, authorization: result.authorization });
  } catch {
    return NextResponse.json({ ok: false, reason: "authorization_decision_unavailable" }, { status: 503 });
  }
}
