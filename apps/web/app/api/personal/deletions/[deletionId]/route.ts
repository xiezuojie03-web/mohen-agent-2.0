import { createPersonalDeletionRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../lib/session";
import { UUID_RE, failureOf, personalFail, personalJson, personalTokenOf } from "../../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// PER-023 删除请求状态与回执（仅本人；异主/不存在一律 404）。
export async function GET(_req: Request, { params }: { params: Promise<{ deletionId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const { deletionId } = await params;
  if (!UUID_RE.test(deletionId)) return personalFail("RESOURCE_NOT_FOUND");
  try {
    const repository = createPersonalDeletionRepository(getNodePgPool());
    const result = await repository.getDeletion(personalTokenOf(session), deletionId);
    return personalJson({ ok: true, deletion: result.deletion, receipts: result.receipts });
  } catch (error) {
    return failureOf(error);
  }
}
