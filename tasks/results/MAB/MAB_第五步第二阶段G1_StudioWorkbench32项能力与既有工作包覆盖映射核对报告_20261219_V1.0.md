# MAB第五步第二阶段｜G1 StudioWorkbench 32项能力与既有工作包覆盖映射核对报告

版本：V1.0｜日期：2026-12-19（UTC+8）
仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main
核对基线HEAD：e182af4e8579cc12ba4bf32624c0efa8b477e4cd
唯一施工计划：tasks/implementation/MAB/PLAN.md V6.18 §4.2—§4.3
核对性质：既有能力与工作包覆盖映射核对；不重做32项全量审计，不修改工程对象，不新增能力分类。

## 1. 核对结论

**G1的StudioWorkbench 32项能力尚未全部形成工作包依据；当前有8个工作包报告，其中WP-G1-01至WP-G1-08覆盖了大部分能力，但G1整体不能宣告完成。**

本次只核对能力ID是否已有当前第二阶段工作包承接、是否属于继承无新任务、明确HOLD或尚未形成工作包。不重新审查32项的完整FE/BE/DATA/E2E实现，也不重做第四步分类。

当前结论：

- 已形成工作包依据：WP-G1-01、WP-G1-02、WP-G1-03、WP-G1-04、WP-G1-05、WP-G1-06、WP-G1-07、WP-G1-08。
- 尚需形成工作包：无新的G1独立工作包；DLG-009 FE-1至FE-4已并入既有WP-G1G2-02。G1整体仍受STD-B02/STD-005限制，G2范围仍需核对。
- 继承无新任务：STD-002、STD-003、STD-004、STD-C11；既有E2E/生产限制继续保留。
- 交叉引用覆盖：STD-C14由WP-G1-07的13类Asset浏览及WorkRevision/通用Asset分离边界承接；STD-R15分别由WP-G1-04（任务暂停/继续）和WP-G1-07（补证AssetRevision）承接。
- 明确HOLD/不派工：STD-B02（Live Host受P1-02/E-04授权门限制）；STD-005（能力级B3设计依据映射不足，不能推定设计完整或直接派工）。

因此，G1仍有3个待定点工作包/共享对象簇，以及2项受限能力；G2除首批WP-G1G2-02及ADM-004子项外，尚未完成整体工作包映射。

## 2. 32项覆盖矩阵

| 能力ID | 当前处理状态 | 当前承接依据/报告 | 下一步 |
|---|---|---|---|
| DLG-008 | 已纳入WP-G1-04 | ResearchTask状态与D链失败恢复 | 继承；不重复 |
| DLG-009 | 已并入WP-G1G2-02的FE跨工作面子范围 | DLG-009范围补充报告V1.0；ADM-004专项报告V1.0独立继承 | 不另建工作包；WATCH仅作G3下游只读交叉引用 |
| STD-003 | 继承无新任务 | 既有Studio阶段导航/对象切换实现；E2E限制保留 | 不新建工作包 |
| STD-004 | 继承无新任务 | 既有中心舞台导航实现；E2E限制保留 | 不新建工作包 |
| STD-008 | 已纳入WP-G1-04 | ResearchTask状态与D链失败恢复 | 继承；不重复 |
| STD-I01 | 未形成工作包 | 当前认识概览未形成完整Claim/Evidence持久化读取投影 | 与I05/I09合并形成认识工作包 |
| STD-I05 | 未形成工作包 | 多解释比较及证据边界呈现未形成完整读取/比较闭环 | 与I01/I09合并形成认识工作包 |
| STD-C02 | 已纳入WP-G1-02 | DirectorPlan A/B多维比较 | 继承；不重复 |
| STD-C03 | 已纳入WP-G1-02 | H1/H2导演判断D1—D7 | 继承；不重复 |
| STD-C05 | 未形成工作包 | 视觉叙事/媒体选择链；当前候选/选择API受HOLD限制 | 单独形成视觉叙事定点包 |
| STD-C14 | 交叉引用已覆盖 | WP-G1-07覆盖13类Asset抽屉与WorkRevision/Asset分离 | 不另建包；在最终覆盖核对中引用 |
| STD-C01 | 已纳入WP-G1-02 | DirectorPlan/H1-H2生成 | 继承；不重复 |
| STD-C07 | 已纳入WP-G1-01 | 首批共享对象定点依据 | 继承；不重复 |
| STD-C11 | 继承无新任务 | 308策略表KEEP_IMPLEMENTED_NO_NEW_TASK；U3保存/CAS作为依赖 | 不新建包；真实E2E限制保留 |
| STD-D01 | 已纳入WP-G1-01 | 首批共享对象定点依据 | 继承；不重复 |
| STD-002 | 继承无新任务 | 既有项目/工作面入口和绑定实现；E2E限制保留 | 不新建包 |
| STD-005 | HOLD/不派工 | 能力级B3稳定条款映射不足；无证据证明可直接施工 | 先补能力级设计依据/定位，不推定无依赖 |
| STD-B01 | 已纳入WP-G1-03 | 结构化委托 | 继承；不重复 |
| STD-B02 | HOLD/不派工 | Live Host授权P1-02/E-04未获准 | 不接全局Host；等待既有授权门 |
| STD-B03 | 已纳入WP-G1-05 | 来源候选/获取/原件登记 | 继承；不重复 |
| STD-B04 | 已纳入WP-G1-03 | 预算/时间/范围约束 | 继承；不重复 |
| STD-B06 | 已纳入WP-G1-03 | U0确认与持久化回执 | 继承；不重复 |
| STD-R01 | 已纳入WP-G1-06 | 合格知识检索入口 | 继承；不重复 |
| STD-R10 | 已纳入WP-G1-07 | 研究观察/阅读笔记 | 继承；不重复 |
| STD-R12 | 已纳入WP-G1-07 | 13类Asset浏览 | 继承；不重复 |
| STD-R13 | 已纳入WP-G1-05 | 九动作权利视图 | 继承；不重复 |
| STD-R14 | 已纳入WP-G1-06 | 研究缺口投影 | 继承；不重复 |
| STD-I09 | 未形成工作包 | 证据判断/认识方向选择；不能与DirectorPlan导演方向选择混同 | 与I01/I05合并形成认识工作包 |
| STD-C09 | 已纳入WP-G1-08 | WorkRevision历史与语义差异 | 继承；不重复 |
| STD-C13 | 已纳入WP-G1-08 | 历史Revision Fork恢复 | 继承；不重复 |
| STD-R15 | 分段承接 | WP-G1-04任务暂停/继续；WP-G1-07补证AssetRevision | 两部分分别继承；不另建重复包 |
| STD-R16 | 已纳入WP-G1-07 | research_collection研究成果保存 | 继承；不重复 |

**计数说明：** 上表逐项覆盖CP-5 StudioWorkbench 32项能力级调用链报告列出的32个能力ID。分段承接、交叉引用、HOLD与继承无新任务均不是“工程已完成”或“生产PASS”的同义词。

## 3. 工作包顺序与未启动任务

### 3.1 已形成依据的工作包

| 工作包 | 能力 | 状态 |
|---|---|---|
| WP-G1-01 | STD-C07、STD-D01 | 定点依据已形成；真实工程/生产限制按首批报告保留 |
| WP-G1-02 | STD-C01、STD-C02、STD-C03 | BASIS_READY_WITH_LIMITATIONS |
| WP-G1-03 | STD-B01、STD-B04、STD-B06 | BASIS_READY_WITH_LIMITATIONS |
| WP-G1-04 | STD-008、DLG-008；STD-R15暂停/继续部分 | BASIS_READY_WITH_LIMITATIONS |
| WP-G1-05 | STD-B03、STD-R13 | BASIS_READY_WITH_LIMITATIONS |
| WP-G1-06 | STD-R01、STD-R14 | BASIS_READY_WITH_LIMITATIONS |
| WP-G1-07 | STD-R10、STD-R12、STD-R15补证、STD-R16；STD-C14交叉引用 | BASIS_READY_WITH_LIMITATIONS |
| WP-G1-08 | STD-C09、STD-C13 | BASIS_READY_WITH_LIMITATIONS；含有限差异/影响范围设计补充；WorkRevision双链一致性HOLD |

### 3.2 后续有效任务顺序

1. **WP-G1-09｜认识工作面Claim/证据/解释比较共享对象链**：STD-I01、STD-I05、STD-I09。先核验Claim/Evidence/Entity/Relation真实读取、证据引用和DirectorPlan方向选择的职责边界。
2. **WP-G1-10｜视觉叙事与MediaSelection共享对象链**：STD-C05。复用既有MediaSelection/候选/权利合同；当前HOLD不解除，不新增Provider或媒体权利。
3. **G1/G2共享对象后续工作包｜DLG-009**：待G2正式发布链对应范围核对后，确定是否与OwnerReleaseConfirmation/发布资格共享同一工作包；不得重复WP-G1G2-02或ADM-004。

STD-005不进入上述工作包，除非补齐能力级B3条款定位和设计依据充分性。STD-B02在P1-02/E-04授权未获准前不派发Live Host施工。

## 4. 策略总表与历史字段核对

- 当前308项策略总表Blob SHA：8c1fff38ab6f3100313ac20e60cb1adcdc72babb。
- 该CSV没有独立第二阶段WP执行状态字段；其能力分类、工程差异、处理策略与第一阶段step1_4历史准入字段承担不同职责。
- step1_4_admission_status、step1_4_admitted_scope、step1_4_hold_or_limit保留第一阶段历史审查意义；不得将其中的旧线别/任务建议映射成G1—G7工作包，也不得作为当前工作包完成登记。
- WP-G1-08已依据B3 V1.42 §11.5.4确认publication.work_revisions为正文真源、studio.work_revisions为资格封套；不将第一阶段step1_4字段中“私有fork/restore”表述作为当前施工合同。历史字段不改写。
- 本轮没有改变能力分类或策略，因此不修改308项CSV；工作包状态由各WP报告、progress.md、CURRENT.md及本映射报告同步。

## 5. 阶段状态与证据限制

- 第二阶段仍为STARTED / READY_WITH_LIMITATIONS。
- WP-G1-01至WP-G1-08均为设计/工程定点整改依据编制成果，不代表本地工程施工已完成。
- 未执行真实Owner E2E、生产DB/RLS/GRANT、Provider/Runtime或部署操作的工作包继续NOT_VERIFIED/NOT_RUN。
- G229 G_HOLD_RETAINED、OWNER_DECISION_HOLD、MIGRATION_PROVENANCE_NOT_VERIFIED、RUNTIME_NOT_VERIFIED等按各报告继续保留。
- G1整体尚未完成；G2整体尚未完成；G3—G7未启动。
- 本报告不启动第三阶段独立复核，不进行全局准出。

## 6. 下一任务

**从WP-G1-09开始：** 以STD-I01、STD-I05、STD-I09为范围，核验真实Claim/Evidence/Entity/Relation对象、当前Studio读取链、证据与解释比较、用户选择回执及其与DirectorPlan A/B的边界；形成最小设计补充和/或工程定点整改依据。不得新建第二Claim图，不将模型解释自动升格为事实，不重做32项全量审计。

本报告只完成G1能力覆盖映射，不代表G1或第二阶段整体完成。