# MAB第五步第一阶段｜Studio ResearchTask、U0、事件时间线与暂停/停止边界定点复核报告

日期：2026-12-19（UTC+8）
仓库：`xiezuojie03-web/mohen-agent-2.0` / `main`
审查基线HEAD：`9bbe61b171dced683a60dd2674b7eff059a395cb`
范围：StudioWorkbench 32项能力中的ResearchTask创建、U0用户确认、状态/事件读取、暂停/停止/继续入口。只读复核，不修改代码、数据库、权限或部署。

## 1. 结论摘要

1. **U0委托确认不是缺失。** StudioWorkbench有明确U0入口，状态由用户是否发出第一句委托派生；打开页面/切换阶段不算确认。U0—U4五道用户关口与D00—D05/G0—G5正式生产资格明确分离。
2. **研究任务创建有真实API和服务端持久化。** UI调用`POST /api/studio/research-tasks`，提交prompt、topic=generic、project_id、idempotency_key；API从Session派生Actor，核验Project Owner，创建/复用ResearchTask与research_brief，并明确返回`production:null`，正式生产需要用户另行发起。
3. **研究状态和ResearchEvent读取API均存在，但事件时间线未接入UI。** UI使用任务列表、status GET、production readback；没有调用`/events`，并在页面明确标记ResearchEvent时间线未接入。五节点进度只是派生摘要，不是事件历史。
4. **没有独立暂停/停止入口。** UI明确显示“本工作面没有独立的暂停/停止入口”；当前只提供服务端HOLD后的继续原任务入口。Route目录存在resume，但没有pause/stop API。不能把显示“已暂停/已结束”当作用户主动暂停或停止能力。
5. U0当前主要以第一句自由文本委托确认；创建API接收prompt、generic topic、project_id和idempotency_key，未接收独立的交付格式/验收预期结构字段。项目scope来自Project的research_scope。若产品要求U0结构化采集成果形式与验收预期，当前入口仍需补充；本报告不擅自把U0整体判为缺失或PASS。

## 2. 当前main源码证据

| 文件 | Blob SHA | 证据 |
|---|---|---|
| `apps/web/app/studio/StudioWorkbench.tsx` | `68369dce2026a6d193e994c1450b97eb5f8b9007` | U0—U4状态派生；ask()创建任务；status/production/resume调用；未调用events API；明确无暂停/停止入口 |
| `apps/web/app/api/studio/research-tasks/route.ts` | `3f525a7497bc1ac3ff3adea8deac8a291ae24311` | POST核验Session/Project Owner/幂等键，创建任务与research_brief；正式生产不自动派发 |
| `apps/web/app/api/studio/research-tasks/[id]/status/route.ts` | `1f46a2efbd5b45e49bdc5ab61ef4ff535824a545` | GET任务状态 |
| `apps/web/app/api/studio/research-tasks/[id]/resume/route.ts` | `888a91a9211c00ef780db2b4dc89206d20c937a9` | POST仅对HOLD任务恢复；额外预算需独立授权 |
| `apps/web/app/api/studio/research-tasks/[id]/events/route.ts` | `9e1a9b8bb9890f4963479ca3408779fbb02405ee` | GET ResearchEvent事件 |
| `apps/web/app/api/studio/tasks/route.ts` | `64450dd414e8c0ca20243abc6e95aa633534c339` | GET当前用户研究任务列表 |

## 3. U0—U4关口事实

StudioWorkbench使用真实页面状态派生五个用户关口：
- U0：第一句委托发出后确认；打开页面/切换阶段不确认。
- U1：用户接受当前证据边界；只记录用户判断，不等于来源资格、权利PASS或事实证明。
- U2：采纳导演方向。
- U3：保存并确认精确作品修订。
- U4：授权正式投稿并收到服务端受理。

UI注释明确U1、U3、U4互不替代。U0—U4与D00—D05正式知识生产及G0—G5独立资格互不替代。故不能将U0—U4界面存在误认为完整知识资格链已经PASS。

## 4. ResearchTask创建和状态路径

### 4.1 创建

UI `ask()`提交：
- `prompt`：自由文本；
- `topic: "generic"`；
- `project_id`：当前Project；
- `idempotency_key`：同一请求幂等UUID。

API校验Session、prompt长度、Project ID、幂等键；如传work_id则核验作品访问权；通过Owner私有Project读取确认Project归属，再调用createResearchTask。API注释明确ST-01只创建/复用任务与私有research_brief，ST-04正式生产由Creator另行明确决定，不能自动派发。

### 4.2 状态和继续

UI恢复Project时读取`/api/studio/tasks`，再读取对应ResearchTask status和production readback。HOLD时显示“继续研究”，调用resume Route；resume Route只接受HOLD任务，且不允许客户端自行增加预算。额外预算需要独立授权。

### 4.3 暂停/停止

当前UI文字明确没有独立暂停/停止入口；Route清单存在status GET和resume POST，没有pause/stop Route。服务端可把任务置为HOLD或终态，但用户不能在当前Studio工作面主动发起独立暂停/停止操作。必须区分：
- 服务端因前提不足进入HOLD；
- 用户继续原委托；
- 用户主动暂停；
- 用户主动终止/停止。
目前前两项有证据，后两项没有。

## 5. ResearchEvent时间线

- 当前main存在`GET /api/studio/research-tasks/[id]/events`，返回getTaskEvents。
- StudioWorkbench源码不包含`/events`调用；页面把“研究事件轨迹”标为NOT_CONNECTED，并明确五节点进度不是事件历史。
- 因此事件数据读取API存在，UI时间线投影未接入。不得以五节点进度或本页临时回执冒充完整ResearchEvent历史。

## 6. 验收分类与后续

| 能力面 | 当前证据 | 结论 |
|---|---|---|
| U0—U4用户关口 | 真实UI状态派生与用户动作 | U0存在；结构化委托字段完整性需按产品验收标准单独判断 |
| ResearchTask创建 | Session/Owner/Project/幂等校验，创建任务与research_brief | API链存在；生产真实用户E2E仍需证据 |
| 状态/继续 | status GET、resume POST | 有限状态路径存在 |
| 用户主动暂停/停止 | 无独立UI入口、无对应Route | 未实现/未验证，工程缺口 |
| ResearchEvent时间线 | GET API存在，UI不调用 | UI未接线，工程缺口 |
| 正式生产 | 创建任务不自动派发；用户另行授权D00—D05 | 不能以ResearchTask创建成功代替生产PASS |

本报告不修改308项唯一策略总表，不改变分类/A-B-C/步骤1.4准入，不授权代码接线。暂停/停止、事件时间线和结构化U0若需实施，必须回归STC-06既有任务，由原STC专业责任方补齐合同、权限、状态转换、回执、重试/幂等和真实E2E。

**第一阶段仍HOLD；第二阶段仍NOT_READY。**
