import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// STC-06 Wave-7 R4 无障碍/响应式（B3 §11.10）：
// 1) 320px 窄屏下 Admin 所有表格必须位于可横向滚动容器 .admin__table-wrap 内，避免页面级横向溢出；
// 2) 移动端（≤767px）关键触控目标不小于 44×44 CSS px；
// 3) 字号缩放 GL-018 不在本批授权内，此测试不涉及也不锁定字号缩放实现。
const ROOT = path.resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(path.join(ROOT, rel), "utf8");

describe("STC-06 Wave-7 R4 无障碍与响应式约束", () => {
  it("Admin 的每张数据表都包在 .admin__table-wrap 中（320px 无页面级横向溢出）", () => {
    const src = read("apps/web/app/admin/AdminWorkbench.tsx");
    const tables = src.match(/<table className="admin__table">/g) ?? [];
    const wraps = src.match(/className="admin__table-wrap"/g) ?? [];
    expect(tables.length).toBeGreaterThanOrEqual(7);
    expect(wraps.length).toBeGreaterThanOrEqual(tables.length);
    // 表格开始标签之前最近的结构性 div 必须是 admin__table-wrap
    for (const m of tables) {
      const idx = src.indexOf(m);
      const before = src.slice(Math.max(0, idx - 120), idx);
      expect(before).toMatch(/<div className="admin__table-wrap">\s*$/);
    }
  });

  it("五套全局壳样式在移动端把关键触控目标提升到 44px", () => {
    const five = read("apps/web/app/five-ui.css");
    expect(five).toMatch(/@media \(max-width: 767px\)[\s\S]*\.mo-nav__tool\s*\{[\s\S]*min-height:\s*44px/);
    expect(five).toMatch(/@media \(max-width: 767px\)[\s\S]*\.mo-discovery__play[\s\S]*min-height:\s*44px/);
    expect(five).toMatch(/@media \(max-width: 767px\)[\s\S]*button,\s*[\s\S]*min-height:\s*44px/);
    for (const file of ["apps/web/app/studio.css", "apps/web/app/explore.css", "apps/web/app/admin.css"]) {
      const css = read(file);
      expect(css).toMatch(/@media \(max-width: 767px\)[\s\S]*min-height:\s*44px/);
    }
  });

  it("可访问性基线保留 reduced-motion 与 focus-visible 契约", () => {
    const five = read("apps/web/app/five-ui.css");
    expect(five).toMatch(/prefers-reduced-motion:\s*reduce/);
    expect(five).toMatch(/:focus-visible\s*\{[^}]*outline/);
  });
});
