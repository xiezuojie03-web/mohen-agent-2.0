import { createPersonalObjectsRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../lib/session";
import {
  failureOf, hasOwnerOverride, personalFail, personalJson, personalTokenOf, readObject,
} from "../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// G3 PersonalTag（B3 V1.15 §11.7.4.6）：normalized_name 由服务端规范化，标签不得跨 Owner 复用。
export async function GET() {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    return personalJson({ ok: true, tags: await repository.listTags(token) });
  } catch (error) {
    return failureOf(error);
  }
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);

  const input = await readObject(req);
  if (!input) return personalFail("TYPED_REF_INVALID");
  if (hasOwnerOverride(input)) return personalFail("PRINCIPAL_MISMATCH");

  const tagName = typeof input.tag_name === "string" ? input.tag_name.trim() : "";
  if (!tagName) return personalFail("TYPED_REF_INVALID");
  const colorToken = typeof input.color_token === "string" ? input.color_token : null;

  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    const tag = await repository.createTag(token, { tagName, colorToken });
    return personalJson({ ok: true, tag, receipt: "COMMITTED" }, 201);
  } catch (error) {
    return failureOf(error);
  }
}
