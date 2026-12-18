# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百五十一批 STD-R15 研究暂停、继续和补证施工准入核验报告

> 日期：2026-12-18（UTC+8）｜仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`  
> 本报告为准入核验，不表示用户暂停/停止和补证完整Live闭环已实现。

## 一、任务与基线

- 唯一施工依据：PLAN V5.16 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5。
- 起始main HEAD：`69a9370e873d75b6bfd7de05dc379a2c424e307d`。
- 能力：`STD-R15｜研究暂停、继续和补证`；原始策略表上一项STD-D08已完成，本项第151批；下一项`STD-R16｜研究成果保存`。
- 计数：170/308 → 171/308。

## 二、设计依据

- B3 V1.42：B3-CL-STUDIO-001、B3-CL-ACC-001；§11.5.11.1—§11.5.11.7、§13.6；AGENT_CONTRACT、AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT、API_TOOL_CONTRACT §10.4、DATA_CONTRACT、SECURITY_ACCESS_CONTRACT §12、PERSISTENCE_BINDING_CONTRACT、KALC。
- B3明确用户可继续研究、补充来源、暂停/停止、恢复；动作必须有真实事件、对象版本、回执和下一步；不确定Provider/费用/回执必须先对账，不能自动重跑。
- 本项不需要A线设计补充；按既有B3和专业合同定点整改。

## 三、当前工程事实

### FE｜部分实现

- `StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007` L1919-L1929在`currentResearch.status === "hold"`时提供“继续研究”及受限的“补跑一次问题理解”；L1995-L2001提供返回研究补证的阶段入口。
- L292-L350恢复项目/任务时会回读任务状态和Project归属，不自动重发模型请求。
- 研究工作面明确显示“暂停／停止研究：本工作面没有独立的暂停/停止入口”；当前将`status=hold`统一显示为“研究暂停”，未区分用户主动暂停与预算、来源、资格、回执不确定等系统HOLD。
- UI没有完整的新增证据AssetRevision入口、补证原因/来源版本展示、补证前后研究结论对照。

### BE｜受控续跑已实现，暂停/停止与补证编排部分缺失

- `GET /api/studio/research-tasks/[id]/status` Blob `1f46a2efbd5b45e49bdc5ab61ef4ff535824a545`提供真实状态/Checkpoint回读。
- `POST /api/studio/research-tasks/[id]/resume` Blob `888a91a9211c00ef780db2b4dc89206d20c937a9`只允许HOLD任务续跑，要求登录；拒绝客户端增加预算；对问题理解补跑有一次性、严格条件。
- `resumeResearchTask()`位于`studio-research.ts` Blob `f0cdf9f3537be2b035af1b469ffbae58a1333a29` L582-L718：校验Checkpoint、已花预算、未结算工具/回执、Project/Owner、当前前置条件和CAS；不确定执行或Receipt不确定时返回reconciliation_required；通过后追加`resumed`事件，避免重复执行已完成步骤。
- `POST /api/studio/research-tasks/[id]/messages` Blob `f819957deaecf0d95a1d51b65f948a7c112631d1`调用`appendResearchMessage`，仅对done任务追加追问并重跑runResearch；它不是新证据AssetRevision，也不等于补证材料接入。
- `source-selection` Blob `5492cf19038b3b5a618d5d7365c1377749fa3685`与`source-acquisition` Blob `90e94d2fd76f710405320df3777cde20e2d91e6c`具备来源候选选择/特定Provider获取；不支持的载体仍失败关闭。
- `materials/route.ts` Blob `8ddf2bd68e8b8e53366e32b55947a5e0199515c9`仅GET已保存材料，无POST补证入口。未发现独立用户pause/stop Route。

### DATA｜底座存在，用户控制和补证关系未建成

- `public.research_tasks`/`public.research_events`迁移Blob `1facb2b48a7bc5c22eb72acd17d32f5f6e930d60`持久化Checkpoint和事件；状态枚举只有created/running/hold/done，没有paused/failed/cancelled。
- `research_events`由任务事件追加，Checkpoint保留budgetSpent/reserved/ceiling、holdReason、holdAt、missingRequirements、研究结果和Project上下文。
- `studio.asset_revisions`现有资产库支持origin_task_id、origin_task_snapshot、source_refs、dependency_refs和不可变Revision；`POST /api/studio/assets`可保存项目资产，但没有接入研究补证操作/原结论失效重算链。
- 当前`hold`承载系统前置阻断、预算、执行不确定、回执不确定等不同原因；没有单独的用户暂停/停止语义和补证AssetRevision到原研究结论的版本关联。

### E2E｜无法验证

- `tests/integration/research-resume.integration.ts` Blob `747c321a2af84364880330a842f266bdafb9f380`覆盖预算不被客户端扩大、并发续跑单一胜者、degraded结果保持HOLD和resumed事件。
- `tests/unit/studio-research-read.test.ts`及`tests/unit/studio-research-settled-step.test.ts`存在相关测试源码；本批未运行。
- 未取得真实Owner登录态下用户暂停、用户停止、系统HOLD区分、补充新AssetRevision、补证前后结果比较、恢复/刷新/失败对账的执行回执；保持NOT_VERIFIED。

## 四、施工准入结论

**准入B线FE/BE/DATA定点整改；保留现有研究任务和安全续跑引擎，不新建任务系统。**

1. **状态区分：** 现有status=hold继续承载系统HOLD；在Checkpoint中区分`user_paused`、`user_stopped`与`prerequisite_hold/budget_hold/execution_uncertain/receipt_uncertain`等原因。追加user_paused/user_stopped/user_resumed事件，记录服务端Actor、时间、原因、当前Checkpoint和下一合法动作。
2. **暂停/停止入口：** Studio增加明确的暂停/停止动作及二次确认；停止后不可直接resume，恢复需重新由用户发起新任务或按B3允许路径重开；系统HOLD不得被用户按钮解除。
3. **补证接入：** 复用`studio.asset_revisions`创建新证据/资料Revision，要求origin_task_id、origin_task_snapshot、Source/SourceVersion、source_refs、dependency_refs、rights和用途；把新Revision引用写入原task checkpoint并追加research_events。
4. **原结论重验：** 补证后标记受影响结论/缺口为待重验，保留旧结论和旧材料版本；重新运行只针对未完成步骤，不重复已完成或已结算步骤；输出补证前后变化与证据关系。
5. **安全续跑：** 保留现有resumeResearchTask预算、Checkpoint、Receipt对账、Project/Owner和CAS规则；execution_uncertain/receipt_uncertain先对账，不能点击继续绕过。
6. **来源适配边界：** source-selection/acquisition继续只处理已支持Provider；其他来源显示明确HOLD，不以候选线索或自由文本冒充已取得原件。
7. **U1边界：** 补证若改变证据充分性，必须重新展示缺口/证据摘要并由用户重新确认U1；旧U1不自动覆盖新增证据。

## 五、不准入与限制

- 不新增ResearchTask系统、状态列、Schema、Migration或第二事件账本；复用Checkpoint、ResearchEvent、AssetRevision。
- 不把所有HOLD显示成用户主动暂停；不允许用户暂停覆盖系统HOLD，不确定费用/回执不得自动重跑。
- 不把追加追问、来源候选选择、Watch继续观看或创建普通Asset当作完整补证闭环。
- 不删除或覆盖旧研究结论、旧材料Revision；不自动确认U1、不自动签发G0-G5。
- 本批不运行测试、生产查询/写入、Gate、Runtime、Provider或部署；85 NOT_VERIFIED、G229 G_HOLD_RETAINED及其他HOLD/DEFER继续。

## 六、本批记录与下一项

- 本批只读准入核验；未修改源码、Migration、数据库、权限或研究任务状态。
- 准入状态：`ADMIT_B_LINE_PAUSE_STOP_AND_EVIDENCE_SUPPLEMENT_WORKFLOW_REUSE_CHECKPOINT_EVENTS_ASSET_REVISIONS; NO_NEW_TASK_SYSTEM; KEEP_E2E_NOT_VERIFIED; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- 计数：171/308。
- 下一项：`STD-R16｜研究成果保存`（唯一策略表原始顺序）。
- 报告路径：`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百五十一批1项施工准入核验报告_20261218_V0.1.md`。
