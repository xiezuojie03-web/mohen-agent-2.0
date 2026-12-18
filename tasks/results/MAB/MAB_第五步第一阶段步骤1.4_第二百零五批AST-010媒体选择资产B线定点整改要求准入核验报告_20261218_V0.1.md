# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第二百零五批AST-010媒体选择资产准入核验报告

- 日期：2026-12-18（UTC+8）；仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 执行依据：PLAN V5.76 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 起始main HEAD：`b61712967d6a672694be8b6525a296d6d26bd5e3`；策略总表原始行282；单项独立核验。
- 结论：`PARTIAL_ADMIT_B_TARGETED_FE_BE_MEDIA_SELECTION_REMEDIATION_REQUIREMENTS_ONLY`。只准入B线FE/BE/DATA定点整改要求；当前BE媒体选择503 HOLD必须继续失败关闭，未授权任何代码或Schema实施。

## 一、设计依据

1. 第四步I-3能力级B3反向审查矩阵CSV原始行12（Blob `b4d6bc5a50e94f3507e6c9508e3e4650b196be44`）判定AST-010设计依据完整；能力定义为媒体选择资产。
2. 当前B3 V1.42 Blob SHA：`7a82f6410396a44193484311eafc095c3b4c95ee`，§3.3 S-03要求保留13类资产、唯一Studio/M5资产链、来源/版本/定位/权利/用途/使用史及不可变修订。
3. KALC当前Blob SHA：`ea96bd0c5519e2f2dd0470f67daf841489ea44d7`。§10定义media_selection必须按展示/下载/改编/期限/署名等动作分别约束；§16定义StudioAssetRevisionV1、九类rights_by_action、未知权利失败关闭及不可变修订。
4. `packages/data-access/src/rights-actions.mjs` Blob SHA `2b83bb95632da5decb016542dfe9dfb032e58eb2`是九动作四状态唯一词典；缺失动作按unknown处理，不能从CC标签、来源类别或默认值推断许可。
5. 本项保持第5类工程实现缺陷，不转为设计缺项；FE/BE/DATA状态继承策略表的部分实现/未实现/部分实现。

## 二、当前main代码直接核验

- **FE：** `apps/web/app/studio/StudioWorkbench.tsx` Blob SHA `68369dce2026a6d193e994c1450b97eb5f8b9007`。L577/L587加载候选；L2384—L2396只显示画面候选、license与author，没有选择、替换、保存动作或精确Revision绑定。
- **候选API：** `apps/web/app/api/studio/works/[id]/media-candidates/route.ts` Blob SHA `a0271bf0e9b57cd2019f4c0e79bcfa72b1c933d6`。通过publication.works守卫后读取登记候选，但明确返回`REGISTERED_CANDIDATES`、`selection_state=HOLD`及当前权利/Revision绑定不足原因。
- **选择API：** `apps/web/app/api/studio/works/[id]/media-selection/route.ts` Blob SHA `089e35df72526e89f3212539570cade242a31073`。POST固定返回503、state=HOLD；该失败关闭是当前保护措施，不能通过前端绕开或直接写WorkRevision。
- **Repository：** `packages/data-access/src/studio-asset-repository.mjs` Blob SHA `ba22cff59f0da30ebebe5cf904586230bcbdc65b`。通用saveRevision对director_plan/media_selection/work_revision抛出`STUDIO_CANONICAL_BINDING_REQUIRED`，说明这三类必须走各自canonical binding，不能通过通用资产写入绕过。
- **DATA：** 前序审计确认`public.assets`保存已登记素材元数据；WorkRevision已有media/rights_acknowledged基础，但当前没有独立media_selection Revision、精确selected asset refs、逐动作权利/用途/依赖快照及复核记录。
- **E2E：** 未取得真实媒体选择、当前权利/用途核验、selection Revision保存、权利撤销后失效阻断的运行回执。本批不运行测试，不把测试定义当作PASS。

## 三、B线定点整改要求准入

**FE**
1. 在现有Studio画面候选区增加选择、替换、撤销选择及状态回读；候选与已选状态必须明确区分。
2. 每项展示媒体AssetRevision、Source/SourceVersion、作者署名、license、intended_use、期限及当前动作权利；用户选择明确绑定目标WorkRevision。
3. 选择前后显示权利不明、用途不匹配、过期、来源/修订失效等阻断原因；不得把登记候选或status=verified等同当前可用许可。

**BE**
1. 当前media-selection POST 503 HOLD继续保留，直到canonical binding、当前权利、Revision和依赖检查具备；不得删除HOLD或前端模拟成功。
2. 需要专用canonical media_selection创建/修订流程，精确绑定WorkRevision、媒体AssetRevision、SourceVersion、purpose/consumer/scope、rights_by_action快照、署名/期限和依赖Revision。
3. 保存时与每次消费时均重新核验当前权利、资格、用途、范围和依赖；未知/缺失/过期/不匹配均失败关闭。
4. 保持media_selection不经通用StudioAssetRepository.saveRevision写入；不把Owner确认、作品审核、Gate资格和素材许可合并为一个approved布尔值。

**DATA**
1. 复用public.assets候选目录、既有WorkRevision媒体字段及StudioAssetRevisionV1；建立selection Revision与精确素材/来源/作品修订的可追溯绑定。
2. 保留动作级许可、用途/消费者/范围、署名、期限、依赖快照和变更/撤权后失效关系。
3. 不新建第二媒体库、第二作品正文或替代发布真源；若现有物理模型无法承载，先提交最小差异，由Persistence/Identity/Security Owner另行授权，不在本批准入Schema/DDL。

## 四、限制与验收

- G229=`G_HOLD_RETAINED`/`KEEP_G_HOLD_NO_RELEASE`；A_G=G；11领域E00待核实，不推定无依赖。
- 不要求该项单独第三步能力级Production验证，不等于Production PASS；E2E=`NOT_VERIFIED`。
- 实际施工后须验证：精确WorkRevision/MediaAssetRevision/SourceVersion绑定；九动作缺失/unknown/restricted/denied负测；用途/期限/署名；CAS/幂等；替换与旧修订保留；权利撤销/过期/依赖变化后阻断；跨Owner/Project拒绝；作品审核、发布和G资格不被媒体选择替代。
- 本批只准入B线整改要求，不授权代码/API/Schema/Migration/DB/RLS/GRANT/Storage/Runtime/生产数据/Provider/费用/部署；未运行测试/E2E，未访问或写入生产DB，未调用Provider。

## 五、策略表与状态同步

- 仅写入AST-010的B3当前定位S-03、V1.42版本及四个步骤1.4字段；保留原第5类分类、FE部分实现、BE未实现、DATA部分实现、E2E无法验证、第三步状态和G229限制。
- 本批后正式累计281/308；策略表27项四字段全空，从AST-012（原始行283）及之后开始；部分写入行0。
- 下一项严格按策略总表原始行序为AST-012（原始行283）。
- 原子写入本报告、策略总表、progress、CURRENT、PLAN V5.77、AUTHORITY_INDEX；提交SHA由Git历史核验，不在本报告自引用。
