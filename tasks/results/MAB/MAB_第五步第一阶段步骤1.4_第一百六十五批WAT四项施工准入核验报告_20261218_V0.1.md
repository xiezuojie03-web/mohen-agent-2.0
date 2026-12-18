# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百六十五批WAT四项施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 执行计划：PLAN V5.31 §4.2第一阶段步骤1.4
- 起始main HEAD：`deb1f84ab0897b903cb360fbb19598928d6e41a6`
- 批次：第一百六十五批；按策略总表原始行序核验WAT-008、WAT-001、WAT-004、WAT-017。
- 批次性质：只读施工准入核验；未修改应用代码、数据库、权限、Runtime、生产数据或部署；未运行测试或生产操作。

## 一、执行入口与共同证据

### 1. 固定入口回读

| 文件 | 本轮Blob SHA | 核验 |
|---|---|---|
| `AGENTS.md` | `17de0608cfc2bc7a02c58dc2a0d6ea71dc660a0c` | 完整读取 |
| `tasks/implementation/MAB/PLAN.md` | `a51d903872548859295efe6a5bbce16ee169fb81` | 完整读取；V5.31 |
| `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` | `de0c191c44877294e09977efef06fb0512f97a41` | 完整读取；V0.5 |
| `tasks/implementation/MAB/AUTHORITY_INDEX.md` | `9f40e0d0873e501288933d1cf3608959c2e94be3` | 完整读取 |
| `CURRENT.md` | `13235e23c6f2411916021ac4bc069a2bb7cb2b16` | 读取顶部摘要及当前任务块 |
| `MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md` | `4b836b42fb8c56a93d17ea98d7611636c7466526` | 完整读取；V0.5 |
| `MAB_第五步第一阶段步骤1.4_39项执行断档历史追溯矩阵_20261218_V0.1.md` | `6a3bd69f7802cde3ebb1dd81c3be77464c33ffb2` | 定向读取WAT首批4项及原始行序 |
| 唯一策略总表 | `96428fc293c9fd0d25c86003c66ddfcc590666d9` | 读取WAT四项原始行；四个步骤1.4字段均为空 |
| 第二步—第三步—第四步承接矩阵 | `16fc88c4fc282ce3c9bf72d5bf652626e725fbdf` | 读取WAT四项对应行 |

### 2. 共享证据

| 来源 | Blob SHA | 适用能力/范围 |
|---|---|---|
| `tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`（正文V1.42） | `7a82f6410396a44193484311eafc095c3b4c95ee` | WAT四项；§3.6 W-01—W-05、§11.8.1—§11.8.5；章节/依据、PublishedPointer、G5、WatchSession与个人动作边界 |
| `WATCH作品浏览沉浸消费与跨面交接技术规范_V1.1.md` | `f7ffe7430b76dc9e69a89f3e7fd8da3151e2d21e` | WAT四项；作品世界、沉浸阅读、章节/出处、用户主动动作、跨面重核；H-M5-03进度单位/章节映射缺口 |
| `Studio研究创作与作品交付技术规范_V1.1.md` | `41784ec473d35c2e3ada2b451c1a37562a17993c` | WAT-008；精确WorkRevision及创作/交付边界 |
| `apps/web/app/watch/WatchGallery.tsx` | `51ba93eb8ba40059a040885e0b1949223c2c60a9` | WAT-008/001/004/017；Live Gallery、合格目录读取、章节轴、个人动作禁用、进度未接入 |
| `apps/web/app/watch/components/WatchWorld.tsx` | `3438d219bae7a75d31b6c757310c706f1310a200` | WAT-001；策展导语、主题筛选、作品卡、空态 |
| `apps/web/lib/studio-creation.ts` | `56e4c25b823d3b06aee24523db0831c1a4360091` | WAT-008；Beat.directorTimecodeMs定义、非负整数/严格递增校验、生成提示声明时码不是历史年代 |
| `apps/web/lib/studio-director.ts` | `9255fb5db8b26596b04df3bdd04be5a323684db3` | WAT-008；director_plans.beats持久化，beats进入不可变WorkRevision内容快照，编辑时再次校验时码 |
| `apps/web/lib/watch-studio-content.ts` | `94b9fe00bac55596d427a00139fa8a0069e201fb` | WAT-008；frames.time_scope（版本/年代）与按duration_ms累加的directorTimecodeMs分别映射 |
| `apps/web/lib/watch-entry.ts` | `25053cf98c53058c846d857c291f152d3f13c5a7` | WAT-004；typed ref、精确Revision、来源白名单、return anchor和章节参数解析 |
| `apps/web/app/api/works/published/route.ts` | `4c5414668941eb72b46f055442211ff4c46e1908` | WAT-001/004；公开目录调用listWatchEligible |
| `apps/web/lib/publication.ts` | `324e529f98f4d121082eba9b9b2f0e34ff9d9a83` | WAT-001/004；当前合格目录逐项检查；Studio作品按精确pointer、G5和artifact revision核验 |
| `apps/web/lib/publication-watch-sql.mjs` | `898f6b86dd4abeeb226f122328d9f48e677bce1c` | WAT-004；Studio精确修订、PublishedPointer、withdrawal、当前G5和artifact revision检查 |
| `apps/web/app/api/personal/collections/route.ts` | `37f7274302e9ba7ae0d6efab270fbc81c69e529a` | WAT-001；PersonalCollection API，登录态、Owner上下文和COMMITTED回执 |
| `apps/web/app/api/personal/action-notes/route.ts` | `1bf1edbda422e071bbbcda9b95e45d9e236e9d91` | WAT-001；PersonalActionNote API，typed ref、Owner隔离、幂等键和COMMITTED回执 |
| `apps/web/app/api/watch/sessions/route.ts` | `bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7` | WAT-017；API-081 GET/POST源码 |
| `supabase/migrations/202611020900_kad1_watch_revision_isolation.sql` | `0ad5228266f5226aa89341801e0cce014c15b945` | WAT-017；目标迁移文件，明确标注NOT APPLIED |

共享证据仅在来源路径、Blob SHA和适用条款一致时复用；四项能力分别判断，不因同属WATCH而共享结论。

## 二、断档追溯与原始顺序确认

39项追溯矩阵将WAT-008、WAT-001、WAT-004、WAT-017列为第一批WAT四项，均为B类：有前序核验成果，但未找到正式步骤1.4报告，策略总表四字段为空；无正式步骤1.4跳过/不适用依据，也无未决正式结论冲突需Owner裁决。

策略总表原始行序：WAT-008（105）→ WAT-001（111）→ WAT-004（112）→ WAT-017（113）。本批严格按该顺序核验；第三步Ⅰ类/Ⅱ类不构成步骤1.4豁免。

## 三、逐项施工准入结论

### WAT-008｜节目时码与历史时间区分

**继承分类：** 第1类“设计依据完整”；FE/BE/DATA已实现，E2E无法验证；第三步79关系为范围级未决HOLD。

**证据与判断：**
- `studio-creation.ts`定义`Beat.directorTimecodeMs`为毫秒导演时码；候选解析要求安全整数、非负且严格递增；生成提示明确“时码是播放时间，不是历史年代”。
- `studio-director.ts`将Beat写入`public.director_plans.beats`；选择方案后将beats写入精确WorkRevision内容快照；编辑时再次校验时码非负和严格递增。
- `watch-studio-content.ts`将历史材料`frames.time_scope`作为“版本/年代”；导演时码则由`duration_ms`逐段累加生成`directorTimecodeMs`，两者字段与语义分离。
- `WatchGallery.tsx`章节轴显示“导演时码”，以`formatTimecode`呈现；自动翻页间隔按相邻导演时码差值计算。该值是节目/章节时间，不是历史事件年代。
- B3 §3.6 W-01及§11.8相关合同定义作品章节、精确修订、消费和WatchSession边界；W-02的playhead单位/章节映射属于观看进度，不与本项directorTimecodeMs混同。

**独立结论：** `ADMIT_INHERIT_EXISTING_IMPLEMENTATION_NO_NEW_A_B_C_TASK`。继承现有字段、校验、持久化、WorkRevision快照和章节轴呈现；不补图、不新建字段、不新增工程任务。

**准入范围：** 继承既有导演时码与历史年代分离实现；只按现有合同维护，不新增A/B/C施工任务。

**限制：** 真实用户场景下时码与历史年代并列展示、跨章节跳转后时码一致性的生产E2E未验证；第三步79关系保持`SCOPE_ONLY_RELATION_UNRESOLVED_HOLD`。不得将导演时码写入历史年代字段，也不得以W-02进度持久化缺口否定本项已有实现。

### WAT-001｜作品世界浏览

**继承分类：** 第5类“设计依据完整、工程有缺陷”；FE/BE/DATA部分实现，E2E无法验证；第三步86为NOT_VERIFIED，79为关系已确认但生产证据HOLD。

**证据与判断：**
- `WatchWorld.tsx`已有策展导语、主题筛选、作品卡网格、空态和继续体验卡；`WatchGallery.tsx`编排Live目录、作品选择、章节阅读与重新核验。
- `/api/works/published`调用`listWatchEligible`；`publication.ts`对当前目录逐件检查资格；Studio作品通过精确PublishedPointer、WorkRevision、撤回状态、当前G5和artifact revision复核。
- PersonalCollection与PersonalActionNote服务/API已存在，提供登录态、Owner上下文、typed-ref、幂等/回执等基础；但`WatchGallery.tsx`收藏、札记、继续体验按钮仍禁用，说明WATCH侧个人动作编排尚未接入。
- WATCH专业合同明确观看/停留不等于喜欢或理解；个人动作必须用户明确操作，不得静默写入。

**独立结论：** `ADMIT_B_LINE_WATCH_WORLD_AND_PERSONAL_ACTION_INTEGRATION`。只准入现有作品世界与个人主动动作的定点接线，复用既有Personal域对象/API；不新建第二作品库或个人数据源。

**准入范围：**
- 补齐WATCH作品世界与Live Gallery的策展浏览、空态、精确Revision和资格状态呈现。
- 以明确用户操作接入既有PersonalCollection/PersonalActionNote服务，保持Owner/typed-ref/幂等/Receipt和目标端重核。
- “继续体验”只按Personal Space现行合同和授权接线；不将WatchSession当作Personal Resume。
- WAT-017观看进度保存/恢复不包含在本项内。

**限制：** 86 NOT_VERIFIED、79关系生产证据HOLD继续；真实用户完整浏览与个人动作E2E未验证。W-01 PublishedPointer/G5/rights/consumer/purpose/scope逐请求重验不得绕过。未完成真实集成和授权前，个人动作保持禁用；不由观看、停留或Agent推断生成兴趣。

### WAT-004｜正式作品进入

**继承分类：** 第5类“设计依据完整、工程有缺陷”；FE/BE/DATA已实现，E2E无法验证；第三步86为NOT_VERIFIED，79为关系已确认但生产证据HOLD。

**证据与判断：**
- `watch-entry.ts`解析work/revision typed ref、来源白名单、return anchor和chapter；入口参数只作为导航引用。
- `WatchGallery.tsx`首次只从当前合格目录匹配精确work_id/revision_id；匹配失败即拒绝进入并提示未发布/撤回/资格失效。
- `/api/works/published`只返回`listWatchEligible`结果；Studio作品资格SQL检查精确PublishedPointer、publication snapshot、未撤回、当前G5及artifact revision。
- 页面进入和后续章节消费重新请求合格目录；客户端URL不构成权限或资格凭证。

**独立结论：** `ADMIT_INHERIT_EXISTING_EXACT_PUBLISHED_ENTRY_NO_NEW_TASK`。继承现有精确发布入口和资格重验链，不新增路由、指针或资格系统。

**准入范围：** 保留当前typed ref入口、精确Revision匹配、当前资格重验和失败关闭；不派发新增设计/工程任务。

**限制：** 真实生产环境打开作品、切章及撤回/资格失效后拒绝进入或消费的E2E未验证；86 NOT_VERIFIED、79关系生产证据HOLD继续。不得宣称生产消费PASS。

### WAT-017｜保存当前位置

**继承分类：** 第5类“设计依据完整、工程有缺陷”；FE部分实现、BE/DATA源码层存在，E2E无法验证；第三步86保持HOLD，79为关系已确认但生产证据HOLD。

**证据与判断：**
- `WatchGallery.tsx`没有保存当前位置按钮或自动保存接线，并明确提示当前章节位置仅在页面内有效，不会保存/恢复。
- `/api/watch/sessions`源码提供GET/POST，但POST/GET仍以`listPublished`判断资格，并读写`owner_user_id`、`revision_id`列。
- B3 V1.42 §11.8.4明确当前物理`public.watch_sessions`只有`work_id`、`playhead`、`updated_at`，RLS开启但无策略；目标迁移未应用，历史两条记录缺Owner/Revision。迁移文件本身标注`NOT APPLIED`。
- WATCH合同§11.8.2/§11.8.4要求W-02解除前不得恢复Live进度；W-02/W-03依赖H-03/H-04/H-05。

**独立结论：** `HOLD_W02_W03_H03_H04_H05_PHYSICAL_SCHEMA_RLS_AND_RUNTIME_AUTHORIZATION`；本轮不准入A/B/C实现任务，不接通或调用API-081。

**准入范围：** 无；仅保留当前源码和迁移文件为候选证据，不触发运行。

**限制：** H-03/H-04/H-05、第三步86 HOLD及79关系生产证据HOLD继续。不得修改Route、Schema、Migration、RLS/GRANT、生产DB/数据，不得将WatchSession与Personal Resume混为一体；不得推测或回填两条历史孤儿行归属。

## 四、策略总表登记

仅修改策略总表以下四个能力的四个步骤1.4字段，共16个单元格；308项能力母集、能力ID、原始顺序、既有分类、FE/BE/DATA/E2E、前序结论及其他列均保持不变。

| 能力 | 步骤1.4准入状态 | 准入范围 | 保留限制 |
|---|---|---|---|
| WAT-008 | ADMIT_INHERIT_EXISTING_IMPLEMENTATION_NO_NEW_A_B_C_TASK | 继承既有时码实现；不新增任务 | E2E NOT_VERIFIED；79范围级关系HOLD |
| WAT-001 | ADMIT_B_LINE_WATCH_WORLD_AND_PERSONAL_ACTION_INTEGRATION | WATCH作品世界与用户主动个人动作定点接线 | 86 NOT_VERIFIED；79关系生产证据HOLD |
| WAT-004 | ADMIT_INHERIT_EXISTING_EXACT_PUBLISHED_ENTRY_NO_NEW_TASK | 继承精确发布入口/资格重验；不新增任务 | 86 NOT_VERIFIED；79关系生产证据HOLD |
| WAT-017 | HOLD_W02_W03_H03_H04_H05_PHYSICAL_SCHEMA_RLS_AND_RUNTIME_AUTHORIZATION | 无A/B/C准入 | H-03/H-04/H-05及86/79 HOLD不解除 |

## 五、限制与边界

1. 本批只形成步骤1.4施工准入结论，不代表实际工程施工、能力完成、生产PASS、专业Gate签发或Owner验收。
2. 不修改308项能力母集、原始顺序、已完成204项结论；本批完成后步骤1.4累计208/308。
3. 不解除任何HOLD、DEFER、NOT_VERIFIED、NOT_RUN或G-HOLD；WAT-017的W-02/W-03及H-03/H-04/H-05限制原样保留。
4. 不修改B3、MHKA、专业合同、应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。
5. 不运行测试、E2E或生产操作；现有E2E证据缺口继续明确标记，不推断PASS或失败。
6. 本批无证据冲突需要Owner裁决；Owner边界未被触及。

## 六、提交与回读要求

- 本批写入：本报告、策略总表四项16个字段、progress追加记录、CURRENT状态镜像、PLAN当前进度/下一项。
- AUTHORITY_INDEX权威来源及导航未发生变化，保持不修改。
- 所有变更在同一main原子提交；提交后逐一回读报告、CSV、progress、CURRENT和PLAN，核对16个单元格、308行数据、39列、原始行序、累计计数和下一项指针。
- 本报告不自引用提交SHA；提交SHA由Git历史核验并在任务回执中报告。
