# 08｜作品正文、修订与选材

STC-03。基于 07 的方案及 06 的权利快照。02 的来源与权限未证时不得改历史数据。正文读取供 09、16 复用。STD-C06 只作权利依赖，函数权限由 02 核证。

**依赖与并行**　依赖07方案、06权利与02函数权限。编辑与历史回归可独立。

**主责能力（23）**　AST-010 AST-011 AST-012 AST-015 STD-009 STD-C05 STD-C06 STD-C07 STD-C08 STD-C09 STD-C10 STD-C11 STD-C12 STD-C13 STD-C14 STD-D01 STD-D02 STD-D03 STD-D04 STD-D05 STD-D06 STD-D08 XWK-020

**整卡准出**　验证正文唯一来源、素材、口述改稿、采纳拒绝、差异、CAS、新版恢复、重开续作及交付预检、选版、受控提交、失败返工及交付后续研。01核写权限，09受理精确快照，16只读发布版。 正文与资格封套分离。缺导演来源、权利、资格或版本冲突必须拒绝且不覆盖。未绑定历史保持隔离。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

- **真实重开续作（07/08）。** 从服务端恢复原委托、研究快照、U2 选案及 adoptedPlanId、分镜、正文与精确版本，检查 hasWorkDraft 与快照一致性。禁止空计划占位或自动确认。关闭重开→原版无改动确认不增版→自然语言修改→新修订→过期写入409不覆盖→恢复成新版本→重验材料及 U3/U4。实测提交失败页面缺项、重试与回读，不以 API 或另一探针替代。

## WP-G1-08

STD-C09 STD-C13 STD-C11

- 依据见 B3 S-04@1395+6470、§11.5.10。
- 定位 `apps/web/app/api/studio/works/[id]/revisions/route.ts` → `apps/web/app/api/studio/works/[id]/revisions/[rev]/route.ts` → `apps/web/app/api/studio/works/[id]/restore/route.ts` → `apps/web/lib/studio-director.ts` → `apps/web/lib/publication.ts` → `apps/web/lib/studio-formal-qualification.ts` → `apps/web/lib/formal-publication-chain.ts`
- 搜索 `forkWorkRevision` L636、`commitWorkRevision` L221。
- publication.work_revisions 为正文，studio.work_revisions 仅为资格封套。按 Work/Project/Owner/formal_revision_id 精确绑定，补历史读取、双版本语义比较及 forkWorkRevision 恢复。
- **验收**　恢复通过 CAS 新增版本并重新走资格，旧版不可变，冲突不覆盖。5条 unbound 保持隔离，禁止按时间或标题猜配、回填或消费。
- [整改原件](../MAB_第五步第二阶段WP-G1-08_WorkRevision正文真源生产历史映射与WATCH读取交叉追溯补充报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-08_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G1-10

STD-C05 STD-C06

- 依据见 B3 S-04@1395+6470、M5-03@1406+6743。
- 定位 `apps/web/app/api/studio/works/[id]/media-candidates/route.ts` → `apps/web/app/api/studio/works/[id]/media-selection/route.ts` → `apps/web/lib/studio-director.ts` → `packages/data-access/src/studio-asset-repository.mjs` → `packages/data-access/src/rights-actions.mjs` → `tests/unit/studio-media-boundary.test.ts`
- 搜索 `selectMediaCandidates` L348。
- 补候选来源、分镜与精确媒资版本绑定，复用 media_selection 资产及动作权利。当前选择入口 503/HOLD 必须保留到依赖满足。
- **验收**　验证多分镜互不覆盖、重试幂等、无权或已撤权拒绝、变更后新修订可追。不可用时不得展示已选成功。
- [整改原件](../MAB_第五步第二阶段WP-G1-10_视觉叙事与MediaSelection共享对象定点整改依据报告_20261219_V1.0.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-10_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-03、R-04、R-05。
