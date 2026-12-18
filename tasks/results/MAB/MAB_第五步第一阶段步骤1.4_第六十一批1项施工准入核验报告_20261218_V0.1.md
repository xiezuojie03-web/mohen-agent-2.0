# MAB第五步第一阶段步骤1.4｜第六十一批 DLG-002 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0
- 分支：main
- 起始HEAD：b3cdf6eb123dfce1681659b6e4175582ba8996a1
- 执行依据：PLAN V4.24 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- 能力：DLG-002｜D01载体读取
- 批次类型：单项独立核验（A线设计依据补充）
- 步骤1.4计数：67/308 → 68/308
- 策略总表原始行序下一项：DLG-003｜D02材料理解

## 1. 核验结论

**PARTIAL_ADMIT_A_D01_STAGE_SPECIFIC_CONTRACT_MAPPING_ONLY**

DLG-002保留第四步既定第4类“设计依据部分覆盖”。准入A线定点补充DLG-002自身的D01能力级输入/输出、责任、事件/Receipt、质量与定位、失败分类、恢复/重启、终态及D01→D02交接映射。

本次不是重写P1，也不是重建KNO-002。B3 §19.5及P1现行专业合同已经覆盖ReadRun/ReadUnit、C01—C08专业读取、方法计划、质量画像、原件定位、G1与异常恢复的主体规则；真实缺口是这些规则尚未被逐项映射为DLG-002这一独立能力的阶段责任和验收闭环。

**不准入：** B线代码/API/Schema/Migration/RLS/GRANT/Storage变更；生产数据、真实原件读取、Runtime、Provider、费用、部署及生产Gate启用。当前生产G0/G1和真实D01→D02 E2E继续HOLD/NOT_VERIFIED。

## 2. 本项独立来源与证据

### 2.1 能力来源与前序分类

- 唯一策略总表：tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv，Blob 69ba4e8201bdccd98d1b979639bf2d22ee115ffa，DLG-002原始行序及四个步骤1.4字段此前为空。
- 第四步第五批C分类：tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md，Blob d8c323319925dca6554a87a22e3d4657b68a6186，#L114；维持第4类设计依据部分覆盖。
- DLG/KNO跨阶段关系：tasks/results/MAB/MAB_第四步全平台补充_第三批B_领域09_DLG与KNO跨阶段关联审查_20261214_V1.0.md，Blob 4fa46acb2bf511ec95ec38b119eeb4f0c1d4e94d。DLG-002是D01阶段能力；KNO-001/002是其上游/关联知识能力，二者不可合并计数或互相替代。
- 第五步第一批6项来源核查报告：tasks/results/MAB/MAB_第五步第一阶段第一批6项B3来源核查与施工准入核验报告_20261216_V0.1.md，Blob f90131cb2022d767432ffe97bb1fe4983f83be1d，§2已确认P1与B3来源；本批继承，不重复做来源审查。

### 2.2 当前有效设计依据

- 唯一B3 V1.42：tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md，Blob 7a82f6410396a44193484311eafc095c3b4c95ee；重点§9 S-03、§19.5 KNO-002、§19.21。
- P1 D01统一生命周期与质量画像治理：specs/data-production/standards/d01/主规_P1_D01统一生命周期与质量画像治理.md，Blob 56997a584b404f6b40e5ea273d1f9cd40d8c7332。
- P1 C01—C08载体与复合材料专业读取：specs/data-production/standards/d01/规范_P1_C01-C08载体与复合材料专业读取.md，Blob 425f4855fd1b1fc4d2122e73d0428ebd37603993。
- P1 D01→D02可信交接：specs/data-production/standards/d01/契约_P1_D01至D02可信交接.md，Blob 7b3054a2dcca3aa3335dc86dc0ee857056108293。
- P1新G1质量门、新L1持久化与L2字段所有权：Blob分别为 a316938f74f4dba94fbb7c9b5bc16f33e7175347、d2de89ded6fd12785efea17afdca8d3be41efdd0。
- G0—G5机器Gate合同：specs/data-production/gates/G0-G5_MACHINE_GATE_CONTRACT_V3.0.md，Blob 46b3d5a5eb0dc162b1c4c1ca88cb8fb53004c192。
- 数据持久化绑定合同：specs/data-production/PERSISTENCE_BINDING_CONTRACT.md，Blob ba9b1ef96a94f10086bb63821dce52d900ac598b。

## 3. 现有能力与缺口边界

### 3.1 已有且必须继承的能力

| 层 | 当前证据 | 本次判断 |
|---|---|---|
| FE | Studio可从项目私有原件清单选择已绑定原件、输入页码，并在研究/来源抽屉查看原件、读取与定位状态；D01续跑要求已绑定原件及有效页码。 | 已有局部入口；不能据此认定C01—C08多载体检查完整。 |
| BE | private-text-reading-repository可校验text/plain原件字节数、SHA-256、UTF-8 byte-range、quote及quote hash并持久化确定性ReadRun/ReadUnit；private-scanned-page-reading-repository可校验私有扫描页字节及页码定位；method-plan-ref建立D01 C方法计划typed ref和摘要校验。 | 文本与C02扫描页路径存在；方法计划引用校验不等于C方法已执行或G1已签发。 |
| DATA | source.read_runs/read_units、evidence.reading_units、private_originals及source version/hash关联结构存在；读取仓储回执返回qualification=UNASSESSED。 | 局部结构可追溯；未证明所有载体统一页/区域/坐标、完整度/缺页/修订差异模型和真实生产读回。 |
| E2E | 已有文本读取集成测试、Repository单测、D01 G0资格/续跑相关测试。 | 测试定义了字节绑定、G0 digest和失败关闭合同；本批未运行测试，且未取得真实古籍/扫描页/结构化载体读取日志、页码/区域回读及独立G1签署回执。 |

直接代码证据（当前main）：

- packages/data-access/src/private-text-reading-repository.mjs，Blob 8ff1140b6e5b8bf5089727d2946ab965a57005ba。
- packages/data-access/src/private-scanned-page-reading-repository.mjs，Blob 1ffd57d5472e2f5d79ca2bbdb049fad9b8ffb7af。
- packages/data-access/src/method-plan-ref.mjs，Blob 57dae4e5c9542b694c00c7cbba1d6194dd75ffbb。
- pipelines/data-production/executors/d01-carrier-reading.mjs，Blob fb496aff9c4f1ff17677fd8b80571e3e7c7cfb1b，仅包装通用Stage Executor；不能单凭入口文件认定完整C01—C08能力。
- tests/data-production/private-text-reading.integration.mjs，Blob 9b67c1be831239ac3db05accb50620ae9dbbb80a；tests/unit/private-text-reading-repository.test.ts，Blob 0fcaa634c2986f7118bf20736ee44383c8f9dc2f；tests/data-production/d01-g0-qualification.test.mjs，Blob 90e315b2c14b7ba99a2c1f0cdca25270fd476270。
- skills/mohen-carrier-reading/SKILL.md，Blob b86535339ed3a77e0808e42bd94ed2cd68921056，仍标记DESIGN_TARGET_NOT_APPLIED，仅作为目标Skill来源，不作为当前运行PASS。

### 3.2 缺口不是“没有读取引擎”

本项不得重复建设第二套ReadRun/ReadUnit、读取Repository、方法目录、Runner/Registry、Gate或Receipt系统。需补的是DLG-002到既有P1/B3字段和流程的明确能力级映射，以及能逐项验收的阶段责任/事件/失败恢复/终态/交接合同。

## 4. DLG-002能力级补充映射（A线设计增量）

以下是对现有合同的能力级映射，不是新增物理Schema或独立状态机。具体字段名应映射到当前有效合同和物理列；如需新增物理字段，必须另行授权及走既定Schema/Migration审查。

| 映射项 | DLG-002应承接的既有字段/对象 | DLG-002责任与验收含义 |
|---|---|---|
| 输入身份 | RootTask/ProductionRun、Source/SourceVersion、RawItem、PrivateOriginal、原件SHA/字节数、精确revision | 输入必须指向唯一原件及不可变版本；不以文件名、URL或隐式latest识别。 |
| 上游资格 | 当前G0 decision id/revision、rule version、input/output fingerprint、有效期、Reviewer身份及资格快照 | 启动和提交候选前均重核；G0无当前有效PASS、指纹不匹配或权利不明即BLOCKED/HOLD。D01不得代签G0。 |
| 方法与请求范围 | C01—C08方法ID/版本、MethodPlan typed ref/revision、请求动作、purpose、consumer、allowed extent、locator namespace、effective time | 按魔数/容器/结构选路；复合载体按子资产/子方法逐项校验；主方法授权不覆盖子方法。方法/规则版本须可回放。 |
| 读取执行 | ReadRun、ReadUnit、ProductionRun绑定、Attempt、输入/输出指纹、幂等键 | 一个ReadRun对应一次确定输入/方法计划的读取尝试；每个ReadUnit属于唯一ReadRun并绑定RawItem/SourceVersion/方法版本/原件定位。 |
| 质量与完整性 | carrier profile、总体/已读/未读/排除范围、page/region/coordinate/time locator、缺页/损坏/重复、抽样核校、质量证据 | 记录覆盖分母和未读区域；没有金样本/批准画像不得虚报准确率或质量阈值。PASS仅对获准用途及allowed extent有界有效。 |
| 事件与Receipt | 事件关联RootTask/ProductionRun/stage/capability_id/attempt、事件时间、输入/输出digest、对象refs、方法版本、状态、失败码；阶段Receipt引用事件与ReadRun/ReadUnit manifest | 事件采用追加式记录；Receipt只证明本次D01执行和候选输出的可追溯性，不是G1 PASS或D02资格。 |
| 责任 | D01 Stage Owner/Producer、独立G1 Reviewer、上游G0 Reviewer、下游D02 Consumer | Producer可提交候选和证据，不可自签G1；G0/G1 Reviewer职责分离；D02按自身消费时重新核验资格/范围。 |
| 失败与回退 | P1失败类别及原始错误/影响extent | ACQUISITION_INVALID回D00；FORMAT_UNSUPPORTED、PARTIAL_EXTENT、LOCATOR_BROKEN、ACCURACY_UNVERIFIED、TOOL_DRIFT、RIGHTS_REVOKED、INTEGRITY_MISMATCH、NONDETERMINISTIC_OUTPUT按责任域HOLD/REJECT并给出最小恢复动作；不得静默补字、覆盖原件或循环重试。 |
| 恢复与重启 | 原RootTask/ProductionRun、checkpoint、attempt、原件/方法/规则/资格/依赖快照 | 恢复前重新核验G0、原件SHA/版本、C方法版本、请求范围、权限与依赖；相同快照仅允许有界基础设施重试；方法/输入变化产生新读取版本/尝试，不复活旧G1。 |
| 终态与交接 | D01候选状态、独立G1 decision、allowed_extent/excluded_extent、ReadUnit refs、manifest hash、D02 handoff receipt | D01候选完成不等于阶段资格通过；只有当前独立G1 PASS且签名绑定同一输入/输出指纹、阈值画像和范围，才可对allowed_extent形成D01→D02可消费交接。HOLD仅返回问题清单；REJECT封禁本次结果。 |

### 4.1 事件顺序（逻辑映射，不新建事件表）

D01_REQUEST_ACCEPTED → D01_G0_RECHECKED → D01_METHOD_PLAN_VALIDATED → D01_READ_STARTED → D01_READ_UNIT_CREATED* → D01_COMPLETENESS_ASSESSED → D01_QUALITY_CHECKED → D01_CANDIDATE_SUBMITTED → D01_G1_REVIEW_REQUESTED → D01_G1_DECIDED → D01_D02_HANDOFF_ELIGIBLE

任何节点失败，按原始失败码追加事件并进入对应BLOCKED/HOLD/REJECT；事件名称仅为语义映射，不构成新事件表或新API。

### 4.2 DLG-002能力级终态边界

- CANDIDATE_SUBMITTED：ReadRun/ReadUnit及质量证据已提交，等待独立G1；不允许D02消费。
- HOLD：技术质量/资格/依赖不足，保留候选和原因，按最小责任域补证。
- REJECT：伪造定位、确定性越权或证据篡改等，封禁本次候选，不删除审计。
- HANDOFF_ELIGIBLE：仅当独立G1当前PASS且绑定同一ReadRun/ReadUnit、manifest、方法版本、阈值画像、用途和allowed_extent时成立；D02消费时再次核验G0/G1与依赖。
- Producer/Runner/Adapter的成功状态、退出码或Receipt不得写成G1 PASS。

## 5. 逐项验收条件

1. DLG-002能逐项回指唯一B3 §19.5及P1字段，不与KNO-002合并或重复定义读取模型。
2. 输入必须精确绑定RootTask/ProductionRun、SourceVersion、RawItem、PrivateOriginal、SHA、G0、C方法版本、MethodPlan、动作/用途/范围及依赖快照。
3. D01启动与提交前重复核验G0、资产版本/指纹、方法版本、操作范围和权利；复合载体逐子资产/子方法检查。
4. ReadRun/ReadUnit不可变、精确定位、方法版本绑定；记录完整度/缺页/未读/排除范围及质量证据。
5. 事件/Receipt追加式、幂等且与RootTask/ProductionRun和候选输出指纹绑定；不得将Receipt当作Gate资格。
6. 失败类别、最小恢复动作、重启资格复核及新版本策略完整。
7. 独立G1仅对明确用途和allowed_extent签发；D01→D02交接携带完整引用和限制，消费时再核验。
8. 当前生产G0/G1、完整多载体覆盖、真实E2E和生产读回证据继续HOLD/NOT_VERIFIED，须另行授权和取证。

## 6. 准入范围、限制与后续边界

**准入范围：** A线D01阶段能力字段/流程/Receipt/责任/失败恢复/终态及D01→D02交接映射补充；复用B3 §19.5、P1 C01—C08和G1既有合同。

**保持限制：**
- 不新增ReadRun/ReadUnit第二套模型、Runner/Registry、Gate、Receipt服务、API、物理Schema或Migration。
- 不改变G0/G1独立Reviewer和权限边界；不以Owner/Producer/Operator代签专业Gate。
- 不执行真实古籍/扫描页/结构化载体读取，不访问生产DB/Storage/Runtime/Provider，不产生费用，不部署。
- 86 PASS只在原范围有效；79项关系确认但生产证据HOLD；当前生产G0/G1、D01→D02完整E2E继续HOLD/NOT_VERIFIED。
- 本报告不等于A线补充已完成后的独立复核、B线施工许可、能力实现或生产验收。

## 7. 自检

- [x] 按策略总表原始行序确认DLG-002为第六十一批唯一能力；下一项DLG-003。
- [x] 逐项区分DLG-002与KNO-002；继承现有P1/B3，不重复建设ReadRun/ReadUnit。
- [x] 对FE/BE/DATA/E2E分别标注已有范围和未验证边界。
- [x] 没有把代码存在、合成测试、历史隔离运行或D01候选写成G1/生产PASS。
- [x] 未修改应用代码、数据库、权限、Storage、Runtime、Provider或部署。