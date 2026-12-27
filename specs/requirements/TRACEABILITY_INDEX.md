# 墨痕 K3 需求与工程证据追溯

> **2026-12-27 A18现行入口校准：** 旧K3迁移、MHKA未激活、历史五图缺件及旧技术状态仅作为当时记录；当前正式设计由MHKA-00—05、现行专业合同、Owner签收的R4适用范围、SAD V2.1及B3 V1.83承接。下列原85/152输入账不替代体验权威，不据旧状态扩增设计缺口，不表示当前工程或生产已通过。

Owner于2026-10-31批准按增量施工计划实施。当前为本地工程迁移，未激活MHKA、未更新生产权限或部署。原AGENTS路由继续有效。


> **UI设计权威边界校正（2026-12-03）**：`u07-action-contracts.csv`是62个模块/152个动作的机器可追溯需求账，定义动作、目标组件、事件/handler证据和验收边界；它**不是**五图视觉设计规范，不包含可替代完整UI图纸的页面构图、视觉Token、布局、响应式视觉规则或逐状态设计稿。`apps/web/app/five-ui.css`是工程实现样式文件，不是设计权威。历史M0/E1报告提及的U07 V4交付候选包不是当前main中的可回读设计规范。当前MHKA-02 §11引用的`UI_五图前端施工规范_V1.0`仍为`UNRESOLVED_REFERENCE / HOLD`；不得把U07动作账、CSS实现、历史验收报告或CEI研究成果当作其替代件。

## 唯一需求输入

- `api-route-contracts.csv`：85个候选API的请求、响应、权限、事务和正反测试要求。
- `u07-action-contracts.csv`：五图62模块、152动作及真实/目标handler证据边界。
- 输入包：`MoHen_Codex_K3_增量设计迁移输入包_20261031.zip`，两个CSV与包内同名repo_target文件字节一致；输入不是实现回执。
- 保留API既有成功wire与逐ID明确例外，不以通用HTTP/字段模板覆盖已证行为。

## 状态与检查

执行 `node scripts/guards/check-k3-traceability.mjs` 核验身份唯一、覆盖、源码路径和设计handler证据；这不是85API或152动作运行验收。

四种证明分别维护：设计要求、源码可定位、隔离测试、真实投运。表中的 `ENGINEERING_NOT_RUN` 必须在对应运行证据产生后才能变更；不能因目标handler已命名而报已实现。

57字段和104项设计处置的输入身份、支持文件及批次状态见 `tasks/implementation/K3/README.md`。真实执行回执见 `tasks/results/` 对应K3报告；不把审查矩阵复制成第二套API或动作规范。

## 保留阻断

MHKA-00包内正文与K4审查指纹不一致，正式激活等待审定；H1/H2/H3正式原文和完整442/41验收原表尚缺。其余安全与原位工程整改继续；专业方法和完整产品准出不能凭摘要签发。

## 2026-11-01 创作投稿合同的最小兼容增量

原85条输入账及历史source blob保留，不以本节重算ID。API-080与既有`/api/works/:id/submit`继续接受已验证的无正文调用，服务端只解析一次最新修订后精确提交该修订；新Studio客户端显式传`revision_id`。原成功`ok:true`保留，增补`work_id/revision_id/status:'submitted'`回执。指定修订不可提交为409，正文非法为400，存储不可用为503；不能零更新后恒返成功。创建作品原`work_id`成功字段保留，增补实际初始`revision_id`。

这是已批准创作正确性目标下的技术修复，不引入新的公开发布动作。测试见`tests/unit/publication-submission.test.ts`、`submission-routes.test.ts`、`tests/integration/submission-revisions.integration.ts`和既有五图E2E增量；隔离与真实投运证据仍分账。不得将这些用例通过提升为全部创作或知识资格验收完成。

独立审查后的创建正确性补充：`/api/works`支持可选`creation_id`。新Studio在同一草稿重试时复用该ID；作品与初始修订由同一SQL原子创建并直接返回身份。已有ID仅在Owner、初始标题和内容匹配时幂等返回，冲突为409；原调用方省略该字段仍由服务端生成身份。等待回执期间禁止改变待交草稿；完整跨刷新恢复仍属后续Studio任务，不将当前挂载会话的幂等重试冒称跨设备恢复。

## A18现行系统设计—工程—真实验收追溯

系统级施工依据 `specs/SYSTEM_RUNTIME_ARCHITECTURE.md`，现行B3、直接适用专业合同、唯一308策略表a18_字段、原40WP/Batch工程依据。A18 W1—W5实际设计增量、W6原现行策略/19业务卡及独立终核见唯一综合报告§12；原85 API和152动作CSV与A16原records逐ID集合全等，既有独立历史证据留原件，非真实运行通过。精确联查及真实执行层级见 `tasks/results/MAB/STC-06/Batch-20.md` 现行末节，Personal旧五面动作账无专门行按现行P类/真实接口及能力另核。不新增第二需求账，不用新空表代替原日志；当前仅文档、工程依据准出，实际本地整改/生产及Owner签收后置；主CI --list仅规格解析，真实隔离HTTP/浏览器和获准生产同源普通用户旅程分开裁定。
