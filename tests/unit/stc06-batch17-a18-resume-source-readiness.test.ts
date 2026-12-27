import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describeResumeSourceSurface } from "../../apps/web/lib/personal-behavior-contract";

// STC-06 Batch-17 A18 增量：WATCH 进度与个人继续体验（WP-G6-04 / WP-G3-02）。
// P-03-FR3.a：来源不 READY（EXP/STUDIO）的 Resume 条目不得被呈现为「可恢复 READY」：
// 逐条显示「来源暂不可恢复（SOURCE_NOT_READY）」，恢复按钮禁用，索引状态原样保留。
// 其余：PER-009/010/011 适配器门禁、WAT-017/019/010、XWK-010/015、PER-025 按准入不写码。

const repoRoot = process.cwd();
const srcOf = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

describe("P-03-FR3.a 来源不 READY 的 Resume 条目不再误呈现可恢复", () => {
  const src = srcOf("apps/web/app/personal/components/LiveRegionPanels.tsx");

  it("逐条按来源就绪判定，非就绪时显示 SOURCE_NOT_READY 并保留原索引状态", () => {
    assert.match(src, /const sourceInfo = describeResumeSourceSurface\(item\.sourceSurface\);/);
    assert.match(src, /data-source-ready=\{sourceInfo\.ready \? "true" : "false"\}/);
    assert.match(src, /data-resume-status=\{item\.resumeStatus\}/);
    assert.match(src, /来源暂不可恢复（SOURCE_NOT_READY） · 索引状态 \$\{statusLabel\}/);
    assert.match(src, /\{sourceInfo\.ready\s*\?\s*`来源 \$\{item\.sourceSurface\} · \$\{statusLabel\}`/);
  });

  it("恢复按钮在来源未就绪时禁用且改写标签，不提供虚假恢复入口", () => {
    assert.match(src, /disabled=\{busy \|\| !sourceInfo\.ready\}/);
    assert.match(src, /\{sourceInfo\.ready \? "继续（恢复）" : "来源暂不可恢复（SOURCE_NOT_READY）"\}/);
    assert.match(src, /title=\{sourceInfo\.ready \? undefined : "来源适配器未启用：不提供恢复"\}/);
    assert.match(src, /该索引不作为可恢复项呈现：恢复请求只会在目标端被阻断，不会返回 READY。/);
  });

  it("索引运维动作（暂停/恢复为可继续/标记完成/移除）仍保留，状态仅作用于本人索引", () => {
    assert.match(src, /onClick=\{\(\) => markStatus\(item, "PAUSED"\)\}/);
    assert.match(src, /onClick=\{\(\) => markStatus\(item, "ACTIVE"\)\}/);
    assert.match(src, /onClick=\{\(\) => markStatus\(item, "COMPLETED"\)\}/);
    assert.match(src, /onClick=\{\(\) => removeItem\(item\)\}/);
    assert.match(src, /if \(result\.status === "READY"\) \{/);
  });

  it("只启用已证明来源（JOURNEY/WATCH）；EXP/STUDIO/未知来源一律不可恢复", () => {
    assert.equal(describeResumeSourceSurface("JOURNEY").ready, true);
    assert.equal(describeResumeSourceSurface("WATCH").ready, true);
    for (const surface of ["EXP", "STUDIO", "UNKNOWN_X", ""]) {
      const info = describeResumeSourceSurface(surface);
      assert.equal(info.ready, false, `surface ${surface} must not be ready`);
    }
    assert.match(describeResumeSourceSurface("EXP").note, /来源暂不可恢复/);
    assert.match(describeResumeSourceSurface("STUDIO").note, /来源暂不可恢复/);
  });

  it("Resume 仓库/注册表仍只启用 JOURNEY 与 WATCH，且不直连观看表", () => {
    const repo = srcOf("packages/data-access/src/personal-experience-repository.mjs");
    assert.match(repo, /PERSONAL_RESUME_READY_SURFACES = Object\.freeze\(\['JOURNEY', 'WATCH'\]\)/);
    assert.doesNotMatch(repo, /from\s+public\.watch_sessions/i);
    const registry = srcOf("apps/web/lib/personal-resume-source-registry.ts");
    assert.match(registry, /item\.sourceSurface !== "JOURNEY"\) return \{ ok: false, reasonCode: "SOURCE_NOT_READY" \}/);
    assert.match(registry, /item\.sourceSurface !== "WATCH"\) return \{ ok: false, reasonCode: "SOURCE_NOT_READY" \}/);
  });
});
