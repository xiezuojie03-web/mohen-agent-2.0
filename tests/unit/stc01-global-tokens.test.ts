import { it } from "vitest";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

// STC-01 G-06：共享视觉Token正式值唯一来源=产品体验合同§1.3。
// 本测试静态守卫 apps/web/app/five-ui.css 的 :root Token 声明与合同值一致，
// 防止后续页面级CSS再次漂移。静态CSS存在不等于浏览器验收，真实验收见e2e。

const cssPath = path.resolve(
  __dirname,
  "../../apps/web/app/five-ui.css",
);
const css = fs.readFileSync(cssPath, "utf8");
const rootBlock = css.slice(css.indexOf(":root"), css.indexOf("/* ---------- 全局导航")).trim();

function tokenValue(name: string): string | undefined {
  const match = rootBlock.match(new RegExp(`${name}:\\s*([^;]+);`));
  return match ? match[1].trim() : undefined;
}

const contractTokens: Record<string, string> = {
  "--mo-paper-50": "#F7F8F4",
  "--mo-paper-100": "#EEF3EF",
  "--mo-surface": "#FFFEFA",
  "--mo-ink-900": "#203B39",
  "--mo-ink-700": "#49625D",
  "--mo-teal-700": "#2C665E",
  "--mo-teal-100": "#E3EEE8",
  "--mo-line": "#DCE5DE",
  "--mo-muted": "#71817B",
  "--mo-warm-accent": "#B49A70",
  "--mo-success": "#34775F",
  "--mo-warning": "#A97836",
  "--mo-danger": "#A64F4B",
};

it("G-06 shared tokens match experience contract §1.3 values", () => {
  for (const [name, expected] of Object.entries(contractTokens)) {
    assert.equal(
      tokenValue(name),
      expected,
      `Token ${name} 偏离体验合同§1.3正式值`,
    );
  }
});

it("G-06 reduced-motion and focus-visible baselines are present", () => {
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /:focus-visible\s*\{[^}]*outline/);
});

it("G-06 legacy aliases resolve to contract tokens", () => {
  assert.equal(tokenValue("--mo-white"), "var(--mo-surface)");
  assert.equal(tokenValue("--mo-text"), "var(--mo-ink-900)");
});
