# MAB第五步第二阶段｜G1 StudioWorkbench 32项能力与既有工作包覆盖映射核对报告

版本：V1.1（B3 V1.46定点复核后）｜日期：2026-12-20（UTC+8）
仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main
核对基线HEAD：e182af4e8579cc12ba4bf32624c0efa8b477e4cd
唯一施工计划：tasks/implementation/MAB/PLAN.md V6.20 §4.2—§4.3
核对性质：既有能力与工作包覆盖映射核对；不重做32项全量审计，不修改工程对象，不新增能力分类。

## 1. 核对结论

**G1的StudioWorkbench 32项能力已全部映射至既有工作包、继承无新任务、交叉引用或明确HOLD；当前已形成WP-G1-01至WP-G1-10共10个G1工作包依据，DLG-009 FE子范围并入WP-G1G2-02。G1整体仍不能宣告完成。**

本次只核对能力ID是否已有当前第二阶段工作包承接、是否属于继承无新任务、明确HOLD或尚未形成工作包。不重新审查32项的完整FE/BE/DATA/E2E实现，也不重做第四步分类。

当前结论：

- 已形成工作包依据：WP-G1-01至WP-G1-10；另有G1/G2共享WP-G1G2-02承接STD-D07、ADM-006、ADM-004独立子项及DLG-009 FE子范围。
- 尚需形成工作包：无新的G1独立工作包；DLG-009 FE-1至FE-4已并入既有WP-G1G2-02。G1整体仍受STD-B02/STD-005限制，G2范围仍需核对。
- 继承无新任务：STD-002、STD-003、STD-004、STD-C11；既有E2E/生产限制继续保留。
- 交叉引用覆盖：STD-C14由WP-G1-07的13类Asset浏览及WorkRevision/通用Asset分离边界承接；STD-R15分别由WP-G1-04（任务暂停/继续）和WP-G1-07（补证AssetRevision）承接。
- 能力/动作级限制：STD-B02的Live Host受P1-02/E-04专业Runtime授权门限制；STD-005的设计映射已由B3 V1.46补齐，13类资产真实投影/用户读取仍NOT_VERIFIED。两项不再作为组级范围HOLD。

因此，G1 32项能力不存在未归属的独立工作包，但STD-B02和STD-005仍为HOLD，且所有工程/生产限制继续保留；G2目前只识别出WP-G1G2-02一个共享对象工作包，仍需完成G2剩余范围映射。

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
| STD-005 | READY_WITH_LIMITATIONS | B3-CL-STUDIO-001 §3.3、§11.5.10 S-07及§11.5.11.1—.2已明确ProjectMaterialDrawer、来源资料、证据追溯及13类知识资产；生产资产类型和真实用户读取仍未验证 | 不新建包；STC-03/06按既有责任完成资产投影及真实验收 |
| STD-B01 | 已纳入WP-G1-03 | 结构化委托 | 继承；不重复 |
| STD-B02 | READY_WITH_LIMITATIONS | B3 V1.46 §13.6.1已明确Live Host及P1-02/E-04专业Runtime授权门；当前MohenHost.tsx Live分支未接通、不发送请求 | Live动作继续HOLD；STC-01/03在专业Runtime授权后实施，STC-06按既有职责验证 |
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
| WP-G1-08 | STD-C09、STD-C13 | BASIS_READY_WITH_LIMITATIONS；含有限差异/影响范围设计补充；WorkRevision正文/Studio修订内容双链一致性HOLD |

### 3.2 后续有效任务顺序

- G1独立工作包：WP-G1-01至WP-G1-10均已形成依据；不再新增G1独立工作包，除非出现新证据或正式范围变更。
- DLG-009 FE-1至FE-4已并入WP-G1G2-02，详见tasks/results/MAB/MAB_第五步第二阶段WP-G1G2-02_DLG-009跨工作面候选正式成果投影范围补充_20261219_V1.0.md。
- 下一项有效任务为G2剩余范围—工作包覆盖核对；不重复ADM-004，不启动G3—G7。

STD-005不进入上述工作包，除非补齐能力级B3条款定位和设计依据充分性。STD-B02在P1-02/E-04授权未获准前不派发Live Host施工。

## 4. 策略总表与历史字段核对

- 当前308项策略总表Blob SHA：8c1fff38ab6f3100313ac20e60cb1adcdc72babb。
- 该CSV没有独立第二阶段WP执行状态字段；其能力分类、工程差异、处理策略与第一阶段step1_4历史准入字段承担不同职责。
- step1_4_admission_status、step1_4_admitted_scope、step1_4_hold_or_limit保留第一阶段历史审查意义；不得将其中的旧线别/任务建议映射成G1—G7工作包，也不得作为当前工作包完成登记。
- WP-G1-08依据B3 V1.46 §11.5.10 S-04确定publication.work_revisions正文真源、studio.work_revisions资格封套目标；但ST-07迁移及WATCH读取仍有studio_beats/私有Revision内容路径，双链一致性保持HOLD，需STC-03/06本地核验。第一阶段step1_4历史字段不作为当前施工合同。
- 本轮没有改变能力分类或策略，因此不修改308项CSV；工作包状态由各WP报告、progress.md、CURRENT.md及本映射报告同步。

## 5. 阶段状态与证据限制

- 第二阶段仍为STARTED / READY_WITH_LIMITATIONS。
- WP-G1-01至WP-G1-10及WP-G1G2-02均为设计/工程定点整改依据编制成果，不代表本地工程施工已完成。
- 未执行真实Owner E2E、生产DB/RLS/GRANT、Provider/Runtime或部署操作的工作包继续NOT_VERIFIED/NOT_RUN。
- G229 G_HOLD_RETAINED、OWNER_DECISION_HOLD、MIGRATION_PROVENANCE_NOT_VERIFIED、RUNTIME_NOT_VERIFIED等按各报告继续保留。
- G1整体尚未完成（STD-B02/STD-005 HOLD，工程/生产证据限制未解除）；G2目前仅识别WP-G1G2-02，剩余范围核对未完成；G3—G7未启动。
- 本报告不启动第三阶段独立复核，不进行全局准出。

## 6. 下一任务

**下一任务：G2剩余范围—工作包覆盖核对。** 以CP-5的G2定义“Admin治理/正式发布源端”为边界，核验Reviewer、Gate、OwnerReleaseConfirmation、Operator发布责任及Legacy/formal决策真源是否均由WP-G1G2-02承接；如无未归属对象，形成G2范围收口结论并保留ADM-004的OWNER_DECISION_HOLD、MIGRATION_PROVENANCE_NOT_VERIFIED、RUNTIME_NOT_VERIFIED。不得重做ADM-004专项，不新建重复工作包，不启动G3—G7。

本报告只完成G1能力覆盖映射，不代表G1或第二阶段整体完成。

## 7. 2026-12-20当前状态补充

B3 V1.46已补足STD-005能力级设计映射；当前生产137条AssetHead仅见4种asset_kind，10条UseEvent中9条为Agent读取、1条为cp2f-probe探测，不能证明真实用户Drawer读取或13类资产投影通过。STD-005当前为READY_WITH_LIMITATIONS，生产读取仍NOT_VERIFIED。

STD-B02的B3 V1.46 §13.6.1设计依据完整；P1-02/E-04专业Runtime授权未取得，Live动作继续HOLD，责任沿用STC-01/03/06。两项均不再构成G1组级范围HOLD。

G1 32/32能力覆盖完整；G1整体仍因WP-G1-08唯一工作包级HOLD而不能宣告组级完成。G2八项能力已由WP-G1G2-02承接；G3—G7未启动。
