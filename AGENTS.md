# 墨痕 MoHen｜工程入口与权威导航

> 本文件只定义仓库级权威路由、AI施工必读顺序和通用执行纪律；不另立施工计划、验收标准、执行平台或生产授权。现行施工计划为 tasks/implementation/MAB/PLAN.md（当前版本V1.21）；产品体验深化与设计工程衔接的唯一顺序见PLAN §6 PDW-00—PDW-06；PDW顺序为PDW-00→PDW-01→PDW-02→PDW-03→PDW-04→PDW-05→PDW-06。PDW-00建立全平台统一体验底座，PDW-01继承性完善HOME，PDW-02独立重构Studio，其余工作包范围以PLAN和各正式入口为准。PDW-00唯一入口：tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md；PDW-02唯一入口：tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md。PDW-05已正式关闭；PDW-06为下一待启动工作包。

## 1. 权威顺序与不可越界的底线

Owner已批准的裁决 → MHKA-00—05相应设计职责 → 现行授权专业合同 → MAB-ENG-01受控任务书 → tasks/implementation/MAB/PLAN.md唯一施工顺序与准出标准。旧C0—C4仅为历史来源与运行兼容，不是当前目标设计权威；M8负责生产启用、正式投运激活及旧运行代际受控退役，并非MHKA开始指导施工的时间。

**MHKA 治理入口（逐份按需读取，不无条件通读）：**

| 治理域 | 权威文件 |
|---|---|
| 治理、Owner裁决 | `governance/mhka/MHKA-00_Governance_Charter.md` |
| 核心价值与战略 | `governance/mhka/MHKA-01_Value_and_Strategy.md` |
| 人文产品、Studio/WATCH/EXP | `governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md` |
| 知识世界、资产、D/L/G | `governance/mhka/MHKA-03_Knowledge_World_and_Data_Architecture.md` |
| Agent、方法、Skill、混合AI | `governance/mhka/MHKA-04_Agent_and_Professional_Capabilities.md` |
| 工程、安全与运维 | `governance/mhka/MHKA-05_Software_Engineering_and_Operations.md` |

**设计、代码、CI、隔离验证、线上验证、Owner签收是不同证据层。** 任何工具不得自签专业Gate、绕过来源权利或权限、擅用生产密钥、迁移生产数据、增加未经授权的付费或向公众开放。不能因旧代码、部署READY、历史快照或工具输出否定现行合同，也不能因合同存在冒充运行PASS。

## 2. AI施工必读文件与按需资料

| 文件 | 唯一职责与读取要求 |
|---|---|
| AGENTS.md（本文件） | 仓库级权威路由、必读顺序、执行纪律和文件同步规则 |
| tasks/implementation/MAB/PLAN.md | 唯一施工计划、执行顺序与验收标准；每批按需读取§0、§0.2、§0.3、§3.6（M5）及§6（PDW）相关条款；PDW顺序不得由CEI附件或平台自行改写 |
| CURRENT.md | 当前工程事实、真实任务、最前阻断与下一动作；必须核对日期和证据范围 |
| tasks/implementation/MAB/progress.md | 追加式施工证据账；仅按当前动作回查相关历史回执 |
| tasks/implementation/MAB/ENGINEERING_HANDOFF_CURRENT.md | 仅在更换平台、环境或需要专用宿主交接时读取；不作为第二份施工计划 |
| tasks/implementation/MAB/target-diff.csv | 需要定位目标/路径差异时按需读取 |
| tasks/implementation/MAB/OWNER_WORKING_AGREEMENT.md | Owner 协作习惯、汇报格式与本机环境坑；只约束"怎么做、怎么汇报"，不改变 PLAN 的施工顺序与验收标准；每批开工读取一次 |
| governance/mhka/MHKA-00—05 | 按当前任务读取相关章节，不无条件通读全部六份 |
| 相关专业合同、Registry、源码和测试 | 按当前断点核对实际依赖与运行证据 |

**已停用的历史交互导航：** tasks/results/MAB/M5_MAINLINE_NAVIGATION_20261115.json及同目录MD/HTML保留原样，不再作为AI必读文件、施工依据或状态来源，不再维护或同步。其内容可能滞后，不能用于决定当前任务。

## 3. 每批施工的固定读取顺序

1. 重新核远端main HEAD、最新相关CI/job、生产自动部署隔离状态及是否存在其他写入方；不得沿用上个窗口的HEAD。
2. 读取本文件、PLAN相关章节和CURRENT当前快照，确认唯一施工目标、当前事实及最前阻断。
3. 需要继承或复查证据时，定向读取 progress 中与当前动作相关的批次。
4. 按实际断点读取MHKA/专业合同、受影响源码、测试和环境回执；不做无关全仓盘点。
5. 只有平台/环境切换或需要交接专用宿主操作时，才读取ENGINEERING_HANDOFF_CURRENT.md。
6. 按PLAN §0.2在唯一main上执行；写入前重核HEAD与受影响文件SHA，禁止并发写、强推、重置及新建施工分支/PR。

## 4. 文件同步与冲突处理

- PLAN.md只维护施工目标、顺序、任务安排、门禁和验收标准；Owner裁决改变上述内容时先改PLAN再执行。PDW-01—PDW-05是产品深化工作流，不是M阶段，不改变M5—M8编号及原准出条件。
- CURRENT.md只维护最新运行事实、真实任务状态、最前阻断和下一动作；事实变化时更新，注明核验时间、HEAD/部署/环境范围及未验证项。**CURRENT.md 只允许存在一个“当前断点”块，每批原地替换而非追加；历史证据只追加到 progress.md；进度标签必须取自 PLAN 原文，不得自造措辞再挂 PLAN 出处。**
- progress.md每批追加真实施工证据、SHA、测试、费用、HOLD和恢复条件；不覆盖或改写历史记录。
- AGENTS.md仅在仓库级读取/执行规则变化时更新。
- ENGINEERING_HANDOFF_CURRENT.md仅在平台、宿主或环境交接发生变化时更新；具体工程事实以CURRENT为准，施工任务以PLAN为准。
- 同一事件影响多份核心文件时，优先在同一main提交中同步并回读；若不能同批完成，progress必须标记SYNC_PENDING及未同步文件，完成同步前不得把旧快照当作当前事实。
- 不复制同一段状态到多份文件，不新增并行进度表，不维护已停用交互导航。遇到文件冲突时：施工标准以PLAN为准，当前状态以最新实证并更新CURRENT，历史事实以progress原始回执为准；任何文件都不能替代实时核验。

## 5. Owner裁决的适用边界

“本地优先、批量推送”仅用于Owner明确安排且网络/环境无法及时同步的施工窗口；临时未推送提交必须标PENDING_PUSH、受控保全并在恢复时对账。**正常连接时按最新PLAN执行小批次main提交**；不得把历史窗口规则误当永久禁令。工具转换不改变唯一执行责任，也不允许多人并发写main。

如上位规则造成循环、真实冲突或不可执行障碍，提交条款位置、原始失败、风险和最小修正建议，请Owner裁决；安全底线不得暗中降低。辅助开发Skill .agents/skills/mohen-dev-continuation/SKILL.md只作为方法入口，不具产品Registry、正式Gate或生产权限。
