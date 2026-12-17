# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第四十四批EXP-023施工准入核验报告

- **核验能力：** EXP-023｜发现记录
- **批次：** 第四十四批，策略总表原始行序单项批次
- **核验日期：** 2026-12-17（UTC+8）
- **施工依据：** PLAN V4.07 §4.2第一阶段步骤1.4
- **执行协议：** TASK_EXECUTION_PROTOCOL V0.4
- **核验基线HEAD：** `717813a0c132e482bc25c8efd00680d47f2cebea`
- **策略总表Blob：** `0f6608fe863fff0d59b8ca6a927c962251ac23ff`
- **第二步—第三步—第四步承接矩阵V0.3 Blob：** `16fc88c4fc282ce3c9bf72d5bf652626e725fbdf`
- **第四步I-1能力级B3审查矩阵Blob：** `8e6278d8943f07accb727012db64ecaca0d01662`
- **B3 V1.42 Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`
- **MHKA-03 Blob：** `337647e00de9d1e7927eb130bc16e4465eb3d4b3`
- **MHKA-04 Blob：** `1adfc849a2643deea5bf4bbf6c76464808df9a83`
- **KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT Blob：** `ea96bd0c5519e2f2dd0470f67daf841489ea44d7`
- **Data Production Protocol Blob：** `5a571d6e1ddf5dd069e30bacf2ee0aa9081b534b`

## 1. 顺序与批次边界

策略总表原始行序在EXP-022之后为EXP-023｜发现记录，再后为EXP-024｜以对象继续探索。EXP-023原始分类为第4类“设计依据部分覆盖”，责任线A；其具体缺口已明确为“EXP发现记录与D04/L4资产的映射、证据/关联/版本/状态保存合同”。因此本批单项执行A线设计准入核验。

EXP-024为第7类“证据不足，待核实”，能力级B3条款和Mapping尚未建立，不与本批合并，不按主题相似推定设计依据。

## 2. 共享证据清单

| 来源 | Blob SHA | 读取范围 | 适用能力 |
|---|---|---|---|
| 唯一308项策略总表 | `0f6608fe863fff0d59b8ca6a927c962251ac23ff` | EXP-023原始分类、设计缺口、FE/BE/DATA/E2E、责任线A、步骤1.4四字段 | EXP-023 |
| 承接矩阵V0.3 | `16fc88c4fc282ce3c9bf72d5bf652626e725fbdf` | EXP-023直接继承、E00依赖未决、G229保持HOLD | EXP-023 |
| 第四步I-1 B3审查矩阵 | `8e6278d8943f07accb727012db64ecaca0d01662` | EXP-023 CSV-row-29；B3 V1.39 §11.4.4—§11.4.7、§11.4.5 SAVE_INSIGHT；MHKA-03 §4、MHKA-04 D04、KALC §3/§13 | EXP-023 |
| B3 V1.42 | `7a82f6410396a44193484311eafc095c3b4c95ee` | §3.2、附录C.1、§5.2、§11.4.5 SAVE_INSIGHT、§11.4.6 InsightCapture | EXP-023 |
| MHKA-03 | `337647e00de9d1e7927eb130bc16e4465eb3d4b3` | §4历史文化对象/关系主张；KAD1资产、正式知识和资格分离规则 | EXP-023 |
| MHKA-04 | `1adfc849a2643deea5bf4bbf6c76464808df9a83` | §2 D00—D05责任表，D04产出L4发现与解释、独立G4 | EXP-023 |
| KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT | `ea96bd0c5519e2f2dd0470f67daf841489ea44d7` | §3候选/委托成果与来源权利；§10 humanistic_insight资产语义；§13独立正反验收 | EXP-023 |
| MoHen Data Production Protocol | `5a571d6e1ddf5dd069e30bacf2ee0aa9081b534b` | §0—§4 D04/L4/G4语义、D04设计目标未应用声明 | EXP-023 |
| ExploreWorkbench.tsx | `d03155de1620c57046b149f6f838a516daabc015` | #460 CANDIDATE_ACCEPTED路径转换；未见Live发现记录保存入口 | EXP-023 |
| exploration-model.ts | `d3c00e405cb34fd1f2bf9b3c89eac5713c9b2ffe` | 纯内存模型、Candidate/Transition/Trail/Branch，不构成发现资产服务 | EXP-023 |
| Explore Session Query Route | `37b88bfd99fb4034b1d21d6234920f1adc7081e6` | runResearch(question)返回research_leads，不持久化发现/依据/反证/状态修订 | EXP-023 |
| Personal Saves API | `4ef4208d9227bad5106061dbf11199247a14a8c0` | Owner-scoped typed ref；只允许BOOKMARK/READ_LATER/FOLLOW；返回COMMITTED | EXP-023 |
| Personal Save PATCH API | `fa914fb6df2094c88a2855ab2291fbe58a142619` | ACTIVE/PAUSED/REMOVED/SOURCE_INVALID、expectedVersion CAS | EXP-023 |
| Personal Objects Repository | `ec51fbb6d084a3d3e49928978c55ec4bf94a8121` | personal_saves读写、关系类型、版本和软删除 | EXP-023 |
| Personal Objects Migration | `726f47421163edf363959e5bc9df0ef78dc84fbc` | personal.personal_saves字段、关系约束、状态与typed_ref校验 | EXP-023 |
| explore_sessions基础迁移 | `b7bfe557f9a9fb7b8e62d8cf9d85bd1adc1bad7a` | EXP会话来源锚点基础，不含发现记录/证据关联/状态版本 | EXP-023 |

## 3. 设计依据覆盖情况

### 3.1 已覆盖部分

1. B3 V1.42 §11.4.5明确`SAVE_INSIGHT`是用户明确保存私人认识，必须返回真实保存回执，不自动进入Studio；它不是D04正式发现或L4资格。
2. B3 §11.4.6的`InsightCapture`定义了私人摘要/备注/未决问题的目标责任，并明确当前没有EXP私人认识服务；Live仍受个人数据授权/Schema门限制，Demo可模拟。
3. MHKA-03 §4要求历史实体、事件、变化、关系主张及空间主张各自具备稳定身份、证据、认识状态和有效范围；数据库外键、名称相似或导航行为不能证明历史关系。
4. MHKA-04 §2将D04定义为以A01—A12形成有界解释、比较、过程、当下联系与未决问题，唯一成果归属L4，资格为独立G4。
5. KALC §3规定成果先获得候选身份，检查来源、权利、证据、幂等和项目ACL；不得把外部结果直接写入world/meaning或Gate。
6. KALC §10定义`humanistic_insight`为研究资产类型，承载L4比较/当下连接/反观点；编辑选择本身不等于G4。研究资产、正式知识、资格、作品发布必须分离。
7. KALC §13的23项验收合同仍为DESIGN_ONLY/NOT_RUN；本轮不把设计断言转写为运行PASS。

### 3.2 具体缺失与必须补充的设计边界

当前缺口不是“缺少一个保存按钮”，而是EXP用户私人发现记录与D04/L4正式发现资产之间缺少明确身份和生命周期映射。A线补充必须逐项定义：

- **对象身份：** EXP私有发现/认识记录与D04 FindingRevision/L4正式发现分别是什么；是否复用`humanistic_insight`，若复用需定义其与EXP Session、用户Owner、项目、revision的关系；不得凭名称新造第二套L4真源。
- **认识身份：** 区分用户观察、私人解释、研究假设、已验证主张、正式D04发现；明确何者可为UNKNOWN、何者必须经D04/G4，不能把候选采纳或私人保存升级为事实。
- **证据与关联：** 保存精确TypedRef@Revision、Source/Locator、Claim/Evidence/反证、谓词、时空范围、依赖及证据状态；关系缺证或权利不明时保留UNKNOWN/受限状态。
- **版本与生命周期：** 创建、编辑、修订、撤回、失效、归档、重新核验；保持不可变revision与审计，不覆盖历史，不以旧资格快照复活当前权限。
- **权限与消费：** Owner/Actor、项目ACL、用途、展示/改编/下载权及撤权；私人发现不得默认跨项目、跨用户或进入HOME/WATCH公开消费。
- **D04交接：** 明确私人发现如何被用户主动提交为D04候选、由哪个D04 Owner生产L4、独立Reviewer签G4、如何回传正式FindingRevision引用；EXP不得直接写L4或自签G4。
- **与现有能力的关系：** `CANDIDATE_ACCEPTED`只代表探索路径Transition；PersonalSave的BOOKMARK/READ_LATER/FOLLOW只代表个人关系；`research_leads`只代表查询线索；三者均不能替代发现记录。
- **服务与持久化边界：** 设计唯一对象/事件/读写服务、幂等/CAS、恢复与失败关闭、验收正反例；当前仅形成逻辑设计，不授权物理Schema、API、Migration、RLS/GRANT或Runtime实现。

## 4. 当前main工程证据与逐层判断

- **FE｜部分实现：** Demo有候选采纳路径事件；当前Live没有发现记录创建、证据关联、修改/撤回或发现列表入口。EXP路径状态不等于发现资产。
- **BE｜部分实现：** `/api/explore/sessions/:id/query`只调用runResearch并返回research_leads；没有发现记录写入服务。Personal Saves API具备Owner scope、typed ref、幂等和回执，但仅支持BOOKMARK/READ_LATER/FOLLOW。
- **DATA｜部分实现：** `personal.personal_saves`保存typed ref、revision、relation_type、status、label_snapshot和row_version；这是个人关系记录，不是有证据/反证/关联/认识状态的发现资产。当前ExploreSession迁移不含discovery records、finding/evidence links、status/version或审计事件结构。
- **E2E｜NOT_VERIFIED：** PersonalSave Repository/API存在单元测试合同；本轮未取得Live发现创建、证据关联、修改/撤回、回读及继续追踪的E2E运行回执；未运行测试。
- **D04/L4/G4：** MHKA-04定义专业目标；Data Production Protocol声明`DESIGN_TARGET_NOT_APPLIED`，不能将设计规范当成当前生产D04已运行，也不能把G4资格推定为已签发。

## 5. 独立准入结论

<badge color="success">ADMIT_A_DESIGN_ONLY_LIMITED</badge>

**结论：** `ADMIT_A_DESIGN_ONLY_LIMITED; HOLD_B_ENGINEERING_PENDING_DESIGN_REVIEW_AND_STAGE_C_AUTHORIZATION; KEEP_G229_G_HOLD`

- **准入范围：** 仅准入A线定点设计补充，形成EXP私人发现记录与D04/L4正式发现资产之间的唯一身份、对象字段、证据/关联、版本/状态生命周期、权限/权利、D04候选交接及独立G4边界合同。
- **不准入范围：** 不准入B线FE/BE/DATA实现，不新建API/Schema/Migration/RLS/GRANT/Storage，不改PersonalSave语义，不把PersonalSave或CANDIDATE_ACCEPTED改造成发现真源，不执行Production/Runtime/Provider/部署。
- **限制：** G229保持G_HOLD_RETAINED；E00跨域依赖仍待核实，不等于无依赖；D04/L4/G4仍为设计目标未应用；Live E2E保持NOT_VERIFIED；正式Reviewer与Owner后续复核保持独立。

## 6. 本批完成与下一项

1. EXP-023逐项独立施工准入核验完成；准入仅限A线设计补充，不代表设计成果已经完成。
2. 本批未修改应用代码、API、Schema、Migration、RLS/GRANT、Storage、生产数据、Runtime、Provider或部署；未运行测试/E2E。
3. 步骤1.4累计由46/308更新为47/308；下一项按策略总表原始行序为EXP-024｜以对象继续探索。
4. EXP-024当前为第7类，能力级B3条款与Mapping未完成；须独立核实证据来源，不得从EXP-023主题相近推定其设计依据。
