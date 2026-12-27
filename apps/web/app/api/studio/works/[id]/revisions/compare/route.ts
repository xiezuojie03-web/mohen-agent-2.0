import { NextResponse } from "next/server";
import { queryRows } from "@mohen/data-access";
import { guardRoute } from "../../../../../../../lib/guard";
import { getSession } from "../../../../../../../lib/session";
import { compareExactWorkRevisions } from "../../../../../../../lib/admin-work-revision-compare";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function privateJson(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
}

// GET /api/studio/works/:id/revisions/compare?base=<revA>&target=<revB> —— STD-C12
// 两个精确不可变修订的结构化比较（标题/内容指纹/资格/导演方案/Beat/来源引用/媒体/权利）。
// 只读 Owner 本人作品；复用统一正文真源比较服务，不新建版本历史或比较结果表。
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardRoute(params, "publication.works", true);
  if (denied) {
    denied.headers.set("cache-control", "no-store");
    return denied;
  }
  const session = await getSession();
  if (!session) return privateJson({ ok: false, reason: "login_required" }, 401);
  const { id } = await params;
  const sp = new URL(req.url).searchParams;
  const base = sp.get("base") ?? sp.get("base_revision_id");
  const target = sp.get("target") ?? sp.get("target_revision_id");
  if (!base || !target) return privateJson({ ok: false, reason: "revision_selectors_required" }, 400);
  try {
    const owned = await queryRows(
      "select work_id::text as work_id from publication.works where work_id = :'wid' and owner_user_id = :'uid'",
      { wid: id, uid: session.uid }
    );
    if (!owned.length) return privateJson({ ok: false, reason: "forbidden" }, 403);
    const result = await compareExactWorkRevisions({
      work_id: id,
      base_revision_id: base,
      target_revision_id: target,
    });
    if (!result.ok) return privateJson({ ok: false, reason: result.reason }, result.status);
    return privateJson(result);
  } catch {
    return privateJson({ ok: false, reason: "revision_compare_unavailable" }, 503);
  }
}
