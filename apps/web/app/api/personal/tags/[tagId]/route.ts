import { createPersonalObjectsRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../lib/session";
import {
  UUID_RE, failureOf, hasOwnerOverride, parseExpectedVersion, personalFail, personalJson,
  personalTokenOf, readObject,
} from "../../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// G3 标签更新/删除：颜色只引用 UI Token 白名单（由前端约束），删除只解除关联（B3 V1.15 §11.7.4.6）。
export async function PATCH(req: Request, { params }: { params: Promise<{ tagId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { tagId } = await params;
  if (!UUID_RE.test(tagId)) return personalFail("RESOURCE_NOT_FOUND");

  const input = await readObject(req);
  if (!input) return personalFail("TYPED_REF_INVALID");
  if (hasOwnerOverride(input)) return personalFail("PRINCIPAL_MISMATCH");
  const expectedVersion = parseExpectedVersion(input);
  if (expectedVersion === null) return personalFail("VERSION_CONFLICT");
  const tagName = typeof input.tag_name === "string" ? input.tag_name.trim() : null;
  if (tagName !== null && !tagName) return personalFail("TYPED_REF_INVALID");

  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    const tag = await repository.updateTag(token, tagId, {
      tagName,
      colorToken: typeof input.color_token === "string" ? input.color_token : null,
      expectedVersion,
    });
    return personalJson({ ok: true, tag, receipt: "COMMITTED" });
  } catch (error) {
    return failureOf(error);
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ tagId: string }> }) {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { tagId } = await params;
  if (!UUID_RE.test(tagId)) return personalFail("RESOURCE_NOT_FOUND");

  const input = (await readObject(req)) ?? {};
  const expectedVersion = parseExpectedVersion(input);
  if (expectedVersion === null) return personalFail("VERSION_CONFLICT");

  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    const tag = await repository.deleteTag(token, tagId, expectedVersion);
    return personalJson({ ok: true, tag, receipt: "COMMITTED" });
  } catch (error) {
    return failureOf(error);
  }
}
