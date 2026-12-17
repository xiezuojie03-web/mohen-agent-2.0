import { createPersonalObjectsRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../../lib/session";
import {
  UUID_RE, failureOf, hasOwnerOverride, idempotencyKeyOf, parseTypedRef, personalFail,
  personalJson, personalTokenOf, readObject,
} from "../../../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// G3 专题集条目（B3 V1.15 §11.7.4.4）：跨类型专题集未签认前只允许单一 source_type（§11.7.9.2 第3项）。
export async function GET(_req: Request, { params }: { params: Promise<{ collectionId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { collectionId } = await params;
  if (!UUID_RE.test(collectionId)) return personalFail("RESOURCE_NOT_FOUND");
  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    return personalJson({ ok: true, items: await repository.listCollectionItems(token, collectionId) });
  } catch (error) {
    return failureOf(error);
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ collectionId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { collectionId } = await params;
  if (!UUID_RE.test(collectionId)) return personalFail("RESOURCE_NOT_FOUND");

  const input = await readObject(req);
  if (!input) return personalFail("TYPED_REF_INVALID");
  if (hasOwnerOverride(input)) return personalFail("PRINCIPAL_MISMATCH");
  const sourceRef = parseTypedRef(input.source_ref);
  if (!sourceRef) return personalFail("TYPED_REF_INVALID");
  const positionKey = typeof input.position_key === "string" ? input.position_key.trim() : "";
  if (!positionKey) return personalFail("TYPED_REF_INVALID");
  const idempotencyKey = idempotencyKeyOf(req, input);
  if (idempotencyKey && !UUID_RE.test(idempotencyKey)) return personalFail("TYPED_REF_INVALID");

  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    const result = await repository.addCollectionItem(token, collectionId, {
      sourceRef, positionKey, idempotencyKey,
    });
    return personalJson({ ok: true, item: result.item, replayed: result.replayed, receipt: "COMMITTED" }, 201);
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

  const input = await readObject(req);
  const itemId = input && typeof input.collection_item_id === "string" ? input.collection_item_id : "";
  if (!UUID_RE.test(itemId)) return personalFail("TYPED_REF_INVALID");

  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    const result = await repository.removeCollectionItem(token, collectionId, itemId);
    return personalJson({ ok: true, removed: result.removed, receipt: "COMMITTED" });
  } catch (error) {
    return failureOf(error);
  }
}
