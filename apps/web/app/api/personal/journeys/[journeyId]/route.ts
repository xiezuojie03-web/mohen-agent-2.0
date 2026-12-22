import { createPersonalExperienceRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../lib/session";
import { UUID_RE, personalTokenOf } from "../../../../../lib/personal-api";
import {
  experienceFail, experienceFailureOf, experienceJson, parseDeleteExpectedVersion,
  parseIdempotencyKey, parseJourneyPatch, readExperienceBody, rejectOwnerOverride,
} from "../../../../../lib/personal-experience-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// P-03 单个旅程（B3 V1.72 §11.7.11.3）：读取 / expected_version CAS 更新标题·目标·描述 / 归档与软删除。
// 阶段、分支、节点等状态转移只经 /commands 原子命令；PATCH 不接受 journey_status/journey_state。
export async function GET(_req: Request, { params }: { params: Promise<{ journeyId: string }> }) {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { journeyId } = await params;
  if (!UUID_RE.test(journeyId)) return experienceFail("RESOURCE_NOT_FOUND");
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.getJourney(token, journeyId);
    return experienceJson({ ok: true, item: result.item, row_version: result.rowVersion });
  } catch (error) {
    return experienceFailureOf(error);
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ journeyId: string }> }) {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { journeyId } = await params;
  if (!UUID_RE.test(journeyId)) return experienceFail("RESOURCE_NOT_FOUND");
  const input = await readExperienceBody(req);
  if (!input) return experienceFail("TYPED_REF_INVALID");
  if (rejectOwnerOverride(input)) return experienceFail("PRINCIPAL_MISMATCH");
  const idempotency = parseIdempotencyKey(req, input, false);
  if (!idempotency.ok) return experienceFail(idempotency.reason);
  const parsed = parseJourneyPatch(input);
  if (!parsed.ok) return experienceFail(parsed.reason);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.updateJourney(token, journeyId, {
      title: parsed.value.title,
      goal: parsed.value.goal,
      description: parsed.value.description,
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

export async function DELETE(req: Request, { params }: { params: Promise<{ journeyId: string }> }) {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { journeyId } = await params;
  if (!UUID_RE.test(journeyId)) return experienceFail("RESOURCE_NOT_FOUND");
  const parsed = await parseDeleteExpectedVersion(req);
  if (!parsed.ok) return experienceFail(parsed.reason);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.deleteJourney(
      token, journeyId, parsed.value.expectedVersion, parsed.value.idempotencyKey,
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
