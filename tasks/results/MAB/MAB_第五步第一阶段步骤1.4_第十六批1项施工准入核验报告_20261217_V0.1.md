# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第十六批1项施工准入核验报告

- **能力项：** GL-015｜授权状态可见
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.77 §4.2第一阶段步骤1.4
- **核验基线：** `main` HEAD `317537d3919f8d10487856b8d72572dd2775f8dc`
- **策略总表基线：** `tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv` Blob `bea227ae8cfe1a37a3b838c9e6d44b4e6cf49cfe`
- **核验边界：** 只读核验与定点整改准入；不执行Grant申请/激活/撤回，不读取生产个人数据，不修改代码、API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、环境变量或部署；不解除G229/G-HOLD，不签发G0—G5 Gate。

## 1. 原始能力要求与B3设计依据

1. 原始308项能力清单对GL-015的要求是：对需要授权的功能呈现当前授权状态、范围和必要限制。
2. 策略总表将GL-015列为第5类“工程实现缺陷，但设计依据完整”；FE/BE/DATA均为部分实现，E2E无法验证；责任主线为B线定点整改。
3. B3 V1.42 A-04及G-03、SECURITY_ACCESS_CONTRACT §12.1—§12.3、API_TOOL_CONTRACT §10.1—§10.2、PERSISTENCE_BINDING_CONTRACT §6.1定义了账户/Principal/Role/Membership/Grant分离、PersonalDataGrant范围与状态、默认DENY及审计责任。
4. PersonalDataGrant状态至少区分REQUESTED、ACTIVE、SUSPENDED、REVOKED、EXPIRED、REJECTED；授权必须绑定主体、受托方、数据范围、用途、动作、期限和审计引用。申请中/待审批不得提前获得权限；Grant不替代ProjectMembership、ProjectRole、Owner或G0—G5资格。
5. B3 A-04要求优先复用现有对象/API/Schema；不因展示需要机械新增表或平行授权服务。生产权限、RLS/GRANT与Grant激活仍受专业授权门控制。

## 2. 当前main工程差异

### 2.1 FE：现有授权呈现

- `apps/web/app/personal/PersonalSpaceWorkbench.tsx` Blob `c9028c9c460d20bc3581cd1ec7f433fffce2feff`：LiveControl分别呈现账户身份、Principal状态、PersonalDataGrant及项目/平台权限；Demo/Live分流。个人数据授权区目前只显示granteeType/ref、purposeCode、原始status和allowedActions，未呈现完整data_scope、consent_basis、有效期限、撤销原因、版本与审计引用。
- 同文件`fetchLivePersonalData`在读取`/api/personal/grants`失败时记录`failures`并将整体状态设为PARTIAL/ERROR；但LiveControl授权区只检查`live.grants.length`，失败后空数组仍会显示“当前没有任何授权记录”，将读取失败与成功空结果混淆。
- `apps/web/app/personal/MyAccessPanel.tsx` Blob `e14e15facc32a9fd159fbbc0444045756cb52a1a`：项目申请、Membership及平台授权分区展示状态、动作、用途和期限；明确“申请只是申请”，读取失败有独立错误状态。该模块与PersonalDataGrant是不同授权对象，应继续分开呈现，不合并为单一角色字段。

### 2.2 BE：既有读取接口与投影缺口

- `apps/web/app/api/personal/grants/route.ts` Blob `2d57976e3929be70a4979ea8d2e89e18166f2fed`：GET从可信Session取得数据库Session Token，调用现有PersonalGrantRepository读取本人Grant，返回private/no-store；POST只创建REQUESTED申请，不直接激活。
- `packages/data-access/src/personal-grant-repository.mjs` Blob `f63da0a5b3bca266a4067b716a5cbe89e1e53b1c`：list使用现有事务身份边界；当前查询/映射返回scopeMode、purpose、allowedActions、status、issuedAt、expiresAt、revokedAt、revocationReason、policyVersion、grantVersion及auditRef，但没有把表内`data_scope`、`consent_basis`和签发Actor字段投影给FE。
- `apps/web/app/api/personal/access/route.ts` Blob `8d9cdb301acbf2343f70362d1d8c293fd3dcf0c1`：GET读取本人项目/平台申请和权限；POST只处理提交申请与接受邀请。其数据对象不同于PersonalDataGrant，不应通过新聚合API混并。

### 2.3 DATA：已有模型与生产边界

- `supabase/migrations/20261208121000_personal_02_grant_and_audit.sql` Blob `9bdbe3e1852a30eae9b52eb571f066d5355a8eba`定义PersonalDataGrant、追加式Grant事件、用途/受托方注册表及RLS/GRANT目标。
- 该Migration明确限定本地隔离环境`mohen_dev`；生产应用须按专业合同另行授权。用途注册表和受托方注册表为空时默认DENY，创建/激活不能因前端存在按钮或状态展示而放行。
- 当前Schema定义已有data_scope、consent_basis、issued_by_actor_ref等字段；本项可优先补齐现有Repository/API只读投影，不需要新增表/列/Migration。生产Migration是否应用、生产授权记录是否存在及生产RLS/GRANT状态均未在本轮读取。

### 2.4 测试证据

- 策略表列出的`tests/unit/stc04-personal-grant.test.ts`本轮按该精确路径未能取回；不得据策略表中的路径描述声称该文件或测试已执行。
- `tests/data-production/execution-grants.test.mjs` Blob `74edcfd62a7f579dbd5052ae6fd750dbfbc68422`包含执行授权Token范围、过期、输入快照及一次性授权的隔离Fixture测试；它不是PersonalDataGrant授权状态展示E2E。
- 本轮未取得真实生产Grant、跨工作面授权展示、范围外拒绝或撤回即时失效E2E运行日志；E2E保持NOT_VERIFIED。

## 3. 精确差异与施工准入

**准入结论：`PARTIAL_ADMIT_B_PERSONAL_GRANT_STATUS_SCOPE_DISPLAY_AND_READ_FAILURE_SEPARATION_ONLY; HOLD_PRODUCTION_GRANT_ACTIVATION_AND_CROSS_WORKFACE_AUTHORIZATION_AGGREGATION`。**

### 3.1 本次准入范围

1. 复用现有`GET /api/personal/grants`及PersonalGrantRepository，只补齐当前Schema已存在的只读投影字段，使本人可查看精确授权范围`data_scope`、consent_basis、签发Actor、有效期限、撤销原因、Grant版本和审计引用；不得返回被读取的个人内容正文。
2. 在现有Personal Space LiveControl中展示受托方、用途、数据范围、允许动作、状态、签发/到期/撤销信息和必要限制；将REQUESTED/ACTIVE/SUSPENDED/REVOKED/EXPIRED/REJECTED转换为清晰可理解的状态表达。
3. 修复授权列表的失败/空态混淆：只有GET成功且返回空数组才显示“当前没有授权记录”；读取失败必须明确显示失败原因/重试入口，不得以空数组冒充无授权。
4. 保留MyAccessPanel中的项目申请、Membership和平台授权分区；PersonalDataGrant、ProjectMembership/Role、GovernanceGrant和Owner身份继续分离，不合并为单一role或通用授权开关。
5. 只复用既有表、API、Repository和Session；不新增API、表、列、Migration、RLS/GRANT或第二套授权聚合服务。

### 3.2 保留HOLD范围

- PersonalDataGrant用途/受托方注册表当前默认DENY；Grant激活保持HOLD。本次只准入只读状态与范围展示，不准入创建、激活、恢复、授权扩大或任何受托Agent读取个人数据。
- Migration生产应用、真实DB角色、RLS/GRANT及生产Grant数据未核实；不得将本地隔离Migration当作生产已应用。
- 缺少跨工作面统一授权解释/聚合服务；本次不新增跨域聚合API，不宣称全平台每个工作面均已呈现完整授权状态。
- 不执行真实Grant申请/撤回/激活，不读取或导出生产个人数据，不改生产配置、DB、Runtime或部署。
- G229保持G_HOLD_RETAINED，85保持NOT_VERIFIED，A-G关系未闭合；正式Reviewer/Gate仍按各自合同独立履职。

### 3.3 后续施工验收证据要求

- API/Repository：本人Session限定、private/no-store；返回Grant状态与完整授权范围元数据；客户端不能覆盖Principal/Owner；不返回个人数据内容正文。
- FE：成功空列表、加载、部分失败、完全失败、重试分别表达；展示数据范围、purpose、allowedActions、状态、有效期限、撤销状态/原因及审计引用；申请不等于ACTIVE。
- 安全负例：跨Principal读取拒绝；未知/未登记用途或受托方保持DENY；过期/撤回/暂停/版本冲突不可被UI显示为有效；授权撤回后消费端必须重新核验。
- DATA：复用既有字段和表，不新增Migration；生产迁移/权限状态仅在独立授权后核实。
- E2E/Live：隔离环境使用明确标记的测试主体验证各状态、范围、空/失败差异和跨Principal拒绝；生产真实授权证据另行取得，不能由Fixture替代。

## 4. 内部独立复核

- 已对照原始能力清单GL-015、策略总表、步骤1.2第一批直接路径报告、B3 V1.42 A-04/G-03、Security/API/Persistence合同及当前main相关代码。
- 确认现有PersonalDataGrant和项目/平台权限对象必须分离；当前主要工程差异是授权范围元数据未完整投影、FE未完整展示，以及Grant读取失败被空列表分支误表达。
- 施工范围限定为现有只读投影与展示，不触碰Grant激活、生产Migration、RLS/GRANT或跨工作面授权聚合；不将测试定义或隔离Fixture误判为E2E/生产PASS。
- 此为执行方内部复核，不代替正式独立Reviewer签发。

## 5. 本批写入与回读

- 本报告只记录GL-015逐项准入结论，不表示Grant激活或生产授权已开放。
- 策略总表只更新GL-015原有39列中的四个步骤1.4登记字段；报告与策略表分别写入、分别回读并核对能力ID、范围、限制和报告定位。
- 步骤1.4累计数按已完成准入核验项计数；本批完成后由PLAN、AUTHORITY_INDEX、CURRENT及progress同步为18/308，下一项严格按策略总表原始行序为HOM-003。
