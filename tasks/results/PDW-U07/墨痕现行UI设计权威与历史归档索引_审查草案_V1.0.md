# 墨痕现行UI设计权威与历史归档索引｜审查草案

版本：V1.0  
日期：2026-12-03  
状态：`DRAFT / NOT_EFFECTIVE / AUTHORITY_TRANSFER_HOLD`  
适用仓库：`xiezuojie03-web/mohen-agent-2.0`

> 本文件是PDW—U07 V4审查的治理索引草案，不是现行权威入口，不改变当前main任何设计权威身份或文件路径。

## 1. 当前有效权威（审查完成前保持不变）

当前main的AGENTS、MHKA-02 §11、specs/experience-ui/README.md及AUTHORITY_INDEX仍登记U07 V4五图为唯一UI视觉/施工设计权威。U07 V4原件已从资料库指定ZIP核验，但尚未写入GitHub main。

当前状态：`U07_V4_SOURCE_FOUND / REPO_COPY_MISSING / RESTORE_REQUIRED`。

## 2. PDW拟接替体系（尚未生效）

| 层级 | 目标权威身份 | 路径 | 生效条件 |
|---|---|---|---|
| 唯一全平台视觉/结构基线 | PDW-06 R4 | `tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html` | E-001补齐、Owner确认、复核通过 |
| 七份专项责任成果 | PDW-00—PDW-06各自最终签收成果 | `tasks/implementation/PDW/`各正式入口及签收成果 | 维持七工作包递进链，不并列为全平台原型 |
| 工程继承整理件 | 七份PDW V1.1技术规范 | `tasks/implementation/PDW/唯一设计初稿交付包/技术规范/` | 与R4保持一致；不作为第二套视觉基线 |
| 专业工程合同 | MHKA-03—05及现行API/SECURITY/EXPERIENCE等合同 | `specs/`及`governance/mhka/` | 继续承担数据、权限、API、Agent Runtime、运行与验收合同 |

## 3. E-001阻断项

PDW-00 §9.3.2要求桌面全局Header包含搜索、通知和账户入口；PDW-06 R4根Header仅有品牌、导航和账户入口。全局V1.1技术规范未完整列入Search/Notification共享责任。该项必须在R4及全局交接规范中定向补齐后，PDW才能接替U07。

## 4. U07 V4历史归档目标（尚未执行）

建议路径：`specs/experience-ui/archive/U07-V4/`

必须原样保留：
- F01—F05五张PNG；
- ZIP内部V4版`UI_五图前端施工规范_V1.0.md/json`；
- 原始SHA清单；
- ZIP SHA-256及资料库来源说明；
- 不使用资料库独立同名旧版MD/JSON替代。

ZIP SHA-256：`32a39e1c0acaebc93a913b9a05e793bd976a16539f2e4a5575bf12c83e046915`。

## 5. 其他材料拟治理身份

| 材料 | 拟定身份/位置 |
|---|---|
| M1第一批施工图 | 历史/局部施工材料，迁入或降级归档；不作为全平台权威 |
| V0.9.1双组件规范/样册 | 历史方法参考，保留局部组件解释价值 |
| CEI设计规范/交付包 | 保持`tasks/research/CEI-01/design-specs/`研究归档 |
| U07动作追溯CSV及FC补充文件 | 需求/动作追溯历史材料，不是视觉施工权威 |
| `five-ui.css` | 工程实现代码，不是设计规范 |
| canonical图像/source | 参考/来源材料，不升级为施工入口 |

## 6. 统一索引切换（仅在Owner批准且E-001通过后）

届时统一更新AGENTS、specs/experience-ui/README.md、MHKA-02、AUTHORITY_INDEX、progress；逐项核验当前唯一UI入口、PDW继承关系、U07历史归档、CEI/M1/V0.9.1降级位置及专业合同边界。所有文件同批或受控连续提交并回读main。

**当前不执行第4—6节的路径迁移和权威切换。**
