# 墨痕 MoHen 2.0｜MAB第五步第一阶段步骤1.4｜第二百一十三批 XWK-001 HOME→EXP交接准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 执行依据：PLAN V5.84 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 起始main HEAD：`5c27a73b4c9cc86f7ad8bd8344e49995e29da66d`
- 策略总表原始行：290；单项独立核验。
- 分类：第5类“工程实现缺陷，但设计依据完整”。
- 本批结论：**准入B线C-01交接适配整改要求；H-11/H-12/G-02未闭合前不实施代码。**

## 一、原始顺序与设计依据

1. 第212批AST-014为原始行289；本批按策略总表原始行290执行XWK-001 HOME→EXP。下一项XWK-002（原始行291）。
2. 第四步I-3能力级审查矩阵原始行13将XWK-001判定为第5类，设计依据完整，FE/BE/DATA存在工程差异。矩阵Blob SHA `b4d6bc5a50e94f3507e6c9508e3e4650b196be44`；步骤1.2第十二批路径报告Blob SHA `5ba578dae3ec5eb1fdf82d71329084343f8304ca`。
3. B3 V1.42 Blob SHA `7a82f6410396a44193484311eafc095c3b4c95ee`：
   - §3.7 C-01：NEW_ENGINEERING + ADD；复用G-05唯一Envelope和现有HOME/EXP入口，只增加交接适配；依赖G-02/G-05/X-01/X-02；H-11/H-12及G-02映射未证；不新增API/事件/Schema/Runtime，需专业授权。
   - §11.4.10：进入EXP须传递perspectiveKey、cardId、typed objectRef@revision、sourceRefs、evidenceRefs、主题/问题/用户明确方向和ReturnAnchor；目标端重新核验对象/Revision/来源资格/权限。
   - §11.4.12 C-01、§11.9：失效对象明确HOLD/重新选择；ReturnAnchor精确恢复；ContextEnvelopeV1/TypedRef必须用于跨面交接；路由跳转不等于业务交接成功，须有接收确认或明确HOLD/拒绝。
4. EXPERIENCE_CONTRACT Blob `9d001366ffaf8a262abc7883cc5885e0e15bc495` §9.3区分ContextEnvelope、TaskReceipt、Agent Context Projection和执行Receipt；API_TOOL_CONTRACT Blob `f21fdd2c134726bda7adfae4b25fd6a183438942` §10.4定义封套schema/传输/幂等；AGENT_CONTRACT Blob `55acae846b894bedd1337c51e7bf698f04bb3610` §7—§8定义唯一Agent与最小上下文投影。ContextEnvelope不是权限凭证；目标端必须重新鉴权。

## 二、当前main代码核验

### FE：部分实现

- `apps/web/app/page.tsx` Blob SHA `1b561bc6159cfb93dd0c90d52fb0082cd4cca51d`挂载HomeDiscoveryStage并接收return/focus/card/phase恢复参数。
- `apps/web/app/components/HomeDiscoveryStage.tsx` Blob SHA `76833f4e1f0047ea182af0cc3b24fb3372cfef12`：
  - L168—191：Live模式调用readHomeDiscoveryFeedAction；当前G5无合格逐卡TypedRef时setLiveCards([])，明确呈现空态。
  - L85—100：exploreHref可传topic/card/object/objectType/revision/evidence/source/question/phase。
  - L207—270：C-06 adapter在当前实现中仍从demoCards生成DEMO typed refs/source/evidence，未形成Live HOME ContextEnvelope。
- 结论：URL字段与Demo返回锚点存在；Live HOME尚无可交接逐卡对象，不能把Demo URL交接判为Live C-01。

### BE：部分实现

- `apps/web/app/explore/page.tsx` Blob SHA `72d3d87e035b855e830bf8d76d62bc1eb4611af4` L63—83把HOME传入objectRef的dataMode固定为DEMO。
- `apps/web/app/explore/ExploreWorkbench.tsx` Blob SHA `d03155de1620c57046b149f6f838a516daabc015`：
  - L134—147明确Demo/Live分流；Live只调用既有只读接口，不接推理写入或会话持久化。
  - L149—150只读GET /api/explore/search和/api/explore/spatial。
  - L601—639明确Live会话与路径持久化未接线，结果不写入会话/路径/焦点；对象详情接口未就绪时失败关闭。
- 现有基础Session API并非不存在：
  - `POST /api/explore/sessions` Blob `ab46bbd67dcfcf750a37abbbdba7eb7e8b89e89a`只写intent与原始origin_snapshot并返回session_id。
  - `GET/PATCH /api/explore/sessions/:id` Blob `fbf79069fea09b8675d87985e451256dc0238b4c`提供Owner读取及标题/归档管理。
  - `POST /api/explore/sessions/:id/query` Blob `37b88bfd99fb4034b1d21d6234920f1adc7081e6`只接收question并调用runResearch(question)，未向研究服务传递session_id或ContextEnvelope。
- 因此基础Session CRUD/Query存在，但未形成C-01的Live handoff envelope、目标端重新鉴权、接收确认/明确HOLD回执和连续上下文闭环。不能把Session API存在等同HOME→EXP已贯通。

### DATA：部分实现

- `supabase/migrations/202610281000_explore_sessions.sql` Blob SHA `b7bfe557f9a9fb7b8e62d8cf9d85bd1adc1bad7a`定义session_id、intent、origin_snapshot、created_at并开启RLS；`202610291500_explore_session_manage.sql` Blob SHA `e0c1ef5c658f9a8f40c82b7e872c004edbb3a98f`增加title/archived。
- POST Session Route写入owner_user_id；GET/PATCH通过isOwnedBy检查Owner。但本次读取的两份Explore Session专属Migration未显示owner_user_id字段增量，物理Schema/生产映射未核实，不据源码推断真实库可运行。
- origin_snapshot为通用JSON，不是完整ContextEnvelopeV1；Live HOME→EXP未调用Session API，没有可回读的最小对象/来源/证据/ReturnAnchor快照和交接事件。

## 三、明确依赖与阻断条件

- B3 §3.7 C-01明确设计依赖：G-02、G-05、X-01、X-02；责任为HOME/EXP/Global Experience Owner。该依赖不是“未建立关系”，而是设计已明确、工程闭合未证。
- H-11/H-12及G-02映射未证，B3要求专业授权；本批仅准入交接适配要求，不授权代码实施。
- C-01必须复用G-05唯一ContextEnvelope和现有HOME/EXP入口；不得新建同义API、事件、Schema或Runtime。只有当HOME Live存在合法逐卡TypedRef@Revision时，才开放真实交接。
- 目标EXP必须重新验证Session、Owner、对象/Revision、来源资格、purpose/scope、rights及有效期；URL、Envelope、ReturnAnchor均不构成授权凭证。
- 返回必须恢复原HOME视角、卡片和轨道位置；对象/Revision失效时清除焦点并回到安全入口，不能复活旧权限。

## 四、B线定点整改要求（仅准入要求）

1. **FE：** Live HOME只展示G5合法逐卡TypedRef；用户显式发起交接；传递perspectiveKey/cardId/typed objectRef@revision/sourceRefs/evidenceRefs/question/intent/focus/ReturnAnchor。Live不得使用demoCards/DEMO refs。
2. **BE：** 复用G-05 ContextEnvelopeV1与既有HOME/EXP/ExploreSession入口；校验schema_version、actor/session、source_surface/target_surface、typed refs、intent、purpose/scope、rights/qualification refs、return_anchor、issued_at/expires_at/invalidity marker；目标端重验；返回接收确认或明确HOLD/拒绝。现有POST Session和Query Route须按其真实语义复用，不得把raw origin_snapshot当完整封套。
3. **DATA：** 复用explore_sessions.origin_snapshot和现有Owner隔离；核实owner_user_id物理字段/迁移绑定；只保存最小交接上下文和恢复所需状态，不存完整聊天记录或全部浏览轨迹；不新建Session/Context平行表。
4. **验收：** HOME Live合法对象→EXP精确对象/Revision/来源/证据连续；缺来源/失效Revision/权限撤销返回HOLD；跨Owner拒绝；刷新/返回恢复原卡片/视角/phase；接收确认/拒绝可追溯；Live网络不得混入Demo引用。

## 五、证据限制与执行边界

- E2E：现有`tests/e2e/stc02-c01-home-exp-journey.spec.ts`仅Demo模式，不访问Live API/DB/Provider；本批未运行E2E，Live NOT_VERIFIED。
- 85项历史触发：NOT_VERIFIED；G229：G_HOLD_RETAINED；A_G=G。未找到证据不等于事件未发生。
- 未运行测试/CI/构建；未连接生产数据库；未执行Migration/RLS/GRANT/Storage/Runtime/Provider/费用/部署。
- 不修改B3、EXPERIENCE、API_TOOL、AGENT、MHKA或已签收PDW成果；不解除H-11/H-12/G-02及G229/HOLD。

## 六、准入与下一项

- 准入状态：`BLINE_ADMIT_C01_HANDOFF_ADAPTER_REQUIREMENTS_ONLY_HOLD_H11_H12_G02`。
- 准入范围：C-01 B线交接适配整改要求；H-11/H-12/G-02未闭合前不实施代码。
- 本批后步骤1.4累计289/308；策略总表19项四字段全空。
- 下一项：XWK-002（策略总表原始行291）。
- 本报告与策略表、PLAN、CURRENT、AUTHORITY_INDEX、progress采用单一原子Git提交并逐文件回读。
