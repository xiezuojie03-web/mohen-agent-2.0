# Personal Space个人兴趣脉络与继续体验技术规范

版本：V1.2  
文件身份：PDW-05已签收设计成果的工程继承整理件。  
适用范围：个人空间、兴趣脉络、继续过去的体验、个人旅程、收藏、稍后继续、札记及个人数据授权。

## 1. 产品定位

Personal Space不是账户设置页或普通个人资料页。它是用户与墨痕共同积累的个人兴趣脉络和体验连续性空间，核心价值是帮助用户继续过去的体验、看见兴趣线索及其变化，并将历史文化发现重新连接到当下生活。

## 2. 核心体验与个人对象

PDW-05签收的个人空间由五个功能区域及A—H八组个人对象/数据责任组织。身份与Account Status、User Level、Governance Grant、Project Membership必须分层表达：申请不等于授予，等级显示不授予权限，Membership不等同个人数据读取许可，账户状态也不替代授权判定。各组对象的定义、对象成员、真源和边界见本规范第8.2—8.4节；PDW-05最终签收章节仅作来源追溯。

- 兴趣脉络：组织用户明确表达或经用户确认的兴趣关系，不把点击/停留直接等同于偏好。
- 继续体验：恢复用户主动保存或系统有充分依据可恢复的对象、工作面和位置。
- 个人旅程：呈现用户参与过的体验及其可追溯对象关系。
- 收藏/稍后继续/札记/Resume：记录用户主动行为，并保留目标对象及修订引用。
- 个人控制：用户能够理解和管理个人记录、授权范围及隐私状态。

上述是产品对象与语义边界，不代表当前存在完整的生产数据Schema或持久化服务。

## 3. 私有数据与授权边界

个人记录属于受保护的个人数据。所有读取、写入、恢复和跨面引用都必须经过服务端Actor、Owner/Project作用域、ACL及PersonalDataGrant等有效合同核验。Operator跨所有者访问等风险不得因管理界面可见而默认为合法。撤权后停止后续访问，并保留必要审计事实。

## 4. 继续体验与跨面恢复

Resume应关联明确的目标对象/修订、来源工作面、返回锚点和恢复所需上下文。恢复时必须重新核验对象仍有效、当前用户仍有访问资格、相关权利未撤回；失效对象不得自动复活。跨面传递的是最小引用和情境，不是权限Token或私有正文副本。

## 5. User Level与身份显示

若显示用户等级，必须表达真实已分配等级及其来源，不得将申请、建议或原型默认值呈现为已授予等级。等级显示本身不授予权限。当前阶段B既有审查已指出User Level及个人数据专业合同承接仍需核验；本规范不虚构等级算法、数据库字段或授予流程。

## 6. 明确未实现/待核验事项

PDW-05最终自检明确：个人空间数据库Schema/迁移、User Level、Governance Grant、Project Membership服务端模型、PersonalSave/ReadLater/Note/Resume/Interest服务及PersonalDataGrant未实现或未验证；EXP个人数据隔离及Operator跨所有者访问修正仍需工程核验。上述项目保持NOT_IMPLEMENTED / NOT_VERIFIED / DEFER，不能因设计整理而转为PASS。

## 7. 权威来源

- PDW-05正式入口：`tasks/implementation/PDW/PDW-05_个人空间完整产品体验与数据架构规划正式入口_V0.1.md`，Blob `13a0781652de2763830bc5fda5a5f9c67d8faddb`。
- PDW-05 R5最终交付自检：`tasks/implementation/PDW/PDW-05_R5_最终交付自检与正式收口报告_V0.1.md`，Blob `fa5b290986f3a1bc335be2781600fbe2482ebe5b`。
- PDW-05最终专项原型V1.1：`tasks/implementation/PDW/prototypes/墨痕_PDW-05_全平台整合原型_V1.1.html`，Blob `da0fe228dea58b0cd1b6a89664491666a08e49c5`（仅专项历史溯源，不是全平台原型）。
- 适用专业合同：`specs/SECURITY_ACCESS_CONTRACT.md`、`specs/DATA_CONTRACT.md`、`specs/API_TOOL_CONTRACT.md`。User Level/PersonalDataGrant正式合同缺口需在阶段B核验，不在本文件补造。

## 8. 独立工程衔接补充（V1.1）

### 8.1 五个体验区域

1. 探索概览：个人探索世界、近期进展、重要线索和可继续事项；
2. 兴趣脉络：用户主动表达/整理、合格行为证据、经确认兴趣主题及其时间/关系演变；
3. 继续体验：从HOME、EXP、WATCH、Studio等合法来源恢复原问题、对象、精确修订、焦点、进展和下一步；
4. 我的旅程：用户主导组织长期问题、体验节点、分支、Checkpoint、阶段成果和回顾；
5. 个人资料与控制：身份资料、偏好、隐私、Agent数据授权、通知偏好、导出/删除和账号安全。

五区共享同一主体身份、隐私控制、个人对象引用和全局墨痕上下文；不是五个独立数据库，也不要求五个Agent。

### 8.2 A—H个人数据对象目录

| 组 | 对象 | 真源与边界 |
|---|---|---|
| A 身份与控制 | Principal、AccountIdentityRef、PersonalProfile、PersonalPreference、PersonalPrivacySetting | Auth/Account是真实登录身份；个人资料/偏好/隐私由个人空间维护；不得把旧user_id/roles/status误当完整Principal+Account+Level+Grant模型 |
| B 兴趣脉络 | InterestTopic、InterestExpression、InterestEvidenceRef、InterestCandidate、InterestRelation、InterestEvolutionEvent、InterestSuppression | 用户表达、整理、行为证据、Agent候选分开；候选须解释、可拒绝/撤回，用户确认后才进入正式兴趣 |
| C 体验与收藏 | PersonalExperienceRef、PersonalActionNote、PersonalSave、PersonalEventEvidence、PersonalMilestoneRef | 个人空间保存跨模块关系/札记/收藏/行为证据引用；不复制源模块正文、Studio资产或治理审计 |
| D 恢复 | ResumeItem、CheckpointRef、RecoveryContext、RecoveryAttempt | 源模块生成Checkpoint并维护源状态；个人空间建立Resume索引和最小恢复摘要，目标端重新核权 |
| E 旅程 | ExplorationJourney、JourneyGoal、JourneyNode、JourneyEdge、JourneyBranch、JourneyStage | 用户主导；Agent建议不自动成为正式节点 |
| F 成长 | AchievementDefinition、AchievementEvidence、PersonalMilestone、GrowthReview | 只基于真实证据和用户确认；不以登录天数、时长、次数排名制造成就 |
| G 收藏与札记 | PersonalSave、PersonalCollection、PersonalActionNote、PersonalTag | 个人级收藏/专题集/跨模块札记；Studio research_collection/reading_note仍是项目资产，不与个人记录混同 |
| H Agent与授权 | AgentSuggestion、PersonalDataGrant、AgentActionReceipt、ConsentRevocation | 个人数据授权独立于D/L/G执行授权；撤回须阻止后续读取/动作并保留回执；外部Provider外发许可另行核验 |

### 8.3 数据身份、真源与隐私

个人数据分三类：个人记录（用户拥有的资料、偏好、收藏、札记、旅程、确认兴趣）；源业务引用（ExploreSession、Studio Project/AssetRevision、WorkRevision、WatchSession等，由源模块维护内容/状态）；Agent推断候选（候选兴趣、关系、旅程节点和恢复摘要草稿，不自动成为用户确认事实）。

个人空间不拥有HOME策展、EXP正式会话/证据/路径、Studio Project/13类资产/作品修订、publication作品/发布指针、WATCH资格/权利/撤权、Admin审核/Grant/Gate/审计或D/L/G/Runner/Registry真源。对源对象只保存source_type、source_id、source_revision或精确业务版本引用及必要恢复摘要；源对象变化/删除/撤权/修订后重新核验。个人空间默认私有；分享是独立、明确、可撤回动作。删除个人记录不等于删除源业务对象、正式作品、不可变修订或审计记录。

### 8.4 身份、等级与授权分层

- Principal：稳定个人数据主体；Account：认证/登录账户；两者语义分离。
- User Level：L1 Reader、L2 Explorer、L3 Creator，表示普通产品能力上限，不代表治理权限。新用户默认L1；L2可进行受限轻量研究准备与项目材料整理；L3开放正式Studio创作、作品修订和交付准备。
- Project Membership/Role：仅在指定Project内生效；不由L3自动产生。
- Governance Grant：由Owner按业务域/项目/对象/动作/数据可见范围/purpose/期限签发、可撤销；不由User Level或角色名称自动推导。
- Account Status：pending_verification、active、suspended、disabled、deletion_requested、deleted_or_anonymized等状态须由服务端状态合同定义。
- Owner身份是平台最高治理责任主体，不是普通User Level或旧roles[]中的Operator/Reviewer标签。
- Admin治理权限不由L1/L2/L3自动获得；Reviewer/Operator等治理责任需独立有效授权。

注册模型包含OPEN/INVITE/CLOSED；等级申请由Agent前置检查、Owner审核/预先批准规则处理；登录恢复必须重新核验账户状态和数据访问权限。真实注册、等级、Grant和Membership服务未证实时，原型只能标SIMULATED。

### 8.5 工程待裁决与验收

A—H对象语义已定义，但物理Schema、聚合读模型、PersonalDataGrant授权策略、等级审批服务、Membership/Grant/RLS、Resume索引和Agent数据治理服务未在本设计交付中宣称已实施。工程阶段必须按适用专业合同确定物理模型、权限、幂等、版本冲突、删除/导出和审计；未裁决项保持HOLD/NOT_VERIFIED，不允许工程执行者自行发明权限或将个人数据暴露给Agent。

验收至少覆盖：五区职责无重叠；兴趣候选未经确认不成为正式兴趣；恢复精确到源对象/修订/焦点且重新核权；个人旅程由用户控制；成长只依据真实证据；A—H对象与源业务真源不混；个人数据默认私有；撤权后停止访问；删除个人记录不误删源对象。

本规范前文所列PDW-05正式入口、R4/R5报告仅作来源追溯；五区、A—H对象、身份等级和授权语义已内化，不要求工程执行者回读PDW历史材料。

## 9. 个人数据生命周期施工补充（V1.2 / A18-W4b）

本节承接Owner已签PD02/08，不重开两项权利。§6为早期快照；现行已实现Personal域、导出/删除API及实际迁移以CAPABILITY_STATUS与Batch真实证据为准。用户看到按对象和存储副本逐项的结果，而非简单全清/未清。

### 9.1 范围与导出

保留现有导出选择的profile/preferences/saves/collections/action_notes/tags/grants/source_references/personal_experience/personal_copies，ZIP+Manifest，用户同一Principal私有认证与哈希凭据、7天默认（更严格规则缩短）。Personal Copy已确有独立路径，当前旧删除预览称无Copy不得作为事实。新增跨域本人会话、个人上传及独立个人创作等范围须由各源服务先按真实Owner/Project/rights精确提供可导出的个人内容；不会默认打包项目源证据、他人消息、发布正文、第三方原件。逐类别状态 AVAILABLE/EMPTY/NOT_SUPPORTED/NEEDS_RIGHTS_CHECK/EXCLUDED/ERROR，分别给出真实数量/版本/排除原因，不得因当前包未支持而声称没有存储（现有public.conversations确存会话）。选择快照在预览给出scope/refs/limits/manifest digest；提交核对同一主体、来源可读权利和版本；变化重新预览。已有25MiB上限保留，超出透明说明并允许用户缩小明确类别/时间范围（新分页/分包未实装不得承诺），不静默丢内容。状态沿既有真实Job/Receipt QUEUED/GENERATING/READY/FAILED/EXPIRED/REVOKED，具体实现枚举映射经过Catalog；下载每次重核主体、未撤权/到期、实际包和必要源权利；失效立即禁下载/签发，副本清理后另记purged_at及实际回执，后台未完成显示“已禁用，副本待清除”，不能以凭据失效冒充清除。

### 9.2 删除范围、影响及实际效果

1. 原ITEM四类、PERSONAL_SPACE继续按现有真实隔离函数及明确预览/二次确认。目标增加精确Personal Copy、本人普通Conversation、个人上传（独立自有）、个人创作/Asset@Revision和ACCOUNT各自范围；跨项目Studio创作/原件、共享或正式已发布成果走原域成员/作者/来源权利、撤回和依赖审查。本人不必有Agent Grant才可行使自己权利，但不是自动有权删整个共享项目。未具备安全执行器的类别返回NOT_SUPPORTED/NEEDS_REVIEW及明确源域接收责任，不接受范围后再偷偷跳过。
2. 预览冻结可信Principal、scope、精确目标及版本、依赖清单/分类、当前Grant/导出、P08/cache/index/派生物、安全或法律持有、策略版本、备份可能副本及确认digest；不同人/目标/策略/版本/hold变化拒绝旧确认。确认执行及retry重核；不把删除同一类别外对象、Studio源、其他用户记录纳入。对话依W3状态和精确权限；真正Copy才可删其独立字节、引用和副本，不删其source。对L6 WatchSession、EXP、Studio各域个人关系通过原合法域调用，仅在范围确认为用户级相应数据时执行，不以删Personal Resume等同源会话清除。
3. 执行先阻断即将清理的对象新消费和可能新增副本，撤相应Grant/凭据（整单合法ALL hold继续保护原BLOCKED无破坏动作 semantics；独立普通处理撤权请求仍按既有权限）；受控事务按依赖清除用户关系/自有数据或标不可读，外部存储和异步派生分别作幂等清理；实际物理删除不能与仅软删除混同。失败/未知先按原操作键、目标版本、实际receipt对账，不自动删除未纳入的新目标。范围中可删和暂留分开，PARTIAL含真实原因及复核入口。最小审计仅保留可证明动作/真实授权/结果所需元数据，不保留正文、下载凭据或可逆摘要。
4. 每目标/副本回执为 LIVE_REMOVED、SOFT_DELETED_PENDING_PURGE、RETAINED_HOLD、WAITING_BACKUP_EXPIRY、PURGED_VERIFIED、RETRYABLE_FAILURE、UNSUPPORTED 或 UNKNOWN_COMMIT_RESULT；主库COMPLETED仅表示原明确支持范围完成，整体物理清除必须所有实际副本已核销且无持有/未知；保留审计的法律/安全依据及到期另列，不承诺已无所有痕迹。
5. 已软删本人的普通对象，自该时点禁止新读取及恢复，除非用户尚处已批准明确恢复期且主动提出（缺批准恢复期限，不启用恢复；明确不可逆请求不设任意静默宽限）；物理purge最迟时间由SECURITY §12.2.2有效数据类别策略决定。未知策略保持隔离/待治理，不用任意过期删除真实数据。备份到期、restore阻断和hold解除同该节。

### 9.3 账户注销独立流程（尚未实现，身份域责任）

用户从账户安全明确发起本人请求，要求近期认证+准确范围二次确认；先预览同时拥有的账户绑定、会话、个人数据、Project/共享资产/发布及岗位/权限关系和保留理由。不用删除Personal替代注销。目标状态 REQUESTED→PREVIEWED→CONFIRMED→ACCESS_BLOCKED→CLEANING→PARTIAL/WAITING_RETENTION 或 CLOSED（另有拒绝、取消、失败、UNKNOWN，对已不可逆动作不允许撤销）；账户停用、登录禁用、会话/Grant/Provider与后台任务权限回收由身份域真实效果决定，使用最小身份保留映射防止孤儿源证据或误授予其他账户。唯一Owner等治理职责/最后合法管理员、正式公开和共享来源尚需依法/授权处置，不自动删库、转让或撤回所有作品；真实保留问题分项BLOCKED并说明复核路径。登录禁用后状态通知/查询必须由明确受保护仅限该请求的身份恢复/只读渠道提供，不能借普通会话继续读取私有数据，不储存明文令牌。最终CLOSED仅账户登录及范围内合法数据处置真实完成、保留和备份如实列示、独立身份确认；真正物理清除另以实际凭据证明。不提供当前未实现的账户注销成功按钮。

### 9.4 验收

继承现有隔离17/17和生产只读15/15（不表示真实线上写过）；用两个合成Principal+共享Project验证十类现有导出和后来从真实源确认的精确会话/Copy/上传范围、本人/他人、权利撤回、包过期/清理、失败重试、持有变更时确认失效。分别测试单对象软删除/物理清除、Personal空间删除但域源不动、独立Copy清理与源保留、会话和派生摘要回收、活动ALL/分类hold、备份过期与恢复抑制真实效果；账号注销先保护其他合法主体/共享源及真实会话阻断。真实生产删除、账户注销、备份策略/清理均尚未验，不擅执行。
