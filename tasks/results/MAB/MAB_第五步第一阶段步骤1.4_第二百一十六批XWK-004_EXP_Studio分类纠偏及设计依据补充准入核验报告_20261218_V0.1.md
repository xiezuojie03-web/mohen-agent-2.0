# 墨痕 MoHen 2.0｜MAB第五步第一阶段步骤1.4｜第二百一十六批 XWK-004 EXP→Studio分类纠偏及设计依据补充准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 执行依据：PLAN V5.87 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 起始main HEAD：`e8c69a082ec1fd58193a43d628e7e6f31ad8cab9`
- 策略总表原始行：293；单项独立核验。
- 本批结论：**发现当前B3直接设计条款与第四步第7类依据不一致；将当前策略表分类由第7类纠正为第4类，准入A线设计补充，不准入B线代码。**

## 一、分类纠偏依据

1. 第四步第五批C分类文件`MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md` Blob SHA `d8c323319925dca6554a87a22e3d4657b68a6186` L128，将XWK-004列第7类，理由是“未找到能力ID级精确条款；不能据主题相似判缺项”。
2. 但当前唯一B3 V1.42 Blob SHA `7a82f6410396a44193484311eafc095c3b4c95ee`：
   - §11.4.10明确出现“EXP→Studio / EXP→Personal Space”，并规定最小交接内容：确认的问题、对象/Revision、Claim/Source/Evidence refs、用户保存的理解、未解决问题；必须用户明确动作；不得自动创建Project或正式工作；目标端重新鉴权。
   - §11.4.12明确该连接尚未实现，并将Studio方向归入STC-03；同时要求保持现有边界，不提前施工。
   - §3.7及§11.9没有形成专属EXP→Studio连接ID/完整Mapping。
3. 这不是根据主题相似推断，而是B3直接点名EXP→Studio的能力级设计条款。它明确了已覆盖边界和未覆盖边界，符合《MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md》第4类“设计依据部分覆盖”，不再符合第7类“证据不足待核实”。
4. 因此只纠正当前策略总表XWK-004行：第7类→第4类，责任主线C→A；第四步历史分类文件保留，不改写历史审查记录。当前策略表分类统计调整为36/3/0/42/172/15/40；步骤1.3历史基线36/3/0/41/172/15/41保留为历史值。

## 二、设计已覆盖内容与真实缺项

### 已覆盖（继承，不重复补图）

- EXP→Studio是明确的跨面方向。
- 只携带用户明确确认的问题、精确对象/Revision、Claim/Source/Evidence refs、用户保存的理解及未解决问题。
- 用户必须明确发起；不得自动创建Project或正式工作。
- 目标Studio必须重新核验权限/资格。
- Studio连接归STC-03负责。

### 尚缺（A线设计补充）

- 专属连接ID/Mapping及源/目标工作面责任。
- EXP Focus/Session到Studio U0 Brief/Project/ResearchTask的精确字段映射。
- 初始Brief草案如何生成，用户如何确认/修改/拒绝。
- 只有用户明确确认研究目标/问题/范围后，才创建Project/ResearchTask。
- Owner/Membership/Grant、来源权利、对象Revision和失效状态的目标端重验。
- 最小持久化、ReturnAnchor、Receipt、取消/过期/撤回/失败/恢复。
- 正负验收场景和E2E证据。
- §3.7/§11.9没有专属连接ID，不能把§11.4.10的最低规则误判为完整交接合同。

## 三、Owner边界与关联能力

- Owner决策`MAB-OWNER-PD-20261216-01 §PD-05`只批准HOME→Studio，不适用于EXP→Studio；本批不借用PD-05，也不重复提交Owner产品决策。
- EXP→Studio由B3 §11.4.12归入STC-03；关联EXP Focus/Session、G-05 ContextEnvelope、Studio U0及既有Project/ResearchTask创建链。
- H-13保持HOLD；任何超出B3 §11.4.10的自动创建、数据扩大携带或权限政策变化，另行提交Owner/专业责任方。

## 四、A线设计补充准入要求

1. 补齐EXP Focus/Session→Studio U0的专属连接映射和字段合同。
2. 仅传递最小上下文：confirmed question、object@revision、Claim/Source/Evidence refs、user-saved understanding、unresolved question。
3. 在Studio U0生成初始Brief草案；用户可确认、修改或拒绝；未确认研究目标/问题/范围前，不创建Project/ResearchTask。
4. 目标端重新核验当前主体、Project Owner/Membership/Grant、来源权利、精确Revision及失效/撤回状态。
5. 定义最小持久化、ReturnAnchor、Receipt、过期/撤回/失败/恢复及可追溯性。
6. 复用现有Studio U0、Project/ResearchTask服务和G-05 ContextEnvelope；不得建设平行Studio创建真源。
7. 设计补充完成后进行专业合同一致性检查和独立复核，再交接B线；本批不授权代码/Schema/Runtime。

## 五、证据限制与执行边界

- FE/BE/DATA：未发现EXP→Studio Live handoff实现；Studio U0独立创建能力不能替代跨面来源链。
- E2E：NOT_VERIFIED；85历史触发NOT_VERIFIED；G229 G_HOLD_RETAINED；A_G=G。
- 未运行测试/CI/构建；未连接生产数据库；未执行Migration/RLS/GRANT/Storage/Runtime/Provider/费用/部署。
- 不修改B3正文、EXPERIENCE/API_TOOL/AGENT合同或已签收PDW成果；本批只更新策略总表分类与准入状态，B3补图留待A线正式任务。

## 六、准入与下一项

- 原分类：第7类；当前纠正：**第4类设计依据部分覆盖**。
- 准入状态：`A_LINE_ADMIT_EXP_STUDIO_DESIGN_SUPPLEMENT_REQUIREMENTS_ONLY`。
- 本批后步骤1.4累计292/308；策略总表16项四字段全空。
- 当前策略表分类统计：36/3/0/42/172/15/40；步骤1.3历史基线不覆盖。
- 下一项：XWK-005（策略总表原始行294）。
- 本报告与策略表、PLAN、CURRENT、AUTHORITY_INDEX、progress采用单一原子Git提交并逐文件回读。
