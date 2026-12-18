# MAB第五步第一阶段步骤1.4｜第五十七批EXP-013施工准入核验报告

- **能力：** EXP-013｜发现与解释呈现
- **批次：** 第五十七批，单项独立核验
- **日期：** 2026-12-18（UTC+8）；启动PLAN V4.20 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- **核验基线main HEAD：** 502fb653d78b37c70588f41bed0d7a3483973a68
- **B3 V1.42 Blob：** 7a82f6410396a44193484311eafc095c3b4c95ee
- **MHKA-04 Blob：** 1adfc849a2643deea5bf4bbf6c76464808df9a83
- **KALC Blob：** ea96bd0c5519e2f2dd0470f67daf841489ea44d7
- **步骤1.2第三批路径报告Blob：** ff24e6ff2f993affea956ad8bd74e6d163d5dde1
- **ProductionDiscovery Blob：** 95bffe13f5c1e56a154012f013e9da7616f9449c
- **ExploreWorkbench Blob：** d03155de1620c57046b149f6f838a516daabc015
- **retrieve.ts Blob：** 79ba042c6966a2e49d0f2f250c7b4d3fb9e8c8b9
- **Live session query Route Blob：** 37b88bfd99fb4034b1d21d6234920f1adc7081e6
- **read-model-bridge Blob：** 020b40af3123211432e81959641cc57f832bfc07

## 1. 前序与策略行序

第五十六批EXP-011已完成并回读，步骤1.4累计63/308。策略总表原始行序中EXP-013紧随EXP-011，EXP-012此前已完成；EXP-013之后的下一行是EXP-026｜EXP与WATCH交接，不按数字连续性推断。EXP-013四个步骤1.4字段此前为空，本批单项核验。

## 2. B3与专业设计依据

- **B3 V1.42 §11.4.4：** 人文发现/解释相关知识对象及来源/修订/证据/认识状态/权利/资格必须分离；事实、假说、解释、编辑观点不能混为一类。
- **B3 V1.42 §11.4.9：** 动态舞台按当前焦点与证据呈现发现、解释、未知和未决问题；来源、认识状态和证据空档必须可见。
- **B3 V1.42 §11.4.12：** 通用EXP Live尚未形成不同解释、反证、未决问题和当下联系的完整发现工作台。
- **B3 V1.42 §11.4.13：** 复用现有D04/L4、D05/L5、G4/G5、read_model和Explore现有接口；不创建第二知识真源或绕过独立Gate。
- **MHKA-04 §1：** D04人文发现以A01—A12在合格世界基础上形成有界解释、比较、过程、当下联系和未决问题，唯一成果归属L4，独立资格为G4。
- **MHKA-04 §5：** 假设、原文引述、事实性主张、推断、类比及重建内容须保持不同认识身份；保存输入来源、证据边界、冲突/反证和权利限制。Agent不得替代Gate签发。
- **KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT §1/§10/§13：** L4 humanistic_insight可承载比较、当下连接和反观点；研究资产、正式知识、作品表达与独立资格互不替代；缺来源/权利时保持unknown/restricted，不得补造。
- **B3 Mapping：** 现行B3 §3.2及§11.4.4/§11.4.9/§11.4.12提供能力设计与对象/证据约束；策略行现有B3 V1.42定位只列§3.2，本报告补充适用的现行详细条款。

## 3. FE/BE/DATA/E2E与当前main代码证据

### FE｜部分实现

- `apps/web/app/experience/jinze-water-net/surfaces/ProductionDiscovery.tsx`，Blob `95bffe13f5c1e56a154012f013e9da7616f9449c`：展示G5故事种子，明确标注“墨痕的解释/尚未证实”；展示未决问题与缺失证据。属于Jinze专用体验Surface，不是通用EXP Live。
- `apps/web/app/explore/ExploreWorkbench.tsx`，Blob `d03155de1620c57046b149f6f838a516daabc015`，Live段L667-L710：只显示G5只读关键词检索材料列表与空间证据面板，没有不同解释并列、反证、未决问题和当下联系的完整发现工作台。
- **FE结论：** 专用DiscoverySurface存在；通用Live EXP未消费形成完整发现/解释工作台。FE部分实现。

### BE｜部分实现

- `apps/web/lib/mohen-agent/retrieve.ts`，Blob `79ba042c6966a2e49d0f2f250c7b4d3fb9e8c8b9`：可读取G5合格的`world_projections.present_connections`、`story_seeds`及其他发现素材；结果带kind、source_ref、vstatus、time_hint等边界。
- `apps/web/lib/read-model-bridge.ts`，Blob `020b40af3123211432e81959641cc57f832bfc07`：同一run_id内读取G5合格story_seeds、evidence_pointers、时间投影和openQuestions；当前生产投影具备部分发现/未决问题素材。
- `POST /api/explore/sessions/[id]/query`，Blob `37b88bfd99fb4034b1d21d6234920f1adc7081e6`：现有会话追问Route调用`runResearch`；通用Live ExploreWorkbench没有调用该Route。该接口依赖Session/Research执行上下文，不能视作已接入的Live发现工作台。
- **BE结论：** 现有G5只读检索/投影读取能力存在；通用Live发现聚合未接入。Research Agent查询Route存在但未由Live使用，本批不授权其Runtime/Provider调用。

### DATA｜部分实现

- `read_model.story_seeds`、`world_projections.present_connections`、`openQuestions`和`evidence_pointers`存在G5当前资格过滤与读取路径。
- D04/L4人文发现的G4资格与D05/L5 G5消费资格不可混同；story_seed标签“解释/尚未证实”不能提升为历史事实。present_connections是“今日联系”，不能改写成历史关系。
- Live没有统一发现/解释/反证/未决问题修订与来源链，也未保存发现焦点和研究过程；H-12限制Session/Focus/Trail/Branch持久化。
- **DATA结论：** G5素材和来源基础部分存在；通用Live消费聚合与完整发现状态闭环未实现。DATA部分实现。

### E2E｜NOT_VERIFIED

`tests/e2e/stc02-c01-home-exp-journey.spec.ts` Blob `0acf9a7ec3576afa0f27031fbf8c3e0bfdf0617a`明确为Demo模式，不访问Live API/DB/Provider。没有Live不同解释、反证、未决问题、当下联系及来源回链的E2E运行回执。本批未运行测试。

## 4. 独立施工准入结论

**PARTIAL_ADMIT_B_FE_DATA_G5_READONLY_DISCOVERY_EXPLANATION_INTEGRATION; HOLD_BE_RESEARCH_AGENT_QUERY_AND_SESSION_DEPENDENT_FLOW; KEEP_H12_G229_HOLD; KEEP_85_NOT_VERIFIED; KEEP_TIME_BOUNDARY; KEEP_EXP_E2E_NOT_VERIFIED**

### 4.1 准入范围

- **FE：** 在通用ExploreWorkbench/ExplorePresentation中接入G5合格的故事种子、证据摘录、当下联系和未决问题；分别标明事实材料、解释/尚待证实、缺证问题与今日联系。不同解释/反证仅在现有合格数据真实提供时呈现；无数据则显示缺口。
- **BE：** 复用现有`retrieve.ts`、`read-model-bridge`和只读G5检索结果；不新增API，不调用Research Agent/Provider，不启动Session查询/写入。现有`/api/explore/sessions/:id/query`保持未接入状态，待H-12及Agent/Provider资格另行授权。
- **DATA：** 只读消费G5当前合格的story_seeds、present_connections、openQuestions、evidence_pointers及来源修订；不新增L4资产、Schema、Migration、持久化或第二真源。
- **验收要求：** 每项发现可回查source/revision/evidence/qualification；解释与事实、候选与正式知识分层；present_connections明确标注今日联系；openQuestions明确缺失证据；反证/替代解释仅按真实数据呈现；G4未通过的L4候选不得冒充正式知识；G5失效/缺证时立即留白或降级。

### 4.2 禁止范围与未解除限制

- **H-12：** Live Session/Focus/Trail/Branch/Observation/发现状态持久化继续HOLD；本批不准入新Schema、API事件写入或迁移。
- **Research Agent：** 现有query Route不等于Live已接入；不授权Research Agent、外部Provider或Runtime调用，不授权新Agent/新API。
- **G229：** G_HOLD_RETAINED；85历史触发保持NOT_VERIFIED；跨域关系/来源范围未闭合，不得推定无依赖。
- **时间边界：** 保留来源时间、时空范围和证据精度；今日联系不得转成历史关系，模型解释不得改写原始事实。
- **E2E：** Live E2E NOT_VERIFIED；Demo、专用Jinze Surface和Fixture不能替代通用EXP生产证据。
- 不授权新增API、Schema、Migration、RLS/GRANT、Storage、生产DB/Runtime/Provider/费用/部署操作；不运行测试、不修改代码、不解除HOLD/NOT_VERIFIED/NOT_RUN/DEFER。

### 4.3 Owner与专业责任

现有B3/MHKA-04设计足以界定只读发现展示，不涉及新增产品政策决策。若后续需调用Research Agent/Provider、改变D04方法、创建新L4资产/持久化或调整G4/G5资格，须提交相应专业Owner/Reviewer另行授权；本批不替代其职责。

## 5. 执行边界与回读

本批只读核验与文档登记。未运行测试、未访问生产DB/Runtime/Provider/费用；未修改代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/部署。
写入本报告、EXP-013策略表四字段、progress、CURRENT、PLAN、AUTHORITY_INDEX；按V0.5原子提交并逐项回读。提交SHA不回填本批自身文件。
