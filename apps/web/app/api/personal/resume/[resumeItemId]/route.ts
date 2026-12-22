import { createPersonalExperienceRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../lib/session";
import { UUID_RE, personalTokenOf } from "../../../../../lib/personal-api";
import {
  experienceFail, experienceFailureOf, experienceJson, parseDeleteExpectedVersion,
  parseIdempotencyKey, parseResumePatch, readExperienceBody, rejectOwnerOverride,
} from "../../../../../lib/personal-experience-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// P-03 单个 Resume 索引（B3 V1.72 §11.7.11.3）：读取 / expected_version CAS 更新 / 软删除。
// 不修改源 Checkpoint 与源引用（出现 source_ref/checkpoint_ref 即 422 TYPED_REF_INVALID）。
export async function GET(_req: Request, { params }: { params: Promise<{ resumeItemId: string }> }) {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { resumeItemId } = await params;
  if (!UUID_RE.test(resumeItemId)) return experienceFail("RESOURCE_NOT_FOUND");
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.getResumeItem(token, resumeItemId);
    return experienceJson({ ok: true, item: result.item, row_version: result.rowVersion });
  } catch (error) {
    return experienceFailureOf(error);
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ resumeItemId: string }> }) {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { resumeItemId } = await params;
  if (!UUID_RE.test(resumeItemId)) return experienceFail("RESOURCE_NOT_FOUND");
  const input = await readExperienceBody(req);
  if (!input) return experienceFail("TYPED_REF_INVALID");
  if (rejectOwnerOverride(input)) return experienceFail("PRINCIPAL_MISMATCH");
  const idempotency = parseIdempotencyKey(req, input, false);
  if (!idempotency.ok) return experienceFail(idempotency.reason);
  const parsed = parseResumePatch(input);
  if (!parsed.ok) return experienceFail(parsed.reason);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.updateResumeItem(token, resumeItemId, {
      recoverySummary: parsed.value.recoverySummary,
      nextStep: parsed.value.nextStep,
      focusRef: parsed.value.focusRef,
      returnAnchor: parsed.value.returnAnchor,
      resumeStatus: parsed.value.resumeStatus,
      expectedVersion: parsed.value.expectedVersion,
      idempotencyKey: idempotency.value,
    });
    return experienceJson({
      ok: true,
      item: result.item,
      row_version: result.rowVersion,
      receipt_id: result.receiptId ?? null,
      replayed: result.replayed,
    });
  } catch (error) {
    return experienceFailureOf(error);
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ resumeItemId: string }> }) {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { resumeItemId } = await params;
  if (!UUID_RE.test(resumeItemId)) return experienceFail("RESOURCE_NOT_FOUND");
  const parsed = await parseDeleteExpectedVersion(req);
  if (!parsed.ok) return experienceFail(parsed.reason);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.deleteResumeItem(
      token, resumeItemId, parsed.value.expectedVersion, parsed.value.idempotencyKey,
    );
    return experienceJson({
      ok: true,
      item: result.item,
      row_version: result.rowVersion,
      receipt_id: result.receiptId ?? null,
      replayed: result.replayed,
    });
  } catch (error) {
    return experienceFailureOf(error);
  }
}
