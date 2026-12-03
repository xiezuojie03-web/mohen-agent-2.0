# specs/experience-ui — 目录治理说明（EXP-UI-GOV-01 登记；2026-10-02 修订）

本目录是 **Experience / UI 的唯一归属地**（2026-10-02 项目拥有者决定：docs/ 与 prototypes/ 退役，其 UI 内容全部并入此处）。它保存规范、施工图、Canonical 参考与验证证据。

> **Authority 归属（2026-11-05 修订）**：Human-facing Experience / UI 的**上位权威是 MHKA-02**（`governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md`），**本目录为施工规范层**（施工图/组件/方法合同的归属地），不是上位权威。原 C4 已于 2026-11-05 归档至 `governance/archive/`，不再作为新工程 Authority（见根目录 `OWNERSHIP_MAP.md` 与 `governance/archive/C0_C4_TO_MHKA_ARCHIVAL_20261105.md`）。`specs/archive/MOHEN_EXPERIENCE_UI_BASELINE_V1.0.md` 已降为 **SOURCE ARCHIVE / TRACE**。
> 本目录由项目拥有者人工放置；EXP-UI-GOV-01 仅做治理登记与纳入 Git，不搬运、不重命名、不转换、不重建、不改写资产。


## 0.1｜现行UI权威引用缺口（阻断性说明）

**五图UI规范原件已在ChatGPT资料库定位，但尚未写入GitHub main。**唯一已确认来源为`/墨痕/数据生产与人文体验融合_专项/05_五图技术反推与工程交付_现行/U07_唯一工程交付候选_20261028/墨痕_五图技术设计_U07_唯一工程设计交付候选_V4_全功能最终收口_20261028.zip`，SHA-256=`32a39e1c0acaebc93a913b9a05e793bd976a16539f2e4a5575bf12c83e046915`。其包内`01_五图与任务权威/`包含F01—F05原图及V4版`UI_五图前端施工规范_V1.0.md/json`；包内清单逐项SHA校验一致。**当前状态应记为`SOURCE_FOUND_IN_LIBRARY / REPO_COPY_MISSING / RESTORE_REQUIRED`，不是“来源未找到”。**单独存放在资料库的同名MD/JSON并非V4包内字节版本：独立MD缺少V4末尾30项补充说明，禁止拿它替代V4包内版本。按Owner本轮确认，五图原图+该V4施工规范是唯一UI视觉/施工设计权威；M1局部施工图、V0.9.1双组件规范、canonical图像、历史source、U07动作CSV及`five-ui.css`均不是并列UI设计权威。CEI-01文件仅为研究归档，不属于当前UI设计权威路径。

## 1. Authority 关系

| 层 | 路径 | Authority 等级 | 规则 |
|---|---|---|---|
| **上位：MHKA-02** | `governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md` | **上位权威（体验价值与模式归属）** | 六工作面（F01–F06）及Studio/WATCH/EXP体验目标、产品职责和体验验收以上位为准；本目录只承载经明确标注范围的体验/UI施工材料，服从MHKA-02。 |
| **施工图** | `specs/experience-ui/施工图/` | **有限范围施工材料：M1第一批** | 当前可见文件是五母题M1第一批施工规格与交互图册，仅对其明确覆盖的M1内容有效；不得据此推定它已完整替代MHKA-02 §11引用的全套`UI_五图前端施工规范_V1.0`，也不得泛化为F01—F06全工作面UI施工权威。 |
| **canonical** | `specs/experience-ui/canonical/` | CANONICAL REFERENCE | 体验基线 2 张 + 原型图谱 8 张（C4 §1/§2 与 PART IV 引用）。 |
| **规范** | `specs/experience-ui/source/两个组件_尺寸与母题叙事规范- 墨痕 V0.9.1.md`、`specs/experience-ui/source/交互原型- 墨痕 V0.9.1.html` | **有限范围有效规范 / 样册** | 仅约束双组件、构图、空间与逐帧方法；不得替代完整五图/六工作面UI设计规范。 |
| **source** | `specs/experience-ui/source/`（其余） | TRACE / SOURCE ARCHIVE | 历史设计意图；**不得作为当前实现依据**（历史C4表述仅作追溯；当前以MHKA-02与H1/H2/H3为准）。 |
| **evidence** | `specs/experience-ui/evidence/` | VALIDATION / FAILURE EVIDENCE | 用于证明体验结果与漂移；不得作为未来 UI 设计模板。 |
| **archive** | `specs/archive/MOHEN_EXPERIENCE_UI_BASELINE_V1.0.md` | SOURCE ARCHIVE / TRACE | 历史参考；已不再是 Implementation Authority。 |

**Context Gate 顺序**：① 先读上位 **MHKA-02**（`governance/mhka/`）→ ② 核对本README声明的具体适用范围，再读取`施工图/`中与任务匹配的M1第一批材料 → ③ 相关时读`canonical/` → ④ `source/`与`specs/archive/`、`governance/archive/`仅用于追溯。任何材料未明确标记为当前有效、适用工作面和范围时，不得作为施工指令。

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
