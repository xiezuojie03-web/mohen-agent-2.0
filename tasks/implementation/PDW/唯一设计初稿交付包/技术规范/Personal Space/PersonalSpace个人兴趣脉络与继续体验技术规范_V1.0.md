# Personal Space个人兴趣脉络与继续体验技术规范

版本：V1.0  
文件身份：PDW-05已签收设计成果的工程继承整理件。  
适用范围：个人空间、兴趣脉络、继续过去的体验、个人旅程、收藏、稍后继续、札记及个人数据授权。

## 1. 产品定位

Personal Space不是账户设置页或普通个人资料页。它是用户与墨痕共同积累的个人兴趣脉络和体验连续性空间，核心价值是帮助用户继续过去的体验、看见兴趣线索及其变化，并将历史文化发现重新连接到当下生活。

## 2. 核心体验与个人对象

PDW-05签收的个人空间由五个功能区域及A—H八组个人对象/数据责任组织。身份与Account Status、User Level、Governance Grant、Project Membership必须分层表达：申请不等于授予，等级显示不授予权限，Membership不等同个人数据读取许可，账户状态也不替代授权判定。各组对象的具体定义回到PDW-05最终签收章节，不在本整理件补造字段。

- 兴趣脉络：组织用户明确表达或经用户确认的兴趣关系，不把点击/停留直接等同于偏好。
- 继续体验：恢复用户主动保存或系统有充分依据可恢复的对象、工作面和位置。
- 个人旅程：呈现用户参与过的体验及其可追溯对象关系。
- 收藏/稍后继续/札记/Resume：记录用户主动行为，并保留目标对象及修订引用。
- 个人控制：用户能够理解和管理个人记录、授权范围及隐私状态。

上述是产品对象与语义边界，不代表当前存在完整的生产数据Schema或持久化服务。

## 3. 私有数据与授权边界

个人记录属于受保护的个人数据。所有读取、写入、恢复和跨面引用都必须经过服务端Actor、Owner/Project作用域、ACL及PersonalDataGrant等有效合同核验。Operator跨所有者访问等风险不得因管理界面可见而默认为合法。撤权后停止后续访问，并保留必要审计事实。

## 4. 继续体验与跨面恢复

Resume应关联明确的目标对象/修订、来源工作面、返回锚点和恢复所需上下文。恢复时必须重新核验对象仍有效、当前用户仍有访问资格、相关权利未撤回；失效对象不得自动复活。跨面传递的是最小引用和情境，不是权限Token或私有正文副本。

## 5. User Level与身份显示

若显示用户等级，必须表达真实已分配等级及其来源，不得将申请、建议或原型默认值呈现为已授予等级。等级显示本身不授予权限。当前阶段B既有审查已指出User Level及个人数据专业合同承接仍需核验；本规范不虚构等级算法、数据库字段或授予流程。

## 6. 明确未实现/待核验事项

PDW-05最终自检明确：个人空间数据库Schema/迁移、User Level、Governance Grant、Project Membership服务端模型、PersonalSave/ReadLater/Note/Resume/Interest服务及PersonalDataGrant未实现或未验证；EXP个人数据隔离及Operator跨所有者访问修正仍需工程核验。上述项目保持NOT_IMPLEMENTED / NOT_VERIFIED / DEFER，不能因设计整理而转为PASS。

## 7. 权威来源

- PDW-05正式入口：`tasks/implementation/PDW/PDW-05_个人空间完整产品体验与数据架构规划正式入口_V0.1.md`，Blob `13a0781652de2763830bc5fda5a5f9c67d8faddb`。
- PDW-05 R5最终交付自检：`tasks/implementation/PDW/PDW-05_R5_最终交付自检与正式收口报告_V0.1.md`，Blob `fa5b290986f3a1bc335be2781600fbe2482ebe5b`。
- PDW-05最终专项原型V1.1：`tasks/implementation/PDW/prototypes/墨痕_PDW-05_全平台整合原型_V1.1.html`，Blob `da0fe228dea58b0cd1b6a89664491666a08e49c5`（仅专项历史溯源，不是全平台原型）。
- 适用专业合同：`specs/SECURITY_ACCESS_CONTRACT.md`、`specs/DATA_CONTRACT.md`、`specs/API_TOOL_CONTRACT.md`。User Level/PersonalDataGrant正式合同缺口需在阶段B核验，不在本文件补造。
