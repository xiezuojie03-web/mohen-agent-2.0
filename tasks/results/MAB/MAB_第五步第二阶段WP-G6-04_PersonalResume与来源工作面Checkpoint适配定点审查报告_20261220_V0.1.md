# 墨痕2.0｜MAB第五步第二阶段 WP-G6-04｜Personal Resume与来源工作面Checkpoint适配定点审查报告

版本：V0.1｜日期：2026-12-20（UTC+8）
起始main HEAD：84db94d386ecd0268953960e96b5ae082630c19b
能力分母：PER-008、PER-009、PER-010、PER-011、XWK-010、PER-025（6项）
原专业责任：STC-04 Personal Resume；EXP/STUDIO/WATCH各自保留源端Checkpoint/Session真源；G7负责底层Schema、RLS/GRANT与运行身份核验。

## 1. 准出结论

**WP-G6-04：READY_WITH_LIMITATIONS。** 已完成设计依据回溯、Personal目标服务和三类来源工作面当前main/生产只读核验、KEEP/ADAPT/ADD及不准入、专业责任、验收标准和执行方分离式反向复核。

当前Personal Resume目标服务、resume_items持久化和来源TypedRef注册未接通。EXP源Session只有Owner绑定与origin_snapshot，未证明Checkpoint/Revision恢复；WATCH生产表缺少当前API代码要求的owner_user_id和revision_id；Studio研究任务存在Owner与Checkpoint，但其通用Resume Route允许Operator通过canAccess路径，正常Resume分支没有在查询中强制Owner条件。**不得将任何现有来源Resume Route直接作为Personal Resume适配器。**

PER-025分类7继续不准入。该包准出仅代表整改边界和证据要求已明确，不代表Personal Resume或任何来源适配器生产PASS。

## 2. 设计依据回溯

- B3 V1.64 §11.7.4（Personal Resume对象）、§11.7.5（来源引用/Checkpoint）、§11.7.7（Personal API/Repository）、§11.7.8（Owner/Privacy）、§11.7.11（ResumeItem与恢复合同）。
- B3规定Personal Resume仅保存来源TypedRef@Revision、CheckpointRef、最小恢复摘要、恢复状态和ReturnAnchor；源工作面仍是Checkpoint/Session/Task的真源，恢复前必须重新认证并重新校验Owner、Grant、purpose、scope、rights和来源状态。
- API_TOOL_CONTRACT §10.1：Personal逻辑对象；PERSISTENCE_BINDING_CONTRACT §6.1/§6.5：个人数据域与源对象引用分离；SECURITY_ACCESS_CONTRACT §12：默认Owner隔离，Operator例外必须有具名、限定动作、可审计Grant。
- 308项策略表V0.2：PER-008—PER-011、XWK-010均为既有设计、工程实现差异；PER-025为分类7证据不足，不准入新任务。

## 3. 当前main实现逐项核验

| 能力 | 当前工程事实 | 判断 |
|---|---|---|
| PER-008 Personal Resume主服务 | PersonalSpaceWorkbench接入LiveResumePanel，但仅显示NOT_CONNECTED/HOLD；无PersonalResume API、Repository或source registry | 未实现 |
| PER-009 EXP来源适配 | EXP Live会话读取存在，但Personal Resume未接入；G5-02已确认Owner/Checkpoint完整性与持久化边界仍有限制 | 不准接入为可恢复Checkpoint |
| PER-010 WATCH来源适配 | WATCH API-081代码要求Owner+Work+Revision并检查PublishedPointer；当前生产watch_sessions物理表只有work_id、playhead、updated_at，缺owner_user_id和revision_id | 代码/生产Schema直接不一致；不能作为来源适配器 |
| PER-011 Studio来源适配 | Studio research_tasks具有Owner/Checkpoint，但通用Resume Route的guardRoute使用canAccess而非ownerOnly；resumeResearchTask普通恢复查询仅按task_id/status读取，未在该路径强制owner_user_id | 不能把通用Studio Resume Route当作Personal Owner-only恢复服务 |
| XWK-010 Personal→来源工作面 | 无Personal Resume服务/TypedRef registry/恢复尝试和ReturnAnchor链 | 未实现 |
| PER-025 跨面体验恢复 | 308策略表分类7，缺能力级B3稳定条款/证据 | 不准入，不与PER-008—011按相似性合并 |

## 4. 来源工作面生产只读证据

### 4.1 EXP

`public.explore_sessions`当前1行、7列：session_id、intent、origin_snapshot、created_at、title、archived、owner_user_id。Owner绑定存在，但没有Personal Resume所需的CheckpointRef、来源Revision或可验证恢复锚点。origin_snapshot不能直接当作完整Checkpoint，也不能仅凭Session存在认定可恢复。

### 4.2 WATCH

生产`public.watch_sessions`当前2行，物理列只有work_id、playhead、updated_at；不存在owner_user_id和revision_id。当前main API-081 POST/GET明确使用owner_user_id、work_id、revision_id，并按PublishedPointer校验。该Route在当前生产Schema上不能据代码推断可成功运行；必须由G7先核验Migration/Schema差异并在后续授权下修复，G6不改表或执行Migration。两条旧记录不构成可归属、可恢复的个人WATCH会话。

### 4.3 Studio

生产`public.research_tasks`共63行，owner_user_id非空63行，checkpoint非空63行。说明Studio源侧存在Owner绑定的任务Checkpoint，但不代表Personal已注册该来源或可以跨面恢复。

当前main `apps/web/app/api/studio/research-tasks/[id]/resume/route.ts`调用`guardRoute(params,"public.research_tasks")`，未传ownerOnly=true；guardRoute默认使用canAccess，允许符合条件的Operator。普通`resumeResearchTask`查询按task_id和status读取，没有在该路径强制owner_user_id；仅understanding recovery分支另行检查Owner/project owner。故该通用Route的授权范围宽于Personal Resume应有的Owner-only来源读取，不能直接复用。Studio仍保留自己的研究任务和Checkpoint真源。

## 5. Personal目标端与TypedRef

生产Personal schema未见resume_items；当前`personal.typed_ref_registry`只有一种启用source_type=work_revision，revision_required=true，且仅对saves/collections/notes开放。没有EXP Session/Checkpoint、WATCH Session/WorkRevision、Studio Task/Checkpoint的Personal Resume注册。Personal LiveResumePanel无真实数据读取、恢复尝试、回到来源工作面或恢复回执。

ResumeItem必须是引用与最小恢复上下文，不复制源正文，不拥有源任务；保存、恢复、删除Personal Resume记录不删除源对象。恢复前必须回到源工作面重新认证、校验源Revision/Checkpoint、Owner、资格和Grant。

## 6. KEEP / ADAPT / ADD / 不准入

### KEEP
- EXP Session、WATCH PublishedPointer/Session、Studio ResearchTask/Checkpoint分别由源工作面持有；
- Personal Resume只持有TypedRef@Revision、CheckpointRef、最小摘要、状态与ReturnAnchor；
- 源端重新认证、Owner隔离、资格/权利/用途复核；
- PER-025分类7保持不准入。

### ADAPT
- 建立唯一Personal Resume服务/Repository和ResumeItem状态机；
- 三类来源逐个注册TypedRef与精确CheckpointRef，未通过来源验收时保持NOT_CONNECTED；
- 恢复操作必须Owner-only，Operator不得凭一般canAccess/ProjectRole获得Personal内容恢复权；如确有代行需求，必须另有具名、限定动作、可审计Grant；
- 恢复前校验源对象仍存在、精确Revision/Checkpoint仍有效、Owner未变化、资格/rights/purpose/scope有效；
- 记录恢复尝试、结果、失败原因、ReturnAnchor和幂等Receipt；不复制源内容。

### ADD
- 不新增Mapping、第二Checkpoint真源或跨面通用Resume Route。
- 不预设生产Schema/Migration；后续专业责任方先提交最小差异与迁移来源证据。

### 不准入
- 直接调用当前Studio通用Resume Route作为Personal适配器；
- 把EXP origin_snapshot、WATCH playhead或Studio task_id单独当成完整Checkpoint；
- 对WATCH缺失的owner_user_id/revision_id做猜测回填；
- 由Operator/Agent默认跨Owner读取或恢复；
- 生产Schema/Migration/RLS/GRANT/Runtime/部署修改。

## 7. 专业责任、验收与交叉依赖

- STC-04：Personal ResumeItem、来源注册、恢复状态与Personal UI。
- STC-02：EXP Session/Checkpoint与Owner隔离；G5已有H-10/H-12限制继续继承。
- STC-05：WATCH Session/PublishedPointer与API-081；当前生产Schema差异由G7核验。
- STC-03：Studio ResearchTask/Checkpoint；保持Studio Project/Task Owner与自身Resume权限。
- G7：Migration账本、WATCH Schema、通用Route的Owner/Operator权限边界、RLS/GRANT及Runtime identity。

验收至少要求：
1. Personal ResumeItem包含精确TypedRef@Revision、CheckpointRef、最小摘要、状态、ReturnAnchor和Owner；
2. 源端Revision/Checkpoint/PublishedPointer已失效、Owner不匹配、Grant撤回或用途不匹配时，恢复必须失败关闭；
3. EXP/WATCH/Studio分别使用各自正式Checkpoint接口，不以相似字段弱匹配；
4. 所有恢复入口严格Owner-only；Operator例外必须有独立Grant和审计；
5. 失败/部分恢复/成功均有幂等Receipt与事件；
6. Personal记录删除不删除源业务对象；
7. 真实生产证据必须同时证明Personal引用、源Checkpoint、Owner、权限、恢复结果与回执。

## 8. 独立反向复核与结论

反向复核确认：未把EXP origin_snapshot当作Checkpoint；未把WATCH两条旧记录当作Owner/Revision绑定会话；未把Studio 63条任务存在误判为Personal适配器已接通；已发现并保留Studio通用Resume Route Operator访问边界；未通过弱匹配补齐TypedRef；未把Personal Resume记录当成源对象所有权；未把PER-025升级为可执行任务。

**最终状态：READY_WITH_LIMITATIONS。** Personal Resume目标服务及三类来源适配均未接通；WATCH生产Schema与当前API不一致；Studio通用Resume Route授权宽于Personal Owner-only要求；EXP Checkpoint/Owner证据仍有限。上述问题分别进入后续工程整改准入，G7负责数据库/权限底座，不在本包修改。该限制不阻断WP-G6-05至WP-G6-07继续执行。

本包未修改代码/API/Schema/Migration/RLS/GRANT/生产数据/Storage/Runtime/Provider/部署；未读取会话正文或任务提示词；未执行恢复；未启动第三阶段或STC交接。
