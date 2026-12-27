import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  session: vi.fn(), upload: vi.fn(), download: vi.fn(), list: vi.fn(),
  getStored: vi.fn(), registration: vi.fn(), token: vi.fn(), store: vi.fn(),
}));
vi.mock("../../apps/web/lib/session", () => ({ getSession: state.session }));
vi.mock("../../apps/web/lib/auth", () => ({ signDatabaseSessionToken: state.token }));
vi.mock("../../packages/data-access/src/private-source-registration-repository.mjs", () => ({
  createPrivateSourceRegistrationRepository: () => ({ lookup: state.registration }),
}));
vi.mock("../../packages/data-access/src/index.mjs", () => ({
  getNodePgPool: () => ({}),
  createPrivateOriginalRepository: () => ({ listForProject: state.list, getStored: state.getStored }),
  createPrivateSourceRegistrationRepository: () => ({ lookup: state.registration }),
  createPrivateOriginalWorkflow: () => ({ upload: state.upload, download: state.download }),
  MAX_ORIGINAL_BYTES: 10485760, createPrivateOriginalStorage: () => state.store,
}));
import { GET } from "../../apps/web/app/api/studio/attachments/route";
import {
  evaluateOriginalPreview, projectOriginalRegistration, projectSourceLocator, projectSourceRights,
  SOURCE_PREVIEW_RIGHTS_NOTE, SOURCE_UNBOUND_NEXT_ACTION,
} from "../../apps/web/lib/studio-source-projection";

const ID = "11111111-1111-4111-8111-111111111111";
const VER = "22222222-2222-4222-8222-222222222222";
const SHA = "a".repeat(64);
const original = {
  original_id: ID, project_id: ID, asset_revision_id: ID, file_name: "page.txt",
  content_type: "text/plain", sha256: SHA, byte_size: 16, state: "STORED_VERIFIED",
};
const registration = {
  schema: "mohen.private-source-registration.v1", original_id: ID, project_id: ID,
  source_id: "33333333-3333-4333-8333-333333333333", source_version_id: VER,
  raw_item_id: "44444444-4444-4444-8444-444444444444",
  asset_revision_id: ID, sha256: SHA, byte_size: 16, content_type: "text/plain",
  storage_ref: "NEVER_LEAK/storage/key",
  provider: "shanghai-library", title: "青浦县志", source_type: "gazetteer", carrier_type: "text",
  original_locator: { catalog_no: "QP-0042", page: 12, storage_key: "NEVER_LEAK", signed_url: "https://x.invalid/s?token=1" },
  provenance_status: "ORIGINALLY_SOURCED", content_availability: "FULL",
  rights_by_action: { access_view: "allowed", machine_read: "unknown", download: "denied", retain: "restricted" },
  rights_evidence: { access_view_decision: { decision: "allowed", decided_at: "2026-12-01T00:00:00Z", decided_by: "owner" } },
  artifact_revision: "b".repeat(64), source_version_artifact_revision: "c".repeat(64),
};
const base = () => readFileSync("apps/web/app/studio/StudioWorkbench.tsx", "utf8");

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("MOHEN_PRIVATE_ORIGINAL_UPLOAD_ENABLED", "true");
  vi.stubEnv("MOHEN_PRIVATE_ORIGINAL_LOCAL_FS", "false");
  state.session.mockResolvedValue({ uid: ID });
  state.token.mockReturnValue("synthetic");
  state.list.mockResolvedValue([original]);
  state.registration.mockResolvedValue(registration);
  state.getStored.mockResolvedValue(original);
  state.download.mockResolvedValue({ record: { content_type: "text/plain", sha256: SHA, byte_size: 16 }, bytes: Buffer.from("private original") });
});

describe("STD-R07 / STD-R13 来源登记元数据与九动作权利只读投影", () => {
  it("投影来源身份/版本/定位/权利/登记回执，且绝不包含 storage_ref 或存储敏感字段", () => {
    const projection = projectOriginalRegistration(original, registration, ID);
    expect(projection.registration_state).toBe("BOUND");
    expect(projection.source).toMatchObject({
      source_id: registration.source_id, source_version_id: VER, provider: "shanghai-library",
      title: "青浦县志", source_type: "gazetteer", carrier_type: "text",
      provenance_status: "ORIGINALLY_SOURCED", content_availability: "FULL",
    });
    expect(projection.locator).toEqual([
      { key: "catalog_no", value: "QP-0042" }, { key: "page", value: 12 },
    ]);
    expect(projection.locator_verified).toBe(true);
    expect(projection.registration_receipt).toMatchObject({
      schema: "mohen.private-source-registration.v1", source_version_id: VER,
      asset_revision_id: ID, bound: true, matches_original: true, artifact_revision: "b".repeat(64),
    });
    expect(JSON.stringify(projection)).not.toContain("NEVER_LEAK");
    expect(JSON.stringify(projection)).not.toContain("storage_ref");
    expect(JSON.stringify(projection)).not.toContain("signed_url");
    expect(projection.next_action).toBeNull();
  });

  it("九动作只认显式 allowed：unknown/denied/restricted 一律不可消费，只有带证据的 allowed 才标记录决定", () => {
    const rights = projectSourceRights(registration.rights_by_action, registration.rights_evidence);
    expect(rights.actions.map((a) => a.action)).toEqual([
      "access_view", "machine_read", "retain", "download", "quote", "display", "adapt", "redistribute", "external_processing",
    ]);
    const byAction = Object.fromEntries(rights.actions.map((a) => [a.action, a]));
    expect(byAction.access_view).toEqual({ action: "access_view", disposition: "allowed", allowed: true, evidence_recorded: true });
    expect(byAction.machine_read).toEqual({ action: "machine_read", disposition: "unknown", allowed: false, evidence_recorded: false });
    expect(byAction.download).toEqual({ action: "download", disposition: "denied", allowed: false, evidence_recorded: false });
    expect(byAction.retain).toEqual({ action: "retain", disposition: "restricted", allowed: false, evidence_recorded: false });
    expect(byAction.quote.disposition).toBe("unknown");
    expect(rights.allowed_actions).toEqual(["access_view"]);
    expect(rights.blocked_actions).toHaveLength(8);
    expect(rights.note).toBe(SOURCE_PREVIEW_RIGHTS_NOTE);
    // 无证据的 allowed 不能标记录决定；无 rights 投影一律 unknown 并记 issue。
    const noEvidence = projectSourceRights({ access_view: "allowed" }, {});
    expect(noEvidence.actions.find((a) => a.action === "access_view")).toMatchObject({ allowed: true, evidence_recorded: false });
    const missing = projectSourceRights(undefined, undefined);
    expect(missing.allowed_actions).toEqual([]);
    expect(missing.actions.every((a) => a.disposition === "unknown" && !a.allowed)).toBe(true);
    expect(missing.issues.some((i) => i.code === "rights_projection_missing")).toBe(true);
  });

  it("定位只保留非敏感标量并截断；未绑定或任一绑定字段不符一律 UNBOUND 且给出下一步", () => {
    expect(projectSourceLocator({ a: "x".repeat(400), nested: { k: 1 }, n: 1.5, ok: true, token: "t", bucket: "b" }))
      .toEqual({ fields: [{ key: "a", value: "x".repeat(300) }, { key: "n", value: 1.5 }, { key: "ok", value: true }], verified: true });
    expect(projectSourceLocator("not-an-object")).toEqual({ fields: [], verified: false });
    for (const registrationVariant of [
      null, undefined,
      { ...registration, sha256: "d".repeat(64) },
      { ...registration, asset_revision_id: VER },
      { ...registration, project_id: VER },
      { ...registration, byte_size: 99 },
      { ...registration, content_type: "image/jpeg" },
      { ...registration, source_version_id: "not-a-uuid" },
    ]) {
      const unbound = projectOriginalRegistration(original, registrationVariant, ID);
      expect(unbound.registration_state).toBe("UNBOUND");
      expect(unbound.source).toBeNull();
      expect(unbound.registration_receipt).toBeNull();
      expect(unbound.next_action).toBe(SOURCE_UNBOUND_NEXT_ACTION);
      expect(unbound.rights.allowed_actions).toEqual([]);
    }
  });

  it("清单接口附带来源元数据/定位/权利/回执投影，同时仍不泄露存储键或字节", async () => {
    state.list.mockResolvedValue([{ ...original }]);
    const response = await GET(new Request("http://test.invalid/api/studio/attachments?project_id=" + ID));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    const body = await response.json();
    expect(body.originals[0]).toMatchObject({
      registration_state: "BOUND", source_version_id: VER,
      source: { provider: "shanghai-library", title: "青浦县志" },
      locator: [{ key: "catalog_no", value: "QP-0042" }, { key: "page", value: 12 }],
      registration_receipt: { bound: true, matches_original: true },
      next_action: null,
    });
    expect(body.originals[0].rights.allowed_actions).toEqual(["access_view"]);
    expect(JSON.stringify(body)).not.toContain("NEVER_LEAK");
    expect(JSON.stringify(body)).not.toContain("private original");
    expect(state.download).not.toHaveBeenCalled();
  });

  it("未绑定原件的清单投影如实标 UNBOUND 并给出补全来源登记的下一步", async () => {
    state.registration.mockRejectedValue(new Error("PRIVATE_SOURCE_REGISTRATION_NOT_BOUND"));
    const response = await GET(new Request("http://test.invalid/api/studio/attachments?project_id=" + ID));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.originals[0]).toMatchObject({
      registration_state: "UNBOUND", source: null, registration_receipt: null,
      next_action: SOURCE_UNBOUND_NEXT_ACTION,
    });
    expect(body.originals[0].rights.allowed_actions).toEqual([]);
  });
});

describe("STD-R08 原件读取与定位预览（逐请求权利 + 精确修订，不写 ReadUnit）", () => {
  it("未绑定不得预览字节；access_view 未显式允许不返回字节；允许但类型不支持内联仍说明原因", () => {
    const unbound = evaluateOriginalPreview(original, null, ID);
    expect(unbound).toMatchObject({ access_view_allowed: false, bytes_preview_allowed: false, reason: "SOURCE_NOT_BOUND", read_unit_written: false });
    const unknownRights = evaluateOriginalPreview(original, { ...registration, rights_by_action: {} }, ID);
    expect(unknownRights).toMatchObject({ access_view_allowed: false, bytes_preview_allowed: false, reason: "SOURCE_ACCESS_VIEW_NOT_ALLOWED", read_unit_written: false });
    const allowedText = evaluateOriginalPreview(original, registration, ID);
    expect(allowedText).toMatchObject({ access_view_allowed: true, inline_preview_supported: true, bytes_preview_allowed: true, reason: null, read_unit_written: false });
    const allowedPdf = evaluateOriginalPreview({ ...original, content_type: "application/pdf" }, { ...registration, content_type: "application/pdf" }, ID);
    expect(allowedPdf).toMatchObject({ access_view_allowed: true, inline_preview_supported: false, bytes_preview_allowed: false, reason: "INLINE_PREVIEW_UNSUPPORTED", read_unit_written: false });
    // 精确修订变更（绑定仍指向旧 revision）→ UNBOUND，不越权沿用旧绑定。
    const moved = evaluateOriginalPreview({ ...original, asset_revision_id: VER }, registration, ID);
    expect(moved.projection.registration_state).toBe("UNBOUND");
    expect(moved.bytes_preview_allowed).toBe(false);
  });

  it("预览元数据返回定位、精确修订与权利判定，且不读取字节；未登录/关闭开关/非法 ID/不存在均失败关闭", async () => {
    const response = await GET(new Request(`http://test.invalid/api/studio/attachments?original_id=${ID}&preview=1`));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    const body = await response.json();
    expect(body.preview).toMatchObject({
      original_id: ID, registration_state: "BOUND", access_view_allowed: true,
      inline_preview_supported: true, bytes_preview_allowed: true, read_unit_written: false,
      locator: [{ key: "catalog_no", value: "QP-0042" }, { key: "page", value: 12 }],
    });
    expect(body.preview.registration_receipt).toMatchObject({ asset_revision_id: ID, matches_original: true });
    expect(JSON.stringify(body)).not.toContain("NEVER_LEAK");
    expect(state.download).not.toHaveBeenCalled();

    state.session.mockResolvedValueOnce(null);
    expect((await GET(new Request(`http://test.invalid/api/studio/attachments?original_id=${ID}&preview=1`))).status).toBe(401);
    vi.stubEnv("MOHEN_PRIVATE_ORIGINAL_UPLOAD_ENABLED", "false");
    expect((await GET(new Request(`http://test.invalid/api/studio/attachments?original_id=${ID}&preview=1`))).status).toBe(503);
    vi.stubEnv("MOHEN_PRIVATE_ORIGINAL_UPLOAD_ENABLED", "true");
    expect((await GET(new Request("http://test.invalid/api/studio/attachments?original_id=bad&preview=1"))).status).toBe(400);
    state.getStored.mockResolvedValueOnce(null);
    expect((await GET(new Request(`http://test.invalid/api/studio/attachments?original_id=${ID}&preview=1`))).status).toBe(404);
  });

  it("字节预览仅在 access_view 显式允许且类型可内联时返回；否则 403 且完全不调用下载", async () => {
    const deniedResponse = await GET(new Request(`http://test.invalid/api/studio/attachments?original_id=${ID}&preview=1&bytes=1`));
    expect(deniedResponse.status).toBe(200);
    expect(deniedResponse.headers.get("content-type")).toBe("text/plain");
    expect(deniedResponse.headers.get("x-content-type-options")).toBe("nosniff");
    expect(deniedResponse.headers.get("content-disposition")).toBe('inline; filename="original-preview"');
    expect(deniedResponse.headers.get("content-security-policy")).toContain("sandbox");
    expect(deniedResponse.headers.get("cache-control")).toBe("no-store");
    expect(await deniedResponse.text()).toBe("private original");
    expect(state.download).toHaveBeenCalledTimes(1);

    state.download.mockClear();
    state.registration.mockResolvedValue({ ...registration, rights_by_action: { machine_read: "allowed" } });
    const unknown = await GET(new Request(`http://test.invalid/api/studio/attachments?original_id=${ID}&preview=1&bytes=1`));
    expect(unknown.status).toBe(403);
    const unknownBody = await unknown.json();
    expect(unknownBody).toMatchObject({ ok: false, reason: "SOURCE_ACCESS_VIEW_NOT_ALLOWED" });
    expect(unknownBody.preview).toMatchObject({ access_view_allowed: false, read_unit_written: false });
    expect(state.download).not.toHaveBeenCalled();

    state.registration.mockResolvedValue({ ...registration, content_type: "application/pdf" });
    state.getStored.mockResolvedValue({ ...original, content_type: "application/pdf" });
    const pdf = await GET(new Request(`http://test.invalid/api/studio/attachments?original_id=${ID}&preview=1&bytes=1`));
    expect(pdf.status).toBe(403);
    expect((await pdf.json()).reason).toBe("INLINE_PREVIEW_UNSUPPORTED");
    expect(state.download).not.toHaveBeenCalled();

    state.registration.mockResolvedValue(registration);
    state.getStored.mockResolvedValue(original);
    state.registration.mockRejectedValue(new Error("PRIVATE_SOURCE_REGISTRATION_NOT_BOUND"));
    const unbound = await GET(new Request(`http://test.invalid/api/studio/attachments?original_id=${ID}&preview=1&bytes=1`));
    expect(unbound.status).toBe(403);
    expect((await unbound.json()).reason).toBe("SOURCE_NOT_BOUND");
    expect(state.download).not.toHaveBeenCalled();
  });

  it("读取字节二次校验哈希与长度；不一致按完整性失败关闭", async () => {
    state.download.mockResolvedValueOnce({ record: { content_type: "text/plain" }, bytes: Buffer.from("tampered bytes!!") });
    const response = await GET(new Request(`http://test.invalid/api/studio/attachments?original_id=${ID}&preview=1&bytes=1`));
    expect(response.status).toBe(409);
    expect((await response.json()).reason).toBe("preview_integrity_failed");
  });
});

describe("STD-R02 / STD-R12 界面接线（源码约束）", () => {
  it("只读检索界面呈现正式知识截断提示（仅补界面，不复用截断当全量）", () => {
    const source = base();
    expect(source).toContain("project_formal?.truncated === true");
    expect(source).toContain("正式知识结果已截断");
    expect(source).toContain("不代表当前项目全部正式知识");
  });

  it("资产抽屉提供版本历史与使用记录回查：空记录与加载失败分开，旧修订只取该修订使用事件", () => {
    const source = base();
    expect(source).toContain("版本历史与使用记录");
    expect(source).toContain('historyParams.set("history","1")');
    expect(source).toContain('eventParams.set("use_events","1")');
    expect(source).toContain("版本历史读取失败（可能已撤权或当前不可见），未展示任何历史详情。");
    expect(source).toContain("使用记录读取失败（可能已撤权或当前不可见），未展示任何使用详情。");
    expect(source).toContain("该修订暂无实际使用事件（空记录不等于可使用许可）。");
    expect(source).toContain("已选旧修订");
    expect(source).toContain("不返回新版来源或私有详情");
  });

  it("来源登记与定位预览界面接线：显示九动作权利、登记回执、UNBOUND 下一步与只读 ReadUnit 声明", () => {
    const source = base();
    expect(source).toContain("来源登记、定位与权利回执（WP-G1-05）");
    expect(source).toContain("原件读取与定位预览（只读）");
    expect(source).toContain("查看原件内联预览");
    expect(source).toContain("未绑定不得签发可用证据，不越 G0");
    expect(source).toContain("ReadUnit 未写（只读草稿）");
    expect(source).toContain("（不可消费）");
    expect(source).toContain("&preview=1");
    expect(source).toContain("&preview=1&bytes=1");
  });
});
