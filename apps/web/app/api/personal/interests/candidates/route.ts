import { createPersonalExperienceRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../../lib/session";
import { personalTokenOf } from "../../../../../lib/personal-api";
import { experienceFail, experienceFailureOf, experienceJson } from "../../../../../lib/personal-experience-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// P-03 候选兴趣列表（B3 V1.72 §11.7.11.3）：本人候选及决定历史。
// 当前 G2 消费链未通过前关闭 Agent 候选生成：这里不生成任何候选，只返回真实已存在的候选记录。
export async function GET() {
  const session = await getSession();
  if (!session) return experienceFail("AUTH_REQUIRED");
  const token = personalTokenOf(session);
  try {
    const repository = createPersonalExperienceRepository(getNodePgPool());
    const result = await repository.listCandidates(token);
    return experienceJson({
      ok: true,
      items: result.items,
      candidates: result.items,
      nextCursor: result.nextCursor,
      candidate_generation_closed: true,
      closed_reason: result.closedReason,
    });
  } catch (error) {
    return experienceFailureOf(error);
  }
}
