# 16｜WATCH 正式消费与私有媒资

STC-05。依赖 09 合法发布、08 正文、03 字节。只改消费及代理，禁止代签资格或放宽权利。

**依赖与并行**　正文来自08，消费需09合法发布。03仅限制相关媒资。已有合法作品可做独立回归。

**主责能力（14）**　WAT-001 WAT-002 WAT-003 WAT-004 WAT-005 WAT-006 WAT-007 WAT-008 WAT-009 WAT-011 WAT-020 WAT-021 XWK-006 XWK-017

**[已有实现与余项](README.md#reuse)**　继承旧修订公开消费、匿名出处修复及撤回拒绝。媒资为空未触发真实字节、错哈希及越权路径，先找合法样本再验代理。

**整卡准出**　WATCH接墨痕精确作品与章节。核目录、详情、播控、时码与历史时间、出处、Studio发布后可读、撤回拒读、合法媒体哈希和权限。17接进度，19接交互。 缺真实合法媒资只挂媒资。旧作回归不能替代主作品，禁止泄露内部出处。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G3-01 · REV-G3-01-01 至 02

**A18现行增量**：同卡末节 “A18 WP-G3-01 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g3-01-scope"></a>

**施工承接**　主核 13 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜WAT-007 WAT-008
- 核补充范围｜WAT-002 WAT-009 WAT-011
- 定点整改｜WAT-001 WAT-004 WAT-005 XWK-006 XWK-017
- 仅核生产证据｜WAT-006 WAT-021
- 追溯不增项｜WAT-003

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- WAT-002 WAT-003 WAT-007 WAT-008 WAT-009 XWK-006｜W-01/C-04，09供发布指针，核分类、详情、目录、章节跳转及精确修订。节目时码与历史时间分离。撤回后旧深链拒读。
- WAT-006｜W-01/02，17提供位置回执，仅核播放控制与位置回执的生产证据，停止和续看区分，错版不覆盖。第6类不由本条开工。

**原整改与关联范围**　WAT-001 WAT-004 WAT-005 WAT-011 WAT-021 XWK-017

- 依据见 B3 W-01@2843+6574、C-04@3113+6678、§11.8.6。
- 定位 `apps/web/app/api/works/published/route.ts` → `apps/web/lib/publication-watch-sql.mjs` → `apps/web/lib/publication.ts` → `apps/web/lib/work-publish-qualification.ts` → `packages/data-access/src/work-qualification-reader.mjs` → `apps/web/app/watch/WatchGallery.tsx` → `tests/e2e/mab-m5-watch-revalidation.spec.ts`
- 搜索 `revalidate` L158。
- 搜索 `listWatchEligible` L449。
- 复核现有 publication-watch-sql.mjs 与正文、参考资料、媒体接口。按精确指针、修订、当前G5、watch消费范围和撤回状态逐请求重验。服务端对白名单外字段默认拒绝，含嵌套引用、附件名、私有ID与内部路径。获准引文和来源展示须各有权利依据。
- **验收**　仅来源权利变化而作品未撤回时也须及时限制受影响展示，其他合格作品仍可读。查匿名及登录响应、缓存与页面，覆盖过期、撤回、错版、无资格、真实私有媒体撤权。不能以无媒体样本或六条历史指针放行。WAT-021按原范围补证，复杂媒介 D-01 DEFER。
- [整改原件](../MAB_第五步第二阶段WP-G3-01_W-01正式作品消费公开依据查看与撤权资格重验定点依据报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G3-01_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G3-03

**A18现行增量**：同卡末节 “A18 WP-G3-03 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g3-03-scope"></a>

**施工承接**　主核 1 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 核补充范围｜WAT-020

**原整改与关联范围**　WAT-020

- 依据见 B3 W-04@2893+6613、§11.8.7.2。
- 定位 `apps/web/app/api/works/media/[assetId]/route.ts` → `packages/data-access/src/rights-actions.mjs` → `packages/data-access/src/private-original-storage.mjs` → `apps/web/app/watch/WatchGallery.tsx` → `tests/e2e/private-original-http.spec.ts`
- 搜索 `parseMedia` L35。
- 私有代理逐请求核源版本、对象映射、哈希、当前资格和 access_view/display/quote 各自许可。只返回允许的内容与安全降级状态。
- **验收**　缺对象、错误哈希、越权、撤回后的新请求拒绝，无私有键或直链泄漏。媒资失败不伪造展示，真实 HTTP 未证保留限制。
- [整改原件](../MAB_第五步第二阶段WP-G3-03_W-04私有媒资降级与逐请求权利核验定点依据报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G3-03_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-04、R-05、R-06、R-11。

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

### A18 WP-G3-01 定点工程依据

**现行主核：13项。** WAT-002 WAT-007 WAT-008 WAT-009 WAT-001 WAT-004 WAT-021 WAT-003 WAT-005 WAT-006 WAT-011 XWK-006 XWK-017 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W4a WATCH V1.2 §10；W1目标consumer、W2b1 P08、合法目录/策展/章/依据逐facet、精确撤权及回程；实际局部资格1不等完整PASS，未准入复杂媒介不改。

**原A16精确责任单元（原位承接9条；不是9个新工程任务）**：

- **XWK-017-S6-01**（原E1/E2/E5）：E1/E2/E5【仅同一实施子句引用RC-SHARED-02→WP-G1G2-02，保留独立验收】；验法：以目标WATCH消费用途/consumer/scope/精确Revision/rights逐请求核验，独立Gate≠作品审核，保留新作品正确拒绝，合法同对象及撤权负例；不另立重复任务。
- **XWK-006-S6-01**（原E3/E5）：E3/E5；验法：C-04协同WP-G1G2-02与STD，复用同一新Project/Root/WorkRevision→正式投稿→独立审核/退回→合法发布→WATCH实读/撤权及Studio回读，生产资格与公开权限独立。
- **WAT-006-S6-01**（原E5/HOLD；配合WP-G3-02/WP-G3-03）：E5/HOLD；验法：整改获授权后核当前合法媒介范围暂停/恢复、权利失效安全停止、恢复状态；不重测已证CAS或扩D01。
- **W-01-FR3**（原HOLD）：WAT-011证据链、WAT-009独立章ID A线设计；D01/02、WAT-005 DEFER；验法：仅承接获准设计/验收，空推荐不算通过；复杂媒介不施工。
- **WAT-009-S6-01**（原D2/D3；配合WP-G3-02）：D2/D3；验法：A线定义同精确WorkRevision内独立ID与Beat/章/片段关系、导航和空/错章；不自动把旁白认导语，不新目录真源、不启动B；现行W4a §12.10 / WATCH V1.2 §10 / API §16 / 策展/章/依据/媒资精确消费已补；保留真实迁移及已有进度正证，不解除C05/复杂媒介。
- **WAT-011-S6-01**（原D3/HOLD校准；配合WP-G1-07）：D3/HOLD校准；验法：按B3精确链/公开白名单/权限，明确剩余物理与投影合同；保持No B-line，不自动解除授权；现行W4a §12.10 / WATCH V1.2 §10 / API §16 / 策展/章/依据/媒资精确消费已补；保留真实迁移及已有进度正证，不解除C05/复杂媒介。
- **W-01-FR1**（原D1/D2）：WATCH策展体验/分类稳定ID及规则未完整；验法：补R4分类/策展规则、空态与访问范围；先设计不扩B；现行W4a §12.10 / WATCH V1.2 §10 / API §16 / 策展/章/依据/媒资精确消费已补；保留真实迁移及已有进度正证，不解除C05/复杂媒介。
- **W-01-FR5.a**（原E5；配合WP-G3-03）：完整WATCH发现→证据→合法媒资→撤权→返回链未验；验法：同精确修订实测、章节/证据/权利撤回/恢复锚点；NOT_MARKED/END不等于完成。
- **W-01-FR2**（原E5）：混合目录中其他可读作品持续可读正向尚未证；验法：精确合格对象与失效对象共存，逐请求重验且其他可读；已有撤回重发/display重验继承。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：RC-REVIEW-13→WP-G4-03；C-02-FR2.a→WP-G4-03；RC-SHARED-02→WP-G1G2-02；KNO-025-S6-01→WP-G1G2-02；A-01-finding-4→WP-G1G2-02；A-02-finding-4.a→WP-G1G2-02；RC-REVIEW-19→WP-G1-03；A-03-finding-3→WP-G1G2-02；A-03-finding-4→WP-G1G2-02；ADM-009-S6-01→WP-G1G2-02。

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-029 GET /api/public/works/:id/related（E3_CANDIDATE）：related筛其他前6，revision_no非revision_id，无源关系证据；W-01/C-03；先定推荐义务，精确版本、真实关系；原动作 API-029→FA-036-01。

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-031-02 从首帧开始播放节目单 [SCOPE/P]：体验§8.1/W-01/W-04。
- FA-032-02 切换展开作品说明与来源提示 [P/E5]：W-01/W-04、真实来源及返回。
- FA-034-01 切换观看/阅读/全屏 [SCOPE/P]：W-01/W-02/G-06。
- FA-036-01 展开作品简介或推荐探索 [P/E3_CANDIDATE]：W-01/W-04/API029/C-03；关联API-029。
- FA-X-014 WATCH作品信息右栏三Tab切换 [P/E5]：W-01/W-04。

**本包独立验收/准出**：以本卡原验收及A18补充适用的真实专业合同、使用原WP回执，具体源见已有A16附件（cross-group-root-cause-dedup-review-20261226.json原单元、stage6_final_trace_coverage、stage17 R2/R3；ordinary-user-journey-continuity-and-exit-review-20261227.json原API/action records）。所有引用保留原范围；只有原卡明确已准入且现证仍存在的工程差额才允许后续本地逐动作整改，未明实际政策/权利/未准入/DEFER保持条件；不将仅贴条款、证据不足、失败关闭或局部通过当作产品准出。当前云端A18不执行代码/测试/生产或开启本卡。

### A18 WP-G3-03 定点工程依据

**现行主核：1项。** WAT-020 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W4a媒资精确当前work/rev/pointer/asset及逐三权、坏hash安全降级；既有hash/Owner/Project/代理守卫保护，G7-04合法原件及G7-03权限配合。

**原A16精确责任单元（原位承接5条；不是5个新工程任务）**：

- **RC-REVIEW-30**（原E2/E5候选；配合WP-G7-05）：assets RLS/GRANT与Storage实际角色/读取权限未充分证明；验法：核public.assets实际policy/ACL与桶代理/真实角色正反；不以无policy推匿名可读，不混EXP；A17 E2/E5候选保留：assets实际RLS/GRANT和Storage角色需非秘密证据验证；已明确逐对象许可与hash，不扩权；未取得合法样本不跑。
- **RC-REVIEW-31.a**（原E2）：WATCH asset请求只按assetId，缺当前精确Work/Revision消费上下文；验法：同资产跨作品/修订混合集合逐请求重核，旧版/撤权拒绝；非已证泄露。
- **RC-REVIEW-31.b**（原E2）：独立access_view与display权限及前端onError降级未闭合；验法：分别核阅览/展示与同版失败回退，图片错误不冒充可用；WAT020 A线不扩。
- **WAT-020-S6-01**（原E2/E5/HOLD校准；配合WP-G1-05）：E2/E5/HOLD校准；验法：按既定优先序实现并在授权整改后证合法媒体字节/hash、失败降级与撤权不泄露；不重复A线设计或造样本。
- **RC-REVIEW-21.b**（原E5/HOLD）：WATCH合法媒资字节正向200样本未证；验法：授权真实样本正向字节与hash、撤权拒绝；不同于原件存储修复/代理缺陷。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：WAT-006-S6-01→WP-G3-01；W-01-FR5.a→WP-G3-01。

**历史45范围指针**（撤回/父项/候选不重复派工）：
- MH-A09-E4-001 E4_STORAGE_LIMIT：库存时间点83无云字节及6 pending为证据，恢复来源/权利需依法确认，不用元数据冒实际内容；验收：每条记录核对云端字节、SHA256、revision绑定、权利与恢复来源；缺失项按授权恢复并通过回读；源RC-REVIEW-31.a/WP-G1-05-S6-01/RC-REVIEW-16.

**本包独立验收/准出**：以本卡原验收及A18补充适用的真实专业合同、使用原WP回执，具体源见已有A16附件（cross-group-root-cause-dedup-review-20261226.json原单元、stage6_final_trace_coverage、stage17 R2/R3；ordinary-user-journey-continuity-and-exit-review-20261227.json原API/action records）。所有引用保留原范围；只有原卡明确已准入且现证仍存在的工程差额才允许后续本地逐动作整改，未明实际政策/权利/未准入/DEFER保持条件；不将仅贴条款、证据不足、失败关闭或局部通过当作产品准出。当前云端A18不执行代码/测试/生产或开启本卡。
