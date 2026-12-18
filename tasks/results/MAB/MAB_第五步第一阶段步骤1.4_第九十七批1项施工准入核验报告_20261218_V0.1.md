# MAB第五步第一阶段步骤1.4｜第九十七批 WAT-009 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`44d595db1ee72638af20b0f0a22714662bd2c6b5`
- 执行依据：PLAN V4.61 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：WAT-009｜章节目录
- 步骤1.4计数：103/308 → 104/308
- 策略总表原始行序下一项：WAT-012｜作品与EXP连接

## 1. 核验结论

**ADMIT_A_DESIGN_ONLY_LIMITED**

WAT-009按第四步I-1能力级反向审查保持第4类“设计依据部分覆盖”。现有B3/WATCH合同已覆盖章节轴、章节标题、当前位置、精确WorkRevision及当前资格重验（WAT-007），但没有独立章节目录/索引结构、章节导语字段/投影及章节层级/片段分组定义。当前WorkRevision beats数组只有标题、旁白、画面、导演时码和来源引用；Studio映射将frames/beats投影为平铺章节，没有章节ID、章节导语或分组结构。

**仅准入A线定点补充B3能力级设计依据**，明确章节目录/导语/层级/片段分组如何从现有WorkRevision内容快照投影；保持WorkRevision beats唯一真源，不另建章节库、章节表或第二目录真源。本批不实施设计补充本身。

## 2. 权威依据

- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，执行前Blob `fd1aa9ed541c80cb878dff5023ac9e41801a1ee4`；WAT-009第4类、`GAP_SPECIFIED_READY_FOR_DESIGN_TASK_BREAKDOWN`，A线。
- 第四步I-1能力级反向审查矩阵：`tasks/results/MAB/MAB_第四步I-1批次42项能力级B3设计依据逐项审查矩阵_20261216_V1.0.csv#CSV-row-40`，Blob `8e6278d8943f07accb727012db64ecaca0d01662`。
- 唯一B3：V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`；原§11.8.2—§11.8.4。已有章节轴、beats与精确Revision规则；本项只补目录、导语、层级和分组缺项。
- WATCH专业合同：V1.1，Blob `f7ffe7430b76dc9e69a89f3e7fd8da3151e2d21e`；§3规定作品世界、沉浸体验、章节切换和当前位置，但未定义独立章节目录/导语/分组数据合同。

## 3. 当前main工程证据

- `apps/web/app/watch/WatchGallery.tsx` Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9`：已有章节轴、章节标题、当前位置和导演时码；点击章节由WAT-007的`goTo`先重验再定位。未见独立目录/章节导语汇总/可展开层级索引。
- `apps/web/lib/studio-creation.ts` Blob `56e4c25b823d3b06aee24523db0831c1a4360091`：`Beat`仅含`title`、`narration`、`visual`、`directorTimecodeMs`、`provenanceRefs`；没有chapter ID、chapter intro或fragment group字段。
- `apps/web/lib/watch-studio-content.ts` Blob `94b9fe00bac55596d427a00139fa8a0069e201fb`：把Studio frames与beats逐项映射为平铺`content.beats`；缺字段不补默认值、不猜年代、不编画面；没有章节层级或片段分组投影。
- `apps/web/app/lib/watch/watch-view-model.ts` Blob `826700564932bfa27fb961e0ca498e394e5ff455`：Live ViewModel保留精确WorkRevision，但没有章节目录/导语/分组字段。
- `tests/unit/watch-studio-content.test.ts` Blob `aa778eb4dd86bd67131a8509c09b297aa9d264d7`：覆盖frames+beats到平铺章节的字段映射、无出处不伪造和空内容不合成章节；不覆盖独立目录、导语或层级/片段分组。
- 当前实现有章节定位链，不等于有独立章节目录能力；Demo目录或Mock数据不构成Live能力。

## 4. A线定点设计补充准入范围

仅准入在唯一B3施工图册中补充WAT-009能力级合同，至少明确：

1. **目录与层级：** 定义作品→章节→片段/beat的层级；明确章节与现有beats的关系、章节排序、片段分组、分组标题/锚点及跨层级定位。区分WAT-007已有时间轴与本项新增目录/索引视图，不重复建设时间轴。
2. **稳定身份：** 规定chapter/fragment在精确WorkRevision内的稳定ID、排序、父子关系和引用锚点；Revision变化后旧目录不自动迁移或指向新Revision，必须重新生成/审核并绑定新Revision。
3. **章节导语：** 明确章节导语的字段/投影、内容来源、编辑/审核责任、来源引用和缺失状态。不得未经授权把某个beat旁白自动当作章节导语；无导语时显示明确空状态，不编造摘要或历史事实。
4. **片段分组：** 定义一个章节内多个beats如何组成片段组、组标题/说明/顺序、跨组定位及无分组时的平铺兼容行为；保留每个beat原有provenanceRefs和directorTimecodeMs。
5. **唯一真源与持久化：** 复用WorkRevision内容快照及既有beats，不新建章节业务表/第二目录真源；如需增加快照字段，必须明确Revision绑定、版本迁移、旧内容兼容和校验规则。
6. **读取/API/ViewModel：** 定义从当前PublishedPointer→精确WorkRevision→章节目录投影的读取链、返回字段、排序、分页（如需要）、章节/片段锚点及目标端资格重验；不使用work_id猜最新修订。
7. **异常/空态：** 定义无章节、无导语、无片段分组、未知/重复ID、无效父子关系、缺失时码/出处、Revision变化、资格撤销和目录快照不一致的处理。
8. **验收：** 使用真实Live published Revision验证目录展开、章节导语、片段分组、跳转定位、缺失导语/无分组回退、Revision替换后旧锚点失效及G5撤权后失败关闭；Demo/Mock测试单独标识。

**边界：** 章节目录是WorkRevision的只读投影，不是新的章节数据真源；不修改WAT-007已完成的精确Revision章节定位合同，不改变directorTimecodeMs的播放时码语义。

## 5. 不准入与限制

- 不准入B线：WatchGallery/ViewModel/API/SQL/DB/Schema/Migration/RLS/GRANT/章节导语写入、索引/缓存或部署。
- 不准入C线：生产DB/Storage/HTTP/Runtime真实章节目录读取及Live E2E。
- 不新建章节业务表、章节库、第二WorkRevision、第二PublishedPointer或平行目录真源。
- 不将beat narration自动提升为chapter intro；不以Demo/Mock内容替代真实Live章节目录。
- 79关系保持SCOPE_ONLY/RELATION_UNRESOLVED_HOLD；85触发NOT_VERIFIED；G229 G_HOLD_RETAINED。
- 本批未运行测试、未访问生产DB/Storage、未修改应用代码或数据。

## 6. 最终准入结论

**ADMIT_A_DESIGN_ONLY_LIMITED**

仅准入WAT-009的B3定点设计补充：章节目录/索引、章节导语字段与来源、章节层级/片段分组、精确Revision绑定、唯一真源投影、API/ViewModel、异常空态和Live验收。A线完成并经适用独立复核前，B线保持HOLD；C线生产取证和真实Live E2E保持HOLD/NOT_VERIFIED。

## 7. 自检

- [x] 按策略总表原始行序：WAT-008之后进入WAT-009；下一项WAT-012。
- [x] 区分WAT-007已有章节轴/定位与WAT-009缺少的独立目录/导语/层级。
- [x] 直接读取B3、WATCH合同、WatchGallery、Beat数据结构、Studio内容映射及对应测试。
- [x] 复用WorkRevision beats唯一真源，不另造章节库/章节表。
- [x] A线只补设计依据，不修改代码、Schema、权限、生产数据或部署。
- [x] 未运行测试、未访问生产DB/Storage；79关系HOLD、85 NOT_VERIFIED、G229保持。
