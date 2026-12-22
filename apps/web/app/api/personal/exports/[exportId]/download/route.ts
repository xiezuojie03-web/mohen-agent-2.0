import { createPersonalExportRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../../lib/session";
import { UUID_RE, failureOf, personalFail, personalTokenOf } from "../../../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// PER-022 私有下载入口：同一 Principal 的已认证会话 + 下载凭据双重校验；
// 异主/不存在 → 404；过期/撤销/凭据错误/已清理 → 拒绝并写拒绝回执；成功写 DOWNLOADED 回执。
export async function GET(req: Request, { params }: { params: Promise<{ exportId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const { exportId } = await params;
  if (!UUID_RE.test(exportId)) return personalFail("RESOURCE_NOT_FOUND");
  const token = new URL(req.url).searchParams.get("token") ?? "";
  try {
    const repository = createPersonalExportRepository(getNodePgPool());
    const result = await repository.downloadExport(personalTokenOf(session), exportId, token);
    if (result.denied) return personalFail(result.denied as string);
    const bytes = result.bytes as Buffer;
    return new Response(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${String(result.filename)}"`,
        "Content-Length": String(bytes.length),
        "Cache-Control": "private, no-store, max-age=0",
        Pragma: "no-cache",
        "X-Mohen-Export-Id": String(result.exportId),
        "X-Mohen-Package-Sha256": String(result.sha256),
      },
    });
  } catch (error) {
    return failureOf(error);
  }
}
