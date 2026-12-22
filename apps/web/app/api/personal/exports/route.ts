import { createPersonalExportRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../lib/session";
import {
  UUID_RE, failureOf, hasOwnerOverride, idempotencyKeyOf, personalFail, personalJson, personalTokenOf, readObject,
} from "../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// PER-022 / PD-02 个人数据导出：GET 列出本人导出（并清理到期临时副本），POST 生成 ZIP+Manifest。
// 请求主体只来自可信 Session → Account → Principal；客户端不得指定 principal_id/owner_user_id。
export async function GET() {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  try {
    const repository = createPersonalExportRepository(getNodePgPool());
    const result = await repository.listExports(personalTokenOf(session));
    return personalJson({ ok: true, exports: result.exports, cleanedExpired: result.cleaned });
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

  if (!Array.isArray(input.categories) || input.categories.some((item) => typeof item !== "string")) {
    return personalFail("TYPED_REF_INVALID");
  }
  const idempotencyKey = idempotencyKeyOf(req, input);
  if (idempotencyKey && !UUID_RE.test(idempotencyKey)) return personalFail("TYPED_REF_INVALID");

  try {
    const repository = createPersonalExportRepository(getNodePgPool());
    const result = await repository.createExport(personalTokenOf(session), {
      categories: input.categories as string[],
      idempotencyKey,
    });
    return personalJson({
      ok: true,
      export: result.export,
      receipt: result.receipt,
      receipts: result.receipts,
      replayed: result.replayed,
      // 下载凭据只在首次生成时返回一次；重放/列表不返回，需要时调用 credential 重新签发。
      downloadToken: result.downloadToken,
      downloadPath: result.downloadPath,
      validityDays: 7,
    });
  } catch (error) {
    const exportId = error && typeof error === "object" && "exportId" in error
      ? (error as { exportId?: string }).exportId
      : null;
    if (exportId) {
      const reason = error instanceof Error ? error.message : "EXPORT_GENERATION_FAILED";
      const status = reason === "EXPORT_TOO_LARGE" ? 413 : 500;
      return personalJson({
        ok: false, reason, reason_code: reason, export_id: exportId,
        message: "导出生成失败，已写入失败回执；未生成可下载包。",
      }, status);
    }
    return failureOf(error);
  }
}
