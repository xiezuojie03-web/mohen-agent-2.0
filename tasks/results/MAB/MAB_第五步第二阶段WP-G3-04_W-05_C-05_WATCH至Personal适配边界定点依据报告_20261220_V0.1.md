# 墨痕2.0｜MAB第五步第二阶段｜WP-G3-04 W-05/C-05 WATCH至Personal适配边界定点依据报告

版本：V0.1｜日期：2026-12-20（UTC+8）
输入main HEAD：`f66c05f7f467ffac0761b3f6bc096b3aee5db988`
准出状态：`READY_WITH_LIMITATIONS`

## 1. 范围

G3第四个工作包，范围仅为W-05/C-05 WATCH目标端Adapter与Personal交接边界；继承第一阶段XWK-009 B线准入结论。WAT-001的W-01作品浏览仍属于WP-G3-01，不重复审计。

WAT-014收藏、WAT-015札记、WAT-016继续体验、WAT-018进入Personal Space当前均无A/B/C实施任务准入；不得新增Live功能或个人行为。STC-04拥有Personal服务与数据真源；STC-05仅拥有WATCH Adapter。

## 2. 权威依据与继承

PLAN V6.21 §4.2—§4.3、§5.2、§10；成果标准V1.3 §10；TASK_EXECUTION_PROTOCOL V0.8；B3 V1.50 W-05/C-05；第一阶段步骤1.4 XWK-009 B线定点整改准入报告（2026-12-19，Blob SHA `54964f419aa949f3c71cb024b7653394fc0153ff`）；Personal Space技术规范V1.1 §8；SECURITY §12.2、API §10.1/§10.6、PERSISTENCE §6.1/§6.4、EXPERIENCE。

XWK-009已准入B线WATCH Adapter要求，不代表C-05接通或Personal Live验收通过。

## 3. 当前main工程证据

| 文件 | Blob SHA | 当前事实 |
|---|---|---|
| `apps/web/app/watch/WatchGallery.tsx` | `51ba93eb8ba40059a040885e0b1949223c2c60a9` | Live收藏/札记/继续体验按钮disabled；提示C-05及H-09/H-10/H-14/H-15未关闭 |
| `apps/web/app/watch/WatchDemoGallery.tsx` | `ff04b1f8dffb4850b6f1b78b64ac77de678a5f27` | Demo可写入demoPersonalRepository，不是真实Personal服务 |
| `apps/web/lib/personal-api.ts` | `dab1d3f3224b5761745cd582a53c092a687d0020` | 可信Session派生Owner、TypedRef、Owner防覆盖、幂等键、no-store |
| `apps/web/lib/personal-behavior-contract.ts` | `445fe53256368348ef58789551249008d7c59fda` | 所有watchEndpoint仍NOT_CONNECTED；三项服务/Grant/Watch端点均接通才算CONNECTED |
| `apps/web/app/api/personal/saves/route.ts` | `4ef4208d9227bad5106061dbf11199247a14a8c0` | Personal Save API存在，可信Session、TypedRef、Owner防覆盖、幂等和Receipt |
| `apps/web/app/api/personal/collections/[collectionId]/items/route.ts` | `207e7e984fbcd3879349e36fc0e5b4203459d199` | Personal Collection API存在，仍是Personal端服务，不是WATCH适配 |
| `packages/data-access/src/personal-objects-repository.mjs` | `ec51fbb6d084a3d3e49928978c55ec4bf94a8121` | Personal对象Repository存在 |

## 4. 既有责任与边界

XWK-009第一阶段报告明确：
1. 用户明确点击收藏、札记、稍后继续，或从Personal Space明确打开作品；观看、停留、滚动、时长不能推断兴趣或写个人数据。
2. WATCH发起时传递精确workId+revisionId TypedRef、chapterRef、明确personalAction和安全ReturnAnchor；playhead/WatchSessionRef仅在W-02合法后可用。
3. WATCH必须调用STC-04正式Personal行为服务；Personal端重新核验可信Principal、PersonalDataGrant、Owner、Revision、用途/权利并返回Receipt。
4. STC-04拥有W-05 Personal Save/Note/Resume服务；STC-05只拥有WATCH Adapter/C-05连接。
5. Grant失效、跨Owner、Revision失效、服务不可用或取消时关闭写入并明确拒绝；继续体验不得绕过W-02门。

## 5. 工程差异

- Personal API/Repository存在，但Live WATCH没有调用；不能因Personal端接口存在而宣称C-05已接通。
- personal-behavior-contract.ts仍明确watchEndpoint=NOT_CONNECTED。
- Demo写入demoPersonalRepository，不是真实Personal数据；不得用Demo作为验收证据。
- 当前Live按钮disabled是有意安全状态，不是可通过单纯开放按钮解决的UI缺陷。
- WAT-014/015/016/018未准入实施；没有依据新建Live按钮、自动行为或个人数据写入。

## 6. G3侧Adapter定点要求

1. 只有用户明确动作才发起Personal操作；动作类型、来源WorkRevision、章节引用和ReturnAnchor必须完整。
2. source_ref使用精确TypedRef（source_type/source_id/source_revision）；chapterRef只作精确定位，不复制正文。
3. WATCH只调用STC-04正式Personal服务；不得直接写personal_saves、action_notes、collections或其他Personal表。
4. Personal端负责Principal/Grant/Owner/Revision/purpose/rights重验并返回Saved/Rejected/Revoked Receipt；WATCH只呈现真实回执。
5. Grant拒绝/撤回、跨Owner、Revision失效、未知提交结果或服务故障时默认DENY；不得静默排队、假成功或重试造成重复记录。
6. 不新建Personal Repository/API/Schema/Grant/Resume模型；不把WatchSession替代Personal Resume；W-02工程门未通过前不得传递playhead作为Personal Resume。
7. H-09/H-10/H-14/H-15专业门未通过前，Live WATCH相关动作继续disabled；不以本报告解除。

## 7. 准出结论

**WP-G3-04：READY_WITH_LIMITATIONS。** C-05 Adapter责任、接口、TypedRef、用户主动动作、Grant/Owner/Revision校验、Receipt、拒绝与撤权边界完整；没有未解决的MAB设计依据缺口。WAT-014/015/016/018无实施任务准入，Personal专业门仍HOLD，属于明确边界，不构成MAB HOLD。

## 8. 独立复核

二次核对XWK-009第一阶段报告、B3 W-05/C-05、Live WatchGallery、Demo WatchGallery、personal-behavior-contract、Personal API与Repository。确认没有把Personal端API存在误判为C-05接通；没有把Demo当Live；没有把个人行为授权或服务Owner转移给STC-05；没有新增个人服务或数据表；没有把WatchSession当Personal Resume。

**独立复核：PASS_WITH_LIMITATIONS。**

## 9. 下一工作包

WP-G3-05｜C-03 EXP↔WATCH目标端连接要求（WAT-012/XWK-008）；并回读C-02 HOME→WATCH目标端入口。
