# 墨痕2.0｜MAB第五步第二阶段 WP-G6-03｜Personal兴趣脉络、候选证据与用户确认定点审查报告

版本：V0.1｜日期：2026-12-20（UTC+8）
起始main HEAD：a0580e5fd4a4d48c0fa2cd959c9b9404789e565f
能力分母：PER-004、PER-005、PER-006、PER-007（4项）
原专业责任：STC-04；EXP/Studio/WATCH仅提供各自合法来源，不转移源端责任。

## 1. 准出结论

**WP-G6-03：READY_WITH_LIMITATIONS。** B3已对兴趣来源、关系/时间视图、候选状态及用户确认边界形成设计依据；当前main仅交付Live结构与诚实HOLD，没有兴趣服务、候选服务或确认写入链。生产Personal schema未见兴趣对象表，当前不生成候选、不推断用户兴趣，也没有真实兴趣数据链可验证。

本包已完成设计依据回溯、工程实现逐项审查、KEEP/ADAPT/ADD及不准入、专业责任、验收标准和执行方分离式反向复核。服务未接入是明确工程限制，不构成本包设计依据缺失；不要求STC已施工才可MAB准出。

## 2. 设计依据回溯

- B3 V1.64 §11.7.1（Personal五个区域/概览/兴趣视图）、§11.7.3（个人行为必须用户主动）、§11.7.4（Personal对象与TypedRef）、§11.7.8（隐私与授权边界）。
- `apps/web/lib/personal-behavior-contract.ts`定义interest-confirm行为类型；兴趣来源、候选和用户确认状态必须与收藏/札记/浏览行为分开。
- `apps/web/app/personal/components/LiveRegionPanels.tsx`中的LiveInterestPanel保留RELATION/TIMELINE两视图、来源区分及候选待确认结构；当前没有网络请求或真实候选。
- 308项策略表V0.2：PER-004—PER-007既有设计完整、工程服务未接入；不得把点击/停留/观看自动转为兴趣。

## 3. 当前main工程实现

| 能力 | 设计目标 | 当前main事实 | 判断 |
|---|---|---|---|
| PER-004 兴趣主线 | 展示用户确认的兴趣主题/主线及来源 | LiveInterestPanel只有关系/时间视图切换与静态HOLD文案；无服务端数据读取 | 未实现真实数据接入，UI结构存在 |
| PER-005 兴趣关系 | 展示已确认兴趣之间的关联对象与证据 | 关系地图没有数据源、关系Repository或真实关系记录 | 未实现 |
| PER-006 兴趣候选 | 服务端提出候选，标注“推测·待确认”，可查看依据 | 候选区明确显示“候选未接入”，不列任何候选 | 未实现；当前不造候选 |
| PER-007 用户确认 | 用户逐项确认/拒绝/隐藏；确认后才进入正式兴趣 | 当前没有确认/拒绝/隐藏操作、API、事件或持久化对象 | 未实现 |

LiveInterestPanel的INTEREST_SOURCES明确区分主动表达、主动整理、合格行为证据和Agent候选；点击、停留与观看不单独立项。候选必须可查看依据并逐一确认/拒绝/隐藏，只有用户确认后才正式化。当前这些内容是设计表达，不是实际服务链。

当前Personal schema仅有12张表，未见interest、interest_candidates、interest_relations或interest_confirmation_events等兴趣服务对象；本包不读取任何个人内容，也不通过其他Schema猜测个人兴趣。未见Personal Interest API/Repository/Service。没有证据证明Agent已向用户写入兴趣。

## 4. KEEP / ADAPT / ADD / 不准入

### KEEP
- 兴趣必须由用户明确确认；候选只标记推测，不自动正式化；
- 兴趣来源分为主动表达、主动整理、合格行为证据和Agent候选；
- 点击、停留、浏览、观看不单独构成兴趣；
- 关系地图与时间演变双视图结构；
- PersonalDataGrant默认DENY；任何Agent候选不得读取未经授权的个人数据。

### ADAPT
- 建立Personal Interest唯一服务与Repository，按主体隔离并保存来源、对象/精确Revision、证据摘要、形成时间、用户确认/拒绝/隐藏状态；
- 候选必须携带可追溯依据与不确定性说明，用户逐项确认后才生成正式兴趣；
- 关系图和时间线只消费已确认兴趣与有证据支持的关系；未确认候选不得进入正式主线；
- 撤权、来源Revision失效或证据资格变化时，重新评估候选/兴趣状态，不自动删除源业务知识；
- UI区分未接入、成功空态、候选待确认、读取失败和已确认兴趣。

### ADD
- 本包不新增Mapping或第二兴趣真源；不预设新表/新API的具体Schema。后续工程应先复用B3既有Personal域和行为/事件合同，再由专业责任方提交最小实现差异。

### 不准入
- 根据点击、停留、浏览、观看、自动播放、页面停留时长推断正式兴趣；
- Agent未经用户确认自动新增/覆盖/删除正式兴趣；
- 无来源、无精确Revision、无证据依据的关系边；
- 用Demo候选、模拟兴趣或本地缓存冒充Live数据；
- 未经PersonalDataGrant授权读取个人札记、收藏、私有内容作为候选依据；
- 本包不执行生产Schema/API/Runtime/Agent/Provider/部署修改。

## 5. 专业责任、依赖与验收标准

- STC-04负责Personal Interest对象、候选生命周期、用户确认和Personal UI。
- EXP/STC-02、Studio/STC-03、WATCH/STC-05只对自身可提供的源对象、精确Revision、资格、rights和撤权负责；Personal不得复制源正文或越权读取。
- G7负责底层数据库/RLS/GRANT/运行身份；G6不执行生产迁移。

验收至少要求：
1. 用户主动表达、主动整理、合格行为证据和Agent候选有独立来源标记；
2. 候选有证据/来源/Revision/不确定性，可逐项确认、拒绝、隐藏；
3. 只有用户确认后才形成正式兴趣；无动作、点击、停留、观看不自动生成；
4. 关系地图与时间线只呈现已确认兴趣及可验证关系；
5. Principal/Owner隔离，所有跨面来源重新核验Grant/purpose/scope/rights/qualification；
6. 来源撤回、Revision变化、资格失效后，候选和兴趣状态可追溯重评；
7. UI区分HOLD、空态、失败和真实候选；不以Demo替代。

## 6. 独立反向复核与结论

反向复核确认：未把静态双视图误判为Live关系图；未把候选说明文案误判为候选服务；未把INTEREST_SOURCES枚举误判为真实数据源；未把空表/无服务推断为用户没有兴趣；未将点击/停留/观看提升为正式兴趣；未绕过PersonalDataGrant；未新增Mapping、能力ID或平行兴趣存储。

**最终状态：READY_WITH_LIMITATIONS。** 设计依据与后续工程定点要求完整；Personal Interest服务、候选生成、用户确认事件及真实数据均未接通，保持后续整改限制。该限制不阻断WP-G6-04至WP-G6-07继续推进。

本包未修改代码/API/Schema/Migration/RLS/GRANT/生产数据/Storage/Runtime/Provider/部署；未读取个人内容；未启动第三阶段或STC交接。
