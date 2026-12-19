# MAB第五步第一阶段步骤1.4｜第二百二十九批 XWK-009 WATCH→Personal Space交接B线定点整改准入核验报告

- 日期：2026-12-19（UTC+8）
- 仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main
- 起始main HEAD：0109acbcf795dac4f45d19b472ffc456b0ee0219
- 唯一施工计划：PLAN V5.99 §4.2第一阶段步骤1.4
- 执行协议：TASK_EXECUTION_PROTOCOL V0.5；AUTHORITY_INDEX §4.4
- 策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，写入前Blob SHA `ec572a665340094b2c5024d6da08bc608fee0a8f`
- B3唯一施工图：V1.42，Blob SHA `7a82f6410396a44193484311eafc095c3b4c95ee`

## 1. 本批对象与原始顺序

- 严格承接第二百二十八批XWK-008（策略总表原始行305）。
- 本批唯一对象：XWK-009｜WATCH→Personal Space（策略总表原始行306）。
- 下一项：XWK-011｜Admin→业务对象（策略总表原始行307）；不得按能力ID数字顺序重排。
- 本批仅进行步骤1.4施工准入核验；不实施代码、Personal服务、API、Schema、Migration、RLS/GRANT、生产数据、Runtime、Provider、费用或部署变更。

## 2. B3 V1.42与专业责任边界

B3 V1.42 §3.7 C-05、§11.7 Personal Space合同、§11.9.1—§11.9.2规定：

1. WATCH↔Personal Space行为必须由用户明确点击收藏、札记、稍后继续，或从Personal Space明确打开作品；不得由停留、滚动或观看时长自动推断兴趣、收藏或写入个人数据。
2. WATCH发起时传递精确workId+revisionId TypedRef、chapterRef、明确personalAction及ReturnAnchor；playhead/WatchSessionRef仅在W-02合法时可使用。
3. WATCH必须调用STC-04正式Personal行为服务；Personal端重新核验可信Principal、PersonalDataGrant、Owner、Revision及用途/权利，并返回Saved/Rejected/Revoked Receipt。WATCH不得直接写个人表或把WatchSession当作Personal Resume。
4. STC-04拥有W-05 Personal Save/Note/Resume服务；STC-05只拥有WATCH Adapter/C-05连接。依赖P-02/P-03、H-09/H-10/H-14/H-15及W-02可用性。
5. Grant失效、跨Owner、Revision失效、服务不可用或取消时必须关闭写入并明确拒绝；继续体验/恢复不得绕过W-02的Owner/Revision/Schema/API门。

MOHEN_PRODUCT_EXPERIENCE_CONTRACT §6、§9及个人数据边界要求Personal Space只保存用户明确创建的个人关系与记录，不复制作品正文或知识真源；用户撤权后阻止后续读取、推断、外传与缓存复用。

## 3. 当前main直接工程证据

复用步骤1.2第十二批XWK-009路径报告，并按当前main核对以下源码Blob：

| 层/文件 | 当前Blob SHA | 本轮核验事实 |
|---|---|---|
| FE｜`apps/web/app/watch/WatchGallery.tsx` | `51ba93eb8ba40059a040885e0b1949223c2c60a9` | Live WATCH收藏、札记、继续体验按钮均disabled；明确提示C-05 DEFER及H-09/H-10/H-14/H-15未关闭。 |
| FE｜`apps/web/app/watch/WatchDemoGallery.tsx` | `ff04b1f8dffb4850b6f1b78b64ac77de678a5f27` | Demo可向personalDemoRepository写入收藏/札记/继续体验；仅DemoSession，不是真实Personal服务。 |
| BE｜`apps/web/lib/personal-api.ts` | `dab1d3f3224b5761745cd582a53c092a687d0020` | Personal API公共边界存在，Owner应由可信Session派生；其存在不证明Live WATCH已调用W-05服务。 |
| BE｜`packages/data-access/src/personal-objects-repository.mjs` | `ec51fbb6d084a3d3e49928978c55ec4bf94a8121` | PersonalSave/Collection/ActionNote/Tag Repository存在；WATCH端未形成经STC-04服务调用的交接闭环。 |
| DATA/交接 | 继承步骤1.2第十二批路径报告及XWK-018/XWK-010前序结论 | personal_saves/collections/action_notes与watch_sessions分离；未证实Live WATCH精确作品Revision/章节/进度→Personal对象的交接事件与幂等Receipt。 |

共享来源：`tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第十二批10项代码路径定位报告_20261217_V0.1.md`，Blob SHA `5ba578dae3ec5eb1fdf82d71329084343f8304ca`，XWK-009专属路径记录。前序XWK-018个人数据真源隔离、XWK-010 Resume源Checkpoint准入结果继续有效；本轮未重新执行生产查询。

## 4. 工程差异、依赖与限制

- FE：Demo有个人动作入口；Live Watch全部禁用，属于明确HOLD而非缺少按钮样式。
- BE：Personal saves/collections/action-notes API与Repository存在，但Live Watch没有调用STC-04正式Personal行为服务；不能由API存在推断C-05接通。
- DATA：Personal关系/札记与Watch观看进度分别存储；缺少精确WorkRevision、章节、明确动作、Personal Receipt之间的Live业务关联。
- E2E：无法验证；未取得Live Watch点击→STC-04服务→Personal Space读取/撤权拒绝的完整正反回执。
- 责任依赖：STC-04先交付W-05正式服务与PersonalDataGrant/Principal/Owner/Revision安全闭环；STC-05仅实施WATCH端Adapter及C-05连接；W-02与H-03/H-04/H-05未通过前，不得把playhead/WatchSession转换为个人Resume。

## 5. B线定点整改要求（仅准入WATCH适配要求）

1. 仅在用户明确动作时发起Personal操作；收藏、札记、稍后继续分别保留明确动作类型，不得以停留或播放行为推断。
2. WATCH仅传递精确WorkRevision TypedRef、chapterRef、明确personalAction和安全ReturnAnchor；播放位置只有在W-02及其专业门通过后才可传递。
3. 复用STC-04正式W-05服务；Personal端负责Principal/Grant/Owner/Revision/rights重验与Receipt。WATCH不直接写personal_saves、action_notes、collections或其他Personal表。
4. 不在STC-05新建Personal Repository/API/Schema/Grant/Resume模型；不复制Personal数据真源；不把watch_sessions替代Personal Resume。
5. 服务未交付、Grant撤回/过期、跨Owner、Revision失效、未知提交结果或服务故障时默认拒绝写入，显示明确未保存/未执行状态；幂等重放不得重复创建个人记录。
6. STC-04服务及H-09/H-10/H-14/H-15专业门通过后，STC-05才可开展WATCH Adapter隔离测试；W-02门通过后才可测试稍后继续/播放位置恢复。
7. 生产Schema/Migration/RLS/GRANT、Grant签发、数据回填、备份、Storage、Runtime及部署均需各自独立专业授权。

## 6. 准入结论与限制

- 分类保持第5类｜工程实现缺陷，但设计依据完整。
- 准入状态：`BLINE_ADMIT_WATCH_TO_PERSONAL_ADAPTER_REQUIREMENTS_ONLY`。
- 仅准入XWK-009所指WATCH→Personal方向的Adapter定点整改要求；不准入STC-04 Personal服务建设，不准入任何代码/API/Schema/Migration/RLS/GRANT/生产数据/Grant签发/Runtime/部署实施。
- H-09/H-10/H-14/H-15继续HOLD；W-02及H-03/H-04/H-05继续HOLD；XWK-018与XWK-010既有边界不被本批解除。
- 85项历史触发NOT_VERIFIED；79项关系SCOPE_ONLY_RELATION_UNRESOLVED_HOLD；G229 G_HOLD、A_G待核实、E2E NOT_VERIFIED保持。未找到证据不等于未发生，不制造生产行为/事件/数据。
- 本批未执行测试、CI、构建、生产查询、数据库、Grant、权限、Migration、回填或部署操作。

## 7. 本批结果

- 步骤1.4正式累计：305/308（含准入HOLD/部分准入结果）。
- 策略总表四字段全空：2项；部分写入：0。
- 当前下一项：XWK-011（策略总表原始行307）。
- 本批准入不代表WATCH→Personal已实现、C-05通过或Personal Live/生产验收通过；不解除任何HOLD/DEFER/NOT_VERIFIED。
