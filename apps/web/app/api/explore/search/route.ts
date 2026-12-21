import { NextRequest, NextResponse } from "next/server";
import { retrieveMaterials } from "../../../../lib/mohen-agent/retrieve";
import { guardRoute } from "../../../../lib/guard";
import { publicAgentContext } from "../../../../lib/mohen-agent/public-context";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// API-015 GET /api/explore/search —— 全库检索（对齐 FA-047-01）
// STC-06 Batch-14 / REV-G5-01-01、REV-G5-05-01：注入服务端可信 consumer/purpose/scope，
// 与 /api/mohen/materials 同一受信来源；客户端 query 只作检索词，绝不作为授权上下文。
// 未配置受信上下文时 publicAgentContext() 为 undefined，retrieve 层失败关闭返回 degraded。
export async function GET(req: NextRequest) {
  const denied = await guardRoute(null, null);
  if (denied) return denied;
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim();
  if (!q) {
    return NextResponse.json({ ok: false, reason: "query_required" }, { status: 400 });
  }
  const { materials, degraded } = await retrieveMaterials(
    q.split(/\s+/).filter(Boolean).slice(0, 8),
    20,
    { qualification: publicAgentContext() },
  );
  return NextResponse.json({ ok: true, materials, degraded }, { headers: { "cache-control": "no-store" } });
}
