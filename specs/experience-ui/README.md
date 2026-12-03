# specs/experience-ui — 目录治理说明（EXP-UI-GOV-01 登记；2026-10-02 修订）

本目录是**MHKA-02授权的详细产品体验下位合同、历史Experience/UI材料与验证证据的归属目录**。本目录中的正式下位合同不得与MHKA-02并列；其余历史资料不自动构成现行设计权威。

> **Authority归属（2026-12-03正式融合）**：产品体验上位权威为`governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md`；唯一详细体验下位合同为`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md`。该合同在MHKA-02授权范围内承载全局视觉、布局、交互、六工作面体验和可访问性要求，不与MHKA-02并列。PDW唯一设计初稿交付包仅保留为签收设计来源、R4视觉/结构参照和历史证据，不再是现行UI/UX权威或工程必读入口。MHKA-03—05及其专业合同分别约束知识/数据、Agent/专业能力和软件/接口/权限/持久化/运行。原五图、U07、CEI-01、M1、V0.9.1等仅在现行MHKA/专业合同明确承接的范围内继续有效；未承接的旧视觉/布局/交互规则不生效。原C4已归档，旧材料按下文范围保留追溯。
>
> 本目录由项目拥有者人工放置；目录治理与资产迁移遵循本README及OWNERSHIP_MAP。

## 0.1｜旧五图UI定义的替代状态

原U07 V4 F01—F05原图及UI_五图前端施工规范V1.0曾被历史治理记录标记为UI设计/施工权威；但对应完整原件并未纳入当前GitHub main，不能作为本仓库可直接读取、核验和执行的现行规范。自2026-12-03 PDW权威融合生效后，该旧五图材料不再与PDW并列拥有全平台UI视觉、布局、结构或交互设计权威，也不要求为建立PDW权威而从外部资料库恢复旧包。

旧五图材料中若存在仍有效的非UI架构/专业约束，仅当该约束已明确写入当前main的MHKA-00—05或适用专业合同，才按其正式归属继续有效。不得仅凭旧五图原图、旧规范文件名、历史Owner状态或CSS实现推断未见条款仍有效。PDW与MHKA/专业合同之间的当前约束关系，以MHKA-00 §1、§5、MHKA-02 §14、AUTHORITY_INDEX §9为准。

因此，原记录中的SOURCE_FOUND_IN_LIBRARY / REPO_COPY_MISSING / RESTORE_REQUIRED不再构成UI施工阻断；当前唯一产品体验规范入口为MHKA-02及本目录唯一详细体验下位合同。PDW包总索引、R4和七份专项规范只作为签收设计来源和历史溯源，不作为现行工程执行入口。旧五图源包及其缺失字节只保留为历史溯源，不作为本轮审查或后续施工输入。

## 1. Authority 关系

| 层 | 路径 | Authority 等级 | 规则 |
|---|---|---|---|
| **产品体验上位权威** | `governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md` | **唯一产品语义权威** | 定义六工作面身份/职责、产品行为、功能范围、体验模式和体验验收；所有下位体验规则不得改变本章语义。 |
| **详细体验下位合同** | `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` | **MHKA-02授权的唯一详细体验合同** | 承载全局视觉/布局/组件/交互、六工作面体验、跨面行为和可访问性验收；不是独立产品宪章，不与MHKA-02并列。 |
| **架构与专业约束** | `governance/mhka/MHKA-03...05`及对应`specs/`合同 | **专业语义/技术权威** | 分别约束知识数据、Agent能力、软件接口、权限、持久化、运行与验收；不得以工程现状反向裁剪已批准产品目标。 |
| **PDW签收交付包** | `tasks/implementation/PDW/唯一设计初稿交付包/` | **历史设计来源/视觉参照/追溯证据** | R4与七份专项规范保留来源身份；不再拥有现行规范权威，不作为工程执行必读输入。 |
| **历史施工图** | `specs/experience-ui/施工图/` | **历史/局部施工参考** | 仅作其明确覆盖范围内的历史参考；不得作为现行全平台施工权威。 |
| **canonical** | `specs/experience-ui/canonical/` | CANONICAL REFERENCE | 历史体验构图参照，不自动形成现行施工规则。 |
| **source / evidence / mockups** | 对应子目录 | TRACE / SOURCE ARCHIVE / VALIDATION | 历史意图、来源和验证证据；不得单独形成现行产品体验权威。 |
| **archive** | `specs/archive/`及其他归档位置 | SOURCE ARCHIVE / TRACE | 保留历史替代关系，不得因文档存在而自动成为active Authority。 |

**Context Gate 顺序**：①读取MHKA-02及本目录唯一详细体验下位合同；②读取本目录README核对历史UI材料的替代身份；③涉及知识/数据、Agent/专业能力、接口/权限/持久化/运行时，读取MHKA-03—05及对应专业合同；④PDW包、施工图/、canonical/、source/及archive仅按本合同来源追溯需要读取，不得形成并列设计指令。

## 2. 当前真实资产清单（实际 Repo 文件名，禁止改名）

### 施工图/（M1第一批有限范围施工材料；不构成全平台五图规范替代件）
- `墨痕_五母题施工审阅_第一批_M1_配套规格_V0.1.md` — M1 配套规格（25 页 / 50 视图 / 12 帧主线）。**原在 docs/，2026-10-02 迁入。**
- `墨痕_五母题施工审阅_第一批_M1_V0.1.html` — 可操作施工图册。**原在 prototypes/，2026-10-02 迁入。**
- 上一代 `T05_B1_*` 已归档至根 `archive/2026-10-02-superseded/`。

### 方法、审查与需求（按具体文件范围使用；不自动构成UI视觉施工权威）
- `MoHen_Narrative_Motif_Framework.md` — 五母题叙事与定向研究方法 V1.3。**原在 docs/，2026-10-02 迁入。**
- `墨痕_UI架构与人文叙事_完整审查及后续任务.md` — UI 审查与后续任务记录。**原在 docs/，2026-10-02 迁入。**
- `五母题深化_UI施工图与数据生产需求_V1.1.md` — 逐母题施工图与数据生产需求。
- `墨痕_Agent_2.0_金泽最小体验导演稿_V1.0.docx` — H2导演方法专项材料；文件中的“最高体验权威”是其原计划自述，不改变MHKA-02作为现行上位体验权威的地位。
- **数据生产类文档已移出本目录**（2026-10-02 整合审查）：原 `T03` / `T06` / `T07` 三份迁至 **`specs/data-production/`**（它们是数据生产操作件，不是 UI 资产）。本目录此后只保留 Experience/UI 相关内容。
- `五母题深化_UI施工图与数据生产需求_V1.1.md` 是**跨域**文件：以 UI 施工图为主，内含数据生产需求章节，故留在本目录。
- 数据生产协议（V2.0）位于 `specs/data-production/MoHen_Data_Production_Protocol.md`（无人值守 + 有人值守两种模式；T06/T07 依赖其 #5 生产注册表 Contract）。

### canonical/（CANONICAL REFERENCE）
**体验基线 2 张**（C4 §1 / §2 引用）：
- `金泽历史关系探索体验板.png` —— Canonical Experience Grammar Reference。
- `EXP-DESIGN-02 · Round 2 · Jinze Canonical Reconstruction.png` —— Canonical Visual Composition Reference。

**原型图谱 8 张**（C4 PART IV 引用；`image3.png` – `image10.png`）：
- 原型 00–07（体验闭环 / Persistent Experience Space / 历史地图五模式 / 视觉张力 / Presence / State Patch / 从知道去看 / 历史改造顺序）。
- **来源与修复记录（2026-10-02）**：由 `source/MoHen_C4_UI_Architecture_V2.1.docx` 内嵌媒体精确还原（docx 内文件名与 C4 引用名一致）。还原前 C4 PART IV 的 8 条图片链接全部断链，已修复。

### source/（TRACE / SOURCE ARCHIVE — 原文件名保留）
- `source/墨痕_Agent_2.0_Agent_Experience_UI_交互设计_V1.0.md`
- `source/墨痕_Agent_2.0_UI_设计规格_V1.0.docx`
- `source/墨痕_Agent_2.0_WorkBuddy_UI改造任务包_V1.0.docx` —— 文件名含工具名为历史原名，**禁止改名**；不构成治理 Authority（见 R13）。
- `source/墨痕_Agent_2.0_可视化原型_V1.0.pptx`
- `source/MoHen_C4_UI_Architecture_V2.1.docx`、`source/MoHen_Narrative_Motif_Framework_V1.3.docx`、`source/墨痕_UI架构与人文叙事_完整审查及后续任务_V1.2.docx`、`source/墨痕_五母题叙事与生产深化主稿_V0.1.md`（及同名 `.docx`）
- `source/两个组件_尺寸与母题叙事规范- 墨痕 V0.9.1.md`、`source/交互原型- 墨痕 V0.9.1.html` —— **例外：这两份是有效规范与样册，见 §1。**
- `source/叙事母题过程5轮论证/`、`source/墨痕_附录AB深化路径回看_第六轮存档_V0.1.md`

### evidence/（VALIDATION / FAILURE EVIDENCE）
- `evidence/M5-HUMAN-01_PreBaseline_Failure/current-runtime-recording.mp4.mp4` —— Round A 失败证据录像（**实际文件名为双扩展名**，禁止改名匹配）。
- `evidence/M5-HUMAN-01_PreBaseline_Failure/README.md` —— 失败事件治理说明。

### mockups/（trace）
2026-09-27 的 6 个布局验证原型 html + 11 个 `.cjs` 校验脚本 + `layout_report.json`。非当前施工依据。

## 3. 目录结构变更治理

本目录结构由当前OWNERSHIP_MAP与Owner授权共同治理；C4 §25仅保留历史来源身份。开发总工程师**无自主权**新增、移动、重命名或重组 `specs/experience-ui/` 及其子目录；任何目录结构变化须经**项目拥有者确认**（2026-10-02 的 docs/+prototypes/ 并入即属此类），并在 Result 中报告 Directory Structure Change，同步根目录 `OWNERSHIP_MAP.md`。
