# 墨痕 PDW-06｜WATCH浏览与内容消费工作面完整继承设计正式入口

版本：V0.1  
更新日期：2026-12-01  
状态：IN_PROGRESS / R1_COMPLETE / OWNER_REVIEW_REQUIRED  
仓库：xiezuojie03-web/mohen-agent-2.0  
分支：main

## 1. 工作包定位

PDW-06负责WATCH浏览与内容消费工作面的产品体验设计、全平台继承研究、M5工程合同映射和完整设计交付。

WATCH采用“正式作品体验舞台 + 全局墨痕”双组件。墨痕是全平台唯一智能伙伴；WATCH不建立独立Agent或第二套个人数据体系。

M5继续负责作品/修订真源、Admin发布治理、媒资权利、消费资格、撤权、服务端接口与运行合同。PDW-06不复制或改写M5合同。

## 2. 唯一基线与继承顺序

- 唯一主原型：tasks/implementation/PDW/prototypes/墨痕_PDW-05_全平台整合原型_V1.1.html。
- Blob SHA：da0fe228dea58b0cd1b6a89664491666a08e49c5。
- PDW-00至PDW-04正式成果仅作补充设计参考和继承缺失审查材料。
- 当前GitHub main生产代码用于确认工程能力和合同，不替代已签收产品设计。
- 不整体退回早期原型，不重做HOME、EXP、Studio、Admin或个人空间，不破坏全局底座。

## 3. 已确认Owner原则

1. WATCH简单直接：进入后看到当前可消费作品，选择即可沉浸式观看。
2. 墨痕理解当前/历史观看情境，适时提供相关内容提示；安静优先，不强制聊天或频繁打断。
3. WATCH有意义行为进入PDW-05个人空间数据体系，不另建个人数据系统。
4. 页面简单，后台情境理解可以复杂；当前作品/精确修订/来源/进度/收藏/重复访问/关联内容在授权范围内理解。
5. 原型必须延续PDW-05 V1.1全平台父壳和全部已完成工作面。

## 4. 阶段成果

### R0｜WATCH现状与全平台设计继承基线盘查

报告：PDW-06_R0_WATCH现状与全平台设计继承基线盘查报告_V0.1.md。  
状态：R0_COMPLETE。确认M5已有受资格控制的作品消费基础，但WatchGallery尚未接入API-081；收藏/关注/个人空间记录未接线；related API不构成语义关系；生产全局墨痕接线未证；API-081资格复核和watch_sessions迁移应用状态登记为M5 HOLD。

### R1｜WATCH最小完整体验架构设计

报告：PDW-06_R1_WATCH最小完整体验架构设计报告_V0.1.md。  
状态：R1_COMPLETE / DESIGN_SELF_CHECK_PASS_WITH_LIMITATIONS / OWNER_REVIEW_REQUIRED。

R1确立作品浏览/作品消费两种主状态、简洁可消费作品目录、沉浸式作品舞台、全局墨痕S0/S1/S2/S3/SX提示机制、与PDW-05个人空间数据闭环及HOME/EXP/Studio/Admin交接规则。未制作原型、未修改生产工程。

## 5. 当前停止点与后续顺序

当前唯一任务：Owner审核R1设计报告及关键结论。

Owner审核通过后按后续施工计划进入下一设计阶段。原型制作必须在设计架构、跨面交接、数据关系和M5映射完成后进行，并且只能延续V1.1唯一父壳。

R1审核前不制作WATCH HTML原型，不启动生产工程施工，不修改API、数据库、Schema、迁移、RLS、权限或Agent Runtime，不改变M5发布、精确修订、G5、rights、consumer、purpose、scope和撤权合同。

## 6. 全局阶段门

PDW-00至PDW-06全部完成并逐包签收后，进入阶段B全平台统一工程交接审查；阶段C须Owner另行签署统一实施基线并明确施工授权。PDW-06签收不等于WATCH生产实现或M5验收通过。
