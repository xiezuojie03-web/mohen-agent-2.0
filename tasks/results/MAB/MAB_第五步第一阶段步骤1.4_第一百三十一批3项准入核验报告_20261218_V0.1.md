# MAB第五步第一阶段步骤1.4｜第一百三十一批 STD-B01/B02/B03 三项准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`d74935c7ddf68dffe4aced65267d81cc1dc5855f`
- 执行依据：PLAN V4.96 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 本批：STD-B01｜结构化委托；STD-B02｜委托澄清；STD-B03｜来源与材料指定
- 步骤1.4计数：146/308 → 149/308
- 策略总表原始行序下一项：STD-B04｜研究与证据形成

## 1. 本批总览

| 能力 | 准入结论 | 本批处置 |
|---|---|---|
| STD-B01 结构化委托 | `ADMIT_B_LINE_STRUCTURED_BRIEF_FE_BE_DATA_ADAPTATION` | 有明确FE/BE/DATA缺口；准入限定为既有Brief资产与ResearchTask链上的结构化字段，不新增表/任务引擎，不自动启动D00—D05。 |
| STD-B02 委托澄清 | `HOLD_P1_02_E04_LIVE_HOST_RUNTIME_AUTHORIZATION` | 追问API存在，但Live Host未接通；P1-02/E-04专业Runtime授权未取得，不准入Host Live接线。 |
| STD-B03 来源与材料指定 | `KEEP_EXISTING_SOURCE_SELECTION_AND_ACQUISITION` | 当前main已有候选选择UI、API、Commons/SHL获取适配器和私有原件流程；不重复施工，生产Migration/激活证据保持HOLD。 |

三项虽共享Studio委托/研究上下文，但分别核验、分别处置，不把B01准入扩展到B02/B03。

## 2. 共同设计依据

- B3 V1.42 Blob `7a82f6410396a44193484311eafc095c3b4c95ee`，稳定条款`B3-CL-STUDIO-001`、`B3-CL-ACC-001`，定位第3.3节、第5.2节、附录C.2及第5.1节。
- Studio研究创作与作品交付技术规范V1.1 Blob `41784ec473d35c2e3ada2b451c1a37562a17993c` §9.1—§9.6：U0委托确认、研究问题/范围/成果/验收预期、来源材料边界、用户控制与Agent边界；U0须有真实Project/ResearchTask/Brief持久化回执。
- API/安全/持久化合同沿用现有Owner、Project、Session、幂等、Receipt和资产Revision语义；本批不新增DB表、第二研究任务引擎、第二Brief真源或局部Studio Agent。

## 3. STD-B01｜结构化委托

**准入：** `ADMIT_B_LINE_STRUCTURED_BRIEF_FE_BE_DATA_ADAPTATION`。

### 当前实现证据

- `apps/web/app/api/studio/research-tasks/route.ts` Blob `3f525a7497bc1ac3ff3adea8deac8a291ae24311`：POST当前接收freeform `prompt/topic/work_id/project_id/idempotency_key`；服务端派生Session/Owner，使用idempotency UUID创建/复用ResearchTask及Brief，显式声明正式D00—D05 production为单独Creator决策，不自动派发。
- `apps/web/lib/studio-research.ts` Blob `f0cdf9f3537be2b035af1b469ffbae58a1333a29`：现有不可变`research_brief` payload包含question/topic/purpose/audience/project_scope/work_id；缺少B3要求的完整结构化委托信息。
- `StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`：已有五阶段工作台和研究委托回执，但当前委托入口仍以单一问题/自由文本为主，未覆盖完整结构化Brief字段。

### 准入任务范围

1. FE：在U0委托阶段提供结构化Brief编辑卡，至少覆盖研究问题/主题/对象、时空范围、比较维度、成果形式/受众、验收预期；不包含来源选择/获取与权利执行（STD-B03）、成本/时间/研究范围约束（STD-B04）、委托修订生命周期（STD-B05）及U0确认/启动门（STD-B06）；未指定项显式呈现“未指定”，不伪造默认值。
2. BE：扩展现有POST请求的结构化Brief解析与字段校验；服务端仍派生Owner/Project/Session，不能接受客户端Owner覆盖。
3. DATA：将结构化字段写入现有不可变`research_brief`资产payload及ResearchTask checkpoint；将所有结构化字段纳入request_hash/idempotency冲突检测；不新增表/列/第二Brief真源。
4. U0：只有Project/ResearchTask/Brief真实持久化成功并返回对应服务端引用后才显示确认；保存失败、重复提交、超时/未知提交结果均保留草稿并明确状态。
5. 边界：不自动触发正式D00—D05，不调用新Provider，不改生产Schema/Migration/RLS/GRANT，不做生产测试或部署。先完成代码/隔离测试和回读证据，再按原计划进入后续验收。

## 4. STD-B02｜委托澄清

**准入结论：** `HOLD_P1_02_E04_LIVE_HOST_RUNTIME_AUTHORIZATION`。

- `apps/web/app/api/studio/research-tasks/[id]/messages/route.ts` Blob `f819957deaecf0d95a1d51b65f948a7c112631d1`：已有追加研究追问API，校验任务访问权限并调用`appendResearchMessage`。
- 全局Host Live当前仍NOT_CONNECTED；`host-context.tsx`的`submitUserInput`仅在DEMO模式调用Demo Adapter。当前Host不发送Live请求、不产生任务/事件/Receipt。
- 把全局Host澄清接到真实任务/消息/Agent事件会跨入P1-02/E-04 Runtime专业授权门；该授权尚未取得。
- 保留既有追问API，不建立第二聊天入口/历史/Agent，不连接Host Live，不生成真实事件/回执；待专业授权后再单独准入。

## 5. STD-B03｜来源与材料指定

**准入结论：** `KEEP_EXISTING_SOURCE_SELECTION_AND_ACQUISITION`；生产Migration/激活状态保持HOLD。

- `StudioWorkbench.tsx`当前已有source-selection读取、候选选择、获取按钮及结果反馈；不应再重复建设选择UI。
- `apps/web/app/api/studio/research-tasks/[id]/source-selection/route.ts` Blob `5492cf19038b3b5a618d5d7365c1377749fa3685`：已有Owner校验、候选选择与读取接口。
- `apps/web/app/api/studio/research-tasks/[id]/source-acquisition/route.ts` Blob `90e94d2fd76f710405320df3777cde20e2d91e6c`：已有私有原件获取Route，按已选Provider分派。
- `apps/web/lib/studio-commons-acquisition.ts` Blob `755b7a2df885d80b387729ebef80d25ed15d1105`：Commons原件校验、字节hash/许可/大小验证；权限范围限于已验证CC BY-SA 3.0。
- `apps/web/lib/studio-shl-acquisition.ts` Blob `732acbc38599a82a6f5c72973cf1888d55d15863`：上海图书馆开放数据内部研究授权；display/download/adapt/redistribute/external_processing保持HOLD。
- 当前主要未决是生产Migration是否应用、私有原件存储与Source登记是否在目标环境完成激活及真实回读；本批未进行生产DB/Storage读取或获取测试。
- 不新增Provider、不扩大权利范围、不重复建选择/获取API；生产Schema/RLS/GRANT/Storage与部署继续HOLD。

## 6. 共同未决与下一项

- 85项历史触发状态保持NOT_VERIFIED；G229继续G_HOLD_RETAINED。
- B01本批准入仅限结构化Brief FE/BE/DATA适配；B02 Runtime授权HOLD；B03保留既有实现、生产激活证据HOLD。
- 步骤1.4累计149/308。按唯一策略总表原始行序，下一项为**STD-B04｜研究与证据形成**。


### B01准入边界修订（2026-12-18，随第一百三十二批核验）

为避免与相邻能力在同一代码文件上重复施工，B01仅负责研究Brief语义字段：问题/主题/对象、时空范围、比较维度、成果形式/受众、验收预期。来源选择与权利执行归STD-B03；成本/时间/研究范围约束归STD-B04；委托修订生命周期归STD-B05；U0确认与研究启动门归STD-B06。四项共享同一Studio U0 Brief Pipeline实施包，按B01→B04→B05→B06顺序串行改动共享文件，不并行开多个代码修改窗口。B01不独立实现U0确认门，不自动启动正式D00—D05。
