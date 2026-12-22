import { createPersonalDeletionRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../../lib/session";
import {
  UUID_RE, failureOf, hasOwnerOverride, idempotencyKeyOf, personalFail, personalJson, personalTokenOf,
} from "../../../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// PER-023 重试：仅对非 COMPLETED 的删除请求生效（BLOCKED/PARTIAL/FAILED）；
// 重新评估当前持有与范围后继续清理剩余项，并追加 RETRY 回执；已完成请求幂等返回。
export async function POST(req: Request, { params }: { params: Promise<{ deletionId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const { deletionId } = await params;
  if (!UUID_RE.test(deletionId)) return personalFail("RESOURCE_NOT_FOUND");

  let input: Record<string, unknown> = {};
  const raw = await req.text().catch(() => "");
  if (raw.trim().length > 0) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return personalFail("TYPED_REF_INVALID");
      input = parsed as Record<string, unknown>;
    } catch {
      return personalFail("TYPED_REF_INVALID");
    }
  }
  if (hasOwnerOverride(input)) return personalFail("PRINCIPAL_MISMATCH");
  const idempotencyKey = idempotencyKeyOf(req, input);
  if (idempotencyKey && !UUID_RE.test(idempotencyKey)) return personalFail("TYPED_REF_INVALID");

  try {
    const repository = createPersonalDeletionRepository(getNodePgPool());
    const result = await repository.retryDeletion(personalTokenOf(session), deletionId, { idempotencyKey });
    if (result.failed) {
      return personalJson({
        ok: false,
        reason: "DELETION_FAILED",
        reason_code: "DELETION_FAILED",
        deletion: result.deletion,
        receipt: result.receipt,
        receipts: result.receipts,
        replayed: result.replayed,
      }, 503);
    }
    return personalJson({
      ok: true,
      deletion: result.deletion,
      receipt: result.receipt,
      receipts: result.receipts,
      replayed: result.replayed,
    });
  } catch (error) {
    return failureOf(error);
  }
}
