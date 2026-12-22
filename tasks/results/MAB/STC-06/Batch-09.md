# 09｜Admin 审核、发布与撤回

STC-03／治理与专业 Gate。依赖 01 投稿、02 身份、08 精确修订。只管治理及发布源端，16 负责消费。

## WP-G1G2-02 · REV-G1G2-02-01 至 03

STD-D07 ADM-004 DLG-009 ADM-005 ADM-006 ADM-007 ADM-008 ADM-031

- 依据见 B3 A-01@1828+6483/A-02@1836+6496/A-03@1851+6509/A-04@1865+6522、C-04@3113+6678、SEC §14.3.1、API §10.5.1。
- 定位 `apps/web/app/admin/AdminWorkbench.tsx` → `apps/web/app/api/governance/gates/decisions/route.ts` → `apps/web/lib/studio-formal-qualification.ts` → `apps/web/lib/formal-publication-chain.ts` → `apps/web/lib/publication.ts`
- 搜索 `refreshDecided` L287。
- 搜索 `formalPublish` L184。
- 复用四主队列，分开候选与正式成果、列表与版本比较，按精确投稿快照回读。G5按 control.current_qualification_is_valid 的内容绑定判据统一复用，查 studio-formal-qualification.ts 的 CURRENT_AUDIT_DEP_SQL，避免仅凭旧日期失效或仅认 current_valid。身份、授权、权利等独立期限仍须核验。连续普通审批同账户合并至最高适用岗位，岗位记录分开。无触发政策不加 Owner 默认终签。
- **验收**　资格或权利失效、内容改变、撤权、作者自审、缺独立 Reviewer 回执均不得发布。核同修订提交、退回、重提、发布、撤回及审计。补测内容未变但旧日期已到。ADM-008 按原范围补证，专业 Gate 不参与普通去重。
- [整改原件](../MAB_第五步第二阶段WP-G1G2-02_G2八项共享能力逐项收敛与正式准出报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1G2-02_AI辅助独立技术复核记录_20261221_V0.1.md)

仅限所列动作，既有迁移只作证据。追溯 3.2 整改条目 R-03、R-05。
