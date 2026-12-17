import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { OPERATOR_COOKIE, getSessionUser, signDatabaseSessionToken } from "../../../../lib/auth";
import {
  approveMachineCheck,
  getQualityGovernance,
  issueEscalationRule,
  issueQualityRule,
  retireEscalationRule,
  retireQualityRule,
  revokeMachineCheck,
} from "../../../../lib/admin-quality-governance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET/POST /api/admin/quality-governance —— 质控规则、机审范围、升级规则（H-13 领域）
// 读：运营与审核可读。写：规则与机审范围由治理责任方（Owner）签发，DB 函数判定身份；
//      机器检查记录不开放写入——管理界面连该函数的执行权都没有（见迁移 20261211110000）。
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (v: unknown): v is string => typeof v === "string" && UUID_RE.test(v);

function statusFor(reason: string): number {
  // 权限类原因一律 403，哪怕它也是以 _required 结尾：否则「你不是 Owner」会被客户端读成「参数写错了」。
  if (reason === "forbidden" || reason.endsWith("_forbidden")) return 403;
  if (reason === "owner_required" || reason === "operator_required" || reason === "reviewer_required") return 403;
  if (reason === "not_found" || reason.endsWith("_not_found")) return 404;
  if (reason.endsWith("_required") || reason.startsWith("invalid_")) return 400;
  if (reason === "version_conflict" || reason.includes("conflict")) return 409;
  return 409;
}

export async function GET(req: NextRequest) {
  const token = req.cookies.get(OPERATOR_COOKIE)?.value;
  const session = await getSessionUser(token);
  if (!session || (!session.r.includes("operator") && !session.r.includes("reviewer"))) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  const snapshot = await getQualityGovernance(signDatabaseSessionToken(session));
  return NextResponse.json({ ok: true, ...snapshot }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: NextRequest) {
  const token = req.cookies.get(OPERATOR_COOKIE)?.value;
  const session = await getSessionUser(token);
  if (!session || (!session.r.includes("operator") && !session.r.includes("reviewer"))) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  const sess = signDatabaseSessionToken(session);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }

  const action = String(body.action ?? "");
  const key = typeof body.idempotency_key === "string" && body.idempotency_key.trim()
    ? body.idempotency_key.trim()
    : randomUUID();
  const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const version = Number(body.expected_version);
  const fail = (reason: string) => NextResponse.json({ ok: false, reason }, { status: statusFor(reason) });
  const ok = (r: { ok: boolean; reason: string }) =>
    r.ok ? NextResponse.json({ ok: true, reason: r.reason }) : fail(r.reason);

  switch (action) {
    case "issue-rule": {
      if (text(body.rule_code) === "") return fail("invalid_rule_code");
      if (text(body.rule_name) === "") return fail("invalid_rule_name");
      if (text(body.severity) === "") return fail("invalid_severity");
      if (text(body.policy_version) === "") return fail("invalid_policy_version");
      return ok(await issueQualityRule({
        token: sess, actor: session.uid,
        code: text(body.rule_code), name: text(body.rule_name),
        scopeKind: text(body.scope_kind) || "GLOBAL",
        scopeRef: text(body.scope_ref) === "" ? null : text(body.scope_ref),
        severity: text(body.severity), policyVersion: text(body.policy_version),
        statement: text(body.statement) === "" ? null : text(body.statement),
        idempotencyKey: key,
      }));
    }
    case "retire-rule": {
      if (!isUuid(body.rule_id)) return fail("invalid_rule_id");
      if (!Number.isFinite(version)) return fail("invalid_version");
      const reason = text(body.reason);
      if (reason.length < 2) return fail("reason_required");
      return ok(await retireQualityRule({
        token: sess, actor: session.uid, ruleId: body.rule_id, reason,
        expectedVersion: version, idempotencyKey: key,
      }));
    }
    case "approve-check": {
      if (text(body.gate_code) === "") return fail("invalid_gate_code");
      if (text(body.check_code) === "") return fail("invalid_check_code");
      const basis = text(body.basis);
      if (basis.length < 2) return fail("basis_required");
      // 机器检查范围必须有治理依据：没有依据就不签发，避免执行方自定判定口径。
      const scope = body.scope;
      if (scope != null && (typeof scope !== "object" || Array.isArray(scope))) return fail("invalid_scope");
      const validUntil = text(body.valid_until);
      return ok(await approveMachineCheck({
        token: sess, actor: session.uid,
        gateCode: text(body.gate_code), checkCode: text(body.check_code),
        scope: (scope ?? {}) as Record<string, unknown>, basis,
        validUntil: validUntil === "" ? null : validUntil, idempotencyKey: key,
      }));
    }
    case "revoke-check": {
      if (!isUuid(body.approval_id)) return fail("invalid_approval_id");
      if (!Number.isFinite(version)) return fail("invalid_version");
      const reason = text(body.reason);
      if (reason.length < 2) return fail("reason_required");
      return ok(await revokeMachineCheck({
        token: sess, actor: session.uid, approvalId: body.approval_id, reason,
        expectedVersion: version, idempotencyKey: key,
      }));
    }
    case "issue-escalation": {
      if (text(body.rule_code) === "") return fail("invalid_rule_code");
      if (text(body.trigger_kind) === "") return fail("invalid_trigger_kind");
      if (text(body.target_queue) === "") return fail("invalid_target_queue");
      const basis = text(body.basis);
      if (basis.length < 2) return fail("basis_required");
      const hours = body.threshold_hours == null ? null : Number(body.threshold_hours);
      if (hours != null && !Number.isFinite(hours)) return fail("invalid_threshold_hours");
      return ok(await issueEscalationRule({
        token: sess, actor: session.uid, code: text(body.rule_code),
        triggerKind: text(body.trigger_kind), thresholdHours: hours == null ? null : Math.trunc(hours),
        targetQueue: text(body.target_queue), basis, idempotencyKey: key,
      }));
    }
    case "retire-escalation": {
      if (!isUuid(body.rule_id)) return fail("invalid_rule_id");
      if (!Number.isFinite(version)) return fail("invalid_version");
      const reason = text(body.reason);
      if (reason.length < 2) return fail("reason_required");
      return ok(await retireEscalationRule({
        token: sess, actor: session.uid, ruleId: body.rule_id, reason,
        expectedVersion: version, idempotencyKey: key,
      }));
    }
    default:
      return NextResponse.json({ ok: false, reason: "invalid_action" }, { status: 400 });
  }
}
