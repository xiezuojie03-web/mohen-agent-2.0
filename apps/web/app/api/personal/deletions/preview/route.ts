import { createPersonalDeletionRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../lib/session";
import { UUID_RE, failureOf, personalFail, personalJson, personalTokenOf } from "../../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// PER-023 / PD-08 删除范围预览（只读）：将处理的 Personal 自有对象/关系/偏好/Grant/导出临时副本、
// 保留审计、LegalHold/RetentionHold、来源对象不受影响说明、不支持范围与预览摘要。
export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const url = new URL(req.url);
  const scope = url.searchParams.get("scope") ?? "";
  if (scope === "ACCOUNT") return personalFail("ACTION_NOT_ALLOWED");
  if (scope !== "ITEM" && scope !== "PERSONAL_SPACE") return personalFail("TYPED_REF_INVALID");
  let targetType: string | null = null;
  let targetId: string | null = null;
  if (scope === "ITEM") {
    targetType = url.searchParams.get("target_type") ?? "";
    targetId = url.searchParams.get("target_id") ?? "";
    if (!["SAVE", "COLLECTION", "ACTION_NOTE", "TAG"].includes(targetType)) return personalFail("TYPED_REF_INVALID");
    if (!UUID_RE.test(targetId)) return personalFail("TYPED_REF_INVALID");
  }
  try {
    const repository = createPersonalDeletionRepository(getNodePgPool());
    const preview = await repository.preview(personalTokenOf(session), { scope, targetType, targetId });
    return personalJson(preview);
  } catch (error) {
    return failureOf(error);
  }
}
