import { createPersonalObjectsRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../lib/session";
import {
  UUID_RE, failureOf, hasOwnerOverride, parseExpectedVersion, personalFail, personalJson,
  personalTokenOf, readObject,
} from "../../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STATUSES = new Set(["ACTIVE", "ARCHIVED", "DELETED"]);

// G3 专题集更新/归档：CAS + 软删除（B3 V1.15 §11.7.4.4）。
export async function PATCH(req: Request, { params }: { params: Promise<{ collectionId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { collectionId } = await params;
  if (!UUID_RE.test(collectionId)) return personalFail("RESOURCE_NOT_FOUND");

  const input = await readObject(req);
  if (!input) return personalFail("TYPED_REF_INVALID");
  if (hasOwnerOverride(input)) return personalFail("PRINCIPAL_MISMATCH");
  const expectedVersion = parseExpectedVersion(input);
  if (expectedVersion === null) return personalFail("VERSION_CONFLICT");
  const status = typeof input.status === "string" ? input.status : null;
  if (status !== null && !STATUSES.has(status)) return personalFail("TYPED_REF_INVALID");

  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    const collection = await repository.updateCollection(token, collectionId, {
      title: typeof input.title === "string" ? input.title.trim() : null,
      description: typeof input.description === "string" ? input.description : null,
      status,
      expectedVersion,
    });
    return personalJson({ ok: true, collection, receipt: "COMMITTED" });
  } catch (error) {
    return failureOf(error);
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ collectionId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { collectionId } = await params;
  if (!UUID_RE.test(collectionId)) return personalFail("RESOURCE_NOT_FOUND");

  const input = (await readObject(req)) ?? {};
  const expectedVersion = parseExpectedVersion(input);
  if (expectedVersion === null) return personalFail("VERSION_CONFLICT");

  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    const collection = await repository.deleteCollection(token, collectionId, expectedVersion);
    return personalJson({ ok: true, collection, receipt: "COMMITTED" });
  } catch (error) {
    return failureOf(error);
  }
}
