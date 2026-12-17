import { createPersonalObjectsRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../lib/session";
import {
  UUID_RE, failureOf, hasOwnerOverride, idempotencyKeyOf, personalFail, personalJson,
  personalTokenOf, readObject,
} from "../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// G3 标签关联（B3 V1.15 §11.7.4.6）：Tag 与目标对象必须同属一个 Principal；target_type 白名单。
const TARGET_TYPES = new Set(["SAVE", "COLLECTION", "ACTION_NOTE"]);

export async function PUT(req: Request) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);

  const input = await readObject(req);
  if (!input) return personalFail("TYPED_REF_INVALID");
  if (hasOwnerOverride(input)) return personalFail("PRINCIPAL_MISMATCH");

  const tagId = typeof input.tag_id === "string" ? input.tag_id : "";
  const targetType = typeof input.target_type === "string" ? input.target_type : "";
  const targetId = typeof input.target_id === "string" ? input.target_id : "";
  if (!UUID_RE.test(tagId) || !UUID_RE.test(targetId) || !TARGET_TYPES.has(targetType)) {
    return personalFail("TYPED_REF_INVALID");
  }
  const idempotencyKey = idempotencyKeyOf(req, input);
  if (idempotencyKey && !UUID_RE.test(idempotencyKey)) return personalFail("TYPED_REF_INVALID");

  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    const result = await repository.assignTag(token, { tagId, targetType, targetId, idempotencyKey });
    return personalJson({ ok: true, assignment: result.assignment, replayed: result.replayed, receipt: "COMMITTED" }, 201);
  } catch (error) {
    return failureOf(error);
  }
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);

  const input = await readObject(req);
  if (!input) return personalFail("TYPED_REF_INVALID");

  const tagId = typeof input.tag_id === "string" ? input.tag_id : "";
  const targetType = typeof input.target_type === "string" ? input.target_type : "";
  const targetId = typeof input.target_id === "string" ? input.target_id : "";
  if (!UUID_RE.test(tagId) || !UUID_RE.test(targetId) || !TARGET_TYPES.has(targetType)) {
    return personalFail("TYPED_REF_INVALID");
  }

  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    const result = await repository.unassignTag(token, { tagId, targetType, targetId });
    return personalJson({ ok: true, removed: result.removed, receipt: "COMMITTED" });
  } catch (error) {
    return failureOf(error);
  }
}
