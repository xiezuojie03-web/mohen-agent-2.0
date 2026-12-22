# 09｜Admin 审核、发布与撤回

STC-03／治理与专业 Gate。投稿发布链依赖 01 投稿、02 身份、08 精确修订。治理及发布源端归本卡，16 负责消费。

**依赖与并行**　四队列、运营授权和用户治理按01/02可先做，D00决定不得等待成稿。作品裁决另依赖08，发布消费由16接验。

**主责能力（46）**　ADM-001 ADM-002 ADM-003 ADM-004 ADM-005 ADM-006 ADM-007 ADM-008 ADM-009 ADM-010 ADM-011 ADM-012 ADM-013 ADM-014 ADM-015 ADM-016 ADM-017 ADM-018 ADM-019 ADM-020 ADM-021 ADM-022 ADM-023 ADM-024 ADM-025 ADM-026 ADM-027 ADM-028 ADM-029 ADM-030 ADM-031 ADM-032 DLG-006 DLG-009 GAT-006 GAT-007 GAT-008 GAT-009 GAT-010 KNO-006 KNO-022 KNO-024 KNO-025 KNO-026 STD-D07 XWK-011

**[已有实现与余项](README.md#reuse)**　复用 formalPublish、formalWithdraw 和旧修订的审核、撤回拒读证据。查四队列、影响评估、权限与审计差额，页面可见的决定理由不能充当已持久化记录。新项目另核同版提交。

**整卡准出**　覆盖全部ADM。逐区核总览与队列、任务迁移、版本比较、知识与权利矩阵、撤权影响、岗位和等级、质控审计、运行诊断。接Admin墨痕，实测单人多岗、退回重提、D05/G5分用途签发、发布与撤回。 D00授权与作品终签分离。专业签发不得自代。禁止作者自审、虚构审计、增加默认Owner终签或将未接通显示为零。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G1G2-02 · REV-G1G2-02-01 至 03

<a id="wp-g1g2-02-scope"></a>

**施工承接**　主核 46 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜ADM-010 ADM-023 KNO-022 KNO-024 KNO-026
- 先核设计｜KNO-006 KNO-025
- 核补充范围｜ADM-005 ADM-012 ADM-020 DLG-006
- 定点整改｜ADM-001 ADM-002 ADM-003 ADM-004 ADM-006 ADM-007 ADM-019 ADM-022 ADM-024 ADM-026 ADM-027 ADM-028 ADM-029 ADM-031 ADM-032 DLG-009 GAT-006 GAT-007 GAT-008 GAT-009 GAT-010 STD-D07 XWK-011
- 仅核生产证据｜ADM-008 ADM-009 ADM-011 ADM-018 ADM-021 ADM-030
- 追溯不增项｜ADM-013 ADM-014 ADM-015 ADM-016 ADM-017 ADM-025

**复用**　DLG-009 ← [WP-G7-05](Batch-02.md#wp-g7-05-scope)，ADM-018 ← [WP-G7-02](Batch-01.md#wp-g7-02-scope)，ADM-021 ← [WP-G7-02](Batch-01.md#wp-g7-02-scope)，ADM-030 ← [WP-G7-02](Batch-01.md#wp-g7-02-scope)。共享证据按动作引用。

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- ADM-001 ADM-002 ADM-003 ADM-022 ADM-029 ADM-032 XWK-011｜A-01/02，复用四队列，核总览数字、唯一责任项、迁移历史、风险与返回锚点。进入业务对象重验岗位。无保留事项不加默认终签，缺记录不可填零。复用现有任务源；不自建事件账、风险表或自动解限，Owner表单只写已核准的源服务。
- ADM-009 ADM-010 ADM-011 ADM-012 ADM-013 ADM-014 ADM-015 ADM-016 ADM-017｜A-02，公开目录、资产列表与详情按当前修订核来源、关系、用途及影响。撤回后目录拒读；未知权利不视为允许。只读和证据限制分别保持。
- ADM-018 ADM-019 ADM-020 ADM-021 ADM-030｜A-04，01供身份隔离。用户、等级、岗位及授权分别核验；同账户连续普通审批去重，留各岗位记录。越权切换拒绝，独立签发不合并。ADM-019仅核只读详情，账号不能替代Principal。
- ADM-023 ADM-024 ADM-025 ADM-026 ADM-027 ADM-028｜A-02/03，分开质量规则、检查结果、运行健康、诊断及操作回执。按准入只读详情和恢复建议；已授权动作确认后回读审计，禁止由诊断直接重跑。只读详情不新增处置写入；确认及影响预览复用原动作，不扩建事件库。
- DLG-006 KNO-006 KNO-024 KNO-025 KNO-026 GAT-006｜M5-01，D05与G5按消费者、用途、范围、修订逐次核验六类L5表达。研究可读不推定公开可用，Agent许可不能传给舞台。旧第2类先核现行依据。
- KNO-022 GAT-007 GAT-008 GAT-009 GAT-010｜A-03/C-04，核Reviewer资格、签发主体、用途、版本及撤销。用一处内容或权利变化验证精确失效，16核拒读；普通审批不能替代专业Gate。

**原整改与关联范围**　STD-D07 ADM-004 DLG-009 ADM-005 ADM-006 ADM-007 ADM-008 ADM-031

- 依据见 B3 A-01@1828+6483/A-02@1836+6496/A-03@1851+6509/A-04@1865+6522、C-04@3113+6678、SEC §14.3.1、API §10.5.1。
- 定位 `apps/web/app/admin/AdminWorkbench.tsx` → `apps/web/app/api/governance/gates/decisions/route.ts` → `apps/web/lib/studio-formal-qualification.ts` → `apps/web/lib/formal-publication-chain.ts` → `apps/web/lib/publication.ts`
- 搜索 `refreshDecided` L287。
- 搜索 `formalPublish` L184。
- 复用四主队列，分开候选与正式成果、列表与版本比较，按精确投稿快照回读。G5按 control.current_qualification_is_valid 的内容绑定判据统一复用，查 studio-formal-qualification.ts 的 CURRENT_AUDIT_DEP_SQL，避免仅凭旧日期失效或仅认 current_valid。身份、授权、权利等独立期限仍须核验。连续普通审批同账户合并至最高适用岗位，岗位记录分开。无触发政策不加 Owner 默认终签。
- **验收**　资格或权利失效、内容改变、撤权、作者自审、缺独立 Reviewer 回执均不得发布。核同修订提交、退回、重提、发布、撤回及审计。补测内容未变但旧日期已到。ADM-008 按原范围补证，专业 Gate 不参与普通去重。
- [整改原件](../MAB_第五步第二阶段WP-G1G2-02_G2八项共享能力逐项收敛与正式准出报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1G2-02_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-03、R-05。
