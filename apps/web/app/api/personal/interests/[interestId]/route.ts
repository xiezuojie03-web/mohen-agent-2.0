import { createPersonalExperienceRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../lib/session";
import { UUID_RE, personalTokenOf } from "../../../../../lib/personal-api";
import {
  experienceFail, experienceFailureOf, experienceJson, parseDeleteExpectedVersion,
  parseIdempotencyKey, parseInterestPatch, readExperienceBody, rejectOwnerOverride,
} from "../../../../../lib/personal-experience-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// P-03 单个兴趣主题（B3 V1.72 §11.7.11.3）：读取 / expected_version CAS 更新 / 软删除或隐藏。
export async function GET(_req: Request, { params }: { params: Promise<{ interestId: string }> }) {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { interestId } = await params;
  if (!UUID_RE.test(interestId)) return experienceFail("RESOURCE_NOT_FOUND");
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.getInterest(token, interestId);
    return experienceJson({ ok: true, item: result.item, row_version: result.rowVersion });
  } catch (error) {
    return experienceFailureOf(error);
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ interestId: string }> }) {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { interestId } = await params;
  if (!UUID_RE.test(interestId)) return experienceFail("RESOURCE_NOT_FOUND");
  const input = await readExperienceBody(req);
  if (!input) return experienceFail("TYPED_REF_INVALID");
  if (rejectOwnerOverride(input)) return experienceFail("PRINCIPAL_MISMATCH");
  const idempotency = parseIdempotencyKey(req, input, false);
  if (!idempotency.ok) return experienceFail(idempotency.reason);
  const parsed = parseInterestPatch(input);
  if (!parsed.ok) return experienceFail(parsed.reason);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.updateInterest(token, interestId, {
      title: parsed.value.title,
      description: parsed.value.description,
      topicStatus: parsed.value.topicStatus,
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

export async function DELETE(req: Request, { params }: { params: Promise<{ interestId: string }> }) {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { interestId } = await params;
  if (!UUID_RE.test(interestId)) return experienceFail("RESOURCE_NOT_FOUND");
  const parsed = await parseDeleteExpectedVersion(req);
  if (!parsed.ok) return experienceFail(parsed.reason);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.removeInterest(
      token, interestId, parsed.value.expectedVersion, parsed.value.idempotencyKey,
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
