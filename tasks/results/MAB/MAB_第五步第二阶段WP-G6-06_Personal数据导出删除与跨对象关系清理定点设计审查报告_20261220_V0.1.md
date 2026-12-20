# 墨痕2.0｜MAB第五步第二阶段 WP-G6-06｜Personal数据导出、删除与跨对象关系清理定点设计审查报告

版本：V0.1｜日期：2026-12-20（UTC+8）
起始main HEAD：55c06addf45638b63c60a7c2f5e7b8af62376439
能力分母：PER-022、PER-023（2项）
原专业责任：STC-04 Personal数据权利；G7负责DB/Migration/RLS/GRANT/Storage/运行身份。
Owner决策状态：导出范围/交付策略、删除范围/保留与法律保留规则尚待正式接受；本包形成提案，不代替Owner决定。

## 1. 准出结论

**WP-G6-06：READY_WITH_LIMITATIONS。** 已完成原始设计依据回溯、当前main/生产对象生命周期核验、导出与删除设计缺项定位、KEEP/ADAPT/ADD及不准入、责任边界、验收标准和执行方分离式反向复核，并在唯一B3 §11.7下形成待Owner正式接受的定点设计提案。

当前没有Personal数据导出API/ExportRequest/ExportJob，也没有用户级DeletionRequest/DeletionJob/跨对象清理闭环。现有个人对象Repository只支持单对象软删除及部分关系行清理；不得将其误判为用户级数据删除。**本包不执行任何导出或删除，也不授权生产Schema/API/Migration/Storage改动。**

## 2. 设计依据回溯

- B3 V1.64 §11.7.2（Personal对象及Owner）、§11.7.3（个人行为）、§11.7.4（TypedRef/源对象关系）、§11.7.7（Personal API/持久化）、§11.7.8（隐私边界）。
- API_TOOL_CONTRACT §10.1：PersonalProfile/Preference及个人逻辑对象操作；PersonalDataGrant是Agent/Provider读取个人数据的授权，不等于用户本人导出。
- PERSISTENCE_BINDING_CONTRACT §6.1/§6.5：Personal域对象、源对象引用、删除和持久化边界。
- SECURITY_ACCESS_CONTRACT §12：可信Principal、Owner隔离、审计、默认拒绝；导出/删除不能被ProjectRole、Operator身份或Agent自行推断。
- 308项策略表V0.2：PER-022、PER-023均为分类4，B3设计依据部分覆盖，要求逐条补齐对象/字段/流程/权限/API/持久化/异常恢复/验收边界；不以第三阶段生产验证状态代替设计分类。

## 3. 当前main与生产事实

### 3.1 导出

- PersonalSpaceWorkbench明确显示“导出仍HOLD”；未发现Personal Export API、ExportRequest/ExportJob、文件打包、签名下载、到期/撤销、下载回执或失败重试服务。
- Personal schema当前12张表，无ExportJob/ExportRequest/ExportReceipt对象。
- 现有PersonalDataGrant只控制Agent/Provider在指定用途/范围内读取个人数据；不能替代用户本人发起的数据导出，也不能授予导出全部来源业务内容的权利。
- 当前无生产导出样本或下载回执；不得以对象列表或数据库查询结果代替用户可用导出包。

### 3.2 删除与关系清理

- `packages/data-access/src/personal-objects-repository.mjs`对Save、Collection、ActionNote、Tag等单对象支持软删除（deleted_at/status/row_version）；删除Collection时物理删除CollectionItem关系行，删除Tag时物理删除TagAssignment关系行。
- 单条札记/收藏/专题集/标签的软删除只覆盖单对象生命周期，不等于一个Principal的Personal Space数据删除，也不代表PersonalDataGrant撤权、跨设备缓存清理、Agent/Provider派生副本清理或源业务对象删除。
- 当前没有用户级DeletionRequest/DeletionJob、范围预览、二次确认、法律保留判断、跨对象依赖清理、幂等回执、失败恢复或最终清除证明。
- Personal schema无DeletionRequest/DeletionJob/RetentionHold对象；本次只核对Schema/聚合信息，未读取任何个人内容。

### 3.3 重要对象边界

- PersonalSave/Collection/ActionNote/Tag/Preference/ResumeItem/Journey等由Personal Owner持有；删除Personal对象或关系不自动删除Studio Project/ResearchTask、EXP Session、WATCH Session、Knowledge/World源对象。
- XWK-007明确Reference与Copy不同：Reference只解除个人引用；用户明确Copy形成独立Personal资产，删除该Copy只删除Personal副本；Studio Project研究收藏/阅读札记仍属于Project。
- XWK-010 ResumeItem只持有来源TypedRef@Revision/CheckpointRef/最小恢复摘要；删除ResumeItem不删除源Checkpoint或源任务。
- PersonalDataGrant撤权只停止指定Agent/Provider用途/范围消费，不等同用户级删除；反之，用户级删除也必须同步阻断仍存活的Grant和缓存。
- 最小安全审计/Receipt与源业务内容、个人正文是不同类别；不得为了“删除”而无差别删除审计或源对象。

## 4. B3 §11.7.13定点设计提案

本次在唯一B3原§11.7下新增§11.7.13，标记**PROPOSED / OWNER_ACCEPTANCE_REQUIRED**。在Owner正式接受数据范围、保留期限、法律保留和交付策略前，不构成工程实施授权。

### 4.1 用户本人数据导出（PER-022）

建议逻辑流程：
1. 由当前可信Session→Account→Principal确定唯一Owner；客户端不得指定其他principal_id/owner_user_id。
2. 用户先查看导出范围预览，明确选择Personal自有数据类别；请求必须有幂等request_id、范围快照和策略版本。
3. 导出仅包含该Principal拥有的Personal对象正文/元数据、用户明确拥有的Preference、Grant申请/授权状态及必要个人操作记录；来源业务对象仅输出TypedRef@Revision和可公开的来源摘要，不复制Studio/EXP/WATCH/Knowledge/World原件、他人数据或未授权内容。
4. 导出Manifest记录数据类别、范围、源Revision、生成时间、排除项及原因、完整性摘要；缺失/撤权/不可读取对象必须显式列出，不静默伪造完整。
5. 生成后只向同一Principal提供短时、可撤销、可审计的私有下载入口；下载成功、失败、过期、撤销均有Receipt。不得使用公开URL或将下载链接发给未经验证的第三方。
6. 导出任务状态、文件格式、交付通道、下载有效期、重试/取消和保留策略由Owner正式确认；本提案不指定天数或默认导出格式。

### 4.2 用户本人数据删除/关系清理（PER-023）

建议逻辑流程：
1. 区分单对象删除、Personal Space数据删除、账户停用/注销、PersonalDataGrant撤权；不得混成一个按钮或同一操作。
2. 用户先预览影响范围：Personal自有对象、关系行、Preference、Grant、Resume/Journey引用、缓存/派生副本及保留中的审计记录。
3. 在执行删除前先阻断新消费并撤销该Principal相关Grant；随后按依赖顺序解除Personal关系、清理Personal自有副本和可删除缓存，写入幂等DeletionReceipt。
4. 只删除/清理Personal Owner拥有的内容；Reference只解除关系，Copy删除独立Personal副本；Studio/EXP/WATCH/Knowledge/World源对象、其他Owner资产及项目原件不得被Personal删除。
5. 依法/按Owner批准保留的最小审计、Receipt、争议/法律保留记录与用户正文分离；存在LegalHold/RetentionHold时明确显示阻断原因，不得静默跳过或宣称全部删除完成。
6. 软删除、延迟硬清除、不可逆清除、保留期限、LegalHold权限、备份副本清理窗口、删除后恢复窗口和账户注销是否包含在同一流程，均须Owner正式确认；本提案不设定保留天数或自动硬删除期限。
7. 删除完成回执必须区分：Personal正文已删除、关系已解除、Grant已撤销、缓存/派生副本已处理、审计/法定保留仍存在、源对象未删除。

### 4.3 Owner待决事项

Owner需正式接受或修改：
- 导出包含哪些Personal数据类别、是否包含札记正文/Preference/Grant事件/操作历史；
- 导出文件格式、交付通道、下载有效期、失败重试和文件保留策略；
- 用户级删除是否包含账户注销、Preference、Grant、Resume/Journey、派生副本；
- 软删除与最终硬清除的条件/期限；
- LegalHold/RetentionHold的授权主体、触发依据和解除条件；
- 备份副本清理窗口、审计/Receipt最小保留范围与期限。

上述事项不阻断WP-G6-07继续执行；未获Owner接受前，PER-022/023只完成设计提案，不准入工程实施或生产操作。

## 5. KEEP / ADAPT / ADD / 不准入

### KEEP
- 现有单对象软删除、row_version、关系行清理和Receipt；
- Personal与源工作面对象所有权分离；
- PersonalDataGrant只代表Agent/Provider指定用途读取授权；
- XWK-007 Reference/Copy和XWK-010 ResumeItem的源对象边界。

### ADAPT
- 按B3 §11.7.13建立用户级导出/删除逻辑合同、范围预览、幂等请求、状态、回执、失败恢复与审计；
- 导出仅包含Owner自有Personal数据，源对象以引用/摘要表示；
- 删除前撤权并阻断新消费，逐项清理Personal关系/副本/缓存；明确保留项和未处理项；
- 统一展示完成、部分完成、LegalHold、失败、过期与待确认状态，不以成功空态冒充全部清理。

### ADD
- 本包不新增Mapping、API、表、列、Migration、Storage Bucket或独立删除/导出平台。
- 后续如现有服务无法承载，先由STC-04提出最小逻辑/持久化差异，再由G7核验Schema、权限和Migration来源，并另行授权。

### 不准入
- 实际读取/导出个人内容、生成生产下载包或删除生产记录；
- 自动硬删除、猜测保留期限、绕过LegalHold、删除审计/Receipt；
- 删除Studio/EXP/WATCH/Knowledge/World源对象或其他Owner资产；
- 将PersonalDataGrant撤权误作用户数据删除；
- 将单条软删除误作用户级删除完成；
- 生产API/Schema/Migration/RLS/GRANT/Storage/Runtime/部署修改。

## 6. 专业责任与验收标准

- STC-04：Personal数据类别、导出/删除用户流程、Personal对象及关系清理。
- G7：底层数据库事务、Migration来源、RLS/GRANT、Storage下载权限、运行身份、备份/恢复与审计留存。
- STC-01/02/03/05：源工作面只提供自身对象/Revision/rights状态；Personal不得删除源对象或代替源端处理。
- Owner：正式确认数据范围、保留/清除期限、LegalHold与交付策略。

验收至少要求：
1. 导出/删除均由可信Owner发起，不能跨Principal；
2. 导出范围预览、排除项、Revision、完整性、短时私有交付和下载Receipt齐备；
3. 删除范围预览、二次确认、Grant先撤权、关系/副本/缓存处理与未处理项可追溯；
4. Reference、Copy、ResumeItem、Project资产、源业务对象和审计记录严格区分；
5. LegalHold/RetentionHold阻断有明确原因和审批记录；
6. 删除/导出失败、部分完成、过期、重试与恢复状态准确；
7. 生产验证不得读取或暴露其他Owner内容；
8. Owner正式接受本节待决策略后，才可另行进入工程施工。

## 7. 独立反向复核与结论

反向复核确认：未将单对象软删除扩大为用户级删除；未将Grant撤权当作删除；未将Personal引用解除扩大为源对象删除；未把Copy与Reference混同；未将导出链接设计成公开URL；未擅自设定保留天数、LegalHold权限或硬删除期限；未声称已有生产导出/删除服务。

**最终状态：READY_WITH_LIMITATIONS。** B3定点设计提案已形成，但导出范围、交付策略、删除范围、保留/LegalHold和硬清除条件待Owner正式接受；接受前工程实施与生产操作均不准入。该待决事项不阻断WP-G6-07继续执行。

本包未修改代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/Runtime/Provider/部署；未读取个人内容；未执行导出或删除；未启动第三阶段或STC交接。
