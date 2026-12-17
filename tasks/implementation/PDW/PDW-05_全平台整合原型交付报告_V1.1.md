# PDW-05｜全平台整合原型交付报告 V1.1

版本：V1.1  
日期：2026-12-01  
状态：PROTOTYPE_DELIVERED / SOURCE_STATIC_CHECK_PASS / OWNER_REVIEW_PENDING / BROWSER_NOT_TESTED  
仓库：xiezuojie03-web/mohen-agent-2.0  
分支：main

## 1. 本轮交付范围

本轮依据PDW-00至PDW-05正式设计成果，完成PDW-05正式设计修订与全平台HTML原型V1.1。

本轮严格在V1.0修复后的整合父壳上增量修订，保留HOME、EXP、Studio、WATCH、Admin、个人空间六个工作面及既有页面主体，不重新设计已完成工作面。

本轮未进入工程衔接，未修改生产UI、API、数据库、Schema、RLS、权限、Agent Runtime、D/L/G、Runner/Registry、CI或部署。

## 2. 唯一HTML交付

- **文件路径：** tasks/implementation/PDW/prototypes/墨痕_PDW-05_全平台整合原型_V1.1.html
- **GitHub分支：** main
- **最新Blob SHA：** da0fe228dea58b0cd1b6a89664491666a08e49c5
- **最新修订提交：** bc2f04f654273d22cb6326594ca30fa767d02696
- **源基线：** V1.0结构性修复版，Blob SHA 43daea7d1b0df8ca87aa2873a14a9fef3ea61a8b，提交2bf762b07b20f81101ede94ae28d7ce066e17307
- **文件大小：** 约479KB
- **原型策略：** V1.1由V1.0直接增量修订，V1.0保留为历史版本，不覆盖、不另起工作面原型。

## 3. 相较V1.0的主要修订

### 3.1 全局墨痕跨工作面停靠模式

- 保留唯一全局墨痕宿主和全局视野优先结构；
- 统一支持工作面主导与墨痕并列停靠两种呈现；
- 并列停靠可覆盖HOME、EXP、Studio、WATCH、Admin、个人空间六个工作面；
- 停靠宽度可在320—520px之间调整；
- 工作面导航切换后保留用户选择的停靠呈现模式；
- 平板/手机在窄屏条件下回退为适配式浮层，不强制桌面双区域。

该停靠模式是全局墨痕面板的可选呈现方式，不改变HOME、Admin、个人空间的主信息架构；也不改变EXP、Studio、WATCH既有的“本模式视觉舞台 + 全局墨痕”产品双组件责任边界。

### 3.2 六工作面情境与跨工作面连续

- 保留六种既有工作面情境；
- 情境控件改为单行紧凑表达；
- 完整对象、焦点和说明放入展开区域；
- 保留V1.0已有的工作面路由情境同步；
- 用户通过导航切换工作面时，自动生成本地ContextEnvelope交接演示；
- 交接轨迹显示来源、目标、序号和时间；
- ContextEnvelope仍只是最小情境，不代表权限、资格或权利已经通过。

### 3.3 用户身份、等级、系统角色和账号状态

账户菜单分别展示：

- Principal稳定主体；
- Account认证账户；
- User Level产品等级；
- Governance Grant治理职责；
- Account Status账号状态；
- Owner Governance Identity最高治理身份；
- 旧roles[]兼容字段（独立于正式Governance Grant）。

治理职责预览沿用PDW-04正式Governance Grant模型：reviewer、asset_reviewer、operator、admin_daily、audit_reader。Grant状态与业务域范围独立展示；只有Owner签发的active Grant且业务域范围有效时，非Owner才可进入相应Admin子工作区。旧roles[]中的member/creator/operator/reviewer字段单独作为兼容字段展示，不再把旧creator等同于L3，也不把旧member等同于L1。Owner Governance Identity独立于User Level和Grant。

### 3.4 注册、等级申请与登录恢复

原型增加本地模拟流程：

- OPEN、INVITE、CLOSED三种注册策略；
- 普通注册默认建立L1；
- INVITE演示邀请码仅创建L1，不自动授予L2/L3；
- L1/L2等级申请；
- 墨痕前置检查；
- Owner审核通过/拒绝；
- Owner预先批准的L1→L2自动升级规则演示；
- L2→L3默认由Owner确认；
- 申请中的目标等级不提前生效；
- 退出登录后隐藏私有个人空间，再次登录恢复内存中的Principal、Account、有效等级、治理职责和账号状态快照。

上述全部是本地模拟，不连接真实Auth、数据库或治理服务。

### 3.5 L2轻量研究准备与L3正式Studio创作

- 未登录或账号状态不允许时，不能进入Studio；
- L1不开放Studio；
- L2可进入受限的轻量研究准备界面，记录项目目标、来源候选和待核线索的本地演示记录；该界面提供独立的L2权限说明和本地研究准备记录入口，不展示正式D/L/G生产操作；
- L2不能进入正式作品创作、修订版本、D/L/G生产链和交付；
- L1→L2可在Owner预先批准的明确规则下自动升级，否则进入Owner审核；
- L2申请L3并经Owner模拟批准后，正式Studio工作台才开放；
- L3并不自动获得Admin治理权限或独立专业Gate资格。

### 3.6 个人空间与账号状态

- 保留PDW-05 R3个人空间五区；
- 未登录时不显示虚构的个人历史，显示登录/注册入口；
- pending_verification、suspended、disabled、deletion_requested、deleted_or_anonymized等状态显示相应访问限制；
- active账号可恢复其合法个人数据；
- 个人空间显示当前L1/L2/L3能力范围；
- 兴趣脉络、继续体验、探索旅程、创作和观看积累仍是个人空间主体，身份等级只作为辅助信息。

### 3.7 Admin用户治理页

- 保留Admin原有八个治理工作区；
- 在“用户与权限治理”页增加当前体验账号的身份/等级组合预览；
- 独立展示Principal、Account、User Level、Account Status、Governance Grant职责类型/状态/业务域、Legacy roles[]和Owner身份；
- Admin入口和子工作区按Owner身份或有效Grant业务域范围模拟过滤；Grant的项目/对象、动作、数据范围、purpose、期限、撤销和审计字段仍未完整模拟，真实服务端权限也未实施。

## 4. 源码静态自检

以下检查均直接针对GitHub main中的V1.1实际文件执行：

| 检查项 | 结果 | 说明 |
|---|---|---|
| 五段内联JavaScript语法解析 | PASS | 五段脚本均通过Function语法解析 |
| 外层HTML标签栈/闭合检查 | PASS | 外层标签栈归零，无发现错序闭合 |
| 外层DOM ID唯一性 | PASS | 162个外层DOM ID，无重复 |
| 六个工作面容器 | PASS | HOME、EXP、Studio、WATCH、Admin、个人空间均存在 |
| 全局墨痕宿主唯一性 | PASS | 外层DOM中仅一个agentPanel |
| 六工作面停靠适配规则 | PASS | 六个工作面均有对应停靠空间适配规则 |
| 停靠宽度调节控件 | PASS | 320—520px范围与CSS变量存在 |
| 导航切换保持模式 | PASS（源码） | nav包装逻辑保留停靠/浮动模式 |
| 六种情境夹具 | PASS（源码） | 六工作面情境键均存在 |
| 自动ContextEnvelope交接 | PASS（源码） | 用户导航触发本地Envelope演示 |
| 身份/等级/Grant/状态分离 | PASS（源码） | Principal、Account、L1/L2/L3、Grant职责类型/状态/业务域、legacy roles[]、Owner和Account Status独立展示 |
| 注册与等级申请流程 | PASS（源码） | OPEN/INVITE/CLOSED、申请、检查、批准/拒绝和快照恢复入口存在 |
| L2研究准备/L3 Studio门禁 | PASS（源码） | L2轻量准备入口与L3正式Studio门禁存在 |
| 个人空间访问门 | PASS（源码） | 未登录和受限账号不显示私有个人空间iframe |
| Admin身份等级预览 | PASS（源码） | 用户治理页显示身份组合和Grant状态/范围；非Owner按业务域过滤子工作区 |
| 新增运行逻辑的生产API调用 | PASS（静态） | 新增V1.1运行脚本未引入fetch、XHR、WebSocket、Supabase客户端调用 |

说明：上述PASS是源码静态检查，不是浏览器真实运行、真实Agent、真实数据库、真实权限或真实持久化验收。

## 5. 交互路径静态覆盖

已在源码中核对以下交互入口和状态处理逻辑：

1. 六个工作面导航入口；
2. 全局墨痕工作面主导/停靠模式切换；
3. 停靠宽度调节；
4. 情境选择、预览和展开说明；
5. 导航切换时ContextEnvelope生成；
6. OPEN/INVITE/CLOSED注册模拟；
7. 未登录/已登录切换；
8. 登录恢复账户快照；
9. 账号状态切换；
10. L1/L2/L3有效等级预览；
11. L1→L2申请、前置检查和预先批准规则；
12. L2→L3申请、Owner批准/拒绝；
13. L2轻量研究准备记录；
14. L3正式Studio入口；
15. Owner签发Grant状态/范围后，按业务域进入受限Admin子工作区；
16. 个人空间访问门与继续体验入口。

这些交互尚未经过真实浏览器点击测试，不能标记为运行PASS。

## 6. 多视口与浏览器验证

- **桌面端真实浏览器：** BROWSER_NOT_TESTED
- **平板端真实浏览器：** BROWSER_NOT_TESTED
- **手机端真实浏览器：** BROWSER_NOT_TESTED
- **控制台/运行时错误：** BROWSER_NOT_TESTED
- **真实点击、触屏、键盘操作：** BROWSER_NOT_TESTED

本轮尝试启动浏览器自动化，但执行服务因钱包余额不足（-$0.04）未能启动；任务未实际运行。当前执行容器虽有Chromium，但无法从GitHub网络读取该HTML文件，故未将本地静态检查冒充真实浏览器验收。

多视口CSS和窄屏回退规则已完成源码核对，但实际渲染、遮挡、滚动、字体换行和触控操作仍待Owner浏览器体验。

## 7. 模拟数据与真实能力边界

| 能力 | V1.1状态 |
|---|---|
| 六工作面页面与导航 | 本地HTML原型 |
| 墨痕情境识别/切换 | 本地情境夹具与模拟逻辑 |
| ContextEnvelope | 本地交接演示，不持久化到服务端 |
| Agent建议/前置检查 | 本地模拟，不代表真实Agent Runtime |
| 登录/注册/退出 | 本地模拟，不连接Auth |
| User Level/Grant职责/状态/范围/Account Status | 本地模拟，不代表真实权限发放 |
| Admin审核/等级批准 | 本地模拟，不写入治理审计数据库 |
| 个人空间记录 | 既有本地iframe演示，不代表真实个人数据恢复 |
| WATCH观看 | 本地模拟，不代表M5正式消费链 |
| RLS/数据库/API/持久化 | NOT_RUN / OUT_OF_SCOPE |

## 8. 文档与工程边界

本轮正式同步：

- PDW-05既有设计继承核验报告V0.1；
- PDW-05正式设计修订成果V0.1；
- PDW-05正式入口；
- PLAN；
- CURRENT；
- MAB progress；
- V1.1唯一HTML原型。

未修改生产UI、API、数据库、Schema、RLS、权限、Agent Runtime、D/L/G、Runner/Registry、CI或部署。未创建临时分支、ZIP或重复平行原型。

## 9. 最终状态与Owner审核边界

本轮交付状态：

- 设计继承核验：COMPLETE；
- 正式设计修订：COMPLETE；
- HTML原型V1.1：DELIVERED；
- 源码静态自检：PASS；
- 交互源码覆盖：PASS（静态）；
- 多视口真实检查：BROWSER_NOT_TESTED；
- 浏览器真实运行：BROWSER_NOT_TESTED；
- 生产工程衔接：NOT_STARTED。

**唯一停止点：等待Owner审核完整HTML原型V1.1。**

Owner明确签收之前，不得进入工程架构映射、数据库设计、接口设计、权限/RLS设计、Agent Runtime设计或生产代码修改。
