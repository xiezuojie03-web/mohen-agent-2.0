# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第二十五批1项施工准入核验报告

- **能力项：** HOM-011｜EXP探索入口
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.87 §4.2第一阶段步骤1.4
- **核验基线HEAD：** `a01f509e6cc450e61f52361795f88ea29d70ecc2`（已先修正CURRENT旧状态）
- **策略总表基线Blob：** `9ba1d13ea4139cc71ee1152ef451a8b494879ec1`
- **第四步I-1矩阵Blob：** `8e6278d8943f07accb727012db64ecaca0d01662`
- **第二步工程审计矩阵Blob：** `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`
- **B3 V1.42 Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`
- **核验边界：** 本批只进行只读核验和有限B线施工准入；不修改应用代码、API、Schema、Migration、RLS/GRANT、Storage、数据库/生产数据、Runtime、Provider、环境变量或部署；不执行生产请求/发布/G5资格变更，不签发G0—G5专业Gate。

## 1. 原始分类与前序结论继承

1. 策略总表将HOM-011列为第5类“设计依据完整、工程存在缺陷”，处理主线为B｜工程缺陷定点整改。
2. FE、BE、DATA均为“部分实现”；E2E为“无法验证”。E2E无法验证不得推断工程未实现或生产失败。
3. 第四步I-1矩阵确认HOME→EXP对象、修订、来源/证据及返回锚点有完整设计依据；本批不重新审查B3、不把该项改判为设计缺项。
4. 第二步V5.04矩阵第71行确认：HOME卡片可生成EXP链接并携带topic/card/object/objectType/revision/evidence/source/question/phase；EXP Live检索/空间读取底座存在，但HOME Live卡片为空，完整生产HOME→EXP链未闭合；既有E2E仅覆盖Demo模式。
5. HOM-003第十七批已准入G5逐卡typed card projection的有限B线整改，但其真实逐卡数据、G5/rights/source/evidence资格闭合仍为HOLD。HOM-011的HOME Live源端卡片输入直接受该未完成事项约束；这属于代码/合同可见的技术依赖，不据此擅自建立或升级正式Mapping关系。

## 2. B3与专业合同核验

- **当前正确交接身份：** B3 V1.42 §3.7的C-01明确为HOME→EXP；C-02为HOME→WATCH。HOM-011按C-01核验，不把HOME→WATCH的C-02责任带入本项。
- **HOME行为与交接：** B3 §11.3.3要求用户显式发起，传递topic/object typed ref、精确revision、question/intent、source/evidence refs、focus、视角、轨道phase和origin/return anchor；EXP目标端重新核验权限、purpose、scope、资格和权利；返回HOME恢复原视角、轨道phase、focus、question及必要观察状态，失效对象不得恢复旧权限。
- **范围与权限：** B3 §11.3.6将C-01列入STC-02 HOME范围；明确不传递资格/权限/私有原件，C-02 HOME→WATCH归STC-05；本项不得新增Watch API或替代STC-05验收。数据库Migration、Schema、RLS/GRANT、Storage、生产API扩展、Agent Runtime、Provider和部署均不在本次授权内。
- **跨面合同：** B3 §11.9 HOME→EXP要求传递perspectiveKey、cardId、typed objectRef、revision、sourceRefs、evidenceRefs，并返回原视角、原cardId、轨道位置和选中状态；ContextEnvelope不是权限凭证，目标端重新核验，路由跳转不等于业务交接成功。
- **专业体验合同：** `MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §3.3要求HOME主动选择主题/卡片进入EXP，只传递主题/对象引用、必要情境和返回锚点，不传受限正文或权限；EXP重新核权，返回时恢复原视图/卡片位置，失效锚点提供安全返回路径。
- **历史定位说明：** 策略表继承的V1.39历史定位文本含“§11.9 C-02”字样；该历史标签不作为本次交接身份依据。当前B3 V1.42 §3.7明确C-01=HOME→EXP、C-02=HOME→WATCH，本批以当前版本的C-01和§11.9 HOME→EXP行作为执行依据，不扩展C-02。

## 3. 当前main工程证据

### 3.1 HOME源端

- `apps/web/app/components/HomeDiscoveryStage.tsx` Blob `76833f4e1f0047ea182af0cc3b24fb3372cfef12`：
  - L86-L100：`exploreHref`已有C-01链接构造，携带from/return/topic/card/object/objectType/revision/evidence/source/question/phase。
  - L133、L178-L184：Live Feed读取后明确将`liveCards`置为空数组；注释说明当前G5无合格逐卡typed ref，保持诚实空态。
  - L222-L249：当前Host情境适配器使用Demo卡片/DEMO refs，不构成Live对象输入。
- `apps/web/app/actions/home-feed.ts` Blob `8530ecca4e37a4ca5c92b4a720326f0cd592b9cb` L19-L42：按六个topicKey及roam-all读取现有G5 visual_stage摘要；不创建HOME第二真源。
- `apps/web/lib/read-model-bridge.ts` Blob `020b40af3123211432e81959641cc57f832bfc07` L128起：读取G5合格world projection、story seeds、evidence pointers、timeline/visual摘要并按topicKey/run隔离；当前摘要类型不提供完整逐卡typed objectRef@revision、sourceRefs/evidenceRefs、rightsStatus/qualificationStatus组合。
- `apps/web/lib/home-perspectives.ts` Blob `bff8fa825fbbeeabce3ab91c5aa548aa694cdee4` L120起：既有PerspectiveFeedCard仅有topicRef/sourceRef字符串和派生cardId，不足以直接成为B3要求的Live正式卡片身份。
- `apps/web/lib/home-card.ts` Blob `a109f46d03ef3446d0aa73a0ea2f948d72177ab9` L52-L72：现有卡片构造器是Demo Fixture路径，toObjectRef固定`dataMode: DEMO`；不得把它直接提升为Live对象。

### 3.2 EXP目标端与接口

- `apps/web/app/explore/page.tsx` Blob `72d3d87e035b855e830bf8d76d62bc1eb4611af4` L6-L10、L71-L82：入口解析topic/card/object/objectType/revision/evidence/source/question/phase并说明目标端重验；但HOME origin的objectRef当前固定标记为`dataMode: DEMO`。
- `apps/web/app/explore/ExploreWorkbench.tsx` Blob `d03155de1620c57046b149f6f838a516daabc015` L134-L150、L157-L208、L603-L639：Live分支只读调用既有search/spatial接口，按origin.question启动检索；Live舞台没有消费HOME交入对象作为已核验Focus，也明确Live Session/路径持久化未接通。L543起的returnHref保留视角/card/phase/question等返回信息，但Live对象恢复仍受HOME无合格Live卡片限制。
- `apps/web/app/api/explore/search/route.ts` Blob `48658cd3c570b4b04570be3bbe84d602e04dec0b`：既有全库只读检索入口，先经guardRoute。
- `apps/web/app/api/explore/spatial/route.ts` Blob `19124b16f255e4f94f9e213fd6173afc74f8c378`：既有登录态空间证据只读接口，复用G5关系摘要与历史空间证据Repository；文本地点、空间关系和几何主张保持分离。
- `apps/web/app/api/explore/entities/[id]/route.ts` Blob `bcea83ab7982ecc2f18c02aca6996db25424143a`、`events/[id]/route.ts` Blob `bb0b00cd4b490bdfed13fa5caa117ebab953908d`、`relations/[id]/route.ts` Blob `21db75c8aa492735b655703634525693939e8cca`：资格投影生产方未就绪前均失败关闭返回423；本批不得放宽。
- `apps/web/app/api/explore/sessions/route.ts` Blob `ab46bbd67dcfcf750a37abbbdba7eb7e8b89e89a`存在登录态会话创建API，但当前ExploreWorkbench Live分支未接入Live Session/Trail/Branch持久化；不得将API存在等同Live路径已接通。

### 3.3 E2E与运行证据

- `tests/e2e/stc02-c01-home-exp-journey.spec.ts` Blob `0acf9a7ec3576afa0f27031fbf8c3e0bfdf0617a`：覆盖HOME→EXP同一对象身份、候选确认、回退/分支、返回HOME原卡片与轨道位置；测试显式进入Demo Session，并断言全程无/api、Supabase或Provider请求。
- `tests/e2e/stc02-exp-origin-context.spec.ts` Blob `72d0a040752373bcf89b70eb817e939e89566ff1`：覆盖topic/from/return/card/phase上下文、返回锚点和无效参数降级；不构成Live生产E2E。
- 本批未取得HOME→EXP真实生产运行日志；不得将Demo E2E、代码存在、Live search/spatial接口存在或HTTP成功推断为Live C-01通过。

## 4. 独立核验判断

1. **设计依据：完整。** B3/UX合同对C-01交接对象、目标端重新核验、返回恢复和失败边界已有明确要求；不准入A线补图，不重开B3。
2. **FE：部分实现。** HOME链接构造和EXP入口参数解析存在；但HOME Live卡片恒为空，且EXP页面把HOME交入对象固定标为DEMO，Live分支不消费对象Focus。
3. **BE：部分实现。** EXP Live检索/空间读取底座存在；但目标端对象/事件/关系详情资格投影尚未就绪并以423失败关闭，Live对象驱动Focus未闭合。
4. **DATA：部分实现。** G5摘要读取存在，但当前摘要没有可供C-01完整交接的逐卡typed ref@revision及来源/证据/资格/权利组合；实际HOME Live卡片输入依赖HOM-003逐卡投影成果。
5. **E2E：NOT_VERIFIED。** 现有C-01完整旅程只在Demo模式运行；真实Live端到端没有可用卡片输入和运行回执。
6. **依赖边界：** HOM-003是HOME Live逐卡输入的直接技术前置；目标端qualified detail projection及其专业资格边界另行保持HOLD。策略表原依赖关系仍为“未建立可验证关系，保持待核实”，本报告只记录代码/合同可见的技术约束，不擅自升级正式Mapping或宣称不存在其他依赖。

## 5. 本批施工准入结论

**`PARTIAL_ADMIT_B_EXP_LIVE_ORIGIN_CONTEXT_AND_RETURN_ADAPTER_ONLY; HOLD_HOME_LIVE_CARD_SOURCE_PENDING_HOM003; HOLD_QUALIFIED_OBJECT_FOCUS_AND_LIVE_E2E`**

### 5.1 有限准入范围

仅准入B线目标端适配器的有限工程整改：

1. 在现有`/explore`入口和C-01合同内，安全解析并保留HOME origin的topic、cardId、typed objectRef、精确revision、sourceRefs、evidenceRefs、question/intent、focus、perspectiveKey、phase和returnAnchor。
2. 显式区分Demo与Live输入；不得将Demo namespace/Fixture引用提升为Live对象。
3. URL参数仅是待核验上下文，不是授权/资格/权利凭证；目标端必须重新核验登录、对象、精确Revision、purpose/scope、qualification、rights及source/evidence有效性。
4. 对象或资格无法核验时，只能显示明确的HOLD/不可用状态，不得以相似对象、裸读world原始行或Demo内容替代。
5. 复用现有EXP路由、ContextEnvelope/Host适配和只读API；保留安全站内返回锚点及视角/card/phase恢复，不创建第二入口、第二Session真源或第二Agent。

本次准入只释放上述目标端适配器有限范围，不代表完整HOME→EXP Live交接已准入或完成。

### 5.2 继续HOLD的范围

- HOME Live源端卡片集合、逐卡typed ref@revision及source/evidence/qualification/rights数据：等待HOM-003获准整改实际完成并提供合格G5逐卡投影。
- EXP对象/事件/关系Live Focus与详情：qualified projection生产方未就绪，现有API 423失败关闭继续保持；不得放宽或裸读。
- Live Session/Trail/Branch持久化与Agent Runtime：现有H-12/H-13及P1-02/E-04授权/专业边界不因本批解除。
- HOME→EXP真实Live E2E、撤权/修订失效/返回恢复生产证据：当前NOT_VERIFIED，待源端和目标端前置条件满足后按授权执行。
- 不准入新增API、物理Schema/Migration、RLS/GRANT、Storage、生产数据/G5资格变更、Runtime/Provider、Vercel配置或部署。
- G229保持G_HOLD_RETAINED；85项历史触发保持NOT_VERIFIED；E00及正式Reviewer/G0—G5专业Gate限制继续继承。

## 6. 后续整改验收要求

- 合法Live来源输入必须具有稳定cardId、typed objectRef(type,id)、精确revision、topic/perspective、sourceRefs/evidenceRefs、qualificationStatus、rightsStatus和updatedAt；任一必需项缺失则拒绝形成已验证Focus。
- 对URL篡改、跨Owner对象、无效/过期Revision、source/evidence缺失、资格撤销、rights失效、topic不匹配及外部return URL执行正反向测试。
- Demo namespace与Live对象严格隔离；Demo E2E不得被标记为Live通过。
- 返回HOME应恢复原视角、原卡片、轨道位置及必要观察状态；对象/Revision失效时清除失效焦点并提供安全降级，不复活旧权限。
- 目标端对象/事件/关系详情继续使用合格投影；未取得专业授权和投影证据前保持423失败关闭。
- 完整Live验收必须提供真实认证主体、对象/Revision、来源/证据、目标端重验、返回锚点、持久化/审计回执及正反结果；必要生产证据另按专项授权获取。

## 7. 写入与验证边界

- 本报告为执行方逐项准入核验记录，不代替正式独立Reviewer或G0—G5专业Gate签发。
- 本批只读检查GitHub main源码、现有测试和正式设计合同；未运行测试/E2E，未查询生产数据库，未访问生产运行时，未修改代码/API/数据库/权限/生产数据/部署。
- 本批完成后只更新策略总表HOM-011的四个步骤1.4登记字段；报告、策略表、PLAN、AUTHORITY_INDEX、CURRENT及progress分别写入并回读。
- 步骤1.4累计数按已完成准入核验项计数，包含有限准入/HOLD；本批完成后为27/308。下一项按策略总表原始行序为HOM-016，不跳过、不按能力编号连续性推断HOM-012。
