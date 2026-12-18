# MAB第五步第一阶段步骤1.4｜第二百一十九批 XWK-007 Studio→Personal引用、复制与私有收藏A线设计补充准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 起始main HEAD：`1411258ebc8e9a71f12a5d9793176dd49555ce54`
- 唯一施工计划：PLAN V5.90 §4.2第一阶段步骤1.4
- 执行协议：TASK_EXECUTION_PROTOCOL V0.5；AUTHORITY_INDEX §4.4
- 策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，写入前Blob SHA `7b4b938f5fe1441b0840b4c5ce2e491095990d9f`
- B3唯一施工图：V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`
- Owner产品决策：`MAB-OWNER-PD-20261216-01`，Blob `6f556dd6dba9ce815373b47a8d5ec3e0b48ca25b`

## 1. 本批对象与顺序
- 严格承接第二百一十八批XWK-006（策略总表原始行295）。
- 本批唯一对象：XWK-007｜Studio→Personal Space（策略总表原始行296）。
- 下一项按原始策略行序为XWK-010（原始行297）；不得按能力ID数字顺序重排。
- 本批只准入A线设计补充，不实施代码、API、Schema、Migration、RLS/GRANT、Storage、Runtime、生产数据或部署变更。

## 2. 权威设计与Owner决策

### 2.1 B3当前覆盖
- B3 V1.42 §3.5定义Personal Space工作面；§3.7定义跨工作面连接总则。
- §11.7.4 G3定义PersonalSave/PersonalCollection/PersonalActionNote/Tag：个人对象归Principal所有，保存源对象typed ref、精确Revision和必要摘要；Personal Project内的research_collection/reading_note继续是Project资产，不共用Personal表、Owner、生命周期或API。
- §11.7.4.1规定source_type必须由服务端受控注册表管理，源模块负责验证typed ref/Revision；未登记来源默认拒绝。
- §11.9.1 C-05只定义WATCH↔Personal连接，不是Studio→Personal；§11.9.2要求复用G-05 Envelope/Receipt，目标端重验主体/Owner/Grant/Revision/rights/qualification，不得建立第二交接账本。
- 因此当前设计为部分覆盖：Personal服务与对象模型存在，但缺Studio→Personal专属连接边、对象类型映射、操作分离、ReturnAnchor/Receipt和失败恢复。

### 2.2 Owner PD-06（正式产品方向）
Owner决策MAB-OWNER-PD-20261216-01 §PD-06明确：
1. Reference：默认引用Studio原资产，精确Revision，访问时重新核权；
2. Copy：必须用户明确发起，生成独立资产，不随原资产变化，仍受版权/许可/项目授权限制；
3. Private Collection：个人整理关系独立存在，不代表拥有源资产或获得访问权。
本批按已批准决策转译，不重复提交Owner产品方向决策。

**边界协调要求：** B3关于Personal关系对象“只存typed ref、不复制源正文”与“Studio research_collection/reading_note保持Project资产”的规则继续有效；Owner PD-06的显式Copy应作为独立资产创建流程建模，不得把复制内容塞进PersonalSave/Collection/ActionNote表，也不得把Studio项目资产直接改属个人。若后续设计拟突破此边界，再提交Owner/专业责任方。

### 2.3 专业合同
- API_TOOL_CONTRACT.md §10.1：Personal逻辑操作组、可信Session/Principal、精确source_revision、跨面最小摘要和目标端重新核权；不得机械新增一项一接口。
- API_TOOL_CONTRACT.md §10.4：ContextEnvelope须包含Actor/Session、source/target surface、typed refs@revision、intent/purpose/scope、rights/qualification、ReturnAnchor、expiry/invalidity；封套不是权限Token。
- MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md §2.3：跨面交接必须由用户明确动作触发，目标端重验主体/ACL/项目/权限/rights/qualification，不自动跳页或把点击/停留推断为兴趣。

## 3. 当前main工程证据（静态源码/Schema核验）

| 层 | 当前main路径与Blob SHA | 事实 |
|---|---|---|
| FE｜Studio | `apps/web/app/studio/StudioWorkbench.tsx` `68369dce2026a6d193e994c1450b97eb5f8b9007` L155—190 | Studio Host Adapter提供Project/WorkRevision最小上下文；`getAllowedActions: () => []`，无Studio→Personal动作入口。 |
| FE｜Personal | `apps/web/app/personal/PersonalSpaceWorkbench.tsx` `c9028c9c460d20bc3581cd1ec7f433fffce2feff` L125起 | Live读取Personal principal/saves/collections/action-notes/tags/grants等；不是Studio交接服务。 |
| FE｜Resume | `apps/web/app/personal/components/LiveRegionPanels.tsx` `7fea4790cae1d43b03c117cc7186879fe2fe7328` | LiveResumePanel明确显示服务未接入HOLD；不按浏览痕迹推断恢复项。 |
| BE｜Personal API | `apps/web/app/api/personal/saves/route.ts` `4ef4208d9227bad5106061dbf11199247a14a8c0` | POST要求可信Session、禁止Owner override、解析受控TypedRef、限制relation_type，并返回COMMITTED回执。 |
| BE｜Personal repository | `packages/data-access/src/personal-objects-repository.mjs` `ec51fbb6d084a3d3e49928978c55ec4bf94a8121` | Principal由可信Session取得；写入只存源引用/Revision/必要摘要；幂等Receipt与Owner隔离已定义。 |
| DATA｜个人对象模型 | `supabase/migrations/20261208122000_personal_03_personal_objects.sql` `726f47421163edf363959e5bc9df0ef78dc84fbc` | typed_ref_registry当前只登记work_revision；源模块需精确校验source_id与source_revision；未注册类型默认拒绝。 |

- `apps/web/lib/personal-api.ts` Blob `dab1d3f3224b5761745cd582a53c092a687d0020`。
- API_TOOL_CONTRACT Blob `f21fdd2c134726bda7adfae4b25fd6a183438942`；Experience contract Blob `0db641a25048096aa31cf8e557489b5d3d06a536`。
- 当前路径证据只证明已有Personal服务及Studio上下文，不证明Studio→Personal能力已实现；E2E保持NOT_VERIFIED。

## 4. A线设计补充任务

1. 定义Studio→Personal专属连接Mapping、源/目标责任及用户触发入口。
2. 定义允许引用的Studio对象类型、稳定ID、精确Revision和源模块解析器；与Personal typed_ref_registry的受控登记机制一致，未登记即拒绝。
3. 将Reference/Copy/Private Collection作为三个独立动作：
   - Reference默认只保存typed ref与精确Revision；
   - Copy须用户明确触发、来源权利/许可允许，并生成独立资产身份；不写入PersonalSave/Collection/ActionNote关系表；
   - Private Collection只保存Principal拥有的整理关系/标签/备注，不授予源资产所有权或访问权。
4. 明确Studio Project research_collection/reading_note仍属Project资产；不共用Personal表、Owner、生命周期或API。
5. 定义最小ContextEnvelope、Actor/Session、intent/purpose/scope、rights/qualification、ReturnAnchor、Receipt、有效期/失效标记；目标端重新核验Principal、Owner、Membership/Grant、精确Revision、rights、qualification和撤权。
6. 定义取消、拒绝、来源失效、权限撤销、网络失败、幂等重试、返回Studio原Project/Task/Revision阶段及恢复验收。
7. 复用现有PersonalSave/Repository/Receipt及Studio Project/WorkRevision真源；先完成设计与专业合同一致性复核，不新增平行数据模型或API。

## 5. 准入结论与限制
- 当前分类保持第4类｜设计依据部分覆盖。
- 准入：`ALINE_ADMIT_STUDIO_TO_PERSONAL_DESIGN_SUPPLEMENT_REQUIREMENTS_ONLY`。
- 仅准入A线设计补充，不授权任何代码/API/Schema/Migration/RLS/GRANT/Storage/Runtime/生产数据/部署实施。
- G229 G_HOLD_RETAINED；A_G=G；E2E NOT_VERIFIED；H-09/H-10/H-14/H-15及G0—G5/rights限制保持。
- 本批未运行测试、CI、构建或生产请求。

## 6. 本批结果
- 步骤1.4正式累计：295/308（含HOLD/准入结果）。
- 四字段全空：13项；部分写入：0。
- 当前下一项：XWK-010（策略总表原始行297）。
- 本批不代表Studio→Personal已经实现，不解除任何HOLD/DEFER/NOT_VERIFIED。
