# Studio研究创作与作品交付技术规范

版本：V1.2（文件名保留原交付路径V1.1）
2026-12-10修订：按PDW-06 R4及B3 §11.5.11澄清单一中心舞台、全局墨痕唯一对话边界与响应式布局；本版本只修正过渡性布局措辞，不改变13类资产、M5对象/API、U0—U4或生产技术合同。
2026-12-17引用定位同步：原B3 §11.5.11现由稳定条款ID `B3-CL-STUDIO-001`承接，当前定位为B3 V1.41第3.3节；本次只更新引用定位，不改变本技术规范的合同语义。  
文件身份：PDW-02已签收设计成果的工程继承整理件。  
适用范围：Studio工作空间、项目驱动研究创作、证据与资产管理、作品修订及交付。

## 1. 产品责任与主旅程

Studio是实际研究与创作工作空间，不是纯Agent聊天页或代码中转站。用户旅程为：委托→研究→认识→创作→交付。Studio采用工作舞台与全局墨痕双组件：舞台承载项目、证据、资产和作品；墨痕承担情境感知与协作。页面情境能力从属于全局墨痕，不得建立独立Agent。

## 2. 工作空间组织

Studio按U0—U4五个工作阶段组织项目焦点和用户决策；阶段名称、用户目标、人工关口与允许回退见本规范第9.1节。13类资产类型及真源分组见第9.2节，不得自行扩展专业资产类型。

采用项目驱动的单一中心视觉舞台＋五阶段旅程＋按需项目资料抽屉＋唯一全局墨痕。当前阶段的研究/证据/主张/作品内容均组织在同一中心舞台内，辅助资料按需通过抽屉或局部面板展开；不得把“中间研究/工作区与右侧作品视图”理解为两个并列主舞台，也不得恢复旧三栏布局。全局墨痕承担全部自然语言对话、聊天输入与聊天历史；舞台只承载业务对象、结构化编辑控件、研究结果和决策状态。阶段变化应保留项目上下文、来源证据和作品修订关系。五阶段是生产组织和控制关口，不意味着所有任务都只能线性执行。

## 3. 关键对象与权威关系

- 项目/委托与任务：表达目标、范围、责任和用户确认点。
- 研究证据：来源、引用、证据等级、主张及其修订关系可追溯。
- 知识资产：按其正式资产类型、生命周期和权限合同管理；不得用展示标签代替资产真源。
- 作品与WorkRevision：作品编辑产生明确修订；预览、审核、发布必须绑定精确修订。
- 交付结果：应关联对应作品修订、引用/证据及必要的许可/质量状态。

对象字段、唯一真源、持久化与接口以现行专业合同为准；本规范不新增数据库Schema或API字段。

## 4. 用户控制与Agent边界

Agent可以提出研究路径、证据补充、内容组织和创作建议；涉及关键范围变化、证据采用、作品修订、提交审核、发布或外部副作用时，必须停在明确的人类确认/授权点。任务草案不等于执行授权，失败/部分完成/未知状态必须如实表达。

## 5. 证据与作品修订

研究结论应可回溯到来源和证据；事实、解释、推测及未知保持区分。作品编辑应形成可追溯修订，不覆盖历史版本；采用PDW-02签收的WorkRevision修订控制语义，包括CAS并发保护、diff差异追踪及fork分支/派生处理。审核和发布应以精确WorkRevision/SubmissionSnapshot/AssetRevision等专业合同对象为依据，具体对象身份与转换条件以M5现行合同为准。

## 6. 跨工作面交接

Studio向Admin提交时携带精确作品修订及必要的证据/资产引用；审核通过不等于发布。发布后由WATCH消费正式发布指针所指向的作品修订。跨面交接只传递对象引用和必要情境，目标端重新核验身份、权限、项目范围、权利与资格。

## 7. 工程限制

PDW-02签收确认Studio设计交接完成，不代表Studio生产UI/API/数据库/RLS/Agent Runtime或端到端生产闭环已实现。不得因原型操作或映射表存在而宣称真实运行PASS。

## 8. 权威来源

- PDW-02正式入口：`tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md`，Blob `d56683fae964e80aadcb9b4e6d8e6c16b2fa71a7`，重点§15—§18、§21—§31。
- PDW-02最终专项原型V0.2：`tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-02_Studio_V0.2.html`，Blob `3034b6964a0c03da6c737ab2dbff96793e5a963a`（仅专项历史溯源，不是全平台整合基准）。
- 适用专业合同：`specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md`、`specs/DATA_CONTRACT.md`、`specs/API_TOOL_CONTRACT.md`、`specs/SECURITY_ACCESS_CONTRACT.md`及D/L/G相关正式规范。

## 9. 独立工程衔接补充（V1.1）

### 9.1 五阶段用户旅程与U0—U4决策关口

Studio采用用户可理解的五阶段生产旅程；D00—D05、L0—L5、G0—G5、Runner、Registry是内部生产/资格机制，不作为用户操作语言。

| 阶段 | 用户目标与可见产物 | 人工关口 | 允许回退 |
|---|---|---|---|
| 委托 | 问题、范围、目标、成果形式、项目上下文、验收预期 | U0委托确认 | 修改委托，不进入研究 |
| 研究 | 来源/版本/原件、证据关系、缺口/争议、权利边界 | U1研究充分性判断 | 继续、补充、暂停/停止 |
| 认识 | 主张、事实/推断边界、比较框架、备选解释、Director Plan | U2认识与方向确认 | 回研究补证或比较方向 |
| 创作 | 作品结构、段落、引用、媒资、精确WorkRevision | U3作品版本确认 | 回认识或研究 |
| 交付 | 精确修订、资格/权利结果、交付清单 | U4交付授权 | 回创作/研究补齐；HOLD不得改PASS |

五阶段不是单向瀑布流；允许研究↔认识、认识↔创作、创作↔研究、交付→创作/研究受控回退。每次回退说明受影响的主张、证据、方案或修订，不覆盖历史成果。

U0确认问题/范围/预期成果/验收标准/Owner/材料边界；U1判断证据覆盖、矛盾、缺口、权利是否足够，Owner点击不能签发资格；U2确认可回查主张链和导演方向，未确认解释不得表述为事实；U3针对精确WorkRevision保存新版本/比较/恢复为新修订；U4显示精确修订、用途和逐项资格/权利，任何必要项HOLD/UNKNOWN时禁用提交授权。U4确认只触发后续受控提交，不代表Admin审核或发布。

### 9.2 13类知识资产与唯一真源

13类资产：
1. research_brief；
2. source_anchor；
3. reading_note；
4. evidence_note；
5. spacetime_candidate；
6. relation_hypothesis；
7. humanistic_insight；
8. research_collection；
9. director_plan；
10. media_selection；
11. work_revision；
12. citation_snapshot；
13. consented_feedback。

不得把13类都写入同一通用保存接口：
- 通用资产注册/不可变修订：research_brief、source_anchor、reading_note、evidence_note、spacetime_candidate、relation_hypothesis、humanistic_insight、research_collection、citation_snapshot、consented_feedback；
- director_plan正文由正式director service写入public.director_plans；studio.director_plans是封套/资格关联；
- work_revision正文唯一权威为publication.work_revisions；studio.work_revisions只能作封套/精确修订关联；
- media_selection候选来源于public.assets媒资目录；正式选择服务未确认前保持HOLD，不得伪装为已选择。

### 9.3 证据追溯、作品修订与异常

每项主张至少可回查claim_revision、认识类别（事实/历史解释/推断/未知）、material_evidence、source_read_unit、source及source_version、private_original、locator、rights_by_action、支持/限制/反驳关系、资格状态及被引用作品段落。正式link_role词表、读写服务和跨主张查询如未实施，不得将原型关系词汇当成数据库约束。

作品正文以publication.work_revisions为唯一权威。编辑后创建新的不可变修订；保存携带expected_revision_no，CAS冲突必须显式提示；版本差异比较两个精确修订正文；恢复指定历史修订必须fork为新修订，不覆盖历史。若缺完整正文读取接口，不能只比较标题/标签或伪造diff。该修订行为语义见本规范第9.3节；底层API/Schema按适用专业合同核验。

用户状态映射：
- QUEUED→created；
- RUNNING→running；
- WAITING_USER→hold + 具体原因；
- PARTIAL→hold/running + checkpoint/事件；
- HOLD→hold；
- COMPLETED→done；
- FAILED→hold或真实失败事件原因；
- PAUSED、STOPPED/CANCELLED若后端没有独立持久化状态，原型只可模拟，不得宣称生产状态已实现。

每个异常都要回答发生了什么、影响什么、用户能做什么、恢复后会发生什么。没有真实持久化回执时显示NOT_PERSISTED。

### 9.4 关键组件与职责

StudioProjectContext（当前project/owner/status/scope；切换项目重置派生状态）；StudioJourneyTabs（五阶段导航）；StageCanvas（当前阶段核心任务）；ProjectMaterialDrawer（sources/evidence/assets/plans）；ResearchTimeline（task/event/status）；ClaimEvidenceTrace（claim/source/revision/locator/rights/asset_links）；AssetTypeShelf（13类资产及四种真源分组）；DirectorPlanPanel（H1/H2/H3）；WorkRevisionEditor（精确版本、编辑、diff、fork restore）；ResearchRecoveryPanel（持久状态/NOT_PERSISTED）；DeliveryPreflight（精确WorkRevision、来源权利、资格和媒资）；GlobalMohenHost（唯一全局墨痕，不创建Studio Agent）。

### 9.5 与Admin、WATCH及全局墨痕交接

Studio只负责形成研究/作品与精确WorkRevision、准备交付；Admin负责独立治理审核、Owner责任确认及授权发布；WATCH只消费当前合法发布指针指向的精确修订。Studio不得自行签发ReviewerDecision、专业Gate、PublishedPointer或WATCH资格。全局墨痕只接收最小项目/阶段情境，不创建局部Agent；目标工作面重新核权。

### 9.6 验收与未实现边界

必须验收：项目切换无串数据；U0—U4用户决策可见；五阶段允许受控回退；主张可追到精确证据/来源版本；13类资产不混淆真源；作品修订CAS/diff/fork restore真实；HOLD/UNKNOWN不能由前端解除；Admin审核与WATCH消费使用精确版本；全局墨痕唯一。真实浏览器/多视口/辅助技术、完整正文diff接口、PAUSED/STOPPED状态持久化、媒资选择服务、真实Agent/权限/API/DB/RLS均未验证或未实现时保持NOT_RUN/NOT_VERIFIED/HOLD。

本规范前文所列PDW-02正式入口及关闭章节只作来源追溯；本节已把五阶段、U0—U4、13类资产、WorkRevision、组件、异常和交接要求纳入交付包，无需回读PDW历史文件。
