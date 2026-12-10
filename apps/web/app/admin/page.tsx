import AdminWorkbench from "./AdminWorkbench";
import { readProductionRelationSummary } from "../../lib/read-model-bridge";

export const metadata = { title: "运营管理 Admin · 墨痕" };

// E-08（2026-12-06）：原 position:fixed / top:10px / z-index:60 的内联浮层会侵入全局 Header，
// 已移除；「来源健康」并入 AdminWorkbench 自身工具区（见 admin/AdminWorkbench.tsx）。
// 2026-12-10（MAB-LIVE-FIRST-01）：管理台只有真实数据一条路，`?demo=1` 演示入口已撤除。
export default async function AdminPage() {
  const summary = await readProductionRelationSummary();
  return <AdminWorkbench summary={summary} />;
}
