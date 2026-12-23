import { createPersonalExperienceRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../../lib/session";
import { UUID_RE, personalTokenOf } from "../../../../../../lib/personal-api";
import {
  experienceFail, experienceFailureOf, experienceJson,
  parseDeleteExpectedVersion,
} from "../../../../../../lib/personal-experience-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// P-03 兴趣关系解除（PER-005）：expected_version CAS 软删除关系，不删除兴趣主题或源对象。
export async function DELETE(req: Request, { params }: { params: Promise<{ relationId: string }> }) {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  const { relationId } = await params;
  if (!UUID_RE.test(relationId)) return experienceFail("RESOURCE_NOT_FOUND");
  const parsed = await parseDeleteExpectedVersion(req);
  if (!parsed.ok) return experienceFail(parsed.reason);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.removeRelation(token, relationId, parsed.value.expectedVersion);
    return experienceJson({
      ok: true,
      item: result.item,
      row_version: result.rowVersion,
    });
  } catch (error) {
    return experienceFailureOf(error);
  }
}
