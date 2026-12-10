import { getSession } from "../../../../lib/session";
import { personalTokenOf, personalJson, personalFail, readObject } from "../../../../lib/personal-api";
import { acceptMyInvite, getMyAccess, requestMyAccess } from "../../../../lib/personal-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 用户侧「项目与平台权限」：只做「我的申请/我的权限」读取与两条写动作（提交申请、接受邀请）。
// 与管理台不是同一入口：管理台要运营/审核身份，这里只要本人登录。
// 成功码只有函数的 'ok'；其余一律如实回原因，不做推断式成功。

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ACTIONS = new Set([
  "project.view", "project.research", "project.author", "project.curate",
  "platform.operator", "platform.reviewer",
]);

function statusFor(reason: string): number {
  if (reason === "ok") return 200;
  if (reason === "login_required") return 401;
  if (reason === "not_found" || reason.endsWith("_not_found")) return 404;
  if (reason.includes("conflict")) return 409;
  if (reason.endsWith("_required") || reason.startsWith("invalid_")) return 400;
  if (reason === "unavailable") return 503;
  return 400;
}

export async function GET() {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  try {
    return personalJson({ ok: true, ...(await getMyAccess(personalTokenOf(session))) });
  } catch {
    return personalFail("PERSONAL_SERVICE_UNAVAILABLE");
  }
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);

  const input = await readObject(req);
  if (!input) return personalJson({ ok: false, reason: "invalid_body" }, 400);
  const action = typeof input.action === "string" ? input.action : "";
  const key = typeof input.idempotency_key === "string" && UUID_RE.test(input.idempotency_key)
    ? input.idempotency_key
    : crypto.randomUUID();

  try {
    if (action === "request-access") {
      const code = typeof input.action_code === "string" ? input.action_code : "";
      if (!ACTIONS.has(code)) return personalJson({ ok: false, reason: "invalid_action" }, 400);
      const purpose = typeof input.purpose === "string" ? input.purpose.trim() : "";
      if (purpose.length < 2) return personalJson({ ok: false, reason: "purpose_required" }, 400);

      const projectId = typeof input.project_id === "string" && UUID_RE.test(input.project_id) ? input.project_id : null;
      const until = typeof input.requested_until === "string" && input.requested_until.trim() !== ""
        ? input.requested_until
        : null;

      const result = await requestMyAccess({
        token, projectId, actionCode: code, purposeCode: purpose, until, idempotencyKey: key,
      });
      return personalJson({ ok: result.ok, reason: result.reason }, statusFor(result.reason));
    }

    if (action === "accept-invite") {
      const plain = typeof input.invite_token === "string" ? input.invite_token.trim() : "";
      if (plain.length < 16) return personalJson({ ok: false, reason: "invalid_invite_token" }, 400);
      const result = await acceptMyInvite({ token, plainToken: plain, idempotencyKey: key });
      return personalJson({ ok: result.ok, reason: result.reason }, statusFor(result.reason));
    }

    return personalJson({ ok: false, reason: "invalid_action" }, 400);
  } catch {
    return personalFail("PERSONAL_SERVICE_UNAVAILABLE");
  }
}
