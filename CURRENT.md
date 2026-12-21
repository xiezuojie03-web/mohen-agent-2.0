# CURRENT｜墨痕 2.0 当前工程状态

2026-12-21（UTC+8） · 交付核验基线 `9b2a6c47ff1c51349a0520e1419cfda53178ac9b` · 实际交付 SHA 见本次 Git 提交对象。

## 当前断点

Owner 已授权一次性交付并确认五条组织约束。MAB 第五步完整依据已在 main 成包交付，技术自检 PASS_WITH_LIMITATIONS。下一动作由本地 STC-06 打开 [交付总包](tasks/results/MAB/STC-06/README.md)，首批 [Batch-00](tasks/results/MAB/STC-06/Batch-00.md) 对齐全仓实际差异。尚无本地接收、同步或后续实施回执。本轮未修改工程实现或运行环境，未部署、未运行生产验证，CI 以对应提交的真实记录为准。

## 有效依据

- [能力状态权威快照](CAPABILITY_STATUS.md)：墨痕当前已具备/已验证能力、已决策事项、真实缺口与Owner保留权的唯一权威快照；判断"是否已解决/是否具备/是否问Owner"先读它，禁止把已验证能力或已决策事项当缺口重复提出。
- [PLAN](tasks/implementation/MAB/PLAN.md) V6.26 §3.4、§4.2，AGENTS §2，[协议](tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md) V1.1 §1，[索引](tasks/implementation/MAB/AUTHORITY_INDEX.md) §4。MAB 成果标准 V1.4。
- [B3](tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md) V1.71。V1.69 是原核验基线，V1.70 已整合 PD-02/03/08。PersonalDataGrant 服从 SECURITY_ACCESS_CONTRACT §12.2。
- 308 项母集及 40 包不重审。38 项限制性通过、2 项 HOLD。所有技术限制按实际动作传递，由原专业凭证据处理。

## 必须保留的限制

1. WP-G1-01 / REV-G1-01-01：排序写入/投稿入口旧roles[] Operator跨Owner授权旁路；仅受影响动作HOLD。
2. WP-G1-04 / REV-G1-04-01：Task status/events/resume旧roles[] Operator跨Owner授权旁路；仅受影响状态/事件读取与恢复动作HOLD。
3. WP-G3-01 / REV-G3-01-01：Studio WATCH资格路径仅依赖current_valid，未证明valid_until/当前QualificationReader；该分支动作HOLD，6条PublishedPointer无匹配watch consumer资格记录，不得视为6件可公开消费作品。
4. WP-G7-06：Vercel CLI部署源包安全子状态HOLD / NOT_READY；源包包含敏感路径已确认，但公开可达性、Secret有效性、Function bundle及完整文件树未验证。
5. G7-01 Migration来源未决；G7-02六项能力第6类生产证据HOLD；G7-03生产RLS/GRANT/函数ACL未重查；G7-04生产对象字节/SHA/备份恢复未重验；G7-05生产Runtime身份/环境未验证。
6. G1-08历史封套、G3 WATCH/媒资/撤权、G4 Live Host/Feed/Search/Notification、G5 EXP topic/关系/空间/Session、G6 Personal授权/Interest/Resume/Journey/导出删除等，按各包证据保持HOLD/NOT_CONNECTED/NOT_VERIFIED/NOT_RUN/DEFER。

## 继承的历史快照，未重验生产

- Migration：main 126个SQL文件、生产ledger 50条、精确版本匹配19、file-only 107、ledger-only 31；七个重点M5及三份Personal Migration来源未决。禁止自动补登记、重跑、回滚或生产写入。
- Storage：83/8/6等对象数字是历史快照；生产对象映射、SHA、Bucket/RLS、备份/恢复本轮未重验。
- Runtime：readiness runtime_verified=false、Gate NOT_VERIFIED；queryRows/pgQueryRows写DML只读通道差异未修复；生产身份/环境未验证。
- Vercel：last READY为2026-12-11 CLI部署；路径清单6515项仅返回500、遗漏6015、20目录不完整，包含.env及至少52个.secrets路径；公开HTTP可达性/凭据有效性/Function bundle未验证。
- 工作面限制按能力、对象、动作和下游依赖生效，不自动扩大为全组/全局HOLD。
