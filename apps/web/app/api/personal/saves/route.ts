import { createPersonalObjectsRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../lib/session";
import {
  UUID_RE, failureOf, hasOwnerOverride, idempotencyKeyOf, parseTypedRef, personalFail,
  personalJson, personalTokenOf, readObject,
} from "../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// G3 PersonalSave（B3 V1.15 §11.7.7.2）：只保存 typed ref、精确 Revision 与必要摘要。
const RELATIONS = new Set(["BOOKMARK", "READ_LATER", "FOLLOW"]);

export async function GET() {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    return personalJson({ ok: true, saves: await repository.listSaves(token) });
  } catch (error) {
    return failureOf(error);
  }
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);

  const input = await readObject(req);
  if (!input) return personalFail("TYPED_REF_INVALID");
  if (hasOwnerOverride(input)) return personalFail("PRINCIPAL_MISMATCH");

  const sourceRef = parseTypedRef(input.source_ref);
  if (!sourceRef) return personalFail("TYPED_REF_INVALID");
  const relationType = typeof input.relation_type === "string" ? input.relation_type : "";
  if (!RELATIONS.has(relationType)) return personalFail("TYPED_REF_INVALID");
  const labelSnapshot = typeof input.label_snapshot === "string" ? input.label_snapshot : null;
  const idempotencyKey = idempotencyKeyOf(req, input);
  if (idempotencyKey && !UUID_RE.test(idempotencyKey)) return personalFail("TYPED_REF_INVALID");

  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    const result = await repository.createSave(token, {
      sourceRef, relationType, labelSnapshot, idempotencyKey,
    });
    return personalJson({ ok: true, save: result.save, replayed: result.replayed, receipt: "COMMITTED" }, 201);
  } catch (error) {
    return failureOf(error);
  }
}
