# 墨痕2.0｜MAB第五步第二阶段 G6｜Personal授权/行为/跨面范围核定及工作包分解报告

版本：V0.7｜日期：2026-12-20（UTC+8；G6七包全部完成）
核定main HEAD：82c93e4a9bc1f211ea309cf0411172142eccac7d
依据：PLAN V6.21 §4.2—§4.3；TASK_EXECUTION_PROTOCOL V0.8；CP-5 V2.1；308项能力最终处置策略表V0.2；B3当前正文V1.63；G3/G4/G5已准出成果。
原专业责任：STC-04。
本报告是第二阶段G6共享工程对象组范围核定，不是STC施工派工，不修改308项能力分类，不把旧A/B/C标签映射为G6工作包。

## 1. G6范围定义

CP-5 V2.1对G6的唯一上位定义为：Personal授权/行为/跨面；关联PersonalDataGrant、Owner/Consumer/用途/期限/撤权及跨工作面数据授权；默认DENY；LiveRegionPanels NOT_CONNECTED；XWK-007不得制造直接Mapping边。G6重点是把授权主体、用途、范围、期限、撤销与消费行为之间的关系准确落到Personal域和跨工作面接口，不默认开放个人数据。

G6按Personal域及其专属跨工作面连接核定：**31项能力、7个工作包**。其中包括25项PER能力、4项Personal专属XWK连接能力、1项Global Navigation授权状态可见能力GL-015、1项MoHen偏好能力MOH-005。能力ID是既有308项母集，不新增ID或Mapping。

## 2. 工作包分母与能力ID

| 工作包 | 共享对象/专业主题 | 能力分母 | 能力ID |
|---|---|---:|---|
| WP-G6-01 | PersonalDataGrant主体、用途、范围、期限、撤权及授权状态可见 | 5 | PER-001、PER-002、PER-024、GL-015、XWK-014 |
| WP-G6-02 | Personal概览、个人档案、札记、偏好与现有个人对象 | 7 | PER-003、PER-017、PER-018、PER-019、PER-020、PER-021、MOH-005 |
| WP-G6-03 | 兴趣脉络、候选证据与用户确认 | 4 | PER-004、PER-005、PER-006、PER-007 |
| WP-G6-04 | Personal Resume及来源工作面Checkpoint适配 | 6 | PER-008、PER-009、PER-010、PER-011、XWK-010、PER-025 |
| WP-G6-05 | Personal Journey、阶段、Checkpoint与生命周期 | 5 | PER-012、PER-013、PER-014、PER-015、PER-016 |
| WP-G6-06 | 个人数据导出、删除及跨对象关系清理 | 2 | PER-022、PER-023 |
| WP-G6-07 | Studio→Personal连接合同与Personal/world真源隔离 | 2 | XWK-007、XWK-018 |
| **合计** | **7个工作包** | **31** | **31项既有能力** |

工作包分母合计5+7+4+6+2+5+2=31；能力ID无重复。PER-019、PER-020、PER-025仍属于G6能力母集，但策略表明确为证据不足/未完成能力级B3审查，不获得新的设计或工程任务准入；在所属工作包内记录保持HOLD，不为凑包另造工作包。

## 3. 能力分类、准入与限制继承

- PER-001：分类1，既有Personal入口/域结构作为基线KEEP，不新增能力。
- PER-002、PER-003、PER-004—PER-018、PER-021、PER-024、GL-015、XWK-010、XWK-018：按308项策略表既有分类和具体工程差异核验；不得把代码存在直接判为Live闭环。
- PER-022、PER-023、XWK-007、MOH-005：分类4，存在明确设计依据缺口，须在所属工作包中完成定点设计补充及反向复核；不得扩展为新平台级体系。
- XWK-014：分类6，真实生产跨面身份/Account/Principal/Session/岗位/Grant映射与变更/撤销证据不足；仅形成证据要求，保持HOLD，不制造样本。
- PER-019、PER-020、PER-025：分类7，保持证据不足/能力级B3依据或关系未核实；不准入A/B/C式旧标签下的任何新任务，不创建新Route/表/Mapping。
- XWK-007必须按Owner PD-06决策区分Reference（默认）、Copy（用户明确动作且来源权利允许，形成独立资产）、Private Collection；Studio Project research_collection/reading_note继续属于Project资产，不转入Personal。不得为该能力创建直接Mapping边。
- XWK-010只存合法源TypedRef@Revision、Checkpoint引用、最小恢复摘要和ReturnAnchor；源模块仍是Checkpoint和恢复授权真源。
- XWK-018坚持Personal记录与world知识/证据真源分离；Personal关系删除不删除源业务知识。TypedRef必须注册并绑定精确Revision；无Grant/purpose/grantee默认DENY。

## 4. 跨组边界与去重

以下对象只作为G6依赖/接口，不重复计入31项能力或重做已完成工作：
- XWK-009及WAT-014/015/016/018：G3 WP-G3-04已核定WATCH源端Adapter与Personal目标边界；G6只核验STC-04拥有的Personal目标服务/Grant/Owner消费端，不重审WATCH源端，也不准入WAT-014/015/016/018实施。
- KNO-008、AST-013：Studio/Knowledge源端能力归G1；G6仅消费其PersonalDataGrant边界，不重审源端内容资产。
- HOM-007、GL-013：HOME/Global ProductLevel归G4；不因使用Personal数据而转入G6。
- GL-014、XWK-016：平台身份/多角色隔离归G7；G6只消费可信Principal和授权结论，不重做身份/角色底座。
- MOH-014：全局Agent/Host上下文恢复是跨组消费者；G6只负责Personal Resume服务/数据边界，不接管全局Host或Agent Runtime。
- XWK-007源端Studio仍由STC-03负责；G6只负责Personal目标端及跨面合同，不转移STC专业责任。

## 5. 当前main与生产只读基线

### 5.1 现有工程接入

当前main的Personal Live读取面已经接入Principal、Save、Collection、ActionNote、Tag和Grant；PersonalSpaceWorkbench将兴趣、Resume、Journey标为诚实HOLD。LiveControl显示PersonalDataGrant默认DENY和当前授权摘要；MyAccessPanel是项目Membership/平台治理Grant入口，不得与PersonalDataGrant混为一类。

PersonalGrantRepository当前提供本人Grant列表、REQUESTED申请、撤回及最小事件读取；创建申请不等于授权。服务端Owner来自可信Session→Account→Principal，客户端不能覆盖principal_id/owner_user_id。Grant激活接口仍保持503/HOLD，不能把申请记录解释为授权。

当前LiveInterestPanel、LiveResumePanel、LiveJourneyPanel仍未连接相应真实服务；main未见Personal兴趣、Resume、Journey、ExportJob/DeletionRequest完整服务链。Personal偏好MOH-005仍是本地即时状态，尚无持久化偏好对象/跨设备同步合同。

### 5.2 生产只读事实

- identity与personal两个Schema合计19张基础表；本次核验19/19均启用RLS，各表各有1条Policy。当前未发现anon/authenticated对这两个Schema的USAGE或直接表GRANT。
- identity.principals 4行、principal_accounts 4行且link_status均为VERIFIED；project_memberships 0行、governance_grants 0行。
- personal.personal_data_grants 0行、personal_data_grant_events 0行、grant_purpose_registry 0行、grant_grantee_registry 0行；因此没有可验证的生产授权样本，默认DENY保持有效。
- personal.typed_ref_registry仅有1种启用source_type=work_revision，revision_required=true，允许用于saves/collections/notes；不能据此推断Studio ResearchTask、EXP Session/Checkpoint或WATCH Session已注册。
- Personal现有对象表有数据，但本次不读取任何个人内容/正文；仅使用聚合行数和Schema/权限元数据。
- main存在三份Personal迁移文件：20261208120000_personal_01_identity_principal_mapping.sql、20261208121000_personal_02_grant_and_audit.sql、20261208122000_personal_03_personal_objects.sql；生产supabase_migrations.schema_migrations中三条版本均不存在，而对应Schema/表已存在并有数据。此迁移来源/账本差异归G7数据库/Migration专业责任核验；G6不应用迁移、不修复生产账本。

### 5.3 生产安全边界

Personal/Identity 19张表虽均启用RLS，但本次只读核验不替代Policy语义、函数SECURITY DEFINER、运行角色、迁移来源和备份/恢复的完整验证。任何生产Schema/Migration/RLS/GRANT/数据/备份修改均不属于G6；数据库底层与运行身份由G7核验。无生产Grant样本不等于授权链生产PASS。

## 6. G6执行顺序与工作包准出

严格依序WP-G6-01至WP-G6-07；每包回溯B3/专业合同/308策略，核对当前main与真实生产证据，形成KEEP/ADAPT/ADD/不准入、专业责任、验收证据、独立反向复核和正式成果；按包写回main。包级READY_WITH_LIMITATIONS不要求STC实际施工完成，但必须明确工程限制和后续证据要求。

G6整体准出条件：7/7工作包均有正式成果和反向复核；31项能力分母与包分母一致；跨组依赖不重复、不遗漏；Owner未决事项和生产限制显式保留；B3必要补充原位整合；权威索引、CURRENT、progress同步。

## 7. 本次核定结论

**G6范围正式冻结：31项能力、7个工作包。** 当前工作包完成数0/7；下一包WP-G6-01。G7范围与分母尚未核定，不在本报告预填数量。

本报告不授权生产代码/API/Schema/Migration/RLS/GRANT/Storage/Runtime/Provider/部署变更；不授权Grant申请、激活、撤回或Agent读取个人数据；不启动第三阶段；不向STC提前交付、派工或施工。


## 8. G6执行状态更新（V0.2）

| 工作包 | 分母 | 状态 | 成果 |
|---|---:|---|---|
| WP-G6-01 | 5 | READY_WITH_LIMITATIONS | tasks/results/MAB/MAB_第五步第二阶段WP-G6-01_PersonalDataGrant主体用途范围期限撤权与授权状态可见定点审查报告_20261220_V0.1.md |
| WP-G6-02 | 7 | READY_WITH_LIMITATIONS | tasks/results/MAB/MAB_第五步第二阶段WP-G6-02_Personal概览个人档案札记偏好与现有个人对象定点审查报告_20261220_V0.1.md |
| WP-G6-03 | 4 | 待执行 | 兴趣脉络/候选/用户确认 |
| WP-G6-04 | 6 | 待执行 | Personal Resume/来源Checkpoint适配 |
| WP-G6-05 | 5 | 待执行 | Personal Journey生命周期 |
| WP-G6-06 | 2 | 待执行 | 个人数据导出/删除合同 |
| WP-G6-07 | 2 | 待执行 | Studio→Personal与Personal/world真源分离 |

当前G6累计2/7；WP-G6-02的MOH-005提案待Owner接受默认值/作用范围/同步规则，未获接受前不准入工程实施；PER-019/020/025继续证据HOLD。其他工作包不受此限制，继续依序推进。


## 9. WP-G6-03执行状态更新（V0.3）

WP-G6-03（PER-004/005/006/007，4/4）READY_WITH_LIMITATIONS；正式成果：tasks/results/MAB/MAB_第五步第二阶段WP-G6-03_Personal兴趣脉络候选证据与用户确认定点审查报告_20261220_V0.1.md。当前Personal Interest服务、候选生成和用户确认链未接入；UI只保留关系/时间视图结构与明确HOLD，不产生候选、不推断兴趣。G6累计3/7，下一包WP-G6-04。


## 10. WP-G6-04执行状态更新（V0.4）

WP-G6-04（PER-008/009/010/011、XWK-010、PER-025，6/6）READY_WITH_LIMITATIONS；正式成果：tasks/results/MAB/MAB_第五步第二阶段WP-G6-04_PersonalResume与来源工作面Checkpoint适配定点审查报告_20261220_V0.1.md。Personal Resume目标服务/来源适配未接通；WATCH生产表缺owner_user_id/revision_id；Studio通用Resume Route允许Operator访问且普通恢复路径未强制Owner，均保持不准入并交G7/源工作面处理。G6累计4/7，下一包WP-G6-05。


## 11. WP-G6-05执行状态更新（V0.5）

WP-G6-05（PER-012/013/014/015/016，5/5）READY_WITH_LIMITATIONS；正式成果：tasks/results/MAB/MAB_第五步第二阶段WP-G6-05_PersonalJourney阶段Checkpoint分支暂停恢复与归档生命周期定点审查报告_20261220_V0.1.md。当前LiveJourneyPanel只有设计结构和HOLD；Personal Journey API/Repository/表与Checkpoint/分支/状态事件均未实现。G6累计5/7，下一包WP-G6-06。


## 12. WP-G6-06执行状态更新（V0.6）

WP-G6-06（PER-022/PER-023，2/2）READY_WITH_LIMITATIONS；正式成果：tasks/results/MAB/MAB_第五步第二阶段WP-G6-06_Personal数据导出删除与跨对象关系清理定点设计审查报告_20261220_V0.1.md。B3 V1.65原位新增§11.7.13，标记PROPOSED/OWNER_ACCEPTANCE_REQUIRED；导出范围、交付、删除范围、保留期限、LegalHold和硬清除条件待Owner正式接受。未执行生产导出或删除。G6累计6/7，下一包WP-G6-07。


## 13. G6整体闭环与准出（V0.7）

G6七个工作包全部完成，能力分母31/31，工作包分母7/7；所有工作包结论均为READY_WITH_LIMITATIONS。正式整体闭环报告：tasks/results/MAB/MAB_第五步第二阶段G6_Personal授权行为跨工作面整体闭环与准出报告_20261220_V0.1.md。

G6组级结论READY_WITH_LIMITATIONS。MOH-005与PER-022/PER-023 Owner待决、XWK-014生产证据HOLD、PER-019/020/025分类7不准入、Interest/Resume/Journey未接通、XWK-018迁移账本/备份证据交G7等限制完整披露。上述限制不阻断G6设计依据准出；未授权任何工程/生产操作。
