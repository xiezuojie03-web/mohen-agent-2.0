# STC-06｜MAB 一次性交付总包与本地唯一执行入口

2026-12-22 · 阶段C未准出 · 本地暂停，Owner另行启动。收到启动指令后依下列顺序连续执行。

1. 按根目录 [AGENTS §2](../../../../AGENTS.md) 的本地专用规则，读取[能力快照](../../../../CAPABILITY_STATUS.md)与[当前断点](../../../../CURRENT.md)。沿用 [Batch-00](Batch-00.md) 在本轮接手时一次取得最新main，核实包含交付提交，仅同步新增差异，保护本地独有工作。已有本轮FETCH_HEAD就复用，不重做旧批次。
2. 只读 [工作协议 §6](../../../implementation/MAB/OWNER_WORKING_AGREEMENT.md)、[PLAN §3.4](../../../implementation/MAB/PLAN.md)、[执行协议 §5](../../../implementation/MAB/TASK_EXECUTION_PROTOCOL.md) 的适用条款及[整改指引 §2—4](REMEDIATION.md)。首开 [04 的 WP-G4-04](Batch-04.md) 和 [01 的 WP-G1-04](Batch-01.md)，对照 [B3](../attachments/MAB-B3_全平台工程施工图册_V1.0.md) §13.6.1、G-04/G-05、C-06、M5-02。运行身份、部署、委托分别按需取02、03、05。
3. 先让Studio页面唯一全局墨痕真实接收输入、执行任务、返回结果。沿六面和直接依赖连续施工，按指引§3定位剩余原卡。每次只取当前WP、直接合同与验收条款、目标代码及相关回执。B3标记 @ 后为交付版起行，+ 分隔两处，按标题与ID复核。按需查[来源](Sources.md)。
4. 由同一本地执行方切换原专业补齐缺口，共改文件按动作串行合入。无需逐批回云端、逐卡请示或重读MAB。逐项追加[原回执](../../../implementation/MAB/progress.md)。按 [20](Batch-20.md) 与 B3 §18.6 实测全部适用要求，缺真实接入或必验证据不提交最终签收。

## 原卡索引

- [00　全项目差异同步](Batch-00.md)
- [01　对象授权与两组受限操作](Batch-01.md)
- [02　迁移来源、运行身份与数据库权限](Batch-02.md)
- [03　原件恢复与发布包检查](Batch-03.md)
- [04　全局导航、唯一墨痕与消息](Batch-04.md)
- [05　Studio 委托、启动与知识缺口](Batch-05.md)
- [06　来源、原件与研究资产](Batch-06.md)
- [07　认识、证据比较与导演决策](Batch-07.md)
- [08　作品正文、修订与选材](Batch-08.md)
- [09　Admin 审核、发布与撤回](Batch-09.md)
- [10　个人授权、概览与偏好](Batch-10.md)
- [11　兴趣证据与旅程](Batch-11.md)
- [12　私有收藏、导出与删除](Batch-12.md)
- [13　HOME 发现、视图与附近](Batch-13.md)
- [14　EXP 证据、空间与失效](Batch-14.md)
- [15　EXP 私有会话与路径](Batch-15.md)
- [16　WATCH 正式消费与私有媒资](Batch-16.md)
- [17　WATCH 进度与个人继续体验](Batch-17.md)
- [18　HOME、EXP 到目标工作面](Batch-18.md)
- [19　WATCH 双向交接与个人行为](Batch-19.md)
- [20　集成与真实回归](Batch-20.md)
