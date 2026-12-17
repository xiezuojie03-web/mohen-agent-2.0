import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { OPERATOR_COOKIE, getSessionUser, signDatabaseSessionToken } from "../../../../lib/auth";
import {
  acceptAccessInvite,
  createAccessInvite,
  createMyAccessRequest,
  decideAccessRequest,
  expireAccessGrants,
  getAccessGovernance,
  revokeAccessInvite,
  revokeGovernanceGrant,
  revokeProjectMembership,
  verifyAccessRequest,
} from "../../../../lib/admin-access-governance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET/POST /api/admin/access-governance —— 用户与项目权限治理（H-14 领域）
// 读：运营与审核可读（与 identity 五张表的 RLS 读策略一致）。
// 写：授权类动作只有 Owner 能落地，DB 函数自己判定身份；本路由只转发，不代替判定。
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

type Guarded = { token: string; uid: string };

async function guard(req: NextRequest): Promise<Guarded | NextResponse> {
  const token = req.cookies.get(OPERATOR_COOKIE)?.value;
  const session = await getSessionUser(token);
  if (!session) return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  if (!session.r.includes("operator") && !session.r.includes("reviewer")) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  // 交给库内的是专用短时数据库令牌（与库内 control.session_verification_keys 同钥），
  // 不是浏览器 cookie：cookie 用 AUTH_SECRET 签，库内不认，传它会让身份判定恒为 null。
  return { token: signDatabaseSessionToken(session), uid: session.uid };
}

export async function GET(req: NextRequest) {
  const g = await guard(req);
  if (g instanceof NextResponse) return g;
  const snapshot = await getAccessGovernance(g.token);
  return NextResponse.json({ ok: true, ...snapshot }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: NextRequest) {
  const g = await guard(req);
  if (g instanceof NextResponse) return g;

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

  const fail = (reason: string) =>
    NextResponse.json({ ok: false, reason }, { status: statusFor(reason) });

  switch (action) {
    case "verify-request": {
      if (!isUuid(body.request_id)) return fail("invalid_request_id");
      const note = text(body.note);
      const r = await verifyAccessRequest({ token: g.token, actor: g.uid, requestId: body.request_id, note, idempotencyKey: key });
      return r.ok ? NextResponse.json({ ok: true, reason: r.reason }) : fail(r.reason);
    }
    case "decide-request": {
      if (!isUuid(body.request_id)) return fail("invalid_request_id");
      if (body.decision !== "approve" && body.decision !== "reject") return fail("invalid_decision");
      if (!Number.isFinite(version)) return fail("invalid_version");
      const reason = text(body.reason);
      if (reason.length < 2) return fail("reason_required");
      const r = await decideAccessRequest({
        token: g.token, actor: g.uid, requestId: body.request_id, decision: body.decision,
        reason, expectedVersion: version, idempotencyKey: key,
      });
      return r.ok ? NextResponse.json({ ok: true, reason: r.reason }) : fail(r.reason);
    }
    case "revoke-grant": {
      if (!isUuid(body.grant_id)) return fail("invalid_grant_id");
      if (!Number.isFinite(version)) return fail("invalid_version");
      const reason = text(body.reason);
      if (reason.length < 2) return fail("reason_required");
      const r = await revokeGovernanceGrant({
        token: g.token, actor: g.uid, grantId: body.grant_id, reason, expectedVersion: version, idempotencyKey: key,
      });
      return r.ok ? NextResponse.json({ ok: true, reason: r.reason }) : fail(r.reason);
    }
    case "revoke-membership": {
      if (!isUuid(body.membership_id)) return fail("invalid_membership_id");
      if (!Number.isFinite(version)) return fail("invalid_version");
      const reason = text(body.reason);
      if (reason.length < 2) return fail("reason_required");
      const r = await revokeProjectMembership({
        token: g.token, actor: g.uid, membershipId: body.membership_id, reason, expectedVersion: version, idempotencyKey: key,
      });
      return r.ok ? NextResponse.json({ ok: true, reason: r.reason }) : fail(r.reason);
    }
    case "expire": {
      const r = await expireAccessGrants({ token: g.token, actor: g.uid, idempotencyKey: key });
      // 0 件与「无运营身份」在函数里不可区分，所以只报真实数字，不宣称处置成功。
      return r.ok
        ? NextResponse.json({ ok: true, reason: r.reason, expired: r.expired })
        : fail(r.reason);
    }
    case "invite": {
      if (text(body.email) === "") return fail("invalid_email");
      if (!isUuid(body.project_id)) return fail("invalid_project_id");
      if (text(body.action_code) === "") return fail("invalid_action_code");
      const expiresAt = text(body.expires_at);
      if (expiresAt === "") return fail("invalid_expires_at");
      const r = await createAccessInvite({
        token: g.token, actor: g.uid, email: text(body.email), projectId: body.project_id,
        actionCode: text(body.action_code), expiresAt, idempotencyKey: key,
      });
      // 明文令牌只在这一次响应里出现；界面必须提示「复制后不再显示」。
      return r.ok ? NextResponse.json({ ok: true, reason: r.reason, invite_token: r.token ?? null }) : fail(r.reason);
    }
    case "revoke-invite": {
      if (!isUuid(body.invite_id)) return fail("invalid_invite_id");
      const reason = text(body.reason);
      if (reason.length < 2) return fail("reason_required");
      const r = await revokeAccessInvite({ token: g.token, actor: g.uid, inviteId: body.invite_id, reason, idempotencyKey: key });
      return r.ok ? NextResponse.json({ ok: true, reason: r.reason }) : fail(r.reason);
    }
    case "accept-invite": {
      const plain = text(body.invite_token);
      if (plain === "") return fail("invalid_invite_token");
      const r = await acceptAccessInvite({ token: g.token, plainToken: plain, idempotencyKey: key });
      return r.ok ? NextResponse.json({ ok: true, reason: r.reason }) : fail(r.reason);
    }
    case "request-access": {
      const projectId = body.project_id == null ? null : String(body.project_id);
      if (projectId !== null && !isUuid(projectId)) return fail("invalid_project_id");
      if (text(body.action_code) === "") return fail("invalid_action_code");
      const purpose = text(body.purpose);
      if (purpose.length < 2) return fail("purpose_required");
      const until = text(body.until);
      const r = await createMyAccessRequest({
        token: g.token, projectId, actionCode: text(body.action_code), purpose,
        until: until === "" ? null : until, idempotencyKey: key,
      });
      return r.ok ? NextResponse.json({ ok: true, reason: r.reason }) : fail(r.reason);
    }
    default:
      return NextResponse.json({ ok: false, reason: "invalid_action" }, { status: 400 });
  }
}
