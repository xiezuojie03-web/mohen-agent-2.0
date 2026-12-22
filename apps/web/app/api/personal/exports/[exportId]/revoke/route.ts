import { createPersonalExportRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../../lib/session";
import {
  UUID_RE, failureOf, hasOwnerOverride, personalFail, personalJson, personalTokenOf, readObject,
} from "../../../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// PER-022 提前撤销导出：立即清空服务端临时 ZIP 副本并写 REVOKED 回执；终态不可恢复。
export async function POST(req: Request, { params }: { params: Promise<{ exportId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const { exportId } = await params;
  if (!UUID_RE.test(exportId)) return personalFail("RESOURCE_NOT_FOUND");

  const input = await readObject(req);
  if (!input) return personalFail("TYPED_REF_INVALID");
  if (hasOwnerOverride(input)) return personalFail("PRINCIPAL_MISMATCH");
  const reason = typeof input.reason === "string" ? input.reason.trim() : "";
  if (!reason) return personalFail("TYPED_REF_INVALID");
  let expectedVersion: number | null = null;
  if (input.expected_version !== undefined && input.expected_version !== null) {
    const value = Number(input.expected_version);
    if (!Number.isInteger(value) || value < 1) return personalFail("VERSION_CONFLICT");
    expectedVersion = value;
  }

  try {
    const repository = createPersonalExportRepository(getNodePgPool());
    const result = await repository.revokeExport(personalTokenOf(session), exportId, { reason, expectedVersion });
    return personalJson({
      ok: true,
      export: result.export,
      receipt: result.receipt,
      receipts: result.receipts,
      replayed: result.replayed,
      receiptStatus: result.replayed ? "REPLAYED" : "COMMITTED",
    });
  } catch (error) {
    return failureOf(error);
  }
}
