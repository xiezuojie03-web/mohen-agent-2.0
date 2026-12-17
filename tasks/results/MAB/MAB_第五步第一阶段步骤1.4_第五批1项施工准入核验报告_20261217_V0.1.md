# MAB第五步第一阶段步骤1.4｜第五批1项逐项施工准入核验报告

版本：V0.1｜日期：2026-12-17（UTC+8）
执行依据：唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.65 §4.2第一阶段步骤1.4
仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
本批范围：按唯一策略总表原行序，仅核验GL-009｜通知异常恢复（1/308）；下一项严格按原行序继承。

## 1. 核验目标与边界

核验未登录/Session失效与通知服务不可用的错误区分、通知面板错误状态、用户可执行的恢复路径、当前main代码和既有E2E证据。DATA为不适用，不新增异常持久化对象。

本轮仅作施工准入判断，不执行代码整改，不修改API、Repository、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。

## 2. 专业合同核验

- **产品体验合同§10.2：** NotificationCenter状态包括CLOSED、LOADING、READY、EMPTY、ERROR_RETRYABLE、AUTH_REQUIRED；Session失效时不得展示缓存私有通知或旧未读数。
- **产品体验合同§10.3：** 通知入口必须有可访问名称和键盘焦点；面板与账户菜单共享焦点管理；关闭/重新打开不得复用不合法的旧私有状态。
- **API_TOOL_CONTRACT §11.2—§11.3：** 未登录/会话过期返回AUTH_REQUIRED；通知面板须区分ERROR_RETRYABLE与AUTH_REQUIRED；服务端失败关闭，不得以模糊成功响应伪装完成。
- **SECURITY_ACCESS_CONTRACT §13.2：** Session失效、登出或账户切换后不得复用其他账户通知/未读数；跨账户读取必须拒绝。
- **PERSISTENCE_BINDING_CONTRACT §7：** 异常/重试属于请求级状态，不需要新增通知真源或持久化异常对象；私有通知缓存不能成为权限依据。

合同没有要求必须在通知面板内部新增一个独立“重试”按钮，也没有要求为此能力新增故障ID、依赖状态诊断或持久化恢复进度；不得把策略表中的建议性差异描述升级为专业合同硬要求。

## 3. 当前main代码核验

- **GlobalNav：** 当前状态枚举为idle/loading/ready/auth_required/error。
  - Session不存在/失效时走auth_required，清除user、notifications和notificationUnreadCount。
  - 通知GET返回401时同样清除私有通知和未读数，状态设为auth_required。
  - 其他HTTP失败或网络异常进入error，清空通知与未读数。
  - UI分别显示“请先登录后查看通知”与“通知暂不可用，请重新打开查看”，并通过关闭后重新打开通知入口重新发起请求。
- **API Route：** `authenticatedSession()`无有效Session时返回401；`unavailable()`统一返回503及`notification_service_unavailable`；GET/PATCH分别捕获服务异常并返回503，不把失败伪装为成功空列表。
- **DATA：** 本项为不适用；异常/重试是请求级状态，通知数据仍由既有`public.notifications`管理，不新增异常状态表或持久化对象。
- **当前代码路径：** GlobalNav Blob `445599b78908d0cf774965cbf38b7e2e8548e3f5`；通知API Route Blob `659a79f3814ea203fdfd736d00e601f2168470ce`；H1/H2 E2E文件Blob `72077917aea8fd44d34c12107f0a6702db7bb60a`。

## 4. 真实测试证据与未覆盖范围

- H1/H2已有真实隔离PG17/Next.js/Chromium测试运行：主CI 47089622097、隔离PG17 47089622216、HTTP/Chromium 47089622117均success。
- H2真实双用户测试覆盖未登录/禁用账户401、本人隔离、跨用户拒绝、Receipt触发、已读生命周期、GlobalNav账户切换。
- H2没有通知服务503故障注入后恢复的专门场景；当前E2E文件也未发现模拟GET/PATCH 503、恢复服务后重新打开面板成功的实际运行记录。
- H2之后node-pg-client远端连接池配置发生变化，当前main尚未重跑H2完整回归。旧H2成功不能直接等同当前main 503恢复回归PASS。
- 生产notifications当时为0行；生产Receipt通知事件和生产托管浏览器验证未执行。不得宣称生产错误恢复已通过。
- 因此E2E状态继续NOT_VERIFIED；这是验证缺口，不等同于工程未实现。

## 5. 差异与准入判断

原策略表将FE/BE标为部分实现，列出的差异包括“没有面板内明确重试按钮、故障原因/恢复进度说明及503故障注入E2E”。本轮按现行专业合同重新核验后：

1. 401与503已在API和前端分别映射为AUTH_REQUIRED与ERROR_RETRYABLE语义；
2. 当前UI已给出“重新打开查看”的恢复提示，关闭后重新打开会重新请求；这满足合同定义的可重试状态，不因没有独立面板内按钮就构成合同违约；
3. API返回明确的503及`notification_service_unavailable`原因；现行API/UX合同未要求为该能力新增故障ID、依赖诊断或持久化恢复进度；
4. 503故障注入及恢复E2E缺失属于验证待办，不足以推断当前FE/BE未实现。

**准入结论：`INHERIT_NO_NEW_TASK`。不新增A/B/C代码施工任务。** 继承现有401/503区分、错误状态和重新打开重试路径；将当前main上的503故障注入—恢复隔离测试作为最终验收前置，不新增重试按钮、诊断字段、API或DATA对象。

## 6. 保留限制

- 当前main H2回归尚未重新执行；503故障注入恢复测试未运行；E2E保持NOT_VERIFIED。
- G229保持`G_HOLD_RETAINED`；E00依赖待核实；正式独立Reviewer签署待办。
- 生产notifications为0行，生产Receipt通知事件未运行；不宣称生产错误恢复PASS。
- 不新增A/B/C代码任务，不修改API、Repository、Schema/Migration、RLS/GRANT、Runtime、生产数据或部署；不标记CAPABILITY_COMPLETE。

## 7. 本批结论与下一项

| 能力ID | 准入结论 | 处理 |
|---|---|---|
| GL-009 | INHERIT_NO_NEW_TASK | 不新增代码施工；继承现有401/503区分及重新打开重试路径；当前main 503故障注入恢复测试作为最终验收前置 |

本批完成核验 **1/308**；步骤1.4累计 **7/308**。本项未标记CAPABILITY_COMPLETE或生产PASS，未执行A/B/C实际施工。

**下一项：** 按策略总表原行序进入GL-013｜个人等级与申请；不得因GL-009完成核验而跳过GL-010—GL-012以外的原行序记录，后续均以唯一策略总表实际顺序为准。
