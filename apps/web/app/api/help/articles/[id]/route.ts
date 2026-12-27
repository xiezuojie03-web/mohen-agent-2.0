import { NextResponse } from "next/server";
import { getHelpArticle } from "../../../../../lib/fine-capabilities";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// API-021 合同：slug/ID 超长 400；无文章 404（不以 500 充当空态）。
const MAX_ARTICLE_KEY_LENGTH = 200;

// GET /api/help/articles/:id —— 帮助与产品说明（对齐 FA-011-01，真实文章库）
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (typeof id !== "string" || !id.trim() || id.length > MAX_ARTICLE_KEY_LENGTH) {
    return NextResponse.json({ ok: false, reason: "invalid_article_id" }, { status: 400 });
  }
  const article = await getHelpArticle(id);
  if (!article) {
    return NextResponse.json({ ok: false, article_id: id, available: false, reason: "article_not_found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, article_id: article.article_id, available: true, title: article.title, content: article.content });
}
