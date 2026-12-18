# 墨痕 MoHen 2.0｜MAB第五步第一阶段步骤1.4｜第二百一十五批 XWK-003 HOME→Studio设计依据补充准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 执行依据：PLAN V5.86 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 起始main HEAD：`f15b4c6fb50879f20ca7008d7e34d25e0c0eca16`
- 策略总表原始行：292；单项独立核验。
- 分类：第4类“设计依据部分覆盖”。
- 本批结论：**准入A线设计依据补充要求；不准入B线代码，不重复提交Owner产品方向决策。**

## 一、Owner决策与现有设计覆盖

1. Owner决策文件：`tasks/results/MAB/MAB_Owner专项产品决策与岗位权责账户治理机制裁决_20261216_V0.1.md`，Blob SHA `6f556dd6dba9ce815373b47a8d5ec3e0b48ca25b`，决策编号`MAB-OWNER-PD-20261216-01`，§PD-05。
2. PD-05已明确接受“HOME作为发现入口，用户确认后直接发起Studio研究”：
   - 用户可从HOME历史主题、对象或关联线索发起研究。
   - 系统生成初始Brief草案；用户确认研究目标、问题和范围后，才正式创建Project/ResearchTask。
   - 初始交接携带对象ID/类型、时空信息、来源及证据定位、所选Revision、用户明确选择的关联对象。
   - 不默认携带全部浏览历史、无关会话或他人私有资料；原对象更新不得静默改写既有引用；保留来源与用户选择记录。
3. B3 V1.42 Blob SHA `7a82f6410396a44193484311eafc095c3b4c95ee`已有§3.3 Studio U0、§3.7通用跨面连接、§11.5.3委托/研究入口及§11.9跨工作面合同，但当前连接表只列HOME→EXP、HOME→WATCH、EXP↔WATCH、Studio→Admin→WATCH、WATCH↔Personal及任一工作面→MoHen；没有HOME→Studio专属连接行。
4. 因此本项不是产品方向待决策，也不是可直接进入B线的普通工程缺陷；是Owner方向已定、B3专属交接设计仍缺的第4类设计依据补充。

## 二、当前main工程核验

### FE：未实现HOME→Studio交接

- `apps/web/app/components/HomeDiscoveryStage.tsx` Blob SHA `76833f4e1f0047ea182af0cc3b24fb3372cfef12`目前提供进入EXP和绑定Demo作品后的进入WATCH；未发现从HOME专题/主题卡片进入Studio、预填研究Brief或传递发现原因/对象/来源/证据的入口。
- `apps/web/app/studio/StudioWorkbench.tsx` Blob SHA `68369dce2026a6d193e994c1450b97eb5f8b9007`已有独立Brief输入与用户提交；这不能替代HOME来源交接。
- 现有Studio U0可复用；不得重新设计第二套Studio工作面或把全局导航当成HOME handoff。

### BE：Studio创建服务存在，HOME handoff不存在

- `apps/web/app/api/studio/research-tasks/route.ts` Blob SHA `3f525a7497bc1ac3ff3adea8deac8a291ae24311`要求prompt与project_id，接收独立ResearchTask创建请求。
- `apps/web/app/api/studio/projects/route.ts` Blob SHA `fce4a26173e52de66e541057a7b6666435311e27`提供独立Project创建。
- StudioWorkbench仅在用户主动提交Brief时调用ensureProject并创建/复用Project，再调用ResearchTask API；没有HOME来源TypedRef/Revision/Source/Evidence验证、Brief草案预填或交接Receipt。
- 设计补充应复用这些既有能力，不新增同义Project/ResearchTask服务。

### DATA：独立研究数据存在，跨面来源链不存在

- Project、ResearchTask、Brief/StudioAssetRevision可保存独立Studio研究过程。
- 当前没有可核验的数据关系把HOME对象Revision、时空信息、source/evidence定位、用户明确选择的关联对象和ReturnAnchor绑定到新Studio Project/ResearchTask。
- 不得把独立Studio委托记录当成HOME来源与用户选择记录；也不得把全部浏览历史/无关会话/他人私有资料写入Studio。

## 三、A线设计补充准入范围

本批准入的设计补充必须至少覆盖：

1. **源端对象与选择：** HOME历史主题/对象/关联线索的TypedRef、精确Revision、时空信息、sourceRefs、evidenceRefs及用户明确选择的关联对象；对象更新不静默改变已有研究引用。
2. **Brief草案：** 根据用户选定内容生成初始Brief草案，明确研究目标、问题、范围和引用依据；草案必须可查看、修改或拒绝。
3. **创建门槛：** 只有用户明确确认研究目标/问题/范围后，才调用既有Project/ResearchTask创建链；不得在导航、页面打开或自动生成草案时创建Project/Task。
4. **权限与数据最小化：** 目标Studio重新核验主体、Project Owner/Membership/Grant、对象/Revision可读性和来源权利；不携带全部浏览历史、无关会话或他人私有资料。
5. **跨面追踪与恢复：** 保留来源HOME对象、Revision、用户选择和创建结果的必要记录；定义最小ContextEnvelope/ReturnAnchor、取消、失败、恢复和接收回执。
6. **合同与验收：** 明确与Studio U0、G-05 ContextEnvelope、M5 Project/ResearchTask/Brief创建链的边界；定义成功/拒绝/过期/无权/来源失效的正负测，不新增第二套Studio创建真源。

是否新增连接ID或采用现有连接合同扩展，由A线设计补充和独立复核决定；本批不臆造稳定ID，不直接修改B3。

## 四、依赖与Owner边界

- 产品方向依据已由Owner在PD-05批准；本批不得重复提交HOME→Studio是否存在/是否需要的方向决策。
- 设计补充需明确G-05 ContextEnvelope、Studio U0、M5 Project/ResearchTask/Brief创建链及身份/权限的具体映射；当前B3尚未给出专属跨面依赖/验收关系。
- 设计补充完成并经独立复核前，不准入B线代码/Schema/Runtime施工；若发现超出PD-05范围的产品政策或权责问题，再提交Owner。

## 五、证据限制与执行边界

- E2E：未发现HOME→Studio专项E2E测试定义或真实执行回执；Studio任务创建测试与HOME→EXP/WATCH旅程不覆盖本项。NOT_VERIFIED。
- 85项历史触发：NOT_VERIFIED；G229：G_HOLD_RETAINED；A_G=G。未找到证据不等于事件未发生。
- 未运行测试/CI/构建；未连接生产数据库；未执行Migration/RLS/GRANT/Storage/Runtime/Provider/费用/部署。
- 不修改B3、EXPERIENCE、API_TOOL、AGENT、MHKA或已签收PDW成果；不重复Owner产品决策，不授权代码/Schema/Migration/Runtime/生产操作。

## 六、准入与下一项

- 准入状态：`A_LINE_ADMIT_PD05_HOME_STUDIO_DESIGN_SUPPLEMENT_REQUIREMENTS_ONLY`。
- 准入范围：A线HOME→Studio专属设计依据补充；待补图及独立复核完成后再进入B线工程准入。
- 本批后步骤1.4累计291/308；策略总表17项四字段全空。
- 下一项：XWK-004（策略总表原始行293）。
- 本报告与策略表、PLAN、CURRENT、AUTHORITY_INDEX、progress采用单一原子Git提交并逐文件回读。
