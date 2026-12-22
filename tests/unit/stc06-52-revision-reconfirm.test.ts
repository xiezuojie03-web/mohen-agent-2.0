import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const db = vi.hoisted(() => ({ queryRows: vi.fn(), queryValue: vi.fn(), run: vi.fn() }));
const deps = vi.hoisted(() => ({ guardRoute: vi.fn(), getSession: vi.fn() }));
vi.mock("@mohen/data-access", () => ({
  queryRows: db.queryRows,
  queryValue: db.queryValue,
  run: db.run,
  getMachineGateSignerPool: vi.fn(),
  createGateAuthorityRepository: vi.fn(),
}));
vi.mock("../../apps/web/lib/guard", () => ({ guardRoute: deps.guardRoute }));
vi.mock("../../apps/web/lib/session", () => ({ getSession: deps.getSession }));
vi.mock("../../apps/web/lib/studio-director", () => ({ commitWorkRevision: vi.fn() }));

import { ensureStudioWorkQualification } from "../../apps/web/lib/studio-formal-qualification";
import { GET } from "../../apps/web/app/api/studio/works/[id]/revisions/route";

const WORK = "667253ab-c080-4434-ab47-d626636116aa";
const REV = "0edb7dd4-e929-49b6-96e2-8310d72e2908";
const PROJECT = "ca12b00c-34df-4b15-a650-7876d3af69fe";

beforeEach(() => {
  vi.resetAllMocks();
});

describe("STC-06 5.2 恢复历史版本后重新确认与投稿资格", () => {
  it("已绑定项目的 Studio 修订缺少 director_source 时失败关闭，不再借 legacy 分支跳过正式资格", async () => {
    db.queryRows.mockResolvedValueOnce([{
      revision_id: REV, work_id: WORK, title: "旧版草稿", content: "{}",
      revision_no: "6", project_id: PROJECT, creator: "creator",
    }]);
    expect(await ensureStudioWorkQualification(REV)).toEqual({ ok: false, reason: "director_source_required" });
    expect(db.queryRows).toHaveBeenCalledTimes(1);
  });

  it("未绑定项目的 legacy 作品投稿路径保持不变", async () => {
    db.queryRows.mockResolvedValueOnce([{
      revision_id: REV, work_id: WORK, title: "旧作品", content: "{}",
      revision_no: "1", project_id: null, creator: "creator",
    }]);
    expect(await ensureStudioWorkQualification(REV)).toEqual({
      ok: true, revisionId: REV, planId: "", planG5: "", workG5: "",
    });
  });

  it("修订历史回读源修订自己的 brief，恢复旧版草稿不丢失内容 brief", async () => {
    deps.guardRoute.mockResolvedValue(null);
    deps.getSession.mockResolvedValue({ uid: "owner", r: [] });
    db.queryRows
      .mockResolvedValueOnce([{ work_id: WORK }])
      .mockResolvedValueOnce([{
        revision_id: REV, revision_no: 1, title: "旧标题", status: "draft", created_at: "2026-01-01T00:00:00Z",
        content: JSON.stringify({ brief: "原始委托原话", beats: [{ title: "章一", narration: "旁白" }], plan: { angle: "a", points: [], cover: "c", directorDecisions: [] } }),
        plan_brief: null,
      }]);
    const res = await GET(new Request("https://test.invalid"), { params: Promise.resolve({ id: WORK }) });
    const body = await res.json() as { ok?: boolean; revisions?: Array<{ brief?: string; beats?: unknown[] }> };
    expect(res.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.revisions?.[0]?.brief).toBe("原始委托原话");
    expect(body.revisions?.[0]?.beats?.length).toBe(1);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("恢复历史版本同步页内标题/方案/brief 与快照为同一口径，重新确认不再误报内容已更改", () => {
    const wb = readFileSync(resolve(process.cwd(), "apps/web/app/studio/StudioWorkbench.tsx"), "utf8");
    const start = wb.indexOf("async function restoreRevision");
    const fn = wb.slice(start, wb.indexOf("async function ask(", start));
    expect(fn).toContain("const restoredTitle = (sourceRevision.title || workTitle).trim()");
    expect(fn).toContain("setWorkTitle(restoredTitle)");
    expect(fn).toContain("setAdoptedDefinition(effectivePlot)");
    expect(fn).toContain("setAdoptedBrief(sourceBrief)");
    expect(fn).toContain("revisionSnapshotValue(restoredTitle, sourceBrief, effectivePlot, restoredBeats)");
    expect(wb).not.toContain("当前实现尚无与既有修订合同等价的正文写入路径（H-08）");
    expect(wb).toContain("请先在下方保存为新修订");
  });
});
