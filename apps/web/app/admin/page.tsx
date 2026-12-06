import AdminWorkbench from "./AdminWorkbench";
import { emptyProductionRelationSummary, readProductionRelationSummary } from "../../lib/read-model-bridge";

export const metadata = { title: "运营管理 Admin · 墨痕" };

// E-08（2026-12-06）：原 position:fixed / top:10px / z-index:60 的内联浮层会侵入全局 Header，
// 已移除；「来源健康」并入 AdminWorkbench 自身工具区（见 admin/AdminWorkbench.tsx）。
export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const params = await searchParams;
  // A11：演示入口不读取生产关系投影；Live 仍保持原只读真源。
  if (params.demo === "1") return <AdminWorkbench summary={emptyProductionRelationSummary()} demo />;
  const summary = await readProductionRelationSummary();
  return <AdminWorkbench summary={summary} />;
}
