import { createStudioPersonalRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../lib/session";
import { failureOf, personalFail, personalJson, personalTokenOf } from "../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// G6 个人副本列表（B3 §11.7.14）：只返回本人副本；每条经 typed_ref_state 重验来源状态。
export async function GET() {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  try {
    const repository = createStudioPersonalRepository(getNodePgPool());
    return personalJson({ ok: true, copies: await repository.listCopies(token) });
  } catch (error) {
    return failureOf(error);
  }
}
