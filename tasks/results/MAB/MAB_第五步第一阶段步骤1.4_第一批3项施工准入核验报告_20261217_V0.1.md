# MAB第五步第一阶段步骤1.4｜第一批3项逐项施工准入核验报告

版本：V0.1｜日期：2026-12-17（UTC+8）  
执行依据：唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.61 §4.2第一阶段步骤1.4  
仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`  
本批范围：按唯一策略总表原行序核验 GL-001、GL-003、GL-004（3/308）；不跳号、不预判后续批次。

## 1. 本批核验边界

逐项核验设计依据、来源、代码路径、依赖、任务范围、验收证据、专业复核及专项权限。继承步骤1.1—1.3结论，不重做来源核查、原121项路径定位或308项策略复核。

本批为准入核验，不实施A/B/C实际施工，不修改应用代码、API、Schema、数据库、RLS/GRANT、Storage、Runtime、生产数据、部署或费用配置。代码路径只读核对当前main；历史测试定义、CSS存在或本报告本身均不构成真实运行PASS。

## 2. 核验输入及版本

| 输入 | 当前版本/Blob SHA | 本批用途 |
|---|---|---|
| PLAN.md | V3.61 / `76db1c129b31cbc690ee4f0303327d9e22ce43d0` | 唯一任务范围、准入及权限依据 |
| AGENTS.md | `21a1ca1e09068e783ad797e98729c8d2aabfbc8c` | 权威与执行边界 |
| AUTHORITY_INDEX.md | `8b5248df6435508c05345ca8e885eb283ba6ba7a` | 当前任务输入导航 |
| TASK_EXECUTION_PROTOCOL.md | V0.3 / `10f5f437b7852855e6b3f03b5e08ec10c8ace419` | 分批读取、单main写入、回读规则 |
| CURRENT.md | `2f91cea2d9b3f227ee8ae2c6d428311975e59f04` | 当前状态及未解除限制 |
| 分类与能力完成标准 | V0.5 / `8cb0ed9b512bc5b9537044d0294be5f1f87da0e2` | 分类、条件性授权及完成边界 |
| 步骤1.3复核报告 | V0.1 / `190440fa469f6a9dedc4bbe4c522f54621afb8a7` | 继承308项最终分类与ADM调整 |
| B3施工图册 | V1.42 / `7a82f6410396a44193484311eafc095c3b4c95ee` | 当前设计依据 |
| 产品体验合同 | ACTIVE / `0db641a25048096aa31cf8e557489b5d3d06a536` | 全局壳、导航及响应式体验约束 |
| H1/H2/H3合同 | `2f92da3bbdce5ae98fdd53980eb719e1bca25afb` | 确认其历史叙事/导演/创作验证职责不构成本批导航能力Gate |
| 起始main HEAD | `cdbd0a5c9183f005f951f2a268eb281c74035484` | 本批起始基线 |

策略总表及前序承接矩阵按本批ID定向读取；B3仅读取对应稳定条款、G-01/G-03/G-04/G-05、响应式及Mapping责任段；代码仅读取本批关联实体。

## 3. 逐项准入结论

### GL-001｜全局品牌与产品入口

**核验结果：`INHERIT_NO_NEW_TASK`｜不新增施工任务，不释放新的工程动作。**

- **设计依据：** 产品体验合同§1.1—§1.2明确唯一共享全局壳及导航/身份入口责任；B3 V1.42 §3.1 G-01/G-03及§2.2共享视觉/导航规则覆盖本项。步骤1.3分类为第1类，设计依据完整。
- **当前main路径：** `apps/web/app/layout.tsx`（Blob `0461e4d696323d2177c0bdd64f49b6aba4672880`）已装配唯一GlobalNav、Footer、MobilePrimaryNav及MohenHost；`apps/web/app/components/GlobalNav.tsx`（Blob `445599b78908d0cf774965cbf38b7e2e8548e3f5`）包含品牌入口和产品标识。源码存在不代表跨路由部署端体验通过。
- **依赖：** B3 G-01/G-03的共享壳依赖已由当前根布局实现；前序矩阵中的E00关系仍为“待核实”，不推定无依赖。由于本项无新增任务，不以此虚构施工依赖或解除状态。
- **限制：** E2E仍无法验证；第三步G229仍为G_HOLD_RETAINED；不得标记CAPABILITY_COMPLETE或生产PASS。
- **权限/专业复核：** 不涉及新增API、数据、权限或运行操作；未发现本项单独触发G0—G5专业Gate的依据。既有G-HOLD原样保留。
- **准入处置：** 继承现有设计和实现，不重复补图、不派发新增设计/工程任务。只有新证据、合同变更或范围变化时才定点重开。

### GL-003｜当前工作面识别

**核验结果：`PARTIAL_ADMIT_FE_ROUTE_STATE_ONLY`；`HOLD_CONTEXT_ADAPTER_AND_BE_RUNTIME_SCOPE`。**

- **设计依据：** B3 V1.42 §3.1 G-03定义导航当前状态；G-04定义唯一Host；G-05定义ContextEnvelope/Receipt/Checkpoint；§2.2、§3.7 C-06、§5.2及§6.1分别约束Host、跨面情境和Mapping责任。产品体验合同§1.1—§1.2、§2.3要求唯一共享壳、最小情境和目标端重新鉴权。步骤1.3第5类分类继承，不改判为设计缺项。
- **当前main路径：**
  - `GlobalNav.tsx`（Blob `445599b78908d0cf774965cbf38b7e2e8548e3f5`）按pathname标记当前桌面导航；
  - `MobilePrimaryNav.tsx`（Blob `b7676b78c5a982f0e42375d233cf0c9e49f343d1`）按pathname标记移动导航；
  - `host-context.tsx`（Blob `725a7b80f755af1176f96c0351d80ec5cf2ccbeb`）由pathname派生activeSurface，并通过activeAdapter.getContext()读取情境；
  - `adapter-contract.ts`（Blob `2c41a65cfed4944e86263bf01a69844c62cf670a`）定义getContext、getAllowedActions、getReturnAnchor和任务状态订阅契约；
  - `MohenHost.tsx`（Blob `dc02569d74e38bcf29cd48ebc1ba82385cd8d872`）为根级Host呈现入口。
- **差异与边界：** 路由级当前工作面识别有直接路径证据；Host情境读取依赖具体工作面Adapter。策略总表记录BE“部分实现”，但B3 G-03本身是UI_ONLY，明确无业务Schema；G-05的Live Runtime/Receipt/Checkpoint是独立受限能力，不能把其缺口未经证明地转成GL-003必须新增后端服务的要求。因此本批只准入路由状态/前端适配范围；不准入新增后端CurrentWorkface服务、ContextEnvelope传输、任务事件、Receipt/Checkpoint或Runtime接线。具体工作面Adapter的逐项实现仍须在后续施工任务中定点核验。
- **依赖：** G-03明示依赖G-01/G-06/AUTH-01；仅可复用现有共享壳、Token和身份展示，不修改身份/Grant。G-05/H-07/H-11仍为HOLD；不得以本项准入解除。
- **限制：** 前序E00关系待核实；G229 G_HOLD_RETAINED；E2E/部署端情境一致性未验证。
- **权限/专业复核：** 本次仅前端路由/状态投影；不得修改API、Schema、DB、RLS/GRANT、Session/Principal授权或Runtime。未发现本项前端范围单独触发G0—G5专业Gate；若后续涉及G-05或权限/持久化，必须另行满足对应专业合同与专项授权。
- **准入处置：** 允许进入第二阶段的前端路由状态/适配器定点核验与修复；BE/Runtime/跨面任务连续性保持HOLD，不得打包放行。

### GL-004｜响应式导航

**核验结果：`ADMIT_B_FE_ONLY`｜仅准入前端响应式导航定点整改与验证。**

- **设计依据：** B3 V1.42 §3.1 G-03、§2.2、§2.3及§6.1 G-03；产品体验合同§1.2、§11明确桌面/平板/移动边界及1440、1280、1024、768、390、320视口验收。步骤1.3第5类分类为设计依据完整。
- **当前main路径：** `five-ui.css`（Blob `6244a8040705c255def9d97605e9a4a21b6ec8ae`）在max-width:900px仅调整Header高度/间距，在max-width:767px切换移动Header并显示五项底栏；`MobilePrimaryNav.tsx`（Blob `b7676b78c5a982f0e42375d233cf0c9e49f343d1`）实现五项固定入口。768—900px仍沿用桌面导航组织，当前未取得对应真实浏览器验证证据。
- **依赖：** B3 G-03依赖G-01/G-06/AUTH-01；本项只涉及CSS/导航呈现，不新增身份、权限或业务数据依赖。前序E00关系与G229限制继续保留，不推定关系已解除。
- **准入范围：** 只允许前端CSS/导航布局的定点整改及真实浏览器多视口、键盘焦点、触控和辅助技术验证；优先核实768—900px平板体验，不预先指定必须采用某种布局方案。不得改变Owner已批准的移动端五项顺序、Admin入口边界或Footer规则。
- **验收证据：** 1440/1280/1024/768/390/320视口真实浏览器结果；五项移动导航顺序和aria-current；安全区与内容遮挡；键盘可达/焦点顺序/可访问名称；reduced-motion及适用辅助技术结果。未运行项目保持NOT_RUN/NOT_VERIFIED。
- **限制：** H-16辅助技术/真实浏览器相关证据仍NOT_RUN；G229 G_HOLD_RETAINED；本次未做浏览器运行，不得标记视觉或生产PASS。
- **权限/专业复核：** 只限FE/CSS；不涉及API、Schema、DB、RLS/GRANT、Session/Principal、Runtime或部署。H1/H2/H3历史叙事/导演/创作验证合同不构成本项独立Gate；未发现G0—G5专业Gate触发条件。
- **准入处置：** 可进入第二阶段B线的前端响应式导航定点整改；真实浏览器/辅助技术验收仍须实际执行，不能以本次准入报告替代。

## 4. 本批汇总结论

| 能力ID | 准入结论 | 可释放范围 | 保留限制 |
|---|---|---|---|
| GL-001 | INHERIT_NO_NEW_TASK | 不新增施工 | G229、E2E及依赖待核实状态继承 |
| GL-003 | PARTIAL_ADMIT_FE_ROUTE_STATE_ONLY | 前端路由状态/适配器定点范围 | Context/BE/Runtime范围HOLD；G229、E00、E2E限制继承 |
| GL-004 | ADMIT_B_FE_ONLY | 前端响应式导航定点整改与验证 | H-16 NOT_RUN；G229、E00、浏览器证据未验证 |

本批完成核验 **3/308**。其中2项释放有限前端范围，1项继承不新增任务；任何一项均未被标记为CAPABILITY_COMPLETE或生产PASS。步骤1.4整体尚未完成，Owner尚未确认第一阶段整体收口。

## 5. 后续批次控制

下一批按策略总表原行序从GL-006开始，建议小批核验GL-006、GL-007、GL-008；其中GL-007涉及通知API/身份隔离/持久化合同，须先定向读取对应API、SECURITY、PERSISTENCE专业合同和H1/H2证据，再作准入判断。每批仍须独立核验、独立写入、独立回读。

本报告不修改B3正文、应用代码、数据库、权限、生产数据、Runtime或部署，不解除任何HOLD/NOT_VERIFIED/G-HOLD，不扩大任何专项权限。
