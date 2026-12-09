import { createPersonalObjectsRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../lib/session";
import {
  UUID_RE, failureOf, hasOwnerOverride, idempotencyKeyOf, parseTypedRef, personalFail,
  personalJson, personalTokenOf, readObject,
} from "../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// G3 PersonalActionNote（B3 V1.15 §11.7.4.5）：正文属用户创作内容，默认私有，Agent 不得静默保存。
const NOTE_STATUS = new Set(["DRAFT", "SAVED", "HIDDEN"]);

export async function GET() {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    return personalJson({ ok: true, notes: await repository.listNotes(token) });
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

  const targetRef = parseTypedRef(input.target_ref);
  if (!targetRef) return personalFail("TYPED_REF_INVALID");
  const noteBody = typeof input.note_body === "string" ? input.note_body.trim() : "";
  if (!noteBody) return personalFail("TYPED_REF_INVALID");
  const noteStatus = typeof input.note_status === "string" ? input.note_status : null;
  if (noteStatus !== null && !NOTE_STATUS.has(noteStatus)) return personalFail("TYPED_REF_INVALID");
  const idempotencyKey = idempotencyKeyOf(req, input);
  if (idempotencyKey && !UUID_RE.test(idempotencyKey)) return personalFail("TYPED_REF_INVALID");

  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    const result = await repository.createNote(token, {
      targetRef,
      noteTitle: typeof input.note_title === "string" ? input.note_title : null,
      noteBody,
      noteStatus,
      idempotencyKey,
    });
    return personalJson({ ok: true, note: result.note, replayed: result.replayed, receipt: "COMMITTED" }, 201);
  } catch (error) {
    return failureOf(error);
  }
}
