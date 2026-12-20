# 墨痕2.0｜MAB第五步第二阶段｜WP-G3-05 C-03 EXP↔WATCH目标端连接要求定点依据报告

版本：V0.1｜日期：2026-12-20（UTC+8）
输入main HEAD：`4ed7fe5123f76458f7b1c92b3d4c885926be8f76`
准出状态：`READY_WITH_LIMITATIONS`

## 1. 范围

G3第五个工作包，范围为C-03 EXP↔WATCH中WATCH目标端要求；纳入WAT-012（作品与EXP连接）及XWK-008（WATCH至EXP交接）B线要求准入。WAT-013/XWK-013为分类7、无A/B/C任务准入，不属于本工作包，不得推测来源起源锚点或新建任务。

C-03完整双向运行验收不在本包范围；STC-02拥有EXP来源/Focus/Source端，STC-05拥有WATCH Adapter/目标端。

## 2. 权威依据

PLAN V6.20 §4.2—§4.3、§5.2、§10；成果标准V1.3 §10；TASK_EXECUTION_PROTOCOL V0.8；B3 V1.51 C-03/§11.9.1—§11.9.2；第一阶段步骤1.4 XWK-008 B线定点整改准入报告（2026-12-19，Blob SHA `e0a55a5cd28096a0da21486aa89e10e794d3a216`）；WATCH规范V1.1；EXP规范V1.0；G-05 ContextEnvelope/TypedRef/ReturnAnchor/Receipt合同；G1/G2 WorkRevision/PublishedPointer与G5资格/rights合同。

## 3. 当前main工程证据

| 文件 | Blob SHA | 当前事实 |
|---|---|---|
| `apps/web/app/watch/page.tsx` | `67a080089679d09e0ab78fcb378103b77810528a` | 解析URL并调用parseWatchEntry；将入口上下文交给WatchGallery |
| `apps/web/lib/watch-entry.ts` | `25053cf98c53058c846d857c291f152d3f13c5a7` | 支持home/explore/watch/admin来源类型；校验UUID/Demo引用、同站ReturnAnchor和安全fallback |
| `apps/web/app/watch/WatchGallery.tsx` | `51ba93eb8ba40059a040885e0b1949223c2c60a9` | Live related exploration入口disabled；目标端根据当前合格目录匹配精确Work/Revision |
| `apps/web/app/watch/WatchDemoGallery.tsx` | `ff04b1f8dffb4850b6f1b78b64ac77de678a5f27` | Demo构造/explore?from=watch与Demo对象参数，不是真实Live引用 |
| `apps/web/app/explore/page.tsx` | `72d3d87e035b855e830bf8d76d62bc1eb4611af4` | 解析from=watch等参数，但当前对象引用dataMode固定DEMO |
| `apps/web/app/explore/ExploreWorkbench.tsx` | `d03155de1620c57046b149f6f838a516daabc015` | 消费Demo origin/returnAnchor，不接Live WorkRevision |
| `apps/web/app/components/HomeDiscoveryStage.tsx` | `76833f4e1f0047ea182af0cc3b24fb3372cfef12` | Live cards为空；Demo路径才构造from=home WatchHref |

## 4. 当前C-03状态与差异

1. WatchPage/WatchEntry允许from=explore并解析精确Work/Revision目标引用；目标端仍须重新读取PublishedPointer、G5、consumer/purpose/scope与rights，不能接受来源端传来的资格。
2. Live WatchGallery的探索入口disabled；WatchDemoGallery构造的是Demo objectRef；ExplorePage/ExploreWorkbench仍把来源对象标记为DEMO，没有Live WorkRevision/Focus/Source映射。
3. 现有URL参数object/objectType/relation/chapter/return不能替代精确WorkRevision TypedRef、chapterRef/timecode、focusRef、evidenceRefs和ReturnAnchor合同。
4. 当前C-03运行态仍FAIL；Demo路径不能证明Live双向连接。XWK-008/WAT-012仅B线要求准入，不代表Live代码实施准入。

## 5. WATCH目标端交接合同

1. 仅用户明确点击“在EXP中继续探索”时发起；不得由观看停留、章节滚动或Agent自动跳转触发。
2. 输入必须包含精确WorkRevision TypedRef（workId+revisionId）、chapterRef/timecode、可公开Focus/Source/evidenceRefs、sourceSurface=watch及ReturnAnchor；禁止标题/相似文本/URL弱匹配。
3. 复用G-05唯一ContextEnvelopeV1、TypedRef、ReturnAnchor与Receipt；不新增跨面事件表或第二套Envelope。上下文和回执不授予权限。
4. EXP端重新核验主体、Focus/Source可读性与Evidence权限；WATCH返回时重新核验当前PublishedPointer、精确Revision、G5、consumer/purpose/scope、rights与撤权。
5. 若WorkRevision变化、Focus/Source失效、证据权利变化或Checkpoint过期，安全降级为Unavailable/Expired；不得恢复旧资格、旧缓存或自动选择新Revision。
6. EXP私有会话、未公开研究材料和Agent内部上下文不得写入Published WorkRevision；WATCH不接收EXP私有内容。
7. STC-05负责WATCH入口/回返目标端；STC-02负责EXP来源/Focus/Source与返回；G1/G2提供作品修订真源；G5负责资格/rights。没有任何一方可以单独签发跨面授权。

## 6. C-02 HOME→WATCH目标端回读

C-02/XWK-002目标端已纳入WP-G3-01：WatchPage可解析from=home并按当前合格目录匹配精确Work/Revision。当前HomeDiscoveryStage Live cards为空，只有Demo路径构造链接；Live source typedRef/cardId/perspectiveKey/轨道位置由STC-02提供。该源端限制不构成G3目标端MAB HOLD，也不能将Demo href测试记为Live通过。

C-04/XWK-017目标端仍由WP-G3-01覆盖；C-05/XWK-009由WP-G3-04覆盖。

## 7. 未准入能力边界

- WAT-013“带版本起源锚点”与XWK-013“来源锚点与返回锚点”分类7，无A/B/C任务准入；不得自动归入C-03或新建工作包。
- WAT-014/015/016/018个人行为未准入，属于WP-G3-04边界。
- XWK-019/XWK-020等跨工作面恢复/版本连续性不因C-03相似而归入G3；按其权威责任组处理。

## 8. 准出结论

**WP-G3-05：READY_WITH_LIMITATIONS。** WAT-012/XWK-008 B线交接要求、精确TypedRef、ReturnAnchor、目标端重新鉴权、失效/失败边界、责任依赖与验收判据完整。Live C-03尚未接通是STC后续实施状态，不构成MAB设计依据HOLD。

## 9. 独立复核

二次核对XWK-008第一阶段报告、B3 C-03/跨面合同、WatchPage/WatchEntry、WatchGallery、WatchDemoGallery、ExplorePage/ExploreWorkbench与HomeDiscoveryStage。确认没有把Demo参数当Live TypedRef；没有把入口解析当双向业务接通；没有传递资格/Grant；没有把WAT-013/XWK-013未准入项转为工程任务；没有将C-02 HOME源端责任转给G3。

**独立复核：PASS_WITH_LIMITATIONS。**

## 10. G3组收口统计

G3最终5个工作包全部达到MAB第二阶段依据准出条件：READY=0，READY_WITH_LIMITATIONS=5，HOLD=0。C-02/C-03/C-04/C-05 Live跨工作面E2E仍未完成，不能描述为运行态PASS；后续由STC按完整交付边界一次性接收后实施验证。

## 11. 下一步

G3组MAB依据审查完成。按PLAN V6.20与AUTHORITY_INDEX定位G4首个工作包，继续MAB第五步第二阶段；不启动第三阶段、不向STC分批交付。
