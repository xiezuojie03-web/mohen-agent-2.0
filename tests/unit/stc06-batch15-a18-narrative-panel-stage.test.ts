import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// STC-06 Batch-15 A18 增量：EXP 私有会话与路径（WP-G5-02）。
// EXP-016：FE only 叙事面板四级临时状态（closed → hint 轻提示 → summary 摘要 → expanded 展开），
// 任意级 Escape / 关闭回到 closed；只复用既有 narrative 内容；不写服务端、不持久化（H-12 保持）。
// EXP-017/019：仅既有唯一 Host docked/overlay 继承与验证，不新增 Host/布局偏好实现或持久化。
// EXP-032：本人会话元数据只读入口沿用既有实现（仅元数据，不恢复完整状态）。
// EXP-020/021/022/023/024：HOLD / A 线设计 / 追溯，不写码。

const repoRoot = process.cwd();
const srcOf = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

describe("EXP-016 叙事面板四级临时状态（ExplorePresentation 源码契约）", () => {
  const src = srcOf("apps/web/app/explore/ExplorePresentation.tsx");

  it("声明四级状态且默认 closed，工具按钮按级切换 aria-label 与 aria-expanded", () => {
    assert.match(src, /type NarrativeStage = "closed" \| "hint" \| "summary" \| "expanded";/);
    assert.match(src, /useState<NarrativeStage>\("closed"\)/);
    assert.match(
      src,
      /current === "closed" \? "hint" : current === "hint" \? "summary" : current === "summary" \? "expanded" : "closed"/,
    );
    assert.match(src, /const NARRATIVE_TOOL_LABEL: Record<NarrativeStage, string>/);
    assert.match(src, /aria-expanded=\{narrativeVisible\}/);
    assert.match(src, /aria-controls="explore-narrative"/);
  });

  it("轻提示 / 摘要 / 展开三级各自渲染，带 data-narrative-stage 与可达标签", () => {
    assert.match(src, /narrativeStage === "hint" && \(/);
    assert.match(src, /narrativeStage === "summary" && \(/);
    assert.match(src, /narrativeStage === "expanded" && \(/);
    assert.match(src, /data-narrative-stage="hint"/);
    assert.match(src, /data-narrative-stage="summary"/);
    assert.match(src, /data-narrative-stage="expanded"/);
    assert.match(src, /aria-label="探索路径轻提示"/);
    assert.match(src, /aria-label="探索路径摘要"/);
    assert.match(src, /aria-label="探索路径明细"/);
    assert.match(src, /aria-label="展开探索路径摘要"/);
    assert.match(src, /aria-label="展开探索路径全文"/);
    assert.match(src, /aria-label="收起为探索路径摘要"/);
    assert.match(src, /aria-label="关闭探索路径轻提示"/);
    assert.match(src, /aria-label="关闭探索路径摘要"/);
    assert.match(src, /aria-label="收起路径明细"/);
  });

  it("Escape 在证据抽屉关闭后逐级收合叙事面板", () => {
    assert.match(src, /else if \(narrativeStage !== "closed"\) \{\s*setNarrativeStage\("closed"\);/);
    assert.match(src, /if \(evidenceOpen\) \{\s*event\.preventDefault\(\);\s*onToggleEvidence\(false\);/);
  });

  it("只复用既有 narrative 内容，不写服务端、不持久化、不造第二 Host", () => {
    assert.equal((src.match(/\{narrative\}/g) ?? []).length, 2);
    assert.doesNotMatch(src, /fetch\(|XMLHttpRequest|method:\s*"(POST|PUT|PATCH|DELETE)"/);
    assert.doesNotMatch(src, /localStorage|sessionStorage|indexedDB|document\.cookie/);
    assert.doesNotMatch(src, /\/api\//);
    assert.doesNotMatch(src, /mohen-host/);
    assert.match(src, /探索路径面板状态只在本页临时保持：不写服务端、不持久化，也不跨刷新恢复（H-12 保持）。/);
    assert.match(src, /轻提示只是中间态：摘要与全文都沿用页面已有叙述，不在这里生成新内容。/);
  });
});

describe("EXP-017 / EXP-019 唯一 Host 与布局偏好（仅继承验证，不新增实现）", () => {
  it("既有 MohenHost 保留 docked/overlay 切换与宽度调节", () => {
    const host = srcOf("apps/web/app/components/MohenHost.tsx");
    assert.match(host, /mohen-host\$\{host\.docked \? " mohen-host--docked" : ""\}/);
    assert.match(host, /setPresentationMode\(host\.docked \? "overlay" : "docked"\)/);
    assert.match(host, /mohen-host__dock-size/);
  });

  it("探索面不新增 Host 或布局偏好持久化", () => {
    const pres = srcOf("apps/web/app/explore/ExplorePresentation.tsx");
    assert.doesNotMatch(pres, /setPresentationMode|dockMode|dockWidth/);
    assert.doesNotMatch(pres, /localStorage|sessionStorage/);
    assert.doesNotMatch(pres, /__MOhen_HOST|createPortal/);
    const wb = srcOf("apps/web/app/explore/ExploreWorkbench.tsx");
    assert.doesNotMatch(wb, /setPresentationMode|dockMode|dockWidth/);
    assert.doesNotMatch(wb, /localStorage|sessionStorage\.setItem/);
    assert.doesNotMatch(wb, /__MOhen_HOST|createPortal/);
  });
});

describe("EXP-032 本人会话元数据只读入口（沿用既有实现，不扩为完整恢复）", () => {
  it("ExploreWorkbench 仅一次 Owner GET 会话元数据，不列会话、不恢复焦点/轨迹/分支/检查点", () => {
    const wb = srcOf("apps/web/app/explore/ExploreWorkbench.tsx");
    assert.equal((wb.match(/\/api\/explore\/sessions\//g) ?? []).length, 1);
    assert.match(wb, /\/api\/explore\/sessions\/\$\{encodeURIComponent\(sessionId\)\}/);
    assert.doesNotMatch(wb, /\/api\/explore\/sessions\?/);
    assert.doesNotMatch(wb, /\/api\/explore\/sessions\/[^`"']*\/(events|checkpoint|trail|branches|query|share|surfaces|insight-views)/);
    assert.match(wb, /仅展示已有会话元数据：不恢复焦点、轨迹、分支或检查点/);
    assert.match(srcOf("apps/web/lib/explore-session-meta.ts"), /owner_user_id/);
  });
});

describe("EXP-020 / EXP-021 / EXP-022 / EXP-023 / EXP-024（HOLD / A 线设计 / 追溯，未写码）", () => {
  it("轨迹模型仍为纯内存未提交状态，Demo 分支仅 sessionStorage", () => {
    const model = srcOf("apps/web/lib/exploration-model.ts");
    assert.match(model, /committed: false,/);
    assert.match(model, /无 COMMITTED 回执不得显示成功（committed 恒 false，Live 持久化未开放）/);
    const demo = srcOf("apps/web/app/lib/exploration/demo-exploration-repository.ts");
    assert.match(demo, /仅本地 sessionStorage，不写真实业务/);
  });

  it("无会话列表 / 事件 / 检查点 / DiscoveryRecord 写入口", () => {
    const wb = srcOf("apps/web/app/explore/ExploreWorkbench.tsx");
    assert.doesNotMatch(wb, /discoveryRecord|discovery_record/i);
    assert.doesNotMatch(wb, /\/api\/explore\/sessions\/[^`"']*(events|checkpoint|trail)/);
    assert.doesNotMatch(wb, /\/api\/explore\/sessions\?/);
  });
});
