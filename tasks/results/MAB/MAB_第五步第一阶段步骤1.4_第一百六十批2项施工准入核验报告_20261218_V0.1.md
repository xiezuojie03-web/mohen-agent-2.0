# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百六十批 ADM-018/021 两项施工准入核验报告

> 日期：2026-12-18（UTC+8）｜仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
> 两项属于同一身份/权限治理域，复用Account/Principal/Session/Membership/Grant/Invite/AccessRequest/AccessEvent证据源；按能力ID分别裁决。

## 一、任务与基线

- 唯一施工依据：PLAN V5.25 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5。
- 起始main HEAD：`34ff81845e55fd6f2f6bb253a7361c53e89661e9`。
- 能力：ADM-018｜用户与权限治理；ADM-021｜角色与授权管理。
- 计数：191/308 → 193/308。
- 分类来源：`MAB_第四步全平台补充_第二批A_权限安全能力映射与审查明细_20261214_V1.0.md#L103-L104`，Blob `1ab3ecf8dfa84a05448890d33ce230ac288ac54b`。
- 共享工程来源：AdminWorkbench Blob `ec6ff6b5bdac92bdab8c5a3023021f30188b2586`；/api/admin/users Blob `4131fd45574a4e91d9c8c84fc8696cc11ab27d98`；/api/admin/access-governance Blob `6554733091dda93908a6226344f96dd581950d22`；admin-access-governance Blob `69d654e71795ef93885436f5cdea6a91849554fe`；Principal mapping migration Blob `713fe193bf68f0d8e97a6c0895ff4c3200d716f7`；Admin access governance migration Blob `0a4ab07f33e5a98df4e7402c0b182239c1939979`。迁移文件存在不证明生产已应用。

## 二、ADM-018｜用户与权限治理

- **分类：** 第6类生产证据HOLD，暂不能完成判定。
- **FE：部分实现。** AdminWorkbench提供账户搜索/分类/状态/启停及Membership/Grant/Invite/AccessRequest/审计；Principal在该工作面明确NOT_CONNECTED，UserLevel仅读取已有字段且无变更入口。
- **BE：部分实现。** /api/admin/users列出账户；/api/admin/access-governance提供Membership/Grant/Invite/AccessRequest读取、验证、决定、撤销和邀请接受；Principal身份映射与UserLevel治理未在Admin工作面接通。
- **DATA：部分实现。** Account/Session、Principal、Membership、GovernanceGrant、Invite、AccessRequest、AccessEvent分别有数据真源；Admin页面未读取Principal，等级/能力范围申请和变更记录不完整。
- **E2E：无法验证。** 未取得真实生产部署中用户主体、Principal/Account/Session、角色/Grant、请求/撤权与业务回执的完整链路。
- **结论：** `KEEP_PRODUCTION_EVIDENCE_HOLD_NO_NEW_TASK`。当前不准入A/B，不新增代码/Schema/Migration任务；等待真实生产身份映射和授权回执。

## 三、ADM-021｜角色与授权管理

- **分类：** 第6类生产证据HOLD，暂不能完成判定。
- **FE：部分实现。** AccessGovernance提供Membership/Grant/Invite/AccessRequest查看、邀请创建、请求核验/批准/拒绝、撤销Membership/Grant/Invite；用户列表可启停账号，但全局角色授予/变更与权限范围矩阵不完整。
- **BE：部分实现。** /api/admin/access-governance支持membership/grant/invite/access-request受控读写、版本校验、幂等及审计；/api/admin/users只读账户；未见角色授予/变更API和Principal/Account映射治理API。
- **DATA：部分实现。** identity Membership/GovernanceGrant/Invite/AccessRequest/AccessEvent与Account roles分别持久化；Principal/Account mapping另有identity表，但Admin未接入完整角色变更与权限范围审计。
- **E2E：无法验证。** 未取得真实生产角色授予/变更/撤销、权限范围核验、访问请求批准及会话授权失效的完整回执。
- **结论：** `KEEP_PRODUCTION_EVIDENCE_HOLD_NO_NEW_TASK`。当前不准入A/B，不新增代码/Schema/Migration任务；不得将Account角色、Principal身份、ProjectMembership和GovernanceGrant合并为一个权限概念。

## 四、生产证据解除条件

只有真实Production来源可逐项关联能力ID、自然人Principal、Account、Session、岗位/角色、项目范围、Grant、Invite/AccessRequest、HTTP请求响应、持久化前后状态、撤权/失败关闭及终态业务Receipt，并由适用责任方核验后才可解除HOLD。失败或证据仍不可取得则继续HOLD并记录限制。隔离库、代码路径或迁移文件存在不等于生产PASS。

## 五、本批统一限制与下一项

- 本批只读准入核验；未执行生产DB/权限/Storage/Runtime/Provider/费用/部署操作，未运行测试。
- 不制造身份样本，不按email猜测Principal，不将Account角色等同自然人身份。
- 85项历史触发继续NOT_VERIFIED；G229继续G_HOLD_RETAINED；79项关系既有限制及E00待核实继续。
- 计数：193/308。
- 下一项：`ADM-026`，按唯一策略总表原始行序继续。
- 报告路径：`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百六十批2项施工准入核验报告_20261218_V0.1.md`。
