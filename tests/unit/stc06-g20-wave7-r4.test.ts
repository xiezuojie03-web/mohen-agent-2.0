import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// STC-06 Wave-7 R4 无障碍/响应式（B3 §11.10）：
// 1) 320px 窄屏下 Admin 所有表格必须位于可横向滚动容器 .admin__table-wrap 内，避免页面级横向溢出；
// 2) 移动端（≤767px）关键触控目标不小于 44×44 CSS px；
// 3) 字号缩放 GL-018 不在本批授权内，此测试不涉及也不锁定字号缩放实现。
const ROOT = path.resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(path.join(ROOT, rel), "utf8");

/**
 * 逐表核对：每张 admin__table 的紧邻包裹结构必须是对应的 .admin__table-wrap。
 * 用 exec 遍历全部匹配位置；不得只用 indexOf(固定字符串) 重复检查第一张表。
 */
function auditAdminTables(source: string): { total: number; unwrapped: number[] } {
  const re = /<table className="admin__table">/g;
  const indices: number[] = [];
  let match: RegExpExecArray | null;
  while ((match = re.exec(source))) indices.push(match.index);
  const unwrapped: number[] = [];
  for (const idx of indices) {
    const before = source.slice(Math.max(0, idx - 200), idx);
    if (!/<div className="admin__table-wrap">\s*$/.test(before)) unwrapped.push(idx);
  }
  return { total: indices.length, unwrapped };
}

describe("STC-06 Wave-7 R4 无障碍与响应式约束", () => {
  it("Admin 的每张数据表都包在 .admin__table-wrap 中（320px 无页面级横向溢出）", () => {
    const src = read("apps/web/app/admin/AdminWorkbench.tsx");
    const { total, unwrapped } = auditAdminTables(src);
    const wraps = src.match(/className="admin__table-wrap"/g) ?? [];
    expect(total).toBeGreaterThanOrEqual(7);
    expect(wraps.length).toBeGreaterThanOrEqual(total);
    expect(unwrapped).toEqual([]);
    for (const idx of [...src.matchAll(/<table className="admin__table">/g)].map((m) => m.index ?? -1)) {
      const before = src.slice(Math.max(0, idx - 200), idx);
      expect(before).toMatch(/<div className="admin__table-wrap">\s*$/);
    }
  });

  it("移除末表包裹的反例必须被同一判据判为失败（防止只复查首表/恒真断言）", () => {
    const src = read("apps/web/app/admin/AdminWorkbench.tsx");
    const wrapToken = '<div className="admin__table-wrap">';
    const lastWrap = src.lastIndexOf(wrapToken);
    expect(lastWrap).toBeGreaterThan(-1);
    const mutated =
      src.slice(0, lastWrap) +
      '<div className="admin__table-unwrapped">' +
      src.slice(lastWrap + wrapToken.length);
    const audit = auditAdminTables(mutated);
    expect(audit.total).toBeGreaterThanOrEqual(7);
    expect(audit.unwrapped).toHaveLength(1);
    // 其余 6 张表仍通过，只有被移除包裹的那张（末表）失败：证明不是恒真或只查首表。
    expect(audit.unwrapped[0]).toBeGreaterThan(lastWrap);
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
