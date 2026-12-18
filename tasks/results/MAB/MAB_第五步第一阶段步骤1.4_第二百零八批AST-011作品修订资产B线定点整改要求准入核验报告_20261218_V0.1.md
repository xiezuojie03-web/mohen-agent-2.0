# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第二百零八批AST-011作品修订资产准入核验报告

- 日期：2026-12-18（UTC+8）；仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 执行依据：PLAN V5.79 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 起始main HEAD：`b7b1475598fd73c1be53369e59c5bc8f703c2cd6`；策略总表原始行285；单项独立核验。
- 结论：`PARTIAL_ADMIT_B_TARGETED_FE_BE_DATA_WORK_REVISION_LIVE_HISTORY_RESTORE_AND_ENVELOPE_BINDING_REMEDIATION_REQUIREMENTS_ONLY`。仅准入B线FE/BE/DATA定点整改要求；H-08、86 NOT_VERIFIED、G229 G_HOLD原样继承，不授权代码、Schema、RLS或生产实施。

## 一、设计依据

1. 第四步II-1能力级B3反向审查矩阵CSV原始行32（Blob `ac7a7a588f87de50ee4d0dd74717068da0b1c2bc`）判定AST-011设计依据完整；原审查定位为B3 V1.39 §11.5.4/§11.5.8及KALC §10/§16 work_revision，当前迁移至B3 V1.42 §3.3 S-04。B3-CL-UX-001是全局视觉参数稳定条款，不是WorkRevision能力专属条款ID。
2. 当前B3 V1.42 Blob SHA：`7a82f6410396a44193484311eafc095c3b4c95ee`；§3.3 S-04明确WorkRevision不可变、CAS/幂等、版本比较/恢复，`studio.work_revisions`仅作封套，`publication.work_revisions`承担正式正文真源；不建立第二正文。
3. KALC当前Blob SHA：`ea96bd0c5519e2f2dd0470f67daf841489ea44d7`；§10/§16定义WorkRevision稳定身份、修订、内容快照、来源/依赖、权利、资格和发布边界；保存、研究复用资格、Gate资格、编辑发布审批、动作权利许可是不同谓词。
4. 第二步工程审计矩阵V5.04#L326及步骤1.2第十一批路径报告L24定位FE/BE/DATA差异；设计完整不代表Live历史/恢复和生产链已通过。

## 二、当前main代码直接核验

- **FE：** `apps/web/app/studio/StudioWorkbench.tsx` Blob SHA `68369dce2026a6d193e994c1450b97eb5f8b9007`。L596—L616明确Live真实修订历史读取/恢复为H-08专业HOLD，仅Demo加载版本列表；L620—L675的编辑/恢复逻辑依赖列表和restore接口；L1108—L1132在Live已有作品但无等价正文写入合同的情况下拒绝伪造新Revision；L2403—L2433的历史/对比/恢复UI只在Demo投影。
- **BE API：** `apps/web/app/api/studio/works/[id]/revisions/route.ts` Blob SHA `2d52f4f321306aba0dc551bb84f5ecc8c5f84a31`当前只导出POST；接收plan_id、expected_revision_no、rights_acknowledged并调用commitWorkRevision。不能据Demo调用路径认定Live GET/restore API已接通。
- **BE服务：** `apps/web/lib/studio-director.ts` Blob SHA `9255fb5db8b26596b04df3bdd04be5a323684db3`。commitWorkRevision校验作品/Owner/Project/Plan/已选方案，绑定Project/Delegation/Root/研究snapshot，向`publication.work_revisions`追加不可变正文，计算content_hash，以expected_revision_no和唯一(work_id,revision_no)执行CAS；同内容重试识别为幂等成功，不同并发修订返回冲突。
- **DATA双层：** `publication.work_revisions`保存正式正文、revision_id/no、content/status、content_hash；`studio.work_revisions`另存project/creator、source_and_rights_refs、DirectorPlan/story_seed/agent_context/world_projection dependencies和qualification封套。B3明确后者仅作封套，不得成为第二正文真源；两层精确Revision绑定/状态同步仍未充分验证。
- **发布隔离：** `apps/web/lib/publication.ts` Blob SHA `324e529f98f4d121082eba9b9b2f0e34ff9d9a83`。发布前独立检查provenance、Reviewer决策是否绑定同一精确Revision、逐项媒体权利及专业G5；作品Reviewer审批不能替代G5。
- **权利语义：** commitWorkRevision注释明确`rights_acknowledged`只表示Creator确认“本作不含第三方媒体”；含媒体时须逐件核验，不能把该布尔值作为第三方媒体授权。
- **E2E/Production：** 测试定义存在，但未取得生产WorkRevision创建、局部修改、历史读取/恢复、精确来源/权利/依赖快照回读的真实E2E执行日志。

## 三、B线定点整改要求准入

**FE**
1. Live历史/正文编辑/恢复继续H-08 HOLD；未取得对应专业授权前不得开放真实历史读取、恢复或绕过。
2. 授权后从唯一正式publication.work_revisions读取精确Revision历史，呈现版本号、父修订、保存时间、Plan/来源/权利/资格摘要、错误/冲突/权限状态；支持正文与元数据差异对比。
3. 恢复旧版必须生成新的WorkRevision，不覆盖历史正文；恢复前重新检查当前来源、权利、依赖、资格和项目归属。Demo投影与Live数据明确隔离。

**BE**
1. 保留现有POST commitWorkRevision CAS/幂等路径；补齐受控GET历史与restore新Revision接口及统一请求/响应合同。
2. 校验Work/Project/Owner/Plan/Delegation/Root/研究snapshot/source refs/依赖精确绑定；并发写入一成功一409，幂等重放返回原结果，失败不报成功。
3. 恢复以旧Revision为输入，重新核验当前资格/权利/依赖后追加新Revision；不允许last-write-wins或原地覆盖。
4. 作品审核、G5资格、PublishedPointer和媒体动作权利各自独立；rights_acknowledged不能代替逐项许可。

**DATA**
1. `publication.work_revisions`继续作为唯一正文与revision_no真源。
2. `studio.work_revisions`只作封套/资格/来源依赖元数据；必须精确引用formal_revision_id或等价唯一revision身份，形成一对一、可回读、可失效的typed binding。
3. 保留content_hash、来源/权利/依赖快照、Plan Revision、G5资格和PublishedPointer精确关联；不建立第二正文库，不把studio.asset_revisions当WorkRevision。
4. Schema差异、RLS/GRANT、编辑/恢复权限属于H-02/H-06/H-08专业授权门；本批不授权变更。

## 四、限制与验收

- 86=`NOT_VERIFIED`/`CURRENT_SOURCE_SEARCH_EXHAUSTED_KEEP_NOT_VERIFIED`；G229=`G_HOLD_RETAINED`/`KEEP_G_HOLD_NO_RELEASE`；A_G=G；11领域E00待核实，不推定无依赖。
- 第三步AUDIT_COMPLETE_WITH_HOLDS不等于本项PASS；必须取得可信Production DB身份映射、真实主体/对象/Revision、请求、Runtime/Receipt和终态回执后，才可按原条件定点复核。
- E2E=`NOT_VERIFIED`；实际施工后须验证Live历史读取、对比、恢复生成新Revision、CAS竞争、幂等重放、失败保留草稿、双层Revision精确映射、来源/权利/依赖快照回读、撤权/资格失效阻断、跨Owner/Project隔离及G5/发布指针分离。
- 正式独立Reviewer签署及Owner阶段验收仍PENDING；H-08/H-02/H-06未解除。
- 本批不授权代码/API/Schema/Migration/DB/RLS/GRANT/Storage/Runtime/生产数据/Provider/费用/部署操作；未运行测试/E2E、未访问或写入生产DB、未调用Provider。

## 五、策略表与状态同步

- 仅写入AST-011当前B3 V1.42 §3.3 S-04章节定位及四个步骤1.4字段；能力专属稳定条款ID仍按策略表占位字段保留，不将B3-CL-UX-001误作能力Mapping；保留第5类、FE/BE/DATA部分实现、E2E无法验证、86 NOT_VERIFIED、G229 G_HOLD及A_G=G。
- 本批后正式累计284/308；策略表24项四字段全空，从AST-015（原始行286）及之后开始；部分写入行0。
- 下一项严格按策略总表原始行序为AST-015（原始行286）。
- 原子写入本报告、策略总表、progress、CURRENT、PLAN V5.80、AUTHORITY_INDEX；提交SHA由Git历史核验，不在本报告自引用。
