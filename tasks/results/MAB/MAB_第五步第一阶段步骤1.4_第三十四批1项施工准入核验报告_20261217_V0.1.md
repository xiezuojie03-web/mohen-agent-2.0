# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第三十四批1项施工准入核验报告

- **能力项：** EXP-002｜自然语言追问
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.96 §4.2第一阶段步骤1.4
- **核验基线HEAD：** `b46ddd1d77ac3e09049f394c1c2ca406dc87f233`
- **策略总表基线Blob：** `f670fb71be40d7d1c52849ff9f3cbbe098b6b477`
- **第四步I-1能力级B3审查矩阵Blob：** `8e6278d8943f07accb727012db64ecaca0d01662`
- **第二步工程审计矩阵Blob：** `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`
- **B3 V1.42 Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`
- **EXP专业规范：** `tasks/implementation/PDW/唯一设计初稿交付包/技术规范/EXP/EXP探索导演与探索对象状态技术规范_V1.1.md`（文件头当前内容版本V1.2），Blob `1defe6824136befda326052ea08c9e30cb74a288`
- **体验合同：** `specs/EXPERIENCE_CONTRACT.md` Blob `9d001366ffaf8a262abc7883cc5885e0e15bc495`；`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` Blob `0db641a25048096aa31cf8e557489b5d3d06a536`
- **API/持久化/安全合同：** API_TOOL_CONTRACT Blob `f21fdd2c134726bda7adfae4b25fd6a183438942`；PERSISTENCE_BINDING_CONTRACT Blob `ba9b1ef96a94f10086bb63821dce52d900ac598b`；SECURITY_ACCESS_CONTRACT Blob `98839d2246689c31f6afcf36870119ff75db1802`
- **直接代码证据：** ExploreWorkbench `d03155de1620c57046b149f6f838a516daabc015`；search Route `48658cd3c570b4b04570be3bbe84d602e04dec0b`；Session Query Route `37b88bfd99fb4034b1d21d6234920f1adc7081e6`；Session create Route `ab46bbd67dcfcf750a37abbbdba7eb7e8b89e89a`；exploration-model `d3c00e405cb34fd1f2bf9b3c89eac5713c9b2ffe`
- **ExploreSession迁移：** `202610281000_explore_sessions.sql` Blob `b7bfe557f9a9fb7b8e62d8cf9d85bd1adc1bad7a`；`202610291500_explore_session_manage.sql` Blob `e0c1ef5c658f9a8f40c82b7e872c004edbb3a98f`
- **核验边界：** 只读核验main源码、设计合同、迁移文件及既有测试定义；未运行测试/E2E，未查询生产数据库或Runtime，未发起生产请求，未修改代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/环境变量/部署。

## 1. 原始分类与前序结论继承

1. 策略总表将EXP-002列为第5类“工程实现缺陷，但设计依据完整”，责任主线B｜工程缺陷定点整改；FE/BE/DATA均为部分实现，E2E无法验证。
2. 第四步I-1矩阵EXP-002行确认自然语言追问、Session/Focus连续状态与版本/回执规则已有设计；历史定位为B3 V1.39 §11.4.3—§11.4.5、§11.4.7，当前B3 V1.42按新结构定位到§3.2 X-02、§1.1及附录C.1。
3. 步骤1.2第四批已完成EXP-002直接代码路径定位；本批继承该路径定位，不重复步骤1.2。
4. 前一批EXP-001已完成准入核验并保持Live Session/Trail/Branch与H-12/H-13依赖HOLD；本批只判断EXP-002自身是否有独立可释放范围，不自动把EXP-001的HOLD扩大为全局串行门槛。

## 2. 当前main实际能力核验

### 2.1 Live自然语言输入

- `ExploreWorkbench.tsx`在Live模式提供自然语言输入框；用户提交后调用`runLiveSearch()`，请求GET `/api/explore/search?q=...`。
- `/api/explore/search`调用`retrieveMaterials()`，返回材料检索结果及degraded状态。前端处理401/403/400/非成功响应/网络错误，并丢弃过期请求响应。
- 用户可以多次提交问题，但每次请求均是独立只读材料检索；没有把上一次回答、当前Focus、对象/证据引用、澄清历史或研究方向变更带入下一轮。连续提交不等于连续追问。

### 2.2 已有Session Query后端与Live接线差异

- `/api/explore/sessions/:id/query`存在，先通过`guardRoute(params, "public.explore_sessions", true)`检查会话访问，再读取question并调用`runResearch(question.trim())`，返回decision/degraded/research_leads。
- Live `ExploreWorkbench`当前实际调用的是`/api/explore/search`，未调用Session Query Route；Live页面也未在主流程创建或绑定ExploreSession。
- Session Query Route虽然有会话路由与访问守卫，但当前传给`runResearch()`的只有question；没有显式传递session_id、consumer=EXP及exploration purpose等合同要求的上下文。
- API_TOOL_CONTRACT §10.3明确要求EXP查询/写操作绑定会话主体、EXP consumer和探索purpose；仅有explore_sessions登录守卫不证明知识来源具有合法资格，也不得把API-059历史缺口写成已修复。

### 2.3 Session与连续状态

- `POST /api/explore/sessions`已有创建接口，使用当前登录Session作为Owner并保存intent/origin_snapshot；数据库基础表及标题/归档迁移存在。
- 但Live页面未创建/绑定Session，也未保存追问、澄清、研究结果、对象/证据引用和状态版本为连续会话记录。
- 两份已读取的ExploreSession迁移文件仅证明基础Session元数据及标题/归档迁移定义存在，不证明完整EXP八对象、追问历史、事件追加、幂等、Checkpoint和恢复已实现；本批未查询生产PG，不推断当前生产Schema全貌。
- `exploration-model.ts`是无IO/无持久化的内存模型；不能用Demo状态或内存状态替代Live Session与服务端提交回执。

### 2.4 设计合同与依赖限制

- B3 V1.42 §3.2 X-02及EXP专业规范当前内容V1.2 §2—§5、§9.1—§9.7要求Session、Focus、Candidate、Transition、Trail、Branch、ObservationState和EvidenceContext有明确生命周期；追问应保持入口/意图/焦点/来源证据及授权情境连续，焦点/证据变化需同步核验。
- EXPERIENCE_CONTRACT §9.1—§9.5及产品体验合同§4.1—§4.5要求用户主导，候选不得静默改变Focus；无COMMITTED回执不得显示成功；版本冲突、证据失效、权利撤销和提交未知时必须保持旧焦点或明确恢复态。
- API_TOOL_CONTRACT §10.3要求session_id、actor_ref、event_id、idempotency_key、expected_session_version及authorization_refs；PERSISTENCE_BINDING_CONTRACT §6.2要求可信Owner隔离、版本、追加式状态和恢复；SECURITY_ACCESS_CONTRACT §12.4要求按主体Owner、session、用途及当前授权隔离。
- H-12会话/路径持久化与恢复仍HOLD；H-13推理与证据闭环仍HOLD。EXP-001上一批已确认Live Session/Focus/Trail/Branch没有接通；本批不重复审查EXP-001，只继承其真实依赖限制。

## 3. 施工准入结论

**准入状态：`HOLD_LIVE_CONTEXTUAL_FOLLOWUP_PENDING_SESSION_AND_PURPOSE_BINDING`**

- **本批可继承范围：** 保留现有Live自然语言输入、独立只读检索、材料结果及错误/降级反馈；它们是既有功能，不作为连续追问闭环的验收结论。
- **本批不释放的新施工范围：** 不准入将Live UI接入Session Query/Research Agent的改造，不新增会话历史/澄清状态、上下文记忆、事件写入、研究回执或新Runtime。
- **核心阻断：** Live没有创建/绑定ExploreSession；Session Query Route没有显式向研究执行链传递session_id、EXP consumer和purpose；H-12连续会话状态/版本/恢复未闭合，H-13推理与证据边界仍HOLD。
- **安全边界：** 不绕过现有Session Owner守卫，不把登录态等同知识资格，不把研究线索等同已验证事实，不把Demo对话或静态测试当成Live连续追问。
- **专业权限：** 本批不授权新增/修改API、Schema、Migration、RLS/GRANT、Storage、Runtime、Provider、生产数据或部署；未来若需改造，须由API/Experience/Persistence/Security及Agent Runtime专业责任方确认合同并取得对应专项授权。
- **G229：** `G_HOLD_RETAINED`，不因本次准入核验解除。
- **E2E：** `NOT_VERIFIED`；未取得Live多轮追问、Session绑定、上下文连续性、来源资格和恢复的实际E2E运行证据。

## 4. 解锁条件与后续责任

1. 先明确可复用的EXP Session唯一真源及Owner/Session访问控制，不创建第二套会话状态。
2. Session Query执行链显式绑定session_id、可信Actor、consumer=EXP、purpose/scope及来源权利/资格引用；不以登录守卫替代知识资格判断。
3. 按H-12定义追问历史、Focus/Claim/Source revision/EvidenceContext、版本/幂等、失败恢复和回执边界；无COMMITTED回执不得显示已提交。
4. 明确H-13研究结果的来源/证据/认识边界；未核实研究线索不得自动成为已确认事实或正式Focus。
5. 取得API/Experience/Persistence/Security/Agent Runtime及必要数据库/迁移/权限专项授权后，完成Live多轮追问正反E2E：Session绑定、上下文继承、澄清、权限/资格拒绝、来源修订失效、版本冲突、超时/重试、恢复与审计回读。

## 5. 本批执行与状态

- 本批仅进行只读源码、合同、迁移及测试定义核验；未运行测试/E2E、未查询生产PG/Runtime、未执行生产请求。
- 未修改应用代码、API、Schema、Migration、RLS/GRANT、Storage、生产数据、环境变量或部署。
- 本批完成后仅更新策略总表EXP-002四个步骤1.4登记字段；独立报告、策略登记及状态镜像分别写入并回读。
- 步骤1.4累计计数按已完成准入核验项计数，包含HOLD；本批完成后为36/308。下一项按策略总表原始行序为EXP-003｜情境识别。
