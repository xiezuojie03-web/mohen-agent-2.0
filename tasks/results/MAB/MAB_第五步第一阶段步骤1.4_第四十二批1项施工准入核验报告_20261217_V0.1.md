# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第四十二批1项施工准入核验报告

- **能力项：** EXP-020｜探索轨迹
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V4.04 §4.2第一阶段步骤1.4
- **核验基线HEAD：** `c43fb81deade197890e0276f719a208c753c51bd`
- **策略总表基线Blob：** `b8389d8d51f0f9b4781d1030781b9e486754ff90`
- **第四步I-1能力级B3审查矩阵Blob：** `8e6278d8943f07accb727012db64ecaca0d01662`
- **第二步工程审计矩阵Blob：** `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`
- **B3 V1.42 Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`
- **EXP专业规范：** `tasks/implementation/PDW/唯一设计初稿交付包/技术规范/EXP/EXP探索导演与探索对象状态技术规范_V1.1.md`（当前内容V1.2），Blob `1defe6824136befda326052ea08c9e30cb74a288`
- **体验/API/持久化合同：** EXPERIENCE_CONTRACT Blob `9d001366ffaf8a262abc7883cc5885e0e15bc495`；API_TOOL_CONTRACT Blob `f21fdd2c134726bda7adfae4b25fd6a183438942`；PERSISTENCE_BINDING_CONTRACT Blob `ba9b1ef96a94f10086bb63821dce52d900ac598b`；SECURITY_ACCESS_CONTRACT Blob `98839d2246689c31f6afcf36870119ff75db1802`
- **直接代码证据：** ExploreWorkbench Blob `d03155de1620c57046b149f6f838a516daabc015`；exploration-model Blob `d3c00e405cb34fd1f2bf9b3c89eac5713c9b2ffe`；ExploreSession API Route Blob `ab46bbd67dcfcf750a37abbbdba7eb7e8b89e89a`；Session Query Route Blob `37b88bfd99fb4034b1d21d6234920f1adc7081e6`
- **ExploreSession迁移：** `202610281000_explore_sessions.sql` Blob `b7bfe557f9a9fb7b8e62d8cf9d85bd1adc1bad7a`；`202610291500_explore_session_manage.sql` Blob `e0c1ef5c658f9a8f40c82b7e872c004edbb3a98f`
- **核验边界：** 只读核验当前main源码、B3、EXP及API/持久化/安全合同、迁移定义；未运行测试/E2E，未查询生产数据库/Runtime，未发起生产请求，未修改代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/部署。

## 1. 原始分类与前序结论继承

1. 策略总表将EXP-020列为第5类“工程实现缺陷，但设计依据完整”，责任主线B｜工程缺陷定点整改；FE/BE/DATA均部分实现，E2E无法验证。
2. 第四步I-1矩阵EXP-020行确认Trail、Transition、Branch、EvidenceContext及追加式记录规则有设计；当前B3 V1.42定位§3.2 X-02、§1.1及附录C.1。
3. 步骤1.2第四批已完成EXP-020代码路径定位；本批继承，不重复步骤1.2。
4. EXP-001/002前序批次已确认Live没有完整Session/Focus/研究上下文接线；本批独立核验轨迹/分支写入与恢复，不把Demo能力当作Live能力。

## 2. 当前main实际能力核验

### 2.1 Demo轨迹与Live差异

- Demo EXP可显示根对象、当前分支、路径节点、经过对象及用户采纳/聚焦事件；路径仅由用户确认的焦点变化形成，数据保存在当前标签页。
- Live EXP明确显示“没有可回放的探索路径”；检索/空间请求不写入会话、路径或焦点。
- `exploration-model.ts`是纯内存状态模型，不执行IO或持久化；其Transition不能作为服务端追加事件或COMMITTED回执。
- 因此Demo路径/分支控件不构成真实业务轨迹真源，不能直接接入Live并声称已经实现。

### 2.2 已有Session CRUD不等于轨迹事件链

- `POST/GET/PATCH /api/explore/sessions`及Session Query、return、surfaces等API存在；Session Query只返回研究结果，不追加探索轨迹。
- 未发现Live路径节点/分支事件写入API或Live UI调用链；Live主流程未创建/绑定ExploreSession。
- 当前`public.explore_sessions`迁移仅覆盖intent/origin_snapshot/title/archived及Owner等会话元数据；未发现path_nodes、branch_id、transition events、focus history或discovery node的持久化表/字段。
- 本批未查询生产PG，以上结论限于当前main迁移和代码证据，不对生产物理Schema作超范围推断。

### 2.3 B3 X-02及专业合同限制

- B3 V1.42 §3.2 X-02要求Candidate、Focus/Claim/Source、Trail/Branch/Transition与Checkpoint分离；Transition追加写，具备event_id、idempotency_key、expected_session_version及服务端回执；Candidate必须由用户确认后才能进入正式路径。
- X-02明确H-12未关闭前不开放完整持久化；D-03高级自动分支/复杂多Agent导演继续DEFER。
- 每条关系边仍须继承X-01来源/证据/Revision/权利资格校验；PDW03-H13证据边闭环未完成前，不能将未经验证关系写入正式Trail。
- API_TOOL_CONTRACT、PERSISTENCE_BINDING_CONTRACT及SECURITY_ACCESS_CONTRACT要求服务端Session Owner、可信Actor、用途/范围、版本、幂等、追加式事件和撤权失败关闭；当前Live链未闭合。

## 3. 施工准入结论

**准入状态：`HOLD_LIVE_TRAIL_BRANCH_PERSISTENCE_AND_SESSION_OWNER_CONTEXT_H12; KEEP_DEMO_ONLY_PATH`**

- **可继承范围：** 保留现有Demo路径/分支模型与Live“暂无可回放路径”的诚实状态；继承现有Session元数据CRUD作为未来适配入口，不重复建设第二套Session真源。
- **不释放的施工范围：** 不准入Live路径节点/分支/Transition/Focus历史写入、Trail读取、Checkpoint、回退恢复或新的Session/事件模型。
- **核心阻断：** H-12完整Session/Trail/Branch持久化和恢复未关闭；Live UI没有Session绑定；数据库没有轨迹节点/分支事件模型；X-01/H-13逐边证据与资格校验仍是正式Trail写入前置条件。
- **D-03：** 高级自动分支/复杂多Agent导演继续DEFER，不因本批核验扩大当前最小范围。
- **专业权限：** 本批不授权新增API/Schema/Migration/RLS/GRANT/Storage/Runtime/Provider/生产数据/部署操作；须由EXP/Experience/API/Persistence/Security及Agent Runtime专业Owner确认并取得对应专项授权。
- **G229：** `G_HOLD_RETAINED`，不因Demo可见轨迹或Session CRUD存在而解除。
- **E2E：** `NOT_VERIFIED`；没有Live轨迹写入、读取、分支恢复及撤权/版本冲突E2E运行证据。

## 4. 解锁条件与后续责任

1. 明确唯一ExploreSession真源及Owner/consumer/purpose授权，Live UI创建/绑定Session并由服务端校验。
2. 按X-02建立Trail/Branch/Transition/Focus历史的正式对象与事件契约；明确用户确认边界、幂等、expected_session_version、追加回执和恢复。
3. 按X-01为每条正式关系边绑定source/evidence/Revision/rights/qualification；证据缺失或撤权时失败关闭。
4. H-12、H-13及必要专业Owner/专项授权满足后，才可开展API/Schema/Migration/RLS/GRANT/Storage/Runtime实现。
5. 完成Live正反E2E：用户确认/拒绝、轨迹追加、分支创建/回退、版本冲突、重复请求幂等、Checkpoint失效、撤权、刷新恢复及Owner隔离。

## 5. 本批执行与状态

- 本批只读核验当前策略行、第二步工程矩阵、步骤1.2路径报告、B3 X-02及EXP/API/Persistence/Security合同；未运行测试/E2E、未查询生产PG/Runtime、未执行生产请求。
- 未修改应用代码、API、Schema、Migration、RLS/GRANT、Storage、生产数据、环境变量或部署。
- 本批完成后仅更新策略总表EXP-020四个步骤1.4登记字段；独立报告、策略登记及状态镜像分别写入并回读。
- 步骤1.4累计计数按已完成准入核验项计数，包含HOLD；本批完成后为44/308。下一项按策略总表原始行序为EXP-021｜返回起点与上一步。
