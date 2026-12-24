import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// STC-06 Batch-19 / WP-G3-05 + WP-G3-04 离线核证留证：
// Batch-19 内 WAT-012 获准 B 线局部定点接通 C-03 WATCH→EXP 显式发起、复用 ExploreSession.origin_snapshot
// 与资格重核返回；XWK-008 共享同一 C-03 实现证据但不扩大其 B 线要求准入范围，EXP 423/H-12/H-13 仍 HOLD。
// C-05（WAT-014/015/016/018、XWK-009）仍 HOLD+DEFER，不开放 Live 个人写入。

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const source = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

describe("STC-06 Batch-19 WP-G3-05 C-03 EXP↔WATCH 局部定点接通与边界留证", () => {
  it("watch-entry 只解析导航引用，不产生跨面授权", () => {
    const src = source("apps/web/lib/watch-entry.ts");
    expect(src).toMatch(/explore|home|search|admin/);
    expect(src).toMatch(/ReturnAnchor|return/);
    expect(src).toMatch(/不是授权|不是.*凭证|not.*author/i);
  });

  it("WATCH C-03 发起由用户显式按钮触发并复用资格重核，自动动作与 C-05 禁用保持分离", () => {
    const src = source("apps/web/app/watch/WatchGallery.tsx");
    expect(src).toMatch(/data-testid="watch-start-explore-handoff"/);
    expect(src).toMatch(/onClick=\{\(\) => void startExploreHandoff\(\)\}/);
    expect(src).toMatch(/startWatchExploreHandoff/);
    // C-05 收藏/札记/继续体验按钮仍 disabled，源码含 disabled 与 C-03 边界说明。
    expect(src).toMatch(/disabled aria-describedby="watch-personal-gap"/);
    expect(src).toMatch(/C-03/);
    // 未打开 /api/personal 写入，也未新增第二跨面事件/Envelope 端点。
    expect(src).not.toMatch(/\/api\/personal/);
    expect(src).not.toMatch(/\/api\/mohen\/envelope/);
  });

  it("C-03 服务端复用既有 ExploreSession 并在创建/读取/返回重核 listWatchEligible，保持 ownerOnly 守卫", () => {
    const createSrc = source("apps/web/app/api/explore/sessions/route.ts");
    const getSrc = source("apps/web/app/api/explore/sessions/[id]/route.ts");
    const returnSrc = source("apps/web/app/api/explore/sessions/[id]/return/route.ts");
    for (const src of [createSrc, getSrc, returnSrc]) {
      expect(src).toMatch(/listWatchEligible/);
    }
    expect(createSrc).toMatch(/origin_snapshot/);
    expect(createSrc).toMatch(/handoff_key/);
    expect(createSrc).not.toMatch(/insert\s+into\s+public\.watch_sessions/i);
    expect(returnSrc).toMatch(/guardRoute\(params,\s*"public\.explore_sessions",\s*true\)/);
    expect(getSrc).toMatch(/origin_verification/);
  });

  it("EXP URL objectRef 不自报 DEMO；Live WATCH 会话来源经服务端核验与 /return 回执返回", () => {
    const src = source("apps/web/app/explore/ExploreWorkbench.tsx");
    expect(src).toMatch(/dataMode:\s*"DEMO"/); // 仅 Demo 分支 originRef 标注 DEMO
    expect(src).toMatch(/parseWatchOriginVerification/);
    expect(src).toMatch(/requestWatchSessionReturn/);
    expect(src).not.toMatch(/owner_user_id/);
    // 原有 EXP-032 元数据 GET 字面量仍唯一，未新增列表或事件/Checkpoint 端点。
    expect(src.match(/\/api\/explore\/sessions\//g) ?? []).toHaveLength(1);
    expect(src).not.toMatch(/\/api\/explore\/sessions\/[^"']*\/(events|checkpoint|trail)/);
  });
});

describe("STC-06 Batch-19 WP-G3-04 WATCH→Personal 行为（C-05 DEFER 未解除）", () => {
  it("personal-behavior-contract 中 WATCH 来源保持 NOT_CONNECTED", () => {
    const src = source("apps/web/lib/personal-behavior-contract.ts");
    expect(src).toMatch(/WATCH|watch/);
    expect(src).toMatch(/NOT_CONNECTED/);
  });

  it("WatchGallery 无 /api/personal 真实写入调用，C-05 三入口保持禁用", () => {
    const src = source("apps/web/app/watch/WatchGallery.tsx");
    expect(src).not.toMatch(/\/api\/personal/);
    for (const label of ["收藏", "札记", "继续体验"]) {
      expect(src).toContain(`disabled aria-describedby="watch-personal-gap">${label}</button>`);
    }
  });

  it("Personal API 独立要求可信 Owner/TypedRef，拒绝客户端覆盖 Owner", () => {
    const api = source("apps/web/lib/personal-api.ts");
    expect(api).toMatch(/parseTypedRef|TypedRef/);
    expect(api).toMatch(/hasOwnerOverride/);
    expect(api).toMatch(/Owner 只来自可信 Session|Owner 不接受任何客户端提交/);
  });
});
