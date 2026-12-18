# MAB第五步第一阶段步骤1.4｜第五十八批EXP-026施工准入核验报告

- **能力：** EXP-026｜EXP与WATCH交接
- **批次：** 第五十八批，单项独立核验；继承既有第7类分类，不重复B3设计审查
- **日期：** 2026-12-18（UTC+8）；启动PLAN V4.21 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- **核验基线main HEAD：** fb1aebbb0265ce60050c60e5faf33dee0ecaafd4
- **B3 V1.42 Blob：** 7a82f6410396a44193484311eafc095c3b4c95ee
- **第四步第五批C分类报告Blob：** d8c323319925dca6554a87a22e3d4657b68a6186
- **步骤1.2第三批路径报告Blob：** ff24e6ff2f993affea956ad8bd74e6d163d5dde1

## 1. 前序与策略行序

第五十七批EXP-013已完成并回读，步骤1.4累计64/308。策略总表原始行序确认EXP-026紧随EXP-013，下一项为EXP-027｜跨面返回锚点；EXP-026四个步骤1.4字段此前为空。本批单项核验，不因ID编号跳跃而重排。

## 2. 继承的能力级分类

第四步第五批C分类报告第65行明确记录：

- EXP-026未取得领域01/02直接证据；
- 未找到能力ID级精确B3条款；
- 未建立可验证关系；
- 第7类“证据不足，待核实”；
- 仅记录依赖/交叉影响，不按主题相似推定，不自动加入第五步。

B3 V1.42全文未出现EXP-026或“EXP与WATCH交接”。本批按策略总表“继承既有能力级分类；采用索引所指最新有效分类记录，不重复审查”的指令执行；不重新推导B3设计，不把跨面交接主题相似性升级为产品行为合同。

## 3. 当前工程观察与证据边界

### 3.1 EXP源侧

- `apps/web/app/explore/ExploreWorkbench.tsx`，Blob `d03155de1620c57046b149f6f838a516daabc015`：`watchLink`仅在`dataMode === "DEMO"`时调用`linkForExpObject`；Live分支不生成WATCH入口。该事实证明Demo路径存在、Live路径未接入，但在能力级B3条款/Mapping缺失时，不把它自动判为EXP-026施工差距。

### 3.2 WATCH目标侧

- `apps/web/app/watch/WatchGallery.tsx`，Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9`：目标端接收精确作品/修订入口和安全返回锚点；页面明确提示“EXP↔WATCH双向连接尚未接入（C-03）：EXP暂无合格作品对象可交接”，不冒充已连接。
- `apps/web/app/api/works/published/route.ts`，Blob `4c5414668941eb72b46f055442211ff4c46e1908`：只通过`listWatchEligible()`返回当前可消费作品。
- `apps/web/lib/publication.ts`，Blob `324e529f98f4d121082eba9b9b2f0e34ff9d9a83`：作品出版线与知识资产分离，存在独立作品资格/当前消费者资格校验。目标端安全入口不等于EXP侧已建立对象到作品指针映射。
- `tests/e2e/stc05-watch-gallery.spec.ts`，Blob `e339545f880e3fe96fbd864056bdff0e566681de`：用mock catalogue验证目标端精确作品修订、来源入口、返回锚点及失效失败关闭；并明确目标端C-03连接尚未接入。
- `tests/e2e/mab-m5-watch-revalidation.spec.ts`，Blob `9ec5bb37a34a13cd73dc54142d176348bd0e0823`：以合成作品/mock目录验证WATCH撤权/资格失效后清除内容和重验。
- `tests/unit/stc05-watch-entry.test.ts`，Blob `31ddfb23bac4f5d172bdd37a9c2d4e171aeed2c4`：验证TypedRef参数、来源白名单、同源返回锚点与href构建。

### 3.3 当前结论边界

现有证据说明WATCH目标端的作品目录资格、精确入口和安全返回锚点有实现及mock测试；EXP侧仅Demo生成作品链接，Live没有合格对象到published pointer的映射/交接记录。上述是当前跨面模块事实，不足以证明EXP-026的能力级设计边界、依赖闭包或专业验收范围。不得将目标端已实现的能力反向推定为源侧交接设计已完整，也不得把Live缺入口直接认定为能力级工程缺陷。

## 4. 独立准入结论

**KEEP_UNVERIFIED_NO_NEW_TASK; HOLD_CAPABILITY_LEVEL_B3_CLAUSE_AND_MAPPING; KEEP_G229_G_HOLD; KEEP_TIME_BOUNDARY; KEEP_EXP_E2E_NOT_VERIFIED**

- **准入范围：** 不新增A/B/C设计或工程施工任务；仅保留第7类证据不足状态和未来真实触发后的定向复核入口。
- **保持限制：** 能力级B3精确条款/Mapping未建立；跨域关系、来源范围和依赖闭包未核实，不得推定无依赖；G229保持G_HOLD_RETAINED；保留既有时间边界；Live EXP→WATCH交接E2E保持NOT_VERIFIED。
- **重评条件：** 取得可精确关联EXP-026的领域01/02直接证据、B3能力级条款/Mapping、对象TypedRef/Revision到公开作品指针的关系证据及指定责任方验证后，按能力ID重新定点核验。
- **Owner：** 本批未发现需要新增Owner产品决策的事项；不替代跨工作面专业责任方或Gate Reviewer。

## 5. 执行边界

本批只读核验与文档登记。未访问生产DB/Runtime/Provider/费用/部署；未运行测试；未修改代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据；未解除HOLD/NOT_VERIFIED/NOT_RUN/DEFER。

## 6. Git同步与回读

本批写入报告、EXP-026策略表四字段、progress、CURRENT、PLAN和AUTHORITY_INDEX；按V0.5原子提交并逐项回读。提交SHA由Git历史外部核验，不回填本批自身文件。
