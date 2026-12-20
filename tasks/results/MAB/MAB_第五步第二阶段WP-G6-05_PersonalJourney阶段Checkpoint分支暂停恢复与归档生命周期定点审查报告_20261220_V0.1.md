# 墨痕2.0｜MAB第五步第二阶段 WP-G6-05｜Personal Journey阶段、Checkpoint、分支、暂停恢复与归档生命周期定点审查报告

版本：V0.1｜日期：2026-12-20（UTC+8）
起始main HEAD：75139cf4747a674aae7180a1dfb5ba41a28b9454
能力分母：PER-012、PER-013、PER-014、PER-015、PER-016（5项）
原专业责任：STC-04 Personal Journey；Agent仅提供建议，不拥有Journey正式状态。

## 1. 准出结论

**WP-G6-05：READY_WITH_LIMITATIONS。** B3已有Journey对象、阶段/Checkpoint、分支、暂停/恢复、归档等设计依据；当前main只有LiveJourneyPanel结构和明确HOLD，没有Journey API、Repository、服务或Personal数据表。生产Personal schema未见Journey对象。该包已完成设计依据回溯、FE/BE/DATA差异、KEEP/ADAPT/ADD及不准入、责任边界、验收判据和执行方分离式反向复核。

当前没有生产Journey数据可证明旅程创建、Checkpoint恢复或分支生命周期已经运行；不得以静态UI、枚举状态或Demo旅程冒充Live能力。

## 2. 设计依据回溯

- B3 V1.64 §11.7.1（Personal Journey区域）、§11.7.3（用户主动行为）、§11.7.4（Personal对象/来源引用）、§11.7.7（Personal持久化与API）、§11.7.8（隐私/授权）。
- `apps/web/app/personal/components/LiveRegionPanels.tsx`中的LiveJourneyPanel明确列出多旅程、主干/分支、阶段、Checkpoint、未解决问题及创建/编辑/分支/暂停/恢复/归档/重开/回顾等预期行为，但状态为NOT_CONNECTED/HOLD。
- 308项策略表V0.2：PER-012—PER-016均为分类5，设计依据完整、FE/BE/DATA未实现；需定位实际工程落点并形成后续整改准入，不以E2E未运行代替实现差异判断。

## 3. 当前main与生产实现核验

| 能力 | 设计目标 | 当前main/生产事实 | 判断 |
|---|---|---|---|
| PER-012 我的旅程 | 用户创建/编辑多个Journey，保留主干/分支与状态 | LiveJourneyPanel只显示HOLD和说明；无Journey API/Repository/服务；personal schema无journeys表 | FE结构存在，BE/DATA未实现 |
| PER-013 阶段与Checkpoint | 每个节点有阶段、Checkpoint、未解决问题与来源/版本 | 无Journey节点/阶段/Checkpoint持久化；不得借用Studio research_tasks checkpoint作为Personal Journey | 未实现 |
| PER-014 旅程分叉 | 从指定节点创建分支，保留父子关系与来源，不覆盖主线 | 无分支服务/父子引用/分支事件 | 未实现 |
| PER-015 暂停与恢复 | 保留当前状态、Checkpoint和未解决问题，恢复前重新校验来源/权限 | 无暂停/恢复API或恢复回执 | 未实现 |
| PER-016 旅程归档 | 归档/重开/回顾，保留历史与审计，不等于删除 | 无归档状态持久化或归档事件 | 未实现 |

Personal schema当前12张表，没有Journey、JourneyNode、JourneyCheckpoint、JourneyBranch或JourneyEvent。当前LiveJourneyPanel显示的状态枚举和操作列表只是设计/界面提示；未见真实写入、状态迁移或恢复链。

## 4. KEEP / ADAPT / ADD / 不准入

### KEEP
- Journey由用户明确创建、编辑、分支、暂停、恢复和归档；
- Agent建议不自动成为正式节点或覆盖用户主线；
- 每个节点保留阶段、Checkpoint、未解决问题及来源/版本；
- 分支保留父节点、分支起点与历史，不能覆盖原主线；
- 暂停/恢复和归档/重开均保留可追溯事件；
- Personal Journey与Studio Project/ResearchTask、EXP Session、WATCH Session分属不同真源。

### ADAPT
- 建立唯一Personal Journey服务与Repository，提供Journey/Node/Branch/Checkpoint/Status事件的事务化状态迁移；
- 创建/编辑/分支/暂停/恢复/归档/重开均绑定可信Principal与Owner；
- Checkpoint保存最小恢复上下文、精确来源TypedRef@Revision、未解决问题与ReturnAnchor；源工作面仍持有源内容；
- 恢复前重新验证源对象、Revision、Grant、purpose、scope、rights和当前状态；
- 分支必须保留parent_journey/node与branch_origin，禁止覆盖主线或把Agent候选直接写入；
- 归档是可追溯的生命周期状态，不等于删除Journey或源业务对象。

### ADD
- 本包不新增Mapping、第二Checkpoint真源或通用跨工作面状态服务。
- 不预设数据库Schema；由STC-04依据B3既有对象合同提交最小实现差异，再由G7核验Migration/RLS/GRANT。

### 不准入
- 自动生成正式Journey或自动改变主线；
- 用Studio ResearchTask、EXP Session或WATCH playhead冒充Personal Journey Checkpoint；
- 根据浏览/点击/停留推断用户阶段或自动分支；
- 分支覆盖主线、归档删除源对象、恢复绕过Owner/Grant；
- Demo/静态枚举冒充真实Journey；
- 本包不执行生产Schema/API/Migration/RLS/GRANT/Runtime/部署修改。

## 5. 专业责任与验收标准

- STC-04：Journey对象、状态机、节点/分支/Checkpoint、Personal UI与恢复体验。
- STC-02/03/05：只提供各自来源对象、精确Revision、资格与rights；不把源端状态交由Personal修改。
- G7：数据库表/函数/权限/迁移账本与运行身份。

验收至少要求：
1. Journey和Node有稳定ID、Owner、版本和状态；
2. Checkpoint与来源TypedRef@Revision精确绑定；
3. 分支保留父节点、分支起点、创建原因和历史；
4. 暂停/恢复可幂等重放，恢复前重新校验Owner/Grant/Revision/rights；
5. 归档/重开保留事件和历史，不误删源业务对象；
6. Agent候选只有用户明确接受后才能成为正式节点；
7. 成功空态、读取失败、未连接、暂停、归档和恢复失败状态分别呈现；
8. 有真实事务、状态前后、回执、审计和定向测试证据。

## 6. 独立反向复核与结论

反向复核确认：未把Journey状态枚举当作数据模型；未把Checkpoint说明当作持久化实现；未把Studio Task/EXP Session/WATCH playhead混为Journey真源；未把Agent建议当作用户确认；未将归档误作删除；未虚构生产Journey记录或Demo验证。

**最终状态：READY_WITH_LIMITATIONS。** Journey FE结构存在，BE/DATA服务未实现；五项能力的工程差异和验收条件已明确。没有新的Owner产品行为决策阻断本包设计依据准出。该限制不阻断WP-G6-06和WP-G6-07继续执行。

本包未修改代码/API/Schema/Migration/RLS/GRANT/生产数据/Storage/Runtime/Provider/部署；未读取个人内容；未启动第三阶段或STC交接。
