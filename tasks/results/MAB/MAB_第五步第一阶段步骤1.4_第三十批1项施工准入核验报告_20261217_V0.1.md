# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第三十批1项施工准入核验报告

- **能力项：** HOM-013｜Studio创作入口
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.92 §4.2第一阶段步骤1.4
- **核验基线HEAD：** `9ce02aec571453150b95e3f4c84f6f1f9aa34949`
- **策略总表基线Blob：** `a4c29faf3a02c30145d883de04f3762b46258ee8`
- **当前唯一308项承接矩阵Blob：** `16fc88c4fc282ce3c9bf72d5bf652626e725fbdf`
- **第四步II-2矩阵Blob：** `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`
- **B3 V1.42 Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`
- **MHKA-02 Blob：** `1500c00e0084294b1c88f6ad867b9f56ce14cf7c`
- **API_TOOL_CONTRACT Blob：** `f21fdd2c134726bda7adfae4b25fd6a183438942`
- **SECURITY_ACCESS_CONTRACT Blob：** `98839d2246689c31f6afcf36870119ff75db1802`
- **步骤1.2第四批代码路径报告Blob：** `3f0790cb68c027b14188b9d6de1dc05454a544ec`
- **核验边界：** 本批只读核验和施工准入判断；不修改应用代码/API/Schema/Migration/RLS/GRANT/Storage/数据库/生产数据/Runtime/Provider/环境变量/部署；不发起生产请求，不修改真实用户等级/角色，不授予或撤销任何生产权限，不签发G0—G5专业Gate。

## 1. 原始分类与前序结论

1. 策略总表将HOM-013列为第5类“工程实现缺陷，但设计依据完整”，主线B｜工程缺陷定点整改；FE/BE/DATA均部分实现，E2E无法验证。
2. 第四步II-2矩阵确认Studio五阶段工作台、登录保护和项目/外发授权部分操作存在；但Studio入口仅按登录会话放行，未按明确的Creator产品等级及有效资格统一准入；不同身份/权限下真实生产E2E未验证。
3. 第四步II-2执行方内部第二轮复核完成，但正式独立Reviewer签署PENDING、Owner验收PENDING。该内部复核不能替代正式签署。
4. B3设计依据可由当前Studio专属条款及产品/安全合同支持；本批不重新审查B3整体结构，不把工程权限源缺失改判为产品设计缺项。

## 2. B3与产品/权限语义核正

### 2.1 当前正确的Studio设计来源

- B3 V1.42稳定条款表明确：
  - `B3-CL-STUDIO-001`：Studio单一中心舞台、五阶段、资料抽屉及全局MoHen边界；当前位置§3.3，原详细条款§11.5.11。
  - `B3-CL-RUNTIME-001`：Host UI、Adapter、类型、Live Runtime、Task/Event/Receipt证据层级；属于通用运行/Host合同，不是Studio入口授权条款。
- HOM-013的历史V1.39定位文本指向`§11.3.1—§11.3.6、§11.9.1 C-02`，这些是HOME及HOME→WATCH交接条款，不适合作为Studio创作入口的当前依据。
- 第四步II-2矩阵及原策略行的current_B3定位亦误指向`B3-CL-RUNTIME-001、§3.1/§3.7/附录C.2`。本批仅对策略总表中的当前定位作点状纠正：`B3-CL-STUDIO-001；§3.3、§11.5.11`。不修改B3正文，不重开B3结构审查，不覆盖历史V1.39来源字段或第四步历史审查记录。

### 2.2 Creator产品等级不是系统角色

- **MHKA-02 §13.5：** 产品等级为Reader、Explorer、Creator；Creator表示正式Studio研究创作、作品修订与交付准备的产品能力上限，不是系统角色、ProjectMembership、GovernanceGrant、数据库权限或G0—G5资格。
- **API_TOOL_CONTRACT §10.2：** ProductLevel枚举为`reader/explorer/creator`；目标响应可包含`current_product_level`、`level_status`及申请/审核回执；不得把ProductLevel解释为数据库role、ProjectMembership、GovernanceGrant、Operator/Reviewer或Gate资格。
- **SECURITY_ACCESS_CONTRACT §12.1—§12.3：** ProductLevel与AccountStatus、ProjectMembership、ProjectRole、GovernanceGrant、对象Owner、Reviewer及Gate身份分别判断；服务端授权须综合Principal/Account、活跃会话、账户状态、项目范围、对象Owner、Membership/Role、Grant、操作、purpose/scope和权利/资格。
- **安全合同状态：** 文件头仍标记`DESIGN_CANDIDATE_NOT_APPLIED`；不能把合同目标误当成已应用的生产权限或数据库策略。

### 2.3 旧creator系统角色与产品等级不可混同

- `supabase/migrations/202610291300_users_auth.sql` Blob `f84f7fde2adaf78351f493f3a6292d07adf3c5ac`历史定义`public.users.roles text[]`，默认`{member}`，并在迁移注释中列出member/creator/operator/reviewer四种系统角色。
- 该旧`creator`是系统角色值，不等于MHKA-02/API_TOOL_CONTRACT定义的Creator ProductLevel；不得用`roles.includes("creator")`冒充`current_product_level=creator`，也不得再创建第二个creator角色或把产品等级写入roles数组。
- 旧系统角色是否仍被其他业务使用，按原系统角色合同处理；本批不删除、不重命名、不批量改写任何角色。

## 3. 当前main代码证据

- `apps/web/app/components/GlobalNav.tsx` Blob `445599b78908d0cf774965cbf38b7e2e8548e3f5` L9-L15：桌面导航固定包含Studio入口；导航显隐不是授权凭证。
- `apps/web/app/studio/page.tsx` Blob `2f6e4a0365518cb4661d5fb46aec7f83648f329b` L14-L23：生产路径只检查`getSession()`，未登录跳转login；未检查ProductLevel/level_status/Creator资格。
- `apps/web/app/api/studio/projects/route.ts` Blob `fce4a26173e52de66e541057a7b6666435311e27` L1-L35：GET/POST/PATCH均检查登录Session并复用studioAssetStore/数据库会话；未检查ProductLevel/level_status。项目Owner由数据库会话处理，不能替代Studio入口产品等级判断。
- `apps/web/lib/auth.ts` Blob `1d774d82cbe3fd8919125783f417d4663281b5f8` L180-L201、L271-L279：`AuthUser`与`findUserById()`只读取user_id/email/username/roles/status，不读取`current_product_level`或`level_status`。
- `apps/web/app/studio/StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007` L145-L151、L399-L420：`demo=1`使用显式DemoSession与`demoFetch`，刷新从本地DemoSession恢复，不重放/api请求；该隔离Demo入口不是生产权限替代，不应误判为生产绕过。
- 当前仓库未找到实现`current_product_level`/`level_status`的服务端读取Route、Repository或Studio入口授权适配；GitHub代码检索亦无对应实现。
- 现有`/api/auth/me`、`/api/session/me`仅返回认证账户、角色和会话状态；不能作为ProductLevel权威源。

## 4. 独立核验判断

1. **产品/体验设计：完整。** MHKA-02、B3 Studio专属条款、API_TOOL_CONTRACT及SECURITY_ACCESS_CONTRACT已定义产品等级与资源授权的区别；不准入A线补图。
2. **FE：部分实现。** 全局导航和Studio工作台入口存在，Demo隔离明确；生产入口未根据Creator ProductLevel和level_status作一致状态呈现。
3. **BE：部分实现。** `/studio`与项目API有Session守卫，但缺少权威ProductLevel服务端读取及统一准入判断；仅登录不能证明获得Studio Creator能力。
4. **DATA：部分实现。** 旧`public.users.roles`有creator系统角色，但当前应用读取不包含ProductLevel；未定位ProductLevel申请、审核、生效、降级/撤回的权威数据服务或持久化映射。
5. **E2E：NOT_VERIFIED。** 未取得登录/未登录、Reader/Explorer/Creator等级、申请中/撤回、跨项目Owner/Grant下Studio入口与五阶段真实运行日志。
6. **授权原则：** Studio入口至少需要可信当前Session、active Account及权威`current_product_level=creator`且`level_status=active`；每个项目/操作仍须独立校验ProjectMembership/Role、对象Owner、Grant、purpose/scope和权利。Creator ProductLevel不能自动获得所有项目或所有外部资料权限。
7. **实现前置缺口：** 当前没有可被服务端消费的ProductLevel权威数据源。把旧creator系统角色当作ProductLevel，或新建角色/字段/表/Route来绕过缺失，均违反现行合同与授权边界。

## 5. 本批施工准入结论

**`HOLD_PRODUCTLEVEL_AUTHORITY_SOURCE_REQUIRED_NO_NEW_CREATOR_ROLE; KEEP_G229_AND_85_HOLD; KEEP_FORMAL_REVIEWER_PENDING`**

- HOM-013保持第5类工程实现缺陷分类，不重新分类，不准入A线。
- 当前不释放B线Studio入口授权整改施工：缺少权威ProductLevel读取服务/申请审批状态/服务端消费合同；安全合同仍为DESIGN_CANDIDATE_NOT_APPLIED。
- 不以旧`public.users.roles.creator`代替ProductLevel Creator；不新增第二creator角色，不把ProductLevel写入roles数组。
- 不新增数据库列/表、API Route、Migration、RLS/GRANT、项目成员/Grant模型或权限策略；如未来确需物理映射，须先按SECURITY/API/PERSISTENCE合同明确唯一权威来源和专项授权。
- DemoSession继续作为隔离Demo，不向生产网络回落；生产Studio入口不能因Demo可用而判定通过。
- G229保持`G_HOLD_RETAINED`，85历史触发保持`NOT_VERIFIED`；不发起生产行为、请求、事件或Runtime验证。
- 正式独立Reviewer签署与Owner验收仍PENDING；不标记PASS、CAPABILITY_COMPLETE或任何G0—G5 Gate PASS。

## 6. 解除本批HOLD的必要条件

1. 由既有API/SECURITY/PERSISTENCE权威合同明确ProductLevel唯一数据源及其Owner；至少能服务端可信读取`current_product_level`、`level_status`、申请/审核回执、生效/到期/撤回时间。
2. 明确ProductLevel申请、审批、生效、降级、撤回的Actor/Decision/Reason/审计；申请中或待审批不得提前开放Creator能力。
3. `/studio`页面和所有相关`/api/studio/*`在服务端统一执行ProductLevel/AccountStatus检查；不能只隐藏导航或只检查登录。
4. 项目与具体操作继续执行Owner、ProjectMembership/Role、Grant、purpose/scope及对象权利校验；ProductLevel不替代项目授权。
5. 保留旧creator系统角色的独立语义，不将其自动迁移为ProductLevel；若要调整旧角色，另行审计受影响业务与迁移/回退。
6. 完成Reader、Explorer、Creator、申请中、撤回/过期、停用账户、跨Owner/无Grant的正反向服务端测试；Demo路径必须零生产API请求。
7. G229/85生产证据限制、正式Reviewer和适用专业Gate仍须分别按其原条件处理。

## 7. 写入与验证边界

- 本报告为执行方逐项准入核验，不代替正式独立Reviewer、Owner验收或SECURITY/MHKA-05专业签发。
- 本批只读检查当前main代码、迁移文件、B3、MHKA-02、API_TOOL_CONTRACT、SECURITY_ACCESS_CONTRACT及第四步II-2成果；未查询生产数据库，未访问生产运行时，未运行测试，未修改代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/角色/部署。
- 本批纠正策略总表的当前Studio设计定位：`B3-CL-STUDIO-001；B3 V1.42 §3.3、§11.5.11`；专业设计依据定位为`MHKA-02 §13.5；API_TOOL_CONTRACT §10.2；SECURITY_ACCESS_CONTRACT §12.1—§12.3`。保留历史V1.39错误定位字段及第四步历史审查记录，不改B3正文、不重开B3结构审查。
- 本批完成后更新HOM-013步骤1.4四字段及上述当前来源定位字段；报告、策略表、PLAN、AUTHORITY_INDEX、CURRENT及progress分别写入并回读。
- 步骤1.4累计数按已完成准入核验项计数，包含HOLD；本批完成后为32/308。下一项按策略总表原始行序回读，跳过已完成能力，不按ID数字顺序推断。