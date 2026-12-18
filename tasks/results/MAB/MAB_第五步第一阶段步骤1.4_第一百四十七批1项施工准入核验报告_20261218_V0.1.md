# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百四十七批 STD-C06 素材选择与权利约束施工准入核验报告

> 日期：2026-12-18（UTC+8）｜仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`  
> 本报告为施工准入核验；正式素材选择继续受服务端HOLD约束，不表示任何素材获得新的使用许可。

## 一、任务与基线

- 唯一施工依据：PLAN V5.12 §4.2第一阶段步骤1.4；协议TASK_EXECUTION_PROTOCOL V0.5。
- 起始main HEAD：`a6be5df1224f631a5f45164db58494bcabf8ebe9`。
- 能力：`STD-C06｜素材选择与权利约束`；原始策略表上一项STD-I09已完成，本项第147批；下一项`STD-C09｜修改差异呈现`。
- 计数：166/308 → 167/308。

## 二、设计依据

- B3 V1.42：B3-CL-STUDIO-001、B3-CL-RUNTIME-001、B3-CL-ACC-001；§3.3 S-04、§5章（原§13.5.1）、§11.5.11.3 D创作阶段、§11.5.11.7。
- Studio/Submission合同、API_TOOL_CONTRACT §10.5、SECURITY_ACCESS_CONTRACT §12.3、KALC §4—§7、PERSISTENCE_BINDING_CONTRACT。
- B3明确：媒体候选与正式选择不同；正式选择必须绑定当前精确WorkRevision及实际用途权利。当前POST明确HOLD，原因是缺少当前权利和精确修订绑定。

## 三、当前工程事实

### FE｜部分实现

- `StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007` L2380-L2398只展示画面候选的title/license/author；没有正式选择控件、精确asset/revision ID、用途级权利或WorkRevision绑定。

### BE｜正式选择未实现，HOLD有效

- `media-candidates/route.ts` Blob `a0271bf0e9b57cd2019f4c0e79bcfa72b1c933d6`返回REGISTERED_CANDIDATES并标记selection_state=HOLD。
- `studio-director.ts` Blob `9255fb5db8b26596b04df3bdd04be5a323684db3`只从`public.assets`读取title/license/author/intended_use自由文本，不读取精确AssetRevision/SourceVersion/rights_by_action。
- `media-selection/route.ts` Blob `089e35df72526e89f3212539570cade242a31073`POST恒返回503 HOLD：`media_selection_requires_current_rights_and_revision_binding`。这是有效的失败关闭保护，不得移除或在前端绕过。

### DATA｜部分实现

- M5 ST-07迁移`20261114150000_mab_m5_st07_work_revision.sql` Blob `d269d95fe441d4c9652ad3a3b9ed3aaf59013540`定义私有`studio.work_revisions`，含`source_and_rights_refs`、Project、不可变Revision、CAS、DirectorPlan依赖及G5 current PASS校验。
- `20261102105810_mab_studio_assets.sql` Blob `09dff5192c36fee5648c5006c923f428f3e0fac3`定义`studio.asset_heads/asset_revisions`，包含media_selection类型、精确source/dependency refs、rights_by_action、permission_scope、validation及idempotency_key。
- 较早资产迁移注释称`publication.work_revisions/public.assets`仍canonical；后续M5 ST-07迁移将`publication.work_revisions`说明为简化旧版，并定义`studio.work_revisions`为M5私有不可变修订层。当前候选Route仍使用`publication.works/public.assets`，与M5精确选择链尚未接通。必须依PLAN/B3/M5专业合同确认唯一WorkRevision真源，不能静默混合或双写。
- 未发现正式选择创建media_selection AssetRevision并绑定M5 WorkRevision的实际证据；生产Schema/权限应用状态未验证。

### E2E｜无法验证

没有Owner真实登录态选择媒体、逐动作权利校验、精确素材Revision绑定并在作品预览/修订中消费的E2E回执。本批未运行测试或生产查询/写入，保持NOT_VERIFIED。

## 四、施工准入结论

**准入B线FE/BE/DATA定点整改；全部权利和修订条件通过前，正式选择继续HOLD。**

1. 保留候选只读预览和服务端HOLD；候选不显示为已选或可用素材。
2. 正式选择接入M5精确资产链：`studio.asset_heads`、`studio.asset_revisions`、精确Source/SourceVersion/locator；不得以public.assets自由文本许可作为正式依据。
3. 请求绑定当前WorkRevision ID/revision_no、Project、Owner/Session、asset_id、asset_revision_id、Source/SourceVersion、具体用途、expected version及幂等键；服务端重新解析权利和资格。
4. 逐动作校验：display、download、adapt、external_processing等真实用途分别要求明确allowed；access_view/machine_read/目录可见不等于这些用途许可。
5. 仅在Rights、permission_scope、SourceVersion、AssetRevision、Project/Owner、当前M5 WorkRevision和G5依赖全部通过后，创建不可变media_selection AssetRevision，并在新WorkRevision Revision的source_and_rights_refs绑定精确媒体/权利快照；CAS/idempotency防止覆盖和重复。
6. 未知、拒绝、受限、撤回、过期、版本失配、G5非当前PASS或权限缺失均继续HOLD；目标环境未证实M5 Schema/权限时不得启用。
7. 不移除当前503 HOLD，不以public.assets/旧publication版本链补位，不新增Schema/Migration/RLS/GRANT/Storage或第二媒资库。

## 五、验收标准

1. 每项候选绑定asset_id/revision_id、Source/SourceVersion、rights snapshot、permission_scope。
2. 正式选择绑定当前Project/Owner/WorkRevision和精确媒体Revision。
3. 九动作按真实用途校验；缺失/unknown不推导许可。
4. 成功选择生成不可变media_selection Revision并绑定新WorkRevision；旧Revision不变。
5. 撤权/过期/版本变化/G5失效/跨Owner/Project/CAS冲突均失败关闭。
6. 幂等重试不重复创建选择记录或重复消费Provider。
7. 获授权隔离环境完成正向、权利缺失/拒绝/受限、跨Owner、SourceVersion变化、CAS、撤权HOLD和作品预览消费测试；真实生产E2E另行授权。

## 六、本批记录与下一项

- 本批只读核验；未修改源码、Migration、数据库、权限或媒体选择记录；未运行测试、Gate、Runtime、Provider或部署。
- 准入状态：`ADMIT_B_LINE_M5_MEDIA_SELECTION_RIGHTS_GATED; KEEP_SERVER_HOLD_UNTIL_EXACT_REVISION_AND_RIGHTS_PASS; HOLD_SCHEMA_AND_PRODUCTION; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- 计数：167/308。
- 下一项：`STD-C09｜修改差异呈现`（唯一策略表原始顺序）。
- 报告路径：`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百四十七批1项施工准入核验报告_20261218_V0.1.md`。
