# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第十七批1项施工准入核验报告

- **能力项：** HOM-003｜多主题内容发现
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.78 §4.2第一阶段步骤1.4
- **核验基线：** `main` HEAD `5157a047874eb7b6a8c8eceb07d398247a467c6b`
- **策略总表基线：** `tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv` Blob `fdbe3db5725cc47f8c166c534daa4a28142f8517`
- **核验边界：** 只读核验与B线定点整改准入；不读取/制造生产内容，不写入L5/G5，不修改Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、环境变量或部署；不调用付费Provider，不执行生产发布或G5资格变更，不签发G0—G5 Gate。

## 1. 原始能力要求与B3设计依据

1. 原始308项能力清单要求HOME支持多主题内容发现，能够通过六个专题视角组织发现入口，并以真实内容支撑多主题/跨地域发现。
2. 策略总表将HOM-003列为第5类“工程实现缺陷，但设计依据完整”；FE/BE/DATA均为部分实现，E2E无法验证；责任主线为B线定点整改。
3. B3 V1.42 G-02（B3-CL-ACC-001及HOME相关条款）明确：六个专题视角、27项稳定Demo设计身份、G5合法读模型接入；Live卡片必须包含`objectRef(type,id,revision)`、`sourceRefs`、`evidenceRefs`、`qualificationStatus`、`rightsStatus`、`updatedAt`。27项Fixture只属于Demo，不能作为Live内容。
4. HOME Live必须逐对象通过G5 visual_stage、资格、权利和主题隔离检查；无合格Live内容时保留完整舞台与诚实空态，并明确提供演示入口；不得自动将Demo数据混入Live。
5. D-02缺证据语义推荐保持DEFER；不得以相邻卡片、主题共现、路径点击或字符串关系制造历史因果、传播、影响或地理邻近。

## 2. 当前main工程差异

### 2.1 FE：专题舞台与Live卡片

- `apps/web/app/components/HomeDiscoveryStage.tsx` Blob `76833f4e1f0047ea182af0cc3b24fb3372cfef12`：已有六专题视角、Demo卡片、Live/DEMO模式分流；Live模式调用`readHomeDiscoveryFeedAction`，但无论Feed是否READY都将`liveCards`设置为空数组。代码注释明确当前G5没有合格逐卡typed ref，不伪造Live卡片。
- 该实现保持安全空态，但Live Feed尚未真正消费逐卡数据；当前空态不是多主题Live发现体验完成。
- 27项Demo卡片不能用作Live验收或生产内容覆盖证明。

### 2.2 BE：G5摘要读取与Feed映射

- `apps/web/app/actions/home-feed.ts` Blob `8530ecca4e37a4ca5c92b4a720326f0cd592b9cb`：按六个topicKey及roam-all读取现有G5 visual_stage摘要；只读，不创建HOME第二真源。
- `apps/web/lib/read-model-bridge.ts` Blob `020b40af3123211432e81959641cc57f832bfc07`：通过`consumerContext('visual_stage')`和`qualification_allows`读取已具备G5资格的world_projections、story_seeds、evidence_pointers等摘要，并按topicKey前缀隔离。
- 当前`ProductionRelationSummary`返回实体/关系字符串、故事标题与陈述、证据摘录、时间线、分歧、未决问题和今貌影像摘要；没有向HOME提供完整的逐卡`objectRef@revision`、sourceRefs/evidenceRefs、rights/qualification状态组合。
- `apps/web/lib/home-perspectives.ts` Blob `bff8fa825fbbeeabce3ab91c5aa548aa694cdee4`：已有六视角和Feed状态推导，但当前`PerspectiveFeedCard`仅有topicRef/sourceRef字符串及索引派生cardId；不满足B3要求的稳定对象身份、精确Revision和来源/资格/权利引用，不能直接作为Live卡片。

### 2.3 DATA：真实逐卡数据缺口

- G5摘要读取底座存在，但策略表明确当前没有可供HOME消费的完整真实逐卡数据集及跨主题推荐依据/关系记录。
- 当前读取摘要不是完整的Live卡片合同；不得把实体字符串、故事种子标题、图片URL或Demo Fixture拼装成具备来源/修订/权利身份的正式卡片。
- 本轮未查询生产数据库、未读取生产内容、未写入L5/G5；不据源码推断当前生产G5记录数量或生产内容覆盖。

## 3. 精确差异与施工准入

**准入结论：`PARTIAL_ADMIT_B_G5_LIVE_TYPED_CARD_PROJECTION_ONLY; HOLD_REAL_CARD_DATA_AND_CROSS_TOPIC_RELATIONSHIP_PROOF`。**

### 3.1 本次准入范围

1. 复用现有`readHomeDiscoveryFeedAction`、`readProductionRelationSummary`及G5 visual_stage读模型；不创建第二HOME真源，不新增表/API/Schema/Migration。
2. 在既有read_model字段确实能够提供完整对象身份和来源证据时，补齐逐卡只读投影：`objectRef(type,id,revision)`、`sourceRefs`、`evidenceRefs`、`qualificationStatus`、`rightsStatus`、`updatedAt`；主题Feed必须保留topicKey隔离。
3. 只有满足上述全部字段、G5资格、权利和主题隔离条件的记录才可进入Live卡片集合；缺字段、无资格、权利未知、修订不匹配或主题不符一律不展示为已验证内容。
4. 修正`home-perspectives.ts`中索引派生ID和字符串sourceRef不能作为正式Live身份的问题；不得直接把当前摘要映射结果提升为Live卡片。
5. 让`HomeDiscoveryStage`消费完整合格的逐卡投影；若现有read_model无法提供完整字段，继续保持诚实空态/待补证，不使用Demo Fixture回填。
6. Demo 27项设计身份和Live内容严格分离；Live无数据时提供显式进入演示体验，不自动切换Demo。

### 3.2 保留HOLD范围

- 真实可消费逐卡数据集及其对象/修订/来源/证据/权利字段尚未证明完整；如现有read_model无法提供所需字段，本次不新增Schema或生产数据。
- 跨主题推荐排序、关系发现依据和语义推荐服务未闭合；D-02继续DEFER，不把主题相同、时间/地理相邻或点击路径当作历史关系。
- G229保持G_HOLD_RETAINED；85保持NOT_VERIFIED；跨域关系/来源范围/能力级证据未闭合，不推定无依赖。
- 不执行G5资格变更、生产发布、数据库读取/写入、Migration、RLS/GRANT、Storage、Runtime、Provider或部署动作。
- 不把HOME Demo视觉通过、27项Fixture覆盖、源码存在或G5摘要可读等同于HOME Live PASS；E2E/Live仍须独立取得真实运行回执。

### 3.3 后续施工验收证据要求

- 六专题视角及roam-all逐一验证topicKey隔离，正反向测试不得串入其他主题内容。
- 每张Live卡均有稳定objectRef(type,id,revision)、sourceRefs、evidenceRefs、qualificationStatus、rightsStatus和updatedAt；任何一项缺失即拒绝进入Live卡片。
- 资格撤销、权利失效、来源修订变化后新请求重新核验；旧卡片/缓存不得继续显示为当前有效内容。
- 无合格记录时显示诚实空态；Feed读取异常显示错误态；不以空数组掩盖错误，不自动回退Demo。
- 27项Demo Fixture保持稳定ID/顺序/标识，仅用于Demo验收；Live数据覆盖另以真实G5记录证明。
- 只读隔离测试覆盖六主题、空/错误/缺字段/错修订/无资格/撤权及跨主题串味；真实Live回执与G5资格证据单独提交。

## 4. 内部独立复核

- 已对照原始能力清单HOM-003、策略总表、步骤1.2第一批代码路径报告、B3 V1.42 G-02/HOME Live卡片合同、UX合同和当前main代码。
- 确认当前FE空态是防止伪造Live内容的安全保护，不应简单删除；当前摘要Feed与字符串卡片不足以满足B3逐卡身份/证据/权利合同。
- 本次仅准入复用现有G5读模型的完整逐卡投影与FE消费，不新增数据真源，不制造内容，不开放G5资格或生产发布。
- 此为执行方内部复核，不代替正式独立Reviewer签发。

## 5. 本批写入与回读

- 本报告只记录HOM-003逐项施工准入结论，不表示Live Feed或多主题发现能力已完成。
- 策略总表只更新HOM-003原有39列中的四个步骤1.4登记字段；报告与策略表分别写入、分别回读并核对能力ID、范围、限制和报告定位。
- 步骤1.4累计数按已完成准入核验项计数；本批完成后由PLAN、AUTHORITY_INDEX、CURRENT及progress同步为19/308，下一项严格按策略总表原始行序为HOM-004。
