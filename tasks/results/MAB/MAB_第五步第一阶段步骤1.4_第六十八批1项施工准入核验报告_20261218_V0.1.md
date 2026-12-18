# MAB第五步第一阶段步骤1.4｜第六十八批 DLG-006 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0
- 分支：main
- 起始HEAD：649847e9a8080b3739856f4091ab30722360cdc0
- 执行依据：PLAN V4.31 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- 能力：DLG-006｜D05可信发布/Read Model
- 批次类型：单项独立核验（A线设计依据补充）
- 步骤1.4计数：74/308 → 75/308
- 策略总表原始行序下一项：KNO-008｜L7参与记录

## 1. 核验结论

**PARTIAL_ADMIT_A_D05_STAGE_SPECIFIC_CONTRACT_MAPPING_ONLY**

DLG-006保留第四步既定第4类“设计依据部分覆盖”。P5 D05主规、P01—P08专业方法、L5持久化/G5独立资格/双消费者消费契约和B3 V1.42 §19.21/§9 S-03均已存在；本项不重写P5或重复KNO-006。缺口是这些合同尚未逐项映射为DLG-006独立能力的D05输入资格、P01—P08职责、六类L5版本输出、双消费者G5、P08精准失效、事件/Receipt、责任、失败恢复、终态及消费者交接验收。

**准入范围：** A线定点补齐D05能力级输入/输出、P01—P08方法边界、六类L5 Revision、G5双消费者资格、P08失效闭包、事件/Receipt/责任、失败回退/恢复、终态及视觉舞台/Agent消费映射；复用P5/B3，不新增物理Schema。

**不准入：** P01—P07的N01—N06发布组合AI作业代码施工、P03/P06方法绑定、DDL/Migration/Schema、真实G5生产签发、56条BR边准出、MIG-01、缓存/并发/回收/浏览器生产验证、Runtime、Provider、费用、部署或生产权限操作。P08确定性失效闭包已在代码中实现，不重复建设。

## 2. 本项来源与有效设计依据

- 唯一策略总表：tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv，Blob 657288bac3e37e01a7a8be43d00ef00287b576d8；DLG-006原始行序及四个步骤1.4字段此前为空。
- 第四步第五批C分类：tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md，Blob d8c323319925dca6554a87a22e3d4657b68a6186，#L118；维持第4类设计依据部分覆盖。
- 唯一B3 V1.42：tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md，Blob 7a82f6410396a44193484311eafc095c3b4c95ee；§9 S-03、§19.21 KNO-006。
- P5 D05可信发布主规：specs/data-production/standards/d05/主规_P5_D05可信发布与双读模型_V0.1.md，Blob 8dbb6ddbaf0279367180c1cb95d9cdfce35753a6。
- P5 L5持久化/G5/双读消费契约：specs/data-production/standards/d05/契约_P5_L5持久化_独立G5与双读消费_V0.1.md，Blob 4b9cd4be2f138c2428686356980e37ed56e99366。
- P5 P01—P08专业方法：specs/data-production/standards/d05/规范_P5_P01-P08可信发布专业方法与双读消费_V0.1.md，Blob 92e98e2e9a90f4217d309b9e43750cf4d0793562。

## 3. DLG-006阶段能力级映射（A线设计增量）

以下是P5/B3既有合同到DLG-006的能力级映射，不是新增物理Schema或八步串行流水线。P01—P08是专业方法，PD1—PD7是既有BR职责/控制节点，两者不可混名或互相替代。

| 映射项 | DLG-006承接的既有对象/字段 | 阶段责任与验收含义 |
|---|---|---|
| 输入与上游资格 | RootTask/ProductionRun/Project；当前G3/G4独立GateAudit/qualification_current；精确world claim revision、humanistic finding revision、evidence/source refs、G3/G4 purpose/scope、input fingerprint、rule/method version、dependency snapshot、rights、consumer | D05选入、生成候选、提交G5及消费前均重核上游G3/G4资格、来源权利、精确Revision、用途/范围/消费者与依赖；任一上游变化即阻断受影响分面并触发P08。 |
| P01—P07候选生成 | P01资格选入、P02世界投影、P03时空变换、P04有界解释组合、P05探索关系编排、P06证据返还、P07消费分面；method ID/version、实际调用子集、input/output digest | 只把已有G3/G4合格内容编排为候选，不新增史实、因果、坐标或未经审定解释；方法运行成功不等于G5 PASS。 |
| 六类L5成果 | world_projections、map_timeline_projections、agent_contexts、story_seeds、discovery_paths、evidence_pointers；artifact_id/revision、producer_method_version、source/upstream refs、dependency_snapshot、purpose/scope/audience/validity | 每类候选独立版本化、不可覆盖；记录来源与上游资格快照、用途/范围/消费者；不把L5投影反向写成L0—L4事实。 |
| 双消费者分面 | visual_stage与agent；同一L5 revision的consumer-specific facet、purpose、allowed_extent、display rights、dependency snapshot | 共享事实身份、证据、冲突、推断限制和撤权状态；视觉舞台与Agent分别申请/持有G5，不互相继承；Agent新问题需重新匹配用途/范围/有效时点。 |
| G5独立资格 | gate_contract_version、artifact_ref{type,id,version}、producer_method_version、source_and_upstream_refs、purpose、allowed_extent、consumer、dependency_snapshot、rule_version；review_ref、decision、evidence_refs、expiry/recheck、effective_at | G5对精确L5修订×用途×范围×消费者独立签发PASS/HOLD/REJECT/REVOKED/UNASSESSED；Producer、P方法、消费者和Owner不得自授资格。 |
| P08精准失效 | change_event_ref、changed_dependency_ref、affected_publication_revisions、affected_purpose_scope_consumers、dependency_paths、suspension_request、recheck_request、unknown_dependency | 只计算受影响的publication revision×purpose×scope×consumer×dependency snapshot；先阻断再重审；未知依赖失败关闭；不自行签G5、不全局清空无关分面、不复活旧Revision。 |
| 事件与Receipt | RootTask/ProductionRun/stage/job_id/attempt、input/output digest、L5 refs/revisions、P method versions、G3/G4/G5 audit refs、dependency snapshot、ResearchEvent/ExecutionReceipt/Checkpoint refs | 记录选入、候选生成、双分面、G5申请/裁决、P08失效、暂停/重审和消费者交接；Receipt证明执行可追溯，不是G5资格。事件名仅作语义映射，不新增事件表。 |
| 责任 | D05 Stage Owner/Producer、P方法执行器/Agent、独立G5 Reviewer、上游D03/D04 Owner、visual_stage/agent Consumer | Producer维护L5候选；独立G5 Reviewer按消费者/用途/范围裁决；Agent不能自授消费资格；P08只提出暂停/重审请求，不能修改G3/G4/G5裁决。 |
| 失败与恢复 | G3/G4失效、来源权利撤回、方法未绑定、候选缺失、消费者越权、依赖未知、L5 Revision变更、G5过期/撤权、缓存/并发/回收冲突 | 上游事实/解释问题回D03/D04；P方法缺失HOLD；依赖变化执行P08精准闭包；只重建受影响候选与消费者分面，生成新Revision并重新G5；旧审计保留，未知依赖不得当作无依赖。 |
| 终态与消费交接 | L5 artifact revision、当前G5 audit/eligibility、purpose/scope/consumer、G3/G4快照、dependency snapshot、validity/recheck | 候选默认UNASSESSED；只有当前G5 PASS且匹配同一L5 revision、消费者、用途/范围和依赖快照才可读；视觉PASS不代表Agent PASS；无有效资格时不回退到候选或旧修订。 |

## 4. P01—P08方法边界

- P01｜资格选入：校验对象修订、来源权利、G3/G4用途和依赖。
- P02｜世界投影：有界投影L3/G3对象与认识状态，不添事实。
- P03｜时空变换：将有资格的地理/时间精度转换为舞台/Agent分面，不虚构坐标。
- P04｜有界解释组合：只消费L4/G4合格解释，不新增未经审定解释。
- P05｜探索关系编排：在证据允许范围内编排探索关系，不把推测升格事实。
- P06｜证据返还：返回精确证据指针与可逆定位。
- P07｜消费分面：为visual_stage与agent分别形成消费分面。
- P08｜精准失效：计算依赖变更的影响闭包并提出暂停/重审请求；不是第七类L5成果。

## 5. 当前工程实现与缺口边界

1. P5主规、方法规范和L5/G5契约均标记DESIGN_TARGET_NOT_APPLIED；主规注明56条正式BR边仍DESIGN_HOLD、真实G5与MIG-01 HOLD、M0_NOT_RUN。不能把P5文档或研究示例当作生产资格。
2. d05-read-model-publication adapter已明确P01—P07发布组合依赖context.publishReadModels注入；N01—N06下游作业未实现，未注入即HOLD。
3. d05-fact-publish只产出确定性P02 world_projection；P03 map_timeline_projections和P06 evidence_pointers因method-binding仍HOLD且G5评审器无对应object_type分支，不得凑数伪造。
4. P04 story_seed/agent_context持久化迁移存在；但六类L5不等于全部已生成、已部署并经G5审核。P5契约要求优先复用现有表，本轮不建Schema/DDL。
5. P08确定性反向依赖闭包已在packages/data-access/src/invalidation.mjs实现：按publication_revision×purpose×scope×consumer×dependency refs计算影响，未知依赖BLOCKED，先阻断再重审；不得重复开发。
6. FE现有ProductionDiscovery仅展示已发布story seeds与open questions；WATCH入口重新请求已发布作品并复核pointer/qualification；未形成六类L5与visual_stage/agent双G5状态的完整D05工作面。
7. 现有d05-fact-publish、G5 stage-output和invalidation测试为合成/隔离测试；未取得真实六类L5候选、双消费者独立G5、缓存/并发/回收和WATCH/Agent生产E2E回执。

## 6. 逐项验收条件

1. DLG-006逐项回指B3 §19.21/§9 S-03及P5字段，不与KNO-006合并。
2. 输入精确绑定当前G3/G4、world claim/finding revision、source rights、purpose/scope/consumer及dependency snapshot。
3. P01—P07实际方法版本、输出Revision、来源和上游资格快照可追溯；P08只做失效闭包控制。
4. 六类L5成果各自版本化；缺失类别明确HOLD，不用别的对象或旧修订补位。
5. G5分别绑定visual_stage和agent，按artifact revision×purpose×scope×consumer独立签发；不由Producer/Agent/Owner自签。
6. P08精准计算受影响分面，未知依赖失败关闭，先阻断再重审；旧审计留存、不全局清空、不复活旧修订。
7. 无当前G5 PASS的消费者不得读取L5候选；视觉资格不继承给Agent，Agent新问题重新匹配用途/范围/时点。
8. P01—P07 N01—N06、P03/P06方法绑定、56条BR边、真实G5/MIG-01、缓存/并发/回收和Live E2E继续HOLD/NOT_VERIFIED，须另行授权验证。

## 7. 准入范围与限制

**准入范围：** A线D05能力级输入资格、P01—P08职责、六类L5 Revision、双消费者G5、P08失效闭包、事件/Receipt/责任、失败恢复、终态及视觉舞台/Agent交接映射补充；复用P5/B3。

**保持限制：**
- 不重写P5专业方法或L5/G5目标设计；不新增第二套发布/读模型/失效/Gate模型。
- 不把P方法执行、L5候选或P08失效分析视为G5 PASS。
- 不执行N01—N06发布作业、P03/P06绑定、Schema/Migration/PG、真实G5、MIG-01、缓存/并发/回收、Runtime/Provider/部署。
- 56条BR正式延期边保持HOLD；真实G5、MIG-01、M0与生产双读E2E继续HOLD/NOT_VERIFIED。
- 本报告不等于A线补充后的独立复核、B线施工许可、工程实现或生产验收。

## 8. 自检

- [x] 按策略总表原始行序确认DLG-006为第六十八批唯一能力；下一项KNO-008。
- [x] 明确P5设计完成与M0/G5/生产双读未验收边界。
- [x] 逐项映射D05输入、P01—P08、六类L5、双G5、P08、事件/Receipt、责任、失败恢复、终态与消费者交接。
- [x] 区分P08已实现与P01—P07未完整实现；不重复建设精准失效算法。
- [x] 未修改代码、数据库、权限、Runtime、Provider或部署。
