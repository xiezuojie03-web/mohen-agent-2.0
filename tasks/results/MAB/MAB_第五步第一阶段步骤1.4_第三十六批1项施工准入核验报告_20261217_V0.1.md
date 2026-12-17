# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第三十六批1项施工准入核验报告

- **能力项：** EXP-004｜墨痕叙事引导
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.98 §4.2第一阶段步骤1.4
- **核验基线HEAD：** `d864470da292093a04670515eeefe21395af2d8b`
- **策略总表基线Blob：** `b6260a24c7af6f5d9b4e2a72b7292579020a737c`
- **第四步I-1能力级B3审查矩阵Blob：** `8e6278d8943f07accb727012db64ecaca0d01662`
- **第二步工程审计矩阵Blob：** `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`
- **B3 V1.42 Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`
- **EXP专业规范：** `tasks/implementation/PDW/唯一设计初稿交付包/技术规范/EXP/EXP探索导演与探索对象状态技术规范_V1.1.md`（当前内容V1.2），Blob `1defe6824136befda326052ea08c9e30cb74a288`
- **体验合同：** `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` Blob `0db641a25048096aa31cf8e557489b5d3d06a536`；`specs/EXPERIENCE_CONTRACT.md` Blob `9d001366ffaf8a262abc7883cc5885e0e15bc495`
- **G5发现投影路径：** `apps/web/lib/read-model-bridge.ts` Blob `020b40af3123211432e81959641cc57f832bfc07`；`apps/web/app/experience/jinze-water-net/surfaces/ProductionDiscovery.tsx` Blob `95bffe13f5c1e56a154012f013e9da7616f9449c`；`apps/web/app/experience/jinze-water-net/page.tsx` Blob `9e91e7d3f45257f276b36a5d14cc50def0bfb977`；`ExperienceShell.tsx` Blob `1721a181ffded664f64b6d534d35782113b13b84`
- **通用EXP路径：** `apps/web/app/explore/page.tsx` Blob `72d3d87e035b855e830bf8d76d62bc1eb4611af4`；`ExploreWorkbench.tsx` Blob `d03155de1620c57046b149f6f838a516daabc015`；Session Query Route Blob `37b88bfd99fb4034b1d21d6234920f1adc7081e6`
- **核验边界：** 只读核验main源码、B3/EXP/体验合同及现有G5读取路径；未运行测试/E2E，未查询生产数据库或Runtime，未发起生产请求，未修改代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/环境变量/部署。

## 1. 原始分类与前序结论继承

1. 策略总表将EXP-004列为第5类“工程实现缺陷，但设计依据完整”，责任主线B｜工程缺陷定点整改；FE/BE/DATA均部分实现，E2E无法验证。
2. 第四步I-1矩阵EXP-004行确认叙事引导、动态Surface、候选提示和证据抽屉已有设计；当前B3 V1.42定位为§3.2及附录C.1，按Mapping X-01/X-02继承，不新增稳定条款ID。
3. 步骤1.2第四批已完成EXP-004直接代码路径定位；本批只对照现有代码和依赖，不重复步骤1.2。
4. 前序EXP-001/EXP-002已确认Live多类型对象入口、Session/Focus和连续研究执行链未接通；本批只判断现有G5发现数据是否能在不越过这些门槛的情况下形成独立Live施工范围。

## 2. 当前main实际能力核验

### 2.1 已有发现内容与展示组件

- Demo EXP的`ExploreWorkbench`具备对象叙事、时间/空间/关系/比较/当下/未知Surface、问题提示、候选线索及用户确认；这些属于Demo旅程，不能证明通用Live EXP。
- `ProductionDiscovery.tsx`确实存在，接收`ProductionRelationSummary`，读取`summary.stories`与`summary.openQuestions`；故事明确标注“墨痕的解释 / 尚未证实”，未决问题显示缺失证据。
- 该组件当前位于`apps/web/app/experience/jinze-water-net/surfaces/`，由Jinze专用`ExperienceShell`消费；不是通用`/explore`主舞台的子组件，也未被通用`ExploreWorkbench`引用。
- Jinze专用`ExperiencePage`在服务端调用`readProductionRelationSummary("jinze")`并将结果传给`ExperienceShell`；它是主题专用体验路径，不证明通用EXP Live已接入。

### 2.2 G5真实发现读取路径

- `readProductionRelationSummary(topicKey)`调用`consumerContext('visual_stage')`，仅在请求动作是display时继续；按topicKey筛选world_projection，并使用该投影的run_id圈定同次生产的story_seeds/evidence等数据，避免跨主题串味。
- world_projection、story_seed及evidence_pointer读取均通过G5 `qualification_current`、`gate_audits`和`qualification_allows(..., 'visual_stage', ...)`校验；因此这是已存在的visual_stage合格只读投影链。
- 但当前通用`ExplorePage`明确不读取生产G5/read_model；数据模式与Live只读调用由`ExploreWorkbench`客户端分流。通用EXP没有自己的G5发现数据读取/Consumer用途适配，也没有把`ProductionRelationSummary`传入Live主舞台。
- `visual_stage`资格不自动等于EXP消费者授权。不能仅因Jinze页面可读取G5 story_seeds，就推定通用EXP可以直接复用该读取身份、topic范围或数据用途。
- `ProductionDiscovery`仅呈现故事statement和未决问题/missingEvidence，不显示完整source/evidence refs、Focus/Claim/Revision上下文；它是受限的发现摘要，不是完整叙事/证据闭环。

### 2.3 后端研究与Live主流程差异

- `/api/explore/sessions/:id/query`存在并调用`runResearch`，D04/D05 read_model有story_seeds/openQuestions；但通用Live EXP没有Session Query/Research Agent接线，仍主要调用`/api/explore/search`只读材料检索。
- EXP规范当前内容V1.2 §1—§7、§9.1—§9.7及产品体验合同§4.1—§4.5要求用户主导、候选与正式路径分离、证据/资格筛选、解释与事实分层、焦点/来源同步及无回执失败关闭。
- B3 V1.42 §3.2 X-01明确：PDW03-H13逐边证据未关闭前关系详情不得作为已验证关系；不修改Route、API、Schema、RLS或知识关系真源，后续实现须EXP/Knowledge/API/Security授权及逐边正反测试。
- B3 V1.42 §3.2 X-02明确：H-12未关闭前不开放完整持久化；Candidate、Focus、Transition、Trail/Branch及Checkpoint不能以Demo/内存状态代替真实服务端状态。
- 因此，单独展示已有G5 story_seeds并不能替代通用EXP Consumer授权、H-13证据边界、H-12 Session/Focus状态和用户确认链。

## 3. 施工准入结论

**准入状态：`HOLD_GENERIC_LIVE_DISCOVERY_ADAPTER_AND_SESSION_RUNTIME_REQUIRED`**

- **可继承范围：** 保留现有Demo叙事引导；保留Jinze专用ExperienceShell内的G5 visual_stage ProductionDiscovery；二者均不计为通用EXP Live能力完成。
- **本批不释放的新施工范围：** 不准入把Jinze专用ProductionDiscovery直接移入通用EXP，不准入通用EXP读取G5 story_seeds/openQuestions，不准入新增Consumer/purpose/API/Route/Schema或Live叙事Agent接线。
- **核心阻断：** 通用EXP缺少专属G5 Consumer/purpose与主题隔离读取路径；现有visual_stage资格不能自动授权EXP；X-01/H-13逐边证据、X-02/H-12 Session/Focus/Trail/Branch状态及EXP-001/002 Live接线继续HOLD。
- **组件边界：** Jinze专用ProductionDiscovery不能仅凭组件可复用就视为全平台EXP组件；若未来抽取为通用组件，必须先明确数据契约、Consumer身份、topic隔离、证据/解释标签和空态/错误态。
- **专业权限：** 本批不授权修改Route/API、Consumer/purpose、Schema/Migration、RLS/GRANT、Storage、Runtime、Provider、生产数据或部署。任何通用EXP读取适配须由EXP/Knowledge/API/Security专业责任方确认并取得专项授权。
- **G229：** `G_HOLD_RETAINED`，不因本批核验解除。
- **E2E：** `NOT_VERIFIED`；未取得通用Live EXP故事引导、来源/证据展示、候选确认、Focus同步及路径恢复的真实运行证据。

## 4. 解锁条件与后续责任

1. 明确通用EXP是否作为独立G5 Consumer，以及其purpose/scope、topicKey白名单、当前Owner/Session和可消费对象类型；不得借用visual_stage身份。
2. 由EXP/Knowledge/API/Security责任方确认只读G5 discovery projection的正式接口与权限；若复用read-model-bridge，必须保留G5 qualification、同run过滤和topic隔离。
3. 发现内容必须继续标注解释/尚未证实与未决问题；补足精确source/evidence/claim/revision引用及来源失效/资格变化降级，不得把story_seed升格为已证事实。
4. H-13逐边证据和H-12 Session/Focus/Trail/Branch/Checkpoint链按各自专业门槛独立解锁；叙事提示不能静默改变Focus或正式路径。
5. 取得EXP/Knowledge/API/Security及必要Persistence/Agent Runtime专项授权后，完成Live正反E2E及跨主题隔离、资格拒绝、证据缺失、来源撤权、空态/错误态和恢复验证。

## 5. 本批执行与状态

- 本批仅核验现有源码、G5 read-model bridge、专用Jinze体验调用路径、B3和产品/专业合同；未运行测试/E2E、未查询生产PG/Runtime、未执行生产请求。
- 未修改应用代码、API、Route、Consumer/purpose、Schema、Migration、RLS/GRANT、Storage、生产数据、环境变量或部署。
- 本批完成后仅更新策略总表EXP-004四个步骤1.4登记字段；独立报告、策略登记及状态镜像分别写入并回读。
- 步骤1.4累计计数按已完成准入核验项计数，包含HOLD；本批完成后为38/308。下一项按策略总表原始行序为EXP-015｜证据面板状态控制。
