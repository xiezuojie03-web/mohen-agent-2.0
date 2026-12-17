import { expect, test } from "@playwright/test";

// STC-02 X-04：EXP 空间证据 API 接线（API-018）。
// 只验证诚实状态呈现的 API 层：401 登录态拒绝。
// 说明：STC-02 §11.4 将 EXP 从「固定四 Tab」改为「单一探索主舞台」，
// 空间证据面板由 4-Tab 视图栏（.explore__viewtab）入口改为 Live 路径下按需读取；
// Live 空间表面在 H-13/G5 资格门关闭前保持 HOLD，故不再用 4-Tab 视图栏做 UI 断言。
// 空间证据 ViewModel（deriveSpatialPanelState）的单元覆盖仍在 stc02-spatial-evidence-view.test.ts。

test("STC-02 X-04 spatial evidence API rejects unauthenticated access", async ({ request }) => {
  const response = await request.get("/api/explore/spatial");
  expect(response.status()).toBe(401);
});
