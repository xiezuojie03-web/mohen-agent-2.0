# MAB第五步第一阶段步骤1.4｜第一百零二批 WAT-020 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`fd04b42351ff6accc98d123104a4b058595d73aa`
- 执行依据：PLAN V4.66 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：WAT-020｜媒体缺失与权利降级
- 步骤1.4计数：108/308 → 109/308
- 策略总表原始行序下一项：PER-004（WAT-021及WAT-003至WAT-016已按原始行序完成；WAT-020此前提前执行，现已按原始行序校正）

## 1. 核验结论

**ADMIT_A_DESIGN_ONLY_LIMITED**

WAT-020属于第4类“设计依据部分覆盖”。B3 V1.42和专业合同已完整要求服务端逐请求核验WATCH资格、rights、原件状态和hash，并在不满足条件时失败关闭；现有媒资代理已落实这些守卫。当前缺口不是放宽rights或修改代理，而是用户体验层没有定义：单个媒资缺失/失效/撤权后，如何识别可用替代内容、按何种优先级降级、如何表达可用性及何时允许重试。

当前WatchGallery仅在作品修订快照标记`rights_status=cleared`且具备有效引用时纳入媒体列表；`<img>`加载没有`onError`降级处理。媒体代理对当前资格、展示权利、原件状态和hash不满足的情况统一返回404/no-store，保持安全失败关闭；前端只显示“暂未绑定可展示的原件扫描页”等通用提示，没有逐项降级状态或字幕/文本替代流程。

**仅准入A线设计补充。** 保留现有媒资代理和rights检查，不新增媒体来源，不修改API、数据库、Storage或权限。W-04云端Storage撤权/缓存真实行为仍NOT_RUN/HOLD；本批不将安全代理存在误判为生产撤权链已验收。

## 2. 已覆盖的设计依据

- 308项能力清单：`tasks/results/MAB/STC06_墨痕全平台设计能力完整清单_20261212_V1.0.md`，Blob `e804c27136bc7e4c394e6b2800116c0a9ee06fcf`；WAT-020要求媒体失效时降级到仍有权的图文/字幕表达，不调用过期或无许可素材。
- B3 V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`：§11.8.4要求Rights/MediaAsset按每次媒资请求检查display权利、期限、原件/hash；§11.8.7及W-04明确服务端代理逐请求重验资格、用途、consumer、scope、rights和原件hash，失败关闭；云端Storage撤权/缓存行为未验证。
- WATCH专业规范V1.1，Blob `f7ffe7430b76dc9e69a89f3e7fd8da3151e2d21e`：§2/§6/§9.2要求精确WorkRevision、当前资格/rights重验、失败关闭、撤权不复用缓存；但没有定义可用替代表达的优先级和逐项降级状态。
- MOHEN_PRODUCT_EXPERIENCE_CONTRACT §8，Blob `0db641a25048096aa31cf8e557489b5d3d06a536`：要求不展示失效媒资、目标端重新核权；未定义媒体失效后的字幕/文本替代与用户可见降级层级。
- KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT，Blob `ea96bd0c5519e2f2dd0470f67daf841489ea44d7`：保留WorkRevision、媒体资产、权利动作、版本及失效边界；不得把权利快照当作当前授权。

## 3. 当前main工程证据

- `apps/web/app/watch/WatchGallery.tsx`，Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9`：`parseMedia`只接纳具有asset_id、精确代理src、非空license且快照`rights_status=cleared`的媒体；`mediaBlock`仅渲染`img`及caption/title，没有`onError`或单项降级状态。媒体数组为空时仍保留作品文字/旁白舞台，但只提示“图文阅读 · 暂无可播放媒体”及“本作暂未绑定可展示的原件扫描页”。
- `apps/web/app/api/works/media/[assetId]/route.ts`，Blob `1f54c0611d0b27839d4a1dd4719919f112bcf53f`：每次请求调用`listWatchEligible()`；核验asset verified、`rights_by_action.display=allowed`、原件`STORED_VERIFIED`、SHA256一致及受支持图片MIME；成功返回no-store字节，任何异常/不满足条件均返回404。此处应保留失败关闭，不为前端降级而返回未经授权的媒体字节。
- `apps/web/lib/publication.ts`，Blob `324e529f98f4d121082eba9b9b2f0e34ff9d9a83`：发布前检查媒体权利，媒体条目权利不明确则不允许发布；不应以WATCH端fallback绕过发布前审核或G5/rights。
- B3/策略矩阵记录：`public.assets`保存status/rights_by_action/content_sha256，`studio.private_originals`保存原件状态/hash，WorkRevision media引用资产ID/license/rights状态；未见专门的公开降级状态或替代字幕修订。上述为既有审计证据，本批未重新查询生产数据库。

## 4. A线准入范围

仅补充WAT-020对应的媒体降级体验合同，定点完善B3 §11.8.4/§11.8.7及MOHEN_PRODUCT_EXPERIENCE_CONTRACT §8，并与KALC的资产/权利语义保持一致。至少覆盖：

1. **逐项状态：** 区分媒体引用缺失、原件不可用、rights/资格阻断、hash/版本不一致、临时服务故障及替代表达可用/不可用；内部原因码与用户可见文案分离，不向客户端泄露私有Storage细节。
2. **降级优先级：** 首选当前精确WorkRevision内、明确绑定且自身rights仍允许display的替代媒资/字幕；其次使用同一WorkRevision中已存在且仍获准展示的图文、visual描述、narration或caption；没有可验证、可展示的替代内容时显示不可用状态。不得从旧Revision、其他作品、外部URL、浏览器缓存或未经核权的素材补位。
3. **逐资产降级：** 多个媒资中单个失败时只降级该项，其余仍获准媒资继续展示；不得因单个资产失败而静默替换整个作品或清空无关正文。替代字幕/文本必须与精确WorkRevision绑定并具备独立、当前有效的展示权利；不得假设原媒资rights自动覆盖替代物。
4. **用户反馈与恢复：** 明确“已切换文字表达”“原件暂不可用”“当前没有可展示的替代内容”“服务暂时不可用，可重试”等状态；只有可重试的服务故障才提供重试，重试必须重新请求服务端并重新核权；rights阻断/Revision失效不得通过重复请求绕过。
5. **版本与资格：** 每次进入、切章、加载替代媒资及重试仍使用当前PublishedPointer/精确WorkRevision，并重新核验G5、consumer、purpose、scope、rights及撤权。不得把客户端`rights_status=cleared`快照作为授权依据；不跨Revision自动切换。
6. **复杂媒介边界：** 当前只处理已有图文/文本/字幕表达；视频、音频、交互地图、时间线等继续DEFER，除非各自专业合同和真实运行验证另行通过。不得借本项准入扩展媒介类型。
7. **验收用例：** 无媒体、单张原件404、rights撤销、原件未验证、hash不符、Revision变化、临时Storage失败、多资产部分失败、同Revision存在合法字幕/文本、替代物rights不明、无合法替代物；断言无旧缓存/外链/跨Revision媒资复活，文字/字幕仅在其自身可展示时呈现。

## 5. 明确不准入与专业HOLD

- 不准入B线：不修改WatchGallery、媒体代理Route、publication服务、API、资产数据模型、Schema/Migration/RLS/GRANT、Storage配置或缓存策略。
- 不准入C线：未取得真实Storage对象撤权、缓存失效、媒体字节拒绝及文字/字幕降级E2E回执；生产验收仍NOT_VERIFIED/NOT_RUN。
- W-04既有代理与逐请求rights守卫继续KEEP；云端Storage/HTTP撤权与缓存保持NOT_RUN/HOLD。任何Storage/公开URL/权限变更需M5/WATCH/Storage Owner独立授权。
- 不新增媒体资产、字幕表、fallback表或并行作品正文；没有精确Revision与rights证据的替代表达保持不可用。
- G229 G_HOLD_RETAINED、85 NOT_VERIFIED、79项关系限制及既有专业Gate边界不变。

## 6. Owner决策边界与自检

- 本批不预设新增Owner决策；安全默认是只使用同一精确WorkRevision内、已明确绑定且当前有权展示的替代表达。任何新增媒体来源、权利范围或跨版本替代需另行审查。
- [x] 区分已实现的服务端rights/hash守卫与未完成的用户可见降级体验。
- [x] 不把404失败关闭改成返回私有字节，不以客户端rights快照作为授权。
- [x] 仅准入A线设计补充；未准入代码/API/Schema/Storage/权限/生产操作。
- [x] 未运行测试、未访问生产DB/Storage、未发起HTTP/Runtime、未部署。
- [x] 下一项按策略总表原始行序为PER-004；WAT-020在原始行序中位于WAT-016之后且已提前完成，不重复执行；下一项为PER-004。