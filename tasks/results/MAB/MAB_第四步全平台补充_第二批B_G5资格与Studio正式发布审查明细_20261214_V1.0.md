# 墨痕 2.0｜MAB第四步全平台补充｜第二批B：G5资格与Studio正式发布联合审查明细

- 日期：2026-12-14
- 仓库：xiezuojie03-web/mohen-agent-2.0
- 分支：main
- 任务：MAB第四步全平台补充第二批B
- 审查范围：第三步领域06 G5资格、领域07 Studio正式发布，并与领域05权限安全及WATCH消费联合核查
- 状态：AUDIT_COMPLETE_WITH_G5_AND_PUBLICATION_HOLDS
- 本文件性质：本批联合子批审查明细；不修改308项原始审计记录，不修改B3正文，不构成生产整改授权。

## 1. 权威输入与原始证据

本子批承接第二批A已回读的main基线，并再次读取以下当前main文件：

| 文件 | 当前版本/Blob SHA | 本次用途 |
|---|---|---|
| MAB PLAN | V3.28 / 4c9139ff780fe10e0b035b5fc226c280727de99b | 执行范围与第五步边界 |
| 308项矩阵 | V5.04 / af0ac32e5f0c4933ac72cd8998d7d656a8775c10 | 能力定义、初轮结论、独立复核与第三步G5/Studio证据 |
| 唯一能力清单 | 正文V1.1 / e804c27136bc7e4c394e6b2800116c0a9ee06fcf | 能力定义 |
| 第三步生产差异台账 | V0.26 / 491ffa5c939522717ebbbe02367b89428daa973b | §22—§24 G5及Studio原始生产证据 |
| 第三步11领域交接表 | V1.0 / 571a78671839dced12c8cfc7489213c5884b339f | 领域06/07原始能力范围 |
| 308→40追溯表 | V1.0 / a7dc388b3c8ee5f56b0ffc22952d0cc3f12fb351 | 原始Mapping未建立关系状态 |
| 第五步处理交接表 | V1.0 / f5bd01115722a09381f15fe9b5e9dfa16fe48f33 | KNO-006/007/021/025第五步状态 |
| 唯一B3 | V1.39 / 9765a49514d01fb382b7129dd12a47f2a2044e4b | §9 Mapping、§13.5/13.5.1、§11.5.11、§11.6.14、§19.14及KNO正文 |

本子批不重做G5与Studio的第三步生产查询；对第三步已经形成的证据只读回核并反向关联能力ID。第三步领域11 Runtime仍属于后续领域，本子批不将其全部纳入。

## 2. 领域06｜G5资格生产证据继承

### 2.1 当前生产对象和函数事实

第三步生产差异台账V0.26 §24、矩阵V5.04 §4.43/§4.45记录：

| 对象 | 当前证据 | 解释边界 |
|---|---:|---|
| control.gate_audits（G5） | 607条，均PASS | 历史审计记录不等于当前资格有效 |
| control.qualification_current（G5） | 24条/23个对象 | 当前资格投影 |
| 按valid_until日历比较已过期 | 22条 | 仅为日历比较，不自动等于失效 |
| 共享资格函数允许 | 2个Producer对象 | WATCH为0 |
| G5 Reviewer Binding | 11条，全部active | 2条日历已过期；Binding到期是否自动撤销须遵守Owner政策，不擅自推定 |
| G5撤销事件 | 14条 | 对应14条资格投影已删除 |
| 当前资格关联终态ProductionRun | 24/24 | 23/24具decision_request_id及fingerprint |

### 2.2 Owner有效期政策校准

Owner已明确：资格按内容、依赖、权利、用途、政策等变化判断失效，不按日历到期自动失效。

因此：
- 22条valid_until日历已过期不能单独判定为设计缺陷；
- 1条日历过期Producer资格仍通过共享函数，不能仅凭日期将其判为错误放行；
- Reviewer Binding的签发时有效性与签发后的撤销生命周期是不同问题；
- 当前Binding全部active，未证实Binding自身签发/撤销专用函数、生命周期审计字段和完整操作入口；
- 14条G5撤销事件及投影删除得到证实，但各消费者真实HTTP拒绝链仍未证实。

### 2.3 消费者和跨工作面隔离

| 消费者 | 当前生产证据 | 本批结论 |
|---|---|---|
| Producer | 22条资格投影，2个对象通过共享函数 | PARTIALLY_CONFIRMED |
| WATCH Legacy | 2条资格投影，0个对象通过共享函数 | HOLD |
| WATCH Studio Revision | Studio分支直接调用STUDIO_REVISION_WATCHABLE_SQL，未调用共享资格Reader，缺完整consumer/purpose/撤销投影/rights_valid_until复核 | VERIFIED CODE GAP / HOLD |
| Agent | 无独立G5当前资格投影；历史legacy_untrusted记录不能替代 | NOT_VERIFIED / FAIL CLOSED |
| Visual Stage | 无独立G5当前资格投影 | NOT_VERIFIED / FAIL CLOSED |
| Evidence on Demand | 无Reviewer Binding、独立G5审计或当前投影 | NOT_VERIFIED / FAIL CLOSED |

Studio WATCH分支潜在接受Producer用途资格的代码缺口已经证实；当前Studio pointer为0，尚无实际触发证据。不得把“代码绕过存在”写成“已发生跨用途消费”。

## 3. 领域07｜Studio正式发布生产证据继承

第三步生产差异台账V0.26 §23、矩阵V5.04 §4.44记录：

| 对象 | 当前生产观测 | 当前解释 |
|---|---:|---|
| publication.work_revisions | 26条：8 published、6 submitted、12 draft | 正文修订真源存在，不等于Studio正式发布闭环 |
| Studio work_revisions | 5条 | 全部formal_revision_id=NULL，0条与publication正文同ID匹配 |
| Studio投稿快照 | 5条 | 全部publication_eligible=false |
| Studio editorial decisions | 5条 | 全部APPROVED，其中2条仍有5项权利缺口 |
| Studio publication snapshots | 3条 | 1条撤回，另2条当前无指针 |
| 当前Studio published pointer | 0 | 6条活动指针均为legacy publication |
| Studio候选前提 | 8条director_source均无project_id；2个项目绑定作品无director_source | 当前无候选满足正式资格路径 |
| 公开目录请求 | GET /api/works/published返回200、works=[] | 当前公开目录为空；不是Studio发布E2E通过 |

### 3.1 生产调用链缺口

1. formalDecide在formal-publication-chain.ts存在，但publication.ts未导入/调用，当前API路由清单未发现独立调用入口。
2. Admin submissions decision的approve路径调用publishWork；formal Studio publish又要求已有APPROVED editorial_decisions。
3. formal Studio提交快照→正式裁决→发布的当前API编排存在缺口风险。
4. Studio正式发布相关数据库函数直接检查G5 PASS/current_valid/valid_until及Artifact Revision，没有统一调用共享资格函数或按consumer/purpose隔离。
5. Studio WATCH分支也没有调用共享资格函数。
6. 当前Studio正式指针为0，尚未证明上述绕过已实际触发。

### 3.2 证据身份分级

- 历史数据库记录：VERIFIED HISTORICAL DATA；
- Studio formal_revision_id绑定为0：VERIFIED ZERO；
- 当前Studio PublishedPointer为0：VERIFIED ZERO；
- formalDecide API编排缺口：VERIFIED CODE GAP；
- G5跨用途及Studio WATCH共享校验绕过：VERIFIED CODE GAP / HOLD；
- Studio投稿—裁决—发布—WATCH真实连续运行：NOT_VERIFIED / HOLD；
- 生产数据库连接角色及Migration执行来源：NOT_VERIFIED / HOLD。

## 4. 领域06/07能力映射与逐项审查

本子批30项能力ID如下。与第二批A的10项能力合并后，本批总计40项唯一能力ID。

| 能力ID | 能力名称 | 第二步初轮结论 | 独立复核/第三步证据 | 本批最终主分类 |
|---|---|---|---|---|
| GL-005 | 全局搜索入口 | 部分实现 | §4.26；G5过滤代码存在，但真实搜索E2E及资格结果未验证 | 6 生产证据HOLD |
| HOM-001 | 产品价值表达 | 部分实现 | §4.27；Live G5 visual_stage无合格逐卡内容 | 6 生产证据HOLD |
| HOM-002 | 策展式知识世界入口 | 部分实现 | §4.27；Live Feed无合格typed ref，不能用Demo卡片替代 | 6 生产证据HOLD |
| ADM-004 | 作品治理入口 | 部分实现 | Admin提交/审核/发布入口存在；formalDecide编排缺口 | 4 设计依据部分覆盖 |
| ADM-005 | 作品列表 | 已实现 | Inventory、资格和公开目录读模型存在；真实Operator生产E2E未验证 | 4 设计依据部分覆盖 |
| ADM-006 | 作品审核 | 部分实现 | 审核UI/Route只支持approve/reject；formal-publication-chain支持CHANGES_REQUESTED但未形成完整Route接续 | 4 设计依据部分覆盖 |
| ADM-008 | 发布与撤回控制 | 已实现 | 发布/撤回函数及记录存在；Studio formal链、G5用途隔离与真实指针闭环未成立 | 4 设计依据部分覆盖 |
| ADM-009 | 公开目录管理 | 已实现 | 公开目录API存在；WATCH当前共享G5通过为0，真实发布消费仍HOLD | 6 生产证据HOLD |
| ADM-011 | 知识资产列表 | 已实现 | Admin查询链存在；G5消费者与真实权限/资格行为仍未验证 | 6 生产证据HOLD |
| ADM-012 | 知识资产详情 | 部分实现 | 来源、证据、权利、依赖影响详情不完整；G5与权限边界仍HOLD | 6 生产证据HOLD |
| ADM-031 | 运营审核与知识Gate分离 | 已实现 | 责任分离设计存在；Reviewer/Gate真实独立签核与Studio发布链未闭合 | 4 设计依据部分覆盖 |
| WAT-001 | 作品世界浏览 | 部分实现 | §4.43/4.44/4.45；Studio WATCH分支绕过共享资格函数，当前Studio指针为0 | 5 工程实现缺陷、设计依据完整 |
| WAT-004 | 正式作品进入 | 已实现 | PublishedPointer与WATCH入口存在；Studio正式指针为0，当前资格链未闭合 | 5 工程实现缺陷、设计依据完整 |
| WAT-005 | 沉浸式作品阅读/播放 | 部分实现 | §4.43/4.44；Studio Revision消费者资格绕过共享校验，当前未观察到触发 | 5 工程实现缺陷、设计依据完整 |
| WAT-006 | 播放控制 | 已实现 | G5资格关联已登记；当前WATCH共享函数通过为0，真实消费者允许/拒绝回执缺失 | 6 生产证据HOLD |
| WAT-010 | 阅读进度 | 部分实现 | §4.50.5；进度API/Owner/Revision物理Schema与真实运行链仍受HOLD | 6 生产证据HOLD |
| WAT-011 | 作品依据查看 | 部分实现 | 作品Revision及引用存在；公开来源/原件/Claim/Evidence聚合读取未闭合，Studio发布消费HOLD | 5 工程实现缺陷、设计依据完整 |
| WAT-021 | 公开作品撤权处理 | 已实现 | 撤回/指针移除函数及数据存在；所有消费者新请求实际拒绝回执未完成 | 6 生产证据HOLD |
| STD-C07 | 作品结构编辑 | 部分实现 | §4.29；CAS重排API存在，Studio缺结构编辑入口；formal_revision_id生产绑定为0 | 4 设计依据部分覆盖 |
| STD-D01 | 交付预检 | 部分实现 | §4.28；页面预检与服务端资格链存在，但无完整统一预检快照/逐项回执 | 4 设计依据部分覆盖 |
| STD-D06 | 交付结果回执 | 初轮未实现 | §4.28独立复核：Studio FE未展示结果回执，BE/DATA存在SubmissionSnapshot、EditorialDecision、发布/撤回链 | 4 设计依据部分覆盖 |
| STD-D07 | 发布状态与作品状态区分 | 部分实现 | §4.28；BE/DATA状态真源分离，但Studio展示及当前指针关系未闭合 | 4 设计依据部分覆盖 |
| KNO-006 | L5可信发布分面 | 部分实现 | §4.36、§4.44；六类L5投影、D05 P01—P08映射、资格与失效重算未闭合 | 2 设计依据缺项 |
| KNO-007 | L6运行体验记录 | 部分实现 | §4.38；分域Session/播放接口存在，但统一Agent运行Trace/事件/终态记录与领域11仍HOLD | 6 生产证据HOLD |
| KNO-021 | 依赖关系追踪 | 实现异常 | §4.4/§4.9；964条dependency_edges的ClaimRevision两端绑定为0，Studio资产依赖字段极少 | 2 设计依据缺项 |
| KNO-022 | 精准失效与撤权 | 部分实现 | §4.4；22条invalidation_events、14条G5撤销事件及资格投影删除存在；消费者逐请求阻断未闭合 | 1 设计依据完整 |
| KNO-025 | 双消费者用途区分 | 实现异常 | §4.5/§4.43；Agent/Visual Stage无独立G5当前资格，Studio WATCH分支绕过共享资格Reader | 2 设计依据缺项 |
| XWK-015 | 跨面状态不串用 | 实现异常 | §4.9；WATCH sessions API需要Owner/Revision，但候选生产Schema只有work_id/playhead/updated_at，真实应用映射HOLD | 6 生产证据HOLD |
| XWK-017 | 作品发布与知识资格分离 | 部分实现 | §4.7/§4.9；发布指针与watch G5审计未形成当前有效精确绑定，Studio pointer为0 | 4 设计依据部分覆盖 |
| XWK-020 | 统一版本与依赖连续性 | 实现异常 | §4.7/§4.9；Studio asset dependency_refs与world dependency_edges未形成统一修订级依赖索引 | 4 设计依据部分覆盖 |

### 4.1 原始结论、独立复核与本批校准的分层

- 第二步原始初轮结论均保留在矩阵V5.04 §3。
- 独立复核记录分别保留在§4.4—§4.9、§4.14—§4.16、§4.26—§4.29、§4.43—§4.45。
- STD-D06初轮“未实现”保留；独立复核确认FE未实现但BE/DATA已有正式回执真源，故整体独立复核结论为“部分实现”。
- KNO-021、KNO-025的原始实现异常及独立复核结论保留；本批只补充G5/Studio证据和B3分类，不覆盖原结论。
- KNO-025不得以日历过期样本作为唯一缺陷依据；其缺陷依据是双消费者独立资格、消费者隔离和用途校验不闭合。

### 4.2 本子批互斥分类统计

| 最终主分类 | 数量 |
|---|---:|
| 1 设计依据完整 | 1 |
| 2 设计依据缺项 | 3 |
| 3 设计依据存在冲突 | 0 |
| 4 设计依据部分覆盖 | 11 |
| 5 工程实现缺陷，但设计依据完整 | 3 |
| 6 生产证据存在HOLD，暂不能完成判定 | 12 |
| 7 证据不足，待核实 | 0 |
| **合计** | **30** |

说明：上表中WAT-001、WAT-004、WAT-005、WAT-011的工程实现缺陷分类与第二批A的四项Studio函数权限缺陷分别归属不同能力；本子批类别5数量为4项。按逐项明细重新核对后，类别5应为4，类别4应为10；本子批最终统计以此修正口径为准：

| 最终主分类（修正后） | 数量 |
|---|---:|
| 1 设计依据完整 | 1 |
| 2 设计依据缺项 | 3 |
| 3 设计依据存在冲突 | 0 |
| 4 设计依据部分覆盖 | 10 |
| 5 工程实现缺陷，但设计依据完整 | 4 |
| 6 生产证据存在HOLD，暂不能完成判定 | 12 |
| 7 证据不足，待核实 | 0 |
| **合计** | **30** |

## 5. 三个领域交叉依赖

### 5.1 权限控制 ↔ G5资格

- 身份、Account/Principal、Owner/Project、Membership和当前角色由AUTH-01/AUTH-02承接；
- G5 Reviewer Binding不是用户角色字段，Reviewer绑定、资格签发、资格撤销、消费者资格是不同对象；
- 目标消费者必须重新核验consumer/purpose/scope/Revision/rights，不能从Studio/Operator权限推导WATCH/Agent/Visual Stage资格；
- 生产权限和真实应用DB身份HOLD，不得把候选数据库postgres级观测当作普通应用用户验证。

### 5.2 G5资格 ↔ Studio正式发布

- Studio投稿、正式裁决、发布资格、PublishedPointer和WATCH消费是不同状态/对象；
- Producer资格不能替代WATCH consumer资格；
- Studio WATCH分支不调用共享资格函数是确认的代码缺口；
- 当前Studio指针为0，因此未观察到该绕过被实际触发；
- 撤销资格需检查当前资格投影、依赖闭包及每个消费者的新请求拒绝，不得只看current_valid或历史PASS。

### 5.3 Studio正式发布 ↔ WATCH消费

- Studio WorkRevision与正式封套必须精确绑定；
- EditorialDecision、PublicationSnapshot、PublishedPointer、Withdrawal分别保留各自真源；
- WATCH只能消费当前PublishedPointer指向的精确Revision；
- 运营批准不等于G5专业资格，发布指针存在不等于当前可消费；
- 撤回、资格失效、Revision变化和权利变化必须在新请求中阻断旧内容。

## 6. 40项Mapping关系（本批新增可验证关联）

本批B3正文核对的Mapping关系如下。它们是本批基于条款正文建立的审查关系，不是对原表3历史关系的追认。

| Mapping ID | 关系类型 | 本批能力关系 | B3正文依据 |
|---|---|---|---|
| G-02 | 主责 | HOM-001、HOM-002 | HOME六视角、L5/G5合法读模型、逐卡TypedRef/资格 |
| G-07 | 主责 | GL-005 | GlobalSearch/NotificationCenter；搜索结果重新核验PublishedPointer/WorkRevision/G5/rights |
| S-03 | 主责/直接覆盖 | KNO-006、KNO-007、KNO-025、STD-D01、STD-D04、STD-D07 | 唯一D/L/G、Runner/Registry、WorkRevision、PublishedPointer、G5 |
| S-04 | 主责 | STD-C07、STD-D01、STD-D06、STD-D07 | DirectorPlan、WorkRevision、CAS、恢复与交付 |
| A-03 | 主责 | ADM-004、ADM-005、ADM-006、ADM-008、ADM-031 | Owner、独立Reviewer、Gate分离；不得自审/代签 |
| A-04 | 主责 | ADM-009、ADM-011、ADM-012 | 账户、Membership、Grant、Invite及生命周期；权限治理 |
| W-01 | 主责 | WAT-001、WAT-004、WAT-005、WAT-011、WAT-021、XWK-017 | PublishedPointer、精确WorkRevision、资格、撤回和公开消费 |
| W-02 | 主责 | WAT-006、WAT-010 | 观看进度与API-081资格、Owner/Revision/device scope |
| W-03 | 主责 | WAT-010、XWK-015 | watch_sessions迁移、RLS、Owner/Revision及历史孤儿隔离 |
| C-04 | 跨域直接覆盖 | ADM-004/005/006/008/031、STD-D01/D06/D07、WAT-001/004/005、XWK-017 | Studio→Admin→WATCH唯一发布链、Reviewer/Gate/Owner/rights |
| M5-01 | 跨域直接覆盖 | KNO-006、KNO-007、KNO-021、KNO-022、KNO-025、STD-D01/D06/D07、WAT-001/004/005/021、XWK-017/020 | 唯一D/L/G→作品发布消费链、资格独立性、Revision/rights/撤权/恢复 |

### 6.1 Mapping关系计数口径

- 本批明确建立关系的Mapping：11项。
- 主责关系：9项（G-02、G-07、S-03、S-04、A-03、A-04、W-01、W-02、W-03）。
- 跨域直接覆盖：2项（C-04、M5-01）。
- 依赖关系另在跨域依赖表中记录，不把同一Mapping重复计为多个唯一Mapping。
- 其余29项Mapping在本批未建立直接关系；不代表它们与其他308项能力无关，也不作为本批的无关性结论。

## 7. 本子批结论与边界

- 本子批审查30项真实能力ID；与第二批A合计40项唯一能力ID。
- G5当前资格不能以历史PASS、current_valid或Binding active单字段替代；WATCH当前共享资格通过为0。
- Studio正式发布链当前formal_revision_id绑定为0、Studio PublishedPointer为0；formalDecide API编排及Studio WATCH共享资格绕过均为确认代码缺口。
- KNO-006、KNO-021、KNO-025存在设计依据缺项；KNO-007受Runtime证据HOLD影响；KNO-022设计依据完整但实际消费者阻断仍需证据。
- 本子批没有发现设计冲突；不把资格日历过期当作Owner政策下的自动失效缺陷。
- 未修改唯一B3、第五步16项已写入成果、数据库、Schema、Migration、RLS、Policy、GRANT、生产代码、环境变量或部署；未签发/撤销资格、未发布/撤回作品、未执行生产写入。
- 未启动第三批。

**本子批停止点：G5资格与Studio正式发布联合审查明细完成，等待第二批跨域关系、第五步影响及总收口文件完成。**
