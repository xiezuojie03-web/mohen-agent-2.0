import { createStudioPersonalRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../lib/session";
import {
  UUID_RE, failureOf, hasOwnerOverride, idempotencyKeyOf, parseTypedRef, personalFail,
  personalJson, personalTokenOf, readObject,
} from "../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ACTIONS = new Set(["REFERENCE", "COPY"]);
const STUDIO_SOURCE_TYPES = new Set(["studio_research_collection", "studio_reading_note"]);

// G6 Studio→Personal（B3 §11.7.14 / XWK-007）：Reference 默认只保存精确 TypedRef@Revision 与最小摘要；
// Copy 仅在用户明确动作且源权利 retain 显式 allowed 时创建独立个人副本；Owner 只来自可信 Session。
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);

  const input = await readObject(req);
  if (!input) return personalFail("TYPED_REF_INVALID");
  if (hasOwnerOverride(input)) return personalFail("PRINCIPAL_MISMATCH");
  const action = typeof input.action === "string" ? input.action : "";
  if (!ACTIONS.has(action)) return personalFail("TYPED_REF_INVALID");
  const studioAction = action as "REFERENCE" | "COPY";
  const sourceRef = parseTypedRef(input.source_ref);
  if (!sourceRef || !STUDIO_SOURCE_TYPES.has(sourceRef.sourceType)) return personalFail("TYPED_REF_INVALID");
  if (!UUID_RE.test(sourceRef.sourceId) || !UUID_RE.test(sourceRef.sourceRevision)) return personalFail("TYPED_REF_INVALID");
  const idempotencyKey = idempotencyKeyOf(req, input);
  if (idempotencyKey && !UUID_RE.test(idempotencyKey)) return personalFail("TYPED_REF_INVALID");

  try {
    const repository = createStudioPersonalRepository(getNodePgPool());
    const result = await repository.createConnection(token, { action: studioAction, sourceRef, idempotencyKey });
    return personalJson({
      ok: true,
      mode: result.mode,
      ...(result.mode === "COPY" ? { copy: result.copy } : { save: result.save }),
      sourceState: result.sourceState,
      replayed: result.replayed,
      receipt: "COMMITTED",
    }, result.replayed ? 200 : 201);
  } catch (error) {
    return failureOf(error);
  }
}
