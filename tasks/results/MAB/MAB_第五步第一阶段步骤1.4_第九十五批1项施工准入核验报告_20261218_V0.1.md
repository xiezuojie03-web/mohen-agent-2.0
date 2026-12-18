# MAB第五步第一阶段步骤1.4｜第九十五批 WAT-002 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`ddc16e6beb674f747167cfb9ea55843c161eb578`
- 执行依据：PLAN V4.59 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：WAT-002｜作品分类发现
- 步骤1.4计数：101/308 → 102/308
- 策略总表原始行序下一项：WAT-007｜章节与片段导航

## 1. 核验结论

**ADMIT_A_DESIGN_ONLY_LIMITED**

WAT-002按第四步I-1能力级反向审查保持第4类“设计依据部分覆盖”。R4/B3及WATCH专业合同已经定义作品世界按主题组织、筛选和进入，并保留三类现有主题概念：地方与空间、日常与生活、历史关系。但缺少真实Live作品分类所需的正式数据合同：稳定分类ID/元数据、分类来源与权威、标签分配及映射、聚合/多选过滤语义、空态与未分类状态、PublishedWork精确Revision关联及服务端查询验收。

当前main确认：Demo主题样例存在，Live作品分类链不存在。**仅准入A线定点补充B3能力级设计依据**；不准入FE/BE/DATA代码、Schema/权限、生产写入或C线E2E。本批不实施设计补充本身。

## 2. 权威依据

- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，执行前Blob `121455ad94c25068c6d51330204a0730db8bb98e`；WAT-002第4类、`GAP_SPECIFIED_READY_FOR_DESIGN_TASK_BREAKDOWN`，A线。
- 第四步I-1能力级反向审查矩阵：`tasks/results/MAB/MAB_第四步I-1批次42项能力级B3设计依据逐项审查矩阵_20261216_V1.0.csv#CSV-row-37`，Blob `8e6278d8943f07accb727012db64ecaca0d01662`。
- 唯一B3：V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`；继承原§11.8.2—§11.8.4、§11.8.6及当前§3.6映射。已覆盖主题筛选理念和三类主题，不重复补写。
- WATCH专业合同：`tasks/implementation/PDW/唯一设计初稿交付包/技术规范/WATCH/WATCH作品浏览沉浸消费与跨面交接技术规范_V1.1.md`，Blob `f7ffe7430b76dc9e69a89f3e7fd8da3151e2d21e`；§3定义作品世界策展浏览、筛选、选择和进入，但未定义Live分类数据合同。
- R4主题样例：`apps/web/app/lib/watch/watch-demo-fixtures.ts` Blob `4ca1b1ccf0e707a6dede807b41e58b2e6e60d81b`，定义`place`/地方与空间、`daily`/日常与生活、`relation`/历史关系；该文件明确为Demo Fixture，不可当作Live数据来源。

## 3. 当前main工程证据

- `apps/web/app/watch/WatchGallery.tsx` Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9`：Live目录调用`WatchWorld`时固定传入`themes=[]`、`activeFilter=null`及空筛选回调；主题筛选UI因themes为空不呈现。
- `apps/web/app/lib/watch/watch-view-model.ts` Blob `826700564932bfa27fb961e0ca498e394e5ff455`：`toLiveWorkViewModel`把所有Live作品theme固定为`all`、themeLabel固定为“已发布作品”；不从Live作品元数据映射分类。
- `apps/web/app/api/works/published/route.ts` Blob `4c5414668941eb72b46f055442211ff4c46e1908`：GET只调用`listWatchEligible()`，不接收分类过滤参数。
- `apps/web/lib/publication.ts` Blob `324e529f98f4d121082eba9b9b2f0e34ff9d9a83`：`PublishedWork`类型无分类ID/标签字段；`listWatchEligible`只执行精确published pointer和当前消费资格筛选，无主题聚合/过滤。
- `apps/web/lib/publication-watch-sql.mjs` Blob `898f6b86dd4abeeb226f122328d9f48e677bce1c`：PublishedWork查询只取work/revision/title/content/published_at/source_schema等字段，无分类关联。
- `tests/unit/stc05-watch-view-model.test.ts` Blob `e7a341c6d6cf0a6781c678e9a35acff9a43252ec`：主题样例与ViewModel测试以Demo夹具为主，不能证明Live分类映射。
- `tests/e2e/stc05-watch-gallery.spec.ts` Blob `e339545f880e3fe96fbd864056bdff0e566681de`：通过mock目录响应验证Gallery与消费体验，不构成真实Live分类筛选E2E。
- FE/BE/DATA：真实Live作品分类入口、服务端筛选、分类持久化/关联均未实现；E2E：无法验证。Demo主题数据不能填补该缺口。

## 4. A线定点设计补充准入范围

仅准入在唯一B3施工图册中补充WAT-002能力级设计合同，至少覆盖：

1. **分类身份与元数据：** 稳定`classification_id`、分类版本、显示名称/说明、层级/排序、启用/停用状态；避免只用展示字符串或临时theme key充当身份。
2. **分类来源与权威：** 明确作者/编辑策展、审核通过的Agent建议等来源如何形成正式分类；记录来源、操作者/审核者、时间、版本和状态。未经确认的Agent推断不得直接变成公开分类，更不得被解释为历史事实。
3. **标签分配与映射：** 定义分类与作品/精确WorkRevision的关联、单作品多分类、主次分类、分类版本变更、旧Revision继承/重审及撤回规则；复用既有PublishedWork/PublishedPointer，不新建第二作品库。
4. **聚合与筛选语义：** 明确分类层级聚合、多标签AND/OR、默认“全部”、排序/分页、未知/停用分类和未分类作品的处理；服务端过滤必须基于当前published pointer与当前G5消费资格，不得只做客户端过滤。
5. **空态与异常：** 分别定义无已发布作品、无可用分类、所选分类无结果、作品未分类、分类未知/停用、分类映射过期或Revision变化等状态；不得用Demo样例或伪造标签填充Live空目录。
6. **权限与持久化：** 明确谁能创建/修改分类、谁能给作品打标签、审核/撤销权限、公开读取边界、分类投影/关联的持久化和审计；不得绕过出版审核、G5、权利或撤权检查。
7. **API/前端合同：** 定义`/api/works/published`分类查询参数、返回的分类元数据、过滤状态与分页；WatchWorld真实Live入口、分类导航、选择反馈和返回状态需一致。
8. **验收：** 使用真实Live published pointer和已获准消费资格的作品，覆盖单分类、多分类、无结果、未分类、未知/停用分类、Revision变化、撤权/G5失败、分页排序及空态；Demo测试单独标记，不可替代Live验收。

**范围约束：** 保留现有三类主题概念（地方与空间、日常与生活、历史关系）；本次不擅自扩展分类集合。若需新增主题大类或改变既有策展政策，再提交Owner裁决。分类仅为作品导航元数据，不代表作品内历史主张已被证实。

## 5. 不准入与限制

- 不准入B线：WatchGallery/ViewModel/API/SQL/DB/Schema/Migration/RLS/GRANT/分类写入/索引/缓存/部署。
- 不准入C线：生产DB/Storage/HTTP/Runtime真实分类查询和Live E2E。
- 不新建第二作品库、第二PublishedPointer、第二出版链或WATCH专属Agent。
- 不将Demo策展主题、mock API、模拟标签或ViewModel默认`all`视为真实分类能力。
- 79关系保持SCOPE_ONLY/RELATION_UNRESOLVED_HOLD；85触发NOT_VERIFIED；G229 G_HOLD_RETAINED；不因本项A线准入推断生产依赖已确认。
- 本批未运行测试、未查询生产DB/Storage、未修改应用代码或数据。

## 6. 最终准入结论

**ADMIT_A_DESIGN_ONLY_LIMITED**

仅准入WAT-002的B3定点设计补充：正式分类身份/元数据、来源权威、标签映射/聚合、精确PublishedWork Revision关联、服务端筛选、空态/异常、权限/持久化及真实Live验收。A线完成并经适用独立复核前，B线保持HOLD；C线生产取证和真实Live E2E保持HOLD/NOT_VERIFIED。

## 7. 自检

- [x] 按策略总表原始行序：KNO-023之后进入WAT-002；下一项WAT-007。
- [x] 继承R4/B3已有三类主题理念，不重复重写主题筛选概念。
- [x] 直接读取WatchGallery、Live ViewModel、published API/SQL、PublishedWork类型、Demo主题、单测和E2E。
- [x] 明确Demo与Live隔离；不将Mock或Demo分类当作真实能力。
- [x] A线只补正式分类数据合同与验收，不修改代码、Schema、权限、生产数据或部署。
- [x] 未运行测试、未访问生产DB/Storage；79关系HOLD、85 NOT_VERIFIED、G229保持。
