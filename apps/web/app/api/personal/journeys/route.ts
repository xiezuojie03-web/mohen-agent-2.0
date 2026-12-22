import { createPersonalExperienceRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../lib/session";
import { personalTokenOf } from "../../../../lib/personal-api";
import {
  experienceFail, experienceFailureOf, experienceJson,
  parseIdempotencyKey, parseJourneyCreate, readExperienceBody, rejectOwnerOverride,
} from "../../../../lib/personal-experience-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// P-03 我的旅程（B3 V1.72 §11.7.11.3）：列表 / 用户主导创建 Journey（DRAFT）。
export async function GET() {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.listJourneys(token);
    return experienceJson({ ok: true, items: result.items, nextCursor: result.nextCursor });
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
  const parsed = parseJourneyCreate(input);
  if (!parsed.ok) return experienceFail(parsed.reason);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.createJourney(token, {
      title: parsed.value.title,
      goal: parsed.value.goal,
      description: parsed.value.description,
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
