# MAB第五步第一阶段步骤1.4｜第一百一十三批 PER-005 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`33680498864981e47f47e546d5694c804753b201`
- 执行依据：PLAN V4.78 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：PER-005｜兴趣主题整理
- 步骤1.4计数：119/308 → 120/308
- 策略总表原始行序下一项：PER-006｜候选兴趣联系

## 1. 核验结论

**ADMIT_B_DEPENDENT_ON_PER004_STC04**

PER-005继承第5类“工程实现缺陷、设计依据完整”。B3 V1.42 §11.7.10—§11.7.11已经定义InterestTopic、InterestRelation、InterestExpression、状态/版本/Owner约束、关系白名单、事件回执及API合同；无需新增A线设计。当前LiveInterestPanel只有本地视图切换和HOLD空态，没有真实主题列表、整理/隐藏/调整服务；通用PersonalTag/TagAssignment不等于兴趣主题。

**准入B线，但强依赖PER-004。** PER-004的P-03兴趣领域服务由STC-04先行实施；PER-005只复用该服务，提供主题查看、整理、隐藏/抑制、调整和关系维护，不新建InterestTopic表、关系表或第二套API。PER-004服务未完成前，PER-005不得启动实际实现；MAB第五步只登记准入，不接管P-03开发，STC-06只做最终集成验证。

## 2. 继承的能力级设计依据

- 第四步I-2批次39项能力级B3设计依据逐项审查矩阵V1.0，Blob `bdd530df8c8b7b4b175137dae7d7359f1bee4f26` CSV-row-3：PER-005第5类；FE/BE未实现、DATA部分实现；LiveInterestPanel仍HOLD；通用PersonalTag/TagAssignment仅为标签/对象标记，不支持兴趣主题实体、关系、状态或来源证据；工程差异明确。
- B3 V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee` §11.7.10：兴趣主题、表达、证据、候选、关系、演变事件语义；§11.7.11.2：interest_topics的title/description/topic_status/expressions/evidence_refs/row_version，topic_status仅ACTIVE/SUPPRESSED/ARCHIVED；interest_relations同Owner/RELATED_TO白名单/禁止自环与重复；§11.7.11.3：GET/POST `/api/personal/interests`、GET/PATCH/DELETE `/api/personal/interests/[interestId]`等逻辑API。
- PER-004第一百一十二批已准入B线本地隔离实施：其服务提供InterestTopic/InterestRelation/InterestEvolutionEvent真源；PER-005不得复制或另建同义模型。

## 3. 当前main工程差异

- `apps/web/app/personal/components/LiveRegionPanels.tsx`，Blob `7fea4790cae1d43b03c117cc7186879fe2fe7328` L43-L105：LiveInterestPanel的视图切换只改变本地view状态；主体仍显示未接入HOLD、无主题/关系数据，也没有整理/隐藏/调整操作。
- `apps/web/lib/personal-space.ts`，Blob `644e69a3ec579e47c6456db2db24d00a51e37561`：interest服务NOT_CONNECTED，H-14/H-15。
- `apps/web/app/api/personal/tags/route.ts`，Blob `6ecf268f499903db8ac39e8de1c517543a66122a`；`apps/web/app/api/personal/tag-assignments/route.ts`，Blob `4dc5c75ca9a3ea3f282406e9cae361a0abb75024`：仅通用标签与SAVE/COLLECTION/ACTION_NOTE目标关联；不支持InterestTopic、InterestRelation或兴趣状态迁移。
- B3 §11.7.11.2—§11.7.11.3明确PER-004负责P-03兴趣服务的本地表/Repository/API；当前main尚未出现兴趣领域服务或专属Route。PER-005不可越过PER-004独立创建第二份InterestTopic/Relation存储。

## 4. B线准入范围（依赖PER-004、责任STC-04）

1. **FE：** LiveInterestPanel接入PER-004真实兴趣服务；支持本人兴趣主题列表/详情、关系呈现、表达/描述调整、状态操作、加载/空态/错误/禁用状态；不使用Demo InterestPanel作为Live。
2. **主题状态：** 严格使用B3定义的ACTIVE、SUPPRESSED、ARCHIVED；用户“隐藏”映射为SUPPRESSED，“归档”映射为ARCHIVED；不自行新增HIDDEN或其它状态。
3. **BE：** 复用PER-004的`personal-experience-repository.mjs`、`personal-experience-api.ts`和`/api/personal/interests`、`/api/personal/interests/[interestId]`等Route；使用expected_version CAS、幂等键、write_receipts和追加事件；不新增PER-005专属兴趣服务/Route。
4. **DATA：** 复用PER-004的interest_topics、interest_relations、interest domain_events；不新增表/字段/迁移。规范化标题唯一性、同Owner关系、RELATED_TO白名单、自环/重复限制由PER-004真源负责。
5. **候选隔离：** PER-005只整理正式兴趣主题/关系，不处理PER-006候选联系、不自动确认候选、不将Tag转换成Interest；Agent候选生成仍须ACTIVE PersonalDataGrant且G2消费链通过。
6. **依赖与责任：** PER-004先在本地隔离PG完成InterestTopic/Relation/Events的基础服务及验收，再由STC-04实现PER-005 UI/操作；STC-06只做最终集成。PER-004未完成或其对象/API合同变化时，PER-005停止并按现有真源调整，不复制实现。
7. **验收：** 本人主题列表/详情、编辑表达/描述、SUPPRESSED/ARCHIVED状态迁移、关系新增/删除及来源引用、刷新恢复、双Owner隔离、匿名/伪造Owner拒绝、expected_version冲突、幂等回执、事件追加、无权/失效来源过滤；仅本地隔离PG。

## 5. 不准入事项与限制

- 不准入A线；B3 §11.7.10—§11.7.11已完整定义对象/字段/状态/权限/API。
- 不在PER-005新建InterestTopic、InterestRelation、InterestEvidenceRef、domain_events或独立Repository/API；必须复用PER-004。
- 不实施PER-006候选联系、PER-007确认加入兴趣、PER-008兴趣演变等相邻能力；按原始策略行序分别核验。
- 不应用生产Migration，不改生产Schema/RLS/GRANT/Agent Runtime，不访问生产DB/Storage，不运行生产HTTP/Runtime，不部署。
- 85 NOT_VERIFIED、G229 G_HOLD_RETAINED、PersonalDataGrant默认DENY、Agent候选生成G2 HOLD及生产E2E NOT_VERIFIED继续保持。

## 6. 最终结论与自检

**ADMIT_B_DEPENDENT_ON_PER004_STC04**

- 准入范围：B线依赖任务；先PER-004本地兴趣服务，后PER-005主题整理；责任归STC-04。
- [x] 不重复补A线设计；不创建第二套兴趣模型/服务。
- [x] 明确ACTIVE/SUPPRESSED/ARCHIVED状态；不增加未定义状态。
- [x] PER-005不处理候选确认，不把标签当兴趣。
- [x] 不接管PER-004或P-03开发；STC-06只做最终集成。
- [x] 下一项按策略总表原始行序为PER-006｜候选兴趣联系。