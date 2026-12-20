# CURRENT｜墨痕 2.0 当前工程状态

更新时间：2026-12-20 17:54（UTC+8；MAB第五步第二阶段G1/G2生产证据复核）
当前状态以GitHub仓库main最新提交和现行权威文件为准。本文件只镜像状态，不定义工作范围、阶段顺序、准入/准出或授权。

## 当前权威文件
- 唯一施工计划：tasks/implementation/MAB/PLAN.md V6.20。
- 成果标准：MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md V1.2；执行协议TASK_EXECUTION_PROTOCOL.md V0.7。
- B3工程设计依据：MAB-B3全平台工程施工图册，当前正文V1.46。
- G1/G2准出矩阵：当前正文V2.2；G1/G2组级审查报告V0.3。
- WP-G1-08生产历史映射补充报告V0.3；WP-G1G2-02八项能力报告V0.4；G1 32项能力覆盖映射报告V1.1。

## 当前阶段与组级状态
- 当前阶段：MAB第五步第二阶段；本轮仅处理G1/G2，不启动G3—G7实际施工。
- G1/G2适用范围40项能力（G1 32、G2 8），11个工作包。
- 10/11工作包达到本阶段准出；唯一工作包级HOLD为WP-G1-08。
- G1：9/10 READY_WITH_LIMITATIONS；WP-G1-08 HOLD。G2：WP-G1G2-02 READY_WITH_LIMITATIONS。
- G1/G2整体HOLD，尚未达到组级正式闭环准出。
- STD-B02/STD-005原范围级HOLD已重判为动作级限制，不再阻断组级范围。
- WP-G1-02 D1—D7专业定义已确立，无Owner专业定义待决；ADM-004仅为未来有效政策明确保留具体Owner责任时的条件性机制，当前无Owner待决HOLD。

## 当前生产只读证据（2026-12-20 17:54 UTC+8）
Supabase项目mohen-cloud，本轮仅执行只读Schema、Migration Ledger及业务记录查询：
- studio.work_revisions 5条；publication.work_revisions 26条；按revision_id及work_id+revision_id精确匹配均为0；formal_revision_id非空0。
- studio.submission_snapshots 5条；publication.editorial_decisions 5条；publication.publication_snapshots 3条；publication.withdrawals 1条；publication.published_pointers 6条。
- 3条PublicationSnapshot引用Studio封套Revision，不是Publication正式Revision。
- 6条PublishedPointer均精确对应Publication正式Revision，但均无publication_id、studio_revision_id，且不匹配3条PublicationSnapshot。
- Migration Ledger 50条，最新20261209140000；main存在20261123120000 Migration文件但生产Ledger无该版本；Schema已有formal_revision_id及validated外键，执行来源仍需核对。
- 7条work_revision G5 GateAudit均由机器身份签发，valid_until已过期但current_valid仍为true；存在人类G5绑定，但未证明用于这些Revision。
- control.work_publication_decisions 8条，其中7条为machine-reviewer；identity.governance_grants和identity.project_memberships均为0。
- 资产数据137条AssetHead、4种asset_kind；10条UseEvent中9条为Agent读取、1条为探测记录，不能证明真实用户完成13类知识资产Drawer读取。

## 当前限制与责任
1. WP-G1-08：唯一组级阻断。5条历史Studio封套保持unbound/HOLD；3条旧PublicationSnapshot及相关决定/投稿记录不得冒充正式Publication正文链；WATCH/Admin正文读取、Snapshot/Pointer关联、历史GET/Restore及CAS/幂等真实E2E须由STC-03实施、STC-06集成验证。
2. STD-B02：B3 V1.46设计依据完整；P1-02/E-04专业Runtime授权未取得，Live动作继续HOLD。责任STC-01/03/06。
3. STD-005：B3 V1.46能力级设计映射完整；13类资产投影、真实用户读取和跨Owner权限仍NOT_VERIFIED。责任STC-03/06。
4. ADM-008：正式Revision指针身份存在，但PublicationSnapshot关联和真实发布/撤回E2E未通过。
5. ADM-031：人类Gate绑定存在，但当前WorkRevision GateAudit为机器签发且过期；Reviewer/Operator有效身份与Grant链未证明，需STC-03/05/06整改验证。
6. RLS：11张业务表RLS未启用；anon/authenticated对studio、publication、control schema均无USAGE权限且无直接表级CRUD授权。未证明普通匿名/认证用户可直接访问；不擅自修改RLS/GRANT。

## CI与生产部署
- 本轮文档写回commit 5d5c44477f8a0eed6c9380425f664d09e84d023c的workflow run 50611198364中，MHKA工程权威路由Guard失败：NO_CROSS_TOOL_AUTHORITY及PLAN_RUNTIME_SCOPE_MISSING；Typecheck/Tests/Build均跳过。
- 生产域名mohen-agent-2-0.vercel.app当前指向2026-12-11 READY部署commit 7c301d1496083bfec0f6b0be48b0950047ce1bb1；当前main核验基线不是该部署commit。
- 本轮未部署，未修改业务代码、Schema/Migration、RLS/GRANT、生产数据或Runtime；未运行真实E2E。

## 下一步
由STC-03按WP-G1-08 V0.3、G2 V0.4及准出矩阵完成既有工程整改；STC-06按既有授权完成真实集成与生产E2E。之后重新读取生产证据并复核WP-G1-08准出。在WP-G1-08解除前，不宣告G1/G2组级闭环，不启动G3—G7实际施工，不进入MAB第五步第三阶段。当前没有需要Owner重新确认的产品方向或Owner保留事项。
