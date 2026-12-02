# 墨痕 2.0｜MAB-B3 全平台工程施工图册

- 文档ID：`MAB-B3-BLUEPRINT-01`
- 版本：V1.0
- 状态：`ISSUED_PENDING_REVIEW / INITIAL_BLUEPRINT / HISTORICAL_SELF_CHECK_PASS_WITH_LIMITATIONS / NON_FINAL / NON_AUTHORIZING`
- 对应唯一施工计划：`tasks/implementation/MAB/PLAN.md` V1.43 §0、§6、§7.1 B3、§7.1.1
- 对应唯一成果总报告：`tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md`
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 编制基线HEAD：`b8a6d2a290601ac9085bfb07afd7d0cbb0d7230f`
- 设计基线：PDW-06 R4整合HTML，Blob SHA `aa2a31a6238d42d793a75d6bb1fdffce8104e00a`
- 编制日期：2026-12-01

> **权威与授权声明：** 本册是PLAN §7.1.1.3登记的B3附属技术文档，只展开已批准的工程边界、工程对象、数据流、依赖、异常与验收。PLAN仍是唯一施工权威；V1.1仍是阶段B唯一成果权威总报告。本册不是第二施工计划、第二Mapping、API/Schema专业合同或施工授权。**施工图列入 ≠ 已取得施工授权。** 本册任何目标结构均不得覆盖M5、身份权限、D/L/G、Gate、Registry、Runner、Provider、CI/部署及数据专业合同。

---

## 0. 阅读与执行规则

> **当前身份补充（PLAN V1.43）：** 本册V1.0是原B3初版施工图成果，原始38项Mapping与历史自检记录继续保留，不直接作废；本轮统一状态为ISSUED_PENDING_REVIEW。原B3-R独立阶段已取消：设计权威审查和B0/B1/B2继承复核分别在B0、B1、B2完成；本册由本轮B3在B0—B2准出后继承复核，实际修订受影响的Mapping/施工内容并形成最终施工图版本。本册当前不是最终施工基线，不得据此启动B4或阶段C。MAB-ENG-01资料库任务书不构成当前施工输入或独立权威。

### 0.1 继承关系

- B0锁定的基线与V1.0证据继承规则不重做。
- B1.3的38项Mapping ID是本册唯一索引；B1.4跨工作面旅程、B1.5风险及HOLD/DEFER、B1.9逐项证据字段补强全部继承。
- B2.1—B2.6的实施性质/工程处理动作双轴分类、KEEP/ADAPT/REPLACE/ADD/DEFER、复用边界、责任与授权门全部继承。本册不得扩大REPLACE范围。
- PDW-06 R4是唯一全平台整合基线；PDW-00—PDW-06各自专项责任成果仅补充其独有规则，不构成并列产品基线。
- PDW-06是在PDW-05推进过程中后续增补并正式纳入的WATCH工作包；PDW-00—PDW-06的HTML原型属于递进式继承、叠加和校准成果链，PDW-00—PDW-05前序原型仅供阶段参考与溯源，PDW-06 R4是唯一当前全平台整合HTML原型。
- M5及相关专业合同是工程语义约束。静态代码路径存在不等于服务已在当前环境运行；迁移文件存在不等于迁移已应用；设计目标文件存在不等于合同已激活。

### 0.2 分类与施工状态

| 标记 | 本册含义 |
|---|---|
| KEEP | 保留当前有效实现/专业合同，不复制真源 |
| ADAPT | 在B2明确范围内调整现有对象或接线 |
| REPLACE | 仅局部替换B2明确列出的呈现对象 |
| ADD | 新增B2已裁决的缺失能力；是否实施仍受专业授权 |
| DEFER | 不进入当前可实施范围 |
| HOLD | 受影响动作停止；只有对应解除条件和独立授权均满足后才可重启 |
| NOT_RUN | 本轮未执行相应运行测试 |
| NOT_VERIFIED | 当前证据不足，不得推定通过 |

所有Mapping均保持单一主ID，不新增子实施ID。经B2裁决，每项是一个逻辑责任单元；其中多个组件/API是同一责任单元内的实现触点，并无独立授权/验收边界，故本轮不拆分子ID。若后续实施发现确需独立部署、独立权限或独立验收的对象，必须先在V1.1登记子ID及父子双向追溯，不得私自拆号。

### 0.3 开发平台接手纪律

1. 开始任何实际施工前，先由Owner按阶段C独立授权明确批次、代码/API/Schema/RLS/Runtime/CI/部署范围；B3本身不授权写入。
2. 施工前读取本册对应Mapping、V1.1对应B2裁决、当前main精确文件SHA及专业合同。若Blob SHA变化，先做差异影响核验，不得照搬旧图。
3. 对本册没有证据的字段、表、接口、事件、状态值，不自行补造；提出最小合同差异，受影响单元HOLD。
4. 每个受授权批次记录精确输入对象、输出对象、请求主体、Owner/Project作用域、状态变化、幂等键/版本条件（仅按现有合同）、失败回执、测试原始证据及回滚点。
5. 任何目标端均重新鉴权。URL、query、客户端状态、ContextEnvelope、Receipt、Checkpoint、历史浏览记录或返回锚点都不是权限票据。
6. 不允许以静态组件存在、模拟回执、UI按钮、测试夹具、不同作品拼接、CI绿灯或Owner原型签收冒充真实端到端PASS。

---

## 1. 工程基线证据与当前main核验

### 1.1 本轮定点回读结论

当前main HEAD：`b8a6d2a290601ac9085bfb07afd7d0cbb0d7230f`。以下文件均从main重新读取，Blob SHA与B1既有证据一致；未发现B0/B1/B2之后生产源码、迁移或专业合同变化。SHA一致只证明源码版本继承，不证明运行环境、数据库或部署状态。

| 证据ID | 当前main路径 | Blob SHA | 本册用途/当前事实 |
|---|---|---|---|
| E-01 | `apps/web/app/layout.tsx` | `837c8451e905cdc110343a2fdfe2902e0dec3d5d` | 根布局仅导入样式并挂GlobalNav与children；没有全局Footer/MobileNav/MohenHost装配 |
| E-02 | `apps/web/app/components/GlobalNav.tsx` | `758c0fb9f25c8f2807a1ff26290095f2aa64d6a5` | 导航/Session展示、登录退出及角色摘要；不承担服务端授权 |
| E-03 | `apps/web/app/studio/page.tsx` | `4cb36fc1f8cfa9b3e30ef12ae37b3ebb1fbb5530` | Studio入口与Session前置 |
| E-04 | `apps/web/app/studio/StudioWorkbench.tsx` | `9150a48d4988681172c45d3452444659ef061cb4` | Studio当前四阶段工作台及既有任务/研究/生产/恢复/作品调用入口 |
| E-05 | `apps/web/app/api/studio/projects/route.ts` | `fce4a26173e52de66e541057a7b6666435311e27` | 从服务端Session取身份并经签名数据库会话访问Project |
| E-06 | `apps/web/app/explore/page.tsx` | `d83802ee3579acd986857bbf78b4fd5822614aab` | EXP读取生产关系摘要 |
| E-07 | `apps/web/app/explore/ExploreWorkbench.tsx` | `eb903e1d504b58fc5b515176457a23855a5a8cec` | EXP局部工作台/关系展示与会话交互 |
| E-08 | `apps/web/app/api/explore/sessions/[id]/route.ts` | `93aeb110d34dd9fa3ae2ef5be609b86ab1290b1f` | EXP Session GET/PATCH；调用ownership helper |
| E-09 | `apps/web/lib/ownership.ts` | `0c6645b473ff2281bd07820ea1c0450dd9c8dffb` | 当前canAccess允许Owner或Operator；跨Owner私有访问HOLD |
| E-10 | `apps/web/app/admin/page.tsx` | `b182ab4bc141d9d40acfdd10af54fcd32888fd88` | Admin页面入口 |
| E-11 | `apps/web/app/admin/AdminWorkbench.tsx` | `9acf3f1728efce66210de17252c4389651cf2f29` | 当前九入口旧导航与既有工作台 |
| E-12 | `apps/web/app/api/admin/publications/route.ts` | `4704373c011f4c4ab3f5c9a302b7262bdc260c84` | Operator服务端校验及出版处理入口 |
| E-13 | `apps/web/app/watch/WatchGallery.tsx` | `a5853538b903944f3eb6a584936cf5b08b857c60` | WATCH Gallery/作品消费前端 |
| E-14 | `apps/web/app/api/works/published/route.ts` | `4c5414668941eb72b46f055442211ff4c46e1908` | 作品列表使用listWatchEligible |
| E-15 | `apps/web/app/api/watch/sessions/route.ts` | `bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7` | API-081进度GET/POST当前调用listPublished，H-03/H-05 HOLD |
| E-16 | `apps/web/app/api/works/media/[assetId]/route.ts` | `1f54c0611d0b27839d4a1dd4719919f112bcf53f` | 私有媒资逐请求资格/资产/权利/原件/hash守卫 |
| E-17 | `apps/web/lib/publication.ts` | `08e0085fdc72b1ba24cef38426ccf9e6e5210666` | 作品/发布数据访问；区分listPublished与listWatchEligible |
| E-18 | `apps/web/lib/publication-watch-sql.mjs` | `3188dc18488b0b15968f32c23e36f9e1ffd63d24` | WATCH发布指针读路径共享SQL；不写入/签发资格 |
| E-19 | `apps/web/lib/formal-publication-chain.ts` | `4962b42216ca79705d8a575953745875937ab527` | Studio/Admin正式出版链适配；隔离DB验证边界不可扩大 |
| E-20 | `apps/web/lib/work-publish-qualification.ts` | `144fd429667c0b5a119623386b531054d8ba5ea8` | 独立G5消费资格检查；不由Admin UI替代 |
| E-21 | `apps/web/app/api/studio/works/[id]/revisions/route.ts` | `2d52f4f321306aba0dc551bb84f5ecc8c5f84a31` | WorkRevision提交入口，现有guard/Session/commit服务 |
| E-22 | `supabase/migrations/202611020900_kad1_watch_revision_isolation.sql` | `0ad5228266f5226aa89341801e0cce014c15b945` | 文件头明确DESIGN TARGET / NOT APPLIED；不得推定迁移已应用 |
| E-23 | `specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md` | `c61c080fd6b8a0671c457869041afd3645ac94c0` | 13类资产、唯一正文/不可变Revision/CAS/幂等/来源权利使用史目标合同；需Owner授权后才可激活 |
| E-24 | `specs/AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT.md` | `5fea854f0a1f99d69274ce2a0be652ae7d8911aa` | 19 Skill/63方法与工具路由目标合同；非当前Runtime激活证明 |
| E-25 | `specs/experience-ui/H1_H2_H3_AND_COMPONENTS_CONTRACT.md` | `fe8cfd73f65fe79fd77c689aa0743db4b3a0186a` | H1/H2/H3及19组件方法/职责合同；不改变D/L/G资格 |
| E-26 | `specs/data-production/contracts/ENGINEERING_HANDOFF_CONTRACT.md` | `cecfbfd8ee08a4513ff45342c9d9ff3514f909d7` | 六阶段工程衔接目标合同，明确DESIGN_TARGET_NOT_APPLIED |
| E-27 | `apps/web/app/page.tsx` | `4dfb221898b49e5b48eb54948c0344a6150995d1` | 当前首页为门户Hero/模式入口卡/占位内容，不是签收HOME发现舞台 |
| E-28 | `apps/web/lib/mohen-agent/research.ts` | `a797c16c9af86324aa2e99eb1e9a6525a4b408fe` | 既有问答研究核心链路；只提供检索材料驱动回答，不是全局Agent Host |
| E-29 | `apps/web/app/api/mohen/ask/route.ts` | `0fd4c7a3a240be869c2abd3b60201d0d6f8c30fd` | 即时问答API入口；不可包装为全局Context/任务Runtime |

### 1.2 工程状态的准确解释

- `CODE_PRESENT`：路径和调用代码存在；不代表运行环境接线、权限、数据或完整用户旅程通过。
- `PARTIAL`：只实现部分目标行为；其余部分仍按Mapping标记。
- `DESIGN_ONLY / NOT_IMPLEMENTED`：有签收设计或合同，无可确认的生产实现。
- `HOLD`：具体业务动作不得继续，不能通过UI绕开。
- `NOT_RUN`：未运行，不等于失败；也不等于通过。
- `NOT_VERIFIED`：当前证据不能证明目标环境状态。

### 1.3 尚未取得的工程证据

本轮没有查询云端数据库migration ledger、RLS状态、Storage真实对象、生产部署SHA、浏览器运行、真实Provider/Agent事件、HTTP/E2E或当前CI。以上一律保持NOT_RUN/NOT_VERIFIED。不得从源码、旧CI或旧Preview推断当前运行事实。

---

## 2. 全平台统一目标结构与不变量

### 2.1 全局装配

目标装配关系（逻辑责任图，不是已批准的组件代码或Schema）：

```text
RootLayout
├── GlobalNav
├── MainRoute
│   ├── HOME
│   ├── EXP
│   ├── Studio
│   ├── Admin
│   ├── WATCH
│   └── PersonalSpace
├── GlobalFooter
├── MobilePrimaryNav
└── MohenHost (exactly one)
    ├── Mark / Presence
    ├── Hint
    └── Panel
```

RootLayout只负责一次装配和共享视觉承载，不负责业务授权、Agent调度、任务持久化或知识生产。每个工作面只提供本面最小情境输入，不另挂Host。全局导航和账户入口只表达可达性；每个页面/API仍由服务端重新鉴权。

### 2.2 唯一真源与禁止复制

| 对象 | 唯一真源/责任方 | 其他工作面允许持有 |
|---|---|---|
| Session当前用户 | 现有Session/认证合同 | 只读身份引用；不接受客户端自报身份 |
| User Level | 身份专业合同Owner | 当前用户级角色展示 |
| Project与Membership | Project/身份专业合同Owner | Project引用与最小成员状态 |
| Grant | 授权专业合同Owner | Grant引用；目标端仍重新核验有效性 |
| Root/Task/Receipt/Checkpoint | M5/Agent Runtime既有合同Owner | 精确引用与展示投影 |
| D/L/G、资产与知识Revision | MHKA/D-L-G唯一生产链 | 精确引用、来源和状态摘要 |
| Work/WorkRevision | M5作品合同；正式正文按既有出版合同 | 精确WorkRevision引用 |
| PublicationSnapshot/published pointer | M5发布真源 | 只读当前发布引用 |
| WATCH资格/媒资rights | M5资格/媒资合同 | 请求时检查结果，不保存为永久授权 |
| Watch Session/Progress | M5 API-081合同（当前HOLD） | 经授权后的个人进度投影 |
| 个人收藏/札记/兴趣/旅程 | 个人数据专业合同Owner（未实现/HOLD） | 用户主动行为及精确对象引用 |
| EXP Candidate/Trail/Branch | EXP R6对象合同（待实现/HOLD） | 经用户确认的对象引用与状态摘要 |
| ContextEnvelope | 全局Agent上下文合同（待实现/HOLD） | 最小上下文，不携带权限 |
| UI呈现状态 | 各组件本地状态 | 不作为持久业务真源 |

### 2.3 身份与授权层级

- **User**：认证主体；以服务端Session为准。
- **Owner**：具体私有对象的所有者字段/归属，不等于全局管理员。
- **Project**：业务容器；不能只凭客户端project_id建立访问权。
- **Membership**：用户在具体Project中的有效成员关系，至少须由服务端确认状态为ACTIVE；完整模型尚未证明已落地。
- **Grant**：对特定对象/范围、用途、期限的具名授权；必须可撤回、审计、过期失效。不得用全局Operator角色替代。
- **Reviewer**：独立专业审核身份/资格，不与Creator/Operator混同。
- **Operator**：平台治理操作角色；只获得既有Operator合同明确的治理能力，不自动获得任意User私有数据访问权。

任何请求必须按“当前Session→目标对象→对象Owner/Project→有效Membership/Grant/角色合同→当前状态/权利/资格”逐项判定。客户端隐藏按钮只改善体验，不构成安全控制。

### 2.4 最小交接Envelope责任

ContextEnvelope只承载可追溯情境引用，不是授权令牌。最小逻辑信息包括：来源工作面、目标工作面、对象类型/ID/精确Revision（适用时）、当前Focus、来源引用、用户显式意图、返回锚点和可恢复的Checkpoint引用（仅在合同已提供时）。字段命名、序列化、签名、存储、保留期和API形状均须服从Agent Runtime合同；本册不批准新增Schema/API。

目标端必须：
1. 校验Envelope来源和结构；
2. 重新读取当前Session；
3. 按对象/Revision查询当前真源；
4. 重新校验Owner/Project/Membership/Grant；
5. 对作品/知识/媒资重新校验当前G5、purpose、consumer、scope与rights；
6. 若对象不存在、Revision失效、权限撤回或资格变化，拒绝恢复旧对象，并给出安全降级入口；
7. 仅恢复用户可见焦点，不复活旧授权或过期任务租约。

### 2.5 状态转换原则

- 呈现状态、交互状态、任务状态是三条独立轴。收起/静音/隐藏提示不得取消任务；取消任务必须是独立、显式且有服务端回执的业务动作。
- UI可呈现Loading/Empty/Denied/Expired/Conflict/PartialFailure/Retryable等状态，但不自行创造服务端任务状态。
- Receipt代表既有任务/动作的不可变结果凭据；Checkpoint代表可恢复位置/状态引用。二者不得在浏览器LocalStorage中伪造为正式服务回执。
- UNKNOWN是合法认识状态，不得自动升级为事实；用户拒绝候选建议不能改变舞台焦点或持久状态。

---

## 3. 分工作面施工图

## 3.1 全局体验底座（G-01—G-06）

### G-01｜根级统一父壳与一次性全局装配

- **Mapping/分类：** G-01；`UI_ONLY + ADAPT`。
- **设计来源：** R4父壳；PDW-00 §10.15—§10.16。
- **目标行为：** 六工作面共享唯一根壳；导航、页尾、移动主导航只装配一次；唯一MohenHost由G-04承担。
- **当前证据：** E-01；layout只导入多组CSS、挂载GlobalNav和children。
- **施工处理：** KEEP Next根layout、GlobalNav入口；ADAPT根装配顺序与共享容器；ADD仅限G-03明确的GlobalFooter/MobilePrimaryNav挂载点。Host挂载槽由G-04定义，本图不实现Runtime。
- **输入/输出：** 输入为当前路由、Session展示投影、视口与工作面情境；输出为一次性共享壳和主内容容器。不得从路由参数推断权限。
- **数据/状态：** 无新增业务数据表；布局状态只保留呈现层信息。六路由不能各自复制GlobalNav/Footer/Host。
- **异常：** Session读取失败时保留安全匿名导航，不显示伪造角色；共享组件加载失败不得阻断主工作面内容；小屏导航不得遮挡内容或焦点。
- **责任/依赖：** 前端共享壳Owner；依赖G-02/G-03/G-04/G-06；真实Host行为依赖G-05且另行授权。
- **验收：** 六路由DOM中GlobalNav/Footer/MobileNav/MohenHost各最多一份；刷新/深链仍装配一致；无重复页尾、嵌套主壳或横向溢出；匿名/登录/多角色展示与服务端拒绝行为分离。当前均未运行，后续H-16/R-01。

### G-02｜桌面导航、账户身份与工作面入口

- **Mapping/分类：** G-02；`UI_ONLY + ADAPT`。当前证据E-02。
- **目标行为：** HOME、EXP、Studio、Admin、WATCH、个人空间入口语义一致；账户身份、工作身份和当前工作面清晰；member不得显示为“访客”。
- **施工处理：** KEEP GlobalNav现有Session查询、登录/退出、搜索/通知能力；ADAPT导航项、当前路由标记、账户菜单及个人空间入口；Admin入口显隐仅作呈现。
- **输入/输出：** 输入为Session的非敏感展示投影、路由和可用功能摘要；输出为导航链接和账户菜单。不得把roles数组作为API授权上下文。
- **授权：** 每个目标路由与API独立服务端鉴权；没有ACTIVE Membership/Grant不得因菜单可见而访问Project/个人数据。
- **异常：** 未登录、Session过期、禁用账户、角色未知、服务端权限拒绝均须分别呈现；导航请求失败不得降级为“默认Owner”。
- **验收：** 六工作面入口覆盖；匿名/普通成员/Creator/Reviewer/Operator/多角色状态准确；手工输入URL和直接API调用仍按服务端权限拒绝。

### G-03｜MobilePrimaryNav、GlobalFooter与safe-area

- **Mapping/分类：** G-03；`UI_ONLY + ADD`。
- **目标行为：** 新增五项移动主导航及统一页尾，safe-area/键盘/读屏支持。
- **施工处理：** ADD两个共享呈现组件并由G-01一次挂载；复用已有导航数据和样式基础；页尾只链接已批准政策/来源入口，不虚构内容。
- **数据：** 无业务Schema；导航配置与路由映射是静态展示配置，禁止第二套业务路由表。
- **异常：** 320px/390px不遮挡焦点；键盘弹出时导航不覆盖输入；减少动态偏好下关闭非必要自动移动。
- **验收：** 320/390/768/1024/1440视口；safe-area；键盘Tab/Shift+Tab；焦点可见；读屏名称/当前页状态；无重复链接与死链。H-16未解除。

### G-04｜唯一MohenHost、Mark/Hint/Panel

- **Mapping/分类：** G-04；`NEW_ENGINEERING + ADD`。
- **当前证据：** E-01/E-28/E-29；即时问答研究核心和ask API存在，但不是全局Host。
- **目标行为：** 一个共享Host在六工作面提供Mark/Presence、Hint、Panel；安静在场优先，用户可收起/静音/主动询问；工作面只提供最小情境。
- **施工处理：** ADD唯一Host和呈现组件；复用现有问答作为已存在的局部能力入口，但不得宣称其已具备跨面连续Runtime；G-05负责事件、任务与Receipt。
- **输入/输出：** 工作面适配器只提供当前可见对象引用、焦点、来源及用户明确请求；Host输出提示/面板/任务呈现。不能自行读取整个个人空间。
- **状态：** presence/呈现、交互开合/静音、任务执行/暂停/完成三轴分离。静音不停止任务，收起不丢失任务。
- **权限：** Agent只可读取当前Session有权访问的对象；每次工具调用重新鉴权；个人数据读取须具名授权。
- **异常：** Runtime不可用时保留静态Mark和主工作面；任务状态未知时显示未知/核对中，不伪造完成；撤权后清除受影响上下文并停止后续读取。
- **授权：** UI Host结构可作为未来UI施工图；真实Runtime、持久化、私有上下文和Provider接入须独立专业授权，当前H-11/H-07保持。
- **验收：** 六路由仅一Host；任一页面切换不产生第二Agent；静音/收起不取消任务；匿名/跨Owner/撤权上下文拒绝；失败降级不影响主要内容。

### G-05｜ContextEnvelope、Receipt与Checkpoint

- **Mapping/分类：** G-05；`NEW_ENGINEERING + ADD`；H-11。
- **目标行为：** 统一跨面最小上下文、任务事件、不可变Receipt与恢复Checkpoint；服务端维护任务真源。
- **施工处理：** 复用M5 Root/Task/Receipt/Checkpoint既有合同及PDW-03 R6对象语义；只补缺失的统一接线，不建第二任务库/第二Receipt系统。
- **数据流：** 源面形成最小Envelope引用→服务端验证来源和用户意图→目标面重新鉴权→Runtime按Root/Task处理→Receipt记录结果→Checkpoint供恢复。各步骤真实接口/Schema须经Agent Runtime合同确认。
- **错误/恢复：** malformed/stale reference、unauthenticated、forbidden、revoked、conflict、runtime unavailable、partial result均不得静默成功；恢复时重读真源、重验权利和权限，不复用旧租约。
- **验收：** 重复请求幂等；相同Root不会产生第二任务真源；Receipt可回溯原任务；Checkpoint恢复到精确对象/Revision；撤权后旧Envelope不能访问；用户取消/暂停有明确服务端语义。当前H-11/H-07 HOLD，NOT_RUN。

### G-06｜Token、共享原语与可访问性

- **Mapping/分类：** G-06；`UI_ONLY + ADAPT`。
- **当前证据：** E-01及PDW-00；多套CSS共存，Token语义未统一。
- **施工处理：** KEEP可用色彩/字体/布局资产；ADAPT重复Token与状态样式；共享Button/Input/Focus/Loading/Empty/Error/ReducedMotion原语；不全盘替换工作面CSS。
- **验收：** 颜色对比、焦点顺序、语义标题、读屏标签、键盘操作、触屏命中、320—1440视口、reduced-motion；静态CSS存在不能替代真实验收。

## 3.2 HOME发现与策展（H-01—H-02）

### H-01｜HOME发现舞台与六视角策展Feed

- **Mapping/分类：** H-01；`ADAPT_EXTEND + REPLACE`；REPLACE仅首页门户Hero/占位布局。
- **当前证据：** E-27；首页为Hero、模式入口卡和占位内容。
- **目标行为：** 按PDW-01签收设计呈现六种发现视角、连续横向策展漫游、多尺度卡片、附近线索和27条设计数据所定义的内容结构；27条样例是设计数据，不可直接当生产内容。
- **施工处理：** REPLACE首页局部组织；KEEP根壳、导航、合法内容消费者读模型；只读取当前已发布且符合purpose/rights/资格的内容。若读模型缺少字段，先提交最小数据需求并HOLD，不在本册虚构API。
- **数据对象：** 卡片引用必须绑定精确内容对象/修订、来源引用、当前发布状态及必要媒资引用；策展排序是展示策略，不成为知识真源。
- **状态：** 首次加载、空Feed、部分来源缺失、无资格内容过滤、媒资失效、网络失败、无更多结果均需明确呈现；不能用样例数据伪装生产Feed。
- **权限：** 首页公开内容与个性化内容分开；个性化若依赖私有行为，须先通过P-02/H-09/H-10授权。
- **验收：** 六视角切换、横向漫游/暂停、卡片对象/来源正确、多尺度响应、无权内容不显示、无数据空态；无证据语义推荐保持D-02 DEFER。

### H-02｜漫游控制、对象身份与EXP返回

- **Mapping/分类：** H-02；`ADAPT_EXTEND + ADAPT`。
- **目标行为：** 支持自动漫游/暂停、触控/键盘控制、减少动态偏好；进入EXP后恢复原策展组/卡片/焦点。
- **施工处理：** KEEP签收交互规则；ADAPT前端焦点/位置状态；跨面持久锚点复用G-05/C-01，不另建HOME专属Envelope。
- **对象传递：** topic/object@revision、source refs、focus及return anchor作为引用；不传递权限、资格或私有原件。
- **异常：** 目标对象已删除/撤权/Revision变化时，不强行恢复旧卡片；回退至仍可访问的策展组或安全首页。
- **验收：** 用户暂停后不自动恢复；键盘可操作；返回后焦点精确；失效引用安全降级；拒绝建议不改变舞台。

## 3.3 EXP探索（X-01—X-03）

### X-01｜探索舞台与证据/时空/关系表达

- **Mapping/分类：** X-01；`ADAPT_EXTEND + ADAPT`。
- **当前证据：** E-06/E-07；现有Explore路由、Workbench和关系摘要读取。
- **目标行为：** 复用当前探索舞台与可验证关系读模型，呈现Focus、Claim、Source及空间/时间/关系证据；与Studio生产和WATCH消费职责明确分离。
- **施工处理：** KEEP现有路由/Workbench/关系读取；ADAPT焦点与证据呈现、UNKNOWN提示和G-04情境输入；不把关系摘要等同已证史实。
- **异常：** 无来源关系显示UNKNOWN/待核；来源撤权时隐藏不可再读内容并保留合规审计引用；读取失败不生成新事实。
- **验收：** 焦点变化同步显示对应Claim/Source；未知状态不被自动确定；跨面离开/返回保持焦点引用但重新鉴权。

### X-02｜Candidate、Focus/Claim/Source、Trail/Branch/Transition与Checkpoint

- **Mapping/分类：** X-02；`NEW_ENGINEERING + ADD`；H-12，D-03继续DEFER。
- **目标对象：** Candidate（待用户选择的探索机会）、Focus（当前关注对象/问题）、Claim（待验证主张）、Source（证据来源引用）、Trail（实际探索路径）、Branch（用户选择形成的分支）、Transition（状态/焦点变化记录）、Checkpoint（恢复引用）。详细字段/Schema沿PDW-03 R6和Agent合同，不在此新增DDL。
- **施工处理：** 复用E-08现有EXP Session、E-06/E-07页面、research/read-model bridge及G-05共享Receipt/Checkpoint；只ADD缺失的候选、分支、路径持久化和证据同步能力。
- **输入/输出：** 输入当前情境、用户意图、已授权对象/来源、当前Focus；输出候选列表（可为空/UNKNOWN）、用户显式选择、Transition和Trail引用。自动建议不得直接改变用户舞台。
- **状态：** Candidate proposed→accepted/rejected/expired；Trail active→paused/completed/abandoned；状态名以R6合同为准，未确认的持久枚举不得擅自固化。UNKNOWN是合法结果。
- **异常：** 重复选择幂等；并发分支写入必须有版本冲突处理；Checkpoint过期或来源撤权则恢复失败关闭并允许重新探索；部分来源失败不得丢失已确认分支。
- **权限：** 当前X-03/H-10阻断跨Owner；默认Owner-only。Operator只有具名有效Grant可访问限定对象/用途/期限。
- **验收：** Candidate确认/拒绝、UNKNOWN、焦点与来源同步、Trail/Branch回退、重复请求幂等、过期Checkpoint拒绝、匿名/其他Owner/无Grant/撤权拒绝。基础能力完成前D-03复杂多Agent自动导演不纳入。

### X-03｜EXP私有会话Owner-only与Operator Grant

- **Mapping/分类：** X-03；`HOLD / DEFER + ADAPT`；H-10。
- **当前证据：** E-08/E-09；ownership helper允许Owner或Operator跨Owner访问。
- **当前阻断：** 现有`canAccess`的Operator分支不得被视为可接受的个人私有访问合同。
- **受限施工图：** 目标默认Owner-only；Operator治理访问须先有具名Grant，并限定对象、用途、期限、可撤回、审计。未取得Grant专业合同与授权前，禁止跨Owner访问。
- **复用/禁止：** 复用Session和ownership helper作为定点修复入口；不以全局roles、Operator身份、前端隐藏或Admin登录替代授权。
- **验收/解除：** Owner本人可访问；匿名、其他Owner、Operator无Grant、过期Grant、撤销Grant均拒绝；具名且范围匹配的Grant仅在有效期内允许；审计能追溯请求与撤权。身份/Grant/RLS修改须另行授权。

## 3.4 Studio研究与创作（S-01—S-04、M5-03）

### Studio总体施工原则

Studio严格继承PDW-02签收U0—U4五阶段及双组件。用户决策阶段是产品流程，不替代D/L/G专业生产阶段。唯一生产主线仍为D00—D05、L0—L5、G0—G5及既有Runner/Registry；唯一作品正文仍为WorkRevision既有真源。

逻辑责任链（不是新增状态机或替代合同）：

```text
Creator / authenticated Session
  → active Project / ownership
  → user delegation / RootTask / Receipt
  → legal source bytes + exact source/version/locator/rights
  → D00-D05 → L0-L5 → G0-G5 (existing sole chain)
  → knowledge assets @ immutable revision
  → DirectorPlan + research snapshot/source refs
  → H1/H2/H3 + 19 components (method/expression layer)
  → WorkRevision (single正文真源, CAS/idempotency)
  → explicit submission
  → Admin governance / independent Reviewer / professional Gate
  → exact published pointer
  → WATCH current eligibility + per-request media rights
```

任何链段没有合法输入、权利、身份、独立资格或持久化回执，相关动作保持HOLD；不能跳过阶段或拼接不同作品形成成功演示。

### S-01｜U0—U4五阶段与双组件呈现

- **Mapping/分类：** S-01；`UI_ONLY + REPLACE`，仅替换Studio现有四阶段UI组织。
- **当前证据：** E-03/E-04；StudioWorkbench当前四阶段。
- **目标行为：** 五阶段为委托、研究、认识、创作、交付；U0—U4分别是委托确认、研究充分性、认识/方向确认、作品版本确认、交付授权。全局墨痕 + Studio研究/创作舞台双组件。
- **施工处理：** REPLACE阶段导航/呈现和阶段映射；KEEP现有Workbench与服务入口；不改生产阶段和后端业务流程。
- **状态与回退：** 每个U门须明确待用户确认、已确认、拒绝/返回、因依赖HOLD；不得将页面进入视为用户确认。重新打开项目需从服务端状态重建。
- **验收：** 五阶段可达；每个U门均可确认/拒绝/返回；U门与D/L/G不混淆；双组件唯一墨痕宿主，不出现Studio第二Agent。

### S-02｜User、Project、Owner与ACTIVE Membership

- **Mapping/分类：** S-02；`ADAPT_EXTEND + ADAPT`；依赖H-02/H-09。
- **当前证据：** E-03/E-05；Projects API从Session取身份并用签名数据库会话，不信任请求体Owner；云端ACL/RLS和完整Membership未验证。
- **目标行为：** 当前User经服务端Session认证；Project访问由对象Owner或有效ACTIVE Membership决定；Project状态必须可写且未撤销。
- **施工处理：** KEEP现有Session/签名DB会话；ADAPT项目服务的作用域检查。若完整Membership合同未激活，继续使用已验证的最小Owner路径，不得自行创建Membership Schema。
- **数据真源：** Project归属、状态和Membership由服务端数据库/身份合同读取；客户端传来的owner_id/project_id仅作查询定位，不作为授权证明。
- **错误/并发：** 不存在/不属于当前用户/已停用Project均拒绝；Membership状态变更后下一请求重新检查；并发项目切换不允许把旧Project写入新任务。
- **验收：** Owner正向；匿名、跨Owner、非ACTIVE成员、撤销成员、Project禁用均拒绝；重复委托不产生多Root；所有写操作记录精确Project与Session主体。Membership/Schema/RLS改动须独立授权。

### S-03｜唯一D/L/G生产链、Runner/Registry与13类资产

- **Mapping/分类：** S-03；`ADAPT_EXTEND + KEEP`；M5-01/H-01/H-02/H-06/H-07。
- **当前证据：** E-04及E-23/E-26；Workbench调用既有research-tasks、production、resume、dispatch-authorizations等入口；专业合同明确唯一链。
- **目标行为：** 沿现有Root/Task执行唯一D00—D05、L0—L5、G0—G5，资产保留来源/版本/定位/权利/用途/使用史与不可变修订；Runner/Registry唯一。
- **施工处理：** KEEP现有阶段、方法、Runner/Registry和资产合同；仅对已证实接线断点提出最小ADAPT，不重建链路。
- **输入/输出：** 输入必须是合法原件字节、精确来源版本/locator及当前动作权利；输出为既有阶段回执、资产修订和资格状态。文件路径、hash或metadata不代替合法原件字节。
- **异常：** 权利不足、原件缺失、资格失效、Runner不可用、未知Provider响应、重复请求、超时或部分失败均进入原合同定义的HOLD/对账/幂等恢复路径。
- **验收：** 同一Root内D/L/G阶段绑定正确；不可越级；重复提交不产生重复资产/费用；Producer不能签发G；Reviewer独立；真实运行证据须按M5合同和单独授权取得。

### S-04｜DirectorPlan、研究Snapshot、WorkRevision、CAS与恢复

- **Mapping/分类：** S-04；`ADAPT_EXTEND + ADAPT`；H-02/H-06/H-08。
- **当前证据：** E-04/E-19/E-21；相关API存在，Project/Delegation/Root/研究snapshot绑定及云端Schema/CAS/恢复未实测。
- **目标行为：** DirectorPlan绑定同一Project、delegation、Root及服务端研究snapshot/source refs；WorkRevision与Work/Plan同Project，唯一正文按现有CAS/幂等合同保存；旧Revision不可原地覆盖。
- **施工处理：** KEEP现有DirectorPlan/Work/Revision服务和publication正文真源；ADAPT缺失绑定/错误语义。 `studio.work_revisions`仅作封套，不得成为第二正文；`publication.work_revisions`按M5合同承担正式正文。
- **编辑流程：** 用户编辑→读取当前Revision→按现有版本条件提交→CAS成功生成新Revision→返回精确Revision引用；冲突则返回当前版本引用并保留用户草稿/允许显式重试。不得静默last-write-wins。
- **异常：** 同一幂等请求重放返回原结果；不同请求竞争同Revision时一个成功、另一个Conflict；保存失败不显示成功；恢复旧Revision生成新修订或按合同恢复，不覆写历史。
- **授权：** Schema差异和迁移属H-02，CAS/编辑/跨会话恢复属H-08；当前不授权变更。
- **验收：** 同Project/Root/Plan绑定；精确source snapshot；CAS并发冲突；幂等重放；版本比较；恢复；部分媒资选择和rights检查；保存失败不丢失原Revision。

### M5-03｜H1/H2/H3与19组件的职责接线

- **Mapping/分类：** M5-03；`ADAPT_EXTEND + ADAPT`；H-08。
- **当前证据：** E-25合同与E-04局部创作承载。
- **目标行为：** H1提供历史叙事母题与结构约束；H2提供导演判断；H3组织协同；19组件用于证据、叙事、时空、人物、关系、媒介和表达，不成为19个Gate/Skill/页面。
- **输入/输出：** 组件输入必须可追溯到Source/Claim/UNKNOWN、精确定位、当前Revision；组件输出是对同一作品的结构化编辑/导演建议，须经用户确认并进入WorkRevision CAS流程。
- **禁止：** 不由H1/H2/H3改写正式史实、签发G0—G5或建立第二作品正文；不把模型建议自动保存为已确认事实。
- **验收：** 组件输出可回溯来源；UNKNOWN保留；用户拒绝不修改正文；确认编辑进入新WorkRevision；方法合同与D/L/G资格相互独立。

## 3.5 Admin治理工作面（A-01—A-04）

### Admin总体原则

严格继承PDW-04八工作区、四类主队列和六条治理路径。Admin负责治理任务的聚合、分派、复核、审计和发布操作呈现；不复制Studio生产链，不成为第二知识资产真源，不代替独立Reviewer或专业Gate。

### A-01｜八工作区、四队列导航组织

- **Mapping/分类：** A-01；`UI_ONLY + REPLACE`，仅替换九入口导航组织。
- **当前证据：** E-10/E-11；当前九项NAV_ITEMS。
- **目标行为：** 八工作区/四类主队列作为签收信息架构；六条治理路径按PDW-04合同组织。
- **施工处理：** REPLACE AdminWorkbench导航呈现；KEEP已有业务API、Operator入口和分散治理服务。映射不明确的旧入口不能静默删除，先挂到对应工作区或保留兼容入口直到调用/数据影响核验。
- **验收：** 八工作区/四队列均有可追溯对象；旧入口功能不丢失；无重复治理真源；角色不匹配时服务端拒绝。

### A-02｜GovernanceTask、QualityReport、ImpactAssessment与Audit索引

- **Mapping/分类：** A-02；`NEW_ENGINEERING + ADD`；H-13。
- **目标对象：** GovernanceTask、CheckRun/QualityReport、AssetReviewDecision、ImpactAssessment、Owner Release Confirmation、Audit索引。这里只定义责任与关系，不定义未经授权的物理表。
- **施工处理：** 复用现有作品审核、资格记录、发布记录、资产生命周期和分域审计；只增加统一聚合/索引层，不复制原始Receipt或专业Gate。
- **数据关系：** 每个治理任务引用原始对象ID和精确Revision；质量报告引用实际CheckRun/测试证据；ReviewDecision引用独立Reviewer主体；ImpactAssessment引用受影响对象/消费者；Audit索引只聚合可追溯事件，不覆盖原始事件。
- **异常：** 原始证据缺失时显示待补证，不生成通过；对象Revision变化时报告标记过期/需重评；重复提交治理动作幂等；并发决策冲突拒绝覆盖。
- **验收：** 对象可追溯到原始真源；审核/退回/撤回有责任和审计；报告过期识别；Operator不能代签G5；Schema/API须独立授权。

### A-03｜Owner责任、独立Reviewer与Gate分离

- **Mapping/分类：** A-03；`HOLD / DEFER + KEEP`；H-01。
- **当前证据：** E-12/E-19/E-20；部分Operator校验和正式链存在，独立Reviewer/Gate未获当前运行证明。
- **受限施工图：** KEEP现有Operator校验、正式出版链及资格合同；在独立低权Reviewer、当前资格、审计、事务和撤权证据齐备前，相关正式审核/资格签发保持关闭。
- **禁止：** Owner=Creator的人文终签例外不等于独立Reviewer/G5；Creator/Operator不得自签；Admin界面不生成虚假PASS。
- **验收/解除：** 独立身份成功；Creator/Operator自审拒绝；Reviewer撤权/过期拒绝；资格与精确WorkRevision绑定；所有签发可审计。独立Reviewer/Gate启用须单独授权。

### A-04｜User Level、Membership、Grant、Invite与账户生命周期

- **Mapping/分类：** A-04；`NEW_ENGINEERING + ADD`；H-13/H-14。
- **目标关系：** User Level是用户级身份；Membership绑定Project和用户并具ACTIVE/非ACTIVE生命周期；Grant绑定被授权主体、目标对象、用途、范围、期限和撤销；Invite仅建立待接受邀请，不自动授予访问；账户停用/退出须使后续请求失效。
- **施工处理：** 复用Session/User标识及现有账户API；新增能力仅在身份合同与Schema/RLS授权后实施。不可在本轮把上述目标关系固化为新表或API。
- **异常：** Invite过期/撤销不能使用；Membership停用后下一请求拒绝；Grant超期/撤回立即拒绝；身份变更与并发授权更新必须有可审计版本。
- **验收：** 无Membership的Project拒绝；Owner路径按合同保留；Grant范围外拒绝；过期/撤销拒绝；Operator无Grant不能读取个人数据；邀请接受前无权限。

## 3.6 WATCH与个人空间（W-01—W-05、P-01—P-03）

### WATCH总体原则

WATCH只消费当前合法发布的精确WorkRevision；Gallery与沉浸消费是连续体验。作品正文、发布指针、G5、rights、purpose、consumer、scope均沿M5唯一真源。个人进度/行为不能成为第二作品库或第二资格源。

### W-01｜Gallery、作品选择与沉浸消费

- **Mapping/分类：** W-01；`ADAPT_EXTEND + ADAPT`。
- **当前证据：** E-13/E-14/E-17；Gallery及published作品API存在，作品列表使用listWatchEligible。
- **施工处理：** KEEP合法作品读路径与资格守卫；ADAPT R4作品世界、作品选择、章节/依据、沉浸舞台和返回呈现；不改变发布资格。
- **数据：** 作品展示必须绑定published pointer当前指向的精确WorkRevision；章节/媒资仅引用已获授权对象。
- **异常：** 无作品空态；作品撤回/资格失效后下一请求拒绝；旧Revision不因URL可猜测而可读；媒体请求失败显示局部失败，不伪造播放成功。
- **验收：** Gallery只展示合格作品；进入后精确Revision一致；撤回后刷新/新请求拒绝；匿名/越权拒绝；沉浸返回保留可用来源锚点。

### W-02｜观看进度与API-081资格（HOLD）

- **Mapping/分类：** W-02；`HOLD / DEFER + ADAPT`；H-03/H-05。
- **当前证据：** E-15/E-17；进度API调用listPublished，WATCH正式作品列表使用listWatchEligible。
- **受限施工图：** 保留API-081业务意图和现有路由；未来仅在M5授权下将进度读写与当前WATCH eligible资格、精确Revision、用户作用域统一；具体HTTP字段/状态码沿现有API合同确认，不在B3发明新Schema。
- **当前禁止：** 不开放或宣称进度可用；不以published pointer存在替代当前G5/consumer资格；不把跨用户进度作为默认共享。
- **解除/验收：** H-03/H-05关闭；每次GET/POST重验用户、Work、精确Revision、当前资格；旧Revision/撤权/跨用户拒绝；单位和章节映射真实验证；重复写幂等、并发冲突和恢复证据齐备。

### W-03｜watch_sessions迁移、RLS与playhead映射（HOLD）

- **Mapping/分类：** W-03；`HOLD / DEFER + DEFER`；H-04。
- **当前证据：** E-22迁移文件明确DESIGN TARGET / NOT APPLIED；云端migration ledger/RLS未核验。
- **受限施工图：** 仅把现有迁移作为核验输入；先确认持久非生产DB映射、迁移账、表/约束和备份恢复；之后另行授权最小迁移/RLS方案。
- **禁止：** B3不连接或修改数据库，不应用迁移，不写RLS，不猜测旧playhead单位，不把迁移文件存在当作已应用。
- **验收/解除：** 目标环境账本与表结构核验；Owner-only；匿名/跨用户/跨Project拒绝；迁移前后数据对账与回滚；playhead单位/章节时码映射及精确Revision恢复通过。以上需专业授权。

### W-04｜私有媒资代理与逐请求rights

- **Mapping/分类：** W-04；`ADAPT_EXTEND + KEEP`。
- **当前证据：** E-16/E-17；当前服务端代理检查listWatchEligible、资产/原件/权利/hash。
- **施工处理：** KEEP代理和逐请求守卫；仅当获授权真实测试发现具体缺口时，局部ADAPT存储适配/cache/no-store行为。
- **禁止：** 不直接暴露私有Storage URL；不以短签URL宣称即时撤权；不跨consumer借用资格。
- **验收：** 每次请求重验当前资格/用途/rights/原件/hash；撤权后新请求拒绝；缓存不可复活旧字节；Storage失败失败关闭。生产Storage配置另行授权。

### W-05｜用户主动收藏、札记与继续体验

- **Mapping/分类：** W-05；`NEW_ENGINEERING + ADD`；H-14/H-15。
- **目标行为：** 只记录用户明确收藏、主动札记、显式继续体验；观看/停留本身不等于兴趣。
- **施工处理：** 复用WorkRevision引用及个人空间唯一数据合同；新增服务只能在P-02/H-09授权后接线；不复制正文/进度真源。
- **异常：** 未登录不可写私有行为；跨Owner拒绝；Revision变化后行为仍指向原精确对象并可显示失效；撤权后不可继续读。
- **验收：** 用户主动点击才写入；取消收藏/撤回札记有回执；幂等；目标端重验权限；无隐式兴趣推断。

### P-01｜个人空间五区与路由（受限）

- **Mapping/分类：** P-01；`NEW_ENGINEERING + ADD`；H-14。
- **目标行为：** 兴趣脉络、继续体验、旅程/成长、收藏/札记、个人控制五区；沿R4父壳，不复制内容库。
- **当前事实：** 当前main无正式个人空间路由/聚合服务；原型模块不是生产实现。
- **受限施工图：** 可编制页面/导航/空态的UI结构；任何私有数据聚合默认关闭，直到P-02、AUTH-01/02及H-09/H-10解除。
- **验收：** 匿名仅可见安全登录入口；本人仅见本人数据；无授权Operator/其他用户拒绝；五区空态和无数据状态可观察；不生成虚假个人记录。

### P-02｜私有数据Owner、Grant、RLS与撤回（HOLD）

- **Mapping/分类：** P-02；`HOLD / DEFER + DEFER`；H-09/H-10/H-14。
- **目标关系：** 每类数据明确Owner；默认Owner-only；Project共享必须有ACTIVE Membership；跨Owner治理访问必须有具名Grant；撤回/过期后新请求立即拒绝。
- **当前阻断：** 10张私有Schema表RLS未启用/未验证；EXP Operator跨Owner访问未关闭。
- **禁止：** 不开放个人空间私有聚合、不创建Grant表、不启用RLS、不以Operator身份、历史上下文或前端显隐作为许可。
- **验收/解除：** 获得身份/Schema/RLS授权；10张表清单和环境映射确认；匿名/跨Owner/跨Project/过期/撤回Grant拒绝；数据导出/删除/分享撤回有回执；审计可追溯。

### P-03｜兴趣证据、Resume、Journey、收藏与札记（受限）

- **Mapping/分类：** P-03；`NEW_ENGINEERING + ADD`；H-14。
- **目标行为：** 只从用户主动确认/主动操作形成兴趣证据；Resume指向精确对象/Revision/焦点/章节；Journey是引用关系，不复制作品正文。
- **施工处理：** 复用G-05 Checkpoint/Receipt、W-02唯一进度、W-05主动行为合同；当前未获个人数据持久化授权，仅可定义读写边界和非侵入UI占位。
- **异常：** 对象删除/撤权/Revision失效时Resume不可继续访问；Checkpoint过期须重建；兴趣可撤回；用户拒绝建议不得写入兴趣。
- **验收：** 用户主动行为可追溯；自动停留不写兴趣；跨面恢复精确；撤回/删除后不可读；跨Owner拒绝。私有Schema/RLS/Agent个人数据访问需单独授权。

## 3.7 跨工作面旅程与唯一墨痕（C-01—C-06）

### C-01｜HOME→EXP

- **Mapping/分类：** C-01；`NEW_ENGINEERING + ADD`。
- **交接对象：** topic/object@revision、question、source refs、focus、origin/return anchor；不传资格/权限。
- **复用/变更：** 复用G-05唯一Envelope和现有HOME/EXP入口；只增加交接适配。
- **异常/验收：** 用户显式发起；目标端重新鉴权；失效对象拒绝；返回锚点精确恢复但不恢复旧授权；来源缺失显示UNKNOWN。

### C-02｜HOME→WATCH

- **Mapping/分类：** C-02；`ADAPT_EXTEND + ADAPT`。
- **交接对象：** 指定精确WorkRevision、来源情境、HOME策展组/卡片/位置返回锚点。
- **复用：** W-01合法作品读取、G-05最小交接；不另建作品详情真源。
- **异常/验收：** 不能只跳WATCH首页；目标端重验发布pointer/G5/rights；作品撤回后拒绝并回到可用HOME位置。

### C-03｜EXP↔WATCH

- **Mapping/分类：** C-03；`ADAPT_EXTEND + ADAPT`。
- **交接对象：** 用户显式选择的WorkRevision、章节/时码、Focus/Source和return anchor。
- **复用：** X-01/X-02探索对象、W-01作品身份、G-05恢复引用。
- **禁止/验收：** 不传递WATCH资格、不改作品正文、不将EXP私有会话写入作品；双向目标端重新鉴权；Checkpoint过期安全降级。

### C-04｜Studio→Admin→WATCH（HOLD）

- **Mapping/分类：** C-04；`HOLD / DEFER + DEFER`；H-01/H-02/H-06/H-07。
- **对象链：** 同一Creator/User、Project、Root/Task、legal source/version/locator/rights、D/L/G receipts、asset@revision、DirectorPlan/research snapshot、WorkRevision、SubmissionSnapshot、独立Reviewer/G5、published pointer、WATCH读取与逐请求媒资权利。
- **复用：** KEEP全部既有Studio/Admin/M5/WATCH真源和服务；不得重建流程。
- **禁止：** 不用不同作品拼接八维PASS；不绕过D/L/G、独立Reviewer/Gate或rights；不由Owner/Operator代签。
- **解除/验收：** H-01/H-02/H-06/H-07及对应数据/Runtime授权满足后，使用同一真实作品完成端到端正反验证；B3不执行。

### C-05｜WATCH↔个人空间（HOLD）

- **Mapping/分类：** C-05；`HOLD / DEFER + DEFER`；H-03/H-04/H-05/H-09/H-10。
- **交接对象：** 精确WorkRevision、观看进度引用、主动收藏/札记引用、Resume/Checkpoint。
- **复用：** W-02/W-05/P-02/P-03唯一对象；不复制第二进度或个人行为真源。
- **禁止：** 依赖未关闭前不开放继续体验；不把播放/停留推断兴趣。
- **验收/解除：** 进度资格、迁移/RLS、playhead映射、私有数据安全全部通过；目标端重新鉴权。

### C-06｜六工作面↔唯一墨痕

- **Mapping/分类：** C-06；`NEW_ENGINEERING + ADD`；H-11。
- **目标：** 六面提供最小情境输入给唯一Host；统一Envelope/Receipt/Checkpoint；用户可控制提示和任务；不建立六套Agent。
- **复用：** G-04/G-05共享组件/协议；各面只提供适配器。
- **验收：** 同一用户跨面仍引用同一任务Root；不同用户/Project隔离；撤权清理受影响上下文；目标端重验权限；静音不影响任务。

---

## 4. API、数据与事件边界（非授权合同）

### 4.1 现有API/调用路径（仅事实索引）

| Mapping | 已定位路径/调用 | 当前结论 |
|---|---|---|
| G-02/AUTH-01 | `GlobalNav.tsx` → `/api/session/me`（展示） | 仅身份展示，不是访问授权 |
| G-04 | `/api/mohen/ask` → `lib/mohen-agent/research.ts` | 即时研究问答，不是全局Host/任务Runtime |
| S-02 | `/api/studio/projects` → Session/签名DB会话 | 有部分服务端身份模式，Membership/云端RLS未证 |
| X-01/X-02/X-03 | `/explore`、`/api/explore/sessions/[id]` → ownership helper | Operator跨Owner路径HOLD |
| A-03 | `/api/admin/publications` → Operator校验/出版链 | 不证明独立Reviewer/Gate已运行 |
| W-01 | `/api/works/published` → `listWatchEligible()` | 当前正式WATCH列表路径 |
| W-02 | `/api/watch/sessions` → `listPublished()` | 与正式WATCH资格不一致，HOLD |
| W-04 | `/api/works/media/[assetId]` → `listWatchEligible()`及rights/original/hash | 代码有逐请求守卫，云端Storage/撤权未验证 |
| S-04 | `/api/studio/works/[id]/revisions` → `commitWorkRevision` | 服务存在，CAS/云端Schema/恢复未实测 |

### 4.2 请求/响应与错误语义规则

本册不创造新的API路径、HTTP字段或状态码。未来获授权施工必须以现有M5/API合同为准，且每个私有请求至少可观察到以下业务结果类别：

- 身份缺失/Session过期；
- 对象不存在或不属于请求主体；
- Project/Membership/Grant无效；
- 精确Revision已变化或不匹配；
- 当前发布资格/G5/consumer/purpose/scope不满足；
- 媒资rights/原件状态/hash不满足；
- 版本并发冲突；
- 请求重复/幂等回放；
- 上游服务不可用/超时/部分成功；
- 迁移/持久环境前置条件未满足。

具体错误码、HTTP映射、响应JSON、幂等键字段及重试窗口必须由对应专业合同Owner确认；未经授权不在本册固化。拒绝类必须失败关闭；重试类必须先确认操作幂等性，不得对未知Provider结果盲目重发。

### 4.3 数据与Revision要求

- 每个业务对象使用现有真源ID；引用应包含精确Revision（当对象具备版本语义时）。
- 不以展示名称、slug、URL或当前客户端缓存替代对象ID/Revision。
- Source引用必须指向精确来源版本与locator；权利需按具体动作/consumer重新检查。
- Work正文仅一份正式真源；WorkRevision不可变；CAS/幂等沿既有合同。
- Watch Progress、EXP Trail、个人行为、ContextEnvelope、Receipt/Checkpoint分别由各自专业Owner定义，不允许合并成一张“全平台状态表”。
- 新增Schema、迁移、RLS、索引、API字段均未获本册授权；应先形成最小差异说明并独立审批。

---

## 5. HOLD / DEFER受限施工图登记

以下完整继承V1.1 B2.4；B3不改变状态。

| 编号 | 关联Mapping | 阻断对象/当前状态 | 责任角色 | 解除条件 | 后续关闭位置 | 当前禁止动作 |
|---|---|---|---|---|---|---|
| H-01 | A-03/M5-01/C-04 | 独立G5/Reviewer环境 HOLD | M5 Gate/Reviewer Owner | 独立低权Reviewer、资格、审计、正反/撤权回执 | M5专业验收 | 不启用正式审核/签发，不自签 |
| H-02 | S-02/S-04/AUTH-02 | Schema差异 HOLD | M5数据/DB Owner | 持久非生产环境、迁移账、独立迁移授权、数据/RLS/回滚验证 | M5数据验收/获准批次 | 不新增字段/迁移/DB写入 |
| H-03 | W-02 | API-081资格检查不一致 HOLD | M5 WATCH/API Owner | 精确Revision、当前G5/consumer逐请求校验及HTTP正反 | M5 WATCH/API验收 | 不开放进度读写 |
| H-04 | W-03/AUTH-02 | watch_sessions迁移/RLS未证明 HOLD | M5数据/DB Owner | migration ledger、表/约束/RLS、跨用户PG/HTTP | M5数据验收/获准批次 | 不应用迁移/RLS |
| H-05 | W-02/W-03 | playhead单位/章节映射 HOLD | M5 WATCH/API Owner | 单位、章节映射、精确Revision、恢复实测 | M5 WATCH/API验收 | 不猜单位/不伪造进度 |
| H-06 | S-03/S-04/C-04/M5-01 | 同一真实作品全链 HOLD | M5工程Owner | 同一Creator/Project/Root/WorkRevision真实八维闭环 | M5同一作品验收 | 不用多作品拼接PASS |
| H-07 | G-05/M5-02 | Agent连续上下文/研究事件UI接线 HOLD | M5 Agent Runtime/Studio Owner | 同一Root事件、Receipt、恢复与UI真实回执 | M5 Agent/Studio验收 | 不伪造Runtime/Receipt |
| H-08 | S-01/S-04/M5-03 | 编辑/比较/跨会话恢复/媒资选择 HOLD | Studio/M5 Owner | U0—U4接线、CAS/幂等/恢复、媒资rights | M5 Studio验收 | 不宣称编辑闭环完成 |
| H-09 | S-02/A-04/P-02/AUTH-01/02 | 10张私有表RLS/Owner-Project作用域 HOLD | M5身份/数据安全Owner | 环境/表清单、RLS/ACL授权、匿名/跨用户/跨项目/撤权测试 | M5身份/安全验收 | 不开放私有聚合/不写RLS |
| H-10 | X-03/P-02/AUTH-01 | EXP Operator跨Owner访问 HOLD | 身份/安全Owner、EXP Owner | Owner-only；例外具名Grant；跨角色POS/NEG/AUTH | M5身份/安全验收 | 不开放跨Owner |
| H-11 | G-04/G-05/C-06 | 全局Host/Envelope/Receipt/Checkpoint NOT_IMPLEMENTED | 全局体验/Agent Runtime Owner | 唯一Host、真实事件、最小上下文、撤权/降级 | 对应获授权批次 | 不接生产Runtime |
| H-12 | X-02 | Candidate/Trail/Branch/Receipt/Checkpoint NOT_IMPLEMENTED | EXP/Agent Runtime Owner | 用户确认、证据同步、分支恢复、UNKNOWN/幂等 | X-02获授权批次 | 不新增Schema/Runtime |
| H-13 | A-02 | Admin治理聚合对象 NOT_IMPLEMENTED | Admin/Governance Owner | 对象、队列、状态、责任、审计、角色测试 | A-02获授权批次 | 不建治理真源 |
| H-14 | A-04/P-01—P-03 | 个人空间/身份Grant/个人行为 NOT_IMPLEMENTED | 个人空间/身份数据Owner | 数据Owner、授权、隐私、导出删除、跨面恢复 | 个人空间获授权批次 | 不开放私有数据 |
| H-15 | W-05/C-05 | WATCH个人行为接线 NOT_CONNECTED | WATCH/个人空间Owner | H-03—H-05关闭后精确Revision/个人行为接线 | WATCH/个人空间批次 | 不写个人行为/进度 |
| H-16 | G-06/全部UI | 浏览器/多视口/辅助技术 NOT_RUN | 前端/QA | C6 R-01—R-13精确回执 | 阶段C回归 | 不写PASS |
| D-01 | W-01 | 复杂视频/音频/地图/时间线 DEFER | WATCH产品/媒介Owner | 权利、性能、无障碍、真实内容条件 | 后续独立评估 | 不纳入最小WATCH |
| D-02 | H-01/X-01 | 缺证据语义推荐 DEFER | 内容/知识关系Owner | 可追溯关系证据和认识状态服务 | 后续推荐专项 | 不伪造关联推荐 |
| D-03 | X-02 | 高级自动分支/复杂多Agent导演 DEFER | EXP/Agent Runtime Owner | 基础Candidate/Trail/Receipt/Checkpoint通过后评估 | 后续EXP专项 | 不纳入本轮 |

---

## 6. 施工依赖与责任关系

| 逻辑顺序 | 施工图 | 前置/依赖 | 可并行性 | 阻断条件 |
|---|---|---|---|---|
| 共享底座 | G-01/G-02/G-03/G-06 | R4/PDW-00；身份展示合同 | UI层可并行；装配整合需统一 | 根壳/Token冲突 |
| 全局墨痕 | G-04/G-05/C-06 | G-01；M5 Root/Session/Runtime/Receipt合同 | Host呈现与UI壳可并行；Runtime不得先行 | H-07/H-11及Runtime授权 |
| HOME | H-01/H-02 | G-01/G-02/G-03/G-06；合法内容消费者 | 页面呈现可并行于EXP UI | G5/rights读模型不可用时只做安全空态 |
| EXP | X-01 | 全局壳；既有关系读模型 | 可与HOME UI并行 | 关系证据不足保持UNKNOWN |
| EXP持久化 | X-02/X-03 | G-05；身份/Grant/RLS合同 | 不可越过X-03权限门 | H-10/H-12；D-03延后 |
| Studio | S-01/S-02/S-03/S-04/M5-03 | M5 Project/Root/原件/DLG/WorkRevision合同 | UI阶段呈现可与其他UI并行；生产接线受M5门控 | H-01/H-02/H-06/H-07/H-08 |
| Admin | A-01/A-02/A-03/A-04 | M5发布/审核/身份合同 | A-01呈现可并行；A-02/04依赖专业对象 | H-01/H-09/H-13 |
| WATCH | W-01/W-04 | M5发布指针/G5/rights/媒资代理 | Gallery UI可与HOME/Studio UI并行 | W-04云端rights/Storage未验证 |
| WATCH进度 | W-02/W-03 | H-03/H-04/H-05关闭与独立DB/RLS授权 | 不可提前 | H-03—H-05 |
| 个人空间 | P-01/P-03/W-05 | P-02/A-04/AUTH-01/02；个人数据合同 | 仅可做无私有数据UI结构 | H-09/H-10/H-14/H-15 |
| 跨面交接 | C-01—C-06 | G-05及目标端真实服务 | UI交接可做静态入口；真实持久化依赖各服务 | 目标端权限/资格未满足 |
| 全链 | C-04/C-05 | M5真实作品、独立Reviewer、DB/RLS、Runtime | 不可拼接并行演示 | H-01—H-10 |

**责任分配原则：** 前端共享壳Owner负责G-01—G-03/G-06；全局体验与Agent Runtime Owner负责G-04/G-05/C-06；HOME、EXP、Studio、Admin、WATCH、个人空间各自Owner负责对应Mapping；M5/身份/数据/Gate专业Owner保有专业语义和授权；QA负责可观察证据。这里的角色是责任归属，不代表已具名个人或已获得操作权限。

---

## 7. 可观察验收与失败处理

### 7.1 全平台共同验收维度

| 验收维度 | 正向证据 | 负向/失败证据 |
|---|---|---|
| 身份与权限 | 当前User对本人对象按合同访问 | 匿名、其他User、无Membership、无Grant、过期/撤销Grant拒绝 |
| Project作用域 | ACTIVE Owner/成员可访问限定Project | 跨Project、停用Project、成员撤销拒绝 |
| 精确Revision | 读取/编辑/消费指向指定Revision | 旧Revision、错误Project、已撤回对象拒绝 |
| 权利/资格 | 当前G5/consumer/purpose/scope/rights满足 | 任一缺失/过期/撤回失败关闭 |
| 幂等 | 同一请求重放得到同一业务结果 | 重放不重复创建Task/Revision/费用/行为 |
| 并发 | CAS冲突可观察且不覆盖 | 竞争写不能静默last-write-wins |
| 部分失败 | 可识别已完成与未完成步骤，按合同补偿/恢复 | 不把部分成功报告为全部成功 |
| 恢复 | 精确Checkpoint/Revision恢复 | 过期/撤权/对象删除后拒绝恢复 |
| 审计 | 责任主体、对象、Revision、动作和回执可追溯 | 缺审计/无法证明操作者时不通过 |
| 用户控制 | 用户拒绝/取消/撤权有明确结果 | 收起/静音不改变任务；拒绝建议不改舞台 |

### 7.2 状态呈现验收

每个适用页面至少验证：
- **Loading：** 正在读取/提交；不能显示陈旧内容为当前结果。
- **Empty：** 无项目、无作品、无候选、无个人记录；说明下一步而不注入伪数据。
- **Denied：** 无权访问；不泄露对象是否存在的敏感细节（按安全合同）。
- **Expired/Revoked：** 旧Revision/权限/Grant/资格失效；清理可控缓存并重新鉴权。
- **Conflict：** CAS或并发冲突；保留用户输入，不覆盖他人新版本。
- **Partial failure：** 明确哪些步骤成功，哪些未完成；不得将整条链标记完成。
- **Retry：** 仅对幂等、可安全重试操作开放；Provider未知响应先对账。
- **Recovery：** 从服务端精确Checkpoint/Receipt恢复；不使用客户端历史作为权限依据。

### 7.3 最低回归范围（继承PLAN R-01—R-13）

- R-01根壳/导航/Host/Footer/MobileNav唯一装配；
- R-02墨痕唯一Host、状态轴、用户控制、任务Receipt/降级；
- R-03工作面职责和唯一真源；
- R-04跨面对象/Revision/锚点/恢复；
- R-05身份、Membership、Grant、跨Owner、撤权；
- R-06Studio Project/Root/DirectorPlan/原件/D-L-G/资产/WorkRevision；
- R-07Admin审核、独立Reviewer/Gate、撤回与审计；
- R-08WATCH pointer/G5/rights/consumer/scope/媒资代理；
- R-09API-081/个人行为隔离（HOLD解除后）；
- R-10EXP Candidate/Trail/Branch/UNKNOWN/恢复；
- R-11个人数据Grant/隐私/导出删除（授权后）；
- R-12响应式/键盘/读屏/触屏/reduced-motion；
- R-13持久环境/HTTP/浏览器/Agent/Provider/CI真实运行证据。

本册不执行这些测试；它们是后续获授权批次/整合回归输入。

---

## 8. B3实施边界、回滚和禁止修改

### 8.1 本轮允许的文件动作

只允许更新：
- 本附属施工图册；
- V1.1总报告B3章节及附件索引；
- 根目录CURRENT状态镜像；
- MAB progress执行记录。

### 8.2 本轮禁止修改

业务源码、页面组件、API、数据库Schema、迁移、RLS、身份/权限、Agent Runtime、D/L/G、Gate、Reviewer、Registry、Runner、CI、部署、生产DB/Storage、Provider配置与费用、作品/知识数据一律不修改。

### 8.3 未来获授权施工的回滚原则

- UI改动：以精确commit为回退单元；保留前一main commit及可复现构建。
- API/服务改动：必须有向后兼容/版本条件、请求审计与可验证回退路径；不能用回滚恢复已经泄露的数据。
- Schema/RLS：先备份/迁移账/数据对账；明确向前修复和回滚策略；权限收紧失败时默认拒绝，不临时开放权限。
- Runtime/Runner/Gate：保持唯一执行绑定；运行配置变化须可追溯和恢复；不得并行启用第二套调度/Gate。
- 生产发布：必须独立授权，精确commit/部署SHA，逐请求验证和回退，不以Vercel READY代替业务验收。

---

## 9. 38项Mapping追溯总表

| Mapping ID | 工作面/主题 | 实施性质 | 工程处理动作 | 工程图章节 | 当前状态/施工限制 |
|---|---|---|---|---|---|
| G-01 | 根级统一父壳 | UI_ONLY | ADAPT | §3.1 | 可定义装配；不改Runtime |
| G-02 | 桌面导航/账户 | UI_ONLY | ADAPT | §3.1 | 显示不授权 |
| G-03 | 移动导航/页尾 | UI_ONLY | ADD | §3.1 | 组件未实现；H-16 |
| G-04 | 唯一MohenHost | NEW_ENGINEERING | ADD | §3.1 | H-11；Runtime未授权 |
| G-05 | Envelope/Receipt/Checkpoint | NEW_ENGINEERING | ADD | §3.1 | H-07/H-11；服务端合同门 |
| G-06 | Token/可访问性 | UI_ONLY | ADAPT | §3.1 | H-16 NOT_RUN |
| H-01 | HOME发现舞台 | ADAPT_EXTEND | REPLACE | §3.2 | 仅门户局部REPLACE |
| H-02 | HOME漫游/返回锚点 | ADAPT_EXTEND | ADAPT | §3.2 | G-05/目标端重验权 |
| X-01 | EXP舞台/证据表达 | ADAPT_EXTEND | ADAPT | §3.3 | 关系证据不足保留UNKNOWN |
| X-02 | EXP持久探索对象 | NEW_ENGINEERING | ADD | §3.3 | H-12；Schema/Runtime授权 |
| X-03 | EXP Owner-only/Grant | HOLD / DEFER | ADAPT | §3.3 | H-10；不开放跨Owner |
| S-01 | Studio U0—U4呈现 | UI_ONLY | REPLACE | §3.4 | 仅阶段UI替换 |
| S-02 | Project/Owner/Membership | ADAPT_EXTEND | ADAPT | §3.4 | H-02/H-09；不造Schema |
| S-03 | 唯一D/L/G/Runner/Registry | ADAPT_EXTEND | KEEP | §3.4 | M5-01/HOLD |
| S-04 | DirectorPlan/WorkRevision | ADAPT_EXTEND | ADAPT | §3.4 | H-02/H-06/H-08 |
| A-01 | Admin八工作区/四队列 | UI_ONLY | REPLACE | §3.5 | 仅九入口导航组织替换 |
| A-02 | Governance对象/报告/审计 | NEW_ENGINEERING | ADD | §3.5 | H-13；Schema/API授权 |
| A-03 | Owner/Reviewer/Gate分离 | HOLD / DEFER | KEEP | §3.5 | H-01；独立Reviewer授权 |
| A-04 | Membership/Grant/Invite | NEW_ENGINEERING | ADD | §3.5 | H-13/H-14；权限授权 |
| P-01 | 个人空间五区 | NEW_ENGINEERING | ADD | §3.6 | H-14；私有聚合关闭 |
| P-02 | 私有数据授权/RLS | HOLD / DEFER | DEFER | §3.6 | H-09/H-10；禁止开放 |
| P-03 | 兴趣/Resume/Journey | NEW_ENGINEERING | ADD | §3.6 | H-14；仅定义边界 |
| W-01 | WATCH Gallery/沉浸 | ADAPT_EXTEND | ADAPT | §3.6 | 只消费精确合格Revision |
| W-02 | WATCH进度/API-081 | HOLD / DEFER | ADAPT | §3.6 | H-03/H-05；禁止开放 |
| W-03 | watch_sessions/RLS | HOLD / DEFER | DEFER | §3.6 | H-04；禁止迁移/RLS |
| W-04 | 媒资代理/rights | ADAPT_EXTEND | KEEP | §3.6 | 保留逐请求守卫 |
| W-05 | WATCH个人主动行为 | NEW_ENGINEERING | ADD | §3.6 | H-14/H-15；私有写入关闭 |
| C-01 | HOME→EXP | NEW_ENGINEERING | ADD | §3.7 | G-05；目标端重验权 |
| C-02 | HOME→WATCH | ADAPT_EXTEND | ADAPT | §3.7 | 指定Revision交接 |
| C-03 | EXP↔WATCH | ADAPT_EXTEND | ADAPT | §3.7 | 显式交接/重验权 |
| C-04 | Studio→Admin→WATCH | HOLD / DEFER | DEFER | §3.7 | H-01/H-02/H-06/H-07 |
| C-05 | WATCH↔个人空间 | HOLD / DEFER | DEFER | §3.7 | H-03—H-05/H-09/H-10 |
| C-06 | 六面↔唯一墨痕 | NEW_ENGINEERING | ADD | §3.7 | H-11/H-07 |
| M5-01 | 唯一D/L/G→作品发布消费链 | HOLD / DEFER | KEEP | §3.4/§3.7 | M5合同不变；同一真实作品HOLD |
| M5-02 | Agent+Provider双主体 | HOLD / DEFER | KEEP | §3.1/§3.4 | H-07；不扩大费用/Provider |
| M5-03 | H1/H2/H3+19组件 | ADAPT_EXTEND | ADAPT | §3.4 | 不改D/L/G资格 |
| AUTH-01 | Session/Owner/Project/Membership | ADAPT_EXTEND | ADAPT | §2.3/§3.4/§3.5 | H-09/H-10；服务端重验 |
| AUTH-02 | 私有表RLS/Schema/migration | HOLD / DEFER | DEFER | §3.6/§5 | H-02/H-04/H-09 |

---

## 10. 本册自检、限制与停止点

### 10.1 B3自检

| PLAN V1.34 §7.1 B3准出项 | 结果 | 依据/限制 |
|---|---|---|
| 38项重要Mapping均有施工图或受限说明 | PASS | §9逐项索引，§3分面图及§5受限图 |
| 当前main工程证据定点核验 | PASS_WITH_LIMITATIONS | E-01—E-29 Blob SHA已回读；只证明源码版本，不证明运行 |
| 每个单元施工边界清楚 | PASS | 每图明确KEEP/ADAPT/REPLACE/ADD/DEFER及禁止项 |
| 现有复用关系明确、无重复建设 | PASS | 唯一D/L/G、Runner/Registry、WorkRevision、PublicationSnapshot、G5/rights、Session/Owner均保留 |
| 页面/API/数据真源/状态转换关系明确 | PASS_WITH_LIMITATIONS | 现有路径与目标责任明确；未授权Schema/API字段不被虚构 |
| User/Owner/Project/Membership/Grant及私有数据权限边界 | PASS | §2.3、§3各私有Mapping及§5 |
| Envelope/Receipt/Checkpoint/返回锚点边界 | PASS_WITH_LIMITATIONS | 逻辑职责明确；实际Runtime合同/Schema/运行未验证 |
| D/L/G、Gate、Registry、Runner等专业合同未弱化 | PASS | §3.4、§5及§8 |
| 所有HOLD/DEFER受限隔离 | PASS | H-01—H-16/D-01—D-03逐项列明 |
| 责任、依赖、授权、验收与失败处理 | PASS_WITH_LIMITATIONS | 责任到角色；真实运行与专业授权仍未完成 |
| 无需开发平台猜测关键工程决策 | PASS_WITH_LIMITATIONS | 关键范围与停止条件已确定；合同未批准字段/API不允许自行补造 |
| 附属文档索引/非独立权威身份 | PASS | 已由V1.1 §B3.2登记文档ID、路径、版本、责任边界、状态与Blob SHA |
| 可作为B4施工批次/回归整合输入 | PASS_WITH_LIMITATIONS | 可映射B4；B4尚未执行 |
| 未修改生产工程 | PASS | 本轮只新增本册并更新阶段B文档；无生产工程写入 |

### 10.2 限制

1. B1的38项运行测试全部NOT_RUN；本轮未运行浏览器、多视口、键盘/读屏/触屏、云端DB/migration ledger/RLS、真实Agent/Provider、HTTP/E2E、CI或部署。
2. H-01—H-16和D-01—D-03均按B2.4原状态继承；本册不解除任何一项。
3. 当前main源码Blob SHA已复核，但未证明部署SHA与当前main一致。
4. 未授权的Schema/API/事件字段只写目标责任和依赖，不视为正式合同。
5. 本册自检PASS_WITH_LIMITATIONS不等于Owner签署阶段B，不等于阶段C授权。

### 10.3 原B3初版历史停止点

`B3_INITIAL_COMPLETE / INITIAL_BLUEPRINT_SELF_CHECK_PASS_WITH_LIMITATIONS / INHERITANCE_REVIEW_REQUIRED`

完成V1.1索引、CURRENT和progress同步并核验main提交后，B3立即停止。不得自动启动B4、B5或阶段C。


**PLAN V1.43当前阶段门补充：** 原B3-R独立阶段已取消，当前阶段B顺序为B0→B1→B2→B3→B4→B5。原B3施工图册V1.0继续作为已签发初版成果及本轮B3复核输入；当前下一任务为B0。只有本轮B0/B1/B2依次准出后，B3方可修订本册并形成最终施工图交付。