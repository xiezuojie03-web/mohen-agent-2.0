import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  buildWatchCanonicalHref,
  buildWatchHandoffOrigin,
  buildWatchOriginVerification,
  buildWatchExploreEntryHref,
  parseWatchHandoffOrigin,
  parseWatchOriginVerification,
  requestWatchSessionReturn,
  startWatchExploreHandoff,
} from "../../apps/web/lib/watch-explore-handoff";
import type { WatchHandoffOrigin } from "../../apps/web/lib/watch-explore-handoff";
import {
  PERSONAL_BEHAVIOR_CONTRACTS,
  derivePersonalBehaviorWiring,
} from "../../apps/web/lib/personal-behavior-contract";

// STC-06 Batch-19（WP-G3-05 / WP-G3-04）：WAT-012 B 线 C-03 局部定点接通 +
// WAT-013 追溯限制与 WAT-014/015/016/018、XWK-009 C-05 DEFER 安全禁用验证。全部 mock 内存执行，不连真实库。

const db = vi.hoisted(() => ({ queryRows: vi.fn(), queryValue: vi.fn(), run: vi.fn() }));
vi.mock("../../packages/data-access/src/index.mjs", () => db);

const pubMock = vi.hoisted(() => ({ listWatchEligible: vi.fn() }));
vi.mock("../../apps/web/lib/publication", () => ({ listWatchEligible: pubMock.listWatchEligible }));

const sessionMock = vi.hoisted(() => ({ getSession: vi.fn(), isOperatorSession: vi.fn() }));
vi.mock("../../apps/web/lib/session", () => sessionMock);

const ownershipMock = vi.hoisted(() => ({ isOwnedBy: vi.fn(), canAccess: vi.fn(), getOwner: vi.fn() }));
vi.mock("../../apps/web/lib/ownership", () => ownershipMock);

import { POST as createSessionPost } from "../../apps/web/app/api/explore/sessions/route";
import { GET as getSessionRoute } from "../../apps/web/app/api/explore/sessions/[id]/route";
import { POST as returnSessionPost } from "../../apps/web/app/api/explore/sessions/[id]/return/route";

const WORK_ID = "b7334ac0-aa67-46f3-ad09-763bfc17ed66";
const REV_ID = "98030499-0a89-4176-b0a2-091b815543a8";
const REV2_ID = "11111111-2222-4333-8444-555555555555";
const SESSION_ID = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
const OWNER_ID = "270bcecf-9bfb-4865-9432-a0ac9db8df75";
const PEER_ID = "380d9eef-a0c5-4977-b5be-b17881ec96e7";

const eligibleWork = (overrides: Record<string, unknown> = {}) => ({
  work_id: WORK_ID,
  revision_id: REV_ID,
  title: "先立一份可证实清单",
  content: JSON.stringify({ beats: [{ title: "b0" }, { title: "b1" }, { title: "b2" }, { title: "b3" }] }),
  ...overrides,
});

function validOriginInput(chapter = 2) {
  return buildWatchHandoffOrigin({
    workId: WORK_ID,
    revisionId: REV_ID,
    chapter,
    beatCount: 4,
    directorTimecodeMs: 17000,
  });
}

function mustOrigin(chapter = 2): WatchHandoffOrigin {
  const built = validOriginInput(chapter);
  if (!built.ok) throw new Error(built.reason);
  return built.origin;
}

function jsonRequest(url: string, body: unknown, method = "POST"): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  db.queryRows.mockReset();
  db.queryValue.mockReset();
  db.run.mockReset();
  pubMock.listWatchEligible.mockReset();
  sessionMock.getSession.mockReset();
  sessionMock.isOperatorSession.mockReset();
  ownershipMock.isOwnedBy.mockReset();
  ownershipMock.canAccess.mockReset();
  sessionMock.isOperatorSession.mockReturnValue(false);
  pubMock.listWatchEligible.mockResolvedValue([eligibleWork()]);
  db.queryValue.mockResolvedValue(SESSION_ID);
  db.run.mockResolvedValue(undefined);
});

describe("WAT-012 纯契约：精确 WorkRevision、安全 ReturnAnchor 与失败关闭", () => {
  it("构造精确 origin 快照：canonical return_anchor、handoff_key 与导演时码，拒绝 DemoRef", () => {
    const built = validOriginInput(2);
    expect(built.ok).toBe(true);
    if (!built.ok) return;
    expect(built.origin).toMatchObject({
      schemaVersion: 1,
      sourceSurface: "WATCH",
      work_id: WORK_ID,
      revision_id: REV_ID,
      chapter: 2,
      chapterRef: "2",
      return_anchor: buildWatchCanonicalHref(WORK_ID, REV_ID, 2),
      director_timecode_ms: 17000,
    });
    expect(parseWatchHandoffOrigin(built.origin).ok).toBe(true);

    const demoRef = buildWatchHandoffOrigin({ workId: "demo:work/jinze-bridges-chronicle", revisionId: "demo:revision/3", chapter: 0, beatCount: 4 });
    expect(demoRef.ok).toBe(false);
  });

  it("拒绝越界章节、负时码、外域/前缀混淆/控制字符/超 512 锚点及 work/revision 不一致锚点", () => {
    expect(buildWatchHandoffOrigin({ workId: WORK_ID, revisionId: REV_ID, chapter: 4, beatCount: 4 }).ok).toBe(false);
    expect(buildWatchHandoffOrigin({ workId: WORK_ID, revisionId: REV_ID, chapter: 1, beatCount: 0 }).ok).toBe(false);
    expect(buildWatchHandoffOrigin({ workId: WORK_ID, revisionId: REV_ID, chapter: 1, beatCount: 4, directorTimecodeMs: -1 }).ok).toBe(false);
    for (const bad of [
      "https://evil.example/watch",
      "//evil.example/watch",
      "/watching?work=" + WORK_ID,
      "/studio",
      "/\\evil",
      "/watch\n?x=1",
      "/watch?" + "a".repeat(520),
    ]) {
      expect(buildWatchHandoffOrigin({ workId: WORK_ID, revisionId: REV_ID, chapter: 1, beatCount: 4, returnAnchor: bad }).ok).toBe(false);
    }
    expect(buildWatchHandoffOrigin({
      workId: WORK_ID, revisionId: REV_ID, chapter: 1, beatCount: 4,
      returnAnchor: `/watch?work=${REV2_ID}&revision=${REV_ID}&chapter=1`,
    }).ok).toBe(false);
  });

  it("资格重核区分精确修订通过、Revision 推进（不自动切新修订）、撤权与章节不存在", () => {
    const origin = mustOrigin(2);
    const pass = buildWatchOriginVerification({ sessionId: SESSION_ID, archived: false, originRaw: origin, eligibleWorks: [eligibleWork()] });
    expect(pass.eligible).toBe(true);
    expect(pass.status).toBe("ORIGIN_VERIFIED");
    expect(pass.watch_href).toBe(`/watch?work=${WORK_ID}&revision=${REV_ID}&chapter=2`);

    const superseded = buildWatchOriginVerification({ sessionId: SESSION_ID, originRaw: origin, eligibleWorks: [eligibleWork({ revision_id: REV2_ID })] });
    expect(superseded.eligible).toBe(false);
    expect(superseded.status).toBe("REVISION_SUPERSEDED");
    expect(superseded.watch_href).toBeNull();

    const revoked = buildWatchOriginVerification({ sessionId: SESSION_ID, originRaw: origin, eligibleWorks: [] });
    expect(revoked.eligible).toBe(false);
    expect(revoked.status).toBe("SOURCE_REVOKED_OR_UNQUALIFIED");
    expect(revoked.receipt.status).toBe("REJECTED");
    expect(revoked.watch_href).toBeNull();

    const shortBeats = eligibleWork({ content: JSON.stringify({ beats: [{ title: "only" }] }) });
    expect(verifyOriginStatus(origin, [shortBeats])).toBe("CHAPTER_INVALID");
  });

  it("归档会话或旧版缺 revision 快照一律不可恢复且不调用资格猜测", () => {
    const origin = mustOrigin(1);
    expect(buildWatchOriginVerification({ sessionId: SESSION_ID, archived: true, originRaw: origin, eligibleWorks: [eligibleWork()] }).status).toBe("SESSION_ARCHIVED");
    expect(buildWatchOriginVerification({ sessionId: SESSION_ID, archived: false, originRaw: { work_id: WORK_ID, chapter: 1 }, eligibleWorks: [eligibleWork()] }).status).toBe("ORIGIN_INVALID_OR_UNSUPPORTED");
  });

  it("客户端白名单解析防篡改：伪造 eligible 或错 work_href 不被采纳，丢弃额外私有字段", () => {
    const tampered = parseWatchOriginVerification({
      origin_verification: {
        checked: true, sourceSurface: "WATCH", sessionId: SESSION_ID, eligible: true, status: "ORIGIN_VERIFIED",
        work_id: WORK_ID, revision_id: REV_ID, chapter: 2,
        watch_href: `/watch?work=${REV2_ID}&revision=${REV2_ID}&chapter=0`,
        title: "伪标题",
      },
    });
    expect(tampered).not.toBeNull();
    expect(tampered!.eligible).toBe(false);
    expect(tampered!.watch_href).toBeNull();

    const okView = parseWatchOriginVerification({
      origin_verification: {
        checked: true, sourceSurface: "WATCH", sessionId: SESSION_ID, eligible: true, origin_available: true,
        status: "ORIGIN_VERIFIED", work_id: WORK_ID, revision_id: REV_ID, chapter: 2,
        return_anchor: `/watch?work=${WORK_ID}&revision=${REV_ID}&chapter=2`,
        watch_href: `/watch?work=${WORK_ID}&revision=${REV_ID}&chapter=2`, title: "真实作品",
      },
      session: { owner_user_id: PEER_ID },
    });
    expect(okView?.eligible).toBe(true);
    expect(JSON.stringify(okView)).not.toContain(PEER_ID);
    expect(JSON.stringify(okView)).not.toContain("owner_user_id");
  });

  function verifyOriginStatus(origin: Parameters<typeof buildWatchOriginVerification>[0]["originRaw"], works: Array<ReturnType<typeof eligibleWork>>) {
    return buildWatchOriginVerification({ sessionId: SESSION_ID, originRaw: origin, eligibleWorks: works }).status;
  }
});

describe("服务端路由运行时：POST 创建（重核 + 白名单持久化 + 幂等）", () => {
  it("匿名 401，零资格查询与零写入", async () => {
    sessionMock.getSession.mockResolvedValue(null);
    const res = await createSessionPost(jsonRequest("http://test/api/explore/sessions", { origin: mustOrigin(2) }));
    expect(res.status).toBe(401);
    expect(pubMock.listWatchEligible).not.toHaveBeenCalled();
    expect(db.run).not.toHaveBeenCalled();
  });

  it("合法 WATCH 交入写入白名单 origin_snapshot（剥离夹带私有字段），记录回执", async () => {
    sessionMock.getSession.mockResolvedValue({ uid: OWNER_ID, r: [] });
    db.queryRows.mockResolvedValue([]);
    const originWithExtras = { ...mustOrigin(2), playhead: 2, private_notes: "私有正文", owner_user_id: PEER_ID };
    const res = await createSessionPost(jsonRequest("http://test/api/explore/sessions", { intent: "继续探索", origin: originWithExtras }));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.replayed).toBe(false);
    expect(json.receipt).toBe("WATCH_HANDOFF_RECORDED");
    expect(json.session_id).toBe(SESSION_ID);
    expect(db.run).toHaveBeenCalledTimes(1);
    const persisted = JSON.parse(String(db.run.mock.calls[0][1].origin));
    expect(persisted.work_id).toBe(WORK_ID);
    expect(persisted.revision_id).toBe(REV_ID);
    expect(JSON.stringify(persisted)).not.toContain("playhead");
    expect(JSON.stringify(persisted)).not.toContain("private_notes");
    expect(JSON.stringify(persisted)).not.toContain("owner_user_id");
  });

  it("相同来源快照重复点击幂等命中本人未归档会话：replayed=true 且不重复 INSERT", async () => {
    sessionMock.getSession.mockResolvedValue({ uid: OWNER_ID, r: [] });
    db.queryRows.mockResolvedValue([{ session_id: SESSION_ID }]);
    const res = await createSessionPost(jsonRequest("http://test/api/explore/sessions", { origin: mustOrigin(2) }));
    const json = await res.json();
    expect(json.replayed).toBe(true);
    expect(json.session_id).toBe(SESSION_ID);
    expect(json.receipt).toBe("WATCH_HANDOFF_REPLAYED");
    expect(db.queryRows.mock.calls[0][1].owner).toBe(OWNER_ID);
    expect(db.run).not.toHaveBeenCalled();
    expect(db.queryValue).not.toHaveBeenCalled();
  });

  it("修订推进/撤权/越界章节/非 WATCH origin 均失败关闭且不 INSERT", async () => {
    sessionMock.getSession.mockResolvedValue({ uid: OWNER_ID, r: [] });
    pubMock.listWatchEligible.mockResolvedValueOnce([eligibleWork({ revision_id: REV2_ID })]);
    const r1 = await createSessionPost(jsonRequest("http://test/api/explore/sessions", { origin: mustOrigin(2) }));
    expect(r1.status).toBe(409);
    expect((await r1.json()).reason).toBe("REVISION_SUPERSEDED");

    const r2 = await createSessionPost(jsonRequest("http://test/api/explore/sessions", { origin: { ...mustOrigin(2), chapter: 99 } }));
    expect(r2.status).toBe(409);
    expect((await r2.json()).reason).toBe("CHAPTER_INVALID");

    const r3 = await createSessionPost(jsonRequest("http://test/api/explore/sessions", { origin: { work_id: WORK_ID, chapter: 1 } }));
    expect(r3.status).toBe(422);

    expect(db.run).not.toHaveBeenCalled();
  });
});

describe("服务端路由运行时：GET origin_verification 与 POST /return（真实 guardRoute ownerOnly）", () => {
  it("GET 对本人 WATCH 会话附加服务端重核 origin_verification", async () => {
    sessionMock.getSession.mockResolvedValue({ uid: OWNER_ID, r: [] });
    ownershipMock.isOwnedBy.mockResolvedValue(true);
    db.queryRows.mockResolvedValue([{
      session_id: SESSION_ID, intent: "q", title: null, archived: false,
      origin_snapshot: mustOrigin(2), created_at: "2026-12-24T00:00:00Z",
    }]);
    const res = await getSessionRoute(new Request("http://test/api/explore/sessions/" + SESSION_ID), { params: Promise.resolve({ id: SESSION_ID }) });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.session.session_id).toBe(SESSION_ID);
    expect(json.origin_verification.status).toBe("ORIGIN_VERIFIED");
    expect(json.origin_verification.eligible).toBe(true);
    expect(json.origin_verification.watch_href).toContain(`chapter=2`);
  });

  it("GET 空 {} 快照不触发 listWatchEligible，origin_verification 为 null", async () => {
    sessionMock.getSession.mockResolvedValue({ uid: OWNER_ID, r: [] });
    ownershipMock.isOwnedBy.mockResolvedValue(true);
    db.queryRows.mockResolvedValue([{ session_id: SESSION_ID, intent: "q", title: null, archived: false, origin_snapshot: {} }]);
    const res = await getSessionRoute(new Request("http://test/api/explore/sessions/" + SESSION_ID), { params: Promise.resolve({ id: SESSION_ID }) });
    expect((await res.json()).origin_verification).toBeNull();
    expect(pubMock.listWatchEligible).not.toHaveBeenCalled();
  });

  it("return：匿名 401、异主/Operator 403（ownerOnly 无绕过且不读快照）", async () => {
    sessionMock.getSession.mockResolvedValue(null);
    const anon = await returnSessionPost(new Request("http://test"), { params: Promise.resolve({ id: SESSION_ID }) });
    expect(anon.status).toBe(401);

    sessionMock.getSession.mockResolvedValue({ uid: PEER_ID, r: ["operator"] });
    sessionMock.isOperatorSession.mockReturnValue(true);
    ownershipMock.isOwnedBy.mockResolvedValue(false);
    const foreign = await returnSessionPost(new Request("http://test"), { params: Promise.resolve({ id: SESSION_ID }) });
    expect(foreign.status).toBe(403);
    expect(ownershipMock.canAccess).not.toHaveBeenCalled();
    expect(db.queryRows).not.toHaveBeenCalled();
    expect(pubMock.listWatchEligible).not.toHaveBeenCalled();
  });

  it("return：本人 + 未归档 + 当前精确修订合格 → RESTORE_READY 精确 work/revision/chapter 与回执", async () => {
    sessionMock.getSession.mockResolvedValue({ uid: OWNER_ID, r: [] });
    ownershipMock.isOwnedBy.mockResolvedValue(true);
    db.queryRows.mockResolvedValue([{ origin_snapshot: JSON.stringify(mustOrigin(2)), archived: false }]);
    const res = await returnSessionPost(new Request("http://test"), { params: Promise.resolve({ id: SESSION_ID }) });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.origin_available).toBe(true);
    expect(json.status).toBe("RESTORE_READY");
    expect(json.origin).toEqual({
      work_id: WORK_ID, revision_id: REV_ID, chapter: 2, return_anchor: buildWatchCanonicalHref(WORK_ID, REV_ID, 2),
    });
    expect(json.watch_href).toBe(buildWatchCanonicalHref(WORK_ID, REV_ID, 2));
    expect(json.receipt.status).toBe("ORIGIN_VERIFIED");
  });

  it("return：撤权/Revision 推进/会话归档/缺 revision 旧快照全部拒绝恢复且不返回 watch_href", async () => {
    sessionMock.getSession.mockResolvedValue({ uid: OWNER_ID, r: [] });
    ownershipMock.isOwnedBy.mockResolvedValue(true);

    db.queryRows.mockResolvedValue([{ origin_snapshot: JSON.stringify(mustOrigin(2)), archived: false }]);
    pubMock.listWatchEligible.mockResolvedValueOnce([]); // 撤回/消费资格失效
    const j1 = await (await returnSessionPost(new Request("http://test"), { params: Promise.resolve({ id: SESSION_ID }) })).json();
    expect(j1.origin_available).toBe(false);
    expect(j1.status).toBe("SOURCE_REVOKED_OR_UNQUALIFIED");
    expect(j1.watch_href).toBeNull();
    expect(j1.origin).toBeNull();

    pubMock.listWatchEligible.mockResolvedValueOnce([eligibleWork({ revision_id: REV2_ID })]); // Revision 推进
    const j2 = await (await returnSessionPost(new Request("http://test"), { params: Promise.resolve({ id: SESSION_ID }) })).json();
    expect(j2.status).toBe("REVISION_SUPERSEDED");
    expect(j2.watch_href).toBeNull();

    db.queryRows.mockResolvedValueOnce([{ origin_snapshot: JSON.stringify(mustOrigin(2)), archived: true }]); // 归档
    const j3 = await (await returnSessionPost(new Request("http://test"), { params: Promise.resolve({ id: SESSION_ID }) })).json();
    expect(j3.status).toBe("SESSION_ARCHIVED");
    expect(j3.watch_href).toBeNull();

    db.queryRows.mockResolvedValueOnce([{ origin_snapshot: { work_id: WORK_ID }, archived: false }]); // 旧快照无精确 revision
    const j4 = await (await returnSessionPost(new Request("http://test"), { params: Promise.resolve({ id: SESSION_ID }) })).json();
    expect(j4.status).toBe("ORIGIN_INVALID_OR_UNSUPPORTED");
    expect(j4.watch_href).toBeNull();
  });
});

describe("客户端请求辅助与回执校验", () => {
  it("startWatchExploreHandoff 生成带 session_id 的 EXP 深链并处理 401/409", async () => {
    const okFetch = vi.fn(async () => new Response(JSON.stringify({ ok: true, session_id: SESSION_ID, replayed: true }), { status: 200 }));
    const ok = await startWatchExploreHandoff({ workId: WORK_ID, revisionId: REV_ID, chapter: 2, beatCount: 4, intent: "测试" }, okFetch);
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.replayed).toBe(true);
      const u = new URL("https://example.test" + ok.href);
      expect(u.pathname).toBe("/explore");
      expect(u.searchParams.get("from")).toBe("watch");
      expect(u.searchParams.get("session_id")).toBe(SESSION_ID);
      expect(u.searchParams.get("object")).toBe(WORK_ID);
      expect(u.searchParams.get("objectType")).toBe("work");
      expect(u.searchParams.get("chapter")).toBe("2");
    }

    const unauth = await startWatchExploreHandoff({ workId: WORK_ID, revisionId: REV_ID, chapter: 2, beatCount: 4 }, vi.fn(async () => new Response(JSON.stringify({ ok: false, reason: "login_required" }), { status: 401 })));
    expect(unauth).toMatchObject({ ok: false, code: "login_required" });

    const conflict = await startWatchExploreHandoff({ workId: WORK_ID, revisionId: REV_ID, chapter: 2, beatCount: 4 }, vi.fn(async () => new Response(JSON.stringify({ ok: false, reason: "REVISION_SUPERSEDED", detail: "修订已推进" }), { status: 409 })));
    expect(conflict.ok).toBe(false);
    if (!conflict.ok) expect(conflict.message).toContain("修订已推进");
  });

  it("requestWatchSessionReturn 仅接受服务端 RESTORE_READY 且安全 /watch 地址，拒绝伪造外链", async () => {
    const good = await requestWatchSessionReturn(SESSION_ID, vi.fn(async () => new Response(JSON.stringify({
      ok: true, origin_available: true, status: "RESTORE_READY", watch_href: buildWatchCanonicalHref(WORK_ID, REV_ID, 2),
    }), { status: 200 })));
    expect(good).toEqual({ ok: true, watchHref: buildWatchCanonicalHref(WORK_ID, REV_ID, 2) });

    for (const badHref of ["https://evil.example/watch", "//evil.example", "/studio?work=" + WORK_ID, "/watching?x=1"]) {
      const res = await requestWatchSessionReturn(SESSION_ID, vi.fn(async () => new Response(JSON.stringify({
        ok: true, origin_available: true, status: "RESTORE_READY", watch_href: badHref,
      }), { status: 200 })));
      expect(res.ok).toBe(false);
    }

    const revoked = await requestWatchSessionReturn(SESSION_ID, vi.fn(async () => new Response(JSON.stringify({
      ok: true, origin_available: false, status: "SOURCE_REVOKED_OR_UNQUALIFIED", reason: "已撤回", watch_href: null,
    }), { status: 200 })));
    expect(revoked.ok).toBe(false);
    if (!revoked.ok) expect(revoked.status).toBe("SOURCE_REVOKED_OR_UNQUALIFIED");
  });

  it("EXP 深链长度受控且 watch-entry 能解析全部目标参数", async () => {
    const built = mustOrigin(2);
    const href = buildWatchExploreEntryHref(built, SESSION_ID);
    const { parseWatchEntry } = await import("../../apps/web/lib/watch-entry");
    const u = new URL("https://example.test" + href);
    const entry = parseWatchEntry(Object.fromEntries(u.searchParams.entries()));
    // EXP 页面侧消费 from=watch/object/revision/chapter/return；WATCH 返回地址由 return_href 解析。
    expect(entry.returnAnchor).toBe(built.return_anchor);
    expect(href.length).toBeLessThan(512);
  });
});

describe("C-05 / WAT-013 / WAT-014/015/016/018 / XWK-009 未解除边界", () => {
  it("C-05 Personal 行为契约全部 NOT_CONNECTED 且默认 DENY，三服务缺一即不接通", () => {
    for (const item of PERSONAL_BEHAVIOR_CONTRACTS) {
      expect(item.watchEndpoint).toBe("NOT_CONNECTED");
      expect(item.grantSemantics).toBe("PERSONAL_DATA_GRANT_DEFAULT_DENY");
    }
    expect(derivePersonalBehaviorWiring({ personalServiceConnected: true, grantServiceConnected: true, watchEndpointConnected: false })).toMatchObject({ connected: false, watchEndpoint: "NOT_CONNECTED" });
    expect(derivePersonalBehaviorWiring({ personalServiceConnected: false, grantServiceConnected: true, watchEndpointConnected: true })).toMatchObject({ connected: false, watchEndpoint: "NOT_CONNECTED" });
  });

  it("Demo WATCH 个人行为仍只写 Demo 本地仓储（零 /api/personal），WAT-013 无新增起源锚点表/API", () => {
    const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
    const read = (rel: string) => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");
    expect(read("apps/web/app/watch/WatchDemoGallery.tsx")).not.toMatch(/\/api\/personal/);
    const handoffSrc = read("apps/web/lib/watch-explore-handoff.ts");
    // 复用 origin_snapshot，不新建第二 OriginSnapshot 表/起源锚点写入 API（WAT-013 第 7 类追溯不增项）。
    expect(handoffSrc).not.toMatch(/origin_anchors?|watch_explore_handoff_events/);
    expect(handoffSrc).not.toMatch(/insert\s+into/i);
  });
});
