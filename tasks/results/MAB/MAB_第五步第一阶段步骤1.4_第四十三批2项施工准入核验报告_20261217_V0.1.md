# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第四十三批2项施工准入核验报告

- **批次：** 第四十三批（严格按308项唯一施工策略总表原始行序）
- **核验能力：** EXP-021｜返回起点与上一步；EXP-022｜分支探索
- **核验日期：** 2026-12-17（UTC+8）
- **唯一施工依据：** `tasks/implementation/MAB/PLAN.md` V4.06 §4.2第一阶段步骤1.4
- **执行协议：** `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` V0.4
- **核验基线HEAD：** `ee524df6b904567476a4de7d757d242f0a634312`
- **策略总表Blob：** `93e8ac0b54b30a9917cc6613be58b32f37e1ad72`
- **承接矩阵V0.3 Blob：** `16fc88c4fc282ce3c9bf72d5bf652626e725fbdf`
- **第四步I-1能力级B3审查矩阵Blob：** `8e6278d8943f07accb727012db64ecaca0d01662`
- **第二步工程审计矩阵V5.04 Blob：** `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`
- **B3 V1.42 Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`

## 1. 批次组织与顺序核验

策略总表原始行序中，EXP-020之后依次为EXP-021、EXP-022、EXP-023、EXP-024。EXP-021与EXP-022同属EXP X-02，均围绕Trail/Branch/Transition状态模型、当前分支head与回退/恢复，且共享同一组B3条款、体验合同、ExploreWorkbench、exploration-model及Session基础持久化证据，故合并为2项批次。

本批止于EXP-022。EXP-023下一行的原始分类为第4类“设计依据部分覆盖”，需要单独核对MHKA-03 §4、MHKA-04 D04及KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT；EXP-024随后为第7类、能力级B3依据尚未完成。两者证据边界不同，不为凑数提前并入本批。

## 2. 共享证据清单（同一来源仅读取一次）

| 来源 | Blob SHA | 核验范围 | 适用能力 |
|---|---|---|---|
| 唯一施工策略总表（39列） | `93e8ac0b54b30a9917cc6613be58b32f37e1ad72` | 原始行序、分类、FE/BE/DATA/E2E、依赖、四个步骤1.4字段 | EXP-021/022 |
| 第二步工程审计矩阵V5.04 | `af0ac32e5f0c4933ac72cd8998d7d656a8775c10` | L97—L98 | EXP-021/022 |
| 第四步I-1能力级B3审查矩阵 | `8e6278d8943f07accb727012db64ecaca0d01662` | CSV-row-27/28 | EXP-021/022 |
| 当前B3唯一工程施工图册V1.42 | `7a82f6410396a44193484311eafc095c3b4c95ee` | §3.2 X-02；§11.4.3—§11.4.5；H-12/D-03边界 | EXP-021/022 |
| EXP探索导演与对象状态技术规范（文件名V1.1，正文V1.2） | `1defe6824136befda326052ea08c9e30cb74a288` | §9.4—§9.6 | EXP-021/022 |
| MOHEN_PRODUCT_EXPERIENCE_CONTRACT | `0db641a25048096aa31cf8e557489b5d3d06a536` | §4.2—§4.5 | EXP-021/022 |
| ExploreWorkbench.tsx | `d03155de1620c57046b149f6f838a516daabc015` | Live分支#595—645；Demo路径/分支控件#500—535、#765—840 | EXP-021/022 |
| exploration-model.ts | `d3c00e405cb34fd1f2bf9b3c89eac5713c9b2ffe` | 文件头、八类对象、Transition/Branch/head、相关事件 | EXP-021/022 |
| Session POST Route | `ab46bbd67dcfcf750a37abbbdba7eb7e8b89e89a` | 会话创建与Owner绑定 | EXP-021/022 |
| Session GET/PATCH Route | `fbf79069fea09b8675d87985e451256dc0238b4c` | Owner-scoped读取、改名/归档 | EXP-021/022 |
| Session Return Route | `825ddb37c4eb4e0a62a93285ac70dd96973e36eb` | 读取origin_snapshot并返回来源，不提供EXP路径栈回退 | EXP-021 |
| explore_sessions基础迁移 | `b7bfe557f9a9fb7b8e62d8cf9d85bd1adc1bad7a` | session_id/intent/origin_snapshot/created_at | EXP-021/022 |
| explore_session_manage迁移 | `e0c1ef5c658f9a8f40c82b7e872c004edbb3a98f` | title/archived | EXP-021/022 |
| 步骤1.2第五批代码路径定位报告 | `49e340a2738b1befbf34e7126f20b872981f0fa5` | EXP-021/022直接路径定位与既有缺口 | EXP-021/022 |
| Demo跨面旅程E2E规格 | `0acf9a7ec3576afa0f27031fbf8c3e0bfdf0617a` | 明确只在Demo模式内运行，不访问Live API/DB/Provider | EXP-021/022 |

> 共享证据只复用相同来源的相同Blob与明确代码范围；共享证据不替代逐项判断。生产数据库/Runtime未查询，以下结论严格限定为当前main源码、迁移定义及既有审查证据。

## 3. EXP-021｜返回起点与上一步

### 3.1 设计依据与前序结论

- 原始分类：第5类“工程实现缺陷，但设计依据完整”；责任线B。
- 前序FE/BE/DATA均为部分实现，E2E无法验证。
- 第四步I-1矩阵CSV-row-27及第二步工程审计矩阵L97均指出：Demo有当前分支上一步/前进一步/回到根对象；Live仅有返回HOME/WATCH来源的站内returnHref；服务端只有来源origin_snapshot返回，不具备内部路径栈/分支head恢复。
- B3 V1.42 X-02要求Trail只由已提交Transition形成；BACK_STEP/FORWARD_STEP只移动当前分支head；RETURN_START回到本次EXP根焦点，不等于返回HOME或结束会话。H-12未关闭前不开放完整持久化。
- EXPERIENCE合同要求刷新/返回/恢复保留Session、Focus、Trail、Branch和Observation状态，并重新核验权限/权利。

### 3.2 当前main逐层核验

- **FE｜部分实现：** ExploreWorkbench在Live分支只呈现“Live会话与路径持久化未获授权（H-12/H-13）”提示及来源returnHref；没有Live上一步/前进一步/回到起点控件。Demo分支存在stepBack、stepForward、returnStart，分别提交BACK_STEP、FORWARD_STEP、RETURN_START事件。
- **BE｜部分实现：** `POST /api/explore/sessions`创建Owner会话；按ID GET/PATCH提供读取、改名和归档；`POST /api/explore/sessions/:id/return`只读取origin_snapshot并返回来源。未发现Live内部路径栈、branch cursor或回退/恢复API；来源返回不能替代EXP内部回退。
- **DATA｜部分实现：** 当前迁移定义存在ExploreSession基础及title/archived管理字段；origin_snapshot可承载来源锚点。未见路径节点、Transition序列、branch head、Focus历史及回退审计的正式持久化结构。该结论限于已读取的当前main迁移/代码证据，不推断未查询的生产物理Schema。
- **E2E｜NOT_VERIFIED：** 现有旅程测试覆盖Demo分支回退/返回锚点，测试文件明确Demo-only；本批未运行Live E2E，未取得Live回到根对象、上一步、前进及刷新恢复的运行回执。

### 3.3 独立准入结论

**`HOLD_LIVE_PATH_BACK_FORWARD_AND_RETURN_START_PERSISTENCE_H12; KEEP_DEMO_ONLY_CONTROLS`**

- **可继承范围：** 保留现有Demo上一步/前进一步/回到起点控件；保留Live返回HOME/WATCH来源的returnHref。不得将其表述为Live探索路径恢复。
- **不释放范围：** 不释放Live路径栈、分支head游标、Focus历史、回退/前进/返回起点服务端事件、刷新恢复或Checkpoint施工。
- **限制：** H-12未关闭；X-01/H-13逐边Evidence/Revision/权利资格依赖未闭合；G229保持G_HOLD_RETAINED；A-G关系未建立可验证闭环；Live E2E保持NOT_VERIFIED。不得新增API/Schema/Migration/RLS/GRANT/Storage/Runtime/生产数据/部署操作。

## 4. EXP-022｜分支探索

### 4.1 设计依据与前序结论

- 原始分类：第5类“工程实现缺陷，但设计依据完整”；责任线B。
- 前序FE部分实现、BE未实现、DATA未实现、E2E无法验证。
- 第四步I-1矩阵CSV-row-28及第二步工程审计矩阵L98确认：Demo可创建分支、继承分叉点路径、保存独立路径/head并切换/回退；Live没有分支创建/切换UI；没有服务端分支API或正式分支持久化结构。
- B3 V1.42 X-02及§11.4.4—§11.4.5要求Branch记录parent/fork/head/status/version；由用户明确创建，保留分叉点及各分支；切换分支恢复对应Focus/EvidenceContext；写事件须有服务端Actor、event_id、idempotency_key、expected_session_version及真实回执。
- D-03高级自动分支/复杂多Agent导演继续DEFER；不把用户主动创建分支与自动分支混为一谈。

### 4.2 当前main逐层核验

- **FE｜部分实现：** ExploreWorkbench的Demo分支提供另开分支、分支切换和当前分支标记；Live分支仅显示没有可回放路径/持久化未开放提示，没有分支创建或切换控件。
- **BE｜未实现：** exploration-model.ts定义Branch/Fork/Transition及事件语义，但文件头明确“纯内存模型，无IO、无持久化”；当前未定位Live branch create/switch/commit API或服务端分支状态迁移。
- **DATA｜未实现：** 当前已读取的ExploreSession迁移仅含基础会话元数据与来源锚点、标题/归档；没有branch_id、parent_branch_id、fork_transition_id、head_transition_id、transition history等正式字段/表。Demo分支状态在sessionStorage/内存模型，不是业务真源。
- **E2E｜NOT_VERIFIED：** Demo单元/旅程测试覆盖分支模型；本批未运行Live分支创建、主线保留、切换、刷新恢复及权限负例测试，无Live执行回执。

### 4.3 独立准入结论

**`HOLD_LIVE_BRANCH_CREATE_SWITCH_AND_PERSISTENCE_H12; KEEP_DEMO_BRANCH_MODEL_ONLY`**

- **可继承范围：** 保留现有Demo分支创建、分叉、切换和回退模型，仅用于显式标注的Demo；继承现有ExploreSession基础CRUD，不新建第二会话真源。
- **不释放范围：** 不释放Live分支创建/切换/提交API、Branch/Transition持久化、head恢复、跨刷新/跨设备恢复或自动分支。
- **限制：** H-12未关闭；D-03继续DEFER；X-01/H-13证据资格依赖未闭合；G229保持G_HOLD_RETAINED；A-G关系仍待核实；Live E2E保持NOT_VERIFIED。不得新增API/Schema/Migration/RLS/GRANT/Storage/Runtime/生产数据/部署操作。

## 5. 批次结论与后续

1. 本批2项均完成逐项独立施工准入核验，均为HOLD，不代表代码施工或开发完成。
2. 本批未修改应用代码、API、Schema、Migration、RLS/GRANT、Storage、Runtime、Provider、生产数据、环境变量或部署；未运行测试/E2E；未查询生产数据库或Production Runtime。
3. G229 G_HOLD_RETAINED、H-12、H-13、D-03 DEFER及正式Reviewer/专业Gate边界原样保留。
4. 步骤1.4累计由44/308更新为46/308（HOLD项计入已完成准入核验数）；下一项为EXP-023｜发现记录。
5. EXP-023与本批共享EXP舞台，但其原始分类为第4类“设计依据部分覆盖”，需要单独核对MHKA-03 §4、MHKA-04 D04及KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT；EXP-024为第7类且B3能力级依据未完成，不能与EXP-023或本批自动合并。
