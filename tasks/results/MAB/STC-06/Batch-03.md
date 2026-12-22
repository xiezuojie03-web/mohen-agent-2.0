# 03｜原件恢复与发布包检查

STC-00／Storage、DB、部署。两项独立。核查阶段只取获准清单及隔离证据，不取无权私有内容，不披露凭据或敏感路径，不在核查中部署。原包禁止复用。按下文证明新包安全后，由本专业按工作协议§6和发布门执行受控部署、回读及回滚验证。

## WP-G7-04 · REV-G7-04-01 至 07

KNO-001 KNO-002 KNO-003 DLG-001 DLG-002 DLG-003

- 依据见 B3 §11.8.7.2、AUTH-02@6769。
- 定位 `packages/data-access/src/private-original-repository.mjs` → `packages/data-access/src/private-original-storage.mjs` → `apps/web/app/api/works/media/[assetId]/route.ts` → `scripts/local-backup.mjs` → `scripts/backup-restore-drill.mjs`
- 历史 83/8/6 仅为快照。按 original_id 对齐 Bucket、对象键、大小与登记 SHA，区分 DB 快照与独立对象字节备份。在授权隔离环境执行恢复核对。
- **验收**　缺对象、错字节、异主均不可消费。保留 DB 与对象同一时点、异盘副本、还原和哈希比对证据。恢复后资格及消费默认关闭。无恢复证明不得开展写生产数据的体验。
- [整改原件](../MAB_第五步第二阶段WP-G7-04_Storage原件对象映射与备份恢复定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G7-04_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G7-06 · REV-G7-06-01 至 07

发布包专项，不增能力 ID

- 依据见 B3 §13.8。
- 定位 `.vercelignore` → `.gitignore` → `vercel.json` → `apps/web/next.config.mjs`
- CLI 历史源包出现 .env 及至少52个 .secrets 路径，6515项仅回读500项。现有源包 HOLD / NOT_READY。按精确提交在干净目录准备允许文件清单，区分 Git、CLI 忽略规则及构建输出。
- **验收**　对拟发包全量比对源清单、产物、函数包和获准部署后树，敏感或本地数据路径零命中，缺页不通过。公开性、凭据有效性未验证。限制该包，不扩大为全平台禁发。
- [整改原件](../MAB_第五步第二阶段WP-G7-06_Vercel部署源包与部署安全定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G7-06_AI辅助独立技术复核记录_20261221_V0.1.md)

仅限所列动作，既有迁移只作证据。追溯 3.2 整改条目 R-11、R-13。
