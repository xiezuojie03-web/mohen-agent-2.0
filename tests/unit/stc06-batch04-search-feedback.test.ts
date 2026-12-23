import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { classifySearchResult } from "../../apps/web/lib/search-feedback";

// STC-06 Batch-04 WP-G4-06 / GL-006：搜索空态、部分降级、错误与超时可区分。
describe("STC-06 Batch-04 GL-006 搜索反馈状态判定", () => {
  it("所有来源正常完成且零结果才是 EMPTY", () => {
    expect(classifySearchResult({ worksCount: 0, knowledgeCount: 0 })).toBe("empty");
    expect(classifySearchResult({ worksCount: 0, knowledgeCount: 0, degraded: false })).toBe("empty");
  });

  it("有作品或知识命中且未降级为成功", () => {
    expect(classifySearchResult({ worksCount: 1, knowledgeCount: 0, degraded: false })).toBe("ok");
    expect(classifySearchResult({ worksCount: 0, knowledgeCount: 2, degraded: false })).toBe("ok");
  });

  it("degraded 即使有部分结果也为 degraded，零结果不得落入 EMPTY", () => {
    expect(classifySearchResult({ worksCount: 1, knowledgeCount: 0, degraded: true })).toBe("degraded");
    expect(classifySearchResult({ worksCount: 0, knowledgeCount: 0, degraded: true })).toBe("degraded");
  });

  it("GlobalNav 对非 2xx/ok=false/异常/超时进入 ERROR，且不把失败结果写成空态", () => {
    const src = readFileSync(resolve(process.cwd(), "apps/web/app/components/GlobalNav.tsx"), "utf8");
    expect(src).toContain("if (!res.ok) throw new Error(\"SEARCH_HTTP_FAILED\")");
    expect(src).toContain("if (json.ok === false) throw new Error(\"SEARCH_FAILED\")");
    expect(src).toContain("signal: controller?.signal");
    expect(src).toContain("SEARCH_TIMEOUT_MS");
    expect(src).toContain("controller.abort()");
    expect(src).toContain("setSearchStatus(\"error\")");
    expect(src).toContain("搜索暂不可用，请重试。");
    expect(src).toContain("部分来源暂不可用，以下为已找到的结果。");
    expect(src).toContain("没有找到匹配的作品或知识。");
    // 成功分支统一经 classifySearchResult 判定，错误分支独立进入 error。
    expect(src).toContain("setSearchStatus(classifySearchResult(");
  });
});
