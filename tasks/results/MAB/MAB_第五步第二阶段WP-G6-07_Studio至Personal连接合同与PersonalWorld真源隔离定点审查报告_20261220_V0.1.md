# 墨痕2.0｜MAB第五步第二阶段 WP-G6-07｜Studio→Personal连接合同与Personal/world真源隔离定点审查报告

版本：V0.1｜日期：2026-12-20（UTC+8）
起始main HEAD：28c62d16a93b15cdd7f03c2d01e46394c4dec909
能力分母：XWK-007、XWK-018（2项）
原专业责任：STC-04 Personal目标域；STC-03 Studio Project源端；Knowledge/World真源沿用其原专业责任；G7负责Migration/DB/RLS/GRANT/备份恢复。

## 1. 准出结论

**WP-G6-07：READY_WITH_LIMITATIONS。** 已回溯Owner正式PD-06决策与B3/308策略，核验当前Personal TypedRef/Repository与Studio源对象边界、生产Schema/迁移账本证据，完成KEEP/ADAPT/ADD及不准入、责任边界、验收标准和执行方分离式反向复核。

XWK-007的Studio→Personal连接合同缺口已在唯一B3 §11.7下定点补充；明确Reference默认、Copy必须用户显式动作、Private Collection独立、Studio Project资产不转移，并遵守Owner PD-06决定。**不创建直接Mapping边，不新增Mapping ID。** 当前生产TypedRef registry仅启用work_revision，Studio来源类型未注册，因此连接仍未实现。

XWK-018的Personal与Knowledge/World真源分离设计已完整；当前Personal/Identity迁移文件与生产迁移账本存在差异、备份/恢复证据不足，属于G7数据库/Migration/安全专业责任，不在本包重复设计或修复。

## 2. 设计依据回溯

- Owner正式决策：`MAB-OWNER-PD-20261216-01 §PD-06`。Reference默认；Copy须由用户明确执行且形成独立资产；Private Collection为独立Personal对象；Studio Project的research_collection/reading_note仍是Project资产，不转为Personal。
- B3 V1.65 §11.7.2（Personal对象）、§11.7.4（TypedRef/源对象引用）、§11.7.7（Personal API/Repository）、§11.7.8（Owner/Privacy/权利）。
- 308项策略表V0.2：XWK-007分类4，要求补齐Studio→Personal连接合同、源/目标责任、Reference/Copy操作边界；XWK-018分类5，B3设计依据完整、工程实现差异与生产迁移/备份证据待核。
- G1既有Studio Project/ResearchTask/ResearchCollection/ReadingNote边界；G3 WP-G3-04对WATCH→Personal连接的源端责任核定；G5对EXP证据读取与资格限制；G6-01/04/06对PersonalDataGrant、ResumeItem、删除/导出边界。

## 3. 当前main工程实现逐项核验

### 3.1 XWK-007 Studio→Personal

- Studio的research_collection与reading_note属于Project资产，由STC-03/项目Owner负责。
- Personal已有Save/Collection/ActionNote等独立对象和Repository；当前`personal.typed_ref_registry`只有启用source_type=work_revision，revision_required=true，且只允许用于saves/collections/notes。
- 当前没有Studio research_collection/reading_note的Personal TypedRef注册、来源访问适配器、显式Copy动作、独立Personal Copy资产创建或Copy来源谱系。
- Personal Collection是个人私有容器，不等同Studio Project research_collection；把Studio对象引用放入Personal Collection不转移源对象所有权。
- 当前没有证据证明Studio Project资产可以通过Personal Live入口直接引用/复制；不以表/组件存在认定XWK-007已接通。

### 3.2 XWK-018 Personal与Knowledge/World真源隔离

- Personal Repository将Saves、Collections、ActionNotes、Tags、Assignments写入personal域；源对象通过TypedRef引用，不直接写入world claim/evidence/relation真源。
- 当前TypedRef registry只允许work_revision；缺少其他来源类型不等于可弱匹配或自动放开。
- Personal与Identity共19张生产表均启用RLS；本次未读取个人内容。当前Grant/purpose/grantee生产记录均为0，PersonalDataGrant保持默认DENY。
- main有三份Personal迁移文件，但生产supabase_migrations.schema_migrations缺少对应三条版本记录；对应Schema/表已经存在且有数据。该来源/账本差异由G7核验，G6不修改Migration或生产表。
- 当前没有足够证据证明Personal/Identity数据已完成可恢复备份、时间点恢复、权限隔离恢复演练；此项由G7按数据库/安全专业责任核验。

## 4. B3 §11.7.14定点设计补充

本次在唯一B3原§11.7下新增§11.7.14，固化Owner PD-06既有决定，不新增Mapping：

1. **Reference默认：** 仅保存精确TypedRef@Revision和最小来源摘要；每次读取重新核验源Project可见性、源Owner/当前Membership、Revision、rights和消费者purpose。Reference不复制源正文、不转移所有权。
2. **Copy显式：** 仅由用户明确点击/确认触发；源权利、Project策略和当前访问条件允许后，创建独立Personal-owned资产，保存源Ref/Revision、创建动作和来源谱系。不得后台自动复制、不得用Reference冒充Copy。
3. **Private Collection独立：** Personal Collection是Principal私有容器，不是Project Collection；默认不对Project成员或其他Principal共享。
4. **源端不转移：** Studio research_collection/reading_note始终保持Project资产及STC-03责任；Personal关系、Copy或删除不改变Studio源对象。
5. **权利变化：** 源对象撤权、Project成员资格变化、Revision变化或rights变化时，Reference停止展示或重新评估；Copy是否可继续使用由复制时权利许可及后续权利规则决定，不得假定永久授权。
6. **删除边界：** 删除Reference仅解除Personal关系；删除Copy仅删除独立Personal副本；二者都不得删除Studio源对象。
7. **Grant边界：** PersonalDataGrant控制Agent/Provider读取Personal数据的用途/范围，不替代人类用户对Studio Project源对象的访问权；ProjectRole也不自动授予Agent读取Personal数据的Grant。
8. **真源隔离：** Personal札记、收藏、标签、偏好、Journey和用户表达是个人数据/用户贡献，不自动成为Knowledge/World事实、Claim或Evidence；用户贡献必须经过独立证据/来源/资格流程。
9. **Mapping边界：** XWK-007是跨工作面连接能力，不创建直接Mapping边或新的Mapping ID；本节仅补齐现有B3连接合同。

## 5. KEEP / ADAPT / ADD / 不准入

### KEEP
- Studio Project资产仍由Project Owner/STC-03持有；
- Personal Collection/Save/ActionNote由Personal Principal持有；
- TypedRef精确绑定Revision；不把个人关系写入Knowledge/World真源；
- Owner PD-06 Reference/Copy/Private Collection决策；
- PersonalDataGrant默认DENY，来源读取必须另行授权。

### ADAPT
- 按B3 §11.7.14建立Studio→Personal目标端连接，先注册经验证的Studio source_type和精确Revision；
- Reference与Copy使用不同动作/状态/对象归属；Copy需独立Personal资产ID与source provenance；
- 每次Reference读取重新验证Project可见性/Owner/Membership/rights/Revision；Agent/Provider读取另验PersonalDataGrant；
- 源权利撤回或Revision变化后，Reference失效/重评，Copy按许可条件处理；
- Personal与Knowledge/World写入路径继续隔离，用户贡献不自动升级为事实。

### ADD
- 不新增Mapping、第二知识真源、第二Personal Store或新的通用跨工作面API。
- 如现有TypedRef/Personal对象服务不能承载，先提交最小逻辑差异；Schema/Migration由G7核验后另行授权。

### 不准入
- Studio research_collection/reading_note自动转入Personal；
- Reference默认复制、后台同步、无明确用户动作的Copy；
- Personal Collection与Project Collection混同；
- Personal删除/归档删除Studio/EXP/WATCH/Knowledge/World源对象；
- ProjectRole替代PersonalDataGrant，或PersonalDataGrant替代源Project访问权；
- Personal用户贡献自动写入world Claim/Evidence；
- 新建X-05、XWK-007直接Mapping边或其他新Mapping；
- 生产TypedRef registry写入、Migration/RLS/GRANT/Storage/Runtime/部署变更。

## 6. 专业责任与验收标准

- STC-03：Studio Project源对象、Project Owner、Project Membership、ResearchCollection/ReadingNote及源Revision/rights。
- STC-04：Personal Reference/Copy/Private Collection、Personal Owner、个人关系和目标端展示。
- Knowledge/World原专业责任：用户贡献进入事实/证据系统必须独立完成来源、资格、权利与审核，不由Personal自动转化。
- G7：生产Migration账本、Schema、RLS/GRANT、运行身份和备份/恢复。

验收至少要求：
1. Reference默认只保存精确TypedRef@Revision，不复制源正文；
2. Copy必须用户明确动作、源权利允许，形成独立Personal资产及来源谱系；
3. Project资产仍由原Project Owner持有，Personal关系不转移所有权；
4. Project成员资格变化、源Revision/rights变化可阻断或重评Reference；
5. Personal Copy的删除不删除源对象，Reference删除只解除关系；
6. Agent/Provider读取Personal内容必须另有有效PersonalDataGrant；
7. Personal用户贡献不会自动成为Knowledge/World事实；
8. 真实验收同时具备源端Owner/Revision/rights、目标Personal对象、访问回执、删除边界与拒绝反例。

## 7. 独立反向复核与结论

反向复核确认：未把Owner PD-06的Copy解释为自动复制；未把Private Collection解释为Project共享；未把Personal Collection与Studio research_collection混同；未把TypedRef注册存在解释为Studio来源已注册；未把Personal用户贡献自动升级为Knowledge/World事实；未把PersonalDataGrant与ProjectRole混同；未创建直接Mapping边或新Mapping ID；未把迁移账本缺失转化为本包生产修改授权。

**最终状态：READY_WITH_LIMITATIONS。** XWK-007设计补充已原位整合，Owner PD-06既有决策得到可施工合同表达；Studio来源类型未注册，连接未实现。XWK-018设计依据完整，但三份Personal迁移账本缺席及备份/恢复证据不足由G7继续核验。上述限制不阻断G6组级设计依据闭环。

本包未修改代码/API/Schema/Migration/RLS/GRANT/生产数据/Storage/Runtime/Provider/部署；未复制Studio资产；未读取个人内容；未启动第三阶段或STC交接。
