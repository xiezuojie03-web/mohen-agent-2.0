# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百四十五批 STD-R14 研究缺口识别施工准入核验报告

> 日期：2026-12-18（UTC+8）  
> 仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`  
> 本报告为施工准入核验，不表示缺口已实际补齐或真实研究E2E已通过。

## 一、任务与基线

- **唯一施工依据：** PLAN V5.10 §4.2第一阶段步骤1.4。
- **执行协议：** `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` V0.5。
- **起始main HEAD：** `28f38b4bca9ab82edae6bec4c9241c41c39486ac`。
- **能力：** `STD-R14｜研究缺口识别`；策略总表原始行序上一项STD-R13已完成，本项为第145批；下一项`STD-I09｜认识方向选择`。
- **计数：** 164/308 → 165/308。
- **批次组织：** 单项核验。缺口涉及证据覆盖、来源发现、权利、资格、风险护栏、任务阻断与用户U1判断，需独立核定各类缺口的来源及关闭条件，不能把简单列表渲染等同缺口管理。

## 二、设计依据与继承边界

- **B3稳定条款：** `B3-CL-STUDIO-001`、`B3-CL-ACC-001`；B3 V1.42 §11.5.11.3（B研究阶段）、§11.5.11.4（研究阶段能力映射）、§11.5.11.5（原设计差距矩阵）、§11.5.11.7（施工顺序/验收要求）。
- **B3研究舞台要求：** 展示真实研究过程、来源获取、材料阅读、证据形成、缺口/争议与权利边界；研究事件按真实时间排序；证据关系区分支持、反证、关联、待核；缺口与争议单独成组。用户可决定继续研究、补充来源、暂停/停止或明确接受当前证据边界进入认识。
- **U1边界：** 用户接受当前证据边界必须明确确认，并看到本次接受的证据/缺口摘要；生成方案不是U1确认。U1接受未解决缺口不等于缺口被关闭，更不能覆盖权利、权限或专业Gate的HOLD。
- **前序承接：** 第二步V5.04工程审计矩阵STD-R14行；第四步II-2能力级B3反向审查矩阵CSV-row-43，Blob `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`；第三步85历史触发矩阵与479项处置矩阵；步骤1.2第八批STD-R14直接路径定位报告。
- **当前状态规则：** 沿用B3 §11.5.11.6全局状态、KALC、AGENT_CONTRACT、API_TOOL_CONTRACT、DATA_CONTRACT、SECURITY_ACCESS_CONTRACT及PERSISTENCE_BINDING_CONTRACT；不新建缺口Gate或独立知识资格。

## 三、当前main工程事实

### 3.1 FE｜部分实现

- `apps/web/app/studio/StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`，L2035-L2039与L2621-L2628将`gaps`作为简单文本列表展示，并以HOLD状态标签提示；缺少逐项证据依据、受影响对象/版本、阻断性、责任来源、处理状态及补证/关闭入口。
- `reopenProject` L339-L342能提示历史材料需要重新核验，但只是任务/材料恢复提示，不是逐项缺口状态恢复和重开闭环。
- 当前研究舞台有“缺口与争议”视觉分组，但数据结构仍是字符串数组；用户无法逐条展开来源、精确引用、缺失条件和合法下一步。

### 3.2 BE｜部分实现

- `apps/web/lib/mohen-agent/material-score.ts` Blob `3061bc9c911166fb422f455c61c9792df216b530`，L114-L160生成GapReport，含total、evidenceCount、storyCount、rejectedCount、rightsUnknown、byType、byAvailability、missing、nextQueries；按证据篮/故事篮数量、资料类型、正文可用性和权利未知识别缺口。这是规则诊断，不是缺口台账。
- `apps/web/lib/mohen-agent/research.ts` Blob `a797c16c9af86324aa2e99eb1e9a6525a4b408fe`，L50-L60通过topic risk guards补充特定风险缺口；L375-L389合并决策缺口、降级状态、逐渠道discoveryGaps及knowledgeRoute缺口，已保留`SOURCE_GAP_UNCONFIRMED`与`PROJECT_SOURCE_GAP_CONFIRMED`等不同语义，但最终仍为文本数组。
- `apps/web/lib/studio-research.ts` Blob `f0cdf9f3537be2b035af1b469ffbae58a1333a29`，L86-L98将前置缺失写入ResearchTask checkpoint、Receipt并追加`prerequisites_hold`事件；这是任务级前置HOLD持久化，不是逐项gap create/update/resolve/reopen服务。
- `currentTaskCheckpoint`可重验材料并在失效时HOLD整个研究决策；没有逐项缺口与受影响材料/证据的状态联动和补证关闭回执。

### 3.3 DATA｜部分实现

- `supabase/migrations/202610280920_research_tasks.sql` Blob `1facb2b48a7bc5c22eb72acd17d32f5f6e930d60`定义`public.research_tasks.checkpoint JSONB`及`public.research_events`事件表，可承载当前缺口投影和状态变化事件。
- `supabase/migrations/20261102105810_mab_studio_assets.sql` Blob `09dff5192c36fee5648c5006c923f428f3e0fac3`中的AssetRevision已具备source_refs、dependency_refs、validation/findings等精确关联载体。
- 当前未发现独立Gap实体、稳定gap_id、逐项状态变化历史、补证引用与关闭/重开关系。已有Checkpoint/ResearchEvent和AssetRevision不代表结构化缺口生命周期已经实现。
- 本批采用现有Checkpoint作为当前投影、ResearchEvent作为变更历史；不新增Gap表、列、Migration或第二研究任务真源。

### 3.4 E2E｜无法验证

- `tests/unit/material-score.test.ts` Blob `1897d49029f82170957dea969fada977d6ec7d68`覆盖评分、缺口数量与下一步查询、权利未知等规则。
- `tests/unit/studio-research-read.test.ts` Blob `83e5604ba0b0ea06ce0b097c6501614eff83018a`覆盖Owner/Project、材料回读和重验；`tests/integration/research-resume.integration.ts` Blob `747c321a2af84364880330a842f266bdafb9f380`覆盖恢复和持久化HOLD。
- 上述为测试源码定位，本批未执行；未取得真实Owner研究任务逐项补证、冲突变化、权利/资格阻断、缺口关闭/重开和U1证据边界确认的运行回执，保持`NOT_VERIFIED`。

## 四、施工准入结论

### 4.1 准入

**准入B线FE+BE定点整改，并复用现有DATA载体：结构化缺口台账投影与补证闭环。**

1. 将`GapReport`、`decision.gaps`、topic risk guards、discoveryGaps、knowledgeRoute和任务级missingRequirements规范化为结构化缺口条目；保留不同来源和语义，不把所有内容压成一个字符串。
2. 每条缺口必须绑定稳定`gap_id`、缺口类别/来源、精确受影响Source/SourceVersion/Material/Claim/AssetRevision引用、证据依据、缺失条件、阻断性/责任来源、当前状态和合法下一步；能提供证据引用时必须精确到对象与Revision。
3. 复用`public.research_tasks.checkpoint`保存当前缺口投影，复用`public.research_events`记录发现、补证、状态变化、关闭和重开事件；事件携带gap_id、旧/新状态、受影响对象/版本、证据引用、原因及服务端Actor/时间。不得仅在前端本地改状态。
4. 补充资料、来源版本变化、资格/权利变化或重新核验后，按原缺失条件重新计算缺口；只有精确条件被新证据/资格/权利回读满足才可关闭，依赖变化、撤权、过期或证据失效时重新打开。
5. 对`SOURCE_GAP_UNCONFIRMED`、`PROJECT_SOURCE_GAP_CONFIRMED`、单渠道不可用、材料降级、rights_unknown、资格HOLD和任务missingRequirements分别呈现；未完成合法范围检索不得声称“全库没有来源”。
6. Studio研究舞台把缺口与争议独立成组；逐项展开依据、影响、状态和下一步，提供补证/重新核验入口；无合法动作时显示HOLD/UNKNOWN，不显示可关闭按钮。
7. U1只记录用户是否接受当前证据边界及其摘要，不修改gap状态、不签发资格、不解除权利/权限/Gate HOLD；生成方案仍不等于U1确认。

### 4.2 不准入/保持HOLD

- 不新增Gap表/Schema/Migration/列/索引、第二研究任务系统或独立Gate；不创建与M5 ResearchTask/ResearchEvent竞争的状态真源。
- 不把`missingRequirements`、内容证据缺口、`degraded`、Provider失败、权利未知和资格HOLD混成同一类型；不得把未找到证据写成不存在。
- 不允许Agent/前端/用户无证据手动标记缺口已解决；不允许U1接受证据边界绕过任何必要权限、权利或专业Gate。
- 不以材料评分分数代替缺口严重性/事实裁决；不自动生成历史事实，不自动关闭争议，不因补充一条材料就默认覆盖所有受影响缺口。
- 本批不执行测试、生产DB/Storage查询或写入、Gate、Runtime、Provider或部署；85项NOT_VERIFIED、G229 G_HOLD_RETAINED及既有HOLD/DEFER继续。

### 4.3 Owner决策边界

- 缺口/争议分组、证据边界确认、补充来源、暂停/停止及研究事件回执已由B3定义，本批不新增Owner产品决策。
- 若后续要求引入新的跨项目责任分派、自动裁决争议、改变U1授权或建立独立Gap治理实体，须另行提交Owner审议，不属于本批准入。

## 五、整改完成验收标准

1. 当前研究结果可稳定生成结构化缺口条目；每条有稳定ID、来源类别、精确对象/Revision、证据依据、缺失条件和合法下一步。
2. 风险护栏、材料评分、来源发现、资格路由和任务前置缺失各自保留来源，不混淆已确认项目范围缺口与尚未确认的全局来源缺口。
3. Checkpoint可回读当前缺口投影；ResearchEvent可追溯发现、补证、关闭、重开及原因，服务端Actor/时间和证据引用齐全。
4. 新证据补充后只关闭满足精确条件的缺口；来源/Revision/权利/资格变化后正确重开受影响缺口，不影响无关缺口。
5. FE逐项展示证据依据、影响对象、阻断性、状态和下一步；用户可以补证/重核/暂停/停止或明确接受证据边界。
6. U1确认与缺口关闭、G0-G5资格、权利许可严格分离；未解决HOLD不能被前端或Agent解除。
7. 获授权隔离环境完成缺口发现、证据关联、补证关闭、撤权/Revision变化重开、任务恢复和U1确认正反向测试；真实生产E2E另按专项授权验收。

## 六、本批执行记录与下一项

- 本批为只读施工准入核验；未修改源码、Migration、数据库、权限或生产数据；未运行测试、Gate、Runtime或部署。
- **准入状态：** `ADMIT_B_LINE_FE_BE_STRUCTURED_GAP_REGISTER_USING_EXISTING_CHECKPOINT_AND_EVENTS; HOLD_NEW_SCHEMA_AND_INDEPENDENT_GAP_ENTITY; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- **计数：** 165/308。
- **下一项：** `STD-I09｜认识方向选择`（唯一策略总表原始行序下一项）。
- **报告路径：** `tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百四十五批1项施工准入核验报告_20261218_V0.1.md`。
