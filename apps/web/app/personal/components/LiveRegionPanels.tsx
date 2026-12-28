"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  PERSONAL_CANDIDATE_DECISIONS,
  PERSONAL_INTEREST_SOURCE_DESCRIPTORS,
  PERSONAL_JOURNEY_COMMANDS,
  describeResumeSourceSurface,
} from "../../../lib/personal-behavior-contract";
import { buildWatchResumeCreatePayload, type WatchResumeSourceView } from "../../../lib/watch-resume";
import type {
  PersonalInterestCandidateView,
  PersonalInterestRelationView,
  PersonalInterestTopicView,
  PersonalJourneyView,
  PersonalResumeItemView,
} from "../../../lib/personal-space";

// STC-04 P-03：Live 模式的兴趣脉络 / 继续体验 / 我的旅程（B3 V1.72 §11.7.11）。
// 本地施工级合同已接入真实 P-03 API：兴趣主题/表达、候选确认链、Resume 索引与恢复核验、Journey 原子命令。
// 诚实边界：
//  - Agent 候选生成在 G2 消费链通过前关闭：只陈列服务端已产生的候选，不按行为推断补齐；
//  - Resume 已启用个人旅程（JOURNEY）与观看（WATCH）来源适配器；观看来源经 WATCH 正式 Checkpoint 服务
//    重核本人/作品修订/设备作用域/发布资格，不复制进度；EXP/STUDIO 一律显示来源暂不可恢复；
//  - 写入失败如实显示错误码，不伪装成功或空数据。

export interface LiveP03Data {
  interests: PersonalInterestTopicView[];
  interestRelations: PersonalInterestRelationView[];
  interestCandidates: PersonalInterestCandidateView[];
  resumeItems: PersonalResumeItemView[];
  journeys: PersonalJourneyView[];
  watchSources: WatchResumeSourceView[];
  failedKeys: string[];
  onChanged: () => void;
}

function newKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    const v = ch === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

class P03RequestError extends Error {
  status: number;
  constructor(code: string, status: number) {
    super(code);
    this.name = "P03RequestError";
    this.status = status;
  }
}

async function p03Request<T = Record<string, unknown>>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { cache: "no-store", credentials: "same-origin", ...init });
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok || body.ok !== true) {
    const code = typeof body.reason_code === "string"
      ? body.reason_code
      : typeof body.reason === "string" ? body.reason : `HTTP_${res.status}`;
    throw new P03RequestError(code, res.status);
  }
  return body as T;
}

/** 稳定序列化：用于判定「同一意图」（对象、payload、expected_version 完全相同才复用幂等键）。 */
function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "PERSONAL_SERVICE_UNAVAILABLE";
}

function formatTime(value: string | null | undefined): string {
  if (!value) return "—";
  try { return new Date(value).toLocaleString("zh-CN"); } catch { return value; }
}

/** PER-006 A18：候选依据引用逐条回读——只呈现服务端已返回的引用标识，
 * 不推断补齐、不代表获得来源内容阅读权，也不把候选当正式兴趣。 */
function evidenceRefText(ref: unknown): string {
  if (ref === null || ref === undefined) return "（空引用）";
  if (typeof ref === "string") return ref;
  if (typeof ref === "number" || typeof ref === "boolean") return String(ref);
  if (typeof ref === "object") {
    const record = ref as Record<string, unknown>;
    const kind = record.type ?? record.kind ?? record.ref_type ?? record.source_type ?? "";
    const id = record.id ?? record.ref ?? record.ref_id ?? record.target_ref ?? record.object_id ?? "";
    if (kind !== "" && id !== "") return `${String(kind)}:${String(id)}`;
    try { return JSON.stringify(ref).slice(0, 200); } catch { return "（无法序列化的引用）"; }
  }
  return String(ref);
}

const TOPIC_STATUS_LABEL: Record<string, string> = {
  ACTIVE: "生效中",
  SUPPRESSED: "已隐藏",
  ARCHIVED: "已归档",
};

const CANDIDATE_STATUS_LABEL: Record<string, string> = {
  PENDING: "推测 · 待确认",
  ACCEPTED: "已确认",
  REJECTED: "已拒绝",
  HIDDEN: "已隐藏",
  WITHDRAWN: "已撤回",
  EXPIRED: "已过期",
};

const CANDIDATE_SOURCE_LABEL: Record<string, string> = {
  QUALIFIED_EVIDENCE: "合格证据",
  AGENT_SUGGESTION: "Agent 建议",
};

const DECISION_LABEL: Record<string, string> = {
  ACCEPT: "确认成为正式兴趣",
  REJECT: "拒绝",
  HIDE: "隐藏",
  WITHDRAW: "撤回",
};

const RESUME_SURFACES = [
  { key: "ALL", label: "全部" },
  { key: "JOURNEY", label: "个人旅程" },
  { key: "EXP", label: "探索 EXP" },
  { key: "WATCH", label: "观看 WATCH" },
  { key: "STUDIO", label: "创作 Studio" },
] as const;

const RESUME_STATUS_LABEL: Record<string, string> = {
  ACTIVE: "可继续",
  PAUSED: "已暂停",
  COMPLETED: "已完成",
  SOURCE_INVALID: "来源已失效",
};

const JOURNEY_STATUS_LABEL: Record<string, string> = {
  DRAFT: "草稿",
  IN_PROGRESS: "进行中",
  PAUSED: "暂停",
  ARCHIVED: "归档",
};

const JOURNEY_COMMAND_LABEL: Record<string, string> = {
  ADD_NODE: "新增确认节点",
  MOVE_NODE: "移动节点",
  REMOVE_NODE: "移除节点",
  ADD_EDGE: "新增关系边",
  REMOVE_EDGE: "移除关系边",
  CREATE_BRANCH: "创建分支",
  SWITCH_BRANCH: "切换分支",
  SET_STAGE: "设置阶段",
  PAUSE: "暂停",
  RESUME: "恢复",
  ARCHIVE: "归档",
  REOPEN: "重开",
  ACCEPT_CANDIDATE: "接受候选节点",
  REJECT_CANDIDATE: "拒绝候选节点",
};

// ---------- 兴趣脉络 ----------
export function LiveInterestPanel({ data }: { data: LiveP03Data }) {
  const [view, setView] = useState<"RELATION" | "TIMELINE">("RELATION");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [expressionText, setExpressionText] = useState("");
  const [expressionKind, setExpressionKind] = useState("USER_STATEMENT");
  const [relationFrom, setRelationFrom] = useState("");
  const [relationTo, setRelationTo] = useState("");
  const [relationNote, setRelationNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const failed = data.failedKeys.includes("interests");
  const activeTopics = data.interests.filter((item) => item.topicStatus === "ACTIVE");
  const topicTitle = new Map(data.interests.map((item) => [item.id, item.title]));
  const pendingCandidates = data.interestCandidates.filter((item) => item.candidateStatus === "PENDING");
  const decidedCandidates = data.interestCandidates.filter((item) => item.candidateStatus !== "PENDING");

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await action();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      const result = await p03Request<{ replayed?: boolean; row_version?: number }>("/api/personal/interests", {
        method: "POST",
        headers: { "content-type": "application/json", "Idempotency-Key": newKey() },
        body: JSON.stringify({
          title: title.trim(),
          ...(description.trim() ? { description: description.trim() } : {}),
          expression: { text: expressionText.trim(), expression_kind: expressionKind },
        }),
      });
      setTitle("");
      setDescription("");
      setExpressionText("");
      setNotice(result.replayed ? "已按幂等键回放同一主题（未重复创建）。" : `已保存正式兴趣（版本 ${result.row_version ?? 1}）。`);
      data.onChanged();
    });
  }

  function hideTopic(topic: PersonalInterestTopicView) {
    void run(async () => {
      await p03Request(`/api/personal/interests/${topic.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json", "Idempotency-Key": newKey() },
        body: JSON.stringify({ topic_status: "SUPPRESSED", expected_version: topic.rowVersion }),
      });
      setNotice("已隐藏该兴趣主题（仍保留记录，可再次查看）。");
      data.onChanged();
    });
  }

  function removeTopic(topic: PersonalInterestTopicView) {
    void run(async () => {
      await p03Request(`/api/personal/interests/${topic.id}`, {
        method: "DELETE",
        headers: { "content-type": "application/json", "Idempotency-Key": newKey() },
        body: JSON.stringify({ expected_version: topic.rowVersion }),
      });
      setNotice("已移除该兴趣主题（软删除，不删除任何源对象）。");
      data.onChanged();
    });
  }

  function decide(candidate: PersonalInterestCandidateView, decision: string) {
    void run(async () => {
      const result = await p03Request<{ replayed?: boolean }>(
        `/api/personal/interests/candidates/${candidate.id}/decision`,
        {
          method: "POST",
          headers: { "content-type": "application/json", "Idempotency-Key": newKey() },
          body: JSON.stringify({ decision, expected_version: candidate.candidateVersion }),
        },
      );
      setNotice(`${DECISION_LABEL[decision] ?? decision}：${result.replayed ? "已回放既有决定" : "已记录事件与回执"}。`);
      data.onChanged();
    });
  }

  function addRelation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!relationFrom || !relationTo) {
      setError("请选择两个你本人生效中的正式兴趣。");
      return;
    }
    if (relationFrom === relationTo) {
      setError("TYPED_REF_INVALID");
      return;
    }
    void run(async () => {
      const result = await p03Request<{ replayed?: boolean }>("/api/personal/interests/relations", {
        method: "POST",
        headers: { "content-type": "application/json", "Idempotency-Key": newKey() },
        body: JSON.stringify({
          from_topic_id: relationFrom,
          to_topic_id: relationTo,
          relation_type: "RELATED_TO",
          ...(relationNote.trim() ? { relation_note: relationNote.trim() } : {}),
        }),
      });
      setRelationNote("");
      setNotice(result.replayed ? "已按幂等键回放既有兴趣关系（未重复创建）。" : "已建立兴趣关系（两端均为你本人生效中的主题，可随时解除）。");
      data.onChanged();
    });
  }

  function removeRelation(relation: PersonalInterestRelationView) {
    void run(async () => {
      await p03Request(`/api/personal/interests/relations/${relation.id}?expected_version=${relation.rowVersion}`, {
        method: "DELETE",
      });
      setNotice("已解除该兴趣关系（软删除关系，不删除兴趣主题或任何源对象）。");
      data.onChanged();
    });
  }

  const timeline = data.interests
    .flatMap((topic) => topic.expressions.map((expression) => ({
      topicTitle: topic.title,
      topicStatus: topic.topicStatus,
      text: expression.text,
      kind: expression.expression_kind,
      addedAt: expression.added_at ?? topic.createdAt,
    })))
    .sort((a, b) => (a.addedAt < b.addedAt ? 1 : -1));

  return (
    <div className="personal__interest">
      <div className="personal__view-toggle" role="group" aria-label="兴趣视图切换">
        <button
          type="button"
          className={`personal__view-toggle-btn${view === "RELATION" ? " is-active" : ""}`}
          aria-pressed={view === "RELATION"}
          onClick={() => setView("RELATION")}
        >
          关系地图
        </button>
        <button
          type="button"
          className={`personal__view-toggle-btn${view === "TIMELINE" ? " is-active" : ""}`}
          aria-pressed={view === "TIMELINE"}
          onClick={() => setView("TIMELINE")}
        >
          时间演变
        </button>
      </div>

      {failed && (
        <p className="personal__empty-note">
          <span className="personal__status">读取失败</span>
          兴趣脉络服务未返回，这里不展示缓存或推断内容。
        </p>
      )}
      {error && (
        <p className="personal__empty-note" role="alert">
          <span className="personal__status">操作被拒绝 · {error}</span>
          失败已如实显示；未写入任何推断数据。
        </p>
      )}
      {notice && <p className="personal__empty-note" role="status">{notice}</p>}

      <section className="personal__panel-card" aria-labelledby="personal-live-interest-form">
        <div className="personal__panel-head">
          <div>
            <h2 className="personal__panel-title" id="personal-live-interest-form">
              写下你主动关注的兴趣
            </h2>
            <p className="personal__panel-sub">
              只有你的明确表达才会成为正式兴趣；点击、停留与观看不会被当作兴趣。
            </p>
          </div>
          <span className="personal__status">P-03 · 真实服务</span>
        </div>
        <form className="personal__form" onSubmit={submitCreate}>
          <label className="personal__field">
            <span>兴趣标题</span>
            <input
              type="text"
              value={title}
              maxLength={120}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="例如：金泽古桥的建造年代"
              required
            />
          </label>
          <label className="personal__field">
            <span>说明（可选）</span>
            <input
              type="text"
              value={description}
              maxLength={2000}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="为什么关注这个主题"
            />
          </label>
          <label className="personal__field">
            <span>这次表达</span>
            <input
              type="text"
              value={expressionText}
              maxLength={1000}
              onChange={(event) => setExpressionText(event.target.value)}
              placeholder="用一句话写下你此刻的关注"
              required
            />
          </label>
          <label className="personal__field">
            <span>表达类型</span>
            <select value={expressionKind} onChange={(event) => setExpressionKind(event.target.value)}>
              <option value="USER_STATEMENT">主动陈述</option>
              <option value="USER_ORGANIZE">主动整理</option>
            </select>
          </label>
          <button type="submit" className="personal__primary-btn" disabled={busy}>
            {busy ? "保存中…" : "保存到正式兴趣"}
          </button>
        </form>
      </section>

      {view === "RELATION" ? (
        <div className="personal__interest">
          <section className="personal__panel-card" aria-labelledby="personal-live-interest-topics">
            <div className="personal__panel-head">
              <div>
                <h2 className="personal__panel-title" id="personal-live-interest-topics">
                  已确认的正式兴趣（{activeTopics.length}）
                </h2>
                <p className="personal__panel-sub">只承载你明确表达或确认的主题；候选不混入这里</p>
              </div>
            </div>
            {data.interests.length === 0 ? (
              <p className="personal__empty-note">
                还没有正式兴趣。你主动写下的主题会出现在这里；这里不按浏览痕迹补齐。
              </p>
            ) : (
              <ul className="personal__save-list">
                {data.interests.map((topic) => (
                  <li key={topic.id} className="personal__save">
                    <span className="personal__save-label">
                      {topic.title}
                      <span className="personal__status">{TOPIC_STATUS_LABEL[topic.topicStatus] ?? topic.topicStatus}</span>
                    </span>
                    {topic.description && <span className="personal__empty-detail">{topic.description}</span>}
                    <span className="personal__save-revision">
                      表达 {topic.expressions.length} 条 · 版本 {topic.rowVersion} · 更新 {formatTime(topic.updatedAt)}
                    </span>
                    <span className="personal__recent-meta">
                      {topic.topicStatus === "ACTIVE" && (
                        <button type="button" className="personal__link-btn" disabled={busy} onClick={() => hideTopic(topic)}>
                          隐藏
                        </button>
                      )}
                      <button type="button" className="personal__link-btn" disabled={busy} onClick={() => removeTopic(topic)}>
                        移除记录
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="personal__panel-card" aria-labelledby="personal-live-interest-relations">
            <div className="personal__panel-head">
              <div>
                <h2 className="personal__panel-title" id="personal-live-interest-relations">
                  兴趣之间的关系（{data.interestRelations.length}）
                </h2>
                <p className="personal__panel-sub">关系两端必须属于你本人，禁止自环与重复活动关系</p>
              </div>
            </div>
            {activeTopics.length < 2 ? (
              <p className="personal__empty-note">
                至少需要两个生效中的正式兴趣才能建立关系；候选或被隐藏的主题不会出现在可选两端。
              </p>
            ) : (
              <form className="personal__form" onSubmit={addRelation} aria-label="建立兴趣关系">
                <label className="personal__field">
                  <span>从（起点主题）</span>
                  <select value={relationFrom} onChange={(event) => setRelationFrom(event.target.value)} required>
                    <option value="">选择起点主题</option>
                    {activeTopics.map((topic) => (
                      <option key={`rel-from-${topic.id}`} value={topic.id}>
                        {topic.title}（版本 {topic.rowVersion}）
                      </option>
                    ))}
                  </select>
                </label>
                <label className="personal__field">
                  <span>到（终点主题）</span>
                  <select value={relationTo} onChange={(event) => setRelationTo(event.target.value)} required>
                    <option value="">选择终点主题</option>
                    {activeTopics.map((topic) => (
                      <option key={`rel-to-${topic.id}`} value={topic.id}>
                        {topic.title}（版本 {topic.rowVersion}）
                      </option>
                    ))}
                  </select>
                </label>
                <label className="personal__field">
                  <span>关系说明（可选）</span>
                  <input
                    type="text"
                    value={relationNote}
                    maxLength={500}
                    onChange={(event) => setRelationNote(event.target.value)}
                    placeholder="为什么把这两个兴趣关联起来"
                  />
                </label>
                <button type="submit" className="personal__primary-btn" disabled={busy}>
                  {busy ? "保存中…" : "建立兴趣关系"}
                </button>
              </form>
            )}
            {data.interestRelations.length === 0 ? (
              <p className="personal__empty-note">
                尚未建立兴趣之间的关系。关系只在两端都是你的生效主题时展示；不根据点击自动连线。
              </p>
            ) : (
              <ul className="personal__save-list">
                {data.interestRelations.map((relation) => (
                  <li key={relation.id} className="personal__save">
                    <span className="personal__save-label">
                      {topicTitle.get(relation.fromTopicId) ?? relation.fromTopicId.slice(0, 8)}
                      {" → "}
                      {topicTitle.get(relation.toTopicId) ?? relation.toTopicId.slice(0, 8)}
                    </span>
                    <span className="personal__save-revision">
                      {relation.relationType}{relation.relationNote ? ` · ${relation.relationNote}` : ""} · 版本 {relation.rowVersion}
                    </span>
                    <span className="personal__recent-meta">
                      <button
                        type="button"
                        className="personal__link-btn"
                        disabled={busy}
                        onClick={() => removeRelation(relation)}
                      >
                        解除关系
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : (
        <section className="personal__panel-card" aria-labelledby="personal-live-interest-timeline">
          <div className="personal__panel-head">
            <div>
              <h2 className="personal__panel-title" id="personal-live-interest-timeline">
                时间演变（{timeline.length} 条表达）
              </h2>
              <p className="personal__panel-sub">按你的主动表达记录回看兴趣的形成与调整</p>
            </div>
          </div>
          {timeline.length === 0 ? (
            <p className="personal__empty-note">还没有表达记录。这里不绘制推断的时间线。</p>
          ) : (
            <ul className="personal__save-list">
              {timeline.map((entry, index) => (
                <li key={`${entry.topicTitle}-${index}`} className="personal__save">
                  <span className="personal__save-label">{entry.topicTitle}</span>
                  <span className="personal__empty-detail">{entry.text}</span>
                  <span className="personal__save-revision">
                    {entry.kind} · {TOPIC_STATUS_LABEL[entry.topicStatus] ?? entry.topicStatus} · {formatTime(entry.addedAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="personal__panel-card" aria-labelledby="personal-live-interest-candidates">
        <div className="personal__panel-head">
          <div>
            <h2 className="personal__panel-title" id="personal-live-interest-candidates">
              待确认候选（{pendingCandidates.length}）
            </h2>
            <p className="personal__panel-sub">
              候选标注「推测 · 待确认」，只有你确认后才成为正式兴趣
            </p>
          </div>
          <span className="personal__status">候选生成关闭 · G2 消费链未通过</span>
        </div>
        <p className="personal__empty-note">
          Agent 候选生成在 G2 消费链通过前关闭：这里只列出服务端已产生的候选，不按行为推断补齐，
          也不会自动成为正式兴趣。确认（ACCEPT）会在同一事务内创建或复用正式兴趣。
        </p>
        {pendingCandidates.length > 0 && (
          <ul className="personal__save-list">
            {pendingCandidates.map((candidate) => (
              <li key={candidate.id} className="personal__save">
                <span className="personal__save-label">
                  {candidate.proposedTitle}
                  <span className="personal__status">{CANDIDATE_SOURCE_LABEL[candidate.candidateSource] ?? candidate.candidateSource}</span>
                </span>
                <span className="personal__empty-detail">{candidate.explanation}</span>
                <span className="personal__save-revision">
                  依据引用 {candidate.evidenceRefs.length} 条 · 版本 {candidate.candidateVersion} · 创建 {formatTime(candidate.createdAt)}
                </span>
                {candidate.evidenceRefs.length > 0 ? (
                  <ul className="personal__save-list" aria-label="候选依据回读">
                    {candidate.evidenceRefs.map((ref, index) => (
                      <li key={`ev-${index}`} className="personal__save-revision">
                        依据引用：{evidenceRefText(ref)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="personal__save-revision">无依据引用：不按行为推断补齐候选依据。</span>
                )}
                <span className="personal__save-revision">
                  依据引用只是只读引用标识，不代表获得来源内容阅读权；候选也尚未成为正式兴趣。
                </span>
                <span className="personal__recent-meta">
                  {PERSONAL_CANDIDATE_DECISIONS.map((decision) => (
                    <button
                      key={decision}
                      type="button"
                      className="personal__link-btn"
                      disabled={busy}
                      onClick={() => decide(candidate, decision)}
                    >
                      {DECISION_LABEL[decision]}
                    </button>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        )}
        {decidedCandidates.length > 0 && (
          <>
            <p className="personal__panel-sub">决定历史</p>
            <ul className="personal__save-list">
              {decidedCandidates.map((candidate) => (
                <li key={candidate.id} className="personal__save">
                  <span className="personal__save-label">
                    {candidate.proposedTitle}
                    <span className="personal__status">{CANDIDATE_STATUS_LABEL[candidate.candidateStatus] ?? candidate.candidateStatus}</span>
                  </span>
                  <span className="personal__save-revision">
                    决定时间 {formatTime(candidate.decidedAt)}
                    {candidate.acceptedTopicId ? ` · 已转为正式兴趣 ${candidate.acceptedTopicId.slice(0, 8)}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="personal__panel-card" aria-labelledby="personal-live-interest-sources">
        <div className="personal__panel-head">
          <div>
            <h2 className="personal__panel-title" id="personal-live-interest-sources">
              兴趣来源
            </h2>
            <p className="personal__panel-sub">来源必须可区分，行为证据不等同于你主动表达的兴趣</p>
          </div>
        </div>
        <ul className="personal__empty-list">
          {PERSONAL_INTEREST_SOURCE_DESCRIPTORS.map((source) => (
            <li key={source.key}>
              <strong>{source.label}</strong>
              {source.note}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

// ---------- 继续体验 Resume ----------
export function LiveResumePanel({ data }: { data: LiveP03Data }) {
  const [filter, setFilter] = useState<string>("ALL");
  const [sourceKind, setSourceKind] = useState<"JOURNEY" | "WATCH">("JOURNEY");
  const [journeyId, setJourneyId] = useState("");
  const [watchKey, setWatchKey] = useState("");
  const [summary, setSummary] = useState("");
  const [nextStep, setNextStep] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [recovery, setRecovery] = useState<{ ok: boolean; text: string; anchorPath: string | null } | null>(null);

  const failed = data.failedKeys.includes("resume");
  const watchSourcesFailed = data.failedKeys.includes("watchSources");
  const watchSources = data.watchSources ?? [];
  const filters = RESUME_SURFACES.map((surface) => {
    const info = surface.key === "ALL" ? null : describeResumeSourceSurface(surface.key);
    return {
      key: surface.key,
      label: surface.label,
      ready: info ? info.ready : true,
      note: info ? info.note : "全部来源（未就绪来源的条目恢复时会被阻断）。",
    };
  });
  const selectedFilter = filters.find((surface) => surface.key === filter) ?? filters[0];
  const visibleItems = filter === "ALL"
    ? data.resumeItems
    : data.resumeItems.filter((item) => item.sourceSurface === filter);
  const journeyOptions = data.journeys.filter((journey) => journey.journeyStatus !== "ARCHIVED");
  const selectedJourney = journeyOptions.find((journey) => journey.id === journeyId) ?? null;
  const selectedWatch = watchSources.find(
    (source) => `${source.work_id}|${source.revision_id}|${source.device_scope}` === watchKey,
  ) ?? null;
  const hasAnySource = journeyOptions.length > 0 || watchSources.length > 0;

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await action();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sourceKind === "WATCH" && !selectedWatch) {
      setError("请选择一个本人观看进度作为恢复来源。");
      return;
    }
    if (sourceKind === "JOURNEY" && !selectedJourney) {
      setError("请选择一个未归档的个人旅程作为恢复来源。");
      return;
    }
    void run(async () => {
      let payload: Record<string, unknown>;
      if (sourceKind === "WATCH" && selectedWatch) {
        payload = buildWatchResumeCreatePayload(
          {
            workId: selectedWatch.work_id,
            revisionId: selectedWatch.revision_id,
            deviceScope: selectedWatch.device_scope,
            watchSessionVersion: selectedWatch.watch_session_version,
          },
          { recoverySummary: summary.trim(), nextStep: nextStep.trim() || null },
        );
      } else if (selectedJourney) {
        const anchor = {
          surface: "personal",
          path: `/personal?region=journey&journey=${selectedJourney.id}`,
          viewKey: "journey",
        };
        payload = {
          source_surface: "JOURNEY",
          source_ref: {
            source_type: "journey",
            source_id: selectedJourney.id,
            source_revision: String(selectedJourney.rowVersion),
          },
          checkpoint_ref: { journey_id: selectedJourney.id, journey_revision: selectedJourney.rowVersion },
          recovery_summary: summary.trim(),
          ...(nextStep.trim() ? { next_step: nextStep.trim() } : {}),
          return_anchor: anchor,
        };
      } else {
        return;
      }
      const result = await p03Request<{ replayed?: boolean; row_version?: number }>("/api/personal/resume", {
        method: "POST",
        headers: { "content-type": "application/json", "Idempotency-Key": newKey() },
        body: JSON.stringify(payload),
      });
      setSummary("");
      setNextStep("");
      setNotice(
        result.replayed
          ? "已按幂等键或去重回放既有 Resume 索引（未重复创建）。"
          : sourceKind === "WATCH"
            ? "已建立观看 WATCH Resume 索引（保存精确作品修订、设备作用域与 Checkpoint 版本引用；不复制播放进度）。"
            : "已建立 Resume 索引（保存精确 Revision 与 Checkpoint 引用）。",
      );
      data.onChanged();
    });
  }

  function recover(item: PersonalResumeItemView) {
    void run(async () => {
      const result = await p03Request<{
        status: string;
        reason_code?: string;
        return_anchor?: Record<string, unknown>;
      }>(`/api/personal/resume/${item.id}/recover`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      });
      const rawPath = typeof result.return_anchor?.path === "string" ? result.return_anchor.path : null;
      const anchorPath = rawPath && rawPath.startsWith("/") && !rawPath.startsWith("//") ? rawPath : null;
      if (result.status === "READY") {
        setRecovery({
          ok: true,
          text: `READY · 目标端已重核主体与精确 Revision · 返回锚点 ${anchorPath ?? "—"}`,
          anchorPath,
        });
      } else {
        const detail = result.reason_code === "SOURCE_NOT_READY"
          ? "来源暂不可恢复（对应源适配器未启用）"
          : result.reason_code === "SOURCE_REVISION_INVALID"
            ? "来源 Revision 已变化或已失效，禁止静默切换"
            : result.reason_code === "CHECKPOINT_INVALID"
              ? "Checkpoint 引用无效或来源已不可用"
              : "恢复被阻断";
        setRecovery({
          ok: false,
          text: `BLOCKED · ${result.reason_code ?? "RECOVERY_BLOCKED"} · ${detail} · 返回锚点 ${anchorPath ?? "—"}`,
          anchorPath,
        });
      }
      data.onChanged();
    });
  }

  function markStatus(item: PersonalResumeItemView, status: "PAUSED" | "COMPLETED" | "ACTIVE") {
    void run(async () => {
      await p03Request(`/api/personal/resume/${item.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json", "Idempotency-Key": newKey() },
        body: JSON.stringify({ resume_status: status, expected_version: item.rowVersion }),
      });
      setNotice(`已更新 Resume 状态为 ${RESUME_STATUS_LABEL[status] ?? status}。`);
      data.onChanged();
    });
  }

  function removeItem(item: PersonalResumeItemView) {
    void run(async () => {
      await p03Request(`/api/personal/resume/${item.id}`, {
        method: "DELETE",
        headers: { "content-type": "application/json", "Idempotency-Key": newKey() },
        body: JSON.stringify({ expected_version: item.rowVersion }),
      });
      setNotice("已移除 Resume 索引（不修改源 Checkpoint）。");
      data.onChanged();
    });
  }

  return (
    <div className="personal__resume">
      <div className="personal__filter" role="group" aria-label="继续体验筛选">
        {filters.map((surface) => (
          <button
            key={surface.key}
            type="button"
            className={`personal__filter-btn${filter === surface.key ? " is-active" : ""}`}
            aria-pressed={filter === surface.key}
            onClick={() => setFilter(surface.key)}
          >
            {surface.label}
            {!surface.ready && " · 未就绪"}
          </button>
        ))}
      </div>

      {failed && (
        <p className="personal__empty-note">
          <span className="personal__status">读取失败</span>
          继续体验服务未返回，这里不展示缓存或推断内容。
        </p>
      )}
      {error && (
        <p className="personal__empty-note" role="alert">
          <span className="personal__status">操作被拒绝 · {error}</span>
          失败已如实显示；未伪造恢复成功。
        </p>
      )}
      {notice && <p className="personal__empty-note" role="status">{notice}</p>}
      {recovery && (
        <p className="personal__empty-note" role="status">
          {recovery.text}
          {recovery.anchorPath && (
            <>
              {" "}
              <a className="personal__link-btn" href={recovery.anchorPath}>
                打开返回锚点
              </a>
            </>
          )}
        </p>
      )}

      <section className="personal__panel-card" aria-labelledby="personal-live-resume-sources">
        <div className="personal__panel-head">
          <div>
            <h2 className="personal__panel-title" id="personal-live-resume-sources">
              来源适配器状态
            </h2>
            <p className="personal__panel-sub">
              只有已由源码与隔离测试证明具备 Checkpoint 读取/恢复服务的来源才启用
            </p>
          </div>
          <span className="personal__status">P-03 · 真实服务</span>
        </div>
        <ul className="personal__empty-list">
          {filters.filter((surface) => surface.key !== "ALL").map((surface) => (
            <li key={surface.key}>
              <strong>
                {surface.label} · {surface.ready ? "已启用" : "来源暂不可恢复"}
              </strong>
              {surface.note}
            </li>
          ))}
        </ul>
        <p className="personal__empty-detail">
          当前筛选：{selectedFilter.label}。{selectedFilter.note}
        </p>
      </section>

      <section className="personal__panel-card" aria-labelledby="personal-live-resume-form">
        <div className="personal__panel-head">
          <div>
            <h2 className="personal__panel-title" id="personal-live-resume-form">
              建立 Resume 索引
            </h2>
            <p className="personal__panel-sub">
              只保存源 TypedRef、精确 Revision、Checkpoint 引用、合法站内返回锚点与最小恢复摘要
            </p>
          </div>
        </div>
        {!hasAnySource ? (
          <p className="personal__empty-note">
            还没有可用作恢复来源的个人旅程或观看进度。请先到「我的旅程」创建一个未归档的旅程，或在 WATCH 观看并保存进度后回来；
            探索 EXP、创作 Studio 来源适配器未启用（来源暂不可恢复）。
          </p>
        ) : (
          <form className="personal__form" onSubmit={submitCreate}>
            <label className="personal__field">
              <span>来源类型</span>
              <select
                value={sourceKind}
                onChange={(event) => setSourceKind(event.target.value === "WATCH" ? "WATCH" : "JOURNEY")}
              >
                <option value="JOURNEY">个人旅程（JOURNEY）</option>
                <option value="WATCH">观看 WATCH（本人观看进度）</option>
              </select>
            </label>
            {sourceKind === "JOURNEY" ? (
              <label className="personal__field">
                <span>来源：个人旅程</span>
                <select value={journeyId} onChange={(event) => setJourneyId(event.target.value)} required>
                  <option value="">选择个人旅程</option>
                  {journeyOptions.map((journey) => (
                    <option key={journey.id} value={journey.id}>
                      {journey.title}（{JOURNEY_STATUS_LABEL[journey.journeyStatus] ?? journey.journeyStatus} · 版本 {journey.rowVersion}）
                    </option>
                  ))}
                </select>
              </label>
            ) : watchSourcesFailed ? (
              <p className="personal__empty-note">
                观看 WATCH 来源读取失败，这里不展示缓存或推断内容；已有的 Resume 索引仍可恢复（恢复时由 WATCH 正式服务重核）。
              </p>
            ) : watchSources.length === 0 ? (
              <p className="personal__empty-note">
                还没有本人观看进度可供绑定。请先到 WATCH 观看作品并保存进度；这里只列出当前合格发布的精确作品修订，已撤回/资格失效的作品不会出现。
              </p>
            ) : (
              <label className="personal__field">
                <span>来源：观看 WATCH 进度</span>
                <select value={watchKey} onChange={(event) => setWatchKey(event.target.value)} required>
                  <option value="">选择观看进度</option>
                  {watchSources.map((source) => {
                    const key = `${source.work_id}|${source.revision_id}|${source.device_scope}`;
                    return (
                      <option key={key} value={key}>
                        {source.title || `作品 ${source.work_id.slice(0, 8)}`}（修订 {source.revision_id.slice(0, 8)} ·
                        设备 {source.device_scope} · {source.chapter_ref ? `上次第 ${source.chapter_ref} 章` : "进度版本"}{" "}
                        {source.watch_session_version}）
                      </option>
                    );
                  })}
                </select>
              </label>
            )}
            <label className="personal__field">
              <span>恢复摘要（最小）</span>
              <input
                type="text"
                value={summary}
                maxLength={2000}
                onChange={(event) => setSummary(event.target.value)}
                placeholder="例如：整理金泽古桥线索到第二阶段"
                required
              />
            </label>
            <label className="personal__field">
              <span>下一步（可选）</span>
              <input
                type="text"
                value={nextStep}
                maxLength={1000}
                onChange={(event) => setNextStep(event.target.value)}
                placeholder="继续时要做的下一件事"
              />
            </label>
            {sourceKind === "JOURNEY" && selectedJourney && (
              <p className="personal__empty-detail">
                将绑定：journey {selectedJourney.id.slice(0, 8)} · 精确 Revision {selectedJourney.rowVersion} ·
                Checkpoint {`{journey_id, journey_revision}`} · 返回锚点 /personal?region=journey
              </p>
            )}
            {sourceKind === "WATCH" && selectedWatch && (
              <p className="personal__empty-detail">
                将绑定：work_revision {selectedWatch.work_id.slice(0, 8)} · 精确 Revision {selectedWatch.revision_id.slice(0, 8)} ·
                Checkpoint {`{work_id, revision_id, device_scope, watch_session_version}`} · 返回锚点 /watch?work=…&amp;revision=…
                （不复制播放进度；恢复前由 WATCH 正式服务重核当前发布资格与进度版本）
              </p>
            )}
            <button type="submit" className="personal__primary-btn" disabled={busy}>
              {busy ? "保存中…" : "建立 Resume 索引"}
            </button>
          </form>
        )}
      </section>

      <section className="personal__panel-card" aria-labelledby="personal-live-resume-items">
        <div className="personal__panel-head">
          <div>
            <h2 className="personal__panel-title" id="personal-live-resume-items">
              我的继续体验（{visibleItems.length}）
            </h2>
            <p className="personal__panel-sub">
              每项恢复都在目标端重新核验 Owner/Principal、Revision、资格与撤权
            </p>
          </div>
        </div>
        {visibleItems.length === 0 ? (
          <p className="personal__empty-note">
            当前筛选下没有可恢复的体验。这里不按浏览痕迹推断或补齐恢复项。
          </p>
        ) : (
          <ul className="personal__save-list">
            {visibleItems.map((item) => {
              const sourceInfo = describeResumeSourceSurface(item.sourceSurface);
              const statusLabel = RESUME_STATUS_LABEL[item.resumeStatus] ?? item.resumeStatus;
              return (
              <li
                key={item.id}
                className="personal__save"
                data-source-ready={sourceInfo.ready ? "true" : "false"}
                data-resume-status={item.resumeStatus}
              >
                <span className="personal__save-label">
                  {sourceInfo.ready
                    ? `来源 ${item.sourceSurface} · ${statusLabel}`
                    : `来源 ${item.sourceSurface} · 来源暂不可恢复（SOURCE_NOT_READY） · 索引状态 ${statusLabel}`}
                </span>
                {!sourceInfo.ready && (
                  <span className="personal__empty-detail">
                    {sourceInfo.note}该索引不作为可恢复项呈现：恢复请求只会在目标端被阻断，不会返回 READY。
                  </span>
                )}
                <span className="personal__empty-detail">{item.recoverySummary}</span>
                {item.nextStep && <span className="personal__empty-detail">下一步：{item.nextStep}</span>}
                <span className="personal__save-revision">
                  {item.sourceType}@{item.sourceId.slice(0, 8)} · 精确 Revision {item.sourceRevision} · 版本 {item.rowVersion} ·
                  上次恢复 {formatTime(item.lastRecoveredAt)}
                </span>
                <span className="personal__recent-meta">
                  <button
                    type="button"
                    className="personal__link-btn"
                    disabled={busy || !sourceInfo.ready}
                    title={sourceInfo.ready ? undefined : "来源适配器未启用：不提供恢复"}
                    onClick={() => recover(item)}
                  >
                    {sourceInfo.ready ? "继续（恢复）" : "来源暂不可恢复（SOURCE_NOT_READY）"}
                  </button>
                  {item.resumeStatus === "ACTIVE" && (
                    <button type="button" className="personal__link-btn" disabled={busy} onClick={() => markStatus(item, "PAUSED")}>
                      暂停
                    </button>
                  )}
                  {item.resumeStatus === "PAUSED" && (
                    <button type="button" className="personal__link-btn" disabled={busy} onClick={() => markStatus(item, "ACTIVE")}>
                      恢复为可继续
                    </button>
                  )}
                  {item.resumeStatus !== "COMPLETED" && (
                    <button type="button" className="personal__link-btn" disabled={busy} onClick={() => markStatus(item, "COMPLETED")}>
                      标记完成
                    </button>
                  )}
                  <button type="button" className="personal__link-btn" disabled={busy} onClick={() => removeItem(item)}>
                    移除索引
                  </button>
                </span>
              </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

// ---------- 我的旅程 ----------
interface PendingJourneyCommand {
  key: string;
  journeyId: string;
  command: string;
  payload: Record<string, unknown>;
  expectedVersion: number;
  fingerprint: string;
}

function reuseIntent(
  store: Record<string, { key: string; fingerprint: string }>,
  scope: string,
  fingerprint: string,
): { key: string; reused: boolean } {
  const previous = store[scope];
  if (previous && previous.fingerprint === fingerprint) return { key: previous.key, reused: true };
  const key = newKey();
  store[scope] = { key, fingerprint };
  return { key, reused: false };
}

export function LiveJourneyPanel({ data }: { data: LiveP03Data }) {
  const [title, setTitle] = useState("");
  const [goal, setGoal] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [nodeTitles, setNodeTitles] = useState<Record<string, string>>({});
  const [nodeStages, setNodeStages] = useState<Record<string, string>>({});
  const [nodeCheckpointUse, setNodeCheckpointUse] = useState<Record<string, boolean>>({});
  const [branchNames, setBranchNames] = useState<Record<string, string>>({});
  const [branchFroms, setBranchFroms] = useState<Record<string, string>>({});
  const [stageInputs, setStageInputs] = useState<Record<string, string>>({});
  const [stageNodes, setStageNodes] = useState<Record<string, string>>({});
  const [edgeFrom, setEdgeFrom] = useState<Record<string, string>>({});
  const [edgeTo, setEdgeTo] = useState<Record<string, string>>({});
  const [edgeTypes, setEdgeTypes] = useState<Record<string, string>>({});
  const [pendingCommands, setPendingCommands] = useState<Record<string, PendingJourneyCommand>>({});
  const pendingCommandRef = useRef<Record<string, PendingJourneyCommand>>({});
  const pendingCreateRef = useRef<{ key: string; fingerprint: string } | null>(null);
  const pendingMetaRef = useRef<Record<string, { key: string; fingerprint: string }>>({});

  const failed = data.failedKeys.includes("journeys");

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await action();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      const trimmedTitle = title.trim();
      const trimmedGoal = goal.trim();
      const fingerprint = canonicalJson({ title: trimmedTitle, goal: trimmedGoal });
      const previous = pendingCreateRef.current;
      const key = previous && previous.fingerprint === fingerprint ? previous.key : newKey();
      pendingCreateRef.current = { key, fingerprint };
      try {
        const result = await p03Request<{ replayed?: boolean; row_version?: number }>("/api/personal/journeys", {
          method: "POST",
          headers: { "content-type": "application/json", "Idempotency-Key": key },
          body: JSON.stringify({
            title: trimmedTitle,
            ...(trimmedGoal ? { goal: trimmedGoal } : {}),
          }),
        });
        pendingCreateRef.current = null;
        setTitle("");
        setGoal("");
        setNotice(result.replayed
          ? "已按同一幂等键对账并回放同一旅程（未重复创建）。"
          : `已创建旅程（版本 ${result.row_version ?? 1} · 草稿）。`);
        data.onChanged();
      } catch (err) {
        if (err instanceof P03RequestError) {
          pendingCreateRef.current = null;
          throw err;
        }
        setTitle(trimmedTitle);
        setGoal(trimmedGoal);
        throw new Error(`RECEIPT_UNKNOWN：创建结果未知（${errorText(err)}）。已保留同一 Idempotency-Key；再次点击「创建旅程」会以同一键对账并重放，不会重复创建；改动标题或目标才视为新意图。`);
      }
    });
  }

  async function sendCommandIntent(scope: string, intent: PendingJourneyCommand) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await p03Request<{ replayed?: boolean; row_version?: number; receipt_id?: string | null }>(
        `/api/personal/journeys/${intent.journeyId}/commands`,
        {
          method: "POST",
          headers: { "content-type": "application/json", "Idempotency-Key": intent.key },
          body: JSON.stringify({ command: intent.command, payload: intent.payload, expected_version: intent.expectedVersion }),
        },
      );
      delete pendingCommandRef.current[scope];
      setPendingCommands((prev) => {
        if (!(scope in prev)) return prev;
        const next = { ...prev };
        delete next[scope];
        return next;
      });
      const label = JOURNEY_COMMAND_LABEL[intent.command] ?? intent.command;
      setNotice(result.replayed
        ? `已按同一幂等键对账并回放：${label}（仅一次版本推进，当前版本 ${result.row_version ?? "—"}）。`
        : `已执行命令：${label}。`);
      data.onChanged();
    } catch (err) {
      if (err instanceof P03RequestError) {
        delete pendingCommandRef.current[scope];
        setPendingCommands((prev) => {
          if (!(scope in prev)) return prev;
          const next = { ...prev };
          delete next[scope];
          return next;
        });
        setError(err.message);
      } else {
        setPendingCommands((prev) => ({ ...prev, [scope]: intent }));
        setError(`RECEIPT_UNKNOWN：结果未知（${errorText(err)}）。已保留同一 Idempotency-Key、payload 与 expected_version；请点击「对账并重试同一操作」确认服务端是否已生效，不会重复修改。`);
      }
    } finally {
      setBusy(false);
    }
  }

  function command(journey: PersonalJourneyView, name: string, payload: Record<string, unknown>) {
    const scope = `journey:${journey.id}`;
    const fingerprint = canonicalJson({ journeyId: journey.id, command: name, payload, expectedVersion: journey.rowVersion });
    const previous = pendingCommandRef.current[scope];
    const key = previous && previous.fingerprint === fingerprint ? previous.key : newKey();
    const intent: PendingJourneyCommand = {
      key, journeyId: journey.id, command: name, payload, expectedVersion: journey.rowVersion, fingerprint,
    };
    pendingCommandRef.current[scope] = intent;
    if (!previous || previous.fingerprint !== fingerprint) {
      setPendingCommands((prev) => {
        if (!(scope in prev)) return prev;
        const next = { ...prev };
        delete next[scope];
        return next;
      });
    }
    void sendCommandIntent(scope, intent);
  }

  function rename(journey: PersonalJourneyView) {
    if (typeof window === "undefined") return;
    const next = window.prompt("新的旅程标题", journey.title);
    if (next === null) return;
    const trimmed = next.trim();
    if (!trimmed) {
      setError("TYPED_REF_INVALID");
      return;
    }
    void run(async () => {
      const scope = `rename:${journey.id}`;
      const fingerprint = canonicalJson({ title: trimmed, expectedVersion: journey.rowVersion });
      const { key } = reuseIntent(pendingMetaRef.current, scope, fingerprint);
      try {
        await p03Request(`/api/personal/journeys/${journey.id}`, {
          method: "PATCH",
          headers: { "content-type": "application/json", "Idempotency-Key": key },
          body: JSON.stringify({ title: trimmed, expected_version: journey.rowVersion }),
        });
        delete pendingMetaRef.current[scope];
        setNotice("已更新旅程标题。");
        data.onChanged();
      } catch (err) {
        if (err instanceof P03RequestError) {
          delete pendingMetaRef.current[scope];
          throw err;
        }
        throw new Error(`RECEIPT_UNKNOWN：重命名结果未知（${errorText(err)}）。已保留同一 Idempotency-Key；以相同标题重试会按同一键对账并重放。`);
      }
    });
  }

  function removeJourney(journey: PersonalJourneyView) {
    void run(async () => {
      const scope = `delete:${journey.id}`;
      const fingerprint = canonicalJson({ expectedVersion: journey.rowVersion });
      const { key } = reuseIntent(pendingMetaRef.current, scope, fingerprint);
      try {
        await p03Request(`/api/personal/journeys/${journey.id}`, {
          method: "DELETE",
          headers: { "content-type": "application/json", "Idempotency-Key": key },
          body: JSON.stringify({ expected_version: journey.rowVersion }),
        });
        delete pendingMetaRef.current[scope];
        setNotice("已归档并移除该旅程（软删除，不删除任何源对象）。");
        data.onChanged();
      } catch (err) {
        if (err instanceof P03RequestError) {
          delete pendingMetaRef.current[scope];
          throw err;
        }
        throw new Error(`RECEIPT_UNKNOWN：删除结果未知（${errorText(err)}）。已保留同一 Idempotency-Key；再次点击删除会按同一键对账并重放。`);
      }
    });
  }

  const nodeTitle = (journey: PersonalJourneyView, nodeId: string) => {
    const node = journey.journeyState.confirmed_nodes.find((item) => item.node_id === nodeId);
    return node?.title ?? nodeId.slice(0, 8);
  };

  return (
    <div className="personal__journey">
      <section className="personal__panel-card" aria-labelledby="personal-live-journey-status">
        <div className="personal__panel-head">
          <div>
            <h2 className="personal__panel-title" id="personal-live-journey-status">
              旅程说明
            </h2>
            <p className="personal__panel-sub">
              你主导创建与整理；Agent 只能提出候选节点，经你确认后才成为正式节点；不记录隐式行为。
            </p>
          </div>
          <span className="personal__status">P-03 · 真实服务</span>
        </div>
        <ul className="personal__empty-list">
          <li>
            <strong>状态</strong>
            {Object.values(JOURNEY_STATUS_LABEL).join(" / ")}
          </li>
          <li>
            <strong>可用命令</strong>
            {PERSONAL_JOURNEY_COMMANDS.map((name) => JOURNEY_COMMAND_LABEL[name] ?? name).join("、")}
          </li>
        </ul>
      </section>

      {failed && (
        <p className="personal__empty-note">
          <span className="personal__status">读取失败</span>
          旅程服务未返回，这里不展示缓存或推断内容。
        </p>
      )}
      {error && (
        <p className="personal__empty-note" role="alert">
          <span className="personal__status">操作被拒绝 · {error}</span>
          失败已如实显示；冲突不会覆盖较新版本（409 VERSION_CONFLICT）。
        </p>
      )}
      {notice && <p className="personal__empty-note" role="status">{notice}</p>}

      <section className="personal__panel-card" aria-labelledby="personal-live-journey-form">
        <div className="personal__panel-head">
          <div>
            <h2 className="personal__panel-title" id="personal-live-journey-form">
              创建新旅程
            </h2>
            <p className="personal__panel-sub">每个旅程是一个聚合；支持多旅程与主干/分支节点</p>
          </div>
        </div>
        <form className="personal__form" onSubmit={submitCreate}>
          <label className="personal__field">
            <span>旅程标题</span>
            <input
              type="text"
              value={title}
              maxLength={200}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="例如：金泽古桥与寺院的线索梳理"
              required
            />
          </label>
          <label className="personal__field">
            <span>目标（可选）</span>
            <input
              type="text"
              value={goal}
              maxLength={2000}
              onChange={(event) => setGoal(event.target.value)}
              placeholder="这次探索想弄清什么"
            />
          </label>
          <button type="submit" className="personal__primary-btn" disabled={busy}>
            {busy ? "保存中…" : "创建旅程"}
          </button>
        </form>
      </section>

      {data.journeys.length === 0 ? (
        <p className="personal__empty-note">
          还没有旅程。创建后可添加确认节点、关系边、分支与阶段；候选节点不会自动成为正式节点。
        </p>
      ) : (
        data.journeys.map((journey) => {
          const state = journey.journeyState;
          const statusLabel = JOURNEY_STATUS_LABEL[journey.journeyStatus] ?? journey.journeyStatus;
          const pendingIntent = pendingCommands[`journey:${journey.id}`];
          return (
            <section key={journey.id} className="personal__panel-card" aria-labelledby={`journey-${journey.id}`}>
              <div className="personal__panel-head">
                <div>
                  <h2 className="personal__panel-title" id={`journey-${journey.id}`}>
                    {journey.title}
                    <span className="personal__status">{statusLabel} · 版本 {journey.rowVersion}</span>
                  </h2>
                  <p className="personal__panel-sub">
                    {journey.goal ? `目标：${journey.goal}` : "未填写目标"} · 更新 {formatTime(journey.updatedAt)}
                  </p>
                </div>
                <span className="personal__recent-meta">
                  {journey.journeyStatus !== "ARCHIVED" && (
                    <button type="button" className="personal__link-btn" disabled={busy} onClick={() => rename(journey)}>
                      重命名
                    </button>
                  )}
                  {journey.journeyStatus !== "ARCHIVED" && (
                    <>
                      <button type="button" className="personal__link-btn" disabled={busy} onClick={() => command(journey, "PAUSE", {})}>
                        暂停
                      </button>
                      <button type="button" className="personal__link-btn" disabled={busy} onClick={() => command(journey, "ARCHIVE", {})}>
                        归档
                      </button>
                      <button type="button" className="personal__link-btn" disabled={busy} onClick={() => removeJourney(journey)}>
                        删除
                      </button>
                    </>
                  )}
                  {journey.journeyStatus === "PAUSED" && (
                    <button type="button" className="personal__link-btn" disabled={busy} onClick={() => command(journey, "RESUME", {})}>
                      恢复进行
                    </button>
                  )}
                  {journey.journeyStatus === "ARCHIVED" && (
                    <>
                      <span className="personal__empty-detail">已归档：禁止非状态编辑，保留历史；需先重开再修改或删除</span>
                      <button type="button" className="personal__link-btn" disabled={busy} onClick={() => command(journey, "REOPEN", {})}>
                        重开
                      </button>
                    </>
                  )}
                </span>
              </div>

              <p className="personal__empty-detail">
                确认节点 {state.confirmed_nodes.length} · 候选节点 {state.candidate_nodes.length} ·
                关系边 {state.edges.length} · 分支 {state.branches.length} · 阶段 {state.stages.length} ·
                未解决的问题 {state.unresolved_questions.length}
              </p>

              {pendingIntent && (
                <p className="personal__empty-note" role="status">
                  <span className="personal__status">回执未确认</span>
                  {`上次操作「${JOURNEY_COMMAND_LABEL[pendingIntent.command] ?? pendingIntent.command}」结果未知；已保留同一幂等键、原始 payload 与 expected_version（${pendingIntent.expectedVersion}），不会换新键重复提交。`}
                  {" "}
                  <button
                    type="button"
                    className="personal__link-btn"
                    disabled={busy}
                    onClick={() => {
                      const scope = `journey:${journey.id}`;
                      const intent = pendingIntent;
                      void sendCommandIntent(scope, intent);
                    }}
                  >
                    对账并重试同一操作（同一幂等键）
                  </button>
                </p>
              )}

              {state.confirmed_nodes.length > 0 && (
                <ul className="personal__save-list">
                  {state.confirmed_nodes.map((node) => (
                    <li key={node.node_id} className="personal__save">
                      <span className="personal__save-label">
                        {node.title}
                        {node.stage && <span className="personal__status">{node.stage}</span>}
                      </span>
                      {node.summary && <span className="personal__empty-detail">{node.summary}</span>}
                      <span className="personal__save-revision">
                        节点 {node.node_id.slice(0, 8)}
                        {node.parent_node_id ? ` · 上级 ${node.parent_node_id.slice(0, 8)}` : ""}
                        {node.branch_id ? ` · 分支 ${node.branch_id.slice(0, 8)}` : ""}
                        {node.checkpoint_ref
                          ? ` · Checkpoint 引用 ${JSON.stringify(node.checkpoint_ref).slice(0, 120)}（仅引用，不复制源内容）`
                          : ""}
                      </span>
                      <span className="personal__recent-meta">
                        <button
                          type="button"
                          className="personal__link-btn"
                          disabled={busy}
                          onClick={() => command(journey, "REMOVE_NODE", { node_id: node.node_id })}
                        >
                          移除节点
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {state.candidate_nodes.length > 0 && (
                <>
                  <p className="personal__panel-sub">候选节点（待你确认，不自动成为正式节点）</p>
                  <ul className="personal__save-list">
                    {state.candidate_nodes.map((node) => (
                      <li key={node.node_id} className="personal__save">
                        <span className="personal__save-label">
                          {node.title}
                          <span className="personal__status">推测 · 待确认</span>
                        </span>
                        {node.summary && <span className="personal__empty-detail">{node.summary}</span>}
                        <span className="personal__recent-meta">
                          <button
                            type="button"
                            className="personal__link-btn"
                            disabled={busy}
                            onClick={() => command(journey, "ACCEPT_CANDIDATE", { candidate_node_id: node.node_id })}
                          >
                            接受候选
                          </button>
                          <button
                            type="button"
                            className="personal__link-btn"
                            disabled={busy}
                            onClick={() => command(journey, "REJECT_CANDIDATE", { candidate_node_id: node.node_id })}
                          >
                            拒绝候选
                          </button>
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {state.edges.length > 0 && (
                <ul className="personal__save-list">
                  {state.edges.map((edge) => {
                    const edgeId = String(edge.edge_id ?? "");
                    const fromId = String(edge.from_node_id ?? "");
                    const toId = String(edge.to_node_id ?? "");
                    return (
                      <li key={edgeId} className="personal__save">
                        <span className="personal__save-label">
                          {nodeTitle(journey, fromId)} → {nodeTitle(journey, toId)}
                        </span>
                        <span className="personal__save-revision">边 {edgeId.slice(0, 8)} · {String(edge.edge_type ?? "FOLLOWS")}</span>
                        <span className="personal__recent-meta">
                          <button
                            type="button"
                            className="personal__link-btn"
                            disabled={busy}
                            onClick={() => command(journey, "REMOVE_EDGE", { edge_id: edgeId })}
                          >
                            移除边
                          </button>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}

              {state.stages.length > 0 && (
                <>
                  <p className="personal__panel-sub">阶段与 Checkpoint 引用（只保存引用，不复制源业务状态）</p>
                  <ul className="personal__save-list">
                    {state.stages.map((stage) => {
                      const stageId = String(stage.stage_id ?? "");
                      const nodeId = typeof stage.node_id === "string" ? stage.node_id : "";
                      return (
                        <li key={stageId} className="personal__save">
                          <span className="personal__save-label">
                            {String(stage.stage ?? "")}
                            <span className="personal__status">阶段</span>
                          </span>
                          <span className="personal__save-revision">
                            阶段 {stageId.slice(0, 8)}{nodeId ? ` · 关联节点 ${nodeTitle(journey, nodeId)}` : ""}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}

              {state.branches.length > 0 && (
                <ul className="personal__save-list">
                  {state.branches.map((branch) => {
                    const branchId = String(branch.branch_id ?? "");
                    const active = state.current_branch_id === branchId;
                    return (
                      <li key={branchId} className="personal__save">
                        <span className="personal__save-label">
                          {String(branch.name ?? "分支")}
                          <span className="personal__status">{active ? "当前分支" : "分支"}</span>
                        </span>
                        <span className="personal__save-revision">
                          {typeof branch.from_node_id === "string" && branch.from_node_id
                            ? `起点节点 ${nodeTitle(journey, branch.from_node_id)} · 保留原线，不覆盖`
                            : "起点未记录（历史分支数据，不推断起点）"}
                        </span>
                        <span className="personal__recent-meta">
                          {!active && (
                            <button
                              type="button"
                              className="personal__link-btn"
                              disabled={busy}
                              onClick={() => command(journey, "SWITCH_BRANCH", { branch_id: branchId })}
                            >
                              切换到此分支
                            </button>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}

              {state.unresolved_questions.length > 0 && (
                <>
                  <ul className="personal__empty-list">
                    {state.unresolved_questions.map((question, index) => (
                      <li key={`${journey.id}-q-${index}`}>
                        <strong>未解决</strong>
                        {question}
                      </li>
                    ))}
                  </ul>
                  <p className="personal__empty-detail">
                    未解决问题的编辑/解决命令是 API §17.1 的设计目标，未获独立命令级准入：当前仅展示，不提供新增、修改或解决操作，也不把未解决推断为已解决。
                  </p>
                </>
              )}

              {journey.journeyStatus !== "ARCHIVED" && (
                <div className="personal__form">
                  <label className="personal__field">
                    <span>新增确认节点</span>
                    <input
                      type="text"
                      value={nodeTitles[journey.id] ?? ""}
                      maxLength={200}
                      placeholder="节点标题（由你确认）"
                      onChange={(event) => setNodeTitles((prev) => ({ ...prev, [journey.id]: event.target.value }))}
                    />
                  </label>
                  <label className="personal__field">
                    <span>节点阶段（可选）</span>
                    <input
                      type="text"
                      value={nodeStages[journey.id] ?? ""}
                      maxLength={64}
                      placeholder="例如：线索梳理"
                      onChange={(event) => setNodeStages((prev) => ({ ...prev, [journey.id]: event.target.value }))}
                    />
                  </label>
                  <label className="personal__field">
                    <span>节点 Checkpoint 引用（可选，仅本旅程精确版本）</span>
                    <input
                      type="checkbox"
                      checked={Boolean(nodeCheckpointUse[journey.id])}
                      onChange={(event) => setNodeCheckpointUse((prev) => ({ ...prev, [journey.id]: event.target.checked }))}
                    />
                    <span className="personal__empty-detail">
                      {`记录本旅程当前版本（版本 ${journey.rowVersion}）的精确 Checkpoint 引用 {journey_id, journey_revision}；只保存引用，不复制源内容。不接受任意 JSON、EXP/Studio 未就绪来源或合成引用。`}
                    </span>
                  </label>
                  <button
                    type="button"
                    className="personal__primary-btn"
                    disabled={busy}
                    onClick={() => {
                      const value = (nodeTitles[journey.id] ?? "").trim();
                      if (!value) {
                        setError("TYPED_REF_INVALID");
                        return;
                      }
                      const stage = (nodeStages[journey.id] ?? "").trim();
                      const useCheckpoint = Boolean(nodeCheckpointUse[journey.id]);
                      const payload: Record<string, unknown> = {
                        title: value,
                        ...(stage ? { stage } : {}),
                        ...(useCheckpoint
                          ? { checkpoint_ref: { journey_id: journey.id, journey_revision: journey.rowVersion } }
                          : {}),
                      };
                      command(journey, "ADD_NODE", payload);
                      setNodeTitles((prev) => ({ ...prev, [journey.id]: "" }));
                      setNodeStages((prev) => ({ ...prev, [journey.id]: "" }));
                      setNodeCheckpointUse((prev) => ({ ...prev, [journey.id]: false }));
                    }}
                  >
                    添加节点
                  </button>
                  <label className="personal__field">
                    <span>创建分支</span>
                    <input
                      type="text"
                      value={branchNames[journey.id] ?? ""}
                      maxLength={80}
                      placeholder="分支名称"
                      onChange={(event) => setBranchNames((prev) => ({ ...prev, [journey.id]: event.target.value }))}
                    />
                  </label>
                  <label className="personal__field">
                    <span>分支起点（必须是已确认节点）</span>
                    <select
                      value={branchFroms[journey.id] ?? ""}
                      onChange={(event) => setBranchFroms((prev) => ({ ...prev, [journey.id]: event.target.value }))}
                    >
                      <option value="">选择分支起点节点</option>
                      {state.confirmed_nodes.map((node) => (
                        <option key={`branch-from-${journey.id}-${node.node_id}`} value={node.node_id}>
                          {node.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    className="personal__primary-btn"
                    disabled={busy || state.confirmed_nodes.length === 0}
                    onClick={() => {
                      const value = (branchNames[journey.id] ?? "").trim();
                      const fromNode = branchFroms[journey.id] ?? "";
                      if (!value || !fromNode) {
                        setError("TYPED_REF_INVALID");
                        return;
                      }
                      command(journey, "CREATE_BRANCH", { name: value, from_node_id: fromNode });
                      setBranchNames((prev) => ({ ...prev, [journey.id]: "" }));
                      setBranchFroms((prev) => ({ ...prev, [journey.id]: "" }));
                    }}
                  >
                    创建分支
                  </button>

                  {state.confirmed_nodes.length >= 2 && (
                    <>
                      <p className="personal__empty-detail">
                        新增关系边（两端必须是你已确认的节点；不会根据点击或浏览自动连线）
                      </p>
                      <label className="personal__field">
                        <span>关系边起点</span>
                        <select
                          value={edgeFrom[journey.id] ?? ""}
                          onChange={(event) => setEdgeFrom((prev) => ({ ...prev, [journey.id]: event.target.value }))}
                        >
                          <option value="">选择起点节点</option>
                          {state.confirmed_nodes.map((node) => (
                            <option key={`edge-from-${journey.id}-${node.node_id}`} value={node.node_id}>
                              {node.title}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="personal__field">
                        <span>关系边终点</span>
                        <select
                          value={edgeTo[journey.id] ?? ""}
                          onChange={(event) => setEdgeTo((prev) => ({ ...prev, [journey.id]: event.target.value }))}
                        >
                          <option value="">选择终点节点</option>
                          {state.confirmed_nodes.map((node) => (
                            <option key={`edge-to-${journey.id}-${node.node_id}`} value={node.node_id}>
                              {node.title}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="personal__field">
                        <span>关系边类型</span>
                        <select
                          value={edgeTypes[journey.id] ?? "FOLLOWS"}
                          onChange={(event) => setEdgeTypes((prev) => ({ ...prev, [journey.id]: event.target.value }))}
                        >
                          <option value="FOLLOWS">顺序（FOLLOWS）</option>
                          <option value="RELATED_TO">相关（RELATED_TO）</option>
                        </select>
                      </label>
                      <button
                        type="button"
                        className="personal__primary-btn"
                        disabled={busy}
                        onClick={() => {
                          const from = edgeFrom[journey.id] ?? "";
                          const to = edgeTo[journey.id] ?? "";
                          if (!from || !to || from === to) {
                            setError("TYPED_REF_INVALID");
                            return;
                          }
                          command(journey, "ADD_EDGE", {
                            from_node_id: from,
                            to_node_id: to,
                            edge_type: edgeTypes[journey.id] ?? "FOLLOWS",
                          });
                          setEdgeFrom((prev) => ({ ...prev, [journey.id]: "" }));
                          setEdgeTo((prev) => ({ ...prev, [journey.id]: "" }));
                        }}
                      >
                        添加关系边
                      </button>
                    </>
                  )}

                  <label className="personal__field">
                    <span>设置阶段</span>
                    <input
                      type="text"
                      value={stageInputs[journey.id] ?? ""}
                      maxLength={64}
                      placeholder="阶段名称（由你确认）"
                      onChange={(event) => setStageInputs((prev) => ({ ...prev, [journey.id]: event.target.value }))}
                    />
                  </label>
                  <label className="personal__field">
                    <span>阶段关联节点（可选）</span>
                    <select
                      value={stageNodes[journey.id] ?? ""}
                      onChange={(event) => setStageNodes((prev) => ({ ...prev, [journey.id]: event.target.value }))}
                    >
                      <option value="">不关联具体节点</option>
                      {state.confirmed_nodes.map((node) => (
                        <option key={`stage-node-${journey.id}-${node.node_id}`} value={node.node_id}>
                          {node.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    className="personal__primary-btn"
                    disabled={busy}
                    onClick={() => {
                      const stage = (stageInputs[journey.id] ?? "").trim();
                      if (!stage) {
                        setError("TYPED_REF_INVALID");
                        return;
                      }
                      const nodeId = stageNodes[journey.id] ?? "";
                      command(journey, "SET_STAGE", { stage, ...(nodeId ? { node_id: nodeId } : {}) });
                      setStageInputs((prev) => ({ ...prev, [journey.id]: "" }));
                      setStageNodes((prev) => ({ ...prev, [journey.id]: "" }));
                    }}
                  >
                    设置阶段
                  </button>
                </div>
              )}
            </section>
          );
        })
      )}
    </div>
  );
}
