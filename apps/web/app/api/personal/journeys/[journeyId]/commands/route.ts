import { createPersonalExperienceRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../../lib/session";
import { UUID_RE, personalTokenOf } from "../../../../../../lib/personal-api";
import { createWatchResumeVerifier } from "../../../../../../lib/watch-resume-source";
import {
  experienceFail, experienceFailureOf, experienceJson,
  parseIdempotencyKey, parseJourneyCommand, readExperienceBody, rejectOwnerOverride,
} from "../../../../../../lib/personal-experience-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// P-03 旅程原子命令（B3 V1.72 §11.7.11.3）：ADD_NODE/MOVE_NODE/REMOVE_NODE/ADD_EDGE/REMOVE_EDGE/
// CREATE_BRANCH/SWITCH_BRANCH/SET_STAGE/PAUSE/RESUME/ARCHIVE/REOPEN/ACCEPT_CANDIDATE/REJECT_CANDIDATE。
// 必须带 UUID Idempotency-Key 与正整数 expected_version；payload 仅允许对应命令字段，
// 不接受任意整包 journey_state 覆盖；非法状态转移 409 JOURNEY_INVALID_TRANSITION。
export async function POST(req: Request, { params }: { params: Promise<{ journeyId: string }> }) {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { journeyId } = await params;
  if (!UUID_RE.test(journeyId)) return experienceFail("RESOURCE_NOT_FOUND");
  const input = await readExperienceBody(req);
  if (!input) return experienceFail("TYPED_REF_INVALID");
  if (rejectOwnerOverride(input)) return experienceFail("PRINCIPAL_MISMATCH");
  const idempotency = parseIdempotencyKey(req, input, true);
  if (!idempotency.ok) return experienceFail(idempotency.reason);
  const parsed = parseJourneyCommand(input);
  if (!parsed.ok) return experienceFail(parsed.reason);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    // P-03-FR2.a：节点 Checkpoint 只接受已验证来源（JOURNEY 由仓储在事务内重查；WATCH 经正式 Checkpoint 服务重核）。
    const watchVerifier = createWatchResumeVerifier({ token });
    const result = await repository.commandJourney(token, journeyId, {
      command: parsed.value.command,
      payload: parsed.value.payload,
      expectedVersion: parsed.value.expectedVersion,
      idempotencyKey: idempotency.value,
      verifyExternalCheckpoint: (checkpoint: unknown) => watchVerifier({ surface: "WATCH", checkpoint }),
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
