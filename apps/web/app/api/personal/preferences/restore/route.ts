import { createPersonalPreferencesRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../lib/session";
import {
  UUID_RE, failureOf, hasOwnerOverride, idempotencyKeyOf, personalFail, personalJson, personalTokenOf, readObject,
} from "../../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// MOH-005 偏好恢复（B3 §11.7.12 第5条）：把账号级偏好恢复到历史版本的状态；
// 恢复生成新的版本并记录 USER_RESTORE 来源事件，不删除历史；目标状态与当前相同则不递增版本。
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);

  const input = await readObject(req);
  if (!input) return personalFail("TYPED_REF_INVALID");
  if (hasOwnerOverride(input)) return personalFail("PRINCIPAL_MISMATCH");

  const targetVersion = Number(input.target_version);
  if (!Number.isInteger(targetVersion) || targetVersion < 1) return personalFail("RESOURCE_NOT_FOUND");
  const expectedVersion = Number(input.expected_version);
  if (input.expected_version === undefined || input.expected_version === null
    || !Number.isInteger(expectedVersion) || expectedVersion < 1) {
    return personalFail("VERSION_CONFLICT");
  }
  const idempotencyKey = idempotencyKeyOf(req, input);
  if (idempotencyKey && !UUID_RE.test(idempotencyKey)) return personalFail("TYPED_REF_INVALID");

  try {
    const repository = createPersonalPreferencesRepository(getNodePgPool());
    const result = await repository.restorePreferenceVersion(token, {
      targetVersion,
      expectedVersion,
      idempotencyKey,
    });
    return personalJson({
      ok: true,
      preferences: result.preferences,
      changed: result.changed,
      replayed: result.replayed,
      event: result.event,
      receipt: result.changed ? "COMMITTED" : "NO_CHANGE",
    });
  } catch (error) {
    return failureOf(error);
  }
}
