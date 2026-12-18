# MAB第五步第一阶段步骤1.4｜第八十批 KNO-026 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`
- 分支：`main`
- 起始HEAD：`59c641b2924b1f88ceb8daecc3710c8b21f8f87f`
- 执行依据：PLAN V4.43 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：KNO-026｜研究读取与公开消费分离
- 批次类型：单项独立施工准入核验（继承完整设计依据；不新增A/B/C任务）
- 步骤1.4计数：86/308 → 87/308
- 策略总表原始行序下一项：KNO-001｜L0来源与原始资产

## 1. 核验结论

**KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD**

KNO-026按第四步第五批C分类来源保持第1类“设计依据完整”。B3 V1.42稳定条款B3-CL-RUNTIME-001与B3-CL-ACC-001（第5.2节、第7.1节、第8.3节）及KALC §4—§7、G0—G5 Machine Gate Contract已明确：项目内Studio研究读取与公开Evidence消费是不同权限/资格路径；公开消费必须使用独立`evidence_on_demand`消费者、固定purpose/scope/action并逐次核验当前G5资格；Studio私有研究读取不触发L5晋级或公开发布；代码存在、设计完成、隔离测试、真实运行、生产验收及专业Gate签发是不同证据层级。

本批未发现需要新增的设计条款或A/B/C工程整改任务。保留FE/BE/DATA部分实现、E2E无法验证及公开消费资格未证实的既有状态；不因代码具备fail-closed逻辑而宣称公开消费已可用，也不因当前未取得生产资格而判定代码未实现。

## 2. 权威依据与合同核验

- 唯一施工计划：PLAN V4.43 §4.2第一阶段步骤1.4。
- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，执行前Blob `235f25d117218a4c8e00c49a34a1a3d23cf63eb5`；KNO-026为第1类、`INHERIT_READY_NO_DESIGN_REPEAT`。
- 第五批C分类来源：`tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md#L112`，Blob `d8c323319925dca6554a87a22e3d4657b68a6186`。
- 唯一B3：V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`；B3-CL-RUNTIME-001/B3-CL-ACC-001，当前定位第5.2节、第7.1节、第8.3节。
- KALC：`specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md` §4—§7，Blob `ea96bd0c5519e2f2dd0470f67daf841489ea44d7`；研究资产、正式知识和作品状态机/权限分离，公开消费不穿透项目内私有读取。
- G0—G5：当前main文件`specs/data-production/gates/G0-G5_MACHINE_GATE_CONTRACT_V3.0.md`的文件头版本为V3.1，Blob `46b3d5a5eb0dc162b1c4c1ca88cb8fb53004c192`。策略表历史定位写V3.0；本批按当前main V3.1核对，G5仍要求对象Revision、purpose、scope、consumer、rights、dependency_snapshot和有效期独立匹配，visual_stage与agent/evidence_on_demand不得互授资格。
- 关系与依赖：策略表记录79项关系由第四步反向审查确认，按规则继承不重审；A_G=D表明后续反向审查确认依赖，但第三步原始能力级清单未逐项纳入。不得推定无依赖。

## 3. 当前main代码核验

### 3.1 Studio私有研究读取

`apps/web/app/api/studio/research-read/route.ts`，Blob `eced1a98e9b53e3d9787fe58fb59cbcd9d75d444`：

- 使用当前登录Session；未登录返回401。
- 要求有效`project_id`，通过`signDatabaseSessionToken(session)`调用`readStudioResearchProject`，项目Owner/权限检查由现有Repository承担。
- POST响应设置`no-store`。
- 注释及调用路径明确：不调用模型、不触发正式生产、不晋级L5、不调用外部处理。
- 因此该入口属于项目内受限研究读取，不是公开证据接口，也不是公开资格或发布动作。

### 3.2 Public Evidence-on-Demand独立消费

`apps/web/app/api/public/evidence/[id]/route.ts`，Blob `2770475956a016b94123bf2816642bc9f9103627`：

- 从服务端环境变量读取`MOHEN_PUBLIC_EVIDENCE_QUALIFICATION_CONTEXT`；环境变量缺失、格式无效或purpose/scope不完整时返回资格不可用。
- 强制`consumer='evidence_on_demand'`，并要求`scope.requested_action='quote'`；客户端不能通过query自行选择purpose、scope或consumer。
- 调用`assertQualificationContext`及`createReadModelRepository().getRuntimeEligible('evidence_pointer', id, qualification)`，按当前资格读取精确Evidence Pointer。
- 不满足资格上下文时fail-closed；无可消费对象返回not_found；异常统一返回资格不可用；响应`no-store`，不泄露内部SQL/资格策略。
- 代码存在证明边界与拒绝路径，不证明生产环境变量、G5策略和真实数据已配置。

## 4. FE/BE/DATA/E2E继承状态

- **FE｜部分实现：** Studio登录态项目内研究读取入口存在；公开Evidence Pointer有独立API。未证明当前生产环境已提供可公开读取的合格证据内容。
- **BE｜部分实现：** 私有研究读取不触发L5晋级；公开API固定`evidence_on_demand`及purpose/scope/action并fail-closed。当前资格配置和生产运行尚未取得证据。
- **DATA｜部分实现：** Studio受限资产与六类read_model分表；前序生产观察`qualification_current`无`evidence_on_demand` G5资格记录。该结果作为历史审计快照继承，本批未实时查询生产数据库。
- **E2E｜无法验证：** 未取得Studio登录态研究读取与公开Evidence-on-Demand接口的生产对照请求；未读取生产环境变量及有效策略配置；未验证实际503/404/200路径、当前G5资格和消费者权限。
- **生产证据：** 79关系按第四步确认结果继承，生产证据HOLD；85项历史触发保持NOT_VERIFIED；G229及相关专业Gate/生产限制不变。

## 5. 最终准入结论

**KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD**

B3设计依据完整，不重复补图，不新增A/B/C任务。继续继承Studio私有研究读取与Public Evidence-on-Demand独立路径、G5消费者隔离及fail-closed逻辑；FE/BE/DATA部分实现和E2E无法验证状态不变。生产`evidence_on_demand` G5资格、环境变量/策略配置及真实公开消费链未证实，不开放公开消费，不执行生产配置、G5签发、数据写入或部署。

## 6. 自检

- [x] 按策略总表原始行序：KNO-020完成后进入KNO-026；下一项KNO-001。
- [x] 继承第四步第1类分类及B3 V1.42，不重复设计审查。
- [x] 读取当前main Studio研究读取Route、Public Evidence Route、B3稳定条款和当前G0—G5合同。
- [x] 区分项目内私有研究读取、L5正式发布与Public Evidence-on-Demand公开消费。
- [x] 区分G5 consumer/purpose/scope/action；不将visual_stage、agent或Studio私有读取资格互授。
- [x] 生产资格记录与环境变量状态只继承前序快照；本批未实时查询生产数据库或环境配置。
- [x] 不新增A/B/C任务，不改变API/Schema/权限/环境变量/Gate策略，不执行生产发布/部署。
- [x] E2E NOT_VERIFIED不推断代码未实现或生产失败；79关系、85 NOT_VERIFIED、G229及专业Gate限制保持。
