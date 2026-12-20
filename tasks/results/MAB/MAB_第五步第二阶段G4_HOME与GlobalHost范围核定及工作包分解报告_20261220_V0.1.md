# 墨痕2.0｜MAB第五步第二阶段｜G4 HOME与Global Host范围核定及工作包分解报告

版本：V0.9｜日期：2026-12-20（UTC+8）
输入main HEAD：`5e11218c322bab303adb9e643731e4a6afc5f76d`
当前施工计划：PLAN V6.21
G4组范围依据：CP-5第二阶段首批STC06施工输入与阶段门核对报告（正文V2.1）、308项能力最终处置策略总表、B3 V1.51、TASK_EXECUTION_PROTOCOL V0.8。

## 1. G4组对象边界

按CP-5 V2.1，G4负责：**HOME、Global Host、Session、Ownership、Search、Notifications**。本组负责这些对象的设计依据补充、工程差异、依赖/责任、限制与验收依据；不负责重建G1/G2/G3/G5/G6/G7已经拥有的业务真源或权限合同。

G4工作包按共享工程对象与实际代码调用链分组，不按308能力数量机械拆分，不按A/B/C标签分组，不重复已完成的G1/G2/G3审查。

## 2. G4工作包总量与执行顺序

<badge color="success">范围核定：6个工作包</badge>

| 工作包 | 共享对象/能力范围 | 核心审查目标 | 关键依赖 |
|---|---|---|---|
| WP-G4-01 | HOME Feed/卡片/稀疏状态：HOM-003/004/009/010/016；HOM-001/002仅登记生产证据限制 | G5摘要如何形成真实逐卡TypedRef、来源/资格/权利投影；READY/SPARSE/EMPTY/ERROR状态；不造数、不用Demo补Live | G5 read_model、G1/G3发布作品身份与消费资格 |
| WP-G4-02 | HOME多视角/多尺度/推荐/附近线索：HOM-005/006/007/008 | 对照HOME规范V1.1与PDW-01现有设计，核定是否仍有B3设计缺口；推荐/附近不得越过D-02、定位授权与证据边界 | HOME规范、PDW-01、G5证据与资格 |
| WP-G4-03 | HOME跨面源端适配：XWK-001/002/003；HOM-011/012/013/015 | HOME→EXP、HOME→WATCH、HOME→Studio源端TypedRef/Revision/ReturnAnchor；补齐HOME→Studio专属连接合同；不重复G3目标端 | G5 EXP、G3 WATCH、G1 Studio、G7 ProductLevel/授权 |
| WP-G4-04 | Global Host/Context/Session连续性：GL-003/017、XWK-012 | 当前工作面识别、Host状态、ContextEnvelope/Receipt、统一反馈及跨面恢复；区分Demo与Live Runtime | G-05、P1-02、E-04及各工作面业务真源 |
| WP-G4-05 | Global Navigation/Account/Session：GL-001/004/010/011/012/018；GL-002仅导航呈现依赖 | 导航/响应式入口、账户状态摘要、注册模式、登出撤权、可访问性；严格区分AccountStatus、ProductLevel、ManagementRole/GovernanceGrant、Content User、PrincipalStatus、LinkStatus | SECURITY_ACCESS_CONTRACT §12/§14、API/PERSISTENCE、G7身份权限 |
| WP-G4-06 | Global Search/Notification：GL-005/006/007/008/009 | 搜索公开结果守卫与失败反馈、通知本人隔离/游标分页/已读/错误恢复；继承H2已完成事项，不重复审计 | G5公开资格/索引、Notification API与既有H2报告 |

**执行顺序：WP-G4-01 → WP-G4-02 → WP-G4-03 → WP-G4-04 → WP-G4-05 → WP-G4-06。** 无依赖的设计补充可在同一组内继续，不因单项Owner决定或生产证据限制停止其他包。

## 3. 组内范围排除与跨组依赖

| 能力/事项 | 归属与处置 |
|---|---|
| GL-002 Admin服务端授权 | G4只核对导航呈现不等于授权；服务端权限与管理Grant归G7，不在G4重复设计 |
| GL-013 ProductLevel申请审批 | 依SECURITY_ACCESS_CONTRACT §12.1/§14.3及Owner PD-01；产品定义/审批流程方向已明确，仍须指定平台级ProductLevel Approver及其有效管理Grant。不得默认由项目Owner/Operator/Agent审批，也不得把它新建成与ManagementRole平行的身份类型。该具体指定只影响HOM-013 Studio入口，不阻断其他G4包 |
| GL-014身份与管理角色上下文 | G7身份/权限合同；G4只消费其正式授权投影 |
| GL-015 PersonalDataGrant可见性 | G6 Personal数据与Grant；不在G4重审 |
| GL-016全局ReturnAnchor | 分类7、无任务准入；不推测补建 |
| HOM-001/HOM-002 | 生产证据触发未核实；不制造生产行为、不发起新的生产内容请求，保留限制 |
| HOM-014 | 分类7、无任务准入；不新增HOME↔EXP第二套上下文合同 |
| HOM-013 | HOME→Studio入口依赖G7 ProductLevel权威来源；不创建creator管理角色、不把旧roles.creator映射为ProductLevel Creator |
| HOM-015 | 继承HOM-012，不重复创建第二套WATCH交接 |
| XWK-002 | G4仅负责HOME源端；G3目标端WP-G3-01已完成依据审查，不重复 |
| GL-008/GL-009 | 继承H2已完成的通知已读/恢复工作；仅核对当前main是否出现实质差异，不重跑已完成研究或重做H2 |

## 4. 当前main初始证据基线

- HOME：HomeDiscoveryStage保留六专题/多视角及Demo样例；Live逐卡列表为空。readHomeDiscoveryFeedAction仅提供漫游/六专题G5摘要状态，前端没有把摘要构造成真实Live HomeCardViewModel。
- HOME卡片：HomeCardViewModel与TypedRef/Revision/来源/资格/权利投影已有设计；当前不得从topic、摘要、Demo subject推导Live作品身份。
- Global Host：MohenHost与host-context/host-state存在；当前Live ContextEnvelope/Runtime未接通，Demo Host不得作为Live能力证据。
- GlobalNav：全局导航、账户菜单、搜索和通知入口存在；账户摘要仍显示扁平roles标签，尚未呈现AccountStatus/独立ProductLevel/管理授权来源；前端roles标签不构成授权。
- Search：/api/search读取公开作品/材料；GlobalNav搜索错误处理未完整区分HTTP失败与空结果；生产索引证据按GL-005限制保持NOT_VERIFIED，不新增生产查询。
- Notifications：API有cursor分页及本人Session边界；GlobalNav只加载首屏，未消费next_cursor。已读/全部已读沿用既有实现和H2结论，不重复审查。
- Account：/api/session/me与/api/auth/me读取当前账户及roles，但未统一输出明确AccountStatus摘要；注册API支持配置模式/invite_code，当前UI没有邀请码字段，部署实际模式未读取；logout按revocableSessionsEnabled决定是否服务端撤销，生产配置未验证。

上述仅为代码初读定位，具体工作包仍须逐项复核文件、合同、历史审查与必要只读证据；不得把代码存在等同生产可用。

## 5. 执行限制

1. 不修改业务代码、Schema/Migration、RLS/GRANT、生产数据、Runtime、部署或环境变量。
2. 不重新审计G1/G2/G3；只消费其已完成成果与必要的跨组依赖。
3. 不读取生产搜索/通知/账户业务数据，不为GL-005/GL-014制造生产触发。
4. 不把Demo、合成测试、代码路径或报告当作真实生产E2E。
5. HOLD只指向MAB自身尚未解决的关键依据缺口；可通过隔离、条件化要求安全交付的，使用READY_WITH_LIMITATIONS。
6. Owner决策只保留在ProductLevel Approver指定这一具体事项；不把已经批准的PD-01、Owner/管理角色关系重新提交讨论。
7. 每完成一个工作包即定点写回B3/既有矩阵/当前状态并回读main；不积累至G4结束才写回。

## 6. WP-G4-05后的断点状态（V0.8历史快照）

截至本次工作包起始main HEAD df8ecffe446cd8a34daf7661401b017b66ffddaf，WP-G4-01至WP-G4-04均为READY_WITH_LIMITATIONS；WP-G4-05覆盖GL-001、GL-002（仅导航呈现依赖）、GL-004、GL-010、GL-011、GL-012、GL-018，共7项能力，完成B3 G-03/§2.2/§2.3定点补充、当前main导航/账户/注册/登出/Session/CSS核验及工作包内独立反向复核，正式准出为**READY_WITH_LIMITATIONS**。G4组内累计5/6工作包完成，剩余WP-G4-06共1包待执行，工作包级HOLD=0。

WP-G4-05原位更新B3 V1.58：G-03补齐AccountStatus、邀请码与登出真实性边界；§2.2明确Tablet 768—1279px紧凑导航及账户摘要；§2.3/§11.10补充100%—200%全局字号放大设计。未改变五项移动底栏Owner裁决、注册open默认裁决、Owner/管理角色关系或GL-013局部限制；未新增API、Schema、Migration、Role、Grant、账户页或偏好服务。生产注册配置、服务端Session撤销开关/Migration应用、真实浏览器/读屏/键盘验收均未读取或运行，保留NOT_VERIFIED/NOT_RUN，不构成本包MAB HOLD。

WP-G4-01正式报告：tasks/results/MAB/MAB_第五步第二阶段WP-G4-01_HOME_LiveFeed卡片投影与稀疏状态定点审查报告_20261220_V0.1.md（正文V0.2）。WP-G4-02正式报告：tasks/results/MAB/MAB_第五步第二阶段WP-G4-02_HOME多视图多尺度推荐与附近线索定点审查报告_20261220_V0.1.md。WP-G4-03正式报告：tasks/results/MAB/MAB_第五步第二阶段WP-G4-03_HOME跨工作面源端适配定点审查报告_20261220_V0.1.md（正文V0.2）。WP-G4-04正式报告：tasks/results/MAB/MAB_第五步第二阶段WP-G4-04_GlobalHostContextSession连续性定点审查报告_20261220_V0.1.md。WP-G4-05正式报告：tasks/results/MAB/MAB_第五步第二阶段WP-G4-05_GlobalNavigationAccountSession定点审查报告_20261220_V0.1.md。当前G4范围表继续作为六个工作包的唯一范围/状态登记，不另建平行G4矩阵。

**下一工作包：WP-G4-06｜Global Search、Notification定点审查。**

## 7. WP-G4-06正式准出与G4组闭环（2026-12-20）

本节为V0.9当前有效状态，覆盖§6的V0.8历史快照。WP-G4-06已按G4既定分母完成；不改变G4六包分母、不重开前五包。

| 工作包 | 能力范围 | 当前准出 |
|---|---|---|
| WP-G4-01 | HOME LiveFeed/卡片投影/稀疏状态 | READY_WITH_LIMITATIONS |
| WP-G4-02 | HOME多视图、多尺度、推荐与附近线索 | READY_WITH_LIMITATIONS |
| WP-G4-03 | HOME跨工作面源端适配 | READY_WITH_LIMITATIONS |
| WP-G4-04 | Global Host、Context、Session连续性 | READY_WITH_LIMITATIONS |
| WP-G4-05 | Global Navigation、Account、Session | READY_WITH_LIMITATIONS |
| WP-G4-06 | GL-005—GL-009 Global Search、Notification | READY_WITH_LIMITATIONS |

**G4最终统计：6/6工作包达到MAB第二阶段依据准出，READY=0、READY_WITH_LIMITATIONS=6、HOLD=0、剩余=0。** G4正式闭环。GL-005生产搜索证据HOLD仍是能力级交接限制，不等同工作包级MAB HOLD。

WP-G4-06正式报告：tasks/results/MAB/MAB_第五步第二阶段WP-G4-06_GlobalSearch与Notification定点审查报告_20261220_V0.1.md。该包在B3 G-07内补充搜索EMPTY/PARTIAL/ERROR区分、通知cursor续页、显式重试和事件来源边界；不新增API/Schema/Migration/事件总线，不修改代码或生产数据。

**G1—G4阶段统计：** G1/G2共11包、G3共5包、G4共6包，合计22包，22/22已达到第二阶段依据准出；各包结论均为READY_WITH_LIMITATIONS。G5、G6、G7分母尚未在本报告中核定，不预填数量；下一步从G5范围核定开始，按PLAN V6.21及CP-5、308项策略表、B3和已有成果确认G5真实工作包分母后连续执行。

本包未读取生产搜索/通知数据、未发起生产请求、未运行当前HEAD E2E，未修改代码/API/Schema/Migration/RLS/GRANT/生产数据/Runtime/部署。第三阶段尚未启动，未向STC交接、派工或施工。
