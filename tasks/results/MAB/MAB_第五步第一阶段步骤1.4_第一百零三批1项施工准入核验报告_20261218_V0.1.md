# MAB第五步第一阶段步骤1.4｜第一百零三批 WAT-021 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`41b487c203771623ce4dbbb348512327be8e572f`
- 执行依据：PLAN V4.67 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：WAT-021｜公开作品撤权处理
- 步骤1.4计数：109/308 → 110/308
- 策略总表原始行序下一项：WAT-003｜作品详情（已回读确认；策略总表不按能力编号排序）

## 1. 核验结论

**HOLD_PRODUCTION_EVIDENCE_NOT_READY_NO_RETEST**

WAT-021沿用第四步第二批B对G5资格与Studio正式发布的能力级结论：第6类“生产证据HOLD，暂不能完成判定”。本批不重复B3设计审查，也不把现有代码、数据库迁移文件或模拟E2E视为真实生产撤权通过。

当前main已有完整的源代码级撤回与消费阻断路径：Operator正式撤回函数写入append-only撤回记录，并在同一事务删除PublishedPointer；WATCH目录/当前作品资格重验依赖当前精确PublishedPointer、撤回记录和G5；已打开页面按周期、focus/pageshow/visibility及继续消费动作重验，资格消失后清除当前选中内容并停止播放；媒资代理对新请求独立重验当前合格作品并失败关闭。

但未取得真实生产用户/Operator、真实Published WorkRevision、真实G5/rights、正式撤回回执、撤回后新请求拒绝及已打开页面停止消费的完整生产E2E证据。第三步`AUDIT_COMPLETE_WITH_HOLDS`不等于WAT-021 PASS；本项继续HOLD。

**本批只保留C线生产补证路径，不准入实际生产撤权/HTTP/Runtime/数据库操作，不运行测试，不改判PASS。**

## 2. 继承的既有结论

- 第四步第二批B《G5资格与Studio正式发布审查明细》Blob `252198e5692f1a06198bb2850cd02cb596e455c1`，L125：WAT-021标记“已实现”，撤回/指针移除函数及数据存在，但所有消费者新请求实际拒绝回执未完成；最终分类为第6类生产证据HOLD。
- 当前策略总表执行前Blob `1b27f6bdfdf10ba351f355d368fa15e5728d0f67`：WAT-021继承现有分类，不重复审查；86=PASS保持既有PASS范围，79=RELATION_CONFIRMED_PRODUCTION_EVIDENCE_HOLD，第三步能力级生产证据未完成前保持HOLD。
- 第三步`AUDIT_COMPLETE_WITH_HOLDS`仅表示审计步骤完成并保留限制，不代表本能力生产验收通过；未找到证据不等于未发生，不得制造生产行为/事件/数据。

## 3. 当前main源代码与自动化证据

- `apps/web/app/watch/WatchGallery.tsx`，Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9`：进入时读取当前合格目录；每15秒、focus、pageshow、visibility变化重新核验；章节切换/自动翻页继续消费前也重验。若原Work/Revision不再出现在合格目录，selected置空、停止播放、当前位置复位；当前内容不再继续呈现。代码注释明确轮询检测上界约为15秒加请求时间，不能擦除已送达客户端的字节。
- `apps/web/lib/publication-watch-sql.mjs`，Blob `898f6b86dd4abeeb226f122328d9f48e677bce1c`：读取当前PublishedPointer；Studio精确Revision重验检查指针仍指向同一修订、无withdrawal、当前G5 PASS及artifact revision未变化。撤回记录存在时不再视为可消费。
- `apps/web/lib/formal-publication-chain.ts`，Blob `4962b42216ca79705d8a575953745875937ab527`：`formalWithdraw`要求Operator身份，解析真实publication_id，使用`web-withdraw:${publicationId}`幂等键调用`publication.withdraw_publication`；成功需返回withdrawal_id。
- `supabase/migrations/20261114190000_mab_m5_st09_editorial_publish_withdraw.sql`，Blob `713820ed6b845d60d668ac2adc359c397f4ce8df`：定义append-only `publication.withdrawals`及唯一idempotency_key；`withdraw_publication`锁定当前指针、插入撤回记录、同一事务删除PublishedPointer并返回withdrawal receipt；历史PublicationSnapshot保留。
- `apps/web/app/api/works/media/[assetId]/route.ts`，Blob `1f54c0611d0b27839d4a1dd4719919f112bcf53f`：每次媒资请求重新读取当前listWatchEligible结果，并检查资产verified、display allowed、原件STORED_VERIFIED、SHA256一致；不满足时返回404/no-store，不向客户端提供字节。
- `tests/e2e/mab-m5-watch-revalidation.spec.ts`，Blob `9ec5bb37a34a13cd73dc54142d176348bd0e0823`：已有模拟路由测试覆盖重验后清除正文、服务失败后重试、focus/15秒周期重验及自动翻页前复核；测试通过Playwright route mock返回合成目录，不调用真实生产撤回函数、生产DB或真实HTTP，因此不能充当WAT-021生产回执。

## 4. C线生产补证路径（仅定义，不执行）

后续只有在独立生产验证授权及适用Owner/Operator确认后，才可按以下顺序采集证据：

1. **验证对象准备：** 使用明确批准的生产验证作品/WorkRevision；记录work_id、revision_id、publication_id、当前PublishedPointer、G5结果、consumer=watch、purpose/scope、rights和有效时间。若没有经批准可撤回的专用对象，不得选择普通业务作品进行破坏性测试，继续HOLD。
2. **撤回前允许证据：** 使用真实消费者身份/Session发起公开目录和精确作品/媒资请求，记录实际HTTP请求/响应、Actor/Principal、WorkRevision、G5/rights、请求时间和服务端结果；不得记录明文token或凭据。
3. **正式撤回证据：** 由独立、具备权限的Operator执行正式撤回；记录Operator身份、reason、idempotency_key、withdrawal_id、publication_id、时间和服务端receipt。通过授权只读数据库核验撤回记录已追加、PublishedPointer已移除、历史Snapshot保留；不直接写数据库替代正式函数。
4. **撤回后新请求拒绝：** 同一真实消费者再次请求公开目录、精确WorkRevision及媒资代理，确认作品不再进入合格目录、正文/媒资请求失败关闭且无新字节返回；记录请求与拒绝回执。
5. **已打开页面重验：** 在撤回前已打开的真实浏览器页面保持会话，观察focus/visibility/周期重验及章节/自动翻页动作；确认在下一次成功重验后清除当前正文/媒资展示并停止继续消费。明确记录检测时间差；不得声称已送达客户端的字节可以被远程擦除。
6. **幂等与失败边界：** 使用获批的重复撤回请求验证相同idempotency_key返回原withdrawal_id且不重复创建撤回记录；网络UNKNOWN_COMMIT_RESULT按原幂等键查询，不盲目重复副作用。
7. **独立复核：** M5发布/资格、WATCH、API、Security、Persistence/DB责任方分别核对身份、对象、请求、撤回回执、指针前后状态和拒绝结果；完整证据回写后再由适用Owner决定是否解除HOLD。

## 5. 本批不执行事项

- 不调用生产撤回API，不发起生产HTTP请求，不登录生产账户，不读取或修改生产DB/Storage，不创建生产测试作品或撤回记录。
- 不运行Playwright/单测/E2E；不以现有mock测试结果代替生产验证。
- 不改代码、API、Schema/Migration/RLS/GRANT、PublishedPointer、撤回记录或任何生产数据；不修改B3或专业合同。
- 不把86 PASS扩展到WAT-021，不把79关系确认视为能力PASS，不解除G229、85 NOT_VERIFIED及任何专业Gate。

## 6. 最终结论与自检

**HOLD_PRODUCTION_EVIDENCE_NOT_READY_NO_RETEST**

- 准入范围：C线补证路径定义；实际生产验证范围NONE。
- 不新增A/B设计任务；不新增B线工程任务；不启动真实撤权操作。
- 只有真实生产身份、精确对象/Revision、consumer/purpose/scope、当前G5/rights、撤回receipt、持久化前后状态及撤回后请求阻断证据齐备并经责任方核验，才可重新申请解除HOLD。
- [x] 继承第四步和第三步现有判定，不重复B3审查。
- [x] 区分源代码/迁移/模拟E2E与真实生产回执。
- [x] 未执行生产操作、未运行测试、未改代码/数据库/权限/部署。
- [x] 下一项严格按策略总表原始行序读取并回读确认。