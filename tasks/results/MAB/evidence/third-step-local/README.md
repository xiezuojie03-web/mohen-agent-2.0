# MAB第三步本地一次性交接｜脱敏证据目录索引（third-step-local）

- 生成时间：2026-12-15（UTC）
- 目标环境：Vercel Production别名 `https://mohen-agent-2-0.vercel.app`；部署 `dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM`（READY，source commit `7c301d1496083bfec0f6b0be48b0950047ce1bb1`）
- 对应总报告：`tasks/results/MAB/MAB_第三步本地一次性交接执行结果_20261215_V0.1.md`
- 采集窗口（UTC）：2026-12-15 12:25:18Z–13:00Z（只读GET、页面只读访问与只读页签点击）
- 脱敏声明：本目录仅含脱敏摘要与证据索引，不含密码、Cookie、Token、Authorization Header、数据库连接串、环境变量值、私有原件字节或完整正文；截图均已人工复核不含邮箱/凭据；显示测试账号邮箱的 `qa__admin.png` 未纳入本目录。
- 未提交的辅助原始采集物：工作区忽略目录 `work/third-step/`（脚本、日志、逐接口原始响应）仅本地留存，不进入仓库。

## 一、目录清单与SHA-256

| 文件 | 字节 | SHA-256 | 说明 |
|---|---:|---|---|
| `admin-summary.json` | 118092 | `414f39b6dd8d8c80ccabadebbad3da103857d7e5fc7a661fe05c41d689c06a80` | 治理/公开/个人/Studio只读GET脱敏字段摘要（无正文、无邮箱、无凭据） |
| `api-http-matrix.json` | 10329 | `d4fe267950a5f737f2d2fcd5c7f6ae58cc1fb14969c75548e92dbd6c761ed61d` | 只读GET状态矩阵（路径与HTTP状态，无响应体） |
| `deployment-verification.json` | 8110 | `5e9fa2b49c0cf151580de425c625571f5b9d83651f3c6a2e264635bb1aba8e45` | Vercel部署/别名/环境元数据（仅key/target/type，无值） |
| `knowledge-chain-sample.json` | 28530 | `18f2022ea554983f58352d237cfd9c6de7df964b0966af0d590d91c59937808f` | 知识链脱敏样本（ID、哈希、资格/门审计、lineage；不含原文正文） |
| `pages-summary.json` | 6096 | `eb0925184b3d73ca53443582997216949d78bd2345dfe791d7212f4716585870` | 只读页面与Admin页签观察摘要（不含邮箱/正文） |
| `permissions-probe.json` | 4372 | `68c20d06056298629246e8442644ad3d1b99dbce1fd3b79564959818b41d3e26` | 身份×接口权限负向/正向探针（anon/peer/QA，路径与状态摘要） |
| `principal-lazy-provisioning.json` | 1270 | `e3a266d222e73468ebb6deed55e23b874a57cd83f54d420fa0d85358b149374d` | 只读GET /api/personal/principal首次触发peer Principal懒创建的脱敏记录（含披露说明） |
| `screens/anon-account-404.png` | 23507 | `84c4e276216dbb51960dd868eaba1a133fc34ad85b53697913fd30cc61c257cf` | 匿名访问 /account 返回404（页面截图） |
| `screens/anon-admin.png` | 98149 | `a8263c02995645228352ef1268e291173adbdca2873ed6090552d3e460660356` | 匿名访问 /admin：治理工作面壳可见，标注数据未读取/未登录（页面截图） |
| `screens/qa-admin-knowledge-detail.png` | 112025 | `3e98b36204902d7cb98919c7a4cc572db701887ddfa379d79ce73f638ff84cac` | QA operator打开知识资产详情（列表/展开入口，无邮箱；页面截图） |
| `screens/qa-explore.png` | 468636 | `8363221dd80b5b9c2e3666f7ed0d6779b81fd98c648199d434e5fb364fdae6eb` | QA访问 /explore：LIVE SEARCH空态与H-12/H-13 HOLD标注（页面截图） |
| `screens/qa-personal.png` | 209998 | `321828bf056f0bf7b526b9ffaa4784b20f647ce1b234df6c599819deb8b6d83a` | QA访问 /personal：真实札记6条、收藏/专题集及未接入HOLD标注（页面截图） |
| `screens/qa-studio.png` | 129268 | `21b9c8ea88847edd4d66fb2396b7da3afa43077f9b69beb82d69ddb495069ba9` | QA访问 /studio：U0–U4待确认、真实为空（页面截图） |
| `screens/qa-watch.png` | 69884 | `c319e08d18cb4de7f237d19bbf6340e231ebbec092378f4d8caea4c217db3f7c` | QA访问 /watch：暂无已发布作品（页面截图） |

## 二、采集时间窗口

| 阶段 | UTC时间窗 | 产物 |
|---|---|---|
| 授权登录与peer只读发现（含peer principal懒创建） | 2026-12-15T12:25:18Z–12:26:18Z | `api-http-matrix.json`、`permissions-probe.json`（`work/third-step/discover.json`） |
| QA operator全量只读GET（匿名/peer/QA三身份） | 2026-12-15T12:26:50Z–12:28:49Z | `admin-summary.json`、`api-http-matrix.json` |
| 明细只读GET（知识链/Studio/公开拒绝） | 2026-12-15T12:33:31Z–12:34:59Z | `knowledge-chain-sample.json`、`admin-summary.json` |
| 只读页面访问与Admin只读页签点击 | 2026-12-15T12:39:42Z–12:52:22Z | `pages-summary.json`、`screens/*.png` |
| Vercel部署/别名/环境元数据只读核验 | 2026-12-15T12:52:31Z | `deployment-verification.json` |
| 知识资产补充只读GET（read_run全量/raw_item详情等） | 2026-12-15T12:59:06Z–12:59:18Z | `admin-summary.json`、`knowledge-chain-sample.json` |

> 说明：以上仅为本次只读探测时间窗内取得的快照；Vercel运行/请求日志接口未取得可用数据（404/连接关闭），因此不存在覆盖历史时间窗的请求日志证据。

## 三、未纳入本目录的本地辅助物（仅本地，不提交）

- `work/third-step/*.mjs`：只读采集脚本（无凭据写入）
- `work/third-step/details*/**`、`extra/**`、`pages/**`、`*.log`、`discover.json`：逐接口原始响应/日志（含截断正文片段与测试账号名称，故不整体提交）
- 未提交任何Cookie/Token/密码/私有原件字节。

## 四、披露事项

- 2026-12-15T12:25:18Z，对专用QA成员测试账号执行只读GET `/api/personal/principal` 时，系统按既有懒创建逻辑为该测试账号自身创建了Principal映射（`principal_id a60ed09e-379c-4ca4-8f73-5d1a851f33bf`，`created:true`，`verified_at 2026-12-15 12:25:18.079148+00`）。此后未再重复调用；未修改任何其他对象、角色、Grant、Gate、资格或数据。
- 详见总报告§6。
