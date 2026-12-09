import { createPersonalObjectsRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../lib/session";
import {
  UUID_RE, failureOf, hasOwnerOverride, parseExpectedVersion, personalFail, personalJson,
  personalTokenOf, readObject,
} from "../../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NOTE_STATUS = new Set(["DRAFT", "SAVED", "HIDDEN"]);

// G3 札记更新/删除：CAS，删除为软删除（B3 V1.15 §11.7.4.5）。
export async function PATCH(req: Request, { params }: { params: Promise<{ noteId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { noteId } = await params;
  if (!UUID_RE.test(noteId)) return personalFail("RESOURCE_NOT_FOUND");

  const input = await readObject(req);
  if (!input) return personalFail("TYPED_REF_INVALID");
  if (hasOwnerOverride(input)) return personalFail("PRINCIPAL_MISMATCH");
  const expectedVersion = parseExpectedVersion(input);
  if (expectedVersion === null) return personalFail("VERSION_CONFLICT");
  const noteStatus = typeof input.note_status === "string" ? input.note_status : null;
  if (noteStatus !== null && !NOTE_STATUS.has(noteStatus)) return personalFail("TYPED_REF_INVALID");
  const noteBody = typeof input.note_body === "string" ? input.note_body.trim() : null;
  if (noteBody !== null && !noteBody) return personalFail("TYPED_REF_INVALID");

  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    const note = await repository.updateNote(token, noteId, {
      noteTitle: typeof input.note_title === "string" ? input.note_title : null,
      noteBody,
      noteStatus,
      expectedVersion,
    });
    return personalJson({ ok: true, note, receipt: "COMMITTED" });
  } catch (error) {
    return failureOf(error);
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ noteId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { noteId } = await params;
  if (!UUID_RE.test(noteId)) return personalFail("RESOURCE_NOT_FOUND");

  const input = (await readObject(req)) ?? {};
  const expectedVersion = parseExpectedVersion(input);
  if (expectedVersion === null) return personalFail("VERSION_CONFLICT");

  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    const note = await repository.deleteNote(token, noteId, expectedVersion);
    return personalJson({ ok: true, note, receipt: "COMMITTED" });
  } catch (error) {
    return failureOf(error);
  }
}
