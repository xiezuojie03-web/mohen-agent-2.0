# 按需追溯

交付编制基线 `9b2a6c47ff1c51349a0520e1419cfda53178ac9b`。本包所在提交与其后经核对的 main 变更由 00 记录。40份正式定点依据与40份复核通过卡内链接定位，已裁定且仍适用的整改条款继续用于施工。原件中的环境、版本和进度只代表当时事实。现行WP施工条款在原卡同名小节，保留原件的复核范围。现行规则以 [PLAN §3.4、§4.2](../../../implementation/MAB/PLAN.md) 和对应专业合同为准。原复核使用 B3 V1.69，V1.70 整合已决产品规则，V1.71 更新交接入口，V1.72 补充P-03等实施边界。施工按下方B3现行正文，版本查权威索引，历史复核保持原范围。

<a id="scope-filter"></a>

## 只取当前卡的准入与限制

在仓库根目录运行，下例取14。改卡号即可；查一个动作再填能力 ID。直接读取原策略表，不输出历史报告。策略表的主核是业务归属，零主核保障包按原卡独立核验。准入字段限定可动范围；目标验法不能代替授权。核后续正式决策与同对象回执，不恢复已解除的旧限制。

```powershell
$batch = '14'
$ability = ''
$rows = Import-Csv -LiteralPath 'tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv' -Encoding UTF8
$selected = @($rows | Where-Object {
  $_.a18_current_wp_batch -like "*/ $batch" -and
  (!$ability -or $_.capability_id -eq $ability)
})
if (!$selected.Count) { throw '未命中能力，请核对卡号、ID和当前文件版本，不按空结果放行。' }
$selected | Select-Object capability_id,capability_name,a18_current_wp_batch,step1_4_admission_status,step1_4_admitted_scope,step1_4_hold_or_limit | Format-List
```

## 在仓库根目录查一个能力

PowerShell 示例仅向执行窗口返回目标行所需字段。命中“主责能力”行为主卡，包内分类行为唯一主核WP。下表原列保留当时的148项直接及关联ID，不能据此遗漏后续补充。点WP链接查看现行范围、依据与验法。按需查策略并以现行B3及最新证据核余项。

```powershell
$id = 'STD-C07'
$root = 'tasks/results/MAB'
$cards = Get-ChildItem -Path "$root/STC-06/Batch-*.md" -File
foreach ($card in $cards) {
  $wp = $null
  foreach ($line in (Get-Content -LiteralPath $card.FullName -Encoding UTF8)) {
    if ($line -match '^## (WP-G[0-9G]+-\d+)') { $wp = $Matches[1] }
    if ($line -match '^- (继承核差|先核设计|核补充范围|定点整改|仅核生产证据|追溯不增项)｜' -and ($line.Split('｜')[-1].Split(' ') -contains $id)) {
      [pscustomobject]@{ Batch=$card.Name; WP=$wp; Basis=$line.Split('｜')[0] }
    }
  }
}
Import-Csv -LiteralPath 'tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv' -Encoding UTF8 | Where-Object capability_id -eq $id | Select-Object capability_id,capability_name,acceptance_criteria,final_primary_classification,current_B3_stable_clause_id,step1_4_admitted_scope,step1_4_hold_or_limit,a18_current_wp_batch,a18_current_relation_status,a18_current_root_scope_and_existing_evidence,a18_design_disposition_and_authority,a18_engineering_execution_basis_and_admission,a18_acceptance_route
```

[策略表](../MAB_308项能力最终处置策略总表_20261216_V0.2.csv) 与 [承接矩阵](../MAB_第二步—第三步—第四步完整承接关系矩阵_20261216_V0.3.csv) 同为308个唯一 ID。原策略表历史Blob `49f492b9d3870a7cbe970b4bb860f6d8fbf08a03` 的第1—7类依次为35、3、0、39、187、15、29（A17-R1按308原始行校正；不改变施工准入）。A18-W6a已在这同一现行CSV原位追加9列 `a18_*`（必须按本项读取现行主责、直接/依赖边、根因、设计/工程处置及验收），原39字段和308行原顺序保留，不建第二表。原准入字段只在原授权范围有效。卡内 ID 包括依赖与限制，不能据此扩大准入。第6类从原生产证据限制核起，第7类不增任务。后续获准动作按[已有结果](README.md#reuse)核新证据，不恢复已解除的限制。旧 A/B/C 仅供追溯。涉及证据时以同一 ID 筛选 FE/BE/DATA/E2E 对应字段。

<a id="contracts"></a>

## 条款与专业来源

优先按卡内章节号、条款名和对象名查现行正文。下列路径均相对仓库根目录。

- [AGENT_CONTRACT](../../../../specs/AGENT_CONTRACT.md)
- [AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT](../../../../specs/AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT.md)
- [EXPERIENCE_CONTRACT](../../../../specs/EXPERIENCE_CONTRACT.md)
- [KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT](../../../../specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md)
- [requirements/api-route-contracts](../../../../specs/requirements/api-route-contracts.csv)
- [requirements/u07-action-contracts](../../../../specs/requirements/u07-action-contracts.csv)

- [B3](../attachments/MAB-B3_全平台工程施工图册_V1.0.md)　`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`
- [SEC](../../../../specs/SECURITY_ACCESS_CONTRACT.md)　`specs/SECURITY_ACCESS_CONTRACT.md`
- [API](../../../../specs/API_TOOL_CONTRACT.md)　`specs/API_TOOL_CONTRACT.md`
- [持久化](../../../../specs/data-production/PERSISTENCE_BINDING_CONTRACT.md)　`specs/data-production/PERSISTENCE_BINDING_CONTRACT.md`
- [导演合同](../../../../specs/experience-ui/H1_H2_H3_AND_COMPONENTS_CONTRACT.md)　`specs/experience-ui/H1_H2_H3_AND_COMPONENTS_CONTRACT.md`
- [R4](../../../../tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html)　`tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html`

以卡内标题和符号为准，行号只帮助定位。技术判断归专业方。PD-02/03/08 已接受，见 B3 §11.7.12—13。PersonalDataGrant 唯一语义为 SEC §12.2，默认拒绝，旧提案不可当作已批准期限。单人可兼岗，专业资格、作者自审限制和明确要求的外部控制独立。

## 原始结论

- [跨组限制](../MAB_第五步第二阶段G1-G7全局证据限制汇总与跨组完整性核对报告_20261221_V0.1.md)
- [40包总台账](../MAB_第五步第三阶段_40包AI辅助独立技术复核总台账_20261221_V0.1.md)
- [3.1 设计增量](../MAB_第五步第三阶段_3.1设计增量综合复核报告_20261221_V0.1.md)
- [3.2 整改对象](../MAB_第五步第三阶段_3.2工程整改依据综合复核报告_20261221_V0.1.md)
- [3.3 连接与依赖](../MAB_第五步第三阶段_3.3跨组完整性核验报告_20261221_V0.1.md)
- [3.4 授权前技术自检](../MAB_第五步第三阶段_3.4_Owner最终验收准备材料_20261221_V0.1.md)

3.2 的 R 编号只索引整改对象，20 的 R 编号是 B3 回归项。旧 R-07 的 HOME 责任按 PLAN 归 STC-02，全局 Host 归 STC-01。旧 R-09 和台账中的待签状态服从现行合同。B3 的 40 项 Mapping 与 40 个 WP 各自计数。

## 现行308项主核入口与原件追溯

按卡内分类行查现行ID，末列仅为原148项追溯。主核数只计一次，配合包按原整改对象单列验收。WP-G1-01、G7-01、G7-03、G7-06分别承担入口授权、迁移来源、权限和部署，不能因主核数为零而跳过。

| 工作包施工条款 | 主入口 | 现行主核数 | 历史直接及关联 ID |
|---|---|---:|---|
| [WP-G1-01](Batch-01.md#wp-g1-01-scope) | [01](Batch-01.md) | 0 | STD-C07 STD-D01 |
| [WP-G1-02](Batch-07.md#wp-g1-02-scope) | [07](Batch-07.md) | 5 | STD-C01 STD-C02 STD-C03 |
| [WP-G1-03](Batch-05.md#wp-g1-03-scope) | [05](Batch-05.md) | 12 | STD-B01 STD-B04 STD-B06 |
| [WP-G1-04](Batch-01.md#wp-g1-04-scope) | [01](Batch-01.md) | 2 | STD-008 DLG-008 STD-R15 |
| [WP-G1-05](Batch-06.md#wp-g1-05-scope) | [06](Batch-06.md) | 16 | STD-B03 STD-R13 |
| [WP-G1-06](Batch-05.md#wp-g1-06-scope) | [05](Batch-05.md) | 5 | STD-R01 STD-R14 |
| [WP-G1-07](Batch-06.md#wp-g1-07-scope) | [06](Batch-06.md) | 15 | STD-R10 STD-R12 STD-R15 STD-R16 |
| [WP-G1-08](Batch-08.md#wp-g1-08-scope) | [08](Batch-08.md) | 20 | STD-C09 STD-C13 STD-C11 |
| [WP-G1-09](Batch-07.md#wp-g1-09-scope) | [07](Batch-07.md) | 27 | STD-I01 STD-I05 STD-I09 |
| [WP-G1-10](Batch-08.md#wp-g1-10-scope) | [08](Batch-08.md) | 3 | STD-C05 STD-C06 |
| [WP-G1G2-02](Batch-09.md#wp-g1g2-02-scope) | [09](Batch-09.md) | 46 | STD-D07 ADM-004 DLG-009 ADM-005 ADM-006 ADM-007 ADM-008 ADM-031 |
| [WP-G3-01](Batch-16.md#wp-g3-01-scope) | [16](Batch-16.md) | 13 | WAT-001 WAT-004 WAT-005 WAT-011 WAT-021 XWK-017 |
| [WP-G3-02](Batch-17.md#wp-g3-02-scope) | [17](Batch-17.md) | 4 | WAT-010 WAT-017 WAT-019 XWK-015 |
| [WP-G3-03](Batch-16.md#wp-g3-03-scope) | [16](Batch-16.md) | 1 | WAT-020 |
| [WP-G3-04](Batch-19.md#wp-g3-04-scope) | [19](Batch-19.md) | 5 | XWK-009 |
| [WP-G3-05](Batch-19.md#wp-g3-05-scope) | [19](Batch-19.md) | 3 | WAT-012 XWK-008 |
| [WP-G4-01](Batch-13.md#wp-g4-01-scope) | [13](Batch-13.md) | 7 | HOM-003 HOM-004 HOM-009 HOM-010 HOM-016 HOM-001 HOM-002 |
| [WP-G4-02](Batch-13.md#wp-g4-02-scope) | [13](Batch-13.md) | 4 | HOM-005 HOM-006 HOM-007 HOM-008 |
| [WP-G4-03](Batch-18.md#wp-g4-03-scope) | [18](Batch-18.md) | 9 | XWK-001 XWK-002 XWK-003 HOM-011 HOM-012 HOM-013 HOM-015 |
| [WP-G4-04](Batch-04.md#wp-g4-04-scope) | [04](Batch-04.md) | 25 | GL-003 GL-017 XWK-012 |
| [WP-G4-05](Batch-04.md#wp-g4-05-scope) | [04](Batch-04.md) | 9 | GL-001 GL-002 GL-004 GL-010 GL-011 GL-012 GL-018 |
| [WP-G4-06](Batch-04.md#wp-g4-06-scope) | [04](Batch-04.md) | 5 | GL-005 GL-006 GL-007 GL-008 GL-009 |
| [WP-G5-01](Batch-14.md#wp-g5-01-scope) | [14](Batch-14.md) | 16 | EXP-001 EXP-002 EXP-004 EXP-006 EXP-009 EXP-011 EXP-013 EXP-018 EXP-030 |
| [WP-G5-02](Batch-15.md#wp-g5-02-scope) | [15](Batch-15.md) | 9 | EXP-016 EXP-017 EXP-019 EXP-020 EXP-021 EXP-022 EXP-023 EXP-032 |
| [WP-G5-03](Batch-14.md#wp-g5-03-scope) | [14](Batch-14.md) | 3 | EXP-029 |
| [WP-G5-04](Batch-18.md#wp-g5-04-scope) | [18](Batch-18.md) | 6 | EXP-027 XWK-001 XWK-004 XWK-005 XWK-008 |
| [WP-G5-05](Batch-14.md#wp-g5-05-scope) | [14](Batch-14.md) | 1 | EXP-031 |
| [WP-G6-01](Batch-10.md#wp-g6-01-scope) | [10](Batch-10.md) | 4 | PER-001 PER-002 PER-024 GL-015 XWK-014 |
| [WP-G6-02](Batch-10.md#wp-g6-02-scope) | [10](Batch-10.md) | 7 | PER-003 PER-017 PER-018 PER-021 MOH-005 PER-019 PER-020 |
| [WP-G6-03](Batch-11.md#wp-g6-03-scope) | [11](Batch-11.md) | 5 | PER-004 PER-005 PER-006 PER-007 |
| [WP-G6-04](Batch-17.md#wp-g6-04-scope) | [17](Batch-17.md) | 6 | PER-008 PER-009 PER-010 PER-011 XWK-010 PER-025 |
| [WP-G6-05](Batch-11.md#wp-g6-05-scope) | [11](Batch-11.md) | 5 | PER-012 PER-013 PER-014 PER-015 PER-016 |
| [WP-G6-06](Batch-12.md#wp-g6-06-scope) | [12](Batch-12.md) | 2 | PER-022 PER-023 |
| [WP-G6-07](Batch-12.md#wp-g6-07-scope) | [12](Batch-12.md) | 2 | XWK-007 XWK-018 |
| [WP-G7-01](Batch-02.md#wp-g7-01-scope) | [02](Batch-02.md) | 0 | STD-C01 STD-C06 STD-C11 STD-D04 XWK-018 |
| [WP-G7-02](Batch-01.md#wp-g7-02-scope) | [01](Batch-01.md) | 3 | GL-014 ADM-018 ADM-021 ADM-030 XWK-014 XWK-016 |
| [WP-G7-03](Batch-02.md#wp-g7-03-scope) | [02](Batch-02.md) | 0 | STD-C01 STD-C06 STD-C11 STD-D04 |
| [WP-G7-04](Batch-03.md#wp-g7-04-scope) | [03](Batch-03.md) | 2 | KNO-001 KNO-002 KNO-003 DLG-001 DLG-002 DLG-003 |
| [WP-G7-05](Batch-02.md#wp-g7-05-scope) | [02](Batch-02.md) | 1 | DLG-007 DLG-008 DLG-009 MOH-014 |
| [WP-G7-06](Batch-03.md#wp-g7-06-scope) | [03](Batch-03.md) | 0 | 发布源包控制 |

## A18审计后现行施工依据（W6b）

按当前卡查询308策略九列及原19业务Batch中40个WP的“ A18 WP-… 定点工程依据”段，按原卡/原主核/真实源端与目标配合执行。410精确责任、45历史、85 API、152动作各一主引用定位，旧83共享族/15同义实施引用不得相加为工程量。历史策略Blob保留；W6a实际CSV Blob `da8c51f3c06fe14b122196119c1d54976390d66a`，后续如未变继续引用。原40WP链接和顺序不因A18变更；A18 V1.277终结技术准出，当前实际本地未同步；唯一接收断点见CURRENT与ENGINEERING_HANDOFF_CURRENT。
