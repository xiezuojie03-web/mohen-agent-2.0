# 11｜兴趣证据与旅程

STC-04。10 提供主体，02 约束持久化。先核已有 P-03 合同，只复用一套行为服务。本源生成旅程检查点，17消费各源检查点并组织跨面恢复。

**依赖与并行**　依赖10主体及02持久化。兴趣、旅程自身检查点可独立，不等待17。跨来源恢复交17。

**主责能力（10）**　KNO-008 PER-004 PER-005 PER-006 PER-007 PER-012 PER-013 PER-014 PER-015 PER-016

**[已有实现与余项](README.md#reuse)**　继承P-03兴趣、旅程等隔离验证及生产只读。复用 LiveRegionPanels，查本人正向写入、刷新及面板操作，勿因缺浏览器证据重建表和接口。 [原验证记录](../STC06_PERSONAL_EXPERIENCE_P03_ISOLATED_VERIFY_20261222.json)

**整卡准出**　核候选兴趣的确认与拒绝、参与记录边界、分支、暂停、归档与重放。以本人正向写入、刷新、冲突及异主拒绝证明，新增数据范围交12。 不得以停留或观看自动确认兴趣。缺持久化在授权内补服务，未证保持未接通。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G6-03 · REV-G6-03-01 至 06

**A18现行增量**：同卡末节 “A18 WP-G6-03 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g6-03-scope"></a>

**施工承接**　主核 5 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 定点整改｜KNO-008 PER-004 PER-005 PER-006 PER-007

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- KNO-008｜§19.2，兴趣与主动参与分域。仅核主体、明确同意、用途、署名及撤回边界，按原受限状态处理。点击、观看均不能生成参与记录或知识事实。

**原整改与关联范围**　PER-004 PER-005 PER-006 PER-007

- 依据见 B3 P-03@2293+6561、§11.7.11.2—11.7.11.3。
- 定位 `apps/web/app/personal/components/LiveRegionPanels.tsx` → `apps/web/lib/personal-behavior-contract.ts` → `apps/web/app/personal/PersonalSpaceWorkbench.tsx` → `tests/unit/stc04-personal-behavior-contract.test.ts`
- 搜索 `LiveInterestPanel` L43。
- LiveInterestPanel 复用P-03现有服务和隔离验证，补本人真实操作。按授权接候选证据、解释、确认、拒绝和撤销，关系与时间视图共享同一对象。
- **验收**　点击、观看、停留不自动生成正式兴趣。拒绝不再显示为确认，撤权后停止使用，刷新保持状态。逐动作核H-14/H-15，未接入的部分保留 NOT_CONNECTED。
- [整改原件](../MAB_第五步第二阶段WP-G6-03_Personal兴趣脉络候选证据与用户确认定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G6-03_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G6-05 · REV-G6-05-01 至 06

**A18现行增量**：同卡末节 “A18 WP-G6-05 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g6-05-scope"></a>

**施工承接**　主核 5 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 定点整改｜PER-012 PER-013 PER-014 PER-015 PER-016

**原整改与关联范围**　PER-012 PER-013 PER-014 PER-015 PER-016

- 依据见 B3 P-03@2293+6561、§11.7.11.3—11.7.11.6。
- 定位 `apps/web/app/personal/components/LiveRegionPanels.tsx` → `apps/web/app/personal/components/JourneyPanel.tsx` → `apps/web/app/personal/PersonalSpaceWorkbench.tsx` → `apps/web/lib/personal-space.ts`
- 搜索 `LiveJourneyPanel` L147。
- LiveJourneyPanel 继承既有持久化与隔离验证，补生产页面操作。按同一 Journey 组织阶段、Checkpoint、分支、暂停恢复与归档。Agent 建议经本人确认才改变正式状态。
- **验收**　切分支不覆盖原线，冲突拒绝，重放动作不重复，归档后不可静默复活。无真实服务和持久化回执保持 NOT_CONNECTED。
- [整改原件](../MAB_第五步第二阶段WP-G6-05_PersonalJourney阶段Checkpoint分支暂停恢复与归档生命周期定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G6-05_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-09。

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

### A18 WP-G6-03 定点工程依据

**现行主核：5项。** KNO-008 PER-004 PER-005 PER-006 PER-007 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W4b L7私人参与、真实同意及原个人兴趣的证据隔离，W3a信号与Grant、W5a源引用；KNO008无直Mapping，未准入不建立公共社区、自动事实或D链。

**原A16精确责任单元（原位承接5条；不是5个新工程任务）**：

- **P-03-FR1**（原E2候选）：Interest候选仅计数/说明，无精确证据回读，先核已批准读合同；验法：精确来源/Revision/访问资格，撤权失败关闭；候选生成门禁保持；A17 E3已有合法证据读取义务＋候选生成HOLD：用户主动表达/候选验收明确；具体源可核验Ref应可解释、授权后安全回查。Agent候选未准入不得强接G2/推断兴趣。
- **PER-004-S6-01**（原E3/E5候选；配合WP-G5-05）：E3/E5候选；验法：同主体事件、精确来源/资格与变化，失败/撤回后真实状态及用户可理解时间线；先核已批准呈现义务，候选不强派；A17 E3/E5限定：事件主体、显式兴趣演变及合法来源既有；源失效与表达回读、图关系真实测试，非新增事件系统。
- **PER-007-S6-01**（原E5/HOLD）：E5/HOLD；验法：整改后按明确四动作及合法/失效精确引用验收，未确认绝不进正式图；不激活Agent生成。
- **WP-G6-03-S6-IND-05**（原HOLD）：Agent候选生成G2消费资格尚HOLD，显式用户兴趣不等同曝光推断；验法：以原finding所列明确差额和原WP verified_limits/next为边界；已有共享责任只引用，差额须与308逐ID归并，候选及HOLD不作为确认缺陷派工。
- **KNO-008-S6-01**（原E3/HOLD）：E3/HOLD；验法：按已明确StudioAssetRevision同意/同意撤回与最小角色、用途、动作及来源谱系；逐层证实撤回后拒读/下游重审，原正式审核/跨Owner限制不解除；现行W4b §12.11 / Personal V1.2 §9 / SECURITY §12.2.2 / L5_L8 §6 / API §17 / 个人权利/保留清除和真实同意/D00具体设计；真实政策/生产、L7/8公开/贡献准入未获证。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：KNO-009-S6-01→WP-G1-05。

**本包独立验收/准出**：以本卡原验收及A18补充适用的真实专业合同、使用原WP回执，具体源见已有A16附件（cross-group-root-cause-dedup-review-20261226.json原单元、stage6_final_trace_coverage、stage17 R2/R3；ordinary-user-journey-continuity-and-exit-review-20261227.json原API/action records）。所有引用保留原范围；只有原卡明确已准入且现证仍存在的工程差额才允许后续本地逐动作整改，未明实际政策/权利/未准入/DEFER保持条件；不将仅贴条款、证据不足、失败关闭或局部通过当作产品准出。当前云端A18不执行代码/测试/生产或开启本卡。

### A18 WP-G6-05 定点工程依据

**现行主核：5项。** PER-012 PER-013 PER-014 PER-015 PER-016 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W4b个人Journey及源关系生命周期，W3a信号/摘要、W5a多路径/回程；保留原确切P03局部持久证据，未确认个人兴趣不自动建事实，个别跨面需重核。

**原A16精确责任单元（原位承接6条；不是6个新工程任务）**：

- **P-03-FR2.a**（原E2）：Journey ADD_NODE接受普通JSON未严格检查Checkpoint来源；验法：准确支持的来源对象、权限/版本、非法来源拒绝零写入。
- **P-03-FR2.b**（原E2）：已归档Journey仍可非状态编辑；验法：ARCHIVED禁止非许可编辑，保持历史，可恢复仅按合同。
- **P-03-FR2.c**（原E2）：CREATE_BRANCH仅名称，缺确切from锚点，样本from=null；验法：以合法精确Checkpoint发起分支，错来源/缺锚点拒绝、保存可回读。
- **WP-G6-05-S6-SUP-01**（原E2）：Journey客户端每次尝试生成新幂等键，未知回执重复创建或错误CAS冲突，服务端同键正证不覆盖；验法：以原finding所列明确差额和原WP verified_limits/next为边界；已有共享责任只引用，差额须与308逐ID归并，候选及HOLD不作为确认缺陷派工。
- **WP-G6-05-S6-SUP-02**（原E4）：8个JOURNEY事件aggregate仅5个当前Journey，三个事件及receipt ID孤立；78事件/74回执不能关联对账，原因UNKNOWN；验法：以原finding所列明确差额和原WP verified_limits/next为边界；已有共享责任只引用，差额须与308逐ID归并，候选及HOLD不作为确认缺陷派工。
- **WP-G6-05-S6-SUP-03**（原E2）：Journey unresolved_question只有字段及ADD_NODE payload无添加/编辑/解决交互和resolve命令；验法：以原finding所列明确差额和原WP verified_limits/next为边界；已有共享责任只引用，差额须与308逐ID归并，候选及HOLD不作为确认缺陷派工。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：RC-REVIEW-27.b→WP-G6-02；P-01-FR1→WP-G6-02。

**本包独立验收/准出**：以本卡原验收及A18补充适用的真实专业合同、使用原WP回执，具体源见已有A16附件（cross-group-root-cause-dedup-review-20261226.json原单元、stage6_final_trace_coverage、stage17 R2/R3；ordinary-user-journey-continuity-and-exit-review-20261227.json原API/action records）。所有引用保留原范围；只有原卡明确已准入且现证仍存在的工程差额才允许后续本地逐动作整改，未明实际政策/权利/未准入/DEFER保持条件；不将仅贴条款、证据不足、失败关闭或局部通过当作产品准出。当前云端A18不执行代码/测试/生产或开启本卡。
