import { createPersonalExportRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../lib/session";
import { failureOf, personalFail, personalJson, personalTokenOf } from "../../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// PER-022 / PD-02 导出范围预览：类别、范围计数、源 Revision、排除项及原因、默认 7 天有效期。
export async function GET() {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  try {
    const repository = createPersonalExportRepository(getNodePgPool());
    const preview = await repository.preview(personalTokenOf(session));
    return personalJson(preview);
  } catch (error) {
    return failureOf(error);
  }
}
