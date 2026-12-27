# MoHen｜软件安全、身份与专业签发权限合同（B0.5原架构定点整合与单人运作原则）

> 2026-10-31：随Owner批准的K3本地施工接入的技术设计要求；本文设计状态和历史源码证据不等于当前运行准出。首批工程范围、已测结果及剩余HOLD见 `tasks/results/K3_C1_LOCAL_CONSTRUCTION_20261031.md`。MHKA与生产权限未激活（2026-10-31历史状态）。2026-12-02状态澄清：MHKA-00至05现为当前设计权威；本合同仍为DESIGN_CANDIDATE_NOT_APPLIED，生产权限与数据库策略仍未激活。

> `status: DESIGN_CANDIDATE_NOT_APPLIED` · `owner: MHKA-05`，治理职责依MHKA-00、知识权利依MHKA-03、执行分责依MHKA-04。
 > 2026-12-21 B0.5：前置落实MHKA-00 §1.1单人运作最高原则，新增§14.3.2明确MAB项目内部AI辅助技术复核与Owner最终验收边界；不改变G0—G5专业Gate独立签发。
> 2026-12-20 B0.4：将此前独立§15中仍有效的身份/资格生命周期、审批主体与人机责任内容吸收到既有§12、§14；删除平行§15。§12承担Principal/Account/ProductLevel、Membership与授权上下文语义；§14承担项目Owner/管理授权、Reviewer/Gate资格、审核发布职责及完整Actor责任链。
> 2026-12-20定点补充：在既有§14.3新增§14.3.1，承接Owner正式决策中的同一Account连续普通审批节点去重规则；该规则不扩大授权、不合并独立Reviewer/Gate/双人控制。

**现行内容资格有效性（Owner 2026-12-10；B3 §19.15.8；A18-W1归位）：** G0—G5的已签内容资格不因历史`valid_until`墙钟值到点一律失效。资格效力取决于独立决定、当前有效投影、实际Artifact精确Revision/内容指纹、上游依赖快照、对象范围/用途/消费者、来源及逐动作权利、有效策略版本与真实撤权状态。长期资格须有明确依据和复审条件；保留原时间、签发身份与审计记录，不批量重签、回填或改写legacy_untrusted。**当前签发/重签/实际操作授权**另按ReviewerBinding/Credential、有效Grant、Session、实际权利/执行授权期限明确校验；过期或撤回不得新签发、派发或扩大访问，已签内容资格是否仍合法按前述内容绑定及真实授权撤回/主体/策略条件判断，不能因历史签发时间到点就推断全部成果失效。真实来源许可/业务范围的时段限制照常生效。目标消费者必须独立匹配当前consumer/purpose/scope；producer、visual_stage、agent、watch等不得互借资格。

此前K3历史示例中的“过期G5/旧PASS”负例统一按上述现行语义解释；仍须对真实Token、Grant、ReviewCredential、来源许可及适用时段执行原有期限/撤权负例。本补充不改变现行PersonalDataGrant时效、账户会话或专业签发人员准入规定。

## 1. 身份与上下文

**单人运作最高原则（继承MHKA-00 §1.1）：** 当前墨痕以Owner一名真实自然人长期经营为默认前提；同一Principal/真实账户可兼任多个身份、ManagementRole与Position，岗位及其GovernanceGrant必须分别配置、审计和撤回。不得要求增加虚构自然人、第二账户或把管理身份压缩为一种。每次鉴权仍基于当前活跃角色、Grant、项目/对象、动作、用途和时点。单人运作不豁免作品作者自审限制、利益冲突、G0—G5专业Gate及适用法律/合同明确要求的双人/外部专业控制；MAB项目内部技术复核按AI辅助复核+Owner最终验收规则，不伪装自然人Reviewer。

访问判断至少包括：认证用户/服务、活跃角色、项目、对象及其Owner、操作、用途和时点、来源/素材权利、目标消费者、数据认识/资格状态。多角色同一人每次按当前活动角色审计，不允许Owner或运营者身份直接绕过专业Gate。禁止靠前端隐藏按钮或仓库README判断授权成功。

## 2. 最小操作分权（目标义务，不表示真实数据库策略已经配置）

| 主体/上下文 | 允许动作 | 必须拒绝 |
|---|---|---|
| Creator/Studio | 自己项目内合法来源与L0—L4研究读取、作品/草稿/任务处理 | 直接写正式L Truth、独立G PASS、公开无权图片 |
| Production Stage Owner | 自己D阶段候选与证据、合法交接申请 | 给自己签G PASS、写其他阶段Truth |
| 独立 G Reviewer | 按专业政策签自己的G决定/追加审计 | 擅自改生产候选史实、超越G0权利 |
| Operator | 有权审核/发布作品、管理已授权运营资产 | 用运营审核代替G或越权读取用户私密资料 |
| Public WATCH/EXP | 当前可公开作品与指定G5知识分面 | 内部研究表、私有草稿、失效缓存 |
| 工程维护者 | Owner明确授权的限时维护、备份及测试 | 无授权变更生产数据/G资格/发布权限 |

## 3. SEC-01真实阻断

K0-G只读事实发现 `public.imported_materials` 未启用RLS，anon/auth具SELECT/INSERT/UPDATE数据库权限。**不得**因为当时无数据或应用层有Guard而销项。工程恢复后：先核实际Data API暴露、合法导入调用、所有权字段/服务账号角色，再设计最小GRANT/RLS策略，验证匿名/未授权/跨账号的查改删拒绝及正常用户导入成功，并准备失败回退。任何SQL修复均需要独立工程授权和实际测试。

## 4. Gate和生产写入信任边界

当前生产Adapter直接写 `control.gate_audits`，与新版独立Gate目标冲突。保留原Orchestrator与Stage执行器，只允许Producer提交候选、证据和签发请求；真正决定写入要由具有单独身份/权限的Reviewer服务实现，并验证旧Adapter不能通过数据库超级用户连接伪造签发；资格审计只追加，旧PASS不能按当前规则静默复活。

## 5. 许可、撤权与缓存

对图像展示、文本引述、模型复刻/发送、下载和空间再现分别审查用途；撤权先停止非法消费，不等新的G5 PASS。未受影响的有效分面允许继续消费，但必须有依赖闭包证明。Studio内部研究读许可不授予公众缓存再利用权。外部模型与专业工具的传输必须按来源权利/预算/隐私审计。

## 6. 未来机器验证门

- 权限矩阵：匿名、member、creator、operator、G reviewer、Producer、工程维护服务，覆盖本人与其他用户对象。
- 数据库角色：实际GRANT、RLS、service role和数据API到真实query的链路；不止路由mock。
- 资格：独立签发/拒绝/撤权/超时/权限篡改/并发、审计不可覆盖。
- 作品：投稿→运营审核→专业资产资格→发布→撤权→缓存失效的纵向回归。
- 运行：秘钥、日志脱敏、云端Schema及备份/恢复，均须固定环境、提交与回执。

**生效边界：** K3文件只描述需实施/验证的合同，不能改变当前Supabase、Vercel、GitHub或真实Gate权限。


## K3定向补充：跨域签发与数据库防线

`layer1-adapters.mjs/writeGate()`与`governance-gate.ts/writeGovernanceGate()`均可向`control.gate_audits`写PASS并更新current_valid；此事实与`producer_may_self_qualify=false`冲突。独立Gate目标：生产者仅写候选和证据；专业Reviewer单独权限在校验对象修订、purpose、consumer、依赖、时效后签发不可变裁决；当前有效投影独立事务重建，原裁决审计不可被生产/运营改写。作品Reviewer`signWorkPublication`不等于G0—G5。

Studio写入时，对work_id路由guard之外，应对plan_id与work_id、Owner及同项目在事务内交叉验证；Operator跨作品改稿不得由笼统`canAccess`自动授权；CAS必须由数据库唯一性/原子条件写保证而非“先读最大版本再INSERT”。

物理验收前置：逐条列出Supabase schema、GRANT、RLS、security definer、服务密钥运行路径、违规角色SQL负例、历史资格撤权和恢复测试。`SEC-01`不得撤销，也不得把历史PASS自动升级。


## 7. K3可迁移的数据库权限设计条款（须基于环境预检执行，禁止直接运行）

### 7.1 既有表优先与角色负面授权
- 源文件 `supabase/migrations/202610160300_six_stage_gate_audits.sql` 已定义 `control.gate_audits` 六门、`source.read_runs/read_units/read_quality_checks/read_handoffs` 等对象。**不得为 K3 另建六阶段副本表**。新增列只在实际表 `information_schema`/`pg_catalog` 检查无同义列、无历史冲突后提出。
- 生产运行连接身份不得拥有 `UPDATE/DELETE control.gate_audits` 或直接 `INSERT result='PASS'` 的权限；运营服务也不得拥有此权限。即使服务端调用 PostgreSQL 特权角色，必须拆分连接凭证/能力，不允许靠应用层 `if` 检查实现独立性。
- 独立 Reviewer 签发应经最小权限的受控事务入口：先验证 `reviewer` 的有效专业签发权，再核对 `(gate, artifact type/id/revision, purpose namespace/code/version, allowed scope, consumer, dependency_snapshot, rule_version, effective_at)`，然后记录不可变裁决事件并更新可重建的当前投影。单数据库事务防并发重复PASS；多次签发保留不同 decision_ref 和先后关系。
- 操作审核（`approved/rejected`）与G0—G5资格（`PASS/HOLD/REJECT/REVOKED/UNASSESSED`）不共用授予/撤权方法。发布策略必须同时满足作品审查和实际知识资产资格/权利约束。

### 7.2 DB 授权预检的机器可验清单
未来授权施工前，使用只读SQL获取 `pg_roles`, `pg_auth_members`, `pg_class.relrowsecurity`, `pg_policies`, `information_schema.role_table_grants`, `pg_proc.prosecdef`, 以及各表实际列、约束、视图依赖与行数；结果需留受控校验回执，**不可将开发/历史迁移当作生产现实**。

| 测试ID | 身份与操作 | 期待结果 |
|---|---|---|
| SEC-GATE-01 | Producer直接 INSERT PASS / UPDATE current_valid / DELETE gate_audits | 全部拒绝，不能靠有权服务账号代写绕行 |
| SEC-GATE-02 | Operator以作品审核结果请求G5 PASS | 拒绝；作品审核结果保持独立 |
| SEC-GATE-03 | 有效独立Reviewer签发同 revision/purpose/scope/consumer | 一次事务产不可变裁决、合法投影及可追溯审计 |
| SEC-GATE-04 | 并发签发与撤权竞态 | 序列化或显式冲突，撤权后旧缓存不可恢复 |
| SEC-GATE-05 | 历史无Reviewer/无purpose版本的旧PASS | 不自动升级为新合法PASS |
| SEC-RLS-01 | anon/authenticated跨账号访问 imported_materials | 不得读取/改动未授权行；合法导入不受误伤 |
| SEC-RLS-02 | 浏览器直接触发服务角色能力 | 拒绝，服务密钥永不进入客户端 |

### 7.3 DDL候选准入门
1. 确认现有 `gate_audits` 的 PK、FK、约束、purpose text、supersedes_id、`current_valid` 和线上真实行量；历史记录、run_id 引用不可随意重建。
2. 不在原审计表覆盖裁决实体；若历史表既充当不可变日志又充当当前投影，则**先设计兼容迁移及过渡视图/投影**，切换后才能收紧 UPDATE 权限。不得直接执行 `DROP VIEW ... CASCADE` 等可能影响运行消费者的旧迁移脚本。
3. `public.imported_materials` RLS 和 GRANT 必须提供真实调用角色、所有权列及现有导入方式；未检出合法业务链时禁止凭空应用 RLS 模板。
4. 数据量、索引影响、事务回滚、视图消费者、生产密钥与历史审计保全未知时，本K3只能签发**设计上的安全不变量**，不得声称已经形成可直接执行生产库的完整DDL。

**状态：** `K3_SECURITY_DESIGN_BOUNDARY_DEFINED / PHYSICAL_DDL_NOT_CERTIFIED`; `SEC-01=HOLD`。本章提供未来工程入门验收门，不授权实际SQL执行。

## 8. K3公众消费与作品发布：源码实证的新阻断（2026-10-31）

固定只读提交 `759dbbd0c206c4acfe2ebdc3e94aa556528b330c`；以下是源码直接证实的实现事实，非推断线上数据已经泄漏。

1. **API-023 `/api/public/evidence/:id`** (`route.ts` blob `4daedd91ec207bc291dc7683a0ed768b1b33a17b`)直接通过`queryRows`选择`read_model.evidence_pointers`，只按`evidence_pointer_id`过滤；路由SQL未连接当前G5、消费者、用途/有效期/依赖，也未调用合法消费Guard。现有`read-model-repository.mjs`已具有基于G5 PASS/current_valid的读取骨架，**应复用并补齐**而非另建一个证据仓储；默认公开入口必须拒绝未取得独立合法G5的内容。
2. **API-025—028/030** 均依赖`apps/web/lib/publication.ts/listPublished`。`listPublished()`原SQL仅通过`publication.published_pointers`关联作品/修订后返回，未对所引用知识资产做实时G5/版权/依赖有效性Join。原`checkPublishEligibility()`在发布之前检查「submitted修订 + 至少一个provenanceRefs + 作品Reviewer批准 + 媒体授权」，但从源码中**未见对每一条实际引用的专业G0—G5当前资格核验**。不能把前置作品审查等同专业资格，也不能把曾经发布视为撤权后可继续消费。
3. `publication.ts/publishWork()`在发布成功后异步意义上的`reflowWorkToAssets`失败时仅warn不阻断作品发布。**作品发布与知识资产回流是两类状态**：必须提供独立重试/告警回执，不能把发布成功误报为知识世界已增加一项合格资产。
4. `read-model-bridge.ts`对世界投影、故事种子、证据和时空投影的 SQL 只查`G5 PASS+current_valid+consumer='visual_stage'`和部分`run_id`，缺用途版本、有效期和依赖快照动态校验。该桥的六类读模型、主题run隔离、实际结果与降级返回都应继承，**只补严格资格Guard**；冻结JSON降级结果不能冒充现行资格数据。
5. `getWorkStageStatus()`返回`delegated/researched/directed=true`常量，只用修订数判`revisioned`。这不是真实阶段证明，前端状态轴必须从实际任务/导演/提交/资格事件投影并保留缺数据。不得把静态true当已经完成的研究或导演阶段。

### 安全与消费必需拒绝测试

- `SEC-PUBLIC-01`：取消G5但保留`published_pointer`，公开works详情/节目单/分享/证据不得返回失效资产；仅合法不涉及该资产的作品分面可继续。
- `SEC-PUBLIC-02`：公开evidence_id属于另一consumer/未获用途/过期，API-023返回拒绝或隐藏，绝不直接SELECT并泄漏excerpt。
- `SEC-PUBLIC-03`：作品Reviewer批准但引用史学资格已撤，发布/再次观看必须阻断；保留作品审核历史而不伪造G资格。
- `SEC-PUBLIC-04`：`reflowWorkToAssets`失败时，发布和回流分别报告状态；不得展示假的“知识资产已形成”。
- `SEC-PUBLIC-05`：公共冻结JSON/Bridge降级不允许复活撤销知识/媒体许可，且应在UI明确降级。
- `SEC-PUBLIC-06`：作品进度状态不得固定研究/导演完成，状态只能从可靠事件或实际对象得出。

**K3设计处置：**现有`publication`作品线、作品审核、`published_pointers`和六类read model均`KEEP`；对消费资格Guard、撤权联动、回流记账及进度投影进行`TARGETED_REVISE`，不拆掉已实现的发布系统。真实数据库角色/RLS仍需线上授权工程实测，当前为`TARGET_DESIGN / IMPLEMENTATION_NOT_RUN / FORMAL_EXIT_HOLD`。

## 9. 六阶段权限守卫的已有实现复用核查

原`persistence-contract.mjs`仅允许D阶段写所属业务schema及广义`control`，缺表/操作级隔离；原`check-cross-layer-write-boundary.mjs`验证Schema不越界，但不能否认直接写`control.gate_audits`。未来修订需把`control.production_runs`合法记账与专业资格表写入分别授权，既不取消已有生产进度，也不继续允许Producer自签PASS。`check-gate-enforcement.mjs`已有5级上游负测，须扩充而不重写。

根默认`pnpm guard`使用旧Registry守卫，要求旧数字版本，与六阶段Registry不兼容；目标`repo_target/package.json`只改`guard:registry`脚本指向已存在的六阶段守卫。这个改变不表明现有独立G已恢复安全。


## 9. K3 独立 Gate 事务与迁移的最小执行设计（设计合同，不是可直接上线的 SQL）

**现存字段与不可复用语义**：`control.gate_audits(gate_audit_id,run_id,stage,gate_code,object_type,object_id,result,reason_codes,details,architecture_generation,purpose,allowed_scope,consumer,dependency_snapshot,effective_time,rule_version,supersedes_id,current_valid)`；现有 `purpose text` 不等价于 `{namespace,code,version}`，`object_id` 未携带不可变修订，`current_valid` 是可变投影而非不可变裁决历史。不能只 ADD reviewer 列即宣布合格。

**目标事务的严格分步顺序**（未来在同一个最小权限 `SECURITY DEFINER` 或独立最小授权服务中实现；部署前预检当前 schema/roles）：
1. `BEGIN`；校验数据库签发主体与业务 Reviewer 资格，producer/operator/client 角色直接拒绝；锁定精确资格键 `(gate, artifact_type, artifact_id, revision, purpose_namespace, purpose_code, purpose_version, scope_hash, consumer, dependency_hash)`；签发角色必须与产物实际生产主体分离。
2. 按原 Gate Policy 核实证据、用途和权限；以当前不可变输入修订及依赖快照对比；错误、过期、签发中撤权为 HOLD（不得补默认值）。
3. 追加新裁决事件：`decision_ref` 唯一、`reviewer_id/role`、版本、证据、时效、原先裁决引用齐全；原始事件禁止 UPDATE/DELETE。`result=PASS` 不从 producer 参数直接透传。
4. 同一事务以比较当前决策版本的 CAS 更新单独的当前资格投影；投影只服务消费校验，旧PASS迁入独立历史留存但默认 `legacy_unqualified`。
5. `COMMIT`；失败整事务回滚。Guard 以精确消费者、用途、修订、范围、依赖、有效时点匹配当前资格，不单凭 `PASS+current_valid`。撤权先同步阻断读入口，再独立裁决并重建投影。

**DDL生成约束**：优先复用 `gate_audits` 作为历史映射来源；不可在未确定历史 UPDATE、外键、PK、现有数据库角色与 RLS 情况下直接改成 `append_only`（现有实现仍 UPDATE `current_valid`）。未来 migration 应按扩展→双读/只读校验→受控角色切换→冻结旧写→回归→移除兼容分支的有界序列，不进行历史表 DROP/CASCADE。

**必须有的具体负测**：`GSQL-01` producer INSERT PASS 拒绝；`GSQL-02` producer UPDATE current_valid 拒绝；`GSQL-03` Operator/作品Reviewer申请专业G5拒绝；`GSQL-04` 不匹配修订、用途、消费者、过期、变更依赖各拒绝；`GSQL-05` 并发双签只保留合法最新投影且两个审计均保全；`GSQL-06` 历史PASS无审查者与版本不能晋级；`GSQL-07` 动态撤权后既存 published_pointer 也不能公开旧证据；`GSQL-08` 失败注入在追加裁决与更新投影之间，不出现半签发；`GSQL-09` `public.imported_materials` 匿名/跨用户行访问拒绝，合法导入保持。

**准出分级**：本节是**完整的操作次序与安全不变量目标**，不是生产库 DDL 字段确定证明；在实际 pg_catalog/role grants 未读到前，本节不得生成冒充可执行且安全的迁移 SQL。


## 10. K3-C1｜物理角色与RLS逐主体目标责任矩阵（新增强制合同）

固定依据：`202610070100_data_production_v2_baseline.sql@49d3b9d5`、`202610160300_six_stage_gate_audits.sql@2e5aa5bb3`、`202610292100_imported_materials.sql@b824ee5e`。本节为目标权限**矩阵**而非已经执行的GRANT/RLS。

| 可信DB主体/调用上下文 | `control.production_runs` | `control.gate_audits` 正式裁决 | 当前资格投影 | `public.imported_materials` | 前端合法消费 |
|---|---|---|---|---|---|
| Producer Stage受限凭据 | 创建/更新本run阶段状态 | **无INSERT/UPDATE/DELETE** | 只读合法自身候选及资格 | 无跨Owner权限 | 不得直接对外发布 |
| 独立G Reviewer专用签发入口 | 审核时只读核证 | 原子事务追加合法裁决，禁止修改/删除旧行 | 同事务CAS更新唯一键 | 不借签发读私有用户导入 | 仅返回审查结果 |
| Studio/Creator项目身份 | 自己受托项目任务状态 | 无写权；只读合法结果 | 按项目授权只读 | 自己/合法委托项目读写，其他用户拒绝 | 仅已授权Studio研究读取 |
| Operator/作品Reviewer | 运营作品及审核相关状态 | **无正式资格写权** | 可以核发布资格，但不可签发 | 无通配私有导入读取 | 仅按作品审核/权利发布 |
| Public WATCH/EXP | 不暴露内部run表 | 不暴露内部审计明细 | 服务端经当前合法G5/用途/权利筛选 | **禁止** | 当前已发布、未撤权、匹配consumer的分面 |
| 工程维护者 | 需Owner限时授权与审计 | 不用普通生产凭据授G PASS | 只读/受控迁移，不伪造决定 | 仅备份或合法迁移用途 | 按独立授权 |

**最小权限不变量**：只对Reviewer专用签发过程授最窄`EXECUTE`，调用人身份由可信会话验证；即使存在`SECURITY DEFINER`，也必须审查函数Owner、`search_path`、动态SQL、PUBLIC默认EXECUTE及生产连接是否可以调用。若生产Agent与Reviewer共用可绕过RLS的服务端高权凭据，**不能宣称独立Gate已实现**。物理角色名以真实pg catalog固定，不虚构现存角色。

**SEC-01的源级确定性**：`imported_materials`已有`owner_user_id`且原迁移没有RLS。目标为`ENABLE RLS`并设计`SELECT/INSERT/UPDATE/DELETE`四个操作的Owner/授权项目政策，验证会话主体与`public.users.user_id`的映射、合法服务端导入和历史记录可用性；**不可直接写 `owner_user_id = auth.uid()` 并假定UUID天然相等**。撤销多余anon/auth默认授权之前须确认真正使用PostgREST还是服务器受控DB查询路径。跨用户与匿名负例、正常导入正例、回退脚本均是强制工程门。

**明确缺项**：当前没有生产库可读`pg_catalog`结果，也没有全量数据库角色/服务连接凭证证据，故没有声称RLS已修复或安全DDL可立即上线。K3要补完源码/迁移中可获的静态角色链；只有真实环境的身份和权限差异可以延至工程预检，其他不得无解释延后。


### 10.1 已证实的自建认证与共享数据库凭据冲突（2026-10-31直接源码）

- `supabase/migrations/202610291300_users_auth.sql@f84c7fde2adaf78351f493f3a6292d07adf3c5ac` 定义 `public.users(user_id uuid,roles text[],status text)`，仅对users表启用RLS；**没有证明**已接通Supabase Auth uid/JWT。`apps/web/lib/auth.ts@10186ead382db1d9f14b441e23c69bdfc11a101c` 真实签发的session为自身HMAC payload `{uid,r,exp}`，不是Supabase JWT。
- `apps/web/app/api/studio/materials/import/route.ts@973bc0e81fe4ef22cc9cde9e4705224fcce5c890` 的GET与POST均调用`getSession()`，SQL直接使用`session.uid`筛选/写入`owner_user_id`；无登录401。POST还对授权声明、内容长度、文件格式设有限制；应完整继承此能力而不是新建导入服务。**已证业务层Owner限制，但不等于数据库物理RLS已安全**。
- `packages/data-access/src/index.mjs@d3f8ebc00dd3d3f48d6d8d2770e2e8777dd77193` 根据`MOHEN_DB_DRIVER`在`psql`和`node-pg`间选择，使用`DATABASE_URL`连接；现有读取接口并没有展示按Producer/Reviewer/Studio各自分配专用DB角色的机制。

**K3强制目标裁定**：不可把 `auth.uid()=owner_user_id` 当作当前有效RLS实现。未来必须选择并固定**一种可验证的可信身份传递机制**：推荐由独立服务在验证HMAC会话且核实时效/用户状态后，以最小受限DB角色进入用户作用域；RLS依赖经过DB可信通道认证/绑定的用户身份，而非浏览器可任意SET的GUC。若无法使DB可靠识别`public.users.user_id`，则在真实工程切换前不得开放面向浏览器的直接数据库访问；服务端的`owner_user_id`谓词与独立权限凭证需先作为受控边界并强制跨用户、冒名、权限提升负测。对于专业Gate还必须**真实拆分Producer与Reviewer数据库连接身份**，禁止共用可UPDATE/INSERT资格的`DATABASE_URL`超级权限；任何配置降级必须失败关闭。

**可执行迁移依赖**：先确定各环境 `DATABASE_URL`的实际角色与权限、连接池事务语义、`getSession()`用户状态复查、Supabase Data API是否暴露相关schema，再细化GRANT/RLS和受控签发函数的调用凭证；历史有效数据保留，正常导入链不中断。以上静态事实已定，运行授权与DB角色实测继续`SEC-01_HOLD`。


### 10.2 源码已核的账户禁用与会话即时失效缺口

`public.users.status`在管理Route可以改为`disabled`，但`apps/web/lib/session.ts@8e5b4dcd`只解析HMAC，`apps/web/middleware.ts@99d24fd2`也只验证签名/过期，未发现每次检查当前用户状态；`/api/auth/me@a000eb69`虽读用户`active`，不能证明其它受保护路由也调用它。需按**不可立即撤销既有token的风险**设计：用户/角色失效版本检查，所有敏感API统一实时/受控短缓存复核，审核/发布/签发/管理禁止沿用旧角色声明；关键撤权事件主动失效会话，并对禁用后旧Cookie访问及Operator最后账号并发分别做负测。不能把仅`/auth/me`显示未登录当作全站会话已撤销。


### 10.3 全部既存迁移SQL的权限定义检查（36份，固定提交）

已在固定提交 `759dbbd0c206c4acfe2ebdc3e94aa556528b330c` 逐一读取 `supabase/migrations/`目录列出的**36份SQL文件**，专门检查`GRANT/REVOKE`、角色创建/修改、`CREATE POLICY`、`ENABLE RLS`与`SECURITY DEFINER`的源码定义。本范围**未看到显式GRANT/REVOKE、CREATE/ALTER ROLE或SECURITY DEFINER授权定义**，只看到多处`ENABLE ROW LEVEL SECURITY`和下述两条显式Policy；这只说明**仓库迁移中的静态定义缺口**，不能推断远端DB没有平台默认授权、手动授权或已有策略。不得据此声称线上不安全或安全。

两条已证Policy都在`202610280900_publication_work_revisions.sql@f0397b2f23`：

- `publication.published_pointers`：`FOR SELECT USING (true)`，按指针本身没有当前G5/权限/撤权的额外约束；
- `publication.work_revisions`：`FOR SELECT USING (status='published')`，以修订状态判断，**不要求修订仍是当前已发布指针**，也未附专业资格/素材许可实时校验；相关库级访问仍依真实schema GRANT与会话身份。

这意味着最终公开合同应将「已发布指针仍生效、知识引用当前独立G5、消费者/用途、素材许可、依赖与时效」形成一个可审计的受控公开读取边界。撤回发布指针而旧revision仍为published时，直接访问旧修订必须被权限/消费Guard拒绝，不能只在UI下架。**不能单靠API作品Reviewer或上述两条RLS策略推出合法公开权。**

**C1静态权限决策可收敛为**：现有迁移缺少角色GRANT/RLS完整体系的显式声明，是未来新增最小安全迁移的设计责任；必须定向定义Producer/独立Reviewer/Studio/Operator/Public各物理主体、表/操作级授权及Session桥接与公开资格Guard，不重写旧迁移也不删除正常发布系统。对生产库事实的`pg_catalog`读取及迁移运行只在Owner独立授权工程后进行。


## K3-C2｜跨用户历史对话与审查角色的目标修补（固定源码直取）

- **P0：Studio历史对话**。`API-033 apps/web/app/api/studio/conversations/[id]/route.ts@d9d3fc2c` 仅用`guardRoute(params,null)`验证有会话；`fine-capabilities.ts@getConversation@77dba838`按`conversation_id`不带Owner查询；`202610290100_fine_capabilities.sql@03134890` 的`public.conversations`没有`owner_user_id`。目标是在现有表有界增加不可空Owner/项目授权引用（先分类历史孤儿，未知归属绝不猜分配）、路由与`getConversation/appendConversationMessage`统一按可信User+Owner约束读写，数据库权限以受限身份验证；跨用户已知UUID应拒绝/隐藏，登录并不等于授权。
- **P0：角色管理**。`API-047 apps/web/app/api/admin/acl/route.ts@96c48901`检查角色白名单、禁止自改、尝试保留最后一名Operator/Reviewer，但读取人数后更新用户角色**不是单一原子事务**，当前HMAC会话携旧roles而不主动撤回。目标单事务锁/版本并发保护、用户状态与签发权限实时复查、撤销Token后立即禁止旧角色；Reviewer角色的赋予不能隐含G0—G5独立签发者认证，更不能让Operator单方拥有专业签发权限。
- **审查列表不能冒充专业签发队列**。`API-020 apps/web/app/api/governance/gates/requests/route.ts@56e92ee5`允许Reviewer或Operator读取最近50条`control.gate_audits`，它们是过去的审计行而非独立待审候选。目标保持运营必要的最小脱敏摘要，真正独立专业G候选需要以Reviewer授权、对象/版本/项目和用途限制的受控申请源为准；不可将Operation作品审核判定替代G裁决。

对应最小修订应进入原有`fine-capabilities.ts`/Studio对话Route、`public.conversations`有界新增迁移、`admin/acl`、G申请/审核服务，并以`API-033/047/020`的跨Owner、并发、失效会话、拒绝伪Gate用例为合格门。当前仅源码审查+目标合同，不主张在线问题已实际发生。


## C1-SEC-01｜当前Supabase只读元数据实证与权限边界（2026-10-31）

**真实证据**：`public.imported_materials`当前`RLS=false`且`anon/authenticated`均被授予SELECT、INSERT、UPDATE、DELETE等权限；表在`public`下，Supabase Advisor明确报Critical RLS缺失。当前目录行数=0不能作为取消风险理由。`public.conversations` RLS=true无现行Policy、无Owner列但有一条记录；`control.gate_audits`RLS=true、表Owner postgres/`rolbypassrls=true`，约711条历史记录且仍可通过具Owner权限的连接更新。当前系统并无`mohen%`项目专用DB角色。以上全为只读目录/ACL检索，未执行测试写入或真实用户读取。

**修复顺序（未来获Owner授权工程后）**：①确认自建HMAC会话身份与实际DB连接账户，列出当前PostgREST暴露schema、现有合法导入访问链；②切分Producer/独立Reviewer/受限Studio/公众消费的最小授权数据库身份，禁止将postgres或service_role共用凭证当分权；③把public导入表的anon/authenticated直通权限撤销与RLS策略设计作为**一个原子受控迁移**，保留合法导入，且对旧HMAC用户不可盲用`auth.uid()`；④按官方RLS建议执行匿名、本人、跨用户、违规INSERT/UPDATE、合法导入返回行的正负测试；⑤再切换、审计和回滚。安全顾问给出的单句`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`只是建议的一部分，本阶段**没有执行，也不能未经策略审查立即执行**。

`publication.work_revisions`的仅status发布Policy、`published_pointers`的using(true)不是专业资格/媒体撤权保障；生产资格G5的独立签发/用途/依赖守卫必须在API服务与DB资格投影层强制实现。将此真实静态结构证据登记为`SEC-01_LIVE_CATALOG_CONFIRMED_CRITICAL / IMPLEMENTATION_HOLD`，而不是工程已修复。


## K3-C1/C2｜只读真实PG目录后的最终权限分层及公开读取责任（2026-10-31）

**已证事实**：连接的`mohen-cloud`实际库`control.gate_audits`存在711历史行、RLS启用但由`postgres`拥有且`force_rls=false`，`postgres/service_role`可bypassrls；`public.imported_materials`匿名/认证角色可执行CRUD且RLS关闭（Advisor critical）；`public.conversations`已有1行，RLS开但无Owner列，`anon/authenticated`有表级权限但无普通用户Policy；作品指针及修订表的RLS有公开读政策，但不能证明专业资格/版权仍有效。K3不得通过纯SQL模板误把自建HMAC当Supabase Auth `auth.uid()`，也不能把RLS启用但服务端使用`postgres`当安全证明。

**最低可恢复权限链（全部是工程目标，不是当前运行事实）**：边缘会话和服务器端fresh角色/Owner核准 → 最小角色DB凭据 → `mohen_producer`仅候选、`mohen_gate_signer`仅独立资格事务、`mohen_app_runtime`仅受控用户/作品消费 → 按当前资格指针＋G5目的/消费者/有效期/依赖＋资产rights过滤 → 用持续可复测的匿名/跨Owner/失效负例放行。不得让任何HTTP Router直接拿到签发私钥、Reviewer DB凭据、生产库Owner连接；单一用户兼任多角色时仍须不同签发动作和来源审计。

**SEC-01安全拒绝优先**：恢复工程后第一个安全治理迁移需在合法后端导入路径存在时，收紧`imported_materials`的anon/authenticated访问，启用RLS并保持已认证Owner通过受限后端访问（或经受信身份映射的严谨RLS）；在签发隔离、会话撤权、公开版本资格仍未通过专项负测前保持正式发布/生产解禁HOLD。特别是`public.conversations`旧行不能猜测Owner，其读写必须物理owner字段与服务层双重过滤。

**风险不得被统计掩盖**：`get_advisors`报告约52表“RLS on but no policy”为INFO类，不等于52项可公开泄露；恰恰需区分RLS默认拒绝与`bypassrls`后台连接。`list_migrations`为空不代表从未执行迁移，不能凭此直接重放DDL。实际查询记录与字段级DDL放在同一`PERSISTENCE_BINDING_CONTRACT`，不得复制第二套安全法规。

## K3-C1/C2｜可落地的会话与私人对话原路径安全修订（2026-10-31）

- 已形成未来仓库同路径目标候选：`apps/web/lib/{session.ts,ownership.ts,fine-capabilities.ts}`、`apps/web/app/api/studio/conversations/{route.ts,[id]/route.ts}`。所有数据层查询以 `owner_user_id` 为过滤，客户端不得传owner字段改变归属；默认不为存量未知Owner对话授予访问。
- `session.ts` 在 HMAC 验签后从 `public.users` 现查 `status=active` 与 roles，不依赖旧token角色直接授权。数据库不可用拒绝而不是盲信旧token。
- **仍待修补的旁路不能隐去**：`apps/web/lib/auth.ts` 的 `getSessionUser/isOperator/hasRole` 同步解析HMAC；多个Admin路由（如API-001/009/055/062）直接使用旧同步解析，不能仅替换 `getSession()`就声称全站禁用实时生效。全部特权API必须使用同一个新鲜 `getSession()`/角色判定或独立DB认证守卫，并证明不存在同步JWT角色捷径。
- 后端库仍可能以 `postgres` 或 `service_role` BYPASSRLS连接，源码Owner过滤只是防线之一。未来需把高权账户从普通App/Producer运行凭据剥离、按低权限连接实测。
- 未来安全负测：`SESS-01` disabled, `SESS-02` withdrawn reviewer/operator, `SESS-03` DB down, `CONV-01` guess another conversation ID, `CONV-02` legacy owner NULL, `CONV-03` unauthenticated, `CONV-04` anon direct DB. 旧公开发布/证据读取仍需G5/rights即时守卫。

## K3当前实际API直读新增SEC-01分支（2026-10-31）

- **API-054特权数据泄漏**：实际Admin Settings `GET`未检查登录/Operator，已经在Library未来原路径保存修订候选；未授权真实应用，仍需所有配置key与返回数据审计。
- **API-022通知未按Owner**、**API-045 DirectorPlans失配JOIN**、**API-081观看进度共享**：均需要物理Owner字段/关联键、DB最低权限与跨用户负例，不能只依赖页面权限。
- **API-063用户文件公开路径**：旧实现`fs.writeFileSync(public/uploads)`，缺大小/格式/权利/Owner边界，不适合作为私有证据或素材存储；需私有存储+显式披露授权+清理回退。
- **API-050公开发布GET有持久副作用**：`processDueSchedules()`必须移至经独立身份的定时作业，不能由查看页面触发。
本节已落实到现有API合同与85项账；所有安全风险仍为`ENGINEERING_NOT_RUN / SEC-01_HOLD`。

### K3精确修正｜通知直接归属字段及WATCH遗留主键

已由云端目录只读确认`public.notifications`使用`user_ref text`，不是`owner_user_id`。但当前main的API-022仍未以可信Session uid过滤user_ref；此前“目标代码已保存”的记录不准确，现撤销。`watch_sessions(work_id PRIMARY KEY)`无法支持用户/修订隔离，必须先变更主键与Owner/Revision字段，游客不使用共享表。所有目标改变都是设计合同，不是Supabase实际DDL。


## 12｜B0.3 Personal Space、产品等级与治理身份授权语义（2026-12-02）

本节定义授权语义，不表示Supabase角色、RLS、API守卫或生产权限已经应用。

### 12.1 主体、账户与产品等级

- Principal是稳定的个人数据主体；Account是认证/登录账户；二者分离。一个Principal可关联经验证的AccountIdentityRef，但不得仅凭旧user_id、email或roles数组推定主体关系。
- ProductLevel采用`reader`、`explorer`、`creator`三个无层号枚举，展示名称为Reader、Explorer、Creator；它只表示平台账户级产品能力上限，不是身份、系统角色、资源授权或独立写入凭据，不映射MHKA-03的L0—L8知识层。
- 活跃账户默认具备Reader基础能力；Explorer/Creator按平台政策申请或按政策明示的确定性规则批准，可直接申请政策允许的目标等级，不构成逐级晋升。平台政策必须指定ProductLevel Approver及其平台级授权；项目Owner、项目Operator或Agent不得因其他身份自动取得等级审批权。未指定审批主体时人工申请保持`PENDING_AUTHORITY/HOLD`，不得默认转交项目Owner。
- 申请、机器条件校验、人工/规则决定、`ProductLevelDecision`写入及回读生效、降级/暂停/撤销分别留痕；正式记录未写入并回读前，申请中或已批准但未生效的用户不得提前获得目标等级能力。
- ProductLevel不得替代AccountStatus、ProjectMembership/ProjectRole、ManagementRole/GovernanceGrant、对象Owner、ReviewerCredential或GateCredential。

### 12.1.1 ProductLevel独立决定与有效等级（A18施工级合同）

**能力上限矩阵（承接MHKA-02、现行产品体验合同，不是开关/角色权限）：**

|账户有效等级|允许进入能力域（还须独立授权）|不能由等级推导|
|---|---|---|
|reader|合法HOME阅读、WATCH公开作品观看；本人账户及个人数据控制/数据权利不因等级而剥夺|正式探索研究、Studio创建、管理与专业签发授权|
|explorer|reader基础＋EXP受限探索/发现、本人材料整理及既有许可的恢复|正式Studio委托/作品修订/投稿、项目成员及外传|
|creator|explorer基础＋Studio正式研究、创作、版本修改/交付准备|他人Project访问、Reviewer/Operator、发布、Gate、Provider费用/外传|

用户明确已获例外的某一具体路径必须检验现行专项批准，不以本矩阵撤销原有效权利；如策略与等级冲突，保留受影响动作HOLD并报告真实政策差异。匿名公开可见性区别于账户reader；未验证等级真源不得伪造账户有效等级，不以legacy roles转换。已激活且Principal绑定验证、平台正式基线确认为reader时，可确定基础reader；无法读等级真源显示UNKNOWN，拒绝较高能力。账户状态禁用/身份异常使任何受保护动作失败关闭，既有本人数据权利按合法身份恢复/权利请求流程处理，不借等级拒绝。

**三个逻辑对象；唯一账户级权威当前投影：**
- ProductLevelApplication：application_id、account_ref、principal_ref、requested_level、request_kind(APPLY/REAPPLY/VOLUNTARY_DOWNGRADE)、request_reason、evidence_refs、policy_version、eligibility_snapshot_ref/result、submitted_at、status、assigned_approver_ref(可空)、decision_ref、row_version、idempotency_key。用户本人可以申请政策允许的目标，不必顺序升级；每账户同一目标最多一条未关闭有效申请，重复同键同载荷返回原回执，异载荷冲突。申请不修改有效等级。
- ProductLevelDecision：decision_id、application_ref（平台政策管理处置可空但须事件来源）、account/principal_ref、from_level、target_level、decision(APPROVE/REJECT/SUSPEND/RESUME/DOWNGRADE/REVOKE)、actor_ref/actor_type(HUMAN或POLICY_RULE)、authority_ref/authority_version、eligibility evidence/hash、policy_version、reason、decided_at、effective_at、valid_until(仅政策规定时非空)、supersedes_decision_ref、idempotency_key。不可覆盖；机器规则决定仅在有效政策明确确定性条件、版本与真实Issuer时允许，Agent永不决定。
- ProductLevelCurrent：account_ref唯一键、principal_ref、level(reader/explorer/creator)、level_status(ACTIVE/SUSPENDED/REVOKED/EXPIRED/UNKNOWN)、effective_from、valid_until、current_decision_ref、policy_version、row_version。reader是获准基础层，不是向旧角色隐式转换。暂停、撤销、到期高等级后，只有当前政策明确许可时投影基础reader；保留原历史，禁止旧Session继续使用高能力。Reader身份若亦被账户禁用不恢复。期限缺失只允许明确无期限政策下的等级资格，非其他Grant无限期。

**申请状态机：** DRAFT只本地/未提交；提交→SUBMITTED；服务器校验→EVALUATING，输出满足/不满足/未知的具名条件、解释、证据引用和策略版本。缺有效政策、规则或Approver绑定→PENDING_AUTHORITY；合格且需人工→WAITING_APPROVER；合格且确定性规则被授权或具名人审批→APPROVED_PENDING_EFFECT（只读决定已提交而当前投影未确认时）；原子决定+当前投影+审计提交并回读→EFFECTIVE；具理由不符合→REJECTED；本人未决定撤回→WITHDRAWN；政策变更、绑定断裂或版本陈旧→BLOCKED_STALE，补证后按当前策略再校验，授权前不激活。用户申请撤回已非开放状态返回VERSION_CONFLICT；本人降级经明确确认走同一决定/投影机制，不能直接改角色。人工审批人须持由平台策略具名绑定的product_level.decide权限及有效范围，禁止项目Owner、operator/reviewer标签或Agent自动补位，涉及自己账户按平台冲突政策、未明确则拒绝自批。当前Approver和资格政策未获指定，PENDING_AUTHORITY/HOLD是真实门；没有可批准决定时不得把条件校验当批准。平台政策必须列目标等级、受理条件/证据、人工或规则、Issuer/权限、有效期/撤权及冲突规则，未配置不得上线批准；现有Reader基础不因这项高等级缺口整体停摆。

**验收：** 本人两账户分别申请、另一账户读写拒绝；无政策/Issuer仍PENDING；错角色/自批拒绝，已授权决定与回读同一application/decision且刷新/跨设备不丢；错版本、重复键同/异摘要、未知提交先查回执；降级/暂停/过期后立即拒绝原高等级动作；creator仍不能进入不具Membership的他人Project或自动Admin/Gate，PD05/C07触发需creator和其他当前合法条件同时满足。隔离库和真实普通用户端到端证据须按正式施工批次，不在本次启用。

### 12.2 PersonalDataGrant唯一授权语义

PersonalDataGrant是个人数据读取/处理授权对象，唯一授权Owner为SECURITY_ACCESS_CONTRACT；API负责传递授权申请/查询/撤回操作，PERSISTENCE负责授权状态和审计的物理映射。最低语义为grant_id、principal_ref、grantee_ref、data_scope、purpose、allowed_actions、consent_basis、status、issued_by、issued_at、expires_at、revoked_at、revocation_reason、policy_version及审计引用。

状态至少为REQUESTED、ACTIVE、SUSPENDED、REVOKED、EXPIRED、REJECTED。默认DENY；授权必须限定主体、受托方、数据范围、用途、动作和期限。撤回后阻止后续读取、推断、外传和缓存复用；撤回前已产生的合法审计记录按保留政策处理，不自动删除源业务对象。PersonalDataGrant不授予D/L/G写入、项目Membership、作品发布、Gate签发或第三方Provider外传许可；外传另按来源权利、项目授权和Provider政策校验。

**与个人数据导出/删除及偏好合同的关系：** PD-02导出和PD-08删除是用户本人数据权利，不由PersonalDataGrant创设或替代；Grant只约束Agent/Provider读取或处理个人数据。导出/删除流程如涉及Agent/Provider消费，必须在相应动作前按本节重验Grant主体、受托方、范围、用途、动作、期限及状态；撤权/过期后拒绝后续消费并处理可撤销缓存。MOH-005偏好开关不是Grant、Consent或授权凭证。B3/API/Persistence不得重新定义Grant状态机或授权语义；本节继续是PersonalDataGrant唯一语义Owner。

### 12.2.1 受托处理范围、确认与消费执行（A18施工级增量）

复用B3 §11.7.3已定义的对象、状态、推荐粒度/30天及四项动作，不另建Grant模型。本条补其确切执行语义。AGENT类型的受托应用身份仅用于PersonalDataGrant（代表受托执行服务），不意味着Agent是能够签发/拥有GovernanceGrant的人类责任主体。

- **policy与scope：** 启用的受托方注册项必须绑定服务可信身份、type、作用域，不能由HTTP输入自报；purpose注册项明确允许的类别/源类型/动作、policy_version、最大期限、允许scope_mode及正文规则。默认EXACT_RESOURCE推荐方案/30天仍待Owner签认；未签认不填生产注册表，不开启批准端点，不用隔离demo注册项。即使用户提交请求，真实有效授权需要用户针对明示的受托方、用途、资源、动作、绝对到期时间和策略版本明确确认。申请期限requested_expires_at独立存于申请态，不能伪为实际expires_at；实际期限须晚于激活时点，不超过用户确认值及已批准策略上限。无确认期限且无明示获准默认值→拒绝激活，绝不推断永久；原隔离30天技术上限证据不代表Owner采用默认政策。
- **范围交集：** 固定data_scope四键。资源引用使用既有TypedRef（type/id/适用的精确Revision），按当前对象归属和源权限重验；EXACT_RESOURCE逐条完全匹配且如列类别/源类型还应匹配该限制，禁止未来版本自动进入。CATEGORY要求类别与源类型均明确列出（只允许批准策略明确登记的组合，每个候选都匹配交集）；空白、未知类型、未确认正文、未绑定Revision一律不能扩大范围。含resource_refs时还须满足该白名单。include_user_authored_content=false排除札记/私人正文及其可逆派生；true并非源版权、共享权限或其他账户正文同意。跨项目/他人对象、失效引用、撤权或权利不足拒绝。
- **动作矩阵：** READ仅读取合法最小投影；SUMMARIZE只生成任务内最小摘要，若需读取必须同时具有READ且复查；INFER_CANDIDATE仅产生待用户确认的兴趣等候选，不能写正式兴趣/事实；PROPOSE_CHANGE只形成可审阅方案，不能修改源资产/个人对象。含个人数据的外部Provider调用、发布共享、研究生产写、账户变更、导出/删除分别走其独立授权，不被此4动作覆盖。跨用途/新数据范围/续期创建新Grant引用supersedes，不扩大旧Grant版本。
- **每次受托读/处理：** 服务端构造可信Principal、实际grantee/执行服务、grant_id/version、policy_version、purpose、action、source_type/category、object@revision、request/task/attempt、身份/来源权利及适用Project/资格引用，调用受控领域服务，在读取最小数据和追加CONSUMED审计的同一安全事务内匹配上述条件；异步批次、重试、结果提交、缓存命中再次验证。当前仅grant_id/purpose/action布尔函数不是充分授权（缺受托方、资源/范围和已启用策略的匹配）；仅作为兼容的非消费预检，真实消费必须使用完整判断路径，避免绕过；不直接赋Runtime表写权。权限真源不可用或审计不能落盘→无新读取、无副作用，失败关闭。
- **状态与撤权：** REQUESTED无读取/处理能力，撤回待申请按既有REVOKED终态并审计原状态；拒绝REJECTED；ACTIVE→SUSPENDED/REVOKED/EXPIRED；SUSPENDED只在剩余授权期限内由同一真实Principal再次明确确认、重验当前策略后RESUMED，不能借此延长或修改范围；超过期限直接拒绝且维护投影EXPIRED。终态只能新申请。撤回/策略禁用先使当前授权判断失败并写入审计/回读，再取消未执行队列、丢弃派生缓存、无授权不得回放；异步就绪但未提交副作用时按Grant版本CAS阻止，已合法提交的证据保留原审计并标明授权后续已失效。任何尚未确认的清理不能以撤回回执冒充全部物理删除。
- **最小Consent和审计：** consent_basis应指向本人已确认范围摘要/确认时间/版本/请求幂等键/Account-Principal绑定的证据；不能信任任意客户端字符串。确认摘要变化要求重新确认；受托方不能批准自身；状态变更、消费记录真实actor、授权版本、精确ref及用途动作、结果/时间、策略/撤权原因，不保存被读正文。查询只本人/依法获准审计投影，隔离不同Principal，失败与空态区分。缓存身份=Principal+grantee+GrantID/version+policy+purpose+action+source@revision，并实施到期/撤权立即拒绝；清理后台延迟不能续权。
- **正反验收：** 同一真实授权的精确资源、受托方、用途/动作合法读取；错grantee、错category、错source type、错Revision、空scope、正文false、未批准policy、另一账户、未登录、时钟到期、撤回与旧缓存/异步竞态、过期限及直接SQL绕过均拒绝；审批/拒绝/暂停/恢复/撤回/到期审计可回读同一Grant；请求期限与真实有效期分离、同键重试/异摘要冲突，错误不写允许事件。隔离既有8/8和生产只读15/15证据保留，但不足以通过上述全路径，503激活仍HOLD。


### 12.2.2 删除、最小保留、备份与同意安全（A18-W4b）

沿Owner PD02/08及已有`personal.data_hold_flags`、导出/删除请求回执，确定生命周期参数合同，不凭本规范制定法律期限：

|类别|默认动作和必要参数|真实确认者与缺失策略|
|---|---|---|
|已撤销/到期ZIP临时副本|Owner已决默认7天（较短授权更优先）；expires_at、revoked_at、purge_due_at=最早失效时点；每次读取禁用，清理失败即时阻断并重试、实际purged_at及Receipt|Personal服务执行，Data/DB负责后台清理证据；无已证后台不能宣称按期清除|
|本人普通私有内容/关系/Copy/会话与派生缓存|明确删除时即时阻断；policy版本化字段soft_deleted_at、restore_until?、purge_due_at（策略允许且有依据）；明确不可逆清除且无hold时主库受控清理，不强制等待恢复期|域Owner/Privacy/DB有实际policy才能提供restore/最长保留时限；未批准期限不自动延长期或恢复，保留隔离并报告PENDING_POLICY|
|活跃合法源证据、正式出版、他人/共享项目|Personal Reference解除不动源；独立域权利、保留和撤回处理，无默认期限/自动级联|源域Owner+适用独立Reviewer/治理；不核准不得破坏真源|
|操作审计/必要法定保留|仅最小不可逆action证据；policy明确purpose、basis_ref、data_class、必要字段、retention_start event、review_due_at、purge_due_at或具体持续合法持有复核；正文默认不保留|授权治理/安全负责具名依据，未证不得宣称法定必须永久保存|
|数据库备份/PITR、对象存储快照、外部合法备份|按数据类别/环境/实际backup id与创建时间、approved_retention_duration、expires_at及verification_method；推荐技术候选正常业务滚动30日，仅作为容量/恢复权衡待DB/Security和适用政策确认，非法律期限；若更严格要求取较短合法时限，独立有效hold仅隔离必要副本|真实备份目录/平台保留期限先核，未批准/未可证则WAITING_BACKUP_POLICY/CYCLE，不能承诺30日已生效或即时清除|

每一生效RetentionPolicyRef记录精确类别、范围、依据、审批人/授权、version、effective_at、expires_at或review_at，以及soft/backup/audit具体数值和清理/验收责任。未知、过期或相冲突政策→隔离受影响数据并交隐私/DB治理复核；不以“不清楚”公开内容或无限期宣称已合法保留。定时清理只针对明确策略下可删类别，记录扫描水位、target version、idempotency、due/actual time、错误、重试及未清范围。

LegalHold/RetentionHold仍只由独立有权治理人员创建、调整/解除（本人可查看最小合法摘要/复核入口，Runtime无写权限）；持有增加或关联hold_id、principal/精确数据scope（已有ALL/SAVES/COLLECTIONS/ACTION_NOTES/TAGS/PREFERENCES/EXPORTS/EXPERIENCE，扩展Copy/Conversation/Account等须按源域权利和可验证scope）、policy/basis、authority_ref、actual actor、placed_at、review_due_at、expires_at?（法律持续要求不得自动删）、release_ref、released_by/at、row version。ACTIVE→REVIEW_DUE（仍阻断）/RELEASED（明确有效权责及依据）；未知到期不自动解禁；新请求、retry、源清除前同事务重核。保留绝不等于允许访问：独立合法授权最小且审计，不可用于新Agent推断/发布/下载；ALL hold原整单BLOCKED且不执行副作用的删除正证保留。用户主动独立撤Grant仍可按Grant合同。恢复至隔离环境先按现行删除/撤权最小tombstone/版本、实际hold与policy逐对象重放阻断并验证，严禁恢复旧凭据、旧ACL或本人已撤权/已删除数据进入在线环境；备份真实过期/销毁需盘点实际副本及回执，未知和第三方无法确认列为留存风险，不标已清。账户关闭遵Personal V1.2 §9.3与身份状态/真实Session撤销，不替代源业务审查。

L7/L8的贡献同意与PersonalDataGrant、用户偏好、L6浏览交互独立。真实本人在可信Session确认精确Contribution/Revision、具体用途/可见范围/接收方、允许操作、来源/媒资权利、决定版本、署名策略与撤回条件；第三方资料另有真实适用权利/同意依据。匿名显示不表示去标识化完成，原身份隔离最小保留。拒绝/撤回/政策失效后禁止新的读取、外传、发布或D00准入，按原P08阻断受影响实际消费者并核查合法留存，原审计最小保留。Agent/Owner声明、操作记录或点赞不替代本人真实授权；无权者不得替用户同意，真实策略/外部使用未准入不开放。

### 12.3 治理权限与产品等级隔离

ProductLevel只表达平台账户级产品能力上限，不授予ProjectMembership/ProjectRole、ManagementRole/GovernanceGrant、ReviewerCredential或GateCredential，也不能代替AccountStatus、对象Owner或服务端授权。四类身份/资格的模型、申请审批、生命周期、Issuer及责任边界统一见本合同§14.1—§14.4。任何前端入口、ProductLevel展示值、岗位名称、Agent建议或队列状态均不能代替服务端授权。

受保护请求仍须组合校验Principal/Account、活跃会话、当前账户状态、项目范围、对象Owner、Membership、有效Grant/Credential、对象Revision、动作、用途、期限和撤权状态；授权失效后旧Session/角色声明/缓存不得继续授权。

### 12.4 EXP与WATCH对象级安全

EXP ExplorationSession及其Focus/Candidate/Transition/Trail/Branch/ObservationState/EvidenceContext均按主体Owner、session、用途和当前授权隔离；不能以登录状态或session UUID可猜测性作为授权。WATCH进度属于用户私有关系数据，按主体、精确WorkRevision、session/device scope隔离；游客只能使用明确匿名会话或本地状态，不得共享登录用户的WatchSession。现有API-081 Route虽按登录主体写入Owner和revision，但当前用listPublished()检查作品指针，尚未证明逐请求执行watch consumer资格/权利撤权校验；该项继续保持ENGINEERING_HOLD。历史上缺少Owner或revision身份的观看记录不得自动归属任何用户/作品版本。

### 12.5 机器验证与生效边界

所有以上条款为设计合同。生产权限、RLS、会话即时失效、PersonalDataGrant撤回、跨用户EXP拒绝、WATCH历史孤儿隔离仍需在获授权工程批次通过真实PG/API/浏览器正反测试；本次B0.3不执行DDL、策略变更或用户数据迁移。


## 13｜GlobalSearch、NotificationCenter与产品体验入口的安全边界（2026-12-03）

### 13.1 GlobalSearch公开结果守卫

GlobalSearch只允许返回当前主体可合法公开消费的PublishedWork或明确获准进入公共索引的内容。不得将未发布草稿、私有研究材料、私有项目、未获公开资格资产或已撤权媒资暴露为搜索结果。索引命中不等于当前访问授权；打开结果时仍须按当前主体、consumer、purpose、scope、rights、qualification和撤权状态重新核验。筛选、游标、缓存和搜索建议不得扩大权限范围。

### 13.2 NotificationCenter本人隔离

NotificationCenter必须从可信Session解析当前Principal/Account，不接受客户端提交的owner/principal覆盖值。通知列表、未读数、已读/全部已读和分页游标均按当前账户隔离；跨账户读取、猜测ID读取和过期Session必须拒绝。未读数以服务端当前账户结果为准；前端缓存不得在登出、会话失效或账户切换后复用。

### 13.3 与个人数据授权和审计的边界

普通账户通知不自动授予读取源业务对象的权限；点击通知进入对象时，目标服务仍须执行独立对象授权。个人数据通知/兴趣推断如涉及受托Agent读取或处理，另受PersonalDataGrant默认DENY及其data_scope/purpose/allowed_actions/expiry/revocation约束。通知已读回执不代表用户同意、批准作品、签发Gate或授予权限。相关真实API、Session失效、跨用户负测和RLS证据未执行时保持NOT_RUN/NOT_VERIFIED/HOLD。


### 13.3｜API-022当前权限与云端策略证据（2026-12-03）

Supabase项目`mohen-cloud`（ref `fwrhxddcpkibsnmddcfl`）当前处于ACTIVE_HEALTHY。只读目录核验结果：`public.notifications`有RLS但没有任何RLS Policy；anon、authenticated、service_role均有表级GRANT；表当前0行；`user_ref`为text NOT NULL DEFAULT 'public'。API-022路由仅做登录守卫，直接调用queryRows读取通知，SQL未加Owner过滤；queryRows的pg路径使用DATABASE_URL，部署运行角色尚未核实。当前既不能证明低权连接可正常读到本人通知，也不能证明特权连接不会跨账户读取。

**H-17维持HOLD。** 不得因RLS已开启就判定安全；不得擅自新增Owner列或猜测字段。服务端getSession()可返回经验证的当前uid，但API-022尚未把它绑定到SQL。先确认运行连接身份，再由身份/安全/API/持久化Owner共同完成最小本人过滤、策略和生命周期设计，另获工程授权后才可实施及运行正负测试。此合同记录是安全证据，不授权本轮修改生产策略。


### 13.4｜Studio私有Schema的RLS关闭状态与当前暴露边界（2026-12-03）

Supabase目录核验发现以下五张Studio表RLS关闭：studio.work_revisions、studio.director_plans、studio.submission_snapshots、studio.execution_controls、studio.execution_control_events。进一步只读检查显示当前studio schema对anon/authenticated/service_role均无USAGE，且上述表对这些角色没有显式table GRANT；因此**当前证据不支持它们可经这些低权Data API角色直接访问**，不能把Supabase通用RLS advisory直接表述成已发生公众数据暴露。但RLS关闭仍是防御纵深缺口，任何未来Schema暴露、GRANT或连接角色变化都可能改变风险。保持现状不变；由DB/Security Owner在后续授权工程批次核验私有连接角色、实际访问路径和最小策略，不在本轮擅自开启RLS（否则可能阻断现有内部访问）。


## 13.5｜H1实际权限实施记录（2026-12-03）

正式Migration：20261203093956_h1_notifications_spatial_evidence.sql；Supabase项目fwrhxddcpkibsnmddcfl已记录该版本。

### H-17｜通知隔离

- public.notifications已启用并强制RLS。
- SELECT与UPDATE Policy仅授予mohen_app_runtime，USING与WITH CHECK均以user_ref = control.current_app_user_id()::text为条件。
- mohen_app_runtime仅获SELECT、UPDATE，不获INSERT；PUBLIC、anon、authenticated、service_role的通知表权限已撤销。
- 删除user_ref默认值，避免新记录自动成为公共记录。Migration在发现无法映射到现有用户的历史通知时会中止；本次没有历史通知行，没有进行归属回填。
- 新通知由studio.execution_receipts真实插入事件触发。触发函数使用SECURITY DEFINER，函数所有者为生产Migration执行角色postgres；该角色具有BYPASSRLS，但不是应用运行角色。
- 实测mohen_app_runtime.rolbypassrls=false；生产postgres.rolbypassrls=true。无有效Session Token时，应用角色的control.current_app_user_id()为NULL、通知可见行数为0、无INSERT权限。

### H-18｜空间证据读取边界

- world.historical_space_claim_evidence已启用并强制RLS；应用运行角色没有直接读取关联表的权限。
- world.read_historical_space_evidence(text)为只读SECURITY DEFINER函数，由当前具有BYPASSRLS的Migration执行角色拥有；仅向mohen_app_runtime授予EXECUTE。
- 实测应用角色不能直接SELECT空间关联表，但可以EXECUTE受控空间服务。
- 本次未授予应用角色对空间主张、证据或来源表的直接写入权限；H18没有未经授权的写入入口。

上述云端角色测试证明权限边界已建立，但不替代两个真实登录用户之间的跨用户越权测试；该项进入H2。


### 13.6｜H2身份隔离与受控服务验证（2026-12-03）

- H-17在隔离PG17中使用两个通过真实`/api/auth/register`注册的应用用户和有效Session，验证API本人过滤、跨用户PATCH双向404、Receipt事件、幂等、已读生命周期、GlobalNav切换及失效账户401；专项PASS/CLOSED。
- 生产`mohen_app_runtime`角色`rolbypassrls=false`。无有效Session Token时`control.current_app_user_id()`为NULL，通知可见行数为0；`public.notifications` RLS ENABLED + FORCED，应用角色无INSERT权限。
- H-18应用运行角色不能直接SELECT `world.historical_space_claim_evidence`，但可EXECUTE `world.read_historical_space_evidence(text)`；函数所有者为postgres，底层关联数据不向应用角色直接开放。
- 以上真实用户正向测试使用一次性隔离数据库，不使用生产用户或生产通知数据。生产数据库没有通知记录；未执行生产数据回填。
- H2证据：H2报告§3—§6；隔离HTTP运行47089622117；生产角色只读探针见H2报告§5。


## 14｜项目Owner、管理岗位与内容使用者权限治理

### 14.1 身份与授权模型
- Project Owner是项目归属主体及最高保留治理权责，不是日常管理操作岗位；可亲自承担管理岗位，也可授权其他主体承担管理岗位。Owner身份不自动使其成为所有日常管理岗位、Reviewer或专业Gate人员。
- Content User是研究、认识、创作、浏览等内容活动身份；Creator是创作/投稿场景身份，不是管理岗位。内容活动不自动生成ProjectMembership、ManagementRole或GovernanceGrant。
- ProjectMembership/ProjectRole绑定具体Project，表达成员资格和项目内普通身份；邀请须绑定Project、受邀主体、范围和期限并由用户接受；本人申请加入由Project Owner或有效`membership.approve` Grant持有人决定。Membership至少区分`PENDING`、`ACTIVE`、`SUSPENDED`、`LEFT`、`REVOKED`、`EXPIRED`；本人可退出，Owner或有效成员管理Grant持有人可暂停、移除或撤销。成员资格不等于管理权限；成员关系变化后重新计算依赖权限。
- ManagementRole表达职责岗位；GovernanceGrant才是实际治理权限依据。Grant须具名绑定grantee/Principal、issuer、authority_ref、Project/对象scope、allowed_actions、purpose、有效期、状态、转授权上限及撤回方式。角色名/岗位名称不得直接展开为通配权限；管理人员不因此成为Owner。
- ProductLevel仅表达平台产品能力上限；ReviewerCredential与GateCredential分别表达作品审核和专业Gate资格。Credential由对应专业政策指定Issuer认定、续期、暂停、缩小范围、撤销或到期，记录必须限定资格类别/Gate、对象类型、专业范围、用途/消费者、有效期和签发主体。Reviewer资格不授予发布权，Gate资格不自动覆盖其他Gate；资格认定与具体对象的ReviewerDecision/GateDecision不同。四类身份/资格并列独立；一个账户可兼任多个维度，但每次请求仍按活跃主体、项目、对象、动作、用途、期限和有效授权独立鉴权。 当前单人运作是长期组织前提：账户兼任多个维度不意味着ManagementRole只有一个；多个管理岗位及Grant可同时存在并分别配置，不以不同自然人数量作为岗位数量上限。

### 14.2 Owner专属权责与可委托管理权限
Owner保留项目所有权转移、管理Grant授权边界设定、初始任命、权限范围扩大、转授权边界批准和最终收回权。Owner可明确委托GrantIssuer在固定项目/对象、动作、用途和期限上限内签发、续期、缩小或撤销普通Grant；委托必须明确可办理的Grant类别、动作/对象/用途/期限上限，且不含扩大上限、改变授权政策或自行转授。只有原Grant明示`delegation_allowed`及动作、范围、期限上限时才可转授权。Grant授予、范围变更应先撤销旧范围再启用新范围；不得自我授权、越权转授或扩大scope。可按实际岗位组合授予账户/用户状态管理、成员与普通角色管理、内容审核、正式发布、发布撤回/处置、日常运营、项目配置/治理、审计查询；权限域可独立配置，不要求一项权限对应一个角色。全局平台配置权不得从单个项目Owner身份自动继承，必须独立授权。

### 14.3 审核、发布、撤回及职责制约
- 产品等级申请审批、项目成员资格审批、管理岗位任命/Grant审批、Reviewer/Gate资格认定、普通作品审核、专业Gate审核、发布/撤回及Owner保留事项确认是不同流程；不得合并为通用审核动作，也不得默认全部交由Owner。
- ProductLevel人工审批由平台政策指定的ProductLevel Approver承担；项目Owner/Operator不因项目身份获得平台等级审批权。ProjectMembership由Project Owner或有效`membership.approve` Grant持有人决定。ManagementRole/GovernanceGrant由Owner或Owner明确授权且不超委托上限的GrantIssuer决定。ReviewerCredential/GateCredential由对应专业政策指定Issuer认定；Issuer缺失时保持`PENDING_AUTHORITY/HOLD`。
- Creator提交精确WorkRevision后，机器执行格式、完整性、来源、权利和版本前置检查；Agent整理证据、提示风险并路由；独立Reviewer依据有效ReviewerCredential作ReviewerDecision；如适用，由具备对应GateCredential的专业人员签发GateDecision；获有效GovernanceGrant的Operator执行发布或撤回，并记录精确PublishedPointer/Withdrawal。
- 作者不得审核自己的作品；Owner作为Creator同样不得自审。Reviewer/Operator兼任作者或存在利益冲突时必须回避。普通内容可按有效政策由同一管理人员兼任Reviewer与Publisher，但审核和发布是不同动作并分别留痕；专业Gate必须独立签发。
- ReviewerDecision、AssetReviewDecision、GateDecision、OwnerReleaseConfirmation、Operator发布/撤回动作分别记录，任何一方不得代签另一方。OwnerReleaseConfirmation仅在有效政策明确保留Owner责任的事项中触发，不是所有作品发布的普遍前置条件。
- 撤回/处置可由具备`publication.revoke`等相应有效Grant的管理人员执行；涉及Owner专属保留事项、跨项目/全局政策或不可逆风险时升级Owner。机器可按明确规则先阻断非法消费，但不得伪造人类撤回决定。

#### 14.3.2｜单人运作下的项目内部技术复核与Owner验收

1. **适用范围：** 本条适用于MAB等项目内部设计依据、工程整改依据、能力映射、架构一致性和交付完整性的质量复核；不适用于作品发布审核、ReviewerCredential/GateCredential认定、G0—G5专业Gate签发、法律/合同明确要求的外部审计或法定双人控制。
2. **复核方式：** 在Owner单人运作且无第二名真实自然人Reviewer的情况下，允许由ChatGPT/受托AI承担AI辅助独立技术复核：必须从当前权威源、原始证据和每项正式成果重新追溯，逐项记录证据、判断、差异、限制和建议；审查过程须与原成果编制步骤分开，不得仅复述原报告或将编制者自我陈述当证据。自动化检查可辅助，但须说明工具和覆盖边界。
3. **主体披露：** 复核记录必须真实标注执行主体为AI辅助技术复核/ChatGPT，不得标记为具名自然人Reviewer、FORMAL_INDEPENDENT_REVIEWER_PASS或专业Gate签发；不得生成虚构账号、签名、资格或责任人。
4. **Owner最终责任：** Owner审阅AI复核报告、未解决差异和风险后，作出项目内部最终验收、风险接受、退回整改或保留限制的决定。AI不得代替Owner签署或自动宣布Owner验收通过。
5. **结论分层：** AI复核结论与Owner验收结论分别记录。AI可给出技术复核意见；Owner决定项目内部是否接受成果及限制。任何PASS_WITH_LIMITATIONS不得被改写为生产安全PASS或专业Gate PASS。
6. **外部强制事项：** 若某个具体事项确有适用法律、合同、行业规范或专业政策要求不同自然人、外部审计或具备资质人员签署，只对该事项保留对应外部责任要求和HOLD/限制；不得把这一要求扩张为所有MAB工作包或全平台普遍第二人门槛。
7. **阶段边界：** 本条不授权生产代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、环境变量或部署变更；不改变STC-06一次性交付及专业Gate责任。


#### 14.3.1 同一账户连续普通审批节点去重（Owner 2026-12-16正式决策）

本条把Owner决策文件§3.3转为唯一权限执行合同。去重是审批路由优化，不是授权授予、权限继承或审批责任合并。

1. **身份识别键。** 本条所称`AccountRef`是`Account`稳定主键的合同级引用名，不要求新增数据库列或独立身份实体；只使用服务端从已验证Session解析并绑定的稳定Account主键引用识别同一账户；不得使用岗位名称、ManagementRole、角色标签、用户名、显示名、邮箱或客户端ActorRef作去重键。`PrincipalRef/principal_id`是稳定自然人主体标识，用于验证账户归属、利益冲突和双人控制；不得仅因两个Account绑定同一Principal就把两个不同账户合并为同一账户审批节点。账户与Principal映射未验证、身份不一致或账户状态异常时不得去重。

2. **连续节点与合并边界。** 先按适用政策生成完整、有序的原始审批链。仅当多个相邻节点均为政策明确标记为可合并的`ORDINARY_APPROVAL`普通审批节点，且由同一`AccountRef`承担时，才构成一个可去重连续段。中间出现其他账户节点、独立Reviewer、专业Gate、Owner明确保留决定、法定/合同/专业双人控制或其他不可合并节点时，连续段立即中断；不得跨越这些节点查找同账户并合并。不得仅凭“岗位相邻”或角色名称相似推定可合并。

3. **最高适用节点与Grant验证。** 在该连续段内，按原始审批链的政策顺序、事项类型、项目/对象范围、动作、用途和有效期限确定最高适用岗位权责节点。执行去重前，必须针对该最高节点重新验证当前Session、AccountStatus、Principal绑定、ProjectMembership（如适用）、该节点所需有效GovernanceGrant/资格、Grant issuer/delegation链、对象与精确Revision、动作、用途、scope、期限及撤权状态。岗位任命、岗位标签、低级节点Grant或其他节点Grant均不能替代最高节点所需Grant；不得把低级Grant提升、映射或继承为高级权限。

4. **授权不足时不得借去重补权。** 若最高适用节点所需Grant缺失、无效、过期、撤回、范围不符、授权链断裂或审批主体不明，该节点保持未完成并进入`PENDING_AUTHORITY/HOLD`。不得退而把较低节点的一次审批记作最高节点审批，不得把较低节点审批结果映射为高级节点已通过。可独立完成的低级节点只能按其自身授权和原节点责任处理，不能替代或消解未完成的高级节点。只有最高适用节点的授权验证通过，才允许跳过该连续段内同账户承担的低级普通节点。

5. **实际审批。** 验证通过后，由该Account在最高适用岗位权责节点作出一次真实的人类审批决定；被跳过的低级节点仅标记为`SKIPPED_SAME_ACCOUNT`，不得生成伪造的独立审批意见、审批时间或审批人。最高节点审批不改变其授权范围，也不产生该Grant未授予的其他动作权限。

6. **不可合并责任。** 独立Reviewer审查、专业Gate、Owner明确保留的独立治理决定、法律/合同/专业政策要求的双人控制，以及其他要求不同责任主体承担的节点，均为不可合并节点。它们必须保留独立节点、资格验证和独立决定/签发记录；普通审批去重不得将其跳过、代签或以同一普通审批结果抵扣。双人控制须按其政策验证不同自然人`PrincipalRef`；仅使用两个Account但实际属于同一Principal，不满足双人控制。Reviewer与Publisher在既有政策允许的普通内容场景下可以由同一非作者管理人员分别承担，但ReviewerDecision与发布动作仍须分别执行、分别授权、分别留痕；这不允许跳过Reviewer节点，也不改变专业Gate及法定双人控制的独立性。

7. **完整审计。** 审计必须保留：去重前的完整有序审批链快照及其版本；每个节点的节点ID、岗位/权责节点、节点类型和原分配AccountRef；是否去重；被跳过节点ID、岗位、跳过原因和对应最高节点ID；实际审批节点、实际AccountRef/PrincipalRef、执行人、所用GrantRef及其版本/校验时点；目标对象/Revision、动作、用途、scope、政策版本、审批意见、决定结果和时间。审计只追加，不得用去重后的简化链覆盖原始链。

8. **失败关闭。** Session/Principal/Account映射、Grant/Credential、审批链、政策版本、对象Revision、冲突检查或审计写入任一无法可靠验证时，不得执行自动跳过或批准；按异常类型进入`PENDING_AUTHORITY/HOLD`或对应阻断状态。不得由Agent、机器、Operator或较低节点补位。

9. **人机分工。** 系统机器可按已批准政策生成审批链、识别连续相同AccountRef、校验节点类型/边界、重验Grant、计算可跳过节点并写入审计；Agent可解释规则、提示重复账户、展示拟跳过节点、组织证据和路由待决事项。Agent不得自行决定审批、授予Grant、改变节点可合并属性或代替人类审批人签署。最终审批由经验证且有权的人类账户完成。

本条只定义权限与审批语义，不代表数据库字段、API、Admin界面、RLS/GRANT或生产运行已实现；下位API/Admin/B3文件只能引用并落实本条，不得另建规则。

### 14.4 授权生命周期、审计与失败关闭
每条治理链必须分别记录请求发起者（requester）、实际执行者（executor/actor）、授权主体（grantor/issuer）、审批主体（approver/decision maker）和最终责任主体（accountable human）；Agent代发起或系统代执行时仍须保留真实自然人/组织主体及其明确意图、委托或Grant引用，不得把Agent或机器伪装为授权主体/审批主体。

- **人类有权人员**按事项对应的政策与有效授权作出需要人类承担的等级例外、成员资格、管理Grant、Reviewer/Gate资格、作品审核/专业判断及Owner保留事项决定，并承担最终责任。
- **Agent**负责意图理解、规则解释、材料组织、风险提示、路径选择、路由、建议和在有效委托/Grant范围内代发起请求或协作执行；不得自我授权、把用户意图当成授权、成为Grant grantee、Reviewer或Gate签发人，也不得代替需要人类负责的治理决定。
- **系统机器**按批准政策执行身份/账户/条件检查、范围/动作/用途/期限校验、Membership/Grant/Credential状态重验、冲突规则、队列调度、已批准操作的受控状态变更和不可覆盖审计；机器规则执行不等于机器拥有治理决定权。

授予、变更、续期、缩小、撤销授权必须校验当前Owner或被明确授权的委托授权主体；默认禁止自我提升、越权转授或扩大scope。每次申请、审批、Grant/Credential/Membership变更、审核、发布和撤回追加记录真实Actor、authority_ref、project/object/revision、动作、理由/证据、policy_version、时间、结果和幂等标识。正式记录写入并回读前不得显示为生效；授权真源不可用、审批主体缺失、授权链断裂或审计写入失败时，特权动作失败关闭。

授权撤回、岗位撤任、账户停用、Membership变化、Grant到期或Credential失效后，敏感请求重新读取当前状态；旧Session/旧角色声明和缓存不得继续授权。

### 14.4.1 单人多岗位的请求级授权与绑定（A18施工级增量）

Auth账户真源沿用public.users与当前Session认证；Principal/Link真源沿用identity.principals/account identity link，项目归属以studio.projects当前真实Owner绑定。每次领域操作从服务端可信Session解析account_ref、active状态、已验证principal_ref/link、实际actor_ref/actor_type；确定本次action_code、purpose_code、project_id（若实例域必须有）、精确target_type/id/revision、scope、authority_ref/version、policy_version、request_id/idempotency_key及server-time。授权结果只能为ALLOW（满足全部本次必要条件）、DENY（明确不符）或HOLD（授权政策/真源/资格无法证实）。该AuthorizationContext是计算结果和审计引用，不是新凭据/永久权限；同一人可有多个岗位并行有效，无需为普通操作强制新建角色切换UI，也不能聚合不同Grant补足同一未授权动作。关联多个Grant仅限明确独立的多前置条件，每项分别校验。

|行动类型|必要决定者/授权证据|禁止替代|
|---|---|---|
|本人个人数据控制及申请|可信Account→Principal本人；受托处理另验PersonalDataGrant|Operator不能代理本人同意|
|加入/退出/活动项目|ProjectMembership与具体Project、角色scope；加入须Owner或具名membership.approve|Creator等级、他项目Membership不通用|
|任命/授权/撤回|实际Project Owner绑定，或其明确授权的Issuer、动作/对象/用途/期限上限、原授权链|operator/reviewer/旧ACL角色不能直接绕过；不自授或转授扩大|
|审核/正式签发/发布与处置|Reviewer/Gate credential各自有效，或对应publication操作Grant，精确Revision和利益冲突；Owner保留事项另验Owner|同账户合并普通审批不代签专业/作品决定|
|平台权限/账户及ProductLevel管理|明确平台范围的具名有效授权，当前平台策略/Actor|单个项目Owner不得默认拥有全局许可|
|系统机器执行|登记的服务身份、Job/attempt/授权及具体动作，关联人类请求；低权受控服务|不能以机器Agent替代人类决定或任意共享DB角色写入|

实际范围必须判定typed object及项目、action/purpose、起止/撤回、issuer/委托链（不得循环、范围逐段不扩大）；无范围含义的空JSON不解释为通配。Membership LEFT独立于REVOKED（本人退出与管理撤销审计语义不同），到期/暂停即时拒绝；现有表状态及动作枚举不足时只做定点迁移设计，不能用role标签掩盖缺失。对接口/DB RLS/dedicated function同时鉴权，不能用客户端Actor或已签旧roles作为权威，特权敏感写与授权版本/对象版本/CAS及审计原子绑定。短数据库证明只能桥接服务器可信Session，不能代替当前权限/资格；注销/账户停用后重新验证而非等待Cookie TTL。真源失效要清受影响私有缓存/投影、拒绝后续动作，确切错误与回读。

**受保护预览Owner恢复单独限制：** 现有preview-only+feature flag+Vercel SSO+Origin/JSON限制必须KEEP，但“唯一活动operator”并不等于项目或平台指定Owner。目标应绑定平台有效恢复政策、明确登记的唯一恢复账户AccountRef/PrincipalRef及可信预览访问身份/Owner明确受控确认；不允许客户端提交任意目标，不用role数量替代Owner授权。任一绑定/策略不可验证→503 owner_recovery_unavailable，保留常规已获批准的账户恢复，不执行密码重置或新增身份。成功时原子修改指定账户密码、按既有触发器撤早期Session、最小审计不记录秘密；多operator/零operator、错Owner、错误Preview身份/Origin、生产/feature off、重复/撤权及错误未知结果负测。

**验证：** 两个真实隔离Principal（其中普通member）、同一个Owner兼多个岗位、另一个具局部Grant账号；跨项目/精确对象/过期/缩权/撤回/转授超界/旧Session/no-scope/DB绕过均拒绝；每次请求判断和审计actor/权威决策/对象/版本对应。确认H14已存在受控函数、H2通知隔离等正证继续继承，但通用operator守卫及恢复目标选择不是最终身份合同；不得用本设计直接变更生产权限、密码或配置。

### 14.5 设计与运行状态分离
本节是当前统一设计合同，不表示Admin UI、API、Grant数据模型、RLS/GRANT、会话撤权或生产审计已经完整实现。工程落地仍须按MHKA-05及API/PERSISTENCE合同和独立授权施工。

来源：MHKA-00 §2.1；MHKA-02 §15.4；Owner 2026-12-16岗位—权责—账户正式决策；B3 §11.6.4—§11.6.6。


### A18 W3b｜派生治理队列、预约与泛型配置权限限定（施工解释）
Owner待决定必须存在适用有效政策与具名具体Owner保留事项；ResearchTask hold、风险、Reviewer缺失、普通等级申请或来源待补证不自动等Owner审批。治理任务投影按实际源责任/授权；Agent不能取得治理Grant主体地位。普通Reviewer/Publisher可按§14独立具名授权兼任非作者，但实际review/发出版两个动作分别履行，批量不能代签。未来自动排程发布只有明确适用政策、精确Revision的已有独立决定/权利、具名publication.schedule Grant及实际机器执行责任后方可授权；到期重新核实际Grant/资格/Revision/rights；未指定政策拒绝，不得使用普通operator当发布授权。泛型sys setting仅服务端已批准key范围、类型、scope及具名平台权限可读写，初始未证批准清单应空，默认拒未知；不得由setting接口更改专业Grant/Registry、密钥、财务、个人偏好或其他独立合同的配置。实际操作权责与真实审计/回执及可逆受控变更详见Admin V1.7 §9.7—9.9。本条不授予具体权限/新公开政策。
