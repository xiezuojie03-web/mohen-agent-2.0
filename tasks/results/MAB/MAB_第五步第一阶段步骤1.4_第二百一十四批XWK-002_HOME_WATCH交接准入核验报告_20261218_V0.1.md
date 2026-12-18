# 墨痕 MoHen 2.0｜MAB第五步第一阶段步骤1.4｜第二百一十四批 XWK-002 HOME→WATCH交接准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 执行依据：PLAN V5.85 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 起始main HEAD：`c54ca8be945cb149487969e35b83719a11a4637b`
- 策略总表原始行：291；单项独立核验。
- 分类：第5类“工程实现缺陷，但设计依据完整”。
- 本批结论：**准入B线C-02源端交接适配要求；G-02未证、D-02 DEFER解除前不实施代码，不修改W-01发布服务/API/G5。**

## 一、原始顺序与设计依据

1. 第213批XWK-001为原始行290；本批严格承接原始行291 XWK-002 HOME→WATCH。下一项XWK-003（原始行292）。
2. 第四步I-3矩阵原始行14将XWK-002判定为第5类，设计依据完整，FE/BE/DATA存在工程差异。矩阵Blob SHA `b4d6bc5a50e94f3507e6c9508e3e4650b196be44`；步骤1.2第十二批路径报告Blob SHA `5ba578dae3ec5eb1fdf82d71329084343f8304ca`。
3. B3 V1.42 Blob SHA `7a82f6410396a44193484311eafc095c3b4c95ee`：
   - §3.7 C-02：ADAPT_EXTEND + ADAPT；适配PublishedPointer/精确WorkRevision和来源锚点，不把HOME关系推荐当作品资格；依赖G-02/H-01/W-01/G5；G-02未证、D-02 DEFER；不修改W-01发布服务/API/G5。
   - §11.9.1 C-02：用户明确点击已发布策展卡片；传递Work TypedRef（workId+revisionId）、sourceSurface、cardId、perspectiveKey、卡片组/轨道位置ReturnAnchor；WATCH重读当前PublishedPointer和精确WorkRevision，重验G5/rights；返回WatchEntryAccepted或明确Unavailable/HOLD；失效后返回HOME原卡片与轨道位置。
   - §11.9.2：沿用G-05唯一Envelope/Receipt层级；URL/Envelope/Receipt不授予权限；目标端重新核验主体、Owner、Membership/Grant、精确Revision、G5、consumer、purpose、scope、rights和撤权状态；不得新建第二套跨面事件账本。

## 二、当前main工程核验

### FE：部分实现

- `apps/web/app/components/HomeDiscoveryStage.tsx` Blob SHA `76833f4e1f0047ea182af0cc3b24fb3372cfef12` L108—118的watchHref通过`linkForHomeSubject`查找关系边，构建精确work/revision、from=home和returnAnchor。
- `apps/web/lib/watch/watch-demo-links.ts` Blob SHA `cd6a1a8e9498992d4b2962c041449ebd47672ebf`明确该关系表是Demo关系，Live一律不生效；HOME Live Feed当前无合格逐卡TypedRef。
- 因此，入口结构和返回锚点存在，但生产HOME策展卡片没有到公开WorkRevision的Live映射。不能把Demo subject关系当历史证据或作品资格。

### BE：部分实现

- `apps/web/lib/watch-entry.ts` Blob SHA `25053cf98c53058c846d857c291f152d3f13c5a7`的`buildWatchHref/parseWatchEntry`支持精确workId+revisionId、from=home、chapter和安全returnAnchor；URL参数仅为导航引用。
- `apps/web/app/api/works/published/route.ts` Blob SHA `4c5414668941eb72b46f055442211ff4c46e1908`调用`listWatchEligible`返回合格公开作品。
- `apps/web/app/watch/WatchGallery.tsx` Blob SHA `51ba93eb8ba40059a040885e0b1949223c2c60a9` Live分支读取公开目录，按精确work_id+revision_id匹配；目标对象不在当前合格目录时失败关闭，并使用安全returnAnchor返回来源。
- `apps/web/lib/publication.ts` Blob SHA `324e529f98f4d121082eba9b9b2f0e34ff9d9a83`的`listWatchEligible`按当前发布指针与G5资格过滤。
- 结论：WATCH目标端精确版本/发布资格重验已实现；HOME→WATCH源端映射仍仅Demo，没有生产交接Receipt。保留目标端现有实现，不重复建设。

### DATA：部分实现

- `publication.published_pointers`保存当前精确work_id/revision_id，是WATCH公开作品的版本真源；WATCH已有作品/章节/播放进度会话结构。
- HOME侧subject→work/revision映射仍在DemoWatchLinks；未发现生产HOME对象到PublishedPointer/WorkRevision的持久关系，也没有HOME→WATCH handoff correlation/receipt。
- 不新建作品详情真源或第二事件账本；复用PublishedPointer、WatchEntry和现有WATCH session。

## 三、依赖与阻断条件

- B3 §3.7 C-02明确依赖G-02/H-01/W-01/G5；责任HOME/WATCH/Publication Owner；HOLD为G-02未证，D-02为DEFER。STC-02负责HOME源端，STC-05负责WATCH消费端。
- 只有Live HOME卡片存在合法生产TypedRef/来源关系后，才能提供真实入口；不得把HOME关系推荐或DemoWatchLinks映射当作品资格。
- WATCH必须重读当前PublishedPointer与精确WorkRevision，重验G5/rights；目标对象撤回、资格失效或Revision不匹配时明确Unavailable/HOLD，并返回HOME安全位置。
- 不修改W-01发布服务/API/G5；不绕过独立发布与资格门，不新建作品详情真源或第二事件账本。

## 四、B线定点整改要求（仅准入要求）

1. **FE：** Live HOME合格策展卡片提供用户主动入口；传递workId+revisionId、publishedPointer逻辑ref、sourceSurface、cardId、perspectiveKey、卡片组/轨道位置ReturnAnchor；WATCH返回时恢复原卡片/视角/轨道位置。
2. **BE：** 复用现有buildWatchHref/parseWatchEntry、/api/works/published和listWatchEligible；WATCH目标端重读当前PublishedPointer与精确WorkRevision，重验G5/rights；返回Accepted/Unavailable/HOLD。不得放宽studio/admin来源，不修改W-01发布服务/API/G5。
3. **DATA：** 复用publication.published_pointers和WATCH session；补源端生产对象关系/最小handoff correlation及返回锚点追踪，但不得新增第二作品真源/事件账本。
4. **验收：** Live HOME合法对象→WATCH精确WorkRevision；published pointer变化/作品撤回/G5撤权/rights未知时拒绝；返回HOME原cardId/perspective/轨道位置；跨Owner/Project拒绝；仅用户显式点击触发；Demo链接不得进入Live。

## 五、证据限制与执行边界

- E2E：现有HOME/WATCH E2E定义存在，但HOME对象链接仅Demo；未取得生产HOME卡片进入对应公开作品、目标端重验及返回HOME原卡片/轨道位置的Live E2E日志。本批未运行E2E，Live NOT_VERIFIED。
- 85项历史触发：NOT_VERIFIED；G229：G_HOLD_RETAINED；A_G=G。未找到证据不等于事件未发生。
- 未运行测试/CI/构建；未连接生产数据库；未执行Migration/RLS/GRANT/Storage/Runtime/Provider/费用/部署。
- 不修改B3、KALC、API_TOOL、SECURITY、EXPERIENCE、MHKA或已签收PDW成果；不解除G-02 HOLD、D-02 DEFER或G229。

## 六、准入与下一项

- 准入状态：`BLINE_ADMIT_C02_HOME_WATCH_ADAPTER_REQUIREMENTS_ONLY_HOLD_G02_D02`。
- 准入范围：B线C-02源端交接适配要求；G-02未证、D-02 DEFER解除前不实施代码，不修改W-01发布服务/API/G5。
- 本批后步骤1.4累计291? 以累计口径为290/308；策略总表18项四字段全空。
- 下一项：XWK-003（策略总表原始行292）。
- 本报告与策略表、PLAN、CURRENT、AUTHORITY_INDEX、progress采用单一原子Git提交并逐文件回读。
