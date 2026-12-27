import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ queryRows: vi.fn(), queryValue: vi.fn(), run: vi.fn() }));
const llm = vi.hoisted(() => ({ generateDirectorPlans: vi.fn(), generateBeats: vi.fn(), generateWorkPanels: vi.fn() }));

vi.mock("@mohen/data-access", () => db);
vi.mock("../../apps/web/lib/studio-creation", () => llm);

import { selectMediaCandidates } from "../../apps/web/lib/studio-director";

const ASSET_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

beforeEach(() => {
  vi.resetAllMocks();
  db.queryRows.mockResolvedValue([{
    asset_id: ASSET_ID, title: "万安桥", license: "CC-BY-4.0", author: "县志插图",
    intended_use: "作品画面", kind: "image", status: "verified",
  }]);
});

describe("STC-06 Batch-08 STD-C05/C06 登记媒资候选只读投影", () => {
  it("逐项返回精确登记资产 ID、用途声明与 HOLD 状态/原因，不返回权利授权快照", async () => {
    const result = await selectMediaCandidates();
    expect(result.assets).toEqual([{
      assetId: ASSET_ID,
      title: "万安桥",
      license: "CC-BY-4.0",
      author: "县志插图",
      intendedUse: "作品画面",
      kind: "image",
      status: "verified",
      state: "REGISTERED_CANDIDATE",
      selectionState: "HOLD",
      rightsStatus: "HOLD",
      holdReason: "exact_revision_and_rights_binding_required",
      declaredTextOnly: true,
      revisionId: null,
      bindingState: "MISSING_REVISION_AND_RIGHTS",
    }]);
    expect(result.note).toContain("503/HOLD");
    expect(result.note).toContain("登记文本不得当作逐动作权利授权");
    const sql = String(db.queryRows.mock.calls[0][0]);
    expect(sql).toContain("asset_id::text as asset_id");
    expect(sql).toContain("from public.assets where status = 'verified'");
  });

  it("资产台账为空时返回空候选并保留说明，不伪造候选", async () => {
    db.queryRows.mockResolvedValueOnce([]);
    const result = await selectMediaCandidates();
    expect(result.assets).toEqual([]);
    expect(result.note).toContain("仅返回已登记资产");
  });

  it("台账缺少 asset_id 时不以 title 冒充精确登记 ID", async () => {
    db.queryRows.mockResolvedValueOnce([{ title: "无登记 ID 的条目", license: "未知", author: "未知", intended_use: "", kind: "image", status: "verified" }]);
    const result = await selectMediaCandidates();
    expect(result.assets[0]?.assetId).toBe("");
    expect(result.assets[0]?.selectionState).toBe("HOLD");
  });
});
