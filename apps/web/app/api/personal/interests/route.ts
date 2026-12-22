import { createPersonalExperienceRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../lib/session";
import { personalTokenOf } from "../../../../lib/personal-api";
import {
  experienceFail, experienceFailureOf, experienceJson,
  parseIdempotencyKey, parseInterestCreate, readExperienceBody, rejectOwnerOverride,
} from "../../../../lib/personal-experience-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// P-03 兴趣脉络（B3 V1.72 §11.7.11.3）：主题 / 关系 / 候选列表；用户主动创建主题与首条表达。
// 候选不混入正式主题；只有用户确认（decision=ACCEPT）才在同一事务创建/复用正式主题。
export async function GET() {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const topics = await repository.listInterests(token);
    const candidates = await repository.listCandidates(token);
    return experienceJson({
      ok: true,
      items: topics.items,
      relations: topics.relations,
      candidates: candidates.items,
      nextCursor: topics.nextCursor,
      candidate_generation_closed: true,
    });
  } catch (error) {
    return experienceFailureOf(error);
  }
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const input = await readExperienceBody(req);
  if (!input) return experienceFail("TYPED_REF_INVALID");
  if (rejectOwnerOverride(input)) return experienceFail("PRINCIPAL_MISMATCH");
  const idempotency = parseIdempotencyKey(req, input, true);
  if (!idempotency.ok) return experienceFail(idempotency.reason);
  const parsed = parseInterestCreate(input);
  if (!parsed.ok) return experienceFail(parsed.reason);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.createInterest(token, {
      title: parsed.value.title,
      description: parsed.value.description,
      expression: parsed.value.expression,
      idempotencyKey: idempotency.value,
    });
    return experienceJson({
      ok: true,
      item: result.item,
      row_version: result.rowVersion,
      receipt_id: result.receiptId ?? null,
      replayed: result.replayed,
    }, 201);
  } catch (error) {
    return experienceFailureOf(error);
  }
}
