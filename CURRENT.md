# CURRENT｜墨痕 2.0 当前工程状态

更新时间：2026-12-21（UTC+8）
核验基线：main HEAD f28384dd78aee0da82a6726db2cbf609492f181b；MAB第五步第二阶段G1—G7全局核对完成；2026-12-21完成第三阶段启动资格核验，但独立Reviewer未确认，第三阶段保持NOT_STARTED。
本文件只镜像状态，不定义施工范围、顺序、准入/准出或授权；冲突时以PLAN V6.21、成果标准V1.3及正式工作包成果为准。

## 当前权威文件
- 唯一施工计划：`tasks/implementation/MAB/PLAN.md` V6.21。
- MAB第五步成果标准：`tasks/implementation/MAB/MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md` V1.3。
- 执行协议：`tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` V0.8。
- G1—G7共享工程对象映射：CP-5正文V2.1。
- B3唯一工程施工图册：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，当前正文V1.69。
- 308项唯一能力策略表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`。
- G1/G2准出矩阵：正文V2.3；组级审查报告正文V0.4。
- 第二阶段全局核对报告：`tasks/results/MAB/MAB_第五步第二阶段G1-G7全局证据限制汇总与跨组完整性核对报告_20261221_V0.1.md`（当前正文V0.3）。

## MAB第五步当前阶段
- 第一阶段：已正式收口，PASS_WITH_LIMITATIONS。
- 第二阶段：已完成，整体结论PASS_WITH_LIMITATIONS。
- G1/G2：11/11工作包完成。
- G3：5/5工作包完成。
- G4：6/6工作包完成。
- G5：5/5工作包完成。
- G6：7/7工作包完成。
- G7：6/6工作包完成。
- 合计：40/40工作包均为READY_WITH_LIMITATIONS；工作包级HOLD=0。
- 308项能力母集：308行、308个唯一ID、无重复；七类分类合计36/3/0/39/177/15/38，未新增、删减或重编号能力。
- 第二阶段全局证据限制、跨组共享对象、能力交叉引用、责任/依赖及验收判据已完成核对；执行方全局报告为PASS_WITH_LIMITATIONS。

## 当前唯一断点
**第三阶段尚未启动；启动门当前为BLOCKED。** Owner已授权启动，但截至本次核验，未找到可确认的具名独立Reviewer、职责分离证明、审查授权、完整证据访问确认及签署责任安排。详见 `tasks/results/MAB/MAB_第五步第三阶段启动资格核验记录_20261221_V0.1.md`。不得由第二阶段编制责任人自审，也不得由ChatGPT代签。

解除阻断前须完成：具名指定Reviewer并确认接受任命；核验其与第二阶段成果编制/修改责任分离；确认审查权限和G1—G7完整只读证据访问；明确审查意见签署主体及责任归属。

Reviewer资格核验通过后，才按PLAN V6.21 §4.2依序执行：
1. 3.1 设计增量独立复核；
2. 3.2 工程整改依据独立复核；
3. 3.3 跨能力/共享落点双向追溯；
4. 3.4 一次性交付包收口。

本轮只完成启动门核验，不是第三阶段实质审查；未对40个工作包作独立裁定。不得宣布第三阶段完成或向STC正式交付；不得提前分批交付、派工或施工。

## 必须保留的全局证据限制
- Migration：main 126个SQL文件、生产ledger 50条；精确版本匹配19、file-only 107、ledger-only 31；七个重点M5 Migration及三份Personal Migration来源仍未闭合。禁止据此自动补登记、重跑或回滚。
- 身份与授权：Principal映射4/11、Project Owner映射31/35、Membership/GovernanceGrant等生产记录为0；旧roles[]与Operator跨Owner旁路、过期Gate凭证限制继续保留。
- RLS/函数ACL：五张目标Studio表RLS/FORCE关闭；目标SECURITY DEFINER函数ACL及可信DB Actor绑定仍需后续定点整改和验证。不得把PUBLIC EXECUTE直接推断为匿名可访问。
- Storage：97条private_originals中91条verified，仅8条匹配Bucket对象key与size，83条无对象匹配；SHA、异盘备份、Restore Point和完整Storage恢复未验证。
- Runtime：Producer/Worker/Gate角色定义已分离，但无mohen_%活动Session；Cloud Executor父控制面最小写权限未建立，真实运行态NOT_VERIFIED。
- Vercel：最后READY CLI源包6515项，仅返回500项；至少52个.secrets、2个.env、321个.secrets/tmp未返回文件及本地原件/数据库/备份目录进入源包。公开HTTP可达性NOT_VERIFIED；部署源包安全子状态HOLD。
- 工作面限制：G1历史封套隔离；G3 Live撤权/消费E2E未验证；G4 GL-005生产证据HOLD；G5 H-13/X-01、H-10/H-12、H-18及EXP-031传播限制；G6 XWK-014证据HOLD及MOH-005/PER-022/PER-023待Owner接受的提案。
- 上述限制按具体能力、对象、动作及下游依赖生效，不自动阻断无关范围，也不构成MAB工作包级HOLD。

## Owner待决事项
- MOH-005：个人偏好默认值、作用范围及同步规则。
- PER-022/PER-023：个人数据导出/删除范围、交付与保留期限、LegalHold及备份清理规则。
- 接受前不准入相应工程/生产动作。技术事项由专业责任方判断，不转交Owner替代专业判断。

## CI与生产部署（最近可回读记录）
- 最近已记录workflow run 50611198364：MHKA工程权威路由Guard失败（NO_CROSS_TOOL_AUTHORITY及PLAN_RUNTIME_SCOPE_MISSING）；Typecheck/Tests/Build均跳过，不得标记通过。
- 最近可回读的生产域名别名指向2026-12-11 READY部署commit 7c301d1496083bfec0f6b0be48b0950047ce1bb1；当前main与该部署commit不同。本轮未部署、未修改环境变量或生产配置。

## 执行边界
本轮G7-02定点纠偏、B3六包继承核对及状态同步仅修改正式文档与状态镜像；未修改业务代码、API、Schema/Migration、RLS/GRANT、Storage对象、生产数据、Runtime、环境变量、Secret或部署；未启动第三阶段；未创建STC任务号；未向STC提前交付、派工或施工。
