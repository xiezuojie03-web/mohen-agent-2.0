# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百五十六批 ADM-019/020 两项施工准入核验报告

> 日期：2026-12-18（UTC+8）｜仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
> 本批按唯一策略总表原始行序执行。ADM-019与ADM-020同属Admin用户/身份/等级域，复用同一套合同与身份数据源，但分别裁决B线工程整改和A线设计补充；下一项ADM-024属于不同专业域，不为凑数并入本批。

## 一、任务与基线

- 唯一施工依据：PLAN V5.21 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5。
- 起始main HEAD：`31b606eccdf6406d18ed58c0b8ad3f16a2176e19`。
- 批次：第一百五十六批；能力：ADM-019｜用户详情、ADM-020｜等级申请处理。
- 计数：178/308 → 180/308。
- ADM-019分类：第5类“工程实现缺陷，但设计依据完整”；ADM-020分类：第4类“设计依据部分覆盖”。
- 当前B3稳定依据：B3-CL-ACC-001，B3 V1.42 §3.4、§5.1；Admin屏幕级施工图补充§3.5。
- 共享设计来源：
  - B3 V1.42：Blob `7a82f6410396a44193484311eafc095c3b4c95ee`。
  - Admin屏幕级施工图补充V1.0：Blob `adf2b93171b418bdfec640851cbcc23637a21012`。
  - SECURITY_ACCESS_CONTRACT §12：Blob `98839d2246689c31f6afcf36870119ff75db1802`。
  - API_TOOL_CONTRACT §10.2、§10.5：Blob `f21fdd2c134726bda7adfae4b25fd6a183438942`。
  - Owner正式决策MAB-OWNER-PD-20261216-01：Blob `6f556dd6dba9ce815373b47a8d5ec3e0b48ca25b`。

## 二、共享设计语义与Owner边界

### 2.1 Principal、Account、Session与治理权限分离

Admin屏幕补充§3.5要求按Principal、Account/Session、User Level、Project Membership、Governance Grant、Invite/Access Request分层；选中用户必须有详情视图，显示授权对象、动作、范围、期限、发起/批准主体、当前状态和撤销入口。

SECURITY_ACCESS_CONTRACT §12.1规定Principal是稳定个人数据主体、Account是登录账户，不能凭email、旧user_id或roles数组猜测映射；ProductLevel只表示产品能力开放上限，不是身份、系统角色、资源授权或Gate资格。§12.3规定项目/对象权限必须结合Principal/Account、活跃Session、项目范围、Owner、Membership/Role和GovernanceGrant判断。

Owner决策PD-01明确：普通项目范围事项由获授权岗位处理；跨项目、跨用户、全局治理、高风险权限及超授权范围由Owner批准；Agent只做资格/材料检查、证据整理、冲突提示和审批建议，不成为最终审批主体。岗位—权责—账户模型不固定写死组织岗位；独立Reviewer/专业Gate不得因账户兼任而合并。

### 2.2 ProductLevel现有语义及未完成部分

- SECURITY_ACCESS_CONTRACT §12.1与API_TOOL_CONTRACT §10.2已规定ProductLevel枚举`reader / explorer / creator`，语义为产品能力上限；不得映射为Account角色、ProjectMembership、GovernanceGrant、MHKA L0—L8或G0—G5资格。
- API_TOOL_CONTRACT允许响应`current_product_level`、`level_status`及申请/审核回执；SECURITY_ACCESS_CONTRACT要求默认等级、申请、审核、生效、降级和撤回均有Actor、Decision、Reason、时间和审计，申请中/待审批不得提前获得目标能力。
- Owner PD-01确认最终审批责任主体和岗位授权方向，并明确等级定义、适用范围、岗位授权矩阵、申请状态机、撤销和审计规则须在后续Admin/权限合同具体化。故ADM-020已有方向与部分机器语义，但尚未形成完整申请合同；按已裁决政策补充，不重复提交产品方向决策。

## 三、ADM-019｜用户详情

### FE｜部分实现

- `apps/web/app/admin/AdminWorkbench.tsx` Blob `ec6ff6b5bdac92bdab8c5a3023021f30188b2586` L2061-L2108：当前仅展示用户名/email、账户状态、roles、created_at和启停按钮；没有选中用户后的身份/权限聚合详情。
- 同文件L2110-L2115的User Level区仅标记partial，并说明本页没有等级提升/变更入口；Membership/Grant/Invite另行呈现，未聚合到单用户详情。

### BE｜部分实现

- `apps/web/app/api/admin/users/route.ts` Blob `4131fd45574a4e91d9c8c84fc8696cc11ab27d98`仅调用`listAccounts()`返回账户列表。
- `apps/web/lib/admin-overview.ts` Blob `d0ddf17b2e8a7331a00a34e36adb74e60e47c982`的`listAccounts`只取public.users的user_id/email/username/roles/status/created_at，最多500条。
- `/api/admin/access-governance` Blob `6554733091dda93908a6226344f96dd581950d22`返回全局权限快照；`apps/web/lib/admin-access-governance.ts` Blob `69d654e71795ef93885436f5cdea6a91849554fe`读取Membership、Grant、AccessRequest、Invite、AccessEvent，但不是按选中user_id聚合的详情接口。

### DATA｜部分实现

- 当前仓库有`public.users`账户源；G1 migration `20261208120000_personal_01_identity_principal_mapping.sql` Blob `713fe193bf68f0d8e97a6c0895ff4c3200d716f7`定义Principal与经验证principal_accounts映射；Admin-14 migration `20261211100000_admin_14_access_governance.sql` Blob `0a4ab07f33e5a98df4e7402c0b182239c1939979`定义project_memberships、governance_grants、access_requests、invites、access_events。
- 这些迁移文件注释限定本地隔离环境；文件存在不证明生产Schema已应用。当前数据源分散存在，尚无统一单用户详情投影；不得复制第二套身份/权限真源。

### E2E｜无法验证

未取得真实Operator打开单个用户详情，完整核对Principal映射、Account/Session、等级、项目成员、授权、邀请/申请历史和审计事件的端到端回执。本批未运行测试或生产查询。

**准入结论：`ADMIT_B_LINE_READ_ONLY_USER_DETAIL_PROJECTION_REUSE_IDENTITY_ACCESS_SOURCES; NO_NEW_SCHEMA_OR_WRITES; E2E_NOT_VERIFIED`。**

**准入范围：** B线FE/BE/DATA只读定点整改，提供选中用户详情视图和受保护的按用户读取投影；复用现有账户、Principal映射、Session、Membership、Grant、Invite、AccessRequest、AccessEvent真源。映射缺失时明确显示未关联/未知，不按email猜测。撤销入口仅进入既有授权动作，不新增写服务。ProductLevel如无权威当前值则显示NOT_CONNECTED；不在ADM-019实现等级申请流程。

**限制：** 不新增身份/详情表、列、Migration、RLS/GRANT或第二身份真源；不把Account冒充Principal；不改变角色、Membership、Grant、AccountStatus或ProductLevel；不新增权限写操作。生产DB/Runtime/E2E未授权/未验证；不展示其他用户数据；G229及其他历史限制继续。

## 四、ADM-020｜等级申请处理

### FE｜未实现

AdminWorkbench的User Level区域只是partial状态说明，没有申请、核验、批准/拒绝、有效状态或历史回执交互。

### BE｜未实现

当前未发现ProductLevelApplication专属读取/申请/核验/批准/拒绝API或状态迁移服务。现有`/api/admin/access-governance`处理项目Membership/Grant/Invite/AccessRequest，不得未经映射等同用户等级申请。

### DATA｜部分实现

Account可承载当前等级/状态相关基础信息的设计语义，但未发现独立等级申请、决定人/权责、理由、有效期、版本和审计历史对象。现有public.users基线迁移定义账户角色与状态，不能把角色直接当ProductLevel。

### E2E｜无法验证

未取得真实用户提交等级申请、Operator/获授权岗位核验、按权责批准/拒绝、等级能力生效且保留决定审计的E2E回执。本批未运行测试或生产查询。

**准入结论：`PARTIAL_ADMIT_A_PRODUCTLEVEL_APPLICATION_CONTRACT_ONLY; HOLD_B_LINE_UNTIL_A_REVIEW_AND_INDEPENDENT_REVIEW`。**

**A线补充范围：**
1. 定义ProductLevelApplication独立逻辑对象及生命周期/状态机；明确申请、材料核验、待审、批准、拒绝、撤回、到期、降级和撤销等状态及合法迁移。
2. 明确申请条件、资格证据、默认等级与能力边界；reader/explorer/creator保持产品能力上限语义，不得映射角色、Membership、Grant、MHKA层级或Gate。
3. 将Owner PD-01的Position—Authority—Account政策转成可执行审批矩阵：普通项目范围由获授权岗位处理；跨项目/跨用户/全局/高风险由Owner；同一账户兼任普通岗位的重复节点按最高适用权责去重，但独立Reviewer/专业Gate/法定双人控制不合并。
4. 定义Actor、AuthorityRef、Decision、Reason、Evidence、PolicyVersion、有效起止时间、审计事件及Receipt；申请/待审不得提前解锁目标能力。
5. 定义API请求/响应字段、稳定状态码、拒绝/冲突/未知结果、幂等键、expectedVersion及恢复/重试边界；响应兼容current_product_level、level_status和application/review receipt。
6. 明确User Detail只读投影与等级申请/决定工作流的边界；后续ADM-019页面只能展示有权威来源的当前等级/状态，不得自行实现申请审批。
7. 与SECURITY_ACCESS_CONTRACT §12、API_TOOL_CONTRACT §10.2、Admin屏幕补充§3.5及Owner PD-01交叉核对，完成专业一致性检查和独立复核后再判断B线准入。

**限制：** 当前只准入A线合同补充，不准入B线FE/BE/DATA、Schema/Migration/RLS/GRANT或生产操作。不得重复提交PD-01已裁决的产品方向；默认值、资格条件或期限若超出现有Owner政策，列为明确待决问题，不得自行假定。A线补充及独立复核完成前，B线保持HOLD。

## 五、历史策略总表字段完整性修复

本批在核对唯一策略总表时发现21条既有步骤1.4记录存在字段错位/缺失。按原批次报告修复登记结构，不改变任何历史准入结论、范围或限制：

- **10条缺失hold字段：** DLG-002、DLG-003、DLG-007、DLG-008、DLG-009、DLG-004、DLG-005、DLG-006、KNO-008、KNO-009。原记录已有准入状态、范围和报告路径；本批依据各自原批次报告补录hold/限制字段并把报告路径归回report_locator。
- **11条未转义引号导致四字段落在额外列：** STD-R12、STD-R13、STD-R14、STD-I09、STD-C06、STD-C09、STD-C13、STD-D08、STD-R15、STD-R16、ADM-007。原状态、范围、限制和报告路径已存在于行尾额外四列；本批按原字段顺序移回step1_4正式四列并正确转义CSV引号。
- 修复后CSV包含308个唯一能力ID及1行表头；全部309行均为39列；步骤1.4正式准入状态字段计数180，与累计进度一致。
- 原批次报告仍是历史结论依据；本次仅修复表结构及缺失hold字段，不重新判断上述能力、不重做施工。

## 六、本批统一限制与下一项

- 本批只读准入核验；未修改应用源码、数据库、Schema、权限、生产数据或部署。
- ADM-019准入B线只读用户详情投影；ADM-020仅部分准入A线ProductLevelApplication合同补充，B线保持HOLD。
- 不运行测试、生产DB/Storage/Runtime、Migration、RLS/GRANT、Provider、费用或部署操作。
- 85项历史触发继续NOT_VERIFIED；G229继续G_HOLD_RETAINED；79项关系既有限制及E00待核实继续。
- 计数：180/308。
- 下一项：`ADM-024｜质控规则管理`，按唯一策略表原始行序继续。
- 报告路径：`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百五十六批2项施工准入核验报告_20261218_V0.1.md`。
