# MAB第五步第一阶段步骤1.4｜第一百二十三批 PER-022、PER-023 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`ad8b667e0976b2990e5b8e5857490f8f8b715d56`
- 执行依据：PLAN V4.88 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：PER-022｜个人数据导出；PER-023｜个人数据删除/关系清理
- 步骤1.4计数：137/308 → 139/308
- 策略总表原始行序下一项：PER-025｜跨面体验恢复

## 1. 核验结论

| 能力 | 结论 | 当前准入 |
|---|---|---|
| PER-022 个人数据导出 | `HOLD_A_POINT_DESIGN_SUPPLEMENT_REQUIRED` | 不准入B线实现；需独立导出合同的点状A线补充与复核。 |
| PER-023 个人数据删除/关系清理 | `HOLD_A_POINT_DESIGN_SUPPLEMENT_REQUIRED` | 不准入B线实现；需删除/保留/关系清理合同的点状A线补充与复核。 |

两项都属于Personal Space数据治理高风险操作。当前设计只表达“支持导出/删除”的产品方向，尚未形成可直接施工的完整业务、权限、数据和异常合同。**本批不启动任何Export/Delete API、Job、表、文件存储或生产数据操作。**

## 2. PER-022｜个人数据导出

**结论：** `HOLD_A_POINT_DESIGN_SUPPLEMENT_REQUIRED`

现有Personal Space技术规范提到个人数据管理/导出方向，但缺少可施工的独立导出合同。至少需要点状补充并独立复核：

1. **范围：** 导出哪些Personal Space对象（Profile、Interest、Journey、ActionNote、Save、Collection、Tag、Grant/Audit等），哪些明确排除；跨源对象是否只导出个人引用/摘要，还是允许导出源内容。
2. **权限：** 每类对象的Owner、Principal、Project/Membership、Grant、consumer、purpose/scope、rights和资格如何核验；源模块数据必须由源模块授权/导出，Personal Space不能绕过源模块权限。
3. **作业对象：** ExportRequest、ExportJob、ExportReceipt的字段、状态机、版本、幂等、并发、取消和重试。
4. **交付安全：** 文件格式、字段映射、敏感字段脱敏、加密、下载授权、一次性/短时链接、下载有效期、撤销和过期清理。
5. **审计：** 请求人、范围、目的、源模块、Revision、导出结果、下载/失败/取消/到期事件和回执。
6. **异常与保留：** 部分源不可用、授权撤回、Revision失效、作业超时、文件泄露风险、重试/删除和保留期限。
7. **与Grant区分：** PersonalDataGrant是Agent/Provider访问个人数据的授权，不是用户请求导出自己数据的权限，也不等于ExportJob。

当前main未发现Personal Export API、ExportRequest/ExportJob/ExportReceipt或导出文件生命周期实现；PersonalSpaceWorkbench仍将导出标为HOLD。缺少上述合同前不能将其判为B线工程任务。

## 3. PER-023｜个人数据删除/关系清理

**结论：** `HOLD_A_POINT_DESIGN_SUPPLEMENT_REQUIRED`

现有Personal对象有单项软删除能力，但不能据此推断完整个人数据删除。至少需要点状补充并独立复核：

1. **删除主体与范围：** 个人请求、账户关闭、单对象删除、撤销授权和源模块删除之间的差异；按对象类别定义删除范围和排除项。
2. **生命周期：** 软删除/硬删除、墓碑、冷备份/日志/Receipt保留、恢复窗口、法定保留/法律冻结、保留期限与最终清除。
3. **关系清理：** PersonalJourney/Note/Save/Collection/Tag/Grant/Resume等关系如何清理；外键、引用、索引、缓存、向量/搜索投影如何失效；跨模块源对象由谁执行删除。
4. **源模块边界：** Personal Space不能直接删除EXP/Studio/WATCH源对象；必须向源模块发起有身份、范围、Revision和回执的删除/解除引用请求。
5. **授权撤回：** Grant撤回与数据删除是不同操作；撤回后阻断未来消费，但是否清理历史派生内容需单独定义。
6. **作业/回执：** DeletionRequest/Job/Receipt、状态、expected_version、Idempotency-Key、失败重试、部分成功、人工复核、审计和恢复窗口。
7. **验收：** 双Owner/匿名/伪造Owner、跨域关系、软硬删除、撤权、保留/冻结、失败重试、备份清理和恢复窗口负测。

当前main的ActionNote DELETE只软删除一条札记；PersonalDataGrant revoke只撤回访问权。两者都不构成个人数据整体删除或跨域关系清理。当前main未发现用户级DeletionRequest/Job/Receipt合同。

## 4. 当前证据与不准入边界

- `apps/web/app/personal/PersonalSpaceWorkbench.tsx`，Blob `c9028c9c460d20bc3581cd1ec7f433fffce2feff` L725明确将导出标记为HOLD。
- 当前main tree未发现`apps/web/app/api/personal`下的export/delete/deletion Route，也未发现Export/Deletion相关Migration。
- `personal.personal_action_notes`的deleted_at/DELETE为单对象软删除；不代表个人全部数据的删除策略。
- PersonalDataGrant revoke是撤回访问授权，不删除个人记录或源模块内容。
- Personal Space技术规范V1.1 Blob `715b6381b6eb4c0c55ed24ab32928431156370ad` §8.2—§8.5、PERSISTENCE_BINDING_CONTRACT Blob `ba9b1ef96a94f10086bb63821dce52d900ac598b` §6.1/§6.5及SECURITY_ACCESS_CONTRACT Blob `98839d2246689c31f6afcf36870119ff75db1802` §12只提供方向性对象/权限约束，尚不足以直接构成完整导出或删除合同。

## 5. 本批处理与限制

1. 两项均不准入B线施工；仅保留A线能力级点状设计补充条件，合同完整后必须独立复核。
2. 不重开B3全局结构，不新建Export/Deletion API、Job、Receipt、文件存储或数据库表。
3. 不以第三步86状态决定设计完整性；不改变原有85/G229/86字段。
4. 不读取、导出、删除或修改任何生产个人数据；不应用生产Migration，不改生产Schema/RLS/GRANT，不访问生产DB/Storage，不执行生产HTTP/Runtime，不部署。

## 6. 最终结论与下一项

- PER-022：`HOLD_A_POINT_DESIGN_SUPPLEMENT_REQUIRED`。
- PER-023：`HOLD_A_POINT_DESIGN_SUPPLEMENT_REQUIRED`。
- 步骤1.4累计139/308；下一项严格按策略总表原始行序为PER-025｜跨面体验恢复。
