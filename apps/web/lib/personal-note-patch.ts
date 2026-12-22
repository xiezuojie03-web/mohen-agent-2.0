// apps/web/lib/personal-note-patch.ts
// 个人札记更新字段解析（G3 PersonalActionNote，B3 §11.7.4.5）。
// 语义：字段缺省 = 不修改；note_title 显式 null/空串 = 清空标题；
// note_body 受表约束（not null 且 btrim 非空），显式清空必须拒绝而不是静默保留旧值。
export interface NotePatchFields {
  noteTitle?: string | null;
  noteBody?: string;
  noteStatus?: string;
}

export function parseNotePatch(
  input: Record<string, unknown>,
  allowedStatuses: Set<string>,
): { ok: true; fields: NotePatchFields } | { ok: false; reason: string } {
  const has = (key: string) => Object.prototype.hasOwnProperty.call(input, key);
  const fields: NotePatchFields = {};

  if (has("note_title")) {
    const raw = input.note_title;
    if (raw === null) fields.noteTitle = null;
    else if (typeof raw === "string") fields.noteTitle = raw.trim() || null;
    else return { ok: false, reason: "TYPED_REF_INVALID" };
  }

  if (has("note_body")) {
    const raw = input.note_body;
    if (typeof raw !== "string" || !raw.trim()) return { ok: false, reason: "TYPED_REF_INVALID" };
    fields.noteBody = raw.trim();
  }

  if (has("note_status")) {
    const raw = input.note_status;
    if (raw !== null && raw !== undefined) {
      if (typeof raw !== "string" || !allowedStatuses.has(raw)) {
        return { ok: false, reason: "TYPED_REF_INVALID" };
      }
      fields.noteStatus = raw;
    }
  }

  return { ok: true, fields };
}
