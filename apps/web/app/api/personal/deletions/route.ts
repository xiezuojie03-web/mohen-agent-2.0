import { createPersonalDeletionRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../lib/session";
import {
  UUID_RE, failureOf, hasOwnerOverride, idempotencyKeyOf, personalFail, personalJson, personalTokenOf, readObject,
} from "../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// PER-023 / PD-08 个人数据删除：GET 列出本人删除请求；POST 在范围预览+二次确认后执行。
// 范围：ITEM（SAVE/COLLECTION/ACTION_NOTE/TAG）或 PERSONAL_SPACE；账户停用/注销属于身份服务，不在范围。
export async function GET() {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  try {
    const repository = createPersonalDeletionRepository(getNodePgPool());
    const result = await repository.listDeletions(personalTokenOf(session));
    return personalJson({ ok: true, deletions: result.deletions });
  } catch (error) {
    return failureOf(error);
  }
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const input = await readObject(req);
  if (!input) return personalFail("TYPED_REF_INVALID");
  if (hasOwnerOverride(input)) return personalFail("PRINCIPAL_MISMATCH");

  const scope = typeof input.scope === "string" ? input.scope : "";
  if (scope === "ACCOUNT") return personalFail("ACTION_NOT_ALLOWED");
  if (scope !== "ITEM" && scope !== "PERSONAL_SPACE") return personalFail("TYPED_REF_INVALID");

  let targetType: string | null = null;
  let targetId: string | null = null;
  if (scope === "ITEM") {
    targetType = typeof input.target_type === "string" ? input.target_type : null;
    targetId = typeof input.target_id === "string" ? input.target_id : null;
    if (!targetType || !["SAVE", "COLLECTION", "ACTION_NOTE", "TAG"].includes(targetType)) {
      return personalFail("TYPED_REF_INVALID");
    }
    if (!targetId || !UUID_RE.test(targetId)) return personalFail("TYPED_REF_INVALID");
  } else if ((input.target_type !== undefined && input.target_type !== null)
    || (input.target_id !== undefined && input.target_id !== null)) {
    return personalFail("TYPED_REF_INVALID");
  }

  if (input.confirm !== true) return personalFail("CONFIRMATION_REQUIRED");
  const confirmationText = typeof input.confirmation_text === "string" ? input.confirmation_text.trim() : "";
  if (!confirmationText) return personalFail("CONFIRMATION_REQUIRED");
  if (typeof input.preview_digest !== "string" || !input.preview_digest) return personalFail("PREVIEW_MISMATCH");

  const idempotencyKey = idempotencyKeyOf(req, input);
  if (idempotencyKey && !UUID_RE.test(idempotencyKey)) return personalFail("TYPED_REF_INVALID");

  try {
    const repository = createPersonalDeletionRepository(getNodePgPool());
    const result = await repository.createDeletion(personalTokenOf(session), {
      scope,
      targetType,
      targetId,
      previewDigest: input.preview_digest,
      confirmed: true,
      confirmationText,
      idempotencyKey,
    });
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
