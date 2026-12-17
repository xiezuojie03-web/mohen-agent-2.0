import { createPersonalObjectsRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../lib/session";
import {
  failureOf, hasOwnerOverride, personalFail, personalJson, personalTokenOf, readObject,
} from "../../../../lib/personal-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// G3 PersonalCollection（B3 V1.15 §11.7.4.4）：长期可见性默认 PRIVATE，分享须另走接收方授权。
export async function GET() {
  const session = await getSession();
  if (!session) return personalFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    return personalJson({ ok: true, collections: await repository.listCollections(token) });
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

  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (!title) return personalFail("TYPED_REF_INVALID");
  const description = typeof input.description === "string" ? input.description : null;

  try {
    const repository = createPersonalObjectsRepository(getNodePgPool());
    const collection = await repository.createCollection(token, { title, description });
    return personalJson({ ok: true, collection, receipt: "COMMITTED" }, 201);
  } catch (error) {
    return failureOf(error);
  }
}
