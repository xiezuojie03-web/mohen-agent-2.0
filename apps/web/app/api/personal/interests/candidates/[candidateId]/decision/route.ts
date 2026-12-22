import { createPersonalExperienceRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../../../lib/session";
import { UUID_RE, personalTokenOf } from "../../../../../../../lib/personal-api";
import {
  experienceFail, experienceFailureOf, experienceJson,
  parseCandidateDecision, parseIdempotencyKey, readExperienceBody, rejectOwnerOverride,
} from "../../../../../../../lib/personal-experience-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// P-03 候选决定（B3 V1.72 §11.7.11.3）：ACCEPT / REJECT / HIDE / WITHDRAW，带 expected_version。
// 仅 PENDING 可决定（否则 409 CANDIDATE_NOT_PENDING）；仅 ACCEPT 会在同一事务创建/复用正式兴趣。
export async function POST(req: Request, { params }: { params: Promise<{ candidateId: string }> }) {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { candidateId } = await params;
  if (!UUID_RE.test(candidateId)) return experienceFail("RESOURCE_NOT_FOUND");
  const input = await readExperienceBody(req);
  if (!input) return experienceFail("TYPED_REF_INVALID");
  if (rejectOwnerOverride(input)) return experienceFail("PRINCIPAL_MISMATCH");
  const idempotency = parseIdempotencyKey(req, input, false);
  if (!idempotency.ok) return experienceFail(idempotency.reason);
  const parsed = parseCandidateDecision(input);
  if (!parsed.ok) return experienceFail(parsed.reason);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.decideCandidate(token, candidateId, {
      decision: parsed.value.decision,
      expectedVersion: parsed.value.expectedVersion,
      idempotencyKey: idempotency.value,
    });
    return experienceJson({
      ok: true,
      item: result.candidate,
      candidate: result.candidate,
      topic: result.topic,
      row_version: result.rowVersion,
      receipt_id: result.receiptId ?? null,
      replayed: result.replayed,
    });
  } catch (error) {
    return experienceFailureOf(error);
  }
}
