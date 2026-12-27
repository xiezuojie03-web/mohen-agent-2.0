# 15｜EXP 私有会话与路径

STC-02。只在 14 有效结果范围内展示，身份依赖 01、02。可独立核现有只读入口。

**本卡依赖**　依赖14有效结果，真实持久化另需01/02。布局可独立。

**主责能力（9）**　EXP-016 EXP-017 EXP-019 EXP-020 EXP-021 EXP-022 EXP-023 EXP-024 EXP-032

**[已有实现与余项](README.md#reuse)**　已有 explore_sessions 创建、读取、查询和返回路由，创建写入本人归属与来源快照。核实真实轨迹、分支、发现写入及重开，不重复建会话。

**整卡准出**　核双组件、偏好、轨迹、分支、发现写入、回退、异主隔离与刷新。向17提供本人检查点，18处理跨面返回。 内存分支、URL或Demo存储不能证明Live持久恢复。资格失效须降级。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## 本卡施工速查

**动工边界**　EXP-020/021/022 的 Live 轨迹、回退和持久分支受 H-12 限制。核已有会话元数据与隔离，不把后续目标写成当前必做的持久化任务。原 A 线设计范围 EXP-023。原保留、继承或补证范围 EXP-020 EXP-021 EXP-022 EXP-024。[按本卡筛准入](Sources.md#scope-filter)，后续明确授权仅覆盖对应动作；未列项也须核原限制。

**三类状态分开**　页面临时图、已准入私有会话、仅设计的 DiscoveryRecord 分别核对。刷新及换主体仅验证已准入的真实会话；无真实保存回执不得提供“已保存”反馈。17只消费已启用的精确检查点。

先核下表对应的现有回执，仍有差额才动工。左列定位原范围、代码与验收，右列核设计增量、限制和明细。中列是重点用例，整卡准出仍覆盖全部适用项。按 [专业合同索引](Sources.md#contracts) 取对应条款。

| 工作包 | 核差动作与预期结果 | 设计与明细 |
|---|---|---|
| [WP-G5-02](#wp-g5-02-scope) · 私有路径 | 同一用户分支、回退再刷新，核焦点和事件回执；异主拒读。区分获准 A 线与未准入 B 线，内存演示不作持久证据。 | [EXP §10](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/EXP/EXP探索导演与探索对象状态技术规范_V1.1.md) · [API §18](../../../../specs/API_TOOL_CONTRACT.md) · [逐项验法](#wp-g5-02-delta) |

## WP-G5-02 · REV-G5-02-01 至 06

**A18现行增量**：同卡末节 “A18 WP-G5-02 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g5-02-scope"></a>

**施工承接**　主核 9 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 核补充范围｜EXP-023
- 定点整改｜EXP-016 EXP-017 EXP-019 EXP-020 EXP-021 EXP-022 EXP-032
- 追溯不增项｜EXP-024

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- EXP-024｜X-02/03，沿获准焦点继续探索，核分支归属与原路径返回；无权对象不得沿旧会话继续。

**原整改与关联范围**　EXP-016 EXP-017 EXP-019 EXP-020 EXP-021 EXP-022 EXP-023 EXP-032

- 依据见 B3 X-02@868+6390/X-03@882+6403、B3-CL-HOST-001。
- 定位 `apps/web/app/api/explore/sessions/route.ts` → `apps/web/app/api/explore/sessions/[id]/route.ts` → `apps/web/app/api/explore/sessions/[id]/query/route.ts` → `apps/web/app/api/explore/sessions/[id]/return/route.ts` → `apps/web/app/explore/ExploreWorkbench.tsx` → `apps/web/lib/exploration-model.ts` → `tests/unit/stc02-exp-session-owner-only.test.ts`
- 搜索 `createBranch` L518。
- EXP-032 只接已有 Owner GET 元数据，origin_snapshot 不代表状态恢复。017/019 复用唯一 Host。023 只继承私有发现记录设计，不开写入。
- **验收**　异主和无权 Operator 不得读取。无 Checkpoint 不显示可续，Demo 分支不可进入 Live。H-10 数据隔离、H-12 Trail/Branch 持久化保持 HOLD。
- [整改原件](../MAB_第五步第二阶段WP-G5-02_ExploreSessionTrailBranchTransitionCheckpoint与Owner会话定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G5-02_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-08。

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

<a id="wp-g5-02-delta"></a>

### A18 WP-G5-02 定点工程依据

**现行主核：9项。** EXP-016 EXP-017 EXP-019 EXP-020 EXP-021 EXP-022 EXP-023 EXP-024 EXP-032 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W5a DiscoveryRecord A线、精确焦点/Trail/Branch与事件/回执；B线保持未获准，Local model不冒持久化。W3a Host上下文，真实状态/原Returning依赖。

<details>
<summary>展开 WP-G5-02 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接7条；不是7个新工程任务）**：

- **RC-REVIEW-25**（原E3/HOLD）：EXP Live完整Focus/Trail/Branch/Transition/Checkpoint会话状态/查询回执未闭合；验法：按现有批准范围持久绑定同session/Owner/精确对象、状态/事件/回执；尚未准入部分HOLD；不重做metadata。
- **EXP-023-S6-01**（原D3/HOLD）：D3/HOLD；验法：设计依据明确既有或经批准真源、操作/Revision幂等/CAS、OWNER_PRIVATE、证据失效、D04独立接收与撤回验收；未准入保持HOLD，不预创表；现行W5a §12.12 / HOME V1.2 §10 / EXP V1.3 §10 / API §18 / 三视图/精确关系/DiscoveryRecord A线/图见两门已补；受限B线、D02/H13不得开启。
- **WP-G5-02-S6-IND-03**（原HOLD）：DiscoveryRecord仅A线设计，transient insight graph不等于正式保存，禁止自行增任务；验法：只核 API §18 的设计边界。临时图退出后不能标记已保存或作为恢复证据，B 线未准入不新增写入口。
- **G04-FINAL-02**（原E3；配合WP-G4-04）：EXP-019布局偏好仅SPA内存未跨刷新恢复；验法：依原授权和偏好模型可验证刷新/重开；不得新建偏好真源；跨设备仅按批准范围。
- **X02-FINAL-02**（原POS；配合WP-G3-05/WP-G5-04）：WATCH到EXP精确session metadata和返回窄路径；验法：继承Batch19，不作全状态。
- **X02-FINAL-06**（原CORRECTION）：EXP009直X01、EXP024第7类无直WP；验法：不强制归边。
- **EXP-016-S6-01**（原E2）：E2；验法：按已有轻提示/摘要/展开/关闭状态、Escape、可达性与临时保持验证；不解锁H12持久化或创建第二Host。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：RC-SHARED-03.b→WP-G4-04；RC-REVIEW-34→WP-G4-03；EXP-002-S6-01→WP-G5-01；EXP-004-S6-01→WP-G5-01；X02-FINAL-03.a→WP-G6-04；RC-SHARED-06→WP-G7-03。

**历史问题现行处置**（先读每行首句，原记录仅用于定位，不以旧状态开工）：
- MH-A12-D2-001 15核 EXP 私有路径；18/19核衔接，20核全部适用方向。 原记录（仅追溯） · D2_CONNECTION_SPECIFIC：不称八条连接从未设计；各C01-C08具体源目标行为、准入及返回剩余D2按现有XWK归位；验收：每条旅程有源端/目标端用户动作、对象、状态、前置、拒绝、回执、返回锚点及验收；源RC-REVIEW-25/RC-REVIEW-34/RC-REVIEW-27.a/MOH-011-S6-01/C07-C08-S6-INDEX-01.

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-015 GET /api/explore/search（P/HOLD）：可信publicAgentContext已注入，缺配置degraded，正向合格材料未证；X-01/X-04/G-07；复用14资格核验，本卡只核会话路径及合法输入，不重复实现；原动作 API-015→FA-047-01/FA-X-021。 [查路由](../../../../apps/web/app/api/explore/search/route.ts)
- API-016 GET /api/explore/sessions/:id（P/E5）：本人session和origin最小重验，不是完整焦点恢复；X-03/H-10/H-12，私有持久化；原动作 API-016→FA-039-02。 [查路由](../../../../apps/web/app/api/explore/sessions/[id]/route.ts)
- API-058 POST /api/explore/sessions（P/E5）：本人创建，WATCH来源重验与同键去重；X-03/C-03；最小metadata非完整Focus；原动作 API-058→FA-006-01/FA-037-01/FA-039-01。 [查路由](../../../../apps/web/app/api/explore/sessions/route.ts)
- API-061 POST /api/explore/sessions/:id/share（P/E3_CANDIDATE）：Owner-only生成URL不等他人授权分享或持久化；X-03；私有返回与共享权限区别；原动作 API-061→FA-041-02。 [查路由](../../../../apps/web/app/api/explore/sessions/[id]/share/route.ts)
- API-X03 PATCH /api/explore/sessions/:id（P/E5）：PATCH本人session有限字段，非完整Focus/Trail；X-03/H-10/H-12；权限及恢复；原动作 API-X03→FA-X-020。 [查路由](../../../../apps/web/app/api/explore/sessions/[id]/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-006-01 进入EXP独立探索 [P/HOLD]：X-01/C-01，合法对象和证据先决；关联API-058。
- FA-037-01 用户主动选择从作品深链进入独立EXP（非WATCH必经环节） [P/E3]：XWK-008/C-03，非必经环节；关联API-058。
- FA-039-01 开启新探索 [P/E3]：X-03/API058；关联API-058。
- FA-039-02 恢复历史探索问题 [P/HOLD]：X-03/H-12/XWK-010；关联API-016。
- FA-041-02 保存/分享探索结果 [P/HOLD]：API061/X-03/H-12；关联API-061。
- FA-047-01 按作品文献人物地点事件分类检索 [P/HOLD]：X-01/G-07；关联API-015。
- FA-X-016 EXP问题标题旁编辑图标 [P/E3]：X-02/X-03。
- FA-X-020 EXP历史会话右侧省略号菜单 [P/HOLD]：X-03/API-X03；关联API-X03。
- FA-X-021 EXP右栏相关证据查看全部 [P/HOLD]：X-01/W-04；关联API-015。

</details>

[回到 WP-G5-02 施工范围与验收](#wp-g5-02-scope) · [统一准出](README.md#card-close)
