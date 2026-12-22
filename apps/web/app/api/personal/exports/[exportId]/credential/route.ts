import { createPersonalExportRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../../lib/session";
import { UUID_RE, failureOf, personalFail, personalJson, personalTokenOf } from "../../../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// PER-022 重新签发私有下载凭据：旧凭据立即失效；撤销/过期/已清理的导出拒绝签发并写拒绝回执。
export async function POST(_req: Request, { params }: { params: Promise<{ exportId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const { exportId } = await params;
  if (!UUID_RE.test(exportId)) return personalFail("RESOURCE_NOT_FOUND");
  try {
    const repository = createPersonalExportRepository(getNodePgPool());
    const result = await repository.issueDownloadCredential(personalTokenOf(session), exportId);
    if (result.denied) return personalFail(result.denied as string);
    return personalJson({
      ok: true,
      token: result.token,
      expiresAt: result.expiresAt,
      downloadPath: result.downloadPath,
      export: result.export,
    });
  } catch (error) {
    return failureOf(error);
  }
}
