# MAB第五步第一阶段步骤1.4｜第一百一十批 WAT-015 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`36ded80b2ffd41f88825f8fd00fdf3aa4e8bbc0a`
- 执行依据：PLAN V4.74 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：WAT-015｜稍后继续
- 步骤1.4计数：116/308 → 117/308
- 策略总表原始行序下一项：WAT-016｜个人札记

## 1. 核验结论

**HOLD_C05_DEPENDENCY_DEFER_NO_B_ADMISSION**

WAT-015继承第5类“工程实现差异、设计依据完整”。与WAT-014不同，本项PersonalSave/READ_LATER后端与数据关系已经实现：PersonalSave支持`READ_LATER`、精确typed source_ref/Revision、可信Owner会话、幂等创建/列表读取、版本化移除；Personal LiveOverview能够读取READ_LATER并显示“稍后继续”。当前缺口仅在Watch端没有可用的“加入稍后继续”入口及目标端重新鉴权/打开接线。

但B3 C-05明确`HOLD + DEFER`，H-03—H-05/H-09/H-10/H-14/H-15未关闭；WatchGallery当前按钮明确disabled。故本批不释放B线，不调用现有API，不启用入口。保留原第5类分类；未来只需在专业门关闭后适配现有PersonalSave/READ_LATER，不新增后端/数据表。

**稍后继续列表关系不等于阅读进度。** WAT-010的WatchSession精确章节/片段/时码持久化是另一项能力；WAT-015不得复制或重建WatchSession进度，也不得自动把加入列表解释为已经保存阅读位置。

## 2. 继承的能力级结论

- 第四步II-2能力级B3反向审查矩阵V1.0，Blob `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a` CSV-row-15：第5类；FE部分实现、BE已实现、DATA已实现；PersonalSave/READ_LATER已存在；缺口是Watch端明确动作入口和目标端重验；E2E无法验证；保持C-05/85/79限制。
- 当前策略总表执行前Blob `9dec39d5dba9ca3f32849612b21a7472db04b7be`：B线工程差异定点整改要求；85=NOT_VERIFIED（触发状态未核实），G229=G_HOLD_RETAINED；触发状态未核实期间保持HOLD，不制造生产行为/事件/数据。
- B3 V1.42 Blob `7a82f6410396a44193484311eafc095c3b4c95ee` §11.7.4.3：PersonalSave relation_type包含READ_LATER；§11.7.1 P-03/W-05归Personal Space；§11.9.1 C-05明确HOLD+DEFER，H-03—H-05/H-09/H-10/H-14/H-15保持。

## 3. 当前main工程证据

- `apps/web/app/watch/WatchGallery.tsx`，Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9` L489-L497：Watch“继续体验”按钮disabled；统一提示C-05 DEFER及H-09/H-10/H-14/H-15未关闭；明确只有用户主动动作才记录个人关系。
- `apps/web/app/api/personal/saves/route.ts`，Blob `4ef4208d9227bad5106061dbf11199247a14a8c0`：GET列出本人PersonalSave；POST支持BOOKMARK/READ_LATER/FOLLOW，校验登录、禁止Owner override、解析精确typed ref、relation_type白名单及幂等键，返回receipt/replayed。
- `apps/web/app/api/personal/saves/[saveId]/route.ts`，Blob `fa914fb6df2094c88a2855ab2291fbe58a142619`：PATCH使用expected_version CAS；DELETE软删除并返回回执。
- `packages/data-access/src/personal-objects-repository.mjs`，Blob `ec51fbb6d084a3d3e49928978c55ec4bf94a8121`：PersonalSave以可信Session→Principal、精确source_revision、幂等write_receipts及版本化状态管理。
- Personal LiveOverview的READ_LATER读模型已有代码路径，按策略总表和第四步矩阵证据显示为“稍后继续”；当前Watch端没有将作品加入该列表的动作控件，也没有从Watch发起后再由目标端重验的闭环。
- `supabase/migrations/20261208122000_personal_03_personal_objects.sql`，Blob `726f47421163edf363959e5bc9df0ef78dc84fbc`：个人对象迁移仅应用于本地隔离环境mohen_dev，生产应用需按B3 §11.7.8.3单独专业授权。

## 4. 依赖门与未来B线边界

1. **C-05必须先解除：** Watch↔Personal跨面写入/回读当前明确HOLD/DEFER；H-03—H-05、H-09/H-10/H-14/H-15继续保持。不得仅凭PersonalSave API存在就启用Watch入口。
2. **未来B线只补Watch端：** 在门关闭并获批后，复用`PersonalSave`的`relation_type=READ_LATER`，使用当前可信Principal和精确`work_revision` typed ref，带幂等键写入并从Personal LiveOverview回读；目标端打开前重新核验PublishedPointer、Revision、G5/rights及Owner。
3. **不复制阅读进度：** READ_LATER只表示用户主动把作品加入稍后继续列表；若要恢复精确章节/片段/时码，必须另走WAT-010/WatchSession合同及其H-03—H-05门，不在本项新增position字段或复制进度。
4. **撤权与失效：** 已撤回/Revision失效的作品不应继续作为可消费内容；PersonalSave可以保留关系状态供本人管理，但目标端必须过滤不可读对象，不自动切换到最新Revision。

## 5. 本批不执行事项

- 不启用Watch“继续体验”按钮，不调用`/api/personal/saves`，不创建READ_LATER记录。
- 不修改WatchGallery、PersonalSave API/Repository、Schema/Migration/RLS/GRANT/PersonalDataGrant、Personal Space读模型或生产数据。
- 不执行生产HTTP/Runtime/DB/Storage，不运行测试，不创建真实/合成稍后继续事件，不以现有API/LiveOverview存在宣称Watch跨面闭环通过。
- 不重分类原第5类，不解除C-05、W-05、H-03—H-05/H-09/H-10/H-14/H-15、85 NOT_VERIFIED、79关系待核实及G229限制。

## 6. 最终结论与自检

**HOLD_C05_DEPENDENCY_DEFER_NO_B_ADMISSION**

- 准入范围：NONE；B线仅保留未来Watch入口/目标端接线范围，待C-05和专业门关闭后另行授权。
- [x] 明确BE/DATA已实现，不重复施工。
- [x] 明确FE缺口为Watch入口与目标端重验，但当前受C-05 HOLD/DEFER阻断。
- [x] 区分READ_LATER列表与WAT-010阅读进度。
- [x] 未启用按钮、未调用API、未修改代码/数据/权限/生产环境。
- [x] 下一项按策略总表原始行序为WAT-016｜个人札记。