# MoHen Data Contract V3.0（目标）

> DESIGN_TARGET_NOT_APPLIED｜2026-10-15。基于handoff/local-b-20260930@8966d1b和现行P0—P5/BR规范。资料中的专业目标文件，未应用工程；真实Schema/绑定/运行待M0，ZIP未制作，真实G5/MIG-01 HOLD，56正式延期关系DESIGN_HOLD。

## 1｜层与对象

| Stage | Owner layer | 独立Gate | 职责 | 专业标准 |
|---|---|---|---|---|
| D00 | L0 | G0 | 来源准备 | specs/data-production/standards/d00/ |
| D01 | L1 | G1 | 载体读取C | specs/data-production/standards/d01/ |
| D02 | L2 | G2 | 材料理解H | specs/data-production/standards/d02/ |
| D03 | L3 | G3 | 世界构建W | specs/data-production/standards/d03/ |
| D04 | L4 | G4 | 人文发现A | specs/data-production/standards/d04/ |
| D05 | L5 | G5 | 可信发布P | specs/data-production/standards/d05/ |

L0 source_asset；L1 reading_unit；L2 material_observation；L3 world_claim_revision；L4 humanistic_finding_revision是逻辑合同类型，不能据名称推定物理表存在。L5固定六类world_projections、agent_contexts、story_seeds、discovery_paths、map_timeline_projections、evidence_pointers；以artifact_ref.type/id/revision唯一引用。selection_manifest是发布选入记录、consumer_facet是六类内容的用途/消费者分面，均不另成第七类L5；invalidation_event属control。

视觉资产（world.visual_objects，属L3事实对象）**不另成第七类L5**：它经G3七用途之一的合法资格 + 当前G5，投影为①`world_projections.payload.visuals`（视觉舞台分面，供V1–V5展示）②`evidence_pointers`（visual_type=today_photo，返证指针）。consumer=visual_stage消费视觉展示权，consumer=agent只消费其文字引用与来源；二者许可按purpose/scope分别核查，图像展示权≠Agent复刻/下载权≠文字引用权。

## 2｜成果封套

结构约束见`specs/data-production/schemas/artifact-envelope.schema.json`：architecture_generation、artifact_ref、owner_stage、producer_method{id,version}、definition_ref、source_refs、dependency_snapshot、purpose、scope、limitations、created_at。payload按专业对象合同解释；source_refs必须含原资产/版本与定位，不能只给标题。源时间、描绘/发生时间、现代观察时间、资格有效时间不同。

输入须保留type/id/revision及所消费的qualification_ref；revision/version别名只能在版本化映射中统一，不得丢修订号。方法规则源必须可定位到专业原文/章节/源散列；当前工程配置或工具名不等于专业权威。

## 3｜独立资格

结构约束见qualification.schema.json。五态和对象认识状态分离。PASS要求匹配当前架构代际、对象修订、用途namespace/code/version、范围、消费者、依赖、有效区间/长期依据及独立审计。有效区间必须valid_from<valid_until且时区明确；JSON Schema只验证形状/格式，跨字段时间顺序和当前依赖须语义校验。null/未审不默认PASS。

Gate审计Owner独立于成果生产者，追加前序决定引用，活动资格投影以确定顺序计算；禁止旧五门PASS直接继承新六门。某一消费者资格不代表另一消费者资格。

## 4｜输入输出与控制封套

method route decision须run_id、method_id/version、输入refs、purpose、consumer、snapshot、selection及理由。Adapter须返回artifact_drafts[]、producing_method、source/locator_refs、limitations[]、control_requests[]及机器/人类报告字段。Gate独立返回qualification decisions[]。stage result显式区分produced_refs、qualification_refs、eligible_handoff_refs、blocked_refs、control_events与disposition；不得取首输出键猜交接。

control.invalidation_event须change_event_ref、changed_dependency_ref、affected_publication_revisions、affected_purpose_scope_consumers、dependency_paths、reason、suspension_request、recheck_request。事件写入不需新G5许可；消费者立即重核事实前提，Gate随后追加裁决。

## 5｜类型和权利不变量

L1读取≠L2证据≠L3事实≠L4解释≠L5可消费表达。G3七用途、G4五用途、G0资产操作权利/G1技术用途各保原义；G5显式引用上游用途和发布动作，未知映射HOLD，不拼成裸字符串全链通用。

可研究、可引用、可展示、可下载/裁剪/变换分别核查，版权缺口不以修改文案解决。Geometry is a Claim；现代地点不自动证明历史位置或实测路线。支持/反证与未决争议不能被发布丢弃。

## 6｜持久化和边界

每L成果唯一阶段Owner，独立G写资格，控制事件有明确唯一Owner，Guard只读判阻断。业务Adapter不获得通用control.*写权限。真实表列/PK/FK/索引、版本字段和Gate存储由PERSISTENCE_BINDING_CONTRACT与M0映射确定；候选写入不进入公开缓存，发布激活须当前资格。

## 7｜实际消费者

统一L5读取服务接ask/materials API及页面冻结数据加载，禁止一条路径受G5而另一条靠旧status/静态JSON绕过。静态数据只能是版本化授权快照或明确隔离演示fixture，过期不能fallback旧知识。Evidence on Demand返回具体修订/证据/读取/原件局部链，缺失明确BLOCKED/partial，不静默消失。

## 8｜失败、审计、报告

空输出与失败/未执行区分；局部成功按refs报告，不给整批假PASS。run恢复/重试带不可变快照，失败回责任Owner；回滚不能恢复已撤资格。Machine报告、Human Review schema及场景验收为合同的一部分。Schema形状通过不等于事实正确、算法有效或运行Gate通过。



## 7｜空间证据主张与配准/重建元数据（2026-12-03）

空间表达必须以可追溯的SpatialEvidenceClaim为语义约束；它是对来源材料和空间主张的描述，不等于已验证几何、不自动构成L3事实或G资格。适用时至少能追溯：

- `claim_ref`：稳定主张身份；
- `source_ref@revision`：原始地图、测绘、文献、考古或其他来源的精确身份/版本；
- `claim_kind`：全局配准、局部配准、锚点关联、解释性空间重建或原图叙事；
- `method_ref@version`：使用的配准/重建/关联方法及版本；无方法时明确不适用；
- `valid_extent`：主张实际有效的空间范围；S2局部范围不得外推；
- `control_basis`：控制点、地标、文献依据、考古依据或其他支撑；不得补造；
- `spatial_reference`：坐标参考/基准，仅在确实适用且有来源时提供；
- `accuracy_or_uncertainty`：精度、误差范围、置信或不确定性描述；不得以视觉贴合代替；
- `temporal_scope`：主张适用的历史时期/版本；
- `epistemic_status`：支持、候选、推测、争议、UNKNOWN等适用认识状态；
- `rights_and_qualification_refs`：当前动作所需权利和资格引用；
- `provenance`：创建者、来源链、审核/变更时间和审计引用。

S1全局配准必须具有覆盖全图的控制依据和误差/精度描述；S2局部配准必须限定有效窗口；S3锚点关联必须有锚点身份和来源，不得伪装坐标变换；S4空间重建必须说明方法、时间范围和不确定性；S5原图叙事保留原图空间，不强制提供现代坐标。五种呈现子型由MHKA-02下位体验合同定义，数据语义由本节承接。

本节定义逻辑语义和最低证据要求，不规定数据库表、列名、PostGIS类型、坐标转换算法、配准服务、误差模型实现或迁移DDL。物理绑定由PERSISTENCE_BINDING_CONTRACT负责；接口由API_TOOL_CONTRACT负责；权限/权利由SECURITY_ACCESS_CONTRACT与MHKA-03负责。当前代码/数据未能提供上述证据时，状态为UNKNOWN/NOT_VERIFIED/HOLD，不得降格为视觉推测后公开。


## 7.1｜H1历史空间证据实际字段映射（2026-12-03）

| 语义对象 | 当前物理来源 | 服务表达边界 |
|---|---|---|
| 历史空间实体 | world.entities：canonical_label、entity_type、temporal_scope、spatial_scope、aliases | spatial_scope.textual_position只表示文字位置，不转换为坐标 |
| 空间主张 | world.historical_space_claims：claim_type、geometry_claim、spatial_relation、time_scope、precision、uncertainty、expression_rule、maturity | 空间关系不等于几何；geometry_claim存在也不代表经过验证 |
| 证据材料 | evidence.material_evidence：source_id、source_version_id、locator、spatial_applicability、uncertainty、maturity | 未记录空间适用性时必须标记缺失 |
| 来源及版本 | source.sources、source.source_versions | 提供来源URI/目录号、原始定位、版本标签、校验和、元数据及权利快照 |
| 主张—证据关系 | world.historical_space_claim_evidence | supports、contradicts、contextualizes；关联不自动证明证据有效 |

H1服务对未记录的认识状态、方法、有效范围、控制依据、空间参考系、权利与资质依据及主张来源链明确返回缺口。几何验证和地图投影均未实现，服务不生成坐标、边界或地图投影。

当前真实数据覆盖为：106个空间实体、98个文字位置描述；历史空间主张0条、主张—证据关联0条、177条材料证据中空间适用性非空0条，PostGIS未安装。此数据状态是实际数据库查询结果，不是测试样例或推测。


## 7.2｜H2空间证据服务验证与真实数据边界（2026-12-03）

- H2通过认证API及隔离PG17 Fixture验证主张、证据、来源、来源版本、supports/contradicts/contextualizes、时间范围、精度、不确定性、权利元数据和空间适用性缺失状态。
- 文字位置仍作为文字位置返回；未验证几何的`geometryRenderable=false`；空间关系不等于几何；空间验证和地图投影保持`NOT_IMPLEMENTED`。缺失证据返回空关联，不编造事实。
- Fixture数据明确为合成隔离数据，不得作为生产历史事实、来源证明或地图坐标。
- 生产真实数据：历史空间主张0、主张—证据关联0、空间适用证据0；PostGIS未安装。H-18真实数据正向验收BLOCKED，须先具备真实来源、版本、定位、权利、主张关联、空间适用性和不确定性证据。
- H2覆盖统计Migration已按当前topic过滤后的主张及关联证据计算；无匹配topic时各项覆盖计数归零。Migration版本`20261203104507`已应用。
