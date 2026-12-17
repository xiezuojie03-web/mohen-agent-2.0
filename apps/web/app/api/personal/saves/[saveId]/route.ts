import { createPersonalObjectsRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../lib/session";
import {
  UUID_RE, failureOf, hasOwnerOverride, parseExpectedVersion, personalFail, personalJson,
  personalTokenOf, readObject,
} from "../../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STATUSES = new Set(["ACTIVE", "PAUSED", "REMOVED", "SOURCE_INVALID"]);

// G3 PersonalSave 更新/移除：CAS 版本冲突不覆盖较新状态；移除为软删除（B3 §11.7.4.2/§11.7.4.3）。
export async function PATCH(req: Request, { params }: { params: Promise<{ saveId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { saveId } = await params;
  if (!UUID_RE.test(saveId)) return personalFail("RESOURCE_NOT_FOUND");

  const input = await readObject(req);
  if (!input) return personalFail("TYPED_REF_INVALID");
  if (hasOwnerOverride(input)) return personalFail("PRINCIPAL_MISMATCH");
  const expectedVersion = parseExpectedVersion(input);
  if (expectedVersion === null) return personalFail("VERSION_CONFLICT");
  const status = typeof input.status === "string" ? input.status : null;
  if (status !== null && !STATUSES.has(status)) return personalFail("TYPED_REF_INVALID");

  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    const save = await repository.updateSave(token, saveId, {
      status,
      labelSnapshot: typeof input.label_snapshot === "string" ? input.label_snapshot : null,
      expectedVersion,
    });
    return personalJson({ ok: true, save, receipt: "COMMITTED" });
  } catch (error) {
    return failureOf(error);
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ saveId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { saveId } = await params;
  if (!UUID_RE.test(saveId)) return personalFail("RESOURCE_NOT_FOUND");

  const input = (await readObject(req)) ?? {};
  const expectedVersion = parseExpectedVersion(input);
  if (expectedVersion === null) return personalFail("VERSION_CONFLICT");

  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    const save = await repository.removeSave(token, saveId, expectedVersion);
    return personalJson({ ok: true, save, receipt: "COMMITTED" });
  } catch (error) {
    return failureOf(error);
  }
}
