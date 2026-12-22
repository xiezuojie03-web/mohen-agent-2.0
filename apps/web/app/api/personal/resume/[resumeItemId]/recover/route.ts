import { createPersonalExperienceRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../../lib/session";
import { UUID_RE, personalTokenOf } from "../../../../../../lib/personal-api";
import { createPersonalResumeSourceRegistry } from "../../../../../../lib/personal-resume-source-registry";
import { createWatchResumeVerifier } from "../../../../../../lib/watch-resume-source";
import {
  experienceFail, experienceFailureOf, experienceJson, parseIdempotencyKey, readExperienceBody,
  rejectOwnerOverride,
} from "../../../../../../lib/personal-experience-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// P-03 恢复申请（B3 V1.72 §11.7.11.3/§11.7.11.4）：
// 源适配器在目标端逐次重查 Owner/Principal/Revision/Checkpoint/资格/撤权；
// 返回 {ok:true, status:READY|BLOCKED, reason_code?, recovery_context?, return_anchor?}；
// 缺适配器/来源未就绪/来源失效一律 BLOCKED（不伪造成功，不返回伪造上下文）。
export async function POST(req: Request, { params }: { params: Promise<{ resumeItemId: string }> }) {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { resumeItemId } = await params;
  if (!UUID_RE.test(resumeItemId)) return experienceFail("RESOURCE_NOT_FOUND");
  let body: Record<string, unknown> = {};
  try {
    const raw = await req.text();
    if (raw.trim()) {
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return experienceFail("TYPED_REF_INVALID");
      }
      body = parsed as Record<string, unknown>;
    }
  } catch {
    return experienceFail("TYPED_REF_INVALID");
  }
  if (rejectOwnerOverride(body)) return experienceFail("PRINCIPAL_MISMATCH");
  for (const key of Object.keys(body)) {
    if (key !== "idempotency_key") return experienceFail("TYPED_REF_INVALID");
  }
  const idempotency = parseIdempotencyKey(req, body, false);
  if (!idempotency.ok) return experienceFail(idempotency.reason);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const registry = createPersonalResumeSourceRegistry({
      verifySource: createWatchResumeVerifier({ token }),
    });
    const result = await repository.recoverResumeItem(token, resumeItemId, registry, idempotency.value);
    const response: Record<string, unknown> = { ok: true, status: result.status };
    if (result.reason_code !== undefined) response.reason_code = result.reason_code;
    if (result.recovery_context !== undefined) response.recovery_context = result.recovery_context;
    if (result.return_anchor !== undefined) response.return_anchor = result.return_anchor;
    if (result.replayed === true || result.receipt_id) {
      if (result.row_version !== undefined) response.row_version = result.row_version;
      response.replayed = result.replayed === true;
      if (result.receipt_id) response.receipt_id = result.receipt_id;
    }
    return experienceJson(response);
  } catch (error) {
    return experienceFailureOf(error);
  }
}
