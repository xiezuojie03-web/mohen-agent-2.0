# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第四十批1项施工准入核验报告

- **能力项：** EXP-018｜视觉舞台优先
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V4.02 §4.2第一阶段步骤1.4
- **核验基线HEAD：** `8d0b7cb975d515ddeceb722cb30abbe323f0f7f4`
- **策略总表基线Blob：** `7b93d67a7cfc38f85dbfa2b3e031b0ff7b637630`
- **第四步I-1能力级B3审查矩阵Blob：** `8e6278d8943f07accb727012db64ecaca0d01662`
- **第二步工程审计矩阵Blob：** `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`
- **B3 V1.42 Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`
- **体验合同：** `specs/EXPERIENCE_CONTRACT.md` Blob `9d001366ffaf8a262abc7883cc5885e0e15bc495`；EXP产品体验合同Blob `0db641a25048096aa31cf8e557489b5d3d06a536`
- **直接代码证据：** `apps/web/app/explore/ExplorePresentation.tsx` Blob `5dc40dfcc6592f93a6bce062365be307aa9a81f7`；`apps/web/app/explore/ExploreWorkbench.tsx` Blob `d03155de1620c57046b149f6f838a516daabc015`；RootLayout/全局MohenHost装配Blob `0461e4d696323d2177c0bdd64f49b6aba4672880`
- **核验边界：** 只读核验当前main源码、B3及体验合同；未运行浏览器E2E，未查询生产数据库/Runtime，未发起生产请求，未修改代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/部署。

## 1. 原始分类与前序结论继承

1. 策略总表将EXP-018列为第1类“设计依据完整”，成熟度`INHERIT_READY_NO_DESIGN_REPEAT`；不重复补充设计，不新增施工任务。
2. 第二步工程审计矩阵V5.04第94行确认：ExplorePresentation将stage作为主舞台铺满导航与页脚之间的可用区域；叙事/证据抽屉默认关闭；右上保留重新唤醒入口，`aria-expanded`同步开合状态；Live与Demo共用该组件。
3. 第四步I-1矩阵EXP-018行确认主舞台优先、辅助面板默认收起及重新唤醒入口有完整设计；当前B3 V1.42定位按EXP工作面章节及附录C.1继承。

## 2. 当前main实际能力核验

- `ExplorePresentation.tsx`以`r4-exp-stage`作为导航与页脚之间的主舞台；叙事与证据辅助抽屉默认关闭，不占据常驻主舞台空间。
- 右上“探索路径”和“依据与原件”入口分别唤醒对应辅助面板；`aria-expanded`反映各自开合状态；Escape按优先级关闭证据面板或叙事面板。
- `ExploreWorkbench`将Live与Demo内容传入同一`ExplorePresentation`，视觉舞台优先的组件布局逻辑没有因模式分叉而另建一套。
- RootLayout唯一全局MohenHost在EXP桌面并列时使工作舞台按dock宽度让位；窄屏降级为overlay。该全局双组件布局属于EXP-017，不在本项重复计入。
- 当前代码与既有设计一致；本批没有发现需要新增设计或工程任务的直接差异。
- 第二步/第四步未取得Live多视口浏览器E2E运行日志；这仅表示验证证据缺失，不推翻当前代码已实现事实，也不等于生产失败。

## 3. 准入结论

**准入状态：`KEEP_IMPLEMENTED_NO_NEW_TASK; KEEP_LIVE_E2E_NOT_VERIFIED; KEEP_G229_G_HOLD`**

- **A/B/C施工：** 不新增A线设计补充、B线工程整改或C线生产证据任务；继承现有已实现的视觉舞台优先行为。
- **验证限制：** Live不同视口、抽屉默认关闭、重新唤醒、独立关闭及舞台空间恢复仍需在获授权环境执行浏览器E2E；当前保持NOT_VERIFIED。
- **范围隔离：** 不将EXP-001/002的Live内容/Session缺口或EXP-017的用户布局偏好持久化缺口重复计入本项；本项只评价舞台优先布局与辅助面板唤醒。
- **G229：** `G_HOLD_RETAINED`，不因本项设计完整或代码存在而解除。
- **设计边界：** 不重开B3设计，不复制ExplorePresentation，不增加常驻栏或第三工作组件。

## 4. 后续责任

1. 现有实现保持；不创建新设计/施工任务。
2. 在后续获授权Live浏览器验证中补充桌面/窄屏、多视口、辅助面板关闭/唤醒、Escape关闭和舞台让位的实际E2E证据。
3. 若未来出现新的合同变更或回归缺陷，再按具体证据定点复核；不得仅因当前E2E未运行而重复派发实现任务。

## 5. 本批执行与状态

- 本批仅核对策略行、第二步工程审计、第四步I-1设计依据及当前main组件实现；未运行测试/E2E、未查询生产PG/Runtime、未执行生产请求。
- 未修改应用代码、API、Schema、Migration、RLS/GRANT、Storage、生产数据、环境变量或部署。
- 本批完成后仅更新策略总表EXP-018四个步骤1.4登记字段；独立报告、策略登记及状态镜像分别写入并回读。
- 步骤1.4累计计数按已完成准入核验项计数，包含无需新增任务/验证待补；本批完成后为42/308。下一项按策略总表原始行序为EXP-019｜用户布局偏好保持。
