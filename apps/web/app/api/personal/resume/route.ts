import { createPersonalExperienceRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../lib/session";
import { personalTokenOf } from "../../../../lib/personal-api";
import { createPersonalResumeSourceRegistry } from "../../../../lib/personal-resume-source-registry";
import { createWatchResumeVerifier } from "../../../../lib/watch-resume-source";
import {
  experienceFail, experienceFailureOf, experienceJson,
  parseIdempotencyKey, parseResumeCreate, readExperienceBody, rejectOwnerOverride,
} from "../../../../lib/personal-experience-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// P-03 继续体验 Resume 索引（B3 V1.72 §11.7.11.3/§11.7.11.4）。
// 只保存源 TypedRef、精确 Revision、Checkpoint 引用、合法站内 ReturnAnchor 与最小恢复摘要；
// 不复制源 playhead/任务状态；创建须经注册适配器验证来源
// （JOURNEY 与 WATCH 已启用：WATCH 经 WATCH 正式 Checkpoint 服务重核本人/修订/设备作用域/发布资格；EXP/STUDIO 为 SOURCE_NOT_READY）。
export async function GET() {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.listResumeItems(token);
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
  const parsed = parseResumeCreate(input);
  if (!parsed.ok) return experienceFail(parsed.reason);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const registry = createPersonalResumeSourceRegistry({
      verifySource: createWatchResumeVerifier({ token }),
    });
    const result = await repository.createResumeItem(token, {
      sourceSurface: parsed.value.sourceSurface,
      sourceRef: parsed.value.sourceRef,
      checkpointRef: parsed.value.checkpointRef,
      focusRef: parsed.value.focusRef,
      recoverySummary: parsed.value.recoverySummary,
      nextStep: parsed.value.nextStep,
      returnAnchor: parsed.value.returnAnchor,
      idempotencyKey: idempotency.value,
    }, registry);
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
