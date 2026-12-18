# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第三十三批1项施工准入核验报告

- **能力项：** EXP-001｜多入口自主探索
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.95 §4.2第一阶段步骤1.4
- **核验基线HEAD：** `f351e853640b35a0fa2789a37113aeff08cb18ef`
- **策略总表基线Blob：** `4aa75d0c6ad224875d4419c00b42ddea68a07309`
- **第四步I-1能力级B3审查矩阵Blob：** `8e6278d8943f07accb727012db64ecaca0d01662`
- **第二步工程审计矩阵Blob：** `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`
- **B3 V1.42 Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`
- **EXP专业规范：** `tasks/implementation/PDW/唯一设计初稿交付包/技术规范/EXP/EXP探索导演与探索对象状态技术规范_V1.1.md`（文件头当前内容版本V1.2），Blob `1defe6824136befda326052ea08c9e30cb74a288`
- **体验合同：** `specs/EXPERIENCE_CONTRACT.md` Blob `9d001366ffaf8a262abc7883cc5885e0e15bc495`；`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` Blob `0db641a25048096aa31cf8e557489b5d3d06a536`
- **API/持久化/安全合同：** API_TOOL_CONTRACT Blob `f21fdd2c134726bda7adfae4b25fd6a183438942`；PERSISTENCE_BINDING_CONTRACT Blob `ba9b1ef96a94f10086bb63821dce52d900ac598b`；SECURITY_ACCESS_CONTRACT Blob `98839d2246689c31f6afcf36870119ff75db1802`
- **直接代码证据：** ExplorePage `72d3d87e035b855e830bf8d76d62bc1eb4611af4`；ExploreWorkbench `d03155de1620c57046b149f6f838a516daabc015`；search Route `48658cd3c570b4b04570be3bbe84d602e04dec0b`；spatial Route `19124b16f255e4f94f9e213fd6173afc74f8c378`；entity Route `bcea83ab7982ecc2f18c02aca6996db25424143a`；event Route `bb0b00cd4b490bdfed13fa5caa117ebab953908d`；relation Route `21db75c8aa492735b655703634525693939e8cca`；sessions Route `ab46bbd67dcfcf750a37abbbdba7eb7e8b89e89a`；session-query Route `37b88bfd99fb4034b1d21d6234920f1adc7081e6`；exploration-model `d3c00e405cb34fd1f2bf9b3c89eac5713c9b2ffe`；ExploreSession migrations `202610281000_explore_sessions.sql` Blob `b7bfe557f9a9fb7b8e62d8cf9d85bd1adc1bad7a`、`202610291500_explore_session_manage.sql` Blob `e0c1ef5c658f9a8f40c82b7e872c004edbb3a98f`
- **E2E测试定义：** `tests/e2e/stc02-c01-home-exp-journey.spec.ts` Blob `0acf9a7ec3576afa0f27031fbf8c3e0bfdf0617a`；`tests/e2e/stc02-explore-spatial-evidence.spec.ts` Blob `215e5f219afad8aac0c1694b93fdb26c53b656a6`
- **核验边界：** 只读核验main源码、现行设计合同、既有测试定义及迁移文件；未运行测试/E2E，未查询生产数据库或Runtime，未发起生产请求，未修改代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/环境变量/部署。

## 1. 原始分类与前序结论继承

1. 策略总表将EXP-001列为第5类“工程实现缺陷，但设计依据完整”，责任主线B｜工程缺陷定点整改；FE/BE/DATA均为部分实现，E2E无法验证。
2. 第二步工程审计矩阵V5.04第77行记录：Live EXP已有自然语言/对象名/地名检索输入、空间证据面板和HOME/WATCH来源提示；但实体/事件/关系详情API返回423，HOME交入对象标记为DEMO，Live缺少从已核验多类型对象直接启动的完整入口。Demo有对象驱动Surface和多入口旅程。
3. 第四步I-1矩阵EXP-001行记录B3 V1.39历史定位§11.4.1、§11.4.3—§11.4.4；当前B3 V1.42按新结构定位到§3.2（X-01/X-02）、§1.1及附录C.1。B3稳定条款目录没有独立的EXP专属B3-CL ID；本报告使用Mapping X-01/X-02及当前章节定位，不创造新的稳定条款ID。
4. 步骤1.2第四批已为EXP-001完成直接代码路径定位；本批继承该路径定位，不重复步骤1.2。

## 2. 当前main实际能力核验

### 2.1 Live入口与对象身份

- `apps/web/app/explore/page.tsx`接收from/return/topic/card/object/objectType/revision/phase/question/evidence/source等入口参数，并进行基础字符串解析。
- 但HOME交入对象的`objectRef.dataMode`被固定为`DEMO`；WATCH交入对象同样标记为`DEMO`。URL参数仅是输入，不是对象资格、权利或权限凭证。
- `ExploreWorkbench`的Live分支只接入GET `/api/explore/search`与GET `/api/explore/spatial`。检索结果是合格材料检索；空间接口需登录并返回G5关系/时间/空间摘要及空间证据。
- `/api/explore/entities/:id`、`/api/explore/events/:id`、`/api/explore/relations/:id`在qualified projection生产方就绪前均失败关闭返回423。不得为了增加入口而绕过该门槛或把原始底层对象直接暴露给EXP。

### 2.2 Candidate、Focus、Trail、Branch与Session

- Live模式的`ExploreWorkbench`只设置`dataMode=LIVE`并执行只读检索/空间读取；未在Live主流程创建、绑定或更新ExploreSession，也未把焦点、候选、Transition、Trail/Branch写入服务端。
- `apps/web/lib/exploration-model.ts`是明确声明无IO、无持久化的内存状态模型；其Transition`committed`恒为false，不能作为服务端提交或持久化回执。
- Demo仓库提供候选、确认、回退、分支及返回体验；现有HOME→EXP E2E测试明确在Demo模式运行，并断言不访问API/Supabase/Provider。这些测试定义不能证明Live能力。
- ExploreSession创建/读取/查询API存在，但API存在不等于Live UI已接通。当前`/api/explore/sessions/:id/query`调用`runResearch`；Live页面实际调用的是`/api/explore/search`，未使用该Session Query链。
- 已读取两份ExploreSession迁移文件：基础迁移定义session_id/intent/origin_snapshot/created_at，管理迁移补title/archived。它们不构成八类EXP对象、事件追加、Trail/Branch、Checkpoint及完整恢复Schema已实现的证据；本批未查询当前生产PG，故不据此推断生产实际Schema全貌。

### 2.3 设计合同与工程限制

- B3 V1.42 §3.2 X-01要求探索舞台、逐边来源/证据/对象修订/权利资格校验；PDW03-H13逐边证据验证未完成前，关系详情不得作为已验证关系呈现。
- B3 V1.42 §3.2 X-02要求Candidate、Focus、Transition、Trail、Branch、ObservationState、EvidenceContext分离；Transition追加写、幂等、expected_version及服务端回执；H-12未关闭前不得开放完整持久化。D-03高级自动分支/复杂多Agent导演继续DEFER。
- EXP专业规范当前内容V1.2 §9.1—§9.6、EXPERIENCE_CONTRACT §9.1—§9.5及产品体验合同§4.1—§4.5均要求用户主导、候选不自动改变焦点、证据/资格同步、无COMMITTED回执不显示成功、撤权/版本失效后重新核验。
- API_TOOL_CONTRACT §10.3要求EXP写操作绑定session、actor、event_id、idempotency_key、expected_session_version及authorization_refs；PERSISTENCE_BINDING_CONTRACT §6.2要求可信Owner隔离与追加式状态；SECURITY_ACCESS_CONTRACT §12.4要求按主体Owner、session、purpose和当前授权隔离。
- 前序HOM-003仅有限准入G5 Live逐卡投影，真实卡片和关系证明仍HOLD；HOM-011仅准入EXP目标端C-01 origin/context/return-anchor适配，不提供HOME源端合格typed object，也不解除qualified detail projection及Live Session/Trail/Branch限制。

## 3. 施工准入结论

**准入状态：`HOLD_DEPENDENCY_AND_RUNTIME_AUTHORIZATION_REQUIRED`**

- **本批可继承范围：** 保留现有Live只读材料检索与空间证据入口；它们是既有能力，不作为本批新施工或完整多入口自主探索的验收结论。
- **本批不释放的新施工范围：** 不准入多类型qualified typed-object直接入口、实体/事件/关系详情读取、Live Candidate/Focus/Transition、Session/Trail/Branch持久化、Checkpoint/恢复及自主探索Runtime。
- **核心阻断：** HOM-003真实G5逐卡typed projection及关系证明尚未完成；PDW03-H13逐边证据闭环未验证；H-12完整会话/路径持久化与恢复仍HOLD；HOM-011的有限C-01目标适配不能替代源端对象资格与来源证据。
- **失败关闭：** 423保持；缺少typed refs、source/evidence、revision、rights/qualification任一必要依据时，不得作为合格对象入口或已验证关系呈现。
- **专业权限：** 本批不授权新增API/Schema/Migration/RLS/GRANT/Storage/Runtime/Provider/生产数据/部署操作；如未来确需新增物理对象、事件或服务，须先完成对应专业Owner设计和独立专项授权。
- **G229：** `G_HOLD_RETAINED`，不因本次准入核验解除。
- **E2E：** `NOT_VERIFIED`；23项EXP验收规格继续按实际执行证据管理，不因测试定义存在而标记PASS。

## 4. 解锁条件与后续责任

1. HOM-003形成可由EXP消费的真实G5逐卡typed projection，至少具备对象类型/ID/Revision、sourceRefs、evidenceRefs、qualificationStatus、rightsStatus及更新时间，并通过逐卡资格/来源核验。
2. X-01/PDW03-H13逐边证据链具备稳定source_id/evidence_id、两端typed refs及revision、关系类型/方向、provenance ownership、认识/冲突状态和权利/资格快照，并通过正反验证。
3. X-02/H-12由EXP、Experience、API、Persistence、Security及Agent Runtime专业责任方明确可复用的服务端对象/事件/幂等/版本/Checkpoint/恢复实现路径；不得以当前内存模型或基础Session CRUD代替。
4. 真实上游依赖与专业责任明确后，再按具体工程变更范围取得API/Persistence/Security/Runtime及必要数据库/迁移/权限专项授权；不得由第五步总体授权推导。
5. 获授权环境完成Live正反E2E：多类型对象入口、权限/权利/资格拒绝、Candidate确认/拒绝、Focus与证据同步、Trail/Branch、幂等/版本冲突、撤权/Revision失效、恢复及无回执失败关闭。

## 5. 本批执行与状态

- 本批仅进行只读源码/合同/测试定义核验；未运行测试/E2E、未查询生产PG/Runtime、未执行生产请求。
- 未修改应用代码、API、Schema、Migration、RLS/GRANT、Storage、生产数据、环境变量或部署。
- 本批完成后仅更新策略总表EXP-001四个步骤1.4登记字段；独立报告、策略登记及状态镜像分别写入并回读。
- 步骤1.4累计计数按已完成准入核验项计数，包含HOLD；本批完成后为35/308。下一项按策略总表原始行序为EXP-002｜自然语言追问。
