# MAB第五步第二阶段｜WP-G1-10 视觉叙事与MediaSelection共享对象定点整改依据报告

版本：V1.0｜日期：2026-12-19（UTC+8）
仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main
编制基线HEAD：3f8afe763662abd98a5c5fa3d8dc995cec873db7
唯一施工计划：tasks/implementation/MAB/PLAN.md V6.18 §4.2—§4.3
工作包：WP-G1-10
所属对象组：G1｜Studio研究/导演/作品修订/资产
原专业责任：STC-03
任务性质：工程定点整改依据编制；不实施代码、数据库、Schema/Migration、权限、Provider或部署施工。

## 1. 结论摘要

**WP-G1-10工程定点整改依据已形成，状态为BASIS_READY_WITH_LIMITATIONS；MediaSelection真实选择与写入继续HOLD。**

本包仅处理STD-C05｜视觉叙事与MediaSelection。它依赖WP-G1-07既有13类Asset/权利投影和WP-G1-08 WorkRevision历史/恢复依据；不重复建设Asset或WorkRevision真源。

当前工程事实：

- Studio创建阶段已有五个创作面板、分镜列表和文字预览。
- 当前预览主画面只显示beats[0]，不是完整的多分镜可视化呈现。
- media-candidates GET可列出public.assets中status=verified的标题/许可/作者/用途，但不返回可供选择的稳定Asset/Revision身份、来源引用和逐动作权利快照。
- media-candidates响应明确标记REGISTERED_CANDIDATES与selection_state=HOLD。
- media-selection POST固定返回503及media_selection_requires_current_rights_and_revision_binding。
- 测试明确验证没有当前权利和不可变Revision绑定时拒绝选择、不调用候选或写入。
- 画面风格和背景音乐当前由LLM生成文本方案，不等于真实媒资，不代表生成图像/音频/音乐，也不构成媒资选择或权利通过。

**本包不解除现有HOLD，不新增Provider、媒体权利、媒体生成服务或第二MediaSelection表。**

## 2. 能力范围与共享对象

| 对象/能力 | 本包处理 | 明确边界 |
|---|---|---|
| STD-C05 | 主项 | 视觉叙事多分镜呈现、媒资候选身份、逐动作权利、用户选择及WorkRevision绑定 |
| media_selection Asset kind | 复用 | 既有13类Asset中的media_selection；不得新增MediaSelection表或第二选择真源 |
| WorkRevision | 依赖 | 按B3 S-04绑定精确Revision；双链冲突未解除前不开放写入 |
| AssetHead/AssetRevision | 依赖 | 复用WP-G1-07既有资产身份、Revision、来源/依赖引用和权利投影 |
| Rights Actions | 依赖 | 复用WP-G1-05九动作权利词典与当前权利快照 |
| generateWorkPanels | 继承 | 仅生成文字风格/配乐方案；受externalProcessingBlocker约束，不代表实际媒资生成 |
| Audio/Video/Image generation | 排除 | 不新增媒体生成Provider，不自动下载、生成、播放或发布媒体 |

## 3. 权威设计依据核验

B3 V1.42 §11.5.10 S-04、§11.5.11.3 D及§11.5.11.4明确：

- 创作阶段支持逐段/逐分镜编辑、局部改写、媒资选择、证据引用、版本比较与恢复。
- 每个分镜/媒体引用必须关联精确WorkRevision、DirectorPlan、证据/来源、媒体候选及许可。
- 媒资选择需执行当前权利检查，选择状态必须随Revision保存；保存成功返回精确revision_id/revision_no。
- 媒资权利未知、来源缺失、Revision冲突或资格不足时保持HOLD；不允许前端把注册目录状态显示成已选择或已授权。
- WorkRevision按既有CAS/幂等合同保存，不覆盖旧Revision。

B3 §11.5.11.3 D的视觉叙事合同已足够，不新增设计依据。

## 4. 当前main工程事实与差异

| 工程落点 | 当前Blob SHA | 已核验事实 |
|---|---|---|
| apps/web/app/api/studio/works/[id]/media-candidates/route.ts | a0271bf0e9b57cd2019f4c0e79bcfa72b1c933d6 | Owner/Work guard后调用selectMediaCandidates；返回REGISTERED_CANDIDATES、selection_state=HOLD及明确原因 |
| apps/web/app/api/studio/works/[id]/media-selection/route.ts | 089e35df72526e89f3212539570cade242a31073 | POST固定503/HOLD；不写入任何MediaSelection |
| apps/web/lib/studio-director.ts | 9255fb5db8b26596b04df3bdd04be5a323684db3 | selectMediaCandidates查询public.assets的title/license/author/intended_use；没有返回asset_id、AssetRevision、Source refs或逐动作权利快照 |
| tests/unit/studio-media-boundary.test.ts | 0f8b8784f2933b5d79c75a30e54bc069e4e6aeb3 | 测试验证无当前权利和不可变Revision绑定时拒绝选择；候选列表不等于权利许可 |
| apps/web/lib/studio-creation.ts | 56e4c25b823d3b06aee24523db0831c1a4360091 | generateWorkPanels从beats生成故事结构/旁白，并在允许外部处理时用LLM生成文字画面风格/配乐方案；不生成实际媒体 |
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce2026a6d193e994c1450b97eb5f8b9007 | 当前预览主画面只显示beats[0]；分镜列表及五个文字面板存在，未接入可用MediaSelection |
| packages/data-access/src/studio-asset-repository.mjs | ba22cff59f0da30ebebe5cf904586230bcbdc65b | 13类Asset中已有media_selection kind，epistemic class为editorial；可复用AssetRevision/refs/rights/CAS，不需要新AssetKind |

### 4.1 候选目录差异

当前selectMediaCandidates只查询public.assets中status='verified'的记录，且只返回title、license、author、intended_use：

- 没有稳定asset_id或revision_id；
- 没有Source/SourceVersion/Original/AssetRevision typed refs；
- 没有rights_by_action、rights_snapshot、rights_evidence；
- 没有Project/Work/Beat精确关联；
- 目录verified状态不等于display/adapt/download/external_processing等动作当前允许。

因此当前返回的是登记目录线索，不是可安全选择的媒体候选。不得直接把该响应接成已选媒体。

### 4.2 选择与写入差异

media-selection POST目前固定503；测试明确要求拒绝任何没有当前权利和不可变Revision绑定的选择。不得删除该HOLD以制造可点击体验。

既有13类Asset包含media_selection，但这不代表当前Route已写入该Asset，也不代表WorkRevision已有可回读的精确选择关系。

### 4.3 视觉叙事舞台差异

- 当前beats列表可显示多个分镜；主预览仅显示第一个分镜。
- 画面风格、色调、镜头语言和配乐方案为文字内容，不是实际媒资。
- 配乐方案文字不允许自动转为可播放曲目；无合法音乐素材时可明确标记静音/环境声方案。
- 不得将图像/视频/音频占位符、LLM文字方案或未授权素材显示为真实已选媒资。

### 4.4 WorkRevision双链依赖

WP-G1-08已确认B3 V1.42 S-04与M5 ST-07迁移/WATCH读取存在WorkRevision双链一致性冲突。MediaSelection必须绑定唯一、可回读的WorkRevision；在该冲突由STC-03/06核验和整改前，本包的任何选择写入、历史回读和WATCH消费联动均保持HOLD。

## 5. 工程定点整改依据

| 整改项 | 现状/差异 | 目标与完成判据 | 原专业责任 |
|---|---|---|---|
| G1-10-A｜真实媒体候选投影 | public.assets只返回目录字段，缺稳定身份/版本/来源/权利 | 复用现有合法媒体来源及Asset/Source真源，返回稳定asset/source/revision typed refs、许可证据和当前动作权利；目录登记不等于可选择 | STC-03 |
| G1-10-B｜逐动作权利核验 | 当前候选没有rights_by_action和revision binding | 每个候选逐项核验display、download、adapt、external_processing等实际需要动作；unknown/denied/restricted/expired均阻断相应动作 | STC-03 |
| G1-10-C｜用户选择持久化 | POST media-selection固定HOLD，无真实写入 | 仅在当前权利、AssetRevision、Project/Work/Beat和WorkRevision全部绑定后，用户明确选择；使用既有media_selection AssetRevision/WorkRevision合同，CAS/幂等/回读齐备 | STC-03 |
| G1-10-D｜多分镜视觉呈现 | 当前主预览仅显示第一分镜，其他为文字列表 | 每个Beat显示精确媒体引用/权利/选择状态；没有媒资时显示真实空态，不以文字风格方案冒充媒体 | STC-03 |
| G1-10-E｜外部处理与媒体生成边界 | 画面/配乐方案可调用LLM，但无实际媒体生成 | 保留externalProcessingBlocker；没有授权时不调用外部处理；不新增图像/视频/音频/音乐生成Provider，不播放未授权媒体 | STC-03 |

### 5.1 最小实现边界

- 复用13类Asset中的media_selection，不新增MediaSelection表或新AssetKind。
- WorkRevision是作品中最终媒体选择的精确版本关联；media_selection AssetRevision如被使用，只作为有类型、有来源的支持对象，不成为第二选择真源。
- 候选必须来自可核验Source/AssetRevision，不能只用title/URL/license字符串。
- 逐动作权利必须复用rights-actions.mjs；不从license字段或public.assets.status推断授权。
- 选择成功后以现有WorkRevision CAS/幂等合同写入精确Beat/slot、AssetRevision、Source refs、rights snapshot、Actor和时间；返回revision_id/revision_no。
- 在WP-G1-08双链一致性未解除前，不开放Live选择写入。
- 不新增Provider、下载代理、媒体生成、音频播放或版权政策。

## 6. 验收判据

1. 候选返回精确asset/source/revision typed refs；不能只显示title/license/author。
2. 每条候选有当前rights_snapshot、rights_evidence和所需动作权限；unknown/denied/restricted/expired动作拒绝。
3. Project/Work/Beat/WorkRevision绑定正确；跨Owner/Project/Work拒绝。
4. 未通过当前权利和Revision绑定时继续HOLD；现有boundary测试保持通过。
5. 用户选择通过后写入既有media_selection/WorkRevision合同；CAS冲突409，幂等重放不重复选择或重复费用。
6. 刷新后可回读精确选择和对应Beat；WorkRevision变化后旧选择按合同失效/重验。
7. 多分镜舞台逐Beat展示媒体状态；无媒体时真实空态；文字风格/配乐方案与实际媒资分开。
8. 外部处理未授权时不调用LLM或媒体Provider；不生成/播放未授权图像、视频、音频或音乐。
9. WorkRevision双链一致性未核实前，不宣称选择、历史回读或WATCH消费闭环通过。
10. 不新增Schema/Migration/Provider/MediaSelection表/新AssetKind。

## 7. 证据限制与Owner边界

- **E2E：NOT_VERIFIED。** 本轮未使用真实Owner执行媒体候选读取、权利核验、用户选择、CAS、刷新回读或WATCH消费。
- **生产数据/权限：NOT_RECHECKED。** 未重新查询public.assets、studio.asset_revisions、Rights、RLS/GRANT或Production WorkRevision。
- **Provider/Runtime：NOT_RUN。** 未调用图像/视频/音频/音乐生成或下载Provider。
- **当前HOLD：** media-selection POST 503保持；候选目录只表示REGISTERED_CANDIDATES，不表示当前动作权利。
- **WorkRevision依赖：** WP-G1-08双链冲突未解除；媒体选择写入继续HOLD。
- **Owner决定：** 本包不扩大媒体权利、不新增Provider、不改变音乐/媒资产品规则，无需新增Owner产品决策。任何新增生成Provider、媒体授权范围或播放/下载策略须另行提交Owner。
- **G229 G_HOLD_RETAINED、85 NOT_VERIFIED及既有生产限制继续保留。**

## 8. 策略总表与任务登记

- 当前308项策略总表Blob SHA：8c1fff38ab6f3100313ac20e60cb1adcdc72babb。
- 本包不改变STD-C05既有分类、工程差异和策略，不新增能力ID、不重编号。
- 策略总表没有独立第二阶段WP执行状态字段；工作包状态由本报告、progress.md和CURRENT.md同步记录。
- 本包不修改策略CSV；保持其唯一职责为308项能力分类与处理策略登记。

## 9. 工作包结论与下一任务

**WP-G1-10：BASIS_READY_WITH_LIMITATIONS；MediaSelection写入和真实媒资消费继续HOLD。**

- 已形成STD-C05视觉叙事与MediaSelection的工程定点整改依据。
- 当前候选目录不具备稳定身份/版本/来源/逐动作权利，不能当作真实选择源。
- media-selection POST固定HOLD是正确的安全边界，不应为了界面可操作而移除。
- 13类Asset已有media_selection kind，可复用；不新增第二媒体选择系统。
- 画面风格/配乐文字方案不是实际媒资；不新增媒体生成或播放Provider。
- WorkRevision双链一致性依赖WP-G1-08，未解决前选择写入保持HOLD。
- 无需新增B3设计依据，无新增Owner产品决策。
- 未实施代码、数据库、Schema/Migration、权限、Provider或部署施工。

**下一项有效任务：** G1/G2共享正式候选/发布链能力DLG-009范围核定。先读取G2最新工作包组织和ADM-004收口后的真实OwnerReleaseConfirmation/SubmissionSnapshot/Reviewer/Gate/PublishedPointer关系，判断DLG-009与既有WP-G1G2-02是否属于同一共享对象链；不另建重复工作包，不重做ADM-004专项追溯，不启动G3—G7。

本报告不代表G1整体完成、G2整体完成或第二阶段准出。