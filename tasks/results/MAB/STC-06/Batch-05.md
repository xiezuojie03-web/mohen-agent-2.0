# 05｜Studio 委托、启动与知识缺口

STC-03。00 后处理委托。任务读取与恢复依赖 01，真实执行身份依赖 02。沿用同一 Project/Root。STD-002/003/004 继承项目入口、阶段和舞台导航，只验证关联路径。

**依赖与并行**　委托编辑可独立。真实启动依赖01/02与04公共接口，材料由06提供。

**主责能力（17）**　AST-001 STD-001 STD-002 STD-003 STD-004 STD-006 STD-007 STD-B01 STD-B02 STD-B04 STD-B05 STD-B06 STD-R01 STD-R04 STD-R05 STD-R06 STD-R14

**[已有实现与余项](README.md#reuse)**　沿用当前项目、Studio确认启动、任务查询与预算对账。先回读余额与旧任务，不再创建同一委托或重复扣费。缺口按实际确认、恢复或下游资格分开。

**整卡准出**　Studio接入本人项目。验证自然语言澄清、结构化范围、知识缺口、预算、明确U0、单次启动、事件回读和断点恢复。未确认、改约束与重试分别验证。 未知费用或运行结果先对账。仅登记前明确拒绝可释放。不得重复启动或借旧确认。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

- **预算不变量（05）。** studio-research.ts 首次拒绝和遗留对账共用明确登记前拒绝判据。核验同任务、调用、工具、阶段和终态，排除已登记、结算及并发变化。空 run_id 加 hold 不足以释放。超时、production_start_uncertain、登记或回执不明、畸形标识保持预留并查证。验证零费与有费、明确拒绝只释放一次、重复/并发对账、已结算与未知不释放，核对余额和审计一致。

## WP-G1-03 · REV-G1-03-01

<a id="wp-g1-03-scope"></a>

**施工承接**　主核 12 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜STD-001 STD-002 STD-003 STD-004
- 核补充范围｜STD-007
- 定点整改｜AST-001 STD-006 STD-B01 STD-B02 STD-B04 STD-B05 STD-B06

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- STD-001 STD-002 STD-003 STD-004 STD-006 STD-007｜S-01/02，固定本人项目和Root，在五阶段切换只保留一座舞台与一个Host。重开读回真实进展，错项目拒读。04供适配合同。
- STD-B02 STD-B05 AST-001｜S-01，追问只补缺失字段，确认绑定不可变委托版本。编辑后旧确认失效，重放同次确认不多建委托资产。

**原整改与关联范围**　STD-B01 STD-B04 STD-B06

- 依据见 B3 S-01@1365+6431/S-02@1375+6444、§11.5.3。
- 定位 `apps/web/app/studio/StudioWorkbench.tsx` → `apps/web/app/api/studio/research-tasks/route.ts` → `apps/web/lib/studio-research.ts` → `supabase/migrations/202610280920_research_tasks.sql`
- 搜索 `createResearchTask` L122。
- 回归原缺陷，防止本地文字提前确认和研究在回执前启动。让结构化 Brief、约束和精确修订进入请求指纹与快照。用户明确提交并取得持久化 U0 回执后才启动研究。
- **验收**　刷新可回读同一 Brief/Task，重复点击只启动一次，改约束使旧确认失效。拒绝、超时或未确认均不得启动。
- [整改原件](../MAB_第五步第二阶段WP-G1-03本阶段必做事项复核与第三批闭环报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-03_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G1-06

<a id="wp-g1-06-scope"></a>

**施工承接**　主核 5 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 定点整改｜STD-R01 STD-R04 STD-R05 STD-R06 STD-R14

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- STD-R04 STD-R05 STD-R06｜S-03/M5-02，按缺口回读研究计划、内外协作边界、阶段与任务事件。拒绝外发时不调用外部服务；断线重连后不得重复扣费。R04的节点回执不授权外部执行；R06状态归一只限既有任务与事件。

**原整改与关联范围**　STD-R01 STD-R14

- 依据见 B3 S-03@1385+6457、M5-01@6717。
- 定位 `apps/web/lib/mohen-agent/knowledge-routing.mjs` → `apps/web/lib/mohen-agent/retrieve.ts` → `apps/web/lib/mohen-agent/retrieve-formal.ts` → `apps/web/app/api/studio/research-read/route.ts` → `apps/web/lib/studio-research-read.ts`
- 搜索 `planStudioKnowledgeRoute` L12。
- 补独立只读检索及结构化缺口投影。区分合格 G5/L5 与 Owner/Project 范围 G0—G4，复用路由、事件和检查点。
- **验收**　命中合格版本可追溯且不重复生产。缺口显示阶段、原因和下一动作。越权不泄露命中，跨 Project 低层复用未证保持受限。
- [整改原件](../MAB_第五步第二阶段WP-G1-06本阶段必做事项复核与第六批闭环报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-06_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-02。
