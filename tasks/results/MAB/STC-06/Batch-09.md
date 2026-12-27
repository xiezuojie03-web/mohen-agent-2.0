# 09｜Admin 审核、发布与撤回

**第一次强制验收｜09转10前**　向 Owner 交同一真实项目的委托、研究、成稿、自然语言改稿、重开、精确版本交付及真实提交回执。仅草稿不报验。本人未明确通过停在09，技术通过也不得开10。公开阅读留16补验。 见 [PLAN §3.4](../../../implementation/MAB/PLAN.md)。

STC-03／治理与专业 Gate。投稿发布链依赖 01 投稿、02 身份、08 精确修订。治理及发布源端归本卡，16 负责消费。

**本卡依赖**　四队列、运营授权和用户治理按01/02可先做，D00决定不得等待成稿。作品裁决另依赖08，发布消费由16接验。

**主责能力（46）**　ADM-001 ADM-002 ADM-003 ADM-004 ADM-005 ADM-006 ADM-007 ADM-008 ADM-009 ADM-010 ADM-011 ADM-012 ADM-013 ADM-014 ADM-015 ADM-016 ADM-017 ADM-018 ADM-019 ADM-020 ADM-021 ADM-022 ADM-023 ADM-024 ADM-025 ADM-026 ADM-027 ADM-028 ADM-029 ADM-030 ADM-031 ADM-032 DLG-006 DLG-009 GAT-006 GAT-007 GAT-008 GAT-009 GAT-010 KNO-006 KNO-022 KNO-024 KNO-025 KNO-026 STD-D07 XWK-011

**[已有实现与余项](README.md#reuse)**　复用 formalPublish、formalWithdraw 和旧修订的审核、撤回拒读证据。查四队列、影响评估、权限与审计差额，页面可见的决定理由不能充当已持久化记录。新项目另核同版提交。

**整卡准出**　覆盖全部ADM。逐区核总览与队列、任务迁移、版本比较、知识与权利矩阵、撤权影响、岗位和等级、质控审计、运行诊断。接Admin墨痕，实测单人多岗、退回重提、D05/G5分用途签发、发布与撤回。 D00授权与作品终签分离。专业签发不得自代。禁止作者自审、虚构审计、增加默认Owner终签或将未接通显示为零。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## 本卡施工速查

**动工边界**　原 A 线设计范围 DLG-006 KNO-006 KNO-025 ADM-020 ADM-005 ADM-012。原保留、继承或补证范围 KNO-026 KNO-022 KNO-024 ADM-013 ADM-014 ADM-015 ADM-016 ADM-017 ADM-025 ADM-004 ADM-008 ADM-009 ADM-011 ADM-018 ADM-021 ADM-030 ADM-010 ADM-022 GAT-006 GAT-007 GAT-008 GAT-009 GAT-010。[按本卡筛准入](Sources.md#scope-filter)，后续明确授权仅覆盖对应动作；未列项也须核原限制。

**冻结版验收**　用08的同一 work、revision、submission 从列表进入详情，审批前另存新草稿。按 API §15.1 核列表、详情、决定及指针均未换版。错配引用、同主体换号自审、撤权后重放均不得新增决定或发布。合法决定与实际发布分别取证。

先核下表对应的现有回执，仍有差额才动工。左列定位原范围、代码与验收，右列核设计增量、限制和明细。中列是重点用例，整卡准出仍覆盖全部适用项。按 [专业合同索引](Sources.md#contracts) 取对应条款。

| 工作包 | 核差动作与预期结果 | 设计与明细 |
|---|---|---|
| [WP-G1G2-02](#wp-g1g2-02-scope) · 治理 | 投稿 v1 后再改 v2，API-009 返回精确引用，API-010 按 API §15.1 及投稿快照审 v1，缺失不得成功返回空对象。核队列筛选、越权拒绝及发布撤回指针，交16。 | [Admin §9.7–9.9](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/Admin/Admin治理对象权限与审核发布技术规范_V1.1.md) · [API §15、15.1](../../../../specs/API_TOOL_CONTRACT.md) · [权限 §14](../../../../specs/SECURITY_ACCESS_CONTRACT.md) · [逐项验法](#wp-g1g2-02-delta) |

## WP-G1G2-02 · REV-G1G2-02-01 至 03

**A18现行增量**：同卡末节 “A18 WP-G1G2-02 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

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

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

<a id="wp-g1g2-02-delta"></a>

### A18 WP-G1G2-02 定点工程依据

**现行主核：46项。** DLG-009 DLG-006 KNO-026 KNO-006 KNO-022 KNO-024 KNO-025 STD-D07 ADM-007 ADM-013 ADM-014 ADM-015 ADM-016 ADM-017 ADM-019 ADM-020 ADM-024 ADM-025 ADM-027 ADM-028 ADM-004 ADM-005 ADM-006 ADM-008 ADM-009 ADM-011 ADM-012 ADM-018 ADM-021 ADM-026 ADM-029 ADM-030 ADM-031 ADM-001 ADM-002 ADM-003 ADM-010 ADM-022 ADM-023 ADM-032 GAT-006 GAT-007 GAT-008 GAT-009 GAT-010 XWK-011 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W2b1 D05具名消费/事实分路、W2b2投稿真实快照、W3b Admin V1.7四队列/治理/审批发布、W1b ProductLevel治理机制；ADM013/015第7类保留，真实预约及配置键未知拒绝，独立Gate/审核/出版分开。

<details>
<summary>展开 WP-G1G2-02 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接46条；不是46个新工程任务）**：

- **RC-SHARED-02**（原E2；配合WP-G3-01）：Studio producer资格不能直接复用WATCH consumer，formalPublish与消费读入口须逐目标重核；验法：同精确Revision按consumer/purpose/scope及display核，错用途拒绝、撤权即时；分别审查发布与消费，不再造资格真源；现行W1a §12.3 / SAD Lease / Gate V3.2 / 具体设计已补；实际授权/角色/运行/资格仍独立HOLD，不重放。
- **GAT-006-S6-01**（原D2/D3＋E2/E3/E5）：D2/D3＋E2/E3/E5；验法：准确建立各用途/consumer/精确Revision资格与合法权利，公开WATCH逐请求核目标consumer；同一新作品从D/L/G→投稿→独立审核→发布→消费、撤回/权利/资格变化拒读，不能拼接旧作品或将Producer PASS当公开资格；现行W1a §12.3 / SAD Lease / Gate V3.2 / 具体设计已补；实际授权/角色/运行/资格仍独立HOLD，不重放。
- **GAT-009-S6-01**（原E2/E3/E5）：E2/E3/E5；验法：必须按Artifact@Revision、Purpose/Scope/Consumer、规则、依赖、Reviewer、权利及当前合法性逐次校验；错用途/错修订/撤销、缓存失效拒绝；可解释展示精确绑定，不重复造资格真源。
- **RC-SHARED-12.a**（原D2/D3）：D05六类L5方法生产字段／责任／失败验收映射不足；验法：六类方法适用性、字段/对象、生产责任与回执/质量/失败契约；不重开已确立的Gate；现行W2b1 §12.6 / AGENT_PRO KAD6.3 / P5 §9.6—9.7 / W/A/P真实method/job/input/output与目标consumer、P08精确闭包；旧候选与真实运行/权限依然各自HOLD。
- **RC-SHARED-12.b**（原E3候选）：D05现有专业产出与所需字段/回执未全衔接；验法：仅对明确定义已授权字段和回执接通，继承历史阶段回执；不以未定义项判E；A17 E3已有义务＋D3物理依赖：专业八方法和六类L5产消已定义；真实差额在各类型字段/Registry执行/Receipt与部署绑定，未冻结的具体机器接口才补D；不重写方法。
- **KNO-025-S6-01**（原D2/D3候选；配合WP-G3-01）：D2/D3候选；验法：逐六投影及实际适用consumer/purpose/scope/Revision核已定义义务，缺设计具体列、已有明确资格绑定工程归RC-SHARED-02等；A17 E2/E3＋D3仅实际发布动作映射：消费者、purpose、scope、Revision互相独立已明确，区分producer/visual/agent/watch目标；只补实际publication_action/purpose命名与逐用途绑定缺失，不因0数据判D；现行W2b1 §12.6 / AGENT_PRO KAD6.3 / P5 §9.6—9.7 / W/A/P真实method/job/input/output与目标consumer、P08精确闭包；旧候选与真实运行/权限依然各自HOLD。
- **GAT-010-S6-01**（原E1/E3/E5；配合WP-G5-05）：E1/E3/E5；验法：复用可信Reviewer精确audit_id/理由/幂等request与blocked_count；精确Revision依赖/影响及逐消费者立即阻断、合法未受影响分支继续、缓存拒读、合法重审/恢复；不得为旧数据猜测Revision或代签；真实同对象撤销后果未证留E5。
- **ADM-017-S6-01**（原D2/E3；配合WP-G5-05）：D2/E3；验法：定义并展示精确影响与未知、再评估、合法后续动作；复用依赖图，不另建影响真源或自动撤权；现行W3b §12.9 / Admin V1.7 §9.7—9.9 / API §15 / 具名四队列/治理详情/影响、精确发布配置已补；实际批准/预约/设置键仍分离。
- **RC-SHARED-10.b**（原E4/E3；配合WP-G7-05）：68历史RUNNING无finished_at、在案风险对账不全；验法：逐Run真实回执/终态判断、恢复/关闭与风险路由，不能将历史记录当活进程；依前项。
- **ADM-026-S6-01**（原E3）：E3；验法：同运行ID显示实时证据/最后更新时间、回执及迁移来源可回查；unknown不宣称健康或失败，不执行恢复。
- **ADM-027-S6-01**（原E1/E3/HOLD）：E1/E3/HOLD；验法：区分配置就绪/实际健康/真实运行，单Run源证据与未知状态；仅接获准诊断，不触发真实恢复。
- **ADM-032-S6-01**（原E1/E3；配合WP-G5-05）：E1/E3；验法：精确风险源、影响范围、真实主队列迁移/分派和源Receipt，按真实变更信号独立重审，unknown保持HOLD，禁止自动解锁或再发布。
- **ADM-001-S6-01**（原E1/E3）：E1/E3；验法：已批准周责任统计按真实主体/终态/时间段，明示覆盖/未知、保留源精确对象可回查；不造新的治理真源。
- **ADM-019-S6-01**（原E1/E3）：E1/E3；验法：授权管理员从用户列表进入精确用户详情，数据层次清楚、失效/拒绝明确；不将Account标签升格Grant。
- **A-01-finding-4**（原E5；配合WP-G4-05/WP-G1-03/WP-G6-04/WP-G4-04/WP-G1-08/WP-G3-01）：四类队列详情/真实操作及角色反例未验；验法：合格运营身份逐队列正反、精确对象回执；继承Batch09 18/18读取。
- **A-02-finding-4.a**（原E5；配合WP-G4-05/WP-G1-03/WP-G6-04/WP-G4-04/WP-G1-08/WP-G3-01）：治理动作真实Operator浏览器/E2E未验（与迁移来源独立）；验法：整改后实际对象/授权操作和历史回执、失败/重复/异主反例，非零行/只读证据。
- **A-01-finding-2.a**（原E1）：Admin队列无法按精确对象进入详情、返回原筛选；验法：队列对象ID/修订/返回锚点；精确详情、返回原筛选且错对象拒绝。
- **A-01-finding-2.b**（原E3）：队列动作仅记账/未路由，不能完成真实源业务；验法：按既定源动作合同接真实路由与回执；重复/拒绝/失败不虚报成功。
- **ADM-029-S6-01**（原E1/E3及D2校准）：E1/E3及D2校准；验法：各真实源对象只有一个主队列，按明确责任判别、完整筛选分页/精确返回与可核动作回执；未明确HOLD类别先A线；现行W3b §12.9 / Admin V1.7 §9.7—9.9 / API §15 / 具名四队列/治理详情/影响、精确发布配置已补；实际批准/预约/设置键仍分离。
- **ADM-002-S6-01**（原E1/E3）：E1/E3；验法：重放同key同payload、查真实源状态后显式恢复，异payload/版本冲突拒绝，保留用户草稿及证据。
- **XWK-011-S6-01**（原E3/E5）：E3/E5；验法：按B3 §11.6.3/.7/.9与G-05复用真实领域业务对象，精确Revision→目标重验→原队列/筛选/选择返回；权限变化显式拒绝，不另建治理账本。
- **ADM-028-S6-01**（原E1）：E1；验法：用户看到对象/Revision/影响/权限并显式复核确认，过期拒绝、失败保留；账本不代表源动作成功，不新表。
- **A-01-finding-3.a**（原D2）：ADM-022：研究HOLD原因与Owner/Studio/Agent责任分流缺施工规则；验法：补holdReason/责任主体、可执行决定、回写状态/Receipt与异常验收；现行W3b §12.9 / Admin V1.7 §9.7—9.9 / API §15 / 具名四队列/治理详情/影响、精确发布配置已补；实际批准/预约/设置键仍分离。
- **A-01-finding-3.b**（原E3候选）：13个研究HOLD均误归Owner、源业务回写未接；仅已明确规则段可整改；验法：按正式分流逐例归属、决策回执和源状态一致；未知不得默认Owner；A17 E3明确Owner原则；D2/D3分流具体桥接：仅实际Owner保留事项可归Owner；全HOLD旧接续冲突需原位校准，已明普通系统/Agent/Studio分流工程；13条误归不是13真实决定。
- **A-02-finding-3.a**（原E2）：治理动作幂等键只去重、不比较payload/actor，失败重试UI随机键；验法：同键同主体同payload重放；不同时拒绝；客户端持久重试键。
- **A-02-finding-3.b**（原E2）：治理动作expected_version只记录不校验、task_ref未绑定源对象；验法：过期版本/他任务拒绝且零写入；成功源对象版本和回执一致。
- **ADM-023-S6-01**（原E2/E3）：E2/E3；验法：每个专属动作同key/payload返回原结果，异payload拒绝、未知对账，retire/revoke记录真实actor/authority/reason/target版本；不改变Owner-only与机器只读独立。
- **A-02-finding-1.a**（原D2/D3）：ADM014/016/017/012治理报告/影响评估证据、决定与闭合规格部分，缺可执行对象与状态合同；验法：明确每种治理对象、精确资产/修订、事实证据/行动、决定与关闭条件、权限/异常/验收；ADM013/015第7类不扩；不得以装配代替；现行W3b §12.9 / Admin V1.7 §9.7—9.9 / API §15 / 具名四队列/治理详情/影响、精确发布配置已补；实际批准/预约/设置键仍分离。
- **A-02-finding-2.a**（原E3）：QualityReport聚合后无法精确钻取对象/修订/证据；验法：可按报告钻取精确对象与证据，并按权利拒绝；零检查行不代替结果。
- **A-02-finding-2.b**（原D2候选）：ImpactAssessment源级关闭规则/命名对象与实际关联不完整，先核A-02-finding-1设计分句【仅同一实施子句引用A-02-finding-1.a→WP-G1G2-02，保留独立验收】；验法：明确风险→受影响对象/处置→证据→关闭规则，再依合同确认E差额；现行W3b §12.9 / Admin V1.7 §9.7—9.9 / API §15 / 具名四队列/治理详情/影响、精确发布配置已补；实际批准/预约/设置键仍分离。
- **ADM-014-S6-01**（原D2/E3）：D2/E3；验法：从精确资产修订逐级回查合法SourceVersion/Raw/ReadUnit/Evidence，unknown/异主/撤权显式；先补具体合同，不造新真源；现行W3b §12.9 / Admin V1.7 §9.7—9.9 / API §15 / 具名四队列/治理详情/影响、精确发布配置已补；实际批准/预约/设置键仍分离。
- **ADM-016-S6-01**（原D2/E3）：D2/E3；验法：先补最小矩阵精确对象/Revision×动作/purpose/scope与未知拒绝；复用权利/Gate/Grant真源，不扩权限；现行W3b §12.9 / Admin V1.7 §9.7—9.9 / API §15 / 具名四队列/治理详情/影响、精确发布配置已补；实际批准/预约/设置键仍分离。
- **ADM-012-S6-01**（原D2/E1/E3）：D2/E1/E3；验法：最小可施工AssetDetail字段与对象关系/权限、源失败可见，结合已批准字段接真实结构化详情，禁止跨Owner私有正文泄露；现行W3b §12.9 / Admin V1.7 §9.7—9.9 / API §15 / 具名四队列/治理详情/影响、精确发布配置已补；实际批准/预约/设置键仍分离。
- **ADM-024-S6-01**（原E1/E3/HOLD）：E1/E3/HOLD；验法：先落实获准只读详情与机器来源区分；未获准Finding保持HOLD，不伪造人工决定或新表。
- **ADM-025-S6-01**（原E1/E3）：E1/E3；验法：按精确对象/事件检索、原始授权和决定读回、返回筛选；源域失败/空态显式，不建第二治理记录表。
- **ADM-003-S6-01**（原E3）：E3；验法：明确任务引用与状态轴，逐域可回查原始回执，缺域/关联明示UNKNOWN，不用零行判从未操作。
- **RC-REVIEW-33.a**（原D3候选）：审批/发布适用政策、具名主体和利益冲突逐动作规则未全；验法：先按正式政策判逐件适用条件；同非创作者Reviewer/Publisher非当然违规，不要求第二自然人；A17 D3仅具体逐动作冲突政策；既有规则E2：单人可兼岗与普通审核发布可兼任已明，非作者独立Reviewer及Gate独立、具名Grant各自，未明具体政策场景才补。不得要求额外Owner签；现行W3b §12.9 / Admin V1.7 §9.7—9.9 / API §15 / 具名四队列/治理详情/影响、精确发布配置已补；实际批准/预约/设置键仍分离。
- **RC-REVIEW-33.b**（原E2）：跨账户同Principal自审不能只比较creator字符串；验法：真实主体归一、跨账号同Principal反例、合法角色正向；不推历史滥用；Editorial幂等另A03-finding-3。
- **A-03-finding-3**（原E2；配合WP-G7-02/WP-G3-01）：Editorial幂等查找先于身份和输入校验；验法：同键不同actor/payload拒绝，自审冲突不绕过；限定已有ACL并保持独立Gate。
- **A-03-finding-4**（原POS；配合WP-G7-02/WP-G3-01）：Gate/Editorial ACL分离与有效资格重算局部已证；不推生产签核或全资格成功；验法：不新增缺陷；沿A-03/AUTH专项继续。
- **ADM-031-S6-01**（原E2）：E2；验法：对精确WorkRevision校验角色/主体/适用政策、独立Gate，不合规阻断；普通允许同Reviewer/Publisher保留独立动作回执，禁止伪造独立签名。
- **ADM-004-S6-01**（原CORRECTION/HOLD）：CORRECTION/HOLD；验法：消除误导文案，逐件判断适用政策；若将来有明确触发才按正式合同实现/验证，不新增默认门。
- **WP-G1G2-02-S6-IND-03**（原E1）：Admin误称Owner创作必需独立责任确认，现行ADM004政策未规定必触发；验法：按 SECURITY §14.3/14.3.1 分测普通 Owner 创作与确需外部控制的政策。仅后者展示相应额外确认门；两者均验证同 Principal 跨账号作者自审被拒。
- **GAT-007-S6-01**（原E3/E5；保留授权范围）：E3/E5；保留授权范围；验法：在合法独立身份下回读候选/证据/精确版本、签发/拒绝/撤销理由及审计；通过现有受控服务，不放开Preview/Operator端旁路、不虚构第二人；正负路径与普通审核发布分离。
- **ADM-009-S6-01**（原E1/D3候选；配合WP-G3-01）：E1/D3候选；验法：按精确Pointer/Revision及目标资格诚实呈现，未具资格安全拒绝；核已批准计划/历史范围才实施，不建第二目录；A17 E1不可用提示；D3候选定时发布范围：never_qualified仍WATCH入口差额直接E；定时发布政策、确切版/实际Actor/到期重验与取消回执需具体定义，原旧任务不视正式授权；现行W3b §12.9 / Admin V1.7 §9.7—9.9 / API §15 / 具名四队列/治理详情/影响、精确发布配置已补；实际批准/预约/设置键仍分离。
- **GAT-008-S6-01**（原D3文档一致性＋E5）：内容绑定有效期Owner政策优先，撤回旧无条件日历安全缺陷；具体迁移/用途正向待验，实际身份Credential另时效；验法：验收内容/依赖/权利范围/用途消费者/规则版本五类变化阻断，撤销或停用Reviewer/策略、签发授权过期拒绝；长期资格须有依据与复审条件、NULL到infinity一致、历史legacy不晋级，旧日期不作统一失效。若正式特定授权另有时间限制在对应动作明确拒绝；不再将仅日期变化直接统计安全缺陷，不部署修改；现行W1a §12.3 / SAD Lease / Gate V3.2 / 具体设计已补；实际授权/角色/运行/资格仍独立HOLD，不重放。 **现行定点纠偏：** 内容绑定有效期Owner政策优先，撤回旧无条件日历安全缺陷；具体迁移/用途正向待验，实际身份Credential另时效。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：RC-SHARED-09→WP-G5-05；RC-SHARED-10.a→WP-G7-05；STD-D05-S6-01→WP-G1-08；RC-SHARED-05.a→WP-G7-02；G03-FINAL-03→WP-G4-05；RC-REVIEW-17→WP-G7-01；RC-REVIEW-19→WP-G1-03；DLG-007-S6-01→WP-G7-05。

**历史问题现行处置**（先读每行首句，原记录仅用于定位，不以旧状态开工）：
- MH-A08-E2-001 跨账号同 Principal 禁止自审，角色兼任按实际政策另核。 原记录（仅追溯） · E2_CONFIRMED_SCOPED：跨Account同Principal作者自审判断不能只做文本比较；同非创作者Reviewer/Publisher政策允许时不当然违规，不虚构第二自然人；验收：同一Principal多Account自审正反测试通过；不同Principal合法Reviewer路径通过；审计记录可追溯；源RC-REVIEW-33.a/RC-SHARED-05.a.

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-001 GET /api/admin/assets（P/E5）：listAssets(kind,status,q)，fresh operator，台账非知识资格或完整分页；A-02/ADM资产，按实际授权及当前资格、筛选分页；原动作 API-001→FA-057-01/FA-X-027。 [查路由](../../../../apps/web/app/api/admin/assets/route.ts)
- API-002 GET /api/admin/gates/audits（P/E5）：最近50 GateAudit只读，非专业签发或候选队列；A-03/GAT-007/008；审计有效性和独立专业审查；原动作 API-002→FA-057-02/FA-X-030。 [查路由](../../../../apps/web/app/api/admin/gates/audits/route.ts)
- API-004 GET /api/admin/metrics（P/E5）：四类真实计数、runtime readiness、private no-store，非对象趋势或完整验证；A-02/ADM指标，真实口径与未知状态；原动作 API-004→FA-010-01/FA-052-01。 [查路由](../../../../apps/web/app/api/admin/metrics/route.ts)
- API-005 GET /api/admin/metrics/:id（P/E3）：metric_id返回全局engagement且granular:false，不冒单对象统计；A-02，按已批准指标逐对象范围；粒度未定先设计；原动作 API-005→FA-052-02/FA-X-023。 [查路由](../../../../apps/web/app/api/admin/metrics/[id]/route.ts)
- API-006 GET /api/admin/metrics/engagement（P/E5）：登录operator，全局engagement及available，未证逐对象范围；A-02；适用指标口径；原动作 API-006→FA-056-01/FA-X-026。 [查路由](../../../../apps/web/app/api/admin/metrics/engagement/route.ts)
- API-009 GET /api/admin/submissions（P/E3）：listSubmitted不接筛选分页请求；A17 E3：GET仅listSubmitted()，无req分页/筛选，Admin队列精确对象和页/筛选回程；保留Owner/Reviewer现有Guard，不新增目录真源；原动作 API-009→FA-053-01/FA-X-028。 [查路由](../../../../apps/web/app/api/admin/submissions/route.ts)
- API-010 GET /api/admin/submissions/:id（P/E3）：getLatestRevision而非明确提交快照，缺失返回200 null；A17 E3/E2风险：实际getLatestRevision(id)而非冻结SubmissionSnapshot，空返回200/null；现行 Admin V1.7 §9.7—9.9 与 API §15.1 按冻结投稿核对，逐对象角色/精确版读取，错版/无权拒；不推实际泄露；原动作 API-010→FA-053-02。 [查路由](../../../../apps/web/app/api/admin/submissions/[id]/route.ts)
- API-020 GET /api/governance/gates/requests（P/E3）：reviewer/operator读最近50 gate_audits，不是待审candidate；A-03/GAT-007/ADM-029；实际独立审查对象；原动作 API-020→FA-062-01。 [查路由](../../../../apps/web/app/api/governance/gates/requests/route.ts)
- API-023 GET /api/public/evidence/:id（P/HOLD）：服务端evidence_on_demand、quote scope、UUID，缺资格503及字段白名单；W-04/X-01/GAT-006；不得借其他consumer；原动作 API-023→FA-036-02/FA-048-01。 [查路由](../../../../apps/web/app/api/public/evidence/[id]/route.ts)
- API-025 GET /api/public/works（P/E2）：listWatchEligible/no-store，共用目标consumer差额；W-01/M5-01/GAT-006；真实目标资格/权利；原动作 API-025→FA-005-01/FA-008-01。 [查路由](../../../../apps/web/app/api/public/works/route.ts)
- API-027 GET /api/public/works/:id/eligibility（P/E2）：eligible及不公开通用reason，无精确请求版本；W-01/W-04；资格状态与隐私；原动作 API-027→FA-030-02。 [查路由](../../../../apps/web/app/api/public/works/[id]/eligibility/route.ts)
- API-028 GET /api/public/works/:id/program（P/E2）：eligible work.content节目单，no-store；W-01/M5-01/RC20；精确正文、目标资格；原动作 API-028→FA-031-01/FA-X-013。 [查路由](../../../../apps/web/app/api/public/works/[id]/program/route.ts)
- API-050 POST /api/admin/publications（P/E2）：POST独立publishWork及run_due；正式链重验，目标consumer仍共享差额，HTTP200 ok:false；A-03/C-04/GAT-006；精确版本和失败语义；原动作 API-050→FA-055-01。 [查路由](../../../../apps/web/app/api/admin/publications/route.ts)
- API-051 POST /api/admin/publications/:id/unpublish（P/E2_CANDIDATE）：再次读取session，可缺operator uid而formalWithdraw default system；不推越权；A17 E2候选：第一次isOperator fresh，第二次getSessionUser可能无UID而formalWithdraw回退system；静态竞态风险，不声称已越权。真实具名Actor、精确发布指针及审计；原动作 API-051→FA-055-03。 [查路由](../../../../apps/web/app/api/admin/publications/[id]/unpublish/route.ts)
- API-052 POST /api/admin/publications/schedules（E2_D3_CANDIDATE）：schedule/cancel只work/schedule id，预约只验存在，取消不返回实际行；未定精确修订自动发布范围；A17 D3适用政策＋E2：schedule仅work_id/publish_at，cancel总true，processDueSchedules以scheduler当前latest路径重验资格但未钉死预约Revision；是否允许未来定时公开需有效政策。不得擅自安排发布；原动作 API-052→FA-055-02。 [查路由](../../../../apps/web/app/api/admin/publications/schedules/route.ts)
- API-054 POST /api/admin/settings（E2_D3_CANDIDATE）：operator非空key后泛型settings upsert，未见键白名单/版本/Actor；A17 D3允许键/值与Actor政策＋E2已明白名单：API_TOOL明文要求服务层列举key whitelist与非法key400，当前setSetting泛型upsert；明确允许配置+scope/版本/Actor，其余拒绝。GET/POST当前fresh operator不重补旧鉴权；原动作 API-054→FA-061-02。 [查路由](../../../../apps/web/app/api/admin/settings/route.ts)
- API-055 POST /api/admin/submissions/:id/decision（E2_E3）：legacy approve直接publish，reject直接更新submitted；正式Reviewer独立API062；业务失败200；A17 E2/E3：approve直接publishWork不产生独立ReviewerDecision；实际formalPublish/legacy eligibility仍需已批准精确版，不能说无审核即可公开。reject直改submitted；已明确失败状态迁移兼容与独立Reviewer合同；原动作 API-055→FA-054-01。 [查路由](../../../../apps/web/app/api/admin/submissions/[id]/decision/route.ts)
- API-056 POST /api/admin/submissions/batch（E2_E3）：批量approve发布/reject直写，skip非字符串、reject无逐项真实失败；A17 E2/E3及D3适用范围：批量approve同publishWork既有资格门、reject函数update且总true，非字符串skip；不能作为独立逐件真实决定，批量准入/每版/每项失败明确后方支持；原动作 API-056→FA-054-02。 [查路由](../../../../apps/web/app/api/admin/submissions/batch/route.ts)
- API-062 POST /api/governance/gates/decisions（CORRECT_SCOPE/E5）：Reviewer签作品revision、changes_requested；非独立G0—G5；A-03/GAT-007；自审/Principal与独立Gate/版本；原动作 API-062→FA-062-02。 [查路由](../../../../apps/web/app/api/governance/gates/decisions/route.ts)
- API-X04 GET /api/admin/publications（CORRECTED/E5）：GET只listPublished，不trigger due；显式POST独立；API-X04/A-03；旧副作用已改，验证只读；原动作 API-X04→FA-X-025。 [查路由](../../../../apps/web/app/api/admin/publications/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-005-01 进入WATCH作品目录 [P/E5]：W-01/C-02，不做第二HOME/视频播放器；关联API-025。
- FA-008-01 获取近期发布作品卡片 [P/E5]：HOM-010/W-01/C-02/GAT-006；关联API-025。
- FA-010-01 获取知识资产分类与统计 [SCOPE]：H-01/HOM-001/002、G-02；无伪统计；关联API-004。
- FA-030-02 当作品撤权/下架时终止访问 [P/E5]：W-01/W-04/GAT-010/EXP-031，不重跑旧例；关联API-027。
- FA-031-01 载入作品首帧与授权媒体 [P/HOLD]：W-04/AST-010，权限与精确修订；关联API-028。
- FA-036-02 查看作品资料来源 [P/HOLD]：W-04/API023，合法来源版本；关联API-023。
- FA-048-01 展开出处资料卡 [P/HOLD]：X-01/W-04/API023；关联API-023。
- FA-052-01 读取KPI/内容健康指标 [P/E5]：A-02/API004/005；关联API-004。
- FA-052-02 切换指标范围 [SCOPE/P]：A-02，旧范围切换不自动派工；关联API-005。
- FA-053-01 分页筛选投稿审核运营队列 [P/E3]：A-01/ADM-029/API009；关联API-009。
- FA-053-02 打开投稿审阅详情 [P/E3]：A-03/ADM-007/API010；关联API-010。
- FA-054-01 审核通过/退回/拒绝 [P/E2]：A-03/C-04/API055/062；关联API-055。
- FA-054-02 批量处理同类别审核 [E2_D3_CANDIDATE]：A-03/API056，未准入不开放；关联API-056。
- FA-055-01 按条件发布已通过作品 [P/E2]：C-04/GAT-006/API050；关联API-050。
- FA-055-02 安排/取消定时发布 [E2_D3_CANDIDATE]：A-03/API052；关联API-052。
- FA-055-03 下架/撤回已公开版本 [P/E5]：C-04/API051/GAT-010；关联API-051。
- FA-056-01 读取观看收藏评论指标 [P/E5]：A-02/API006/005；关联API-006。
- FA-056-02 查看指标口径说明 [SCOPE/P]：A-02。
- FA-057-01 检索知识资产及资格 [P/E3]：A-02/API001/M5-01；关联API-001。
- FA-057-02 展开资格审计与来源链 [P/E3]：A-02/GAT-007/API002；关联API-002。
- FA-061-02 调整可授权系统设置 [E2_D3_CANDIDATE]：A-04/API054，安全默认拒绝、不要实写；关联API-054。
- FA-062-01 独立Reviewer查看待审Gate请求 [P/E3]：A-03/GAT-007；关联API-020。
- FA-062-02 独立Reviewer提交资格裁决 [SCOPE/HOLD]：GAT-007/API062/专业门，禁止合并；关联API-062。
- FA-X-013 WATCH右栏作品预告短视频播放 [SCOPE/HOLD]：W-04/体验§8；关联API-028。
- FA-X-023 Admin内容生态健康度右侧箭头 [SCOPE/P]：A-02/API004/005；关联API-005/API-004。
- FA-X-024 Admin作品审核行选框/全选 [E2_D3_CANDIDATE]：A-03/API056；关联API-056。
- FA-X-025 Admin发布管理状态Tab [CORRECTED/P/E5]：A-03/API-X04；关联API-X04。
- FA-X-026 Admin发布数据表现查看入口 [P/E5]：A-02/API005；关联API-006/API-005。
- FA-X-027 Admin知识资产全/已认证/审核中/有风险/撤回Tab [P/E3]：A-02/API001/GAT-008；关联API-001。
- FA-X-028 Admin作品审核分页与页数控件 [E3]：A-01/ADM-029/API009；关联API-009。
- FA-X-029 Admin发布行内更多操作按钮 [SCOPE/P]：A-03/C-04/API050/051/052；关联API-050。
- FA-X-030 Admin资产行内查看/撤回入口 [HOLD]：GAT-010/API048/053；关联API-002/API-048。

</details>

[回到 WP-G1G2-02 施工范围与验收](#wp-g1g2-02-scope) · [统一准出](README.md#card-close)
