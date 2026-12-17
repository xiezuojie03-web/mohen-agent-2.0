// STC-06 真实跨面旅程与 R 项回归（生产环境真实 HTTP，不使用 Fixture/Mock）。
//
// 做什么：
//   1) 以专用真实测试账户 stc06.qa@mohen.test 调用生产 /api/auth/login 获取真实会话；
//   2) 依次走六条跨面旅程与 R-01—R-13 可覆盖部分，逐步骤记录真实请求、状态码、对象 ID 与判定；
//   3) 输出证据 JSON 供验收报告引用。
// 不做什么：不修改既有真实业务记录；不改生产 DB/Schema/RLS/GRANT/Storage/Runtime；
//           不把未执行的步骤写成 PASS（未跑 = NOT_RUN，证据不足 = NOT_VERIFIED，授权门 = HOLD）。
//
// 用法：
//   node scripts/stc06-acceptance-journey.mjs [--base https://mohen-agent-2-0.vercel.app] [--out <json>]
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ARGS = process.argv.slice(2);
const arg = (name, fallback = null) => {
  const i = ARGS.indexOf(`--${name}`);
  return i >= 0 ? ARGS[i + 1] : fallback;
};
const BASE = (arg("base") ?? process.env.MOHEN_ACCEPTANCE_BASE ?? "https://mohen-agent-2-0.vercel.app").replace(/\/$/, "");
const STAMP = new Date().toISOString().replace(/[-:.Z]/g, "").slice(0, 14);
const OUT = path.resolve(arg("out", path.join(ROOT, "tasks", "results", "MAB", `STC06_ACCEPTANCE_JOURNEY_EVIDENCE_${STAMP}.json`)));
// typed ref 只接受服务端已注册的 work_revision（personal.typed_ref_registry 当前仅登记该类型），
// 因此跨面个人对象必须绑定一个真实存在的作品修订；由调用方从生产只读核验得到。
const WORK_ID = arg("work-id", null);
const REVISION_ID = arg("revision-id", null);

const secret = name => fs.readFileSync(path.join(ROOT, ".secrets", name), "utf8").trim();
const qaText = fs.readFileSync(path.join(ROOT, ".secrets", "qa-account.txt"), "utf8");
const QA = {
  email: /email=(.+)/.exec(qaText)[1].trim(),
  password: /password=(.+)/.exec(qaText)[1].trim(),
  userId: /user_id=(.+)/.exec(qaText)[1].trim(),
};
let bypass = null;
try { bypass = secret("vercel-protection-bypass.txt"); } catch { bypass = null; }

const steps = [];
const journeys = [];
let cookie = null;

function record(journey, step, detail) {
  steps.push({ journey, step, at: new Date().toISOString(), ...detail });
  const mark = detail.verdict ?? (detail.ok ? "PASS" : "FAIL");
  console.log(`[${mark}] ${journey} :: ${step} :: ${detail.status ?? "-"} ${detail.note ?? ""}`);
}

async function call(method, apiPath, { body, anonymous = false, headers = {}, timeoutMs = 120000 } = {}) {
  const h = { ...(bypass ? { "x-vercel-protection-bypass": bypass } : {}), ...headers };
  if (body !== undefined) h["content-type"] = "application/json";
  if (!anonymous && cookie) h.cookie = cookie;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(BASE + apiPath, {
      method, headers: h, redirect: "manual", signal: controller.signal,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { json = null; }
    const setCookie = res.headers.getSetCookie?.() ?? [];
    return { status: res.status, json, text: text.slice(0, 1200), setCookie };
  } catch (error) {
    return { status: 0, json: null, text: String(error?.message ?? error), setCookie: [] };
  } finally { clearTimeout(timer); }
}

const pick = (obj, keys) => {
  if (!obj || typeof obj !== "object") return null;
  const out = {};
  for (const k of keys) if (obj[k] !== undefined) out[k] = obj[k];
  return out;
};
const count = value => (Array.isArray(value) ? value.length : null);

async function main() {
  // ---------- 身份：真实登录 ----------
  const login = await call("POST", "/api/auth/login", {
    anonymous: true, body: { email: QA.email, password: QA.password }, headers: { "x-vercel-protection-bypass": bypass ?? "" },
  });
  const cookiePairs = login.setCookie.map(c => c.split(";")[0]);
  cookie = cookiePairs.join("; ");
  const loginUser = login.json?.user ?? null;
  record("R-05 身份权限", "真实测试账户登录", {
    method: "POST", path: "/api/auth/login", status: login.status,
    ok: login.status === 200 && loginUser?.email === QA.email,
    objectIds: { user_id: loginUser?.user_id ?? null, roles: loginUser?.roles ?? null },
    note: `roles=${(loginUser?.roles ?? []).join("+") || "-"}`,
  });
  const me = await call("GET", "/api/auth/me");
  record("R-05 身份权限", "会话与角色核验", {
    method: "GET", path: "/api/auth/me", status: me.status,
    ok: me.status === 200 && me.json?.user?.user_id === QA.userId,
    objectIds: { user_id: me.json?.user?.user_id ?? null, roles: me.json?.user?.roles ?? null },
  });

  // ---------- 匿名负向基线 ----------
  for (const p of ["/api/explore/search?q=%E9%87%91%E6%B3%BD", "/api/personal/principal",
    "/api/studio/projects", "/api/admin/submissions", "/api/governance/gates/pending"]) {
    const r = await call("GET", p, { anonymous: true });
    record("R-05 身份权限", `匿名访问拒绝 ${p}`, {
      method: "GET", path: p, status: r.status,
      ok: r.status === 401 || r.status === 403,
      note: `匿名状态码 ${r.status}（401/403 为正确拒绝）`,
    });
  }
  const anonMe = await call("GET", "/api/auth/me", { anonymous: true });
  record("R-05 身份权限", "匿名身份探针不泄露身份", {
    method: "GET", path: "/api/auth/me", status: anonMe.status,
    ok: anonMe.status === 200 && anonMe.json?.authenticated === false && anonMe.json?.user === null,
    note: `authenticated=${anonMe.json?.authenticated}（该端点按设计以 200 返回未登录态）`,
  });

  // ---------- J1 HOME→EXP ----------
  const spatial = await call("GET", "/api/explore/spatial");
  record("J1 HOME→EXP", "EXP 空间与关系只读", {
    method: "GET", path: "/api/explore/spatial", status: spatial.status,
    ok: spatial.status === 200 && spatial.json?.ok === true,
    payload: pick(spatial.json, ["available", "coverage"]),
    note: `coverage=${JSON.stringify(spatial.json?.coverage ?? null)}`,
  });
  const search = await call("GET", "/api/explore/search?q=%E9%87%91%E6%B3%BD");
  const materials = search.json?.materials ?? [];
  record("J1 HOME→EXP", "EXP 全库检索（真实库命中）", {
    method: "GET", path: "/api/explore/search?q=金泽", status: search.status,
    ok: search.status === 200 && search.json?.ok === true,
    objectIds: { material_count: count(materials), first_id: materials?.[0]?.material_id ?? materials?.[0]?.id ?? null },
    note: `hit=${count(materials)} degraded=${search.json?.degraded}`,
  });
  const searchEmpty = await call("GET", "/api/explore/search?q=");
  record("R-10 EXP探索", "空查询拒绝", {
    method: "GET", path: "/api/explore/search?q=", status: searchEmpty.status,
    ok: searchEmpty.status === 400 && searchEmpty.json?.reason === "query_required",
    note: String(searchEmpty.json?.reason ?? ""),
  });

  // ---------- J2 HOME→WATCH ----------
  const published = await call("GET", "/api/public/works", { anonymous: true });
  const works = published.json?.works ?? [];
  record("J2 HOME→WATCH", "WATCH 已发布作品目录", {
    method: "GET", path: "/api/public/works", status: published.status,
    ok: published.status === 200,
    objectIds: { work_count: count(works), first_work_id: works?.[0]?.work_id ?? null },
    note: `published=${count(works)}`,
  });
  const firstWork = works?.[0] ?? null;
  let workDetail = null;
  if (firstWork?.work_id) {
    workDetail = await call("GET", `/api/public/works/${firstWork.work_id}`, { anonymous: true });
    record("J2 HOME→WATCH", "作品详情＋精确 Revision", {
      method: "GET", path: `/api/public/works/${firstWork.work_id}`, status: workDetail.status,
      ok: workDetail.status === 200 && workDetail.json?.work?.work_id === firstWork.work_id,
      objectIds: { work_id: workDetail.json?.work?.work_id ?? null, revision_no: workDetail.json?.work?.revision_no ?? null },
    });
    const program = await call("GET", `/api/public/works/${firstWork.work_id}/program`, { anonymous: true });
    record("J2 HOME→WATCH", "作品节目单（章节/旁白）", {
      method: "GET", path: `/api/public/works/${firstWork.work_id}/program`, status: program.status,
      ok: program.status === 200 && program.json?.ok === true,
      note: `program_keys=${Object.keys(program.json?.program ?? {}).join(",") || "-"}`,
    });
  } else {
    record("J2 HOME→WATCH", "作品详情＋精确 Revision", {
      method: "GET", path: "/api/public/works/:id", status: null, ok: false, verdict: "NOT_VERIFIED",
      note: "生产当前没有 watch-eligible 已发布作品，无法验证精确 Revision 消费",
    });
    record("J2 HOME→WATCH", "作品节目单（章节/旁白）", {
      method: "GET", path: "/api/public/works/:id/program", status: null, ok: false, verdict: "NOT_VERIFIED",
      note: "无已发布作品",
    });
  }

  // ---------- J3 EXP↔WATCH ----------
  if (firstWork?.work_id) {
    const related = await call("GET", `/api/public/works/${firstWork.work_id}/related`, { anonymous: true });
    record("J3 EXP↔WATCH", "作品→相关作品（同库真实对象）", {
      method: "GET", path: `/api/public/works/${firstWork.work_id}/related`, status: related.status,
      ok: related.status === 200,
      objectIds: { related_count: count(related.json?.related) },
      note: `related=${count(related.json?.related)}（0 表示真实库确无第二件已发布作品，属诚实空）`,
    });
  } else {
    record("J3 EXP↔WATCH", "作品→相关作品（同库真实对象）", {
      method: "GET", path: "/api/public/works/:id/related", status: null, ok: false, verdict: "NOT_VERIFIED",
      note: "无已发布作品可作跨面源对象",
    });
  }
  const spatialTopic = await call("GET", "/api/explore/spatial?topic=%E9%87%91%E6%B3%BD");
  record("J3 EXP↔WATCH", "EXP 主题过滤读回", {
    method: "GET", path: "/api/explore/spatial?topic=金泽", status: spatialTopic.status,
    ok: spatialTopic.status === 200,
    note: `coverage=${JSON.stringify(spatialTopic.json?.coverage ?? null)}`,
  });

  // ---------- J4 Studio→Admin→WATCH ----------
  const projectId = crypto.randomUUID();
  const project = await call("POST", "/api/studio/projects", {
    body: { project_id: projectId, title: `STC-06 验收测试项目 ${STAMP}`, scope: { purpose: "stc06-acceptance" } },
  });
  record("J4 Studio→Admin→WATCH", "新建真实测试 Project", {
    method: "POST", path: "/api/studio/projects", status: project.status,
    ok: project.status === 200 && project.json?.ok === true,
    objectIds: { project_id: projectId, server_project_id: project.json?.project?.project_id ?? null },
  });
  const projects = await call("GET", "/api/studio/projects");
  const listed = (projects.json?.projects ?? []).some(p => p.project_id === projectId);
  record("J4 Studio→Admin→WATCH", "Project 持久化读回", {
    method: "GET", path: "/api/studio/projects", status: projects.status,
    ok: projects.status === 200 && listed, note: listed ? "读回命中" : "读回未命中",
  });

  const idem = crypto.randomUUID();
  const task = await call("POST", "/api/studio/research-tasks", {
    body: {
      prompt: "金泽古镇水系与市镇形态的关系，需要可核验的来源线索。",
      topic: "jinze", project_id: projectId, idempotency_key: idem,
    }, timeoutMs: 180000,
  });
  const taskId = task.json?.task_id ?? null;
  const leads = task.json?.research_leads ?? [];
  const taskStatus = task.json?.status ?? null;
  record("J4 Studio→Admin→WATCH", "研究任务真实创建（模型理解＋检索）", {
    method: "POST", path: "/api/studio/research-tasks", status: task.status,
    ok: task.status === 200 && !!taskId && taskStatus === "done",
    verdict: task.status === 200 && taskStatus === "done" ? "PASS" : "HOLD",
    objectIds: { task_id: taskId, lead_count: count(leads) },
    note: `status=${taskStatus} hold=${task.json?.hold_reason ?? "-"} leads=${count(leads)} degraded=${task.json?.degraded}`
      + (task.json?.missing_requirements?.length ? ` missing=${JSON.stringify(task.json.missing_requirements)}` : ""),
  });
  const tasks = await call("GET", "/api/studio/tasks");
  record("J4 Studio→Admin→WATCH", "研究任务持久化读回", {
    method: "GET", path: "/api/studio/tasks", status: tasks.status,
    ok: tasks.status === 200 && (tasks.json?.tasks ?? []).some(t => t.task_id === taskId),
    objectIds: { listed_count: count(tasks.json?.tasks) },
  });

  if (taskId) {
    const sel = await call("GET", `/api/studio/research-tasks/${taskId}/source-selection`);
    const selOk = sel.status === 200;
    record("J4 Studio→Admin→WATCH", "来源候选选择状态读回", {
      method: "GET", path: `/api/studio/research-tasks/${taskId}/source-selection`, status: sel.status,
      ok: selOk, verdict: selOk ? "PASS" : "HOLD",
      note: selOk ? "" : `上游研究任务处于 hold，候选未产生：reason=${sel.json?.reason ?? "-"}`,
    });
    // 只能选择获取适配器真正支持的候选：Commons 仅接受 upload.wikimedia.org 上的
    // JPEG 原图，上海图书馆仅接受可解析的地名志记录；其余候选会在取原件时失败关闭。
    const refetchable = lead => {
      const c = lead?.acquisition_candidate ?? {};
      if (c.provider === "wikimedia-commons") {
        try {
          const u = new URL(String(c.locator ?? ""));
          return u.origin === "https://upload.wikimedia.org" &&
            /^\/wikipedia\/commons\/[a-f0-9]\/[a-f0-9]{2}\/.+\.jpe?g$/i.test(u.pathname);
        } catch { return false; }
      }
      return c.provider === "shanghai-library";
    };
    const chosen = (leads ?? []).find(refetchable) ?? leads?.[0] ?? null;
    const candidate = chosen?.id ?? null;
    if (candidate) {
      const selected = await call("POST", `/api/studio/research-tasks/${taskId}/source-selection`, {
        body: { candidate_id: candidate },
      });
      record("J4 Studio→Admin→WATCH", "选择真实来源候选", {
        method: "POST", path: `/api/studio/research-tasks/${taskId}/source-selection`, status: selected.status,
        ok: selected.status === 200 && selected.json?.ok === true,
        objectIds: { candidate_id: candidate, provider: chosen?.acquisition_candidate?.provider ?? null },
        note: `reason=${selected.json?.reason ?? "-"} locator=${String(chosen?.acquisition_candidate?.locator ?? "").slice(0, 120)}`,
      });
      const acquisition = await call("POST", `/api/studio/research-tasks/${taskId}/source-acquisition`, { body: {} , timeoutMs: 120000});
      const acquisitionOk = acquisition.status === 200 && acquisition.json?.ok === true;
      record("J4 Studio→Admin→WATCH", "来源原件获取（真实字节）", {
        method: "POST", path: `/api/studio/research-tasks/${taskId}/source-acquisition`, status: acquisition.status,
        ok: acquisitionOk, verdict: acquisitionOk ? "PASS" : "FAIL",
        objectIds: { receipt: acquisition.json?.receipt?.original_id ?? null },
        note: `reason=${acquisition.json?.reason ?? "-"}`,
      });
      if (acquisitionOk && acquisition.json?.receipt?.original_id) {
        const production = await call("POST", `/api/studio/research-tasks/${taskId}/production`, {
          body: { original_id: acquisition.json.receipt.original_id, page_number: 1 }, timeoutMs: 180000,
        });
        record("J4 Studio→Admin→WATCH", "D00 生产运行启动", {
          method: "POST", path: `/api/studio/research-tasks/${taskId}/production`, status: production.status,
          ok: production.status === 200 && production.json?.ok === true,
          objectIds: { run_id: production.json?.run_id ?? null },
          note: `reason=${production.json?.reason ?? "-"}`,
        });
      } else {
        record("J4 Studio→Admin→WATCH", "D00 生产运行启动", {
          method: "POST", path: `/api/studio/research-tasks/${taskId}/production`, status: null, ok: false,
          verdict: "HOLD", note: "原件未取得，生产链在载体获取前中止（真实阻断，非模拟）",
        });
      }
    } else {
      record("J4 Studio→Admin→WATCH", "选择真实来源候选", {
        method: "POST", path: `/api/studio/research-tasks/${taskId}/source-selection`, status: null, ok: false,
        verdict: "NOT_VERIFIED", note: "该任务未返回 RESEARCH_LEAD 候选",
      });
    }
  }

  const submissions = await call("GET", "/api/admin/submissions");
  record("J4 Studio→Admin→WATCH", "Admin 待审队列（operator 角色）", {
    method: "GET", path: "/api/admin/submissions", status: submissions.status,
    ok: submissions.status === 200, objectIds: { queue: count(submissions.json?.submissions) },
  });
  const publications = await call("GET", "/api/admin/publications");
  record("J4 Studio→Admin→WATCH", "Admin 已发布列表（operator 角色）", {
    method: "GET", path: "/api/admin/publications", status: publications.status,
    ok: publications.status === 200, objectIds: { published: count(publications.json?.publications) },
  });
  const pendingReview = await call("GET", "/api/governance/gates/pending");
  record("J4 Studio→Admin→WATCH", "独立 Reviewer 待签核队列", {
    method: "GET", path: "/api/governance/gates/pending", status: pendingReview.status,
    ok: pendingReview.status === 200, objectIds: { pending: count(pendingReview.json?.works) },
  });

  // ---------- J5 WATCH↔Personal ----------
  const principal = await call("GET", "/api/personal/principal");
  const principalId = principal.json?.principal_id ?? null;
  record("J5 WATCH↔Personal", "G1 Principal 映射（服务端签发）", {
    method: "GET", path: "/api/personal/principal", status: principal.status,
    ok: principal.status === 200 && principal.json?.ok === true,
    objectIds: { principal_id: principalId, principal_status: principal.json?.principal_status ?? null },
  });

  let saveId = null;
  if (WORK_ID && REVISION_ID && principalId) {
    const saveBody = {
      source_ref: { source_type: "work_revision", source_id: WORK_ID, source_revision: REVISION_ID },
      relation_type: "BOOKMARK", label_snapshot: "STC-06 验收引用（生产真实作品修订）", idempotency_key: crypto.randomUUID(),
    };
    const save = await call("POST", "/api/personal/saves", { body: saveBody });
    saveId = save.json?.save?.id ?? null;
    let duplicate = false;
    if (!saveId && save.status === 409 && save.json?.reason === "VERSION_CONFLICT") {
      // 同一精确 Revision 的重复收藏不是新写入：读回既有对象，如实记录该语义。
      const list = await call("GET", "/api/personal/saves");
      const existing = (list.json?.saves ?? []).find(item => item.sourceRevision === REVISION_ID || item.source_revision === REVISION_ID);
      saveId = existing?.id ?? null;
      duplicate = !!saveId;
    }
    record("J5 WATCH↔Personal", "真实作品修订→个人收藏（typed ref＋精确 Revision）", {
      method: "POST", path: "/api/personal/saves", status: save.status,
      ok: (save.status === 201 || save.status === 200 || duplicate) && !!saveId,
      objectIds: { save_id: saveId, work_id: WORK_ID, revision_id: REVISION_ID },
      note: duplicate
        ? "该精确 Revision 已被收藏过：重复写入返回 409 VERSION_CONFLICT，读回既有对象（同一对象按去重语义处理）"
        : `receipt=${save.json?.receipt ?? "-"} reason=${save.json?.reason ?? "-"}`,
    });
    if (saveId && !duplicate) {
      const replay = await call("POST", "/api/personal/saves", {
        body: { ...saveBody, idempotency_key: saveBody.idempotency_key },
      });
      const replayHit = replay.json?.replayed === true && (replay.json?.save?.id ?? saveId) === saveId;
      record("J5 WATCH↔Personal", "幂等重放同回执", {
        method: "POST", path: "/api/personal/saves", status: replay.status,
        ok: replayHit, verdict: replayHit ? "PASS" : "FAIL",
        objectIds: { save_id: replay.json?.save?.id ?? null }, note: `replayed=${replay.json?.replayed}`,
      });
      const saveList = await call("GET", "/api/personal/saves");
      record("J5 WATCH↔Personal", "个人收藏持久化读回", {
        method: "GET", path: "/api/personal/saves", status: saveList.status,
        ok: saveList.status === 200 && (saveList.json?.saves ?? []).some(item => item.id === saveId),
        objectIds: { count: count(saveList.json?.saves) },
      });
      const crossOwner = await call("POST", "/api/personal/saves", {
        body: { ...saveBody, idempotency_key: crypto.randomUUID(), principal_id: principalId },
      });
      record("J5 WATCH↔Personal", "客户端伪造 Owner 被拒", {
        method: "POST", path: "/api/personal/saves", status: crossOwner.status,
        ok: crossOwner.status === 403 && crossOwner.json?.reason === "PRINCIPAL_MISMATCH",
        note: String(crossOwner.json?.reason ?? ""),
      });
      const badRevision = await call("POST", "/api/personal/saves", {
        body: {
          source_ref: { source_type: "work_revision", source_id: WORK_ID, source_revision: crypto.randomUUID() },
          relation_type: "BOOKMARK", idempotency_key: crypto.randomUUID(),
        },
      });
      record("J5 WATCH↔Personal", "伪造 Revision 被拒", {
        method: "POST", path: "/api/personal/saves", status: badRevision.status,
        ok: badRevision.status === 409 && badRevision.json?.reason === "SOURCE_REVISION_INVALID",
        note: String(badRevision.json?.reason ?? ""),
      });
    }
  } else {
    record("J5 WATCH↔Personal", "真实作品修订→个人收藏（typed ref＋精确 Revision）", {
      method: "POST", path: "/api/personal/saves", status: null, ok: false, verdict: "NOT_VERIFIED",
      note: "未提供真实 work/revision 绑定（生产 WATCH 当前无可消费作品，需只读核验取得真实修订 ID）",
    });
  }

  const collection = await call("POST", "/api/personal/collections", {
    body: { title: `STC-06 验收专题集 ${STAMP}`, description: "生产真实验收测试数据" },
  });
  const collectionId = collection.json?.collection?.id ?? null;
  record("J5 WATCH↔Personal", "个人专题集创建与持久化", {
    method: "POST", path: "/api/personal/collections", status: collection.status,
    ok: (collection.status === 201 || collection.status === 200) && !!collectionId,
    objectIds: { collection_id: collectionId }, note: `receipt=${collection.json?.receipt ?? "-"}`,
  });
  const collectionList = await call("GET", "/api/personal/collections");
  record("J5 WATCH↔Personal", "专题集读回", {
    method: "GET", path: "/api/personal/collections", status: collectionList.status,
    ok: collectionList.status === 200 && (collectionList.json?.collections ?? []).some(c => c.id === collectionId),
    objectIds: { count: count(collectionList.json?.collections) },
  });
  const tag = await call("POST", "/api/personal/tags", { body: { tag_name: `stc06-${STAMP}` } });
  record("J5 WATCH↔Personal", "个人标签创建", {
    method: "POST", path: "/api/personal/tags", status: tag.status,
    ok: (tag.status === 201 || tag.status === 200) && tag.json?.ok === true,
    objectIds: { tag_id: tag.json?.tag?.id ?? null }, note: `reason=${tag.json?.reason ?? "-"}`,
  });
  const noteTarget = WORK_ID && REVISION_ID
    ? { source_type: "work_revision", source_id: WORK_ID, source_revision: REVISION_ID }
    : null;
  if (noteTarget) {
    const note = await call("POST", "/api/personal/action-notes", {
      body: {
        target_ref: noteTarget,
        note_title: `STC-06 验收札记 ${STAMP}`, note_body: "生产真实跨面旅程验收札记（测试数据）。", note_status: "SAVED",
        idempotency_key: crypto.randomUUID(),
      },
    });
    record("J5 WATCH↔Personal", "个人札记创建", {
      method: "POST", path: "/api/personal/action-notes", status: note.status,
      ok: (note.status === 201 || note.status === 200) && note.json?.ok === true,
      objectIds: { note_id: note.json?.note?.id ?? null }, note: `reason=${note.json?.reason ?? "-"}`,
    });
    const noteList = await call("GET", "/api/personal/action-notes");
    record("J5 WATCH↔Personal", "札记持久化读回", {
      method: "GET", path: "/api/personal/action-notes", status: noteList.status,
      ok: noteList.status === 200 && (noteList.json?.notes ?? []).length > 0,
      objectIds: { count: count(noteList.json?.notes) },
    });
  } else {
    record("J5 WATCH↔Personal", "个人札记创建", {
      method: "POST", path: "/api/personal/action-notes", status: null, ok: false, verdict: "NOT_VERIFIED",
      note: "无真实 work_revision 绑定：typed_ref_registry 当前只登记 work_revision，不接受其他源类型",
    });
  }

  // ---------- J6 任一工作面→MoHen ----------
  const ask = await call("POST", "/api/mohen/ask", {
    body: { question: "金泽古镇的水系与市镇形态有什么关系？", topic: "jinze" }, timeoutMs: 180000,
  });
  const askOk = ask.status === 200 && ask.json?.ok === true;
  record("J6 工作面→MoHen", "唯一 MoHen 即时问答", {
    method: "POST", path: "/api/mohen/ask", status: ask.status,
    ok: askOk, verdict: askOk ? "PASS" : (ask.status === 409 ? "HOLD" : "FAIL"),
    note: `degraded=${ask.json?.degraded} reason=${ask.json?.reason ?? "-"} missing=${JSON.stringify(ask.json?.missing_requirements ?? [])}`,
  });

  // ---------- 汇总 ----------
  const verdictOf = s => s.verdict ?? (s.ok ? "PASS" : "FAIL");
  const summary = steps.reduce((acc, s) => { const v = verdictOf(s); acc[v] = (acc[v] ?? 0) + 1; return acc; }, {});
  const evidence = {
    schema: "mohen.stc06.acceptance-journey.v1",
    generated_at: new Date().toISOString(),
    base_url: BASE,
    actor: { email: QA.email, user_id: QA.userId, roles: loginUser?.roles ?? null, note: "专用真实测试账户，非 DemoActor" },
    environment: { production_alias: BASE, protection_bypass_used: !!bypass },
    test_project_id: projectId,
    test_task_id: taskId,
    test_personal: { save_id: saveId, collection_id: collectionId },
    typed_ref_binding: WORK_ID && REVISION_ID ? { work_id: WORK_ID, revision_id: REVISION_ID } : null,
    published_work: firstWork ? { work_id: firstWork.work_id, revision_no: firstWork.revision_no ?? null, title: firstWork.title ?? null } : null,
    summary, steps,
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(evidence, null, 2));
  console.log(`\n证据：${OUT}`);
  console.log(`汇总：${JSON.stringify(summary)}`);
  const failures = steps.filter(s => verdictOf(s) !== "PASS");
  if (failures.length) {
    console.log("\n未达 PASS 的步骤：");
    for (const f of failures) console.log(` - [${verdictOf(f)}] ${f.journey} :: ${f.step} :: ${f.note ?? ""}`);
  }
}

await main();
