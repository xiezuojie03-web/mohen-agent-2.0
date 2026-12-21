# 06｜来源、原件与研究资产

STC-03／来源权利。依赖 05 的项目身份。03 约束字节与备份，01 约束补证任务。只接现有来源链和资产库。STD-C14 交叉引用资产抽屉，STD-005 仅依既有投影核证，不加任务。

## WP-G1-05

STD-B03 STD-R13

- 依据见 B3 S-03@1385+6457、§11.8.7.2。
- 定位 `apps/web/app/studio/StudioWorkbench.tsx` → `apps/web/app/api/studio/attachments/route.ts` → `apps/web/app/api/studio/research-tasks/[id]/source-selection/route.ts` → `apps/web/app/api/studio/research-tasks/[id]/source-acquisition/route.ts` → `packages/data-access/src/private-source-registration-repository.mjs` → `packages/data-access/src/rights-actions.mjs`
- 搜索 `selectSource` L509、`acquireSource` L478。
- 手动上传、候选获取和用途视图缺接线。分别核九动作权利，合法获取后回读字节 SHA，追到 Source/Version/Raw、私有原件及 original_id。
- **验收**　上传与外部获取可追至同一版本和权利快照。来源不明、未授权、哈希不符不得登记成功，失败重试不重复登记。
- [整改原件](../MAB_第五步第二阶段WP-G1-05本阶段必做事项复核与第五批闭环报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-05_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G1-07 · REV-G1-07-01

STD-R10 STD-R12 STD-R15 STD-R16

- 依据见 B3 S-03@1385+6457、§11.5.9。
- 定位 `apps/web/app/studio/StudioWorkbench.tsx` → `apps/web/app/api/studio/assets/route.ts` → `packages/data-access/src/studio-asset-repository.mjs` → `apps/web/lib/studio-research-read.ts`
- 搜索 `readStudioResearchProject` L64。
- 资料抽屉接13类资产的浏览、观察编辑、主动归档。补证透传 Task 快照，复用 Head/Revision、Link、UseEvent 与 CAS。暂停恢复由 01 负责。
- **验收**　保存后刷新仍可追原件、观察与补证任务。旧版本写入冲突不覆盖，拒绝越项目引用，重复归档不重复建资产。
- [整改原件](../MAB_第五步第二阶段WP-G1-07本阶段必做事项复核与第七批闭环报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-07_AI辅助独立技术复核记录_20261221_V0.1.md)

仅限所列动作，既有迁移只作证据。追溯 3.2 整改条目 R-04、R-11。
