"use client";

// STC-04 P-02/P-03/W-05 控制区（Demo）：DemoActor 身份（不映射真实用户）、Grant 默认 DENY/撤回、
// 收藏/札记显式动作、导出/删除只做范围预览。
import type { PersonalDemoSnapshot } from "../../lib/personal/demo-personal-fixtures";
import { personalDemoRepository } from "../../lib/personal/demo-personal-repository";
import { DEMO_ACTORS } from "../../lib/mohen/demo/demo-fixtures";
import { readDemoSession } from "../../lib/mohen/demo/demo-session";

export default function ControlPanel({ snapshot }: { snapshot: PersonalDemoSnapshot }) {
  const session = readDemoSession();
  const actor = session ? DEMO_ACTORS[session.actor] : null;

  return (
    <div className="personal__control">
      <section className="personal__control-section" aria-labelledby="personal-demo-identity-heading">
        <h2 className="personal__panel-title" id="personal-demo-identity-heading">
          演示身份
        </h2>
        <p className="personal__panel-desc">
          以下为 DemoActor 演示身份，不映射 public.users / Account / Principal / 真实角色，不获得任何真实权限。
        </p>
        {actor ? (
          <dl className="personal__identity">
            <div className="personal__identity-row">
              <dt>身份</dt>
              <dd>{actor.label}</dd>
            </div>
            <div className="personal__identity-row">
              <dt>说明</dt>
              <dd>{actor.description}</dd>
            </div>
          </dl>
        ) : (
          <p className="personal__empty-note">演示身份读取失败。</p>
        )}
      </section>

      <section className="personal__control-section" aria-labelledby="personal-grant-heading">
        <h2 className="personal__panel-title" id="personal-grant-heading">
          PersonalDataGrant 授权
        </h2>
        <p className="personal__panel-desc">默认 DENY；授权限定主体、受托方、数据范围、用途、动作与期限，可撤回。</p>
        {snapshot.grants.length === 0 ? (
          <p className="personal__empty-note">暂无授权记录。</p>
        ) : (
          <ul className="personal__grant-list">
            {snapshot.grants.map((g) => (
              <li key={g.id} className="personal__grant">
                <div className="personal__grant-body">
                  <strong className="personal__grant-scope">{g.dataScope}</strong>
                  <span className="personal__grant-meta">
                    {g.grantee} · 用途：{g.purpose} · 动作：{g.allowedActions.join("、")}
                  </span>
                  <span className="personal__status">
                    {g.status === "ACTIVE" ? "有效" : "已撤回"}
                  </span>
                </div>
                {g.status === "ACTIVE" && (
                  <button
                    type="button"
                    className="personal__action"
                    onClick={() => personalDemoRepository.revokeGrant(g.id)}
                  >
                    撤回授权
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="personal__control-section" aria-labelledby="personal-saves-heading">
        <h2 className="personal__panel-title" id="personal-saves-heading">
          收藏
        </h2>
        <p className="personal__panel-desc">只记录用户明确动作，引用精确源对象@修订。</p>
        {snapshot.saves.length === 0 ? (
          <p className="personal__empty-note">暂无收藏。</p>
        ) : (
          <ul className="personal__save-list">
            {snapshot.saves.map((s) => (
              <li key={s.id} className="personal__save">
                <span className="personal__save-label">{s.label}</span>
                <span className="personal__save-revision">@ {s.revision}</span>
                <button
                  type="button"
                  className="personal__action"
                  onClick={() => personalDemoRepository.removeSave(s.id)}
                >
                  移除
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="personal__control-section" aria-labelledby="personal-notes-heading">
        <h2 className="personal__panel-title" id="personal-notes-heading">
          札记
        </h2>
        <p className="personal__panel-desc">个人札记与 Studio 研究札记分离；只记录你主动写下的内容。</p>
        {snapshot.notes.length === 0 ? (
          <p className="personal__empty-note">暂无札记。</p>
        ) : (
          <ul className="personal__note-list">
            {snapshot.notes.map((n) => (
              <li key={n.id} className="personal__note">
                <span className="personal__note-body">{n.body}</span>
                <button
                  type="button"
                  className="personal__action"
                  onClick={() => personalDemoRepository.removeNote(n.id)}
                >
                  删除
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="personal__control-section" aria-labelledby="personal-privacy-heading">
        <h2 className="personal__panel-title" id="personal-privacy-heading">
          隐私与数据管理
        </h2>
        <p className="personal__panel-desc">
          演示模式仅展示导出/删除的范围预览；不调用真实导出/删除 API，不写真实业务。
        </p>
        <p className="personal__privacy-note">
          可导出范围：兴趣脉络、继续体验、旅程、收藏、札记、授权记录（仅 DemoSession 内模拟）。
          删除个人记录不会删除源 EXP / Studio / WATCH / WorkRevision / 治理审计。
        </p>
        <button type="button" className="personal__action" disabled>
          导出（Demo 不可用）
        </button>{" "}
        <button type="button" className="personal__action" disabled>
          删除（Demo 不可用）
        </button>
      </section>
    </div>
  );
}
