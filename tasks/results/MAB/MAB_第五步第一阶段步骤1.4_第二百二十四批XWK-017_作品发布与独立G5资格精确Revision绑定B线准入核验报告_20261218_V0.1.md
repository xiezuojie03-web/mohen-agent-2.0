# MAB第五步第一阶段步骤1.4｜第二百二十四批 XWK-017 作品发布与独立G5资格精确Revision绑定B线准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main
- 起始main HEAD：c17e57372b586f099180451b9b82917773d218a2
- 唯一施工计划：PLAN V5.95 §4.2第一阶段步骤1.4
- 执行协议：TASK_EXECUTION_PROTOCOL V0.5；AUTHORITY_INDEX §4.4
- 策略总表：tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv，写入前Blob SHA 3acf1618220531b0435f06ad8cfef7391b6a3c6c
- B3唯一施工图：V1.42，Blob 7a82f6410396a44193484311eafc095c3b4c95ee

## 1. 本批对象与顺序
- 严格承接第二百二十三批XWK-015（策略总表原始行300）。
- 本批唯一对象：XWK-017｜作品发布与知识资格分离（策略总表原始行301）。
- 下一项按原始策略行序为XWK-018（原始行302）；不得按能力ID数字顺序重排。
- 本批只准入B线定点整改要求；不实施代码、Gate签发、生产数据、数据库、权限、Runtime或部署变更。

## 2. B3 V1.42直接设计依据
- §3.6 W-01定义PublishedPointer/正式发布；§3.7 C-04定义Admin正式发布结果到WATCH的消费边；第5章G5 Consumer定义独立观看资格。
- 发布指针只表示作品正式发布/当前修订指向，不代表可观看资格。
- WATCH必须独立核验当前G5，并精确绑定work_id/revision_id、正文/标题/描述、consumer、purpose、scope、rights；内容或权利变化使资格失效并要求重新签发。
- 无当前有效G5、错误Revision、撤回、rights变化或跨consumer时必须拒绝消费；发布事件不得自动生成G5。

## 3. 当前main工程证据
| 层 | 当前main路径与Blob SHA | 核验事实 |
|---|---|---|
| FE｜Admin资格视图 | apps/web/app/api/admin/works/qualification/route.ts 6a4012a360893762e3fa28a907f841335f250157 | 只读读取已发布作品观看资格；不将发布状态等同G5。 |
| BE｜发布流程 | apps/web/lib/publication.ts 324e529f98f4d121082eba9b9b2f0e34ff9d9a83 | 发布流程调用ensureStudioWorkQualification；listWatchEligible逐件检查当前资格。 |
| BE｜独立资格 | apps/web/lib/studio-formal-qualification.ts 144fd429667c0b5a119623386b531054d8ba5ea8 | Studio发布前要求独立WATCH资格流程。 |
| DATA｜资格读取 | packages/data-access/src/work-qualification-reader.mjs dd4e631208edcfdb624d11c7c8bde7949bc8449e | 仅接受decision_origin=independent_gate，且精确绑定work/revision/正文/用途/范围/权利。 |
| FE/BE｜WATCH消费 | apps/web/app/watch/WatchGallery.tsx 51ba93eb8ba40059a040885e0b1949223c2c60a9 | WATCH入口使用逐件资格检查；无有效资格不得消费。 |

## 4. 生产证据与限制（继承第三步只读审计）
- 生产publication.published_pointers共6条。
- control.gate_audits有20条独立WATCH G5历史审计；按精确work_id+revision_id对照，只有2个指针对应历史审计。
- 6个发布指针均无当前有效WATCH G5（current_qualification_is_valid=false）。
- 当前资格表只剩1条WATCH记录，且不是有效消费资格。
- 测试定义存在；未取得发布后重新读取目录、逐个拒绝失效修订的真实E2E执行日志。
- 因此发布存在不等于可观看；历史审计不等于当前有效资格；本批不改判PASS。

## 5. B线定点整改要求
1. 保持PublishedPointer与独立WATCH G5分离；不由发布按钮/发布事件自动创建G5。
2. 每个G5必须独立签发，并精确绑定work/revision、正文/标题/描述、consumer、purpose、scope和rights。
3. 内容、修订、用途、consumer、rights变化时旧资格失效；新资格必须经独立Gate重新核验。
4. listWatchEligible与所有WATCH目标端每次读取重新核验当前PublishedPointer和当前G5；无资格、过期、错误Revision、撤回、跨consumer一律拒绝。
5. Admin视图分别展示发布状态与观看资格状态，不能用发布成功提示替代G5通过。
6. 对6个现有发布指针逐项对账；历史审计仅作为历史证据，不自动恢复为当前资格；任何补发/数据修复须独立Gate及生产授权。

## 6. 准入结论与限制
- 分类保持第5类｜工程实现缺陷，但设计依据完整。
- 准入：BLINE_ADMIT_PUBLISHED_POINTER_G5_EXACT_REVISION_BINDING_REQUIREMENTS_ONLY。
- 仅准入B线定点整改要求；不授权生产G5签发、数据修复、Schema/DB/RLS/GRANT、Runtime或部署实施。
- 生产6个发布指针当前均无有效WATCH G5；G229 G_HOLD、79关系生产证据HOLD及E2E NOT_VERIFIED保持。
- 本批未执行生产查询、API调用、测试、CI、数据库或权限变更。

## 7. 本批结果
- 步骤1.4正式累计：300/308（含准入HOLD/部分准入结果）。
- 四字段全空：7项；部分写入：0。
- 当前下一项：XWK-018（策略总表原始行302）。
- 本批不代表作品可观看，不解除任何HOLD/DEFER/NOT_VERIFIED。
