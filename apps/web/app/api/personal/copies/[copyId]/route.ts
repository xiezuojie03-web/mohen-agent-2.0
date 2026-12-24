import { createStudioPersonalRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../lib/session";
import {
  UUID_RE, failureOf, hasOwnerOverride, parseExpectedVersion, personalFail, personalJson,
  personalTokenOf, readObject,
} from "../../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 删除个人副本：仅软删除本人副本，不删除、不修改 Studio 源对象（B3 §11.7.14 删除边界）。
export async function DELETE(req: Request, { params }: { params: Promise<{ copyId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { copyId } = await params;
  if (!UUID_RE.test(copyId)) return personalFail("RESOURCE_NOT_FOUND");

  const input = (await readObject(req)) ?? {};
  if (hasOwnerOverride(input)) return personalFail("PRINCIPAL_MISMATCH");
  const expectedVersion = parseExpectedVersion(input);
  if (expectedVersion === null) return personalFail("VERSION_CONFLICT");

  try {
    const repository = createStudioPersonalRepository(getNodePgPool());
    const copy = await repository.removeCopy(token, copyId, expectedVersion);
    return personalJson({ ok: true, copy, receipt: "COMMITTED" });
  } catch (error) {
    return failureOf(error);
  }
}
