# 墨痕 2.0｜MAB阶段C启动准入与STC施工计划合理性专项审查报告

版本：V1.0  
审查日期：2026-12-04（UTC+8）  
审查基线：GitHub `main`，HEAD `541696b3454d711cc637d7c1b67e78474743b264`  
施工计划：`tasks/implementation/MAB/PLAN.md` V1.52（Blob `1ed2bda617a5120a1e11a8100b82763e06d197c0`）  
阶段B唯一总报告：V1.1（Blob `bd1f8d08fa35a19a3b117c88f253e644f422edb7`）  
B3唯一施工图：V1.4（Blob `13258f95e23a589c290a7ecbd6f017512e33e905`）

---

## 0. 最终结论

<badge>NOT_READY</badge>

**截至本报告审查基线，墨痕2.0不具备启动MAB阶段C的条件。**

整体阻断只有一个确定且充分的治理原因：**阶段B尚未获得Owner正式签署，阶段C也尚未获得Owner独立启动授权。** 当前状态为：

- B0：PASS；B1、B2：PASS_WITH_LIMITATIONS；B3、B4：PASS。
- B5：执行方自检PASS，但仅为 `B5_PASS / SELF_CHECK_PASS / OWNER_REVIEW_REQUIRED`。
- 阶段B：`OWNER_REVIEW_REQUIRED / NOT_SIGNED`。
- 阶段C：`NOT_AUTHORIZED`；STC-00—STC-06均未启动。

因此，本报告不将“技术上有部分工作可以先做”误写为“阶段C可以开工”。阶段B签署和阶段C独立授权均是STC-00之前的硬门槛。

除上述整体阻断外，审查发现若干**局部任务准入限制**，尤其是数据库RLS、WATCH权利/Storage、Agent Runtime、个人数据授权、EXP真实数据及本地执行宿主验证。这些问题不应一概扩大为全阶段永久阻断，但在对应Mapping和专业合同门未关闭前，不得实施或验收受影响能力。

PLAN V1.52的STC-01—STC-05依赖修订在逻辑上合理，STC-04/STC-05循环依赖已解除；不建议重做B3/B4/B5或重新研究PDW。建议仅进行一次范围受控的V1.53修订，补足工具无关的本地宿主准入验收条款；其余问题优先通过本报告、AUTHORITY_INDEX和progress明确继承，不扩大计划。

## 1. 审查范围、基线与证据方法

### 1.1 审查范围

本轮以仓库 `xiezuojie03-web/mohen-agent-2.0` 的 `main` 为唯一工程事实来源。先完整读取根目录 `AGENTS.md`，并按其要求读取PLAN、CURRENT状态块、AUTHORITY_INDEX和TASK_EXECUTION_PROTOCOL，再按索引读取阶段B总报告、B3施工图、H2报告、MAB-ENG-01历史交接文件及执行Skill。

核验范围包括：

1. 阶段B签署、阶段C独立授权和B0—B5真实状态；
2. MHKA-00—05、唯一体验下位合同、40项Mapping及R-01—R-13；
3. PLAN V1.52的STC-00—STC-06范围、准入/准出和依赖；
4. 当前main CI、GitHub仓库权限、Vercel部署配置及可见部署记录；
5. Supabase当前项目健康状态、Migration Ledger、Schema/RLS、表权限、Storage及PostGIS；
6. H-17/H-18、H-01—H-16、D-01—D-03等对阶段C的实际影响；
7. CodeBuddy/Codex现有Skill交接，以及QODER CN、TRAE等未登记宿主的可交接程度。

### 1.2 证据等级

- **E1｜仓库权威证据：** main上的正式计划、治理文件、阶段报告、专业合同、代码、配置及Migration文件。
- **E2｜自动化执行证据：** 精确commit对应的GitHub Actions workflow/job结果。CI静态或单测通过不等于真实DB、浏览器、Provider或Agent运行通过。
- **E3｜当前云端只读证据：** Supabase项目、Migration Ledger、PostgreSQL系统目录、RLS/GRANT、扩展和数据计数。
- **E4｜部署平台只读证据：** Vercel项目配置、部署状态和Git连接信息；不读取或输出密钥值。
- **E5｜未验证：** 当前会话无法进入的本地工具、宿主会话、凭据、真实浏览器、真实Agent/Provider运行和生产授权事项。

任何未取得当前证据的事项均标记为NOT_VERIFIED，不从历史计划文字推定通过。

### 1.3 本轮实际基线证据

| 项目 | 当前证据 |
|---|---|
| main HEAD | `541696b3454d711cc637d7c1b67e78474743b264`，已从main分支回读 |
| PLAN | V1.52，Blob `1ed2bda617a5120a1e11a8100b82763e06d197c0` |
| AGENTS | Blob `29cef86d439442568603f8b77056af92dc756523` |
| CURRENT | Blob `e44b6667d53975acbe2846fab97bbd89d553904f` |
| AUTHORITY_INDEX | Blob `ef81541f7e95a0cf658100fa183faff906309b61` |
| TASK_EXECUTION_PROTOCOL | Blob `2fad741a4d465a086d997f2d2c88cd656d64a7ae` |
| 阶段B总报告V1.1 | Blob `bd1f8d08fa35a19a3b117c88f253e644f422edb7` |
| B3施工图V1.4 | Blob `13258f95e23a589c290a7ecbd6f017512e33e905` |
| H2报告V1.0 | Blob `75a72a474ab77b5cf700e92623c9d73dc3bb240d` |
| main CI | Run `47289220858`，COMPLETED / SUCCESS；对应HEAD为本轮审查基线 |

## 2. 阶段C启动准入矩阵

状态严格使用PASS、PASS_WITH_LIMITATIONS、HOLD、NOT_VERIFIED、NOT_APPLICABLE。

| 准入事项 | 当前状态 | 证据路径/证据来源 | 未满足内容 | 是否阻断阶段C | 建议处理方式 |
|---|---|---|---|---|---|
| B0—B5正式完成及Owner签署 | HOLD | CURRENT §1；阶段B总报告V1.1 §B5.8—§B5.9 | B5只有执行方自检PASS，Owner尚未签署唯一阶段B基线 | **是，整体阻断** | Owner审核并签署V1.1，明确接受B1/B2限制及H-18等未决项 |
| 阶段C独立启动授权 | HOLD | CURRENT §1、§5；PLAN §7.2；AUTHORITY_INDEX §6 | 无独立阶段C启动授权和本轮获准STC范围 | **是，整体阻断** | 阶段B签署后，由Owner另行明确阶段C授权、获准任务及专业授权边界 |
| B0—B5各子阶段事实状态 | PASS_WITH_LIMITATIONS | CURRENT；阶段B总报告V1.1 §0.3、§B5 | B1/B2保留限制；H-18及多项HOLD/DEFER不因B5自检解除 | 否，除签署门外 | 保持原状态，不把阶段B签署解释为全部工程问题关闭 |
| STC-00准入任务定义 | PASS_WITH_LIMITATIONS | PLAN V1.52 §7.2 STC-00；B4 §13.6 | 任务定义完整，但其输入要求阶段B签署及Owner独立授权；当前未满足 | **当前HOLD** | 不提前执行STC-00；授权后按精确SHA、CI、环境、身份、权利、费用及回滚证据逐项冻结 |
| PDW成果与现行设计权威 | PASS | AGENTS §1/§3；MHKA-02及唯一体验下位合同；AUTHORITY_INDEX §9；阶段B总报告§B5.3 | 未发现当前权威层级冲突；PDW已降为设计来源/历史证据 | 否 | 工程执行只读取MHKA-02、唯一体验合同及适用专业合同，不回读PDW过程文件 |
| MHKA与专业合同实质融合 | PASS | 阶段B融合报告；阶段B总报告§B5.3；AUTHORITY_INDEX MAB-PDW-FUSION-01 | 规范完整性不代表全部能力已实现 | 否 | 施工中按Mapping读取适用合同，不能把合同PASS等同于代码PASS |
| 40项Mapping覆盖 | PASS | B3施工图§9；阶段B总报告§13.2、§B5.4 | 40项有稳定ID和主/关联批次；需逐项继承其HOLD/DEFER | 否 | 不新增、不重编号、不把STC-00门禁引用或STC-06全量验收引用重复计为施工单元 |
| R-01—R-13回归定义 | PASS_WITH_LIMITATIONS | 阶段B总报告§13.4；B3施工图§7.3 | B4/B5没有执行这些回归；H-16及真实运行环境未验证 | 否，阻断对应最终验收 | STC-06独立执行并逐项记录PASS/FAIL/NOT_RUN/NOT_VERIFIED |
| V1.52依赖关系与B4交接文件一致性 | PASS_WITH_LIMITATIONS | PLAN V1.52 §7.2；阶段B总报告§13.3、§13.5、§13.6；AUTHORITY_INDEX MAB-STC-DEPENDENCY-01 | B4 §13.3/§13.5仍保留旧的串行依赖图，§13.6仍列PLAN V1.51；与V1.52新依赖说明不完全同步 | 否，属于交接风险 | 以PLAN V1.52为唯一施工顺序权威；索引明确旧图仅作历史记录，不能覆盖V1.52 |
| Supabase项目及Migration基线 | PASS_WITH_LIMITATIONS | Supabase只读项目状态、Migration Ledger；CURRENT §2—§3；H2报告§3、§7—§8 | 项目ACTIVE_HEALTHY，PostgreSQL 17.11；当前Ledger 48条且包含H1/H2 Migration；不代表各STC所需Schema/RLS已就绪 | 否，具体能力受限 | STC-00冻结迁移基线；各STC按实际表/函数/权限执行独立验收 |
| 数据库RLS与安全Advisor | HOLD | Supabase当前Schema目录、pg_class/pg_policy、get_issues(security) | 10张业务表RLS未启用；其中9张已有策略但策略未生效，Supabase安全检查报9项critical；另有20项mutable search_path warning | **否，局部阻断** | STC-02/03/04/05涉及表必须先完成逐表Owner/Project/角色策略、GRANT/RLS正反验证；未经授权不得修复生产 |
| 受影响表直接GRANT | PASS_WITH_LIMITATIONS | 当前information_schema.role_table_grants只读查询 | 本轮检查的受影响表仅发现postgres直接表权限，未发现anon/authenticated/mohen_app_runtime直接表GRANT；不能外推函数、Storage或其他表权限 | 否，局部阻断 | 不得为绕过RLS直接放权；按专业合同设计最小权限及受控Repository/函数路径 |
| Storage与W-04 rights | NOT_VERIFIED | Supabase Storage只读查询；B3施工图W-04；B5 §B5.6 | 发现mohen-private-originals私有Bucket；storage.objects启用RLS但当前无policy；未完成逐请求rights、原件Hash、撤权、缓存失效及真实HTTP验证 | 否，阻断STC-03相关媒资能力 | W-04保持HOLD/NOT_VERIFIED，先核对服务端代理与授权链，不能直接开放Bucket或绕过rights |
| H-17通知隔离 | PASS | H2报告§4、§6、§10；CURRENT §1—§2 | 专项范围以外的全平台R-05仍未验收 | 否 | 只继承H-17原专项证据，不扩大为全平台权限PASS |
| H-18真实空间数据 | PASS_WITH_LIMITATIONS | H2报告§5、§9—§11；B3施工图§10.9.3；Supabase当前数据计数 | historical_space_claims=0、关联证据=0、spatial_applicable_evidence=0；PostGIS未安装 | 否，阻断高级空间子能力 | 仅按B3基础范围实施空态/缺失/UNKNOWN/安全降级；S1—S5分别满足证据和权利门后再开放 |
| Agent Runtime、唯一Host及Receipt | HOLD | B3施工图G-04/G-05、M5-02；阶段B总报告§B5.6；.env.example | H-07/H-11仍HOLD/NOT_IMPLEMENTED；真实Runtime事件、Receipt、Checkpoint、撤权/恢复和独立授权证据不足 | 否，阻断STC-01/05相关真实运行验收 | 先完成静态壳与适配边界；真实Runtime接线须取得专业授权并完成真实事件/权限/恢复测试 |
| 模型、Provider、工具权限及费用 | NOT_VERIFIED | .env.example；TASK_EXECUTION_PROTOCOL §5；B4 §13.6 | 仓库只提供配置占位；Vercel Preview存在环境变量元数据，但本轮未解密、未验证Provider调用或费用Receipt | 否，阻断相应真实Agent/Provider能力 | 按每个Provider、模型、工具和费用授权单独验证；禁止把变量存在当作运行PASS |
| GitHub CI与Actions Runner | PASS_WITH_LIMITATIONS | main CI run 47289220858/job步骤；.github/workflows/ci.yml | 当前CI成功，但Playwright仅做spec list，不启动浏览器；数据库Fixture仅静态preflight；无Provider/真实Agent测试 | 否，阻断未覆盖的验收项目 | CI作为代码质量证据；DB/HTTP/Browser/Provider/Agent必须由独立环境测试 |
| 生产部署隔离 | PASS_WITH_LIMITATIONS | vercel.json；Vercel项目/部署只读信息；.github/workflows | vercel.json声明git.deploymentEnabled=false；可见main生产目标最新部署为CANCELED，项目live=false；未发现CI部署工作流 | 否 | 维持隔离；STC-00仍需现场确认部署钩子、Production/Preview目标及回滚权限 |
| Vercel项目与环境变量 | PASS_WITH_LIMITATIONS | Vercel Git deployment context、项目详情、变量元数据 | 同一仓库关联两个Vercel项目；环境变量包含Preview凭据项，部分元数据有securityIssues标记；未解密任何值，也未验证运行目标 | 否，部署/凭据局部限制 | Owner/Security核对唯一正式项目、环境范围和变量可见性；不得在报告或仓库记录密钥 |
| 本地工具与仓库交接 | PASS_WITH_LIMITATIONS | canonical Skill v0.2.1、task-tool-environment-map.json、HOST_ACCEPTANCE.md、CodeBuddy loader | CodeBuddy有项目loader；Codex/CodeBuddy均要求宿主实测；QODER CN、TRAE未登记宿主适配/验收记录；本轮无法运行用户本机工具 | 否，阻断具体宿主启用 | 所选宿主必须先做独立host acceptance；未知宿主按unknown人工读取canonical Skill，不宣称已加载 |
| 本地数据库/开发环境复现 | NOT_VERIFIED | .env.example、supabase目录清单、CI配置 | .env.example指向本地54322；supabase目录有migrations/rls-draft/rollback，但未发现supabase/config.toml；本轮未启动本地PG、Storage或浏览器 | 否，阻断依赖本地服务的验证 | STC-00记录本机Node/pnpm/PG/Storage/Browser版本、启动方式、端口和清理/恢复命令 |
| GitHub main写入与保护 | PASS_WITH_LIMITATIONS | GitHub repo metadata、main分支、rulesets查询 | 当前连接具备push权限，rulesets查询为空；branch protection读取返回403，故保护规则状态NOT_VERIFIED | 否，需宿主确认 | 严格遵循单main、写前HEAD对账和CAS；本地工具不得并发写入，分支保护由Owner另行核实 |
| MAB-ENG-01历史交接 | PASS | AGENTS §3；PLAN §0.4；AUTHORITY_INDEX §7 | 仓库内文件是2026-11-02历史快照，不是当前任务书或独立权威 | 否 | 不依赖ChatGPT历史对话或旧资料库副本；当前以main权威文档为准 |
| H-16及全平台浏览器/无障碍 | NOT_VERIFIED | B3施工图§5、§7.3；B4 §13.4；B5 §B5.6 | H-16 NOT_RUN；当前CI不启动真实浏览器 | 否，阻断相应STC验收及STC-06最终准出 | 按精确构建完成多视口、键盘、读屏、触控和reduced-motion真实回归 |

### 2.1 整体阻断、局部阻断与可施工事项

**阶段C整体启动阻断：**
1. 阶段B唯一总报告V1.1尚未Owner正式签署。
2. 阶段C独立启动授权尚未取得。

**只阻断对应STC任务/功能的局部条件：**
- 数据库10张业务表RLS未启用、9项critical Advisor；影响相关Studio/Admin/发布/个人数据/EXP能力。
- H-07/H-11真实Agent Runtime、唯一Host事件和Receipt链未完成；影响STC-01/05的真实运行验收。
- H-03—H-05/API-081/watch_sessions/playhead未闭合；影响STC-03进度以及STC-04/05相关消费接线。
- W-04 rights/Storage真实代理验证未完成；影响STC-03媒资能力。
- H-09/H-10/H-14等个人数据授权、Owner-only、Grant/RLS门未关闭；影响STC-04/05个人数据能力。
- H-12 EXP对象持久化与逐边证据、H-13 Admin治理对象未实现；影响STC-05/02相应Mapping。
- H-18真实数据缺失；只限制高级空间能力，不限制B3已明确的基础空态/缺失/未知状态与安全降级。
- H-16、R-01—R-13未运行；影响相应批次验收及STC-06，不得以CI绿灯替代。

**可在阶段C按明确边界推进的事项（必须先满足阶段B签署、阶段C授权及STC-00）：**
- STC-01中不依赖Runtime真实事件的根壳、导航、Token和响应式基础准备。
- STC-02/03/04/05中已具备独立合同和权限条件的纯呈现、空态、静态结构或不共享写入的独立单元。
- STC-05 HOME/EXP自身能力可按V1.52独立Mapping依赖推进，不必等待STC-02—STC-04整体验收。
- H-18基础范围可施工；高级空间能力仍保持条件关闭。

以上“可推进”不构成当前授权，不允许在阶段C授权前提前实施。

## 3. STC-00—STC-06逐项合理性复核

| STC任务 | 原计划定位 | 合理性结论 | 发现的问题 | 必要修订 | 是否影响启动 |
|---|---|---|---|---|---|
| STC-00 | 阶段准入、授权、范围和施工基线冻结，不实施业务代码 | 定位正确，是必要的总闸门；准入/准出、授权、环境、费用、权利和回滚要求基本完整 | 没有把“本地执行宿主通过独立验收”写成明确准出项；本机环境不能由ChatGPT连接器代证 | V1.53建议增加工具无关宿主验收：宿主/版本、canonical文件读取、仓库根目录与main HEAD、权限、Node/pnpm、测试命令、凭据隔离、写入/回滚能力及失败状态 | 当前整体启动仍被B5签署/授权阻断 |
| STC-01 | 全局体验底座与唯一墨痕宿主 | 合理；作为STC-02—STC-05共同底座正确 | H-07/H-11的Runtime事件、Receipt/Checkpoint和真实权限链未就绪；不能把Host视觉壳完成当作Host真实运行验收 | 不改批次定位；将静态壳/适配器与真实Runtime接线按Mapping分段记录，真实事件未通过不得TASK_ACCEPTED | 局部P1，不改变整体阶段门 |
| STC-02 | Studio生产体验与Admin治理 | 合理；Studio生产链和Admin治理同批可减少重复对象/权限模型 | H-01/H-02/H-06/H-08/H-09/H-13等仍有HOLD；10张业务表RLS风险中部分落在Studio/Publication/Control域；真实同一作品链未验收 | 不重构任务；按S/A/M5 Mapping拆原子单元，逐表核Owner/Project/Reviewer/Gate/Schema/RLS，先处理安全硬门 | 局部P1 |
| STC-03 | WATCH合法消费、精确Revision、媒资权利和观看进度 | 主依赖STC-02→STC-03正确；消费端必须等待合法发布链 | H-03—H-05阻断进度正向路径；W-04 rights/Storage未验证；storage.objects虽启用RLS但无policy，真实服务端代理未验证 | 保留任务顺序；将W-01策展/基础展示与W-02/W-03进度、W-04媒资权利分别按条件验收，不得把空态测试当正向通过 | 局部P1 |
| STC-04 | Personal Space与私有数据服务 | V1.52解除循环依赖的方向正确；个人数据Owner/Grant是独立核心能力，不应等待EXP先产生个人化状态 | H-09/H-10/H-14/H-15及P-02 Grant/RLS证据仍有HOLD；WATCH进度消费仍需等待STC-03对应能力 | 保留V1.52；明确独立个人数据服务与WATCH/EXP消费接线分别验收，未就绪接线保持HOLD/DEFER | 局部P1 |
| STC-05 | HOME/EXP自身能力建设及跨工作面协作接线 | V1.52拆成两条内部工作流正确；X-01证据规则→X-02对象/事件模型→X-01运行接线合理；逐端点准入合理 | H-12/H-13/H-18及H-07/H-11仍限制对应能力；B4旧依赖图未同步V1.52 | 保留双工作流，不增正式任务编号；以V1.52覆盖B4 §13.3/§13.5旧依赖边，按Mapping逐条验收 | 局部P1/P2 |
| STC-06 | 全平台集成、R-01—R-13回归、最终验收和Owner签收 | 完整且应保持唯一全平台关闭门；状态分层TASK_IMPLEMENTED/TASK_ACCEPTED/INTEGRATION_ACCEPTED/FINAL_ACCEPTANCE_PASS/OWNER_ACCEPTED正确 | 当前R-01—R-13均未执行，H-16未运行，持久非生产环境、Provider/Agent真实运行未验证 | 不拆分或增加正式任务；按R-01—R-13逐项保留证据，未运行项不计PASS，Owner在真实产品中签收 | 不影响阶段C当前启动门；是最终关闭的硬门 |

### 3.1 任务范围与40项Mapping覆盖

B4 §13.2已将40项B3 Mapping全部归入STC-01—STC-05主批次/关联批次，STC-00为准入门禁引用，STC-06为全量集成验收引用，不重复创建施工单元：

- G-01—G-07：7项
- H-01—H-02：2项
- X-01—X-04：4项
- S-01—S-04：4项
- A-01—A-04：4项
- P-01—P-03：3项
- W-01—W-05：5项
- C-01—C-06：6项
- M5-01—M5-03：3项
- AUTH-01—AUTH-02：2项

合计40/40。未发现Mapping遗漏、重复编号或需要恢复旧C0—C6任务编号的问题。C-01—C-06作为B3稳定Mapping ID继续有效，但不是阶段C任务编号。

### 3.2 每项任务准入/准出标准

STC-00—STC-06均已写明目标、输入/前置/授权、执行任务、禁止事项、交付物/证据、准出条件、失败/阻塞/回滚和后续关系。整体已达到“可按Mapping拆解为执行单元”的计划深度。

仍需补强的不是再增加一套任务编号，而是两项操作性要求：
1. STC-00增加宿主级实际验收，不仅核对仓库是否有Skill文件。
2. 每个STC执行单元在写入前记录文件/Schema/接口所有权及共享写入锁定；发生并行时必须先确认无共享写入冲突。

## 4. 任务依赖关系及循环依赖核验

### 4.1 V1.52依赖判断

V1.52的修订方向合理，准确区分了批次级主链和批次内部可并行单元：

- 阶段B Owner签署 → Owner阶段C独立授权 → STC-00 → STC-01。
- STC-01验收后，STC-02、STC-03、STC-04及STC-05的HOME/EXP自身能力按各自Mapping和授权条件推进。
- STC-02→STC-03生产发布/消费依赖保持不变。
- STC-04个人数据核心能力不再依赖STC-05先产出EXP个人化状态；WATCH进度接入仍等待STC-03对应能力。
- STC-05跨工作面接线按源端、目标端、对象/Revision、授权及专业合同逐条准入。
- STC-06等待本轮获准的STC-01—STC-05范围分别验收后，执行唯一全平台集成和最终验收。

### 4.2 STC-04与STC-05循环依赖

<badge color="success">已解除</badge>

STC-04负责个人数据Owner、PersonalDataGrant唯一授权语义、私有数据服务和个人空间核心行为；STC-05负责HOME/EXP能力及发现/探索状态。只有在用户明确确认、Grant有效、两端服务就绪后，STC-05的状态才可接入STC-04。这是消费关系，不再是STC-04自身建设前置。

### 4.3 STC-05内部顺序

X-01先冻结逐边证据字段、来源/Revision绑定、资格与UNKNOWN规则；X-02再建设Candidate/Focus/Claim/Source/Trail/Branch/Transition/Checkpoint对象和事件模型；最后X-01完成运行时读取、校验和呈现。该顺序是对象语义依赖，不构成任务循环。

### 4.4 B4历史依赖图的版本边界

阶段B总报告V1.1 §13.3/§13.5仍保留V1.51之前的串行图示和部分旧阻塞关系；§13.6仍写PLAN V1.51。它们是B4形成时的历史记录，不得覆盖当前PLAN V1.52。B4的40项Mapping归属及R-01—R-13回归矩阵仍有效；只对依赖顺序、并行条件和STC-04/05循环关系以V1.52为准。本轮不重做或改写B4/B5成果。

## 5. 本地编程工具交付条件

### 5.1 当前仓库可提供的统一交接材料

- 唯一工程基线：GitHub main；当前计划PLAN V1.52。
- 根级权威入口：AGENTS、PLAN、CURRENT、AUTHORITY_INDEX、TASK_EXECUTION_PROTOCOL。
- 唯一设计/技术依据：MHKA-00—05、MHKA-02授权的唯一体验下位合同及适用专业合同。
- 唯一工程Mapping/施工图：40项B3 Mapping及B3施工图V1.4。
- 阶段C任务与回归：STC-00—STC-06、R-01—R-13。
- 执行Skill：`.agents/skills/mohen-dev-continuation/SKILL.md` v0.2.1；环境映射：`references/task-tool-environment-map.json`。
- CodeBuddy loader：`.codebuddy/skills/mohen-dev-continuation/SKILL.md`，要求回读canonical Skill；Codex/CodeBuddy宿主均有独立HOST_ACCEPTANCE流程。
- 工程交接纪律：单main、精确SHA、写前对账、CI精确回读、未运行如实标记、禁止把CI绿灯当作生产/真实运行通过。

以上材料足以让新执行工具从仓库恢复工程权威和任务上下文，不需要依赖ChatGPT历史对话、个人资料库或未归档附件。MAB-ENG-01仅为历史交接快照，不是当前任务书。

### 5.2 工具支持状态

| 工具 | 仓库支持状态 | 本轮是否实机验证 | 结论 |
|---|---|---|---|
| Codex | canonical Skill与HOST_ACCEPTANCE有专门流程 | 否 | HOST_NOT_RUN；不能仅凭文件存在宣称可执行 |
| CodeBuddy | 项目loader存在，指向同一canonical Skill和环境映射 | 否 | HOST_NOT_RUN；需在本机确认/skills、读取Skill、doctor/static及实际权限 |
| QODER CN | 未发现仓库专用loader或host acceptance记录 | 否 | NOT_VERIFIED；按unknown宿主人工读取权威文件和Skill，不推定原生加载 |
| TRAE | 未发现仓库专用loader或host acceptance记录 | 否 | NOT_VERIFIED；按unknown宿主人工读取权威文件和Skill，不推定原生加载 |
| ChatGPT GitHub连接器 | 可读取main、写入文档并查询CI | 当前会话已验证 | 仅连接器能力，不是本地Shell、数据库或浏览器宿主验证 |

### 5.3 工具无关的最低交接验收

无论最终选择QODER CN、TRAE、CodeBuddy或其他工具，开始任何STC施工前均应记录：

1. 工具名称、版本、宿主版本和仓库本地路径；
2. 是否从main最新HEAD启动，是否存在未提交/未推送改动；
3. 是否读取完整AGENTS、PLAN、AUTHORITY_INDEX、TASK_EXECUTION_PROTOCOL及本任务原始权威输入；
4. 是否能运行Node/pnpm及任务允许的测试命令；
5. 是否能读取CI结果、检查精确commit并安全提交/推送main；
6. 是否具备当前任务所需的DB/Browser/Storage/Provider权限；无权限必须DEFERRED_ENV；
7. 是否能证明密钥不进入对话、代码、日志和仓库；
8. 是否完成写入冲突、生产发布、数据库变更和权限升级的负向约束检查；
9. 是否指定唯一main写入方，禁止多工具并行写入；
10. 工具切换时交接精确SHA、未完成任务、测试结果、HOLD和恢复点。

本轮无法在Owner本机执行上述宿主验收，因此这些条件均不宣称已通过。

## 6. P0—P3问题与责任

| ID | 级别 | 问题 | 影响 | 责任 | 关闭/处理条件 |
|---|---|---|---|---|---|
| P0-01 | P0 | 阶段B未Owner签署，阶段C无独立授权 | 阶段C整体不可启动 | Owner | 正式签署阶段B V1.1；另行授权阶段C及本轮范围 |
| P1-01 | P1 | 10张业务表RLS未启用，9张已有策略未生效；安全Advisor报9项critical | 相关Studio/Admin/Publication/个人数据功能不得直接启用 | Security/DB及对应业务Owner | 逐表确定Owner/Project/角色策略，获批最小GRANT/RLS变更，隔离PG/HTTP正反、撤权验证 |
| P1-02 | P1 | H-07/H-11唯一Host/Runtime事件链未完成 | STC-01/05真实Host/Receipt/Checkpoint验收受阻 | Global Experience、Agent Runtime Owner | 真实事件、Receipt、Checkpoint、幂等、撤权、降级、恢复和独立授权证据 |
| P1-03 | P1 | H-03—H-05/API-081/watch_sessions/playhead未闭合 | STC-03进度及STC-04/05消费受阻 | WATCH/API、Persistence、Security Owner | 精确Revision、单位/章节映射、迁移账、RLS、跨用户正反测试 |
| P1-04 | P1 | W-04 rights/Storage逐请求代理未验证 | STC-03媒资消费受阻 | WATCH/KALC/Security Owner | 私有媒资HTTP代理、原件Hash、rights、撤权、缓存失效证据 |
| P1-05 | P1 | H-09/H-10/H-14个人数据与跨Owner授权未闭合 | STC-04/05私有数据读写、导出、Agent读取受阻 | Identity/Security/Persistence/Personal Space Owner | Owner-only默认拒绝、Grant唯一真源、RLS正反、撤回和审计 |
| P1-06 | P1 | H-12/H-13 EXP对象/事件和Admin治理对象未完整实现 | STC-05/02对应Mapping受阻 | EXP/Agent Runtime、Admin/Governance Owner | 真实对象真源、状态迁移、用户确认、Receipt/审计、恢复和角色正反测试 |
| P1-07 | P1 | H-18真实空间数据/专业证据为0，PostGIS未安装 | 仅阻断高级空间能力 | EXP/Knowledge/Data/API/Persistence/Security Owner | 真实来源/权利、主张关联、空间适用性、方法/精度/不确定性及生产正向验证；PostGIS另行评估授权 |
| P1-08 | P1 | H-16及R-01—R-13尚未执行 | 阻断对应批次验收及STC-06最终关闭 | Frontend/QA及各专业Owner | 精确构建下真实浏览器、PG/HTTP/Storage/Provider/Agent及全链回归 |
| P2-01 | P2 | B4 §13.3/§13.5及§13.6仍保留旧依赖图/PLAN V1.51引用 | 不同执行工具可能错误采用旧串行顺序 | MAB文档维护责任 | AUTHORITY_INDEX明确V1.52覆盖范围；后续交接只引用当前PLAN |
| P2-02 | P2 | QODER CN、TRAE未纳入host acceptance映射 | 无法证明这些宿主正确加载规范、运行测试和安全写入 | 工程执行宿主/Owner | 采用工具无关验收清单，记录宿主版本、canonical读取、命令、权限、SHA和负向测试 |
| P2-03 | P2 | 本地Supabase启动配置/本机PG、Storage、Browser尚未复现 | 本地工具切换时可能出现环境差异 | Platform/Infra | STC-00记录本地环境启动、版本、凭据注入、清理和回滚步骤 |
| P2-04 | P2 | Vercel存在两个关联同仓项目；变量元数据含安全提示；main分支保护读取受限 | 部署目标/凭据/保护状态存在操作歧义 | Platform/Infra、Security、Owner | 确认唯一正式部署项目、环境变量范围、保护规则和回滚权限 |
| P3-01 | P3 | 20项mutable search_path warning及非关键治理告警 | 维护性和纵深防御优化 | Security/DB | 只对被本轮STC实际修改或调用的函数逐项评估；不做无关全仓重构 |

### 6.1 是否需要Owner决策

当前必须由Owner决策：
1. 是否正式签署阶段B唯一总报告V1.1，并接受B1/B2限制、H-18和B5 §B5.6所列未决事项；
2. 签署后是否另行授权阶段C，以及授权范围是否先限定STC-00/01或扩大到其他批次；
3. 后续若选用QODER CN或TRAE，是否接受其按unknown宿主流程完成独立验收后再接入单main施工。

当前不要求Owner立即裁决：
- 不要求为H-18高级空间能力补造数据或安装PostGIS；
- 不要求为D-01—D-03解除DEFER；
- 不要求现在授权生产DB/Storage/RLS/GRANT/Agent Runtime或Provider变更；
- 不要求重做PDW、B3、B4或B5。

## 7. PLAN V1.52修订建议

**结论：V1.52的核心施工组织合理，不需要重构STC-00—STC-06，也不需要恢复旧C0—C6。建议PLAN V1.53只做一次小范围补强，不改变任务编号、40项Mapping、R-01—R-13或批次主依赖。**

建议仅补充：

1. **STC-00宿主验收准出项：** 将工具无关的本地宿主验收纳入环境冻结，明确Codex/CodeBuddy专门流程和QODER CN/TRAE/其他unknown宿主的人工canonical读取流程；记录宿主版本、仓库HEAD、工具权限、测试能力、密钥隔离、单main写入与回滚能力。未通过时只阻断该宿主接手，不把宿主差异升级为全平台架构阻断。
2. **V1.52依赖覆盖声明：** 明确阶段B总报告§13.3/§13.5旧依赖图只作B4形成时历史记录，当前STC依赖唯一以PLAN V1.52 §7.2为准；40项Mapping和R-01—R-13仍按B4/B5继承，不重做。

第2项可先通过AUTHORITY_INDEX的导航说明解决，不必修改B4/B5成果正文。若Owner不希望再升级PLAN版本，也可将第1项作为STC-00执行验收附件/记录要求，但必须在STC-00正式启动前完成Owner认可。**本报告未经另行授权，不修改PLAN V1.52。**

## 8. 阶段C最终准入判断

| 判断项 | 结果 |
|---|---|
| 阶段B Owner正式签署 | 未满足 |
| 阶段C独立授权 | 未满足 |
| STC-00当前是否可启动 | 不可启动 |
| STC-01—STC-05计划结构 | 基本合理，存在明确局部条件门 |
| STC-06全平台最终验收设计 | 完整，实际测试尚未执行 |
| 40项Mapping覆盖 | 40/40 |
| R-01—R-13计划覆盖 | 13/13，实际执行NOT_RUN |
| 本地工具无关交接 | 仓库依据基本充分，QODER CN/TRAE宿主能力NOT_VERIFIED |
| 是否修改PLAN/代码/数据库/权限/Runtime | 否 |

**最终状态：`NOT_READY`。**

阶段C整体不能启动的直接原因是阶段B未签署和阶段C未授权。RLS、Runtime、WATCH权利、个人数据和真实空间等问题分别阻断对应STC任务或功能，不应被夸大为所有批次永远不能开始；但在相应专业门关闭前，不能降低安全要求或把静态完成当作真实能力验收。

## 9. 审查边界与未执行事项

本轮仅进行只读审查及文档交付。未启动STC-00—STC-06；未修改业务代码、API、Schema、Migration、RLS、GRANT、权限、Agent Runtime、CI配置或部署；未运行R-01—R-13；未运行本地QODER CN、TRAE、CodeBuddy或Codex宿主验收；未解密或输出任何环境变量值；未修改PDW、40项Mapping、B3/B4/B5成果或PLAN V1.52。

本报告中的Supabase目录、RLS/GRANT、扩展、Migration和数据计数均为当前云端只读查询结果；本轮未执行任何数据库写入。

---

**报告用途：** 提交Owner审核阶段C启动准入事实和STC施工计划合理性；不构成阶段C施工授权。
