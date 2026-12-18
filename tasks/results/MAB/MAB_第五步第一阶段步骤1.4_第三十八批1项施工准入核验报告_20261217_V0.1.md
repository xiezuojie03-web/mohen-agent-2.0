# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第三十八批1项施工准入核验报告

- **能力项：** EXP-016｜叙事面板状态控制
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V4.00 §4.2第一阶段步骤1.4
- **核验基线HEAD：** `5398cfea9aa6260fad05037031bdc0b4905c7e59`
- **策略总表基线Blob：** `dc70ff6ce8abcda73ef601de58c00f7bf897c425`
- **第四步I-1能力级B3审查矩阵Blob：** `8e6278d8943f07accb727012db64ecaca0d01662`
- **第二步工程审计矩阵Blob：** `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`
- **B3 V1.42 Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`
- **EXP专业规范：** `tasks/implementation/PDW/唯一设计初稿交付包/技术规范/EXP/EXP探索导演与探索对象状态技术规范_V1.1.md`（当前内容V1.2），Blob `1defe6824136befda326052ea08c9e30cb74a288`
- **体验合同：** `specs/EXPERIENCE_CONTRACT.md` Blob `9d001366ffaf8a262abc7883cc5885e0e15bc495`；`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` Blob `0db641a25048096aa31cf8e557489b5d3d06a536`
- **直接代码证据：** `apps/web/app/explore/ExplorePresentation.tsx` Blob `5dc40dfcc6592f93a6bce062365be307aa9a81f7`；`apps/web/app/explore/ExploreWorkbench.tsx` Blob `d03155de1620c57046b149f6f838a516daabc015`
- **ExploreSession迁移：** `202610281000_explore_sessions.sql` Blob `b7bfe557f9a9fb7b8e62d8cf9d85bd1adc1bad7a`；`202610291500_explore_session_manage.sql` Blob `e0c1ef5c658f9a8f40c82b7e872c004edbb3a98f`
- **核验边界：** 只读核验当前main源码、设计合同、既有迁移及前序审计；未运行测试/E2E，未查询生产数据库或Runtime，未发起生产请求，未修改代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/环境变量/部署。

## 1. 原始分类与前序结论继承

1. 策略总表将EXP-016列为第5类“工程实现缺陷，但设计依据完整”，责任主线B｜工程缺陷定点整改；FE部分实现，BE/DATA未实现，E2E无法验证。
2. 第四步I-1矩阵EXP-016行确认叙事面板显隐与状态控制有设计；历史定位为B3 V1.39 §11.4.2—§11.4.3、§11.4.6，当前B3 V1.42定位§3.2 X-02及附录C.1。
3. 步骤1.2第二批已完成EXP-016直接代码路径定位；本批继承，不重复步骤1.2。

## 2. 当前main实际能力核验

- `ExplorePresentation.tsx`内部以布尔值`narrativeOpen`控制叙事/探索路径面板；默认隐藏，按钮切换展开/收起，Escape关闭，`aria-expanded`反映当前布尔状态。
- Live面板内容目前是只读说明文字；Demo模式可显示探索事件/路径。当前没有“轻提示/摘要态→展开态”的多级呈现状态。
- `narrativeOpen`是React组件本地状态；ExploreWorkbench没有把它绑定到ExploreSession，也没有服务端状态迁移、幂等操作或状态回执API。
- 两份已读取的ExploreSession迁移文件仅定义会话基础元数据及标题/归档字段，没有叙事面板状态、布局偏好、状态版本或面板状态事件的持久化定义；本批未查询当前生产PG，不据此推断生产物理Schema全貌。
- EXP专业规范当前内容V1.2 §5要求服务端持久化Session/Focus/Transition/Trail/Branch并支持版本/幂等/恢复；EXPERIENCE_CONTRACT §9.2将COLLAPSE_PANEL、CHANGE_LAYOUT等列为有事件语义的操作，写操作须有事件ID、Session、Actor、幂等键、expected_session_version和COMMITTED回执。
- B3 V1.42 §3.2 X-02明确H-12未关闭前不开放完整持久化；任何新增对象/事件/持久化需EXP/API/Persistence/Security/Agent专业Owner及专项授权。

## 3. 施工准入结论

**准入状态：`PARTIAL_ADMIT_B_FE_ONLY_NARRATIVE_PANEL_TRANSIENT_STATE; HOLD_H12_SESSION_PERSISTENCE_AND_CROSS_REFRESH_RESTORE`**

- **准入FE范围：** 仅允许在现有`ExplorePresentation`中实现叙事面板的本地、临时多级显示状态（关闭/轻提示或摘要/展开），明确状态转换、返回/关闭及Escape行为，并保持可访问性状态表达；仅使用已有`narrative`内容或明确不可用提示，不生成新的叙事事实。
- **不准入BE/DATA：** 不新增Session字段、面板状态事件、服务端状态API、布局偏好、Checkpoint或恢复服务；不修改数据库/Schema/Migration/RLS/GRANT/Storage。
- **H-12限制：** 面板状态只允许当前组件生命周期内的临时UI状态；刷新、跨设备、会话恢复后的状态恢复继续HOLD，不得显示为已持久化。
- **状态边界：** 面板展开/收起不得改变Focus、Candidate、Transition、Trail/Branch或EvidenceContext；不得把面板状态事件伪装为正式探索路径事件。
- **G229：** `G_HOLD_RETAINED`，不因FE有限准入解除。
- **E2E：** `NOT_VERIFIED`；本批只做准入核验，未运行测试。未来FE实现须有组件级状态转换/键盘可访问性测试；Live跨刷新恢复仍须等H-12解锁后另行验收。

## 4. 后续解锁条件

1. 先按本批FE范围完成本地多级状态表达，保证关闭/轻提示或摘要/展开状态清晰，Escape和显式关闭行为一致。
2. 如需持久化或跨刷新恢复，先由EXP/Experience/API/Persistence/Security专业责任方明确状态对象、事件语义、Owner、版本、幂等、回执与恢复边界。
3. H-12及相应专业专项授权未满足前，不增加服务端状态字段/API/事件，不声称状态已保存或可跨会话恢复。
4. 后续能力验收必须区分FE瞬时状态通过与BE/DATA持久化完成，不得用本批FE有限准入标记EXP-016整体完成。

## 5. 本批执行与状态

- 本批仅进行只读源码、合同、迁移及前序证据核验；未运行测试/E2E、未查询生产PG/Runtime、未执行生产请求。
- 未修改应用代码、API、Schema、Migration、RLS/GRANT、Storage、生产数据、环境变量或部署。
- 本批完成后仅更新策略总表EXP-016四个步骤1.4登记字段；独立报告、策略登记及状态镜像分别写入并回读。
- 步骤1.4累计计数按已完成准入核验项计数，包含有限准入/HOLD；本批完成后为40/308。下一项按策略总表原始行序为EXP-017｜双组件独立布局。
