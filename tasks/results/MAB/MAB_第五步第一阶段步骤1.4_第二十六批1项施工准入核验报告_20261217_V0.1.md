# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第二十六批1项施工准入核验报告

- **能力项：** HOM-016｜HOME内容稀疏状态
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.88 §4.2第一阶段步骤1.4
- **核验基线HEAD：** `4c4e87d78ed4e1e93382f432cb08b38bb32c3214`
- **策略总表基线Blob：** `ae6f362e1ab13a3a6352f45408486465e22e5e11`
- **第四步I-1矩阵Blob：** `8e6278d8943f07accb727012db64ecaca0d01662`
- **第二步工程审计矩阵Blob：** `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`
- **B3 V1.42 Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`
- **核验边界：** 本批只读核验和有限B线施工准入；不修改应用代码、API、Schema、Migration、RLS/GRANT、Storage、数据库/生产数据、Runtime、Provider、环境变量或部署；不执行生产查询/资格变更，不签发G0—G5专业Gate。

## 1. 原始分类与前序结论继承

1. 策略总表将HOM-016列为第5类“设计依据完整、工程存在缺陷”，责任主线B｜工程缺陷定点整改。
2. FE、BE、DATA均为“部分实现”；E2E为“无法验证”。本批不把E2E无法验证推断为工程未实现或生产失败。
3. 第四步I-1矩阵确认：HOME在无G5合格内容时有诚实空态，G5读取异常有独立错误文案，Demo内容有明确标识；但G5摘要未转换成可浏览的Live内容集合，稀疏内容状态仍不完整。
4. 第二步V5.04矩阵第76行及步骤1.2第四批报告确认：`readHomeDiscoveryFeedAction()`读取六专题与漫游总览G5摘要并返回READY/EMPTY/ERROR；当前前端只消费状态并将Live卡片保持为空，没有把逐主题摘要状态表达给用户；本轮无实际E2E运行日志。
5. HOM-003第十七批只准入真实G5逐卡typed card projection及HOME消费；其实际逐卡数据、对象/Revision、source/evidence、qualification/rights闭合仍待施工。HOM-016不得代替HOM-003生成卡片或把摘要提升为正式卡片。

## 2. B3与专业合同核验

- **B3 V1.42 §11.3.4 Live数据合同：** Live卡片必须具备稳定cardId、typed objectRef(type/id/revision)、sourceRefs、evidenceRefs、当前qualification/rights状态、consumer/purpose/scope及updatedAt；缺少必要身份/资格字段不得作为合格卡片展示。
- **主题隔离：** 六专题必须按各自topicKey隔离；专题无数据不得回退到其他主题或全局最新投影。“漫游全部”只能消费保留各对象主题身份且不会跨topic串味的合法聚合结果；当前无证据证明无topicKey的全局最新投影等同完整HOME Live Feed。
- **B3 V1.42 §11.3.7验收清单：** 无合格Live内容时保持完整舞台和诚实空态；Live资格仅展示逐卡typed ref@revision、来源/证据、G5/rights合格内容；Demo/Live分离，Live无数据不切Demo，状态和错误必须真实。
- **专业体验合同：** `MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §3.1—§3.2确认六专题与“漫游全部”总览的职责、用户主动切换主题及内容资格边界；27项设计夹具不是G5公开展示内容。
- **本批边界：** 只允许补足既有G5摘要可用状态与HOME空态/错误态的准确表达，不改变Live卡片资格标准，不将摘要、实体字符串、故事种子或影像摘要变成卡片，不增加推荐排序。

## 3. 当前main工程证据

### 3.1 HOME前端状态

- `apps/web/app/components/HomeDiscoveryStage.tsx` Blob `76833f4e1f0047ea182af0cc3b24fb3372cfef12`：
  - L131：`liveStatus`仅有`empty | error`两种状态。
  - L133：`liveCards`初始化为空数组。
  - L178-L186：调用`readHomeDiscoveryFeedAction()`后，只有`ERROR`映射为error；其余状态（包括READY）均映射为empty，并将`liveCards`设为空数组。
  - L277：Live卡片集合直接取`liveCards`，不会消费Feed summaries。
  - L530-L542：轨道为空时只显示演示空态、读取错误或“暂无通过资格的内容”三类文案；无法区分“G5摘要可用但无合格逐卡投影”和“当前专题没有G5摘要”。
- 以上空态和错误态保护本身是必要安全行为；问题在于READY、EMPTY和专题级摘要状态被压成同一空态，不应简单删除空态或用Demo填充。

### 3.2 既有服务端G5摘要

- `apps/web/app/actions/home-feed.ts` Blob `8530ecca4e37a4ca5c92b4a720326f0cd592b9cb` L11-L48：
  - 返回类型包括READY/EMPTY/HOLD/ERROR及按主题键组织的summaries。
  - 实际读取六个专题topicKey与roam-all；READY由七个摘要中任意一个available=true触发，EMPTY表示均不可用，异常返回ERROR。
  - 当前HomeDiscoveryStage不消费summaries；action也没有独立的逐卡typed-ref集合。
- `apps/web/lib/read-model-bridge.ts` Blob `020b40af3123211432e81959641cc57f832bfc07` L79-L103、L128起：`ProductionRelationSummary`包含available、实体/关系字符串、故事/证据/时间/影像摘要等；不是带稳定cardId、typed objectRef@revision、source/evidence/rights/qualification的HOME卡片ViewModel。
- `apps/web/lib/home-perspectives.ts` Blob `bff8fa825fbbeeabce3ab91c5aa548aa694cdee4` L120-L172：现有PerspectiveFeedCard仅有topicRef/sourceRef等摘要字段，cardId按数组索引派生；不得直接提升为正式Live卡片。
- **重要聚合限制：** action的全局available会把roam-all的无topicKey摘要也纳入；B3尚未证明该摘要是完整全域Feed。因此不能用全局READY宣称“漫游全部”已有合格内容，也不能用它替代六专题逐项状态。

### 3.3 E2E定义与证据状态

- `tests/e2e/stc02-home-discovery.spec.ts` Blob `273a14eef0c594fae3be03cff116221b7492b12b`：定义Live无G5合格内容时诚实空态、Demo 27项卡片及明确Demo标识等测试。
- 本批未取得该测试的实际执行日志，也未取得生产G5摘要空/部分可用/异常的运行回执；E2E保持NOT_VERIFIED，不因测试定义存在而升级。

## 4. 独立核验判断

1. **设计依据：完整。** B3和UX合同已经明确空态、错误态、Demo/Live隔离、G5逐卡资格和主题隔离要求；不准入A线补图，不重开B3。
2. **FE：部分实现。** 空态、错误态、Demo标识和完整舞台已存在；但READY被映射为empty，无法区分G5摘要可用但逐卡内容未接通与确实没有G5摘要；前端不消费逐主题summary状态。
3. **BE：部分实现。** 既有Feed action读取六专题与roam-all并返回状态/摘要；但全局READY只表示任意摘要available，不能代表六专题内容覆盖或全域Feed完整。
4. **DATA：部分实现。** 既有G5摘要提供主题级available状态；不包含满足B3卡片合同的完整逐卡身份与资格字段，无法据此计算真实卡片密度或生成Live卡片。
5. **E2E：NOT_VERIFIED。** 只有测试定义，没有本轮运行回执或真实生产空/稀疏/异常状态证据。
6. **与HOM-003边界：** HOM-016可独立补齐主题级摘要状态和诚实空态表达；真正Live卡片集合、卡片数/内容密度及卡片呈现仍依赖HOM-003实际完成逐卡typed projection。两项不得重复建设或互相替代。

## 5. 本批施工准入结论

**`PARTIAL_ADMIT_B_HOME_TOPIC_G5_AVAILABILITY_STATE_ADAPTER_ONLY; HOLD_LIVE_CARD_CONTENT_PENDING_HOM003; HOLD_ROAM_ALL_AGGREGATE_AND_PRODUCTION_DENSITY_UNVERIFIED`**

### 5.1 有限准入范围

仅准入B线既有HOME Feed状态适配与诚实空态表达：

1. 复用现有`readHomeDiscoveryFeedAction()`及六个专题topicKey，不新增API或G5读取服务。
2. 前端区分：专题G5摘要可用但尚无合格逐卡内容、专题无可消费G5摘要、Feed读取异常；不得把READY/EMPTY/ERROR压成同一种状态。
3. 对六专题分别读取其topic-scoped summary.available，仅表达“G5摘要可用/当前无可消费摘要”；不把available=true表述成已有可浏览卡片。
4. 在部分专题有摘要、部分专题无摘要时，只呈现中性的专题摘要覆盖状态；由用户主动切换视角，不自动推荐、排序或改变焦点。
5. Demo继续使用独立Fixture和显式标识；Live空态不回退Demo。
6. 不使用summary.entities、relations、stories、evidence、visuals等摘要字段拼装正式Live卡片；不生成cardId、objectRef、revision或资格状态。
7. “漫游全部”在合法全域聚合及对象topic身份未证明前继续显示诚实未就绪/空态，不使用无topicKey全局最新投影冒充完整全域Feed。

### 5.2 继续HOLD的范围

- 真实Live逐卡内容、稳定cardId、typed objectRef@revision、source/evidence、qualification/rights及updatedAt：等待HOM-003实际整改并提供合格G5逐卡投影。
- 真实内容数量、稀疏阈值、内容覆盖率和推荐理由：当前没有合格逐卡集合及经批准指标，不得自行定义或推算。
- roam-all完整聚合、跨主题去重/归属及全域内容覆盖：保持HOLD/未验证，不以无topicKey最新投影替代。
- E2E/真实生产空态、部分可用、异常恢复证据：NOT_VERIFIED，待对应环境/授权和数据条件满足后验证。
- 不新增API、Schema/Migration、RLS/GRANT、Storage、数据库/生产数据操作、G5资格变更、Runtime、Provider或部署。
- D-02自动语义相关作品推荐继续DEFER；G229保持G_HOLD_RETAINED，85保持NOT_VERIFIED，E00及正式Reviewer/G0—G5专业Gate限制继续继承。

## 6. 后续整改验收要求

- 六个topicKey逐一验证：G5摘要存在、无摘要、读取异常及跨topic隔离；无数据主题不得回退其他主题。
- 若摘要available=true但没有合格逐卡typed ref，必须显示“摘要可用但卡片内容待接入”一类准确状态，不显示虚构卡片，也不误报为无G5摘要。
- 若所有专题无可消费摘要，显示真实空态；读取异常显示独立错误态；恢复后重新读取当前G5资格。
- roam-all必须以保留topic身份、完整聚合资格和不串味的真实证据验收；在此之前不显示全域Feed已就绪。
- 27项Demo Fixture仅用于Demo验收，Live状态不得使用Fixture填充。
- 完整Live内容密度/稀疏状态验收必须基于合格逐卡集合及Owner/专业责任方批准的指标；不以摘要字符串数量、数组长度或测试夹具推算生产内容密度。

## 7. 写入与验证边界

- 本报告为执行方逐项准入核验记录，不代替正式独立Reviewer或G0—G5专业Gate签发。
- 本批只读检查GitHub main源码、B3/UX合同和测试定义；未运行测试/E2E，未查询生产数据库，未访问生产运行时，未修改代码/API/数据库/权限/生产数据/部署。
- 本批完成后只更新策略总表HOM-016的四个步骤1.4登记字段；报告、策略表、PLAN、AUTHORITY_INDEX、CURRENT及progress分别写入并回读。
- 步骤1.4累计数按已完成准入核验项计数，包含有限准入/HOLD；本批完成后为28/308。下一项必须按策略总表原始行序回读判断，不按能力ID数字顺序推断。