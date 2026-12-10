// 后端原因码 → 运营可读中文（未登记的原因码不得被吞掉）。
import { describe, expect, it } from "vitest";
import { explainReason } from "../../apps/web/lib/admin-reason-text";

describe("explainReason", () => {
  it("流程顺序类原因说清先后", () => {
    expect(explainReason("verification_required")).toContain("先核验");
    expect(explainReason("self_verification_forbidden")).toContain("自己");
    expect(explainReason("self_decision_forbidden")).toContain("自己");
  });

  it("Owner 身份类原因说明谁才能做", () => {
    expect(explainReason("owner_required")).toContain("Owner");
    expect(explainReason("owner_not_configured")).toContain("OWNER_EMAIL");
  });

  it("项目类动作缺项目给出可执行的原因（不再以 500 呈现）", () => {
    expect(explainReason("project_required")).toContain("项目");
  });

  it("并发冲突提示刷新重试", () => {
    expect(explainReason("version_conflict")).toContain("刷新");
  });

  it("原始原因码保留在括号里，便于回溯", () => {
    expect(explainReason("version_conflict")).toContain("version_conflict");
  });

  it("未登记的原因码原样露出，不假装已解释", () => {
    expect(explainReason("something_new")).toContain("something_new");
  });

  it("没有原因码时不说成功", () => {
    expect(explainReason(null)).toContain("未生效");
  });
});
