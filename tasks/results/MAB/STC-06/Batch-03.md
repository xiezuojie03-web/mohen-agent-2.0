# 03｜原件恢复与发布包检查

STC-00／Storage、DB、部署。两项独立。核查阶段只取获准清单及隔离证据，不取无权私有内容，不披露凭据或敏感路径，不在核查中部署。原包禁止复用。按下文证明新包安全后，由本专业按工作协议§6和发布门执行受控部署、回读及回滚验证。

**依赖与并行**　清单检查可独立。写入前核02权限、备份及部署授权。

**主责能力（2）**　KNO-001 KNO-019

**整卡准出**　核存储原件、视觉材料身份、字节哈希和恢复。独立服务与主站分开验版本、包清单、目标、回滚和部署后读取，06复验动态执行。 禁用旧污染包。无合法字节、目标权限或隔离证明时停对应动作，不能用主站READY替代。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G7-04 · REV-G7-04-01 至 07

<a id="wp-g7-04-scope"></a>

**施工承接**　主核 2 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜KNO-001 KNO-019

**配合**　KNO-002 → [WP-G1-05](Batch-06.md#wp-g1-05-scope)，KNO-003 → [WP-G1-05](Batch-06.md#wp-g1-05-scope)，DLG-001 → [WP-G1-05](Batch-06.md#wp-g1-05-scope)，DLG-002 → [WP-G1-05](Batch-06.md#wp-g1-05-scope)，DLG-003 → [WP-G1-05](Batch-06.md#wp-g1-05-scope)。只交本包对应动作的证据。

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- KNO-019｜B3 §19.13—14，区分图像版本、原件定位、描绘对象与许可。核同图不同裁切及撤权后代理拒读，证据回传08、16。

**原整改与关联范围**　KNO-001 KNO-002 KNO-003 DLG-001 DLG-002 DLG-003

- 依据见 B3 §11.8.7.2、AUTH-02@6769。
- 定位 `packages/data-access/src/private-original-repository.mjs` → `packages/data-access/src/private-original-storage.mjs` → `apps/web/app/api/works/media/[assetId]/route.ts` → `scripts/local-backup.mjs` → `scripts/backup-restore-drill.mjs`
- 历史 83/8/6 仅为快照。按 original_id 对齐 Bucket、对象键、大小与登记 SHA，区分 DB 快照与独立对象字节备份。在授权隔离环境执行恢复核对。
- **验收**　缺对象、错字节、异主均不可消费。保留 DB 与对象同一时点、异盘副本、还原和哈希比对证据。恢复后资格及消费默认关闭。无恢复证明不得开展写生产数据的体验。
- [整改原件](../MAB_第五步第二阶段WP-G7-04_Storage原件对象映射与备份恢复定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G7-04_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G7-06 · REV-G7-06-01 至 07

<a id="wp-g7-06-scope"></a>

**施工承接**　共用工程保障。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

**独立交付**　给06及相关部署卡提供源包清单、隔离、回滚与线上版本证明。无单独能力ID也须核销。

发布包专项，不增能力 ID

- 依据见 B3 §13.8。
- 定位 `.vercelignore` → `.gitignore` → `vercel.json` → `apps/web/next.config.mjs`
- CLI 历史源包出现 .env 及至少52个 .secrets 路径，6515项仅回读500项。现有源包 HOLD / NOT_READY。按精确提交在干净目录准备允许文件清单，区分 Git、CLI 忽略规则及构建输出。
- **验收**　对拟发包全量比对源清单、产物、函数包和获准部署后树，敏感或本地数据路径零命中，缺页不通过。公开性、凭据有效性未验证。限制该包，不扩大为全平台禁发。
- [整改原件](../MAB_第五步第二阶段WP-G7-06_Vercel部署源包与部署安全定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G7-06_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-11、R-13。
