# 墨痕 MoHen 2.0｜MAB第五步第一阶段步骤1.4｜第二百一十二批 AST-014 资产版本与复用准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 执行依据：PLAN V5.83 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 起始main HEAD：`25f2ec1de83cf5bbfb515f7c9c034983077e489c`
- 策略总表原始行：289；单项独立核验。
- 分类：第5类“工程实现缺陷，但设计依据完整”。
- 本批结论：**准入B线FE/BE/DATA定点整改要求；不准入代码、Schema、Migration、RLS、GRANT或生产实施。**

## 一、原始顺序与设计依据

1. 第211批AST-013为策略总表原始行288；本批严格承接原始行289 AST-014。下一项为原始行290 XWK-001。不得按能力ID数字顺序重排。
2. 第二步V5.04及II-2矩阵原始行61将AST-014分类为第5类，B3设计依据完整，FE/BE/DATA至少一层存在工程差异。第二步矩阵Blob SHA：`f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`；步骤1.2第十一批路径定位报告Blob SHA：`05e7d784c650aeca27c2ba3a9b53d9c25335a199`。
3. 当前B3 V1.42 Blob SHA：`7a82f6410396a44193484311eafc095c3b4c95ee`；相关位置为§3.3、§11.5.4、§11.5.9（STC03-S04/S07）、§11.5.11.3、§11.5.11.6—§11.5.11.7。
4. KALC Blob SHA：`ea96bd0c5519e2f2dd0470f67daf841489ea44d7`；§10—§12/§16/§19.1/§19.3定义13类资产、StudioAssetRevisionV1、精确版本、来源/依赖/权利、asset_links/use_events、跨项目项目ACL及消费回执。API_TOOL_CONTRACT Blob `f21fdd2c134726bda7adfae4b25fd6a183438942`；SECURITY_ACCESS_CONTRACT Blob `98839d2246689c31f6afcf36870119ff75db1802`，要求访问判断包含可信Session、项目、对象Owner、动作、用途、时点和权利。
5. `B3-CL-STUDIO-001`与`B3-CL-ACC-001`保留为Studio边界及证据/验收层级的共享稳定条款引用，不将其表述为AST-014专属条款ID。

## 二、当前main工程差异

### FE：部分实现

- `apps/web/app/studio/desk/ProjectNotebook.tsx` Blob SHA `b3c4b3b30293cf81ecb64b5ec0c8d98ca9538e04`。
- 当前页面按选定的`project_id`调用`GET /api/studio/assets`列出当前项目资产；支持打开精确revision、查看上一版/最新版及历史修订。
- 未提供跨项目搜索/浏览/选择资产的用户工作流；没有明确的目标Project授权提示、精确版本复用确认、依赖/权利/新鲜度判断投影及复用成功回执。
- 因此，已有版本浏览/历史能力应继承，不能重做；只补跨项目复用缺失工作流。

### BE：部分实现（纠正第二步矩阵和策略表中的过度结论）

- `packages/data-access/src/studio-asset-repository.mjs` Blob SHA `ba22cff59f0da30ebebe5cf904586230bcbdc65b`：
  - `listAssetRevisions`（L146—154）、`listRevisionUseEvents`（L159—171）、`assetConsumptionDecision`（L176—186）、`recordUseEvent`（L192—216）、`assetReferenceReport`（L220—239）均存在。
  - `assetConsumptionDecision(revisionId, requestedAction)`按精确revision和动作调用`studio.asset_consumption_disposition`，校验资产状态、动作权利及source/dependency引用。
  - `recordUseEvent`重新判定ELIGIBLE后追加写入`studio.use_events`，不是普通页面浏览回执。
- `apps/web/app/api/studio/assets/route.ts` Blob SHA `3e2720d3648262b4fb322f1cfd5ffd7c409220b8`：
  - GET支持history、references、use_events和当前Project资产读取。
  - POST只调用`saveRevision`，没有消费/复用写入动作。
  - `apps/web/app/api/studio/assets`目录只有`route.ts`和`withdraw`子目录，没有`/api/studio/assets/use`路由，也没有其他跨项目消费POST路由。
- 因此，Repository级消费判定和使用记账原语存在，但没有Live API把实际跨项目复用接到用户工作流；不能把不存在的`/api/studio/assets/use`写成已实现。

### DATA：部分实现（纠正策略表对象名及完整性描述）

- `supabase/migrations/20261102105810_mab_studio_assets.sql` Blob SHA `09dff5192c36fee5648c5006c923f428f3e0fac3`：
  - L17—63定义`studio.asset_heads`与`studio.asset_revisions`，包含稳定asset_id、不可变revision、CAS、source_refs/dependency_refs、rights_by_action、permission_scope、content/access/freshness/validation状态。
  - L117—126定义`studio.asset_links`，保存project_id、source_revision_id、目标类型/对象/版本、link_role和rights_decision_ref。
  - L127—137定义`studio.use_events`，记录项目、精确AssetRevision、Actor、Consumer、Purpose、RequestedAction及权利决定引用。
  - L166—205启用Owner RLS，按当前用户所拥有的Project和资产对象进行访问约束。
- `supabase/migrations/20261113100000_mab_qr05_single_rights_action_dictionary.sql` Blob SHA `6ced88f038a68d6b302b454a666803240e58974f`统一九动作权利词典，并定义`studio.asset_consumption_disposition`。
- 当前Repository已连接UseEvent写入/读取，但本次读取的`studio-asset-repository.mjs`没有`studio.asset_links`写入/读取方法；所审Studio Assets Migration定义的是Owner RLS，没有定义`studio.project_grants`表。不能把Owner RLS写成显式ProjectGrant，也不能把物理表存在写成跨项目Live复用已经完成。
- 因此DATA底层结构存在，但Link与目标Project授权/复用服务尚未完整连接，按部分实现记录。

## 三、策略总表与前序证据不一致的纠正

原AST-014行存在三处可直接核实的错误/过度表述：

1. BE状态写“已实现”，并称`/api/studio/assets/use`执行消费校验和UseEvent写入；当前API目录不存在该Route，现有Route的POST只保存Revision。
2. DATA证据写`studio.project_grants`和`asset_use_events`；当前Migration物理对象是`studio.asset_links`和`studio.use_events`，Owner访问由RLS实现。不能把不存在于所审Migration中的ProjectGrant表或错误表名写入已实现证据。
3. `current_B3_V1_42_location`仍是泛化章节列表，没有精确指向本项实际依据；本批修正为§3.3、§11.5.4、§11.5.9、§11.5.11.3及§11.5.11.6—§11.5.11.7。

本批将当前策略总表AST-014的BE、DATA状态由“已实现”纠正为“部分实现”，同时保留FE部分实现、E2E无法验证和第5类分类。**第二步原始审计矩阵不被覆盖或改写**；本次修正的是当前施工策略总表的工程落点和准入判断。

## 四、B线定点整改要求（仅准入要求，不是代码授权）

1. **FE：** 在Studio项目资料/资产抽屉中提供跨项目资产浏览/搜索/选择；展示来源Project、目标Project、精确asset_id@revision；在确认前显示引用解析、source/dependency、新鲜度、rights_by_action、可消费动作及阻断原因；成功后显示服务端实际UseEvent回执。不得以“最新版”隐式替代用户选定版本。
2. **BE：** 在现有Repository边界内接通受控消费判定与实际UseEvent写入；服务端核验来源Project与目标Project的Owner/授权、当前Session、精确Revision、Purpose/Action、rights、依赖解析/新鲜度及幂等。只有真实消费成功才写UseEvent。现有`assetConsumptionDecision`与`recordUseEvent`优先复用；不得假定`/api/studio/assets/use`存在，也不得未经API_TOOL合同核验冻结新路径。
3. **DATA：** 复用`studio.asset_heads`、`studio.asset_revisions`、`studio.asset_links`、`studio.use_events`及既有Owner RLS；补齐现有Link/UseEvent的服务连接和可回读关系。不得新建Asset/Revision/UseEvent或ProjectGrant平行Schema；如需Schema/RLS/GRANT变化，必须另行提交精确设计和授权。
4. **验收要求：** 同Owner不同Project的合法精确版本复用；跨Owner/无目标Project权利拒绝；unknown/denied权利拒绝；依赖缺失/STALE/UNKNOWN阻断；不得隐式读最新版；消费事件仅在真实获准使用后追加；事件可按Project和精确Revision回读；并发/重试不重复记录。

## 五、证据限制与执行边界

- E2E：`无法验证 / NOT_VERIFIED`。测试定义不等于执行日志；本批未运行E2E。
- 85项历史触发：`NOT_VERIFIED / TRIGGER_UNDETERMINED`；G229：`G_HOLD_RETAINED`；A_G=G。未找到证据不等于事件未发生。
- 未运行测试/CI/构建；未连接生产数据库；未执行Migration/RLS/GRANT/Storage/Runtime/Provider/费用/部署；未制造复用、授权或UseEvent生产记录。
- 不修改B3、KALC、API_TOOL、SECURITY_ACCESS、MHKA或已签收PDW成果；不解除HOLD/DEFER/NOT_VERIFIED/NOT_RUN/G-HOLD。

## 六、准入与下一项

- 准入状态：`BLINE_ADMIT_FE_BE_DATA_TARGETED_REMEDIATION_REQUIREMENTS_ONLY`。
- 准入范围：FE/BE/DATA定点整改要求；不授权任何代码、Schema、Migration、RLS、GRANT或生产实施。
- 本批后步骤1.4累计288/308；策略总表20项四字段全空。
- 下一项：XWK-001（策略总表原始行290）。
- 本报告与策略表、PLAN、CURRENT、AUTHORITY_INDEX、progress采用单一原子Git提交并逐文件回读。
