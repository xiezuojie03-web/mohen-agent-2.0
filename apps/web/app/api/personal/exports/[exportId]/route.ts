import { createPersonalExportRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../lib/session";
import { UUID_RE, failureOf, personalFail, personalJson, personalTokenOf } from "../../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// PER-022 导出任务状态与回执（仅本人；异主/不存在一律 404）。
export async function GET(_req: Request, { params }: { params: Promise<{ exportId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const { exportId } = await params;
  if (!UUID_RE.test(exportId)) return personalFail("RESOURCE_NOT_FOUND");
  try {
    const repository = createPersonalExportRepository(getNodePgPool());
    const result = await repository.getExport(personalTokenOf(session), exportId);
    return personalJson({
      ok: true,
      export: result.export,
      receipts: result.receipts,
      cleanedExpired: result.cleaned,
    });
  } catch (error) {
    return failureOf(error);
  }
}
