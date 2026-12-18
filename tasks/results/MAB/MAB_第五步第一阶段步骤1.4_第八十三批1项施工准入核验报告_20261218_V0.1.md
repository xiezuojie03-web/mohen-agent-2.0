# MAB第五步第一阶段步骤1.4｜第八十三批 KNO-003 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`
- 分支：`main`
- 起始HEAD：`cd8071cab30d4181f979bda74550a6af43481400`
- 执行依据：PLAN V4.46 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：KNO-003｜L2材料理解与证据观察
- 批次类型：单项独立施工准入核验（继承完整设计依据；不新增A/B/C任务）
- 步骤1.4计数：89/308 → 90/308
- 策略总表原始行序下一项：KNO-006｜L5可信发布分面

## 1. 核验结论

**KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD**

KNO-003按第四步第五批C分类来源保持第1类“设计依据完整”。B3 V1.42第4章KNO-003（原§19.7）已完整规定L1 ReadUnit与L2 ReadingUnit严格分离、MaterialEvidence不可变版本、ReadUnitEvidenceLink有序精确定位、MaterialMention字面提及、分类决策、转引/来源依赖、话语声音、陈述性质、时空适用、不确定性、G1/G2用途资格、D02→D03交接、撤权传播、异常恢复和工程/真实运行验收。设计依据完整，不重复补图，不新增A线设计任务或B线工程任务。

当前已有材料读取—观察生成—证据绑定的关键技术链，但FE证据工作台、载体/观察类型覆盖、Worker生产激活、G2资格和真实运行证据尚未闭合。代码/测试资产存在不等于完整L2或生产PASS；H05材料观察必须保持UNASSESSED，不能自动转成历史事实或世界实体。

## 2. 权威依据

- 唯一施工计划：PLAN V4.46 §4.2第一阶段步骤1.4。
- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，执行前Blob `d41810c6f553c61e2bb93d6b94564b37e880adbc`；KNO-003第1类、`INHERIT_READY_NO_DESIGN_REPEAT`。
- 第五批C分类来源：`tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md#L91`，Blob `d8c323319925dca6554a87a22e3d4657b68a6186`。
- 唯一B3：V1.42第4章KNO-003原§19.7，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`。
- 专业依据：D02专业主规、KALC §4—§7及G0—G5 Machine Gate Contract；G2只证明精确MaterialEvidence Revision/用途/范围的有界材料观察质量，不证明历史主张为真。
- Mapping：`Mapping:S-03`；主责/直接覆盖关系已由第四步反向审查确认，按规则继承不重复审查。

## 3. 当前main代码证据

### 3.1 BE：观察生成与Evidence绑定关键链存在

- `pipelines/data-production/workers/private-evidence-stage.mjs`，Blob `e2ef35a2e713ba790a1079bf31fc92432dd7508a`：支持Observe/Link候选；检查来源/版本/原件/ReadUnit边界；D02—D05输出保持UNASSESSED，候选不自行产生资格或依赖。
- `pipelines/data-production/workers/private-material-generation.mjs`，Blob `cd721c44ead5456482a41abc54dcf99f3a275db6`：H05地方志材料观察经既有M4 Provider Dispatcher；literal_reading必须逐字来自quote，source_voice仅限可证类型，输出保持UNASSESSED；不裁决历史事实、不生成世界实体或独立Gate结论。调用仍受外部处理权利、Delegation、预算和Provider Receipt控制。
- `packages/data-access/src/evidence-bridge-repository.mjs`，Blob `fe5de842b9c0fb24dcb10b2ff237e89e633494dd`：将精确ReadUnit byte-range quote绑定Evidence/Claim；复核原件SHA、quote逐字内容与quote hash，返回qualification=UNASSESSED。
- `pipelines/data-production/workers/private-evidence-runtime.mjs`，Blob `b63c9ab70825973ea49e3e2376c5f822f4661d1d`：Worker默认关闭；必须显式设置`MOHEN_PRIVATE_EVIDENCE_WORKER_ENABLED=true`并配置独立低权限Worker身份、Owner Session、数据库与Storage后才加载。代码存在不代表生产Worker已激活。
- C04视觉观察合同仍要求原图SHA、区域坐标和文字路由；C04视觉观察与C02文字读取分流，不能把H05文本观察路径当作所有视觉/复合材料观察覆盖。

### 3.2 FE：证据工作台闭环仍不完整

策略表既有FE证据：Studio已有研究材料、来源资料与证据追溯工作区入口，能够展示部分研究材料/证据结果；但未证明覆盖全部观察类型、逐条L1/L2定位、引用层级、可支持范围、来源声音、疑点/反证及修订审查的完整交互闭环。本项第1类不新增B线任务，既有差异按原始审计状态继承。

### 3.3 DATA：历史结构关联缺口保持原貌

继承第三步历史生产观察（本批未实时查询数据库）：

- MaterialEvidence共178条；其中仅11条具备SourceVersion、RawItem、ReadUnit三项结构关联。
- 167条缺少该三项关联；另有1条Source ID冲突。
- Source/SourceVersion/RawItem/ReadUnit关系不完整；不得按文件名、同名来源或语义相似自动补链。
- B3要求保留MaterialEvidence原行，按证据逐条归因；新增/修订应追加Evidence Revision及其精确ReadUnit链接，不覆盖历史观察。
- 当前生产Schema/迁移物理映射、完整观察类型、引用层级、可支持范围及全量关系尚未核验；逻辑设计不等于生产Schema已应用。

### 3.4 E2E：测试资产存在，但本批未执行

- `tests/data-production/c04-observation-contract.test.ts`，Blob `3bd89f266108012422a06b4a1ea2f544d6228174`：覆盖C04图文路由及视觉观察失败关闭合同。
- `tests/data-production/private-material-generation.test.mjs`，Blob `a9e3cb499108a77cacefe2fac45b77fab79b523e`：覆盖H05生成、quote逐字校验、source_voice、UNASSESSED、外部处理授权/费用与不确定性。
- `tests/data-production/private-evidence-runtime.test.mjs`，Blob `9967121fd3388b8fd350424f156745381319c55d`：覆盖Worker默认关闭、独立低权限身份和加载失败关闭。
- 上述均为测试资产；本批未运行测试、未调用Provider、未启动Worker、未访问生产DB/Storage，未取得生产观察/证据回执。E2E保持`NOT_VERIFIED`。

## 4. 对象、资格与知识边界

- L1 ReadUnit是D01技术读取单元；L2 ReadingUnit是D02专业阅读单元；MaterialEvidence是某来源在精确范围内“说了什么/显示了什么”的材料观察。三者身份不得混用。
- MaterialEvidence可绑定SourceVersion、RawItem、L2 ReadingUnit，并通过ReadUnitEvidenceLink有序绑定一个或多个L1 ReadUnit；缺少精确定位、输入指纹或来源链时不得交给D03。
- H分类是专业阅读路径，不是载体/主题/永久本体标签；允许H-UNRESOLVED/HOLD，不得强制归类。
- H05生成只产生候选材料观察，source_voice、literal_reading、research_proposition和uncertainty须保持可审查；UNASSESSED不等于G2 PASS，更不等于历史事实确认。
- G1按用途/范围独立控制读取；G2针对精确Evidence Revision、输入指纹、用途和范围签发；D03负责实体/身份/时空/世界主张。D02不得自动生成World Entity或D03 Claim。
- G1撤权、SourceVersion变化、ReadUnit定位变化、权利撤回、工具/方法重大变化只对真实受影响Evidence×用途×范围触发重审，不全域撤销无关观察。

## 5. 最终准入结论

**KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD**

继承B3 V1.42 §19.7完整设计依据及既有FE/BE/DATA/E2E状态，不新增A/B/C任务。继续保留FE证据工作台、完整观察类型/引用范围、178条MaterialEvidence结构关联、G2独立资格、Worker生产激活和真实运行证据限制。86项既有PASS保持原范围不重测；79关系按第四步确认继承、生产证据HOLD；85 NOT_VERIFIED、G229及专业Gate限制保持。

## 6. 自检

- [x] 按策略总表原始行序：KNO-002完成后进入KNO-003；下一项KNO-006。
- [x] 继承第五批C第1类分类与B3 V1.42 §19.7，不重复设计审查。
- [x] 读取当前main D02 Worker、H05生成、Evidence Bridge、Worker Runtime及C04/H05/Runtime测试资产。
- [x] 区分L1 ReadUnit、L2 ReadingUnit、MaterialEvidence、D03 Claim及G1/G2资格。
- [x] 178/11/167/1仅按前序生产快照继承，本批未实时查询。
- [x] Worker默认关闭、H05输出UNASSESSED；未将代码/测试资产推断为生产激活或历史事实PASS。
- [x] 未运行测试、未调用Provider、未启动Worker、未访问生产DB/Storage、未修改代码/Schema/权限/生产数据或部署。
