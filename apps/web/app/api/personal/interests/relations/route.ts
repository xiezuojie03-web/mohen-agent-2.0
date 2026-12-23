import { createPersonalExperienceRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../lib/session";
import { personalTokenOf } from "../../../../../lib/personal-api";
import {
  experienceFail, experienceFailureOf, experienceJson,
  parseIdempotencyKey, parseRelationCreate, readExperienceBody, rejectOwnerOverride,
} from "../../../../../lib/personal-experience-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// P-03 兴趣关系（B3 V1.72 §11.7.11.3 / PER-005）：POST 仅本人两端 ACTIVE 主题，首版仅 RELATED_TO。
// 关系两端必须同 Owner；禁止自环与重复活动关系；幂等键回放不重复创建；软删除解除关系不删除主题。
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const input = await readExperienceBody(req);
  if (!input) return experienceFail("TYPED_REF_INVALID");
  if (rejectOwnerOverride(input)) return experienceFail("PRINCIPAL_MISMATCH");
  const idempotency = parseIdempotencyKey(req, input, true);
  if (!idempotency.ok) return experienceFail(idempotency.reason);
  const parsed = parseRelationCreate(input);
  if (!parsed.ok) return experienceFail(parsed.reason);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.createRelation(token, {
      fromTopicId: parsed.value.fromTopicId,
      toTopicId: parsed.value.toTopicId,
      relationType: parsed.value.relationType,
      relationNote: parsed.value.relationNote,
      idempotencyKey: idempotency.value,
    });
    return experienceJson({
      ok: true,
      item: result.item,
      row_version: result.rowVersion,
      receipt_id: result.receiptId ?? null,
      replayed: result.replayed,
    }, result.replayed ? 200 : 201);
  } catch (error) {
    return experienceFailureOf(error);
  }
}
