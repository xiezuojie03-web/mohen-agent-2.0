# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第三十九批1项施工准入核验报告

- **能力项：** EXP-017｜双组件独立布局
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V4.01 §4.2第一阶段步骤1.4
- **核验基线HEAD：** `004401a914f7ae23f924a45b3e3c6ce6de2ba63b`
- **策略总表基线Blob：** `804ebab7adc0909974c959c9f8381cc37fcf9b07`
- **第四步I-1能力级B3审查矩阵Blob：** `8e6278d8943f07accb727012db64ecaca0d01662`
- **第二步工程审计矩阵Blob：** `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`
- **B3 V1.42 Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`
- **Experience Contract：** `specs/EXPERIENCE_CONTRACT.md` Blob `9d001366ffaf8a262abc7883cc5885e0e15bc495`
- **直接代码证据：** RootLayout `0461e4d696323d2177c0bdd64f49b6aba4672880`；MohenHost `dc02569d74e38bcf29cd48ebc1ba82385cd8d872`；host-context `725a7b80f755af1176f96c0351d80ec5cf2ccbeb`；host-state `2a4d3ac0059be04dcb628a91cf25adb9c904d338`；five-ui.css `6244a8040705c255def9d97605e9a4a21b6ec8ae`；ExplorePresentation `5dc40dfcc6592f93a6bce062365be307aa9a81f7`
- **核验边界：** 只读核验当前main的RootLayout、全局Host、Host状态/布局及Experience合同；未运行浏览器E2E，未查询生产数据库/Runtime，未修改代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/部署。

## 1. 原始分类与前序结论继承

1. 策略总表将EXP-017列为第5类“工程实现缺陷，但设计依据完整”，责任主线B｜工程缺陷定点整改；FE部分实现，BE/DATA未实现，E2E无法验证。
2. 第四步I-1矩阵EXP-017行确认双组件独立布局与舞台优先有设计；历史B3定位为V1.39 §11.4.2、§11.4.6，当前结构应按B3 V1.42稳定条款与章节定位。
3. B3 V1.42 §0.4稳定条款索引明确：`B3-CL-HOST-001`定义唯一Host、三条状态轴与跨工作面协作边界，当前位置为§1.1、§2.2、§3.7、§6.1。EXP-017策略行原`current_B3_stable_clause_id`仅填通用提示语，非正式稳定ID；本批将其定点纠正为`B3-CL-HOST-001`，并补充当前章节位置，不修改B3正文或历史审查报告。

## 2. 当前main实际能力核验

### 2.1 双组件真实关系

- 根级`RootLayout`一次性装配`MohenHostProvider`与唯一`MohenHost`；EXP页面由`ExplorePresentation`承载Visual Stage。故EXP双组件是“探索舞台 + 全局墨痕”，不是ExplorePresentation内部的“探索路径/依据与原件”两个抽屉。
- `host-state.ts`的`DOCKED_SURFACES`明确包含`exp`、`studio`、`watch`；HOME/Admin/Personal不在并列工作面内。
- `MohenHost`提供overlay/docked切换；桌面宽视口可并列，面板宽度320—520px、默认400px；用户主动切换后当前组件生命周期内尊重其选择。
- `host-context`在宽度低于1100px时自动从docked降级overlay；docked时设置`body[data-mohen-docked]`和`--mohen-dock-width`。
- `five-ui.css`通过`body[data-mohen-docked="true"] .mo-shell-main`设置右侧让位，真实收缩工作舞台；不是三栏布局。Live与Demo都使用同一全局Host，Live仅保持未接入/HOLD，不产生任务或回执。
- 因此，第二步矩阵EXP-017对`ExplorePresentation`内部两个抽屉的描述不能完整代表双组件布局；本批补充核对全局Host路径。内部抽屉的独立开合属于辅助Surface，不等同于Visual Stage与全局墨痕双组件。

### 2.2 用户布局偏好与持久化差异

- `MohenHostProvider`中的presentation、dockWidth、open均为React`useState`；未发现localStorage、用户偏好服务或服务端持久化接线。刷新后面板关闭、布局模式回到默认overlay、宽度回到400px；宽屏首次打开时默认并列。
- `EXPERIENCE_CONTRACT` §2.1明确ExperienceState包含`uiPreferences`，最低包括dock mode、visibility、size、position；历史体验快照恢复语义状态时保留用户最新UI偏好。
- 当前代码已实现主要FE并列/浮动/宽度/响应式行为，但未实现用户偏好持久化、位置/尺寸恢复及跨刷新/跨设备偏好保持。
- 本批未找到或验证现有可复用的正式用户布局偏好服务；不推定存在未读的持久化实现，也不因React本地状态认定已满足ExperienceState偏好合同。

## 3. 施工准入结论

**准入状态：`PARTIAL_ADMIT_B_FE_EXISTING_DOCKED_OVERLAY_LAYOUT_VALIDATION_ONLY; HOLD_UI_PREFERENCE_PERSISTENCE_AND_RESTORE`**

- **继承/准入FE范围：** 继承现有唯一全局MohenHost的overlay/docked切换、320—520px宽度调节、EXP/Studio/WATCH桌面并列、窄屏自动降级及工作舞台让位；仅允许针对现有行为开展定向浏览器/响应式验证与必要的局部缺陷修正，不得重复建设第二Host或重新实现已存在的布局机制。
- **不准入的FE扩展：** 不在本批新增拖拽、自定义任意坐标、第三栏、第二Host或改变双组件产品关系；如提出新增布局模式，须另有明确设计依据。
- **HOLD的BE/DATA范围：** 用户级dock mode/visibility/size/position偏好持久化、跨刷新/跨设备恢复及历史体验快照恢复继续HOLD；本批不新增API/Schema/Migration/RLS/GRANT/Storage或用户偏好表。
- **状态边界：** 布局/面板状态不得改变EXP Focus、Candidate、Transition、Trail/Branch或EvidenceContext；窄屏降级不得被记录成用户主动修改偏好。
- **G229：** `G_HOLD_RETAINED`，不因本批FE有限准入解除。
- **E2E：** `NOT_VERIFIED`；尚无Live真实浏览器多视口布局及偏好恢复运行证据。

## 4. 后续解锁条件

1. 先对现有Host执行桌面/窄屏、首次打开、手动切换、宽度调整、舞台让位和返回工作面的定向浏览器验证；不得把Demo验证冒充Live验证。
2. 如需实现用户偏好持久化，先由Experience/API/Persistence/Security专业责任方明确用户Owner、偏好真源、版本、恢复优先级、跨设备同步及匿名/登录迁移规则。
3. 取得对应API/Persistence/Security及必要数据库/迁移/权限专项授权后，才可实现uiPreferences持久化；历史快照恢复必须保留用户最新偏好。
4. 保持唯一Host、EXP/Studio/WATCH并列范围、窄屏overlay降级和舞台让位规则；不增加第三组件或重复Host。

## 5. 本批执行与状态

- 本批只读核验当前main源码与Experience/B3合同；未运行浏览器E2E、未查询生产PG/Runtime、未执行生产请求。
- 未修改应用代码、API、Schema、Migration、RLS/GRANT、Storage、生产数据、环境变量或部署。
- 本批定点补正策略总表EXP-017当前B3稳定条款ID及V1.42章节定位，并更新四个步骤1.4登记字段；独立报告、策略登记及状态镜像分别写入并回读。
- 步骤1.4累计计数按已完成准入核验项计数，包含有限准入/HOLD；本批完成后为41/308。下一项按策略总表原始行序为EXP-018｜视觉舞台优先。
