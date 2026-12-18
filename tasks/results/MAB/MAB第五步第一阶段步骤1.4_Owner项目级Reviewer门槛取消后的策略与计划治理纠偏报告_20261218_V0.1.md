# MAB第五步第一阶段步骤1.4｜Owner项目级Reviewer门槛取消后的策略与计划治理纠偏报告

- 日期：2026-12-18（UTC+8）；仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 起始main HEAD：9b374df16457766cbf80700a47b208919df77610；计划基线：PLAN V5.63
- 权威依据：MAB-OWNER-PD-20261216-01 §8（Blob 6f556dd6dba9ce815373b47a8d5ec3e0b48ca25b）

## 一、Owner裁决的有效边界

Owner裁决§8明确：MAB第四步308项分类与整体复核不再要求外部独立Reviewer签署作为验收前置条件；研究阶段由Owner与ChatGPT两方完成。ChatGPT负责技术研究、证据核验、交叉复核、技术自检和限制披露；Owner负责产品方向决策及第四步项目级最终验收。

不得建立临时外部Reviewer任职、授权、账户、只读权限、利益冲突登记、外部逐项复审、签署或撤权机制；不得要求外部人员重新审查308项。ChatGPT技术自检/交叉复核必须按真实执行主体记录，不得包装成第二个人的独立签署，不得标记FORMAL_INDEPENDENT_REVIEWER_PASS。

**G0—G5专业Gate Reviewer完全不变。** Producer不得自签，Agent不得签发，Owner不得代签专业Gate；ChatGPT技术自检及执行方内部复核均不得替代独立Gate Reviewer。项目级Reviewer门槛取消不等于取消专业Gate。

Owner仍是项目级最终验收主体。本纠偏不伪造Owner验收已完成；只确认当前Step5已获Owner后续正式授权，外部Reviewer不再构成Step1.4当前阻断条件。

## 二、需要纠正的现行状态

- 近期MOH-011、MOH-012、MOH-014步骤1.4报告/策略字段曾将“第四步正式独立Reviewer待签”列为B线阻断项。该条件与Owner §8冲突，现予删除。
- MOH-005/007/002等A线补充任务曾把“正式独立Reviewer签署”作为工程后续前置；应改为ChatGPT技术自检/交叉核验及Owner项目级最终验收，保留Stage C和各自技术/依赖HOLD。
- GL-007/008/009/010/017/018、KNO-006/007/008/009、ADM-020策略表中的项目级外部Reviewer措辞同步纠正。KNO-002的B3 §19.5.10及PLAN §4.2第三阶段3.3专业Gate/Reviewer要求保持；KNO-008的产品内Reviewer受控审核写入也仍是L7功能设计，不与MAB项目级Reviewer混同。
- 历史批次报告保留原文，作为当时状态记录；本纠偏报告、当前PLAN和策略总表是现行状态依据。

## 三、MOH-015信号政策决策边界纠正

策略表曾将MAB-OWNER-PD-20261216-01整体写成MOH-015信号分类决策。该表述不准确：该决策§8主要调整MAB项目级Reviewer治理；其中PD-07约束会话/消息历史不得自动升级为用户偏好、已确认事实或授权指令，但不是单独的信号分类决策。

MOH-015应遵循既有Owner批准的GlobalMoHen Conversation/Signal方向，不重开产品方向：
1. USER、AGENT、SYSTEM三类信号必须区分。
2. Agent推断、判断和建议不能冒充用户意图。
3. 系统任务状态、工具结果、权限/Gate状态和执行回执不能冒充用户确认。
4. Agent Runtime覆盖State、Context、Memory、Permission、Tools、Live Data、Evaluation，并贯穿Permission、Audit、Accountability。
5. 不虚构独立信号分类决策编号；通过设计补充明确Actor、Source、Provenance、Explicitness和Audit等必要边界。

## 四、策略/计划同步范围

- 策略总表：纠正上述项目级Reviewer阻断措辞；保留各项技术、依赖、生产证据和专业Gate限制。
- MOH-015：修正owner_decision_boundary，区分PD-07会话历史边界与GlobalMoHen信号政策。
- PLAN：A线设计补充的项目级复核改为ChatGPT技术自检/交叉核验与Owner最终验收；步骤1.4 B线状态不再等待项目级外部Reviewer；G0—G5专业Gate Reviewer保持独立。
- CURRENT/AUTHORITY_INDEX/progress：同步现行治理边界和计划版本。
- 不重写历史批次报告，不伪造独立Reviewer签署，不宣布Owner最终验收自动完成。

## 五、执行影响

- Step1.4累计仍为257/308；下一项MOH-015；51项四字段全空。
- MOH-011/012/014的B线限制仍由依赖核验、P1-02/E-04 Runtime专项授权、86 NOT_VERIFIED、G229 G_HOLD、A_G未闭合和E2E NOT_VERIFIED等真实条件决定，不因Reviewer门槛取消而自动准入。
- 不改变任何能力分类；不修改应用代码/API/Schema/DB/Migration/RLS/GRANT/Storage/Runtime/生产数据/部署；不运行测试或生产操作。

## 六、提交与回读

本报告与策略总表、PLAN V5.64、CURRENT、progress及AUTHORITY_INDEX同一Git tree/commit原子写入。提交后核验308项记录、39列、Step1.4计数257/308、MOH-015下一项和G0—G5保留条款。
