# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第四十一批1项施工准入核验报告

- **能力项：** EXP-019｜用户布局偏好保持
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V4.03 §4.2第一阶段步骤1.4
- **核验基线HEAD：** `63e0d392558990221a79f4a6f4f18ea4dc18fde3`
- **策略总表基线Blob：** `2f0bbbf9fdd12d3cc7fe9fb964a07932e31e9796`
- **第四步I-1能力级B3审查矩阵Blob：** `8e6278d8943f07accb727012db64ecaca0d01662`
- **第二步工程审计矩阵Blob：** `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`
- **B3 V1.42 Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`
- **Experience Contract：** `specs/EXPERIENCE_CONTRACT.md` Blob `9d001366ffaf8a262abc7883cc5885e0e15bc495`
- **直接代码证据：** RootLayout `0461e4d696323d2177c0bdd64f49b6aba4672880`；MohenHost `dc02569d74e38bcf29cd48ebc1ba82385cd8d872`；host-context `725a7b80f755af1176f96c0351d80ec5cf2ccbeb`；ExplorePresentation `5dc40dfcc6592f93a6bce062365be307aa9a81f7`；host-state `2a4d3ac0059be04dcb628a91cf25adb9c904d338`
- **核验边界：** 只读核验当前main源码、Experience合同、B3及既有迁移/接口证据；未运行测试/E2E，未查询生产数据库/Runtime，未发起生产请求，未修改代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/部署。

## 1. 原始分类与前序结论继承

1. 策略总表将EXP-019列为第5类“工程实现缺陷，但设计依据完整”，责任主线B｜工程缺陷定点整改；FE部分实现，BE/DATA未实现，E2E无法验证。
2. 第四步I-1矩阵EXP-019行确认`uiPreferences`独立于EPHEMERAL ObservationState，需保留最新用户布局偏好及跨追问/回退/恢复语义；当前B3 V1.42定位为EXP工作面章节、全局Host及附录C.1。
3. B3 V1.42 §0.4稳定条款索引中，`B3-CL-HOST-001`定义唯一Host、三条状态轴与跨工作面协作边界；当前位置为§1.1、§2.2、§3.7、§6.1。本批将策略行原通用提示语定点纠正为该稳定条款ID，并补充位置；不修改B3正文或历史审查报告。

## 2. 当前main实际能力核验

### 2.1 已有临时偏好状态

- RootLayout一次性装配`MohenHostProvider`；`host-context.tsx`在根级React Context中维护`presentation`（overlay/docked）、`dockWidth`、`open`、muted及autoHint等状态。
- 这些根级状态在同一SPA根布局存续期间可跨工作面路由切换保持；EXP/Studio/WATCH桌面并列、dock宽度调节、窄屏降级行为由全局Host统一承载。
- 但presentation/dockWidth/open均为React`useState`，没有localStorage、用户偏好API或服务端持久化读取/写入；整页刷新后Host关闭、布局回到默认值、dockWidth回到400px。SPA内存态不等于持久化用户偏好。
- `ExplorePresentation.tsx`内部的`narrativeOpen`与`evidenceOpen`又是页面组件本地状态；页面重新挂载时重置，未与根级Host或ExperienceState uiPreferences同步。

### 2.2 设计合同与缺失实现

- EXPERIENCE_CONTRACT §2.1的ExperienceState明确包含`uiPreferences`，最低字段为dock mode、visibility、size、position，并规定恢复历史体验快照时恢复语义状态但保留用户最新UI偏好。
- `uiPreferences`与EPHEMERAL ObservationState不是同一对象；不能把一次性React状态、观察视口状态或DemoSession快照冒充用户布局偏好真源。
- 当前main没有发现正式布局偏好保存/读取API、用户设置同步或Explore Session偏好状态更新链；两份ExploreSession迁移也没有用户级/会话级layout_preferences、panel_visibility、size、dock_position等字段/事件。
- PERSISTENCE_BINDING_CONTRACT中的Personal Preference属于个人域数据，不等同ExperienceState.uiPreferences；不能未经设计映射就复用或混存。
- 本批没有查询当前生产PG目录，因此不对生产物理Schema作超出仓库迁移/源码证据的推断。

## 3. 施工准入结论

**准入状态：`PARTIAL_ADMIT_B_EXISTING_ROOT_HOST_PREFERENCE_RETENTION_ONLY; HOLD_CROSS_REFRESH_USER_UI_PREFERENCE_PERSISTENCE`**

- **可继承范围：** 继承根级Host在同一SPA生命周期内对dock mode/width/visibility的临时保持；本批不新增FE实现，不另建偏好状态管理器。
- **不准入的持久化范围：** 不准入跨刷新、跨设备、历史体验快照恢复时的用户uiPreferences保存/读取；不新增API、Schema、Migration、RLS/GRANT、Storage或第二套用户偏好真源。
- **局部状态限制：** ExplorePresentation内部叙事/证据抽屉状态仍为页面局部状态；不得宣称已与用户偏好或服务端ExperienceState绑定。
- **授权边界：** 需要Experience、API、Persistence、Security专业责任方明确Owner、偏好真源、版本/恢复规则及授权后，方可提出持久化施工准入；MAB第五步总体授权不自动授予数据库/权限/生产操作。
- **G229：** `G_HOLD_RETAINED`，不因本批有限状态继承解除。
- **E2E：** `NOT_VERIFIED`；未取得跨路由、整页刷新、跨设备及历史体验恢复后偏好保持的Live运行证据。

## 4. 解锁条件与后续责任

1. Experience Owner明确uiPreferences的唯一真源、用户Owner、匿名/登录切换、跨设备同步、版本和历史快照恢复优先级。
2. API/Persistence/Security Owner定义并审查最小读写服务、用户隔离、授权、失败关闭和回退方案；不得将Personal Preference或DemoSession直接当作真源。
3. 取得API/Persistence/Security及必要数据库/迁移/RLS/GRANT专项授权后，才可实现持久化。
4. 在获授权环境验证SPA路由切换、刷新、重新登录、跨设备、历史体验恢复、撤权/账户切换和旧偏好失效；恢复语义状态时保留用户最新偏好。

## 5. 本批执行与状态

- 本批仅核对当前策略行、第二步工程审计、第四步I-1、Experience Contract、全局Host和当前main代码；未运行测试/E2E、未查询生产PG/Runtime、未执行生产请求。
- 未修改应用代码、API、Schema、Migration、RLS/GRANT、Storage、生产数据、环境变量或部署。
- 本批定点补正策略总表EXP-019当前B3稳定条款ID及V1.42章节定位，并更新四个步骤1.4登记字段；独立报告、策略登记及状态镜像分别写入并回读。
- 步骤1.4累计计数按已完成准入核验项计数，包含有限准入/HOLD；本批完成后为43/308。下一项按策略总表原始行序为EXP-020｜探索轨迹。
