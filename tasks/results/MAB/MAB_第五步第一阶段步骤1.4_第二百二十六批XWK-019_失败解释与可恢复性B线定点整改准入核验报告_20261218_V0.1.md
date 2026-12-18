# MAB第五步第一阶段步骤1.4｜第二百二十六批 XWK-019 失败解释与可恢复性B线定点整改准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main
- 起始main HEAD：c62da9f9fa7e974b49913c94e5a8d3c9503d7bb6
- 唯一施工计划：PLAN V5.97 §4.2第一阶段步骤1.4
- 执行协议：TASK_EXECUTION_PROTOCOL V0.5；AUTHORITY_INDEX §4.4
- 策略总表：tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv，写入前Blob SHA 315805ce5c01f0cc90f0f51af55194492a6ce032
- B3唯一施工图：V1.42，Blob 7a82f6410396a44193484311eafc095c3b4c95ee

## 1. 本批对象与顺序
- 严格承接第二百二十五批XWK-018（策略总表原始行302）。
- 本批唯一对象：XWK-019｜失败解释与可恢复性（策略总表原始行303）。
- 下一项按原始策略行序为XWK-020（原始行304）；不得按能力ID数字顺序重排。
- 本批只准入B线定点整改要求；不实施代码、数据库、生产数据、权限、Runtime或部署变更。

## 2. B3 V1.42设计依据
B3 §2.4/§3.7/§6.1/§11.7.11.5及EXPERIENCE §2.3/§9.3、API_TOOL §10.4、AGENT/AGENT_PRO/PERSISTENCE已定义：
- 错误原因、责任方、下一步与可重试条件；
- TaskReceipt/ExecutionReceipt/Checkpoint分层；
- 幂等、UNKNOWN_COMMIT_RESULT、取消、过期、撤权和失败关闭；
- 源模块拥有权威任务/Checkpoint状态，Host只投影，不创建第二状态机/账本；
- ReturnAnchor回到准确工作面对象与阶段；
- 恢复前目标端重新核验Session/Owner/Project/Membership/Grant/Revision/rights/qualification。
设计依据完整，保持第5类。

## 3. 当前main直接工程证据
| 层 | 当前main路径与Blob SHA | 核验事实 |
|---|---|---|
| FE｜WATCH | apps/web/app/watch/WatchGallery.tsx 51ba93eb8ba40059a040885e0b1949223c2c60a9 | 目录加载失败、目录格式错误、entryFailed等状态有显式呈现。 |
| FE｜Studio | apps/web/app/studio/StudioWorkbench.tsx 68369dce2026a6d193e994c1450b97eb5f8b9007 | resumeNotice/继续任务/失败结果说明已存在，调用 /api/studio/research-tasks/:id/resume。 |
| FE｜EXP | apps/web/app/explore/ExploreWorkbench.tsx d03155de1620c57046b149f6f838a516daabc015 | 有域内错误/阻断状态，不构成跨面统一恢复。 |
| FE｜Personal | apps/web/app/personal/components/LiveRegionPanels.tsx 7fea4790cae1d43b03c117cc7186879fe2fe7328 | Live Resume仍HOLD，不伪造恢复项。 |
| BE｜Studio Resume | apps/web/app/api/studio/research-tasks/[id]/resume/route.ts 888a91a9211c00ef780db2b4dc89206d20c937a9 | 存在；按Session/guard、任务必须hold、预算授权与reason返回；动态目录实际为[id]，不是[taskId]。 |
| BE｜Personal | apps/web/lib/personal-api.ts dab1d3f3224b5761745cd582a53c092a687d0020 | TypedRef/Owner/Grant/错误码映射存在。 |
| BE｜WATCH | apps/web/app/api/watch/sessions/route.ts bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7 | 逐请求校验当前PublishedPointer。 |
| DATA｜失效 | packages/data-access/src/invalidation.mjs 18c2d46f8e22b0fb7bdd10b3a222ae48a235a99a | 依赖无法定位/反向索引无命中时BLOCKED失败关闭。 |

## 4. 生产证据与差异（继承第三步只读审计）
- control.production_runs共68条仍为RUNNING且finished_at全空；其中49条DONE、14条HOLD，状态与终态字段不一致。
- D01—D05 ResumeGrant journal共13条，均为CONSUMED/EXPIRED；不得复用已消费或过期Grant。
- 各工作面有局部错误/恢复处理，但没有可核验的同一任务跨面失败→原因解释→用户确认→源模块恢复→Receipt/ReturnAnchor返回的真实E2E证据。
- 以上沿用第三步只读审计结果，本批不重查或改写生产数据。

## 5. B线定点整改要求
1. 统一错误可读投影：reason、责任方、下一步、retryable、source/target、receiptRef、returnAnchor；保留源模块原始权威错误码。
2. 用户明确触发恢复；目标端重新核验Session/Owner/Grant/Revision/rights/qualification；权限撤销、过期、预算不足、旧Revision、未知提交结果均失败关闭。
3. 恢复必须经源模块resolve/authorize/build/record接口；Host只汇总，不持有第二状态机或事件账本。
4. 以Receipt确认幂等与UNKNOWN_COMMIT_RESULT；不可确认时提示人工核对，不自动重发付费模型请求。
5. 已消费/过期ResumeGrant不得复用；不自动把RUNNING记录改为DONE/HOLD，也不推测真实终态。
6. Studio Resume路径按当前main真实动态目录[id]核验；不得沿用[taskId]假路径。
7. 完成跨面正反向E2E、失败/撤权/过期/重复提交/网络中断/未知提交结果恢复与真实运行回执。

## 6. 准入结论与限制
- 分类保持第5类｜工程实现缺陷，但设计依据完整。
- 准入：BLINE_ADMIT_FAILURE_RECOVERY_AND_RETRY_REQUIREMENTS_ONLY。
- 仅准入B线定点整改要求；不授权生产任务状态修复、ResumeGrant重发、数据库/权限/Runtime/部署实施。
- 68条RUNNING终态不一致、13条ResumeGrant CONSUMED/EXPIRED、E2E NOT_VERIFIED保持；G229 G_HOLD与适用专业Gate保持。
- 本批未运行测试、CI、生产查询或生产变更。

## 7. 本批结果
- 步骤1.4正式累计：302/308（含准入HOLD/部分准入结果）。
- 四字段全空：5项；部分写入：0。
- 当前下一项：XWK-020（策略总表原始行304）。
- 本批不代表全平台失败恢复已经通过真实运行验收，不解除任何HOLD/DEFER/NOT_VERIFIED。
