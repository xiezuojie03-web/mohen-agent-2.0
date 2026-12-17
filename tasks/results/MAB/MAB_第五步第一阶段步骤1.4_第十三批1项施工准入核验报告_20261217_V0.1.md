# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第十三批1项施工准入核验报告

- **能力项：** GL-011｜注册与登录入口
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.74 §4.2第一阶段步骤1.4
- **原始核验基线：** `main` HEAD `5a9b0070bc03d516912118597895e76cf248b065`
- **本轮独立复核基线：** `main` HEAD `bab6bb903e73affe384324bbe360b95aee497947`
- **策略总表基线：** `tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv` Blob `18edafdf16f7ee527bb5ef88bd124dd9817ab166`
- **能力清单来源：** `tasks/results/MAB/STC06_墨痕全平台设计能力完整清单_20261212_V1.0.md`
- **核验边界：** 只读核验与准入登记；不修改B3、专业合同、应用代码/API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、部署、环境变量或费用；不执行注册/登录生产请求，不运行E2E/Live验证，不签发G0—G5 Gate。

## 1. 原始能力要求与前序结论

1. 原始308项能力清单对GL-011的要求是：支持注册、登录及已有账户继续使用的入口；页面需明确输入/输出、加载/空态/错误/禁用状态。
2. 策略总表将GL-011列为第5类“工程实现缺陷，但设计依据完整”，FE/BE/DATA均为部分实现，E2E无法验证；责任主线为B线工程定点整改，不重做设计依据。
3. 步骤1.2第四批代码路径定位报告已将GL-011的登录/注册页面、两个认证API和public.users写入路径定位为当前main直接路径；该路径定位仅证明源码位置，不证明生产配置、真实运行或E2E通过。
4. B3 V1.42 A-04明确账户、ProductLevel、Membership、Grant、Invite应分层，保留现有认证Session；Invite未接受前不授予权限。B3 G-03明确账户入口/导航仅表达可达性，不能替代服务端授权。
5. SECURITY_ACCESS_CONTRACT §12.1—§12.3规定Principal、Account、AccountStatus、ProductLevel及治理角色分离；API_TOOL_CONTRACT §10.2规定ProductLevel机器语义；PERSISTENCE_BINDING_CONTRACT §6.1定义Personal Space对象持久化责任。以上设计合同不证明生产配置、身份权限或数据模型已完整应用。

## 2. 当前main代码核验

### 2.1 FE：登录与注册页面

- `apps/web/app/login/page.tsx` Blob `8b26f1058bb9116f471e3dcdacbfdebd2433078f`：邮箱/密码输入、提交加载、错误反馈、登录成功后刷新；已有忘记密码和注册链接。页面未见独立权限决策或角色授予逻辑。
- `apps/web/app/register/page.tsx` Blob `b01e7295323686645e8ae184ed2be491d9d209eb`：邮箱/用户名/密码输入、提交加载、错误反馈和登录链接；当前表单请求体仅提交`email`、`username`、`password`，没有`invite_code`输入及提交。
- 因此，常规开放注册的表单路径存在；但当服务端注册模式切换为invite时，当前注册表单无法提供API已经支持的邀请码，FE与BE契约存在条件性不一致。

### 2.2 BE：现有认证API

- `apps/web/app/api/auth/login/route.ts` Blob `26028d85a86c432146136206c6c378d3e6727c1c`：检查AUTH_SECRET配置；读取邮箱/密码；对不存在账户与错误密码统一返回invalid_credentials；账户非active返回disabled；密码验证成功后签发HttpOnly会话Cookie。
- `apps/web/app/api/auth/register/route.ts` Blob `db6357b20d3189bafbb3c9ed8915152c767f417c`：已解析`invite_code`及`owner_setup_token`；校验邮箱、用户名、密码和重复邮箱；依据`MOHEN_REGISTRATION_MODE`区分open/invite/closed；invite模式需要有效邀请码，closed模式拒绝注册；普通注册分配member角色，只有匹配Owner邮箱及Owner setup token才进入Owner首次开通分支；随后写入`public.users`并签发HttpOnly Cookie。
- 源码将未设置的`MOHEN_REGISTRATION_MODE`默认解释为open，并有“当前站点未公开、默认open”的注释；本次未读取Vercel/生产环境变量，故不判断当前部署实际模式，也不把源码默认值当作生产配置证据。
- 登录与注册均复用现有认证实现；没有证据要求新增第三身份API或替换Session机制。

### 2.3 DATA、身份与授权边界

- `supabase/migrations/202610291300_users_auth.sql` Blob `f84c7fde2adaf78351f493f3a6292d07adf3c5ac`定义既有`public.users`账户表，包含user_id、email、username、password_hash、roles、status、created_at、updated_at；无需为基础注册/登录重复建账户表。
- 注册Route向既有`public.users`写入账户与角色；本轮未发现全局注册邀请码的独立使用/撤销账或注册事件审计。B3 A-04的Invite属于Project Membership邀请域，B3已记录该领域真实表、definer函数及追加审计回填（2026-12-10），不等于`MOHEN_INVITE_CODE`全局注册门禁。当前forgot/reset-password页面、API及迁移存在，密码恢复流程已实现；不得继续将“缺账户恢复流程”作为GL-011未实现依据。没有明确合同要求前，不新增全局邀请码使用账或注册审计模型。
- Owner setup token属于受控首次开通凭证，不应暴露为普通公开注册表单字段；普通注册不得因此获得creator/operator/reviewer等特权角色。
- 现有登录/注册代码及表结构不证明真实部署数据库角色、RLS/GRANT、生产模式或账户写入审计已经通过。

## 3. 精确差异与施工准入

本项不需要重建登录/注册系统。已存在的登录页面、注册页面、认证API、HttpOnly Session及public.users均应继承。当前可定点准入的B线最小范围为：

**准入结论：`PARTIAL_ADMIT_B_REGISTER_FORM_OPTIONAL_INVITE_CODE_ONLY; HOLD_PRODUCTION_REGISTRATION_MODE_UNVERIFIED`。**

### 3.1 本次准入范围

1. 仅在现有注册页面增加可选邀请码输入，并将非空值作为`invite_code`传给既有`POST /api/auth/register`；不新增API，不改变服务端注册模式判定。
2. 登录页面、登录API、现有Cookie/Session机制及忘记密码入口保持继承，不重复建设。
3. 邀请码输入不得使客户端获知或控制`MOHEN_REGISTRATION_MODE`、`MOHEN_INVITE_CODE`等服务端配置；不把Owner setup token作为普通注册表单字段。
4. 不改变open/invite/closed策略、不调整普通用户角色分配，不新增账户页、身份服务、表、列、Migration、索引或审计模型。

### 3.2 保留HOLD范围

- 当前部署实际`MOHEN_REGISTRATION_MODE`及相关环境配置未核实；不据源码默认值宣称生产开放注册或邀请注册已通过。
- B3 A-04的Invite对象是Project Membership邀请，B3当前已记录真实表/definer函数/追加审计；它不是注册API使用的`MOHEN_INVITE_CODE`全局门禁。GL-011不重建项目Invite域，也不新建全局邀请码使用账或注册审计模型；如Owner后续要求全局注册邀请的单次/多次使用、过期、撤销或审计，须作为独立需求评估。
- 当前部署实际`MOHEN_REGISTRATION_MODE`及`MOHEN_INVITE_CODE`未核实；源码默认open不等于生产配置。登录/注册真实浏览器往返、真实Cookie、数据库持久化、invite/open/closed模式正反测试均未取得本轮执行回执；E2E/Live保持NOT_VERIFIED。
- 不执行任何真实账户创建、登录、禁用、邀请、权限授予、生产配置读取或修改；不改变RLS/GRANT、DB连接身份、Runtime或部署。
- GL-013的ProductLevel决策不是GL-011基础注册/登录入口的直接前置依赖；不得把GL-013的等级语义混入普通账户注册或角色授予。

### 3.3 后续施工验收证据要求

- FE：现有注册表单可选输入邀请码；空值与非空值按约定传给现有API；登录表单和忘记密码入口不回归。
- API：覆盖open模式无邀请码注册、invite模式有效/缺失/错误邀请码、closed模式拒绝；覆盖重复邮箱、非法邮箱、弱密码、缺失AUTH_SECRET、Owner setup隔离及普通用户不得自获特权角色。
- Session：成功注册/登录Cookie保持HttpOnly、SameSite=Lax、根路径及生产Secure要求；disabled/deleted账户和无效凭证按既有失败关闭语义处理。
- DATA：只复用public.users；不因本项增加Schema/Migration；账户写入与必要审计缺口须明确披露，不得伪造已有Invite消费账。
- E2E/Live：在后续获准验证环境，以真实测试账户验证注册、登录、刷新、登出、账户状态及模式分支；生产模式/生产数据不得由隔离测试代替。

## 4. 内部独立复核

- 逐项对照原始能力清单、策略总表GL-011行、步骤1.2第四批路径报告、B3 V1.42 A-04/G-03及Security/API/Persistence合同，未发现需要重做B3或新增并列身份服务的依据。
- FE缺口是邀请码字段未接入现有API，不等于认证API缺失；BE已具备模式分支，不等于当前部署模式已核实。现有忘记/重置密码链路已存在，不应重复建设；B3 A-04项目Invite与全局注册邀请码必须分开。
- 本项仅准入FE注册表单可选邀请码输入，不触及注册模式环境配置、邀请码密钥、Owner首次开通、DB/Schema、RLS/GRANT或生产行为。此为执行方内部复核，不代替正式独立Reviewer签发。
- 准入范围未越过现有API、Schema、RLS/GRANT、Session、生产配置或Owner权责边界。此为执行方内部复核，不代替正式独立Reviewer签发。
- 未运行测试，故不将任何E2E、生产运行或账户生命周期标记为PASS。

## 5. 本批写入与回读

- 本报告只记录GL-011逐项准入结论，不表示B线施工已启动或GL-011能力完成。
- 策略总表只更新GL-011原有39列中的四个步骤1.4登记字段；报告与策略表分别写入、分别回读并核对能力ID、范围、限制和报告定位。
- 步骤1.4累计数按已完成准入核验项计数（包含HOLD/有限准入）；本批完成后由PLAN、AUTHORITY_INDEX、CURRENT及progress同步为15/308，下一项按策略总表原始行序为GL-012。
