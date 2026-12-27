# L5—L8 Consumption and Feedback Contract（目标）

> DESIGN_TARGET_NOT_APPLIED｜2026-10-15。基于handoff/local-b-20260930@8966d1b和现行P0—P5/BR规范。资料中的专业目标文件，未应用工程；真实Schema/绑定/运行待M0，ZIP未制作，真实G5/MIG-01 HOLD，56正式延期关系DESIGN_HOLD。

## 1｜默认消费

L5六类发布修订→按消费者资格形成L6体验；L7参与、L8文化新痕迹长期反馈回D00。逻辑层编号不等于新增表。真实G5、参与Schema/通用社区与MIG-01保持HOLD直到相应授权及证据。

## 2｜两消费者

视觉舞台与Agent共享同一内容身份/修订/事实/证据/限制，许可按purpose/scope/consumer分别检查。图像展示、文本引用、下载、局部裁剪、时空变换和路线可达不能互相继承。资格变化应影响两端真正使用的分面；独立有效分面保留。

视觉资产（world.visual_objects）经 G3 用途 + 当前 G5 投影为 L5 的 world_projections.payload.visuals 与 evidence_pointers（today_photo）：visual_stage 分面消费其展示权，agent 分面只消费文字引用与来源，二者许可分离。V1–V5视觉层级可沿用C4 §16作为历史设计来源，重建（V5）不得与史料图（V1/V2）同级呈现；当前视觉与体验权威为MHKA-02及H1/H2/H3组件合同，若有冲突以现行权威为准。C4 §16不再具有现行权威。

## 3｜返证

从L5发布refs出发，经实际L4（如果有解释）/L3→L2→L1→L0，保留原件/页面/区域/时间轴定位和权利。缺原件/依赖给局部失败，不伪造完整链。按需返证不是开放查询底层表的后门。

## 4｜反馈与补算

L6运行交互不是自动L7贡献；用户贡献与当代记忆不自动历史事实。值得生产的来源候选重新D00核来源/版本/权利；只需重新投影已合法资料时，从最小必要Owner重算，引用现有不可变版本，不强迫全链重取。无论入口在哪，实际上游资格仍须有效。

## 5｜撤权与回滚

改版、撤权、到期及规则变化按真实依赖停止相应消费；立即阻断不等新G5。独立审计追加、事件幂等、并发与缓存/离线回收有工程测试。回退仅仍合法旧链，否则HOLD，不删历史/原始资产。

## 6｜L7 Participation、L8 LivingTrace与可信同意（A18-W4b）

Owner未授权新增公共社区或直接写知识真源。沿现行L6（ExperienceEvent/Trace）与个人数据授权，L7仅是用户主动表达参与与提供文化线索的独立候选。沿已存在participation-feedback.mjs六种潜在文化信号：field_observation、correction、oral_history_lead、place_memory、living_practice_observation、media_contribution。明确用户自述、现场观察、引用他人说法、推断及附件分别记录，不补猜地点/时点/来源；空间/时间注明原表达、精度和不确定性，私人精确地点默认不公开。普通interaction/停留/浏览/Agent猜测不转L7。L8为可研究文化新痕迹候选，不是历史事实，既有consented_feedback是受限私人候选的可复用资产身份，不另造13类以外资产真源。

**逻辑对象/生命周期（字段名属施工合同不代表当前真实DDL）：**
- Participation@revision = 稳定ref、actor/principal/account可信关联（公共投影不含私有身份）、experience_ref@revision、event_type、实际用户assertion/observation、时空/精度、media/source refs@revision、uncertainty、created_at、row_version；只有显式提交才DRAFT→SUBMITTED_CANDIDATE，未同意或撤回不得推给L8。用户修改是新Revision，不自动继承同意。
- ConsentReceipt = consent_ref/version、真实subject/account/actor、participation/asset@revision及canonical digest、purpose/action（PRIVATE_RESEARCH_REVIEW、ADMIT_D00_CANDIDATE、PUBLIC_ATTRIBUTED_DISPLAY、PUBLIC_ANONYMOUS_DISPLAY、EXTERNAL_PROVIDER_PROCESS分别确认，无隐含互授）、recipient/scope、具体source/media permissions、policy_version、confirmed_at、effective_until?（实际明确策略/法律与许可约束，不填假值）、requested_visibility（PRIVATE/RESEARCH_ONLY/PUBLIC，沿B3 §19.2）及attribution_mode（NAMED/PSEUDONYMOUS/ANONYMOUS，独立于可见范围）、withdrawal_channel、idempotency及状态。当前未配置真实用途/接收者政策不激活，用户未选公开则requested_visibility=PRIVATE，匿名或化名公开须选择对应署名方式并明确另同意及可验证重识别风险检查。状态 REQUESTED/ACTIVE/DECLINED/REVOKED/EXPIRED/INVALIDATED，撤回终态只可新确认；无真实Consent禁止晋升或跨域消费。Agent仅提出，Owner转录的自我声明仅私人候选，不代主体授权。
- LivingTrace@revision = trace_type、精确Participation refs、观察内容与分类、来源/媒体/rights refs、consent ref/version及不确定性、真实review decision/ref、状态 CANDIDATE→PENDING_REVIEW→ELIGIBLE_SOURCE_LEAD 或 REJECTED/WITHDRAWN/STALE。独立Reviewer核可研究性、证据归属、第三方权利、主体同意、匿名与敏感性；此决定不代D00或G0—G5、不授公域权利。Reviewer真实资格/权限须按原专业授权，作者/Agent不自己签过。
- 仅明确允许研究与D00准入的Trace，以现有Studio任务/源登记接口交D00：source class living_culture_observation、实际提交来源精确refs、同意/权利/attribution版本、证据定位、观察/不确定性、具有授权的Project/Root和真实D00接收回执。来源无权/未验证或无合法Project/Root→HOLD；不能凭现有`livingTraceToD01SourceLead`直接进D01，名称可兼容但业务只形成待D00核的候选。D00→G0、D01及以后严格原链，L8不直接制造Claim/Evidence/World或消费者资格。
- 撤回首先取消新消费、活动候选、未执行受托任务及公开/Provider权限；在原consented_feedback受控撤回产生不可变终止修订并引用真正Consent、P08精确依赖检查，受影响D/L/G、L5、L6和已发布引用分别阻断、重新评估/合法保留；其他独立有效依据不受无谓删除。撤回Receipt标识确认时间、影响精确版本、实际下游处置/未知，已外发或备份不能假称物理删除。第5节“到期”仅指实际授权/策略期限，内容资格按W1现行规则。

验收：本人提交每类真实候选并只授私人review、具名/匿名另请求、不同主体/私有地点/第三方媒资拒绝、缺用途/无实际Receipt/旧Revision/撤回竞态拒绝；独立Reviewer拒绝与通过均可回读，正式进入D00真实Receipt且无直接写史实；撤回后原/派生访问受限、对账P08与保留审计，旧自声明撤回隔离正证保护。当前L7/L8没有正式直接Mapping Owner，不扩大M5-01范围；W6明确原卡中的责任接点/尚无任务准入的候选和后续真实Owner范围，而非新增Mapping。没有真实生产同意/公共社区/Provider/Reviewer使用，保持HOLD。
