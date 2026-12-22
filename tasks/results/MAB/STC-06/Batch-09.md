# 09｜Admin 审核、发布与撤回

STC-03／治理与专业 Gate。投稿发布链依赖 01 投稿、02 身份、08 精确修订。治理及发布源端归本卡，16 负责消费。

**依赖与并行**　四队列、运营授权和用户治理按01/02可先做，D00决定不得等待成稿。作品裁决另依赖08，发布消费由16接验。

**主责能力（46）**　ADM-001 ADM-002 ADM-003 ADM-004 ADM-005 ADM-006 ADM-007 ADM-008 ADM-009 ADM-010 ADM-011 ADM-012 ADM-013 ADM-014 ADM-015 ADM-016 ADM-017 ADM-018 ADM-019 ADM-020 ADM-021 ADM-022 ADM-023 ADM-024 ADM-025 ADM-026 ADM-027 ADM-028 ADM-029 ADM-030 ADM-031 ADM-032 DLG-006 DLG-009 GAT-006 GAT-007 GAT-008 GAT-009 GAT-010 KNO-006 KNO-022 KNO-024 KNO-025 KNO-026 STD-D07 XWK-011

**整卡准出**　覆盖全部ADM。逐区核总览与队列、任务迁移、版本比较、知识与权利矩阵、撤权影响、岗位和等级、质控审计、运行诊断。接Admin墨痕，实测单人多岗、退回重提、D05/G5分用途签发、发布与撤回。 D00授权与作品终签分离。专业签发不得自代。禁止作者自审、虚构审计、增加默认Owner终签或将未接通显示为零。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G1G2-02 · REV-G1G2-02-01 至 03

STD-D07 ADM-004 DLG-009 ADM-005 ADM-006 ADM-007 ADM-008 ADM-031

- 依据见 B3 A-01@1828+6483/A-02@1836+6496/A-03@1851+6509/A-04@1865+6522、C-04@3113+6678、SEC §14.3.1、API §10.5.1。
- 定位 `apps/web/app/admin/AdminWorkbench.tsx` → `apps/web/app/api/governance/gates/decisions/route.ts` → `apps/web/lib/studio-formal-qualification.ts` → `apps/web/lib/formal-publication-chain.ts` → `apps/web/lib/publication.ts`
- 搜索 `refreshDecided` L287。
- 搜索 `formalPublish` L184。
- 复用四主队列，分开候选与正式成果、列表与版本比较，按精确投稿快照回读。G5按 control.current_qualification_is_valid 的内容绑定判据统一复用，查 studio-formal-qualification.ts 的 CURRENT_AUDIT_DEP_SQL，避免仅凭旧日期失效或仅认 current_valid。身份、授权、权利等独立期限仍须核验。连续普通审批同账户合并至最高适用岗位，岗位记录分开。无触发政策不加 Owner 默认终签。
- **验收**　资格或权利失效、内容改变、撤权、作者自审、缺独立 Reviewer 回执均不得发布。核同修订提交、退回、重提、发布、撤回及审计。补测内容未变但旧日期已到。ADM-008 按原范围补证，专业 Gate 不参与普通去重。
- [整改原件](../MAB_第五步第二阶段WP-G1G2-02_G2八项共享能力逐项收敛与正式准出报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1G2-02_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-03、R-05。
