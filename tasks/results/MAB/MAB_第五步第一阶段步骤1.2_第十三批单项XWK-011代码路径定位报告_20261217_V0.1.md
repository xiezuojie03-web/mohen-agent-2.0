# MAB第五步第一阶段步骤1.2｜第十三批单项XWK-011代码路径定位报告

- 日期：2026-12-17（UTC+8）
- 版本：V0.1
- 状态：FINAL_SINGLE_ITEM_PATH_LOCATED
- 唯一施工计划：PLAN V3.60 §4.2第一阶段步骤1.2
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 本批起始HEAD：`aa2a8f8a37df66da02bcdb9c093a5d2812c8fa1d`
- 策略总表写入前Blob SHA：`b369268bc36a6485d6b5fc4265ce8021fad114ad`

## 1. 本批范围

最后一项：`XWK-011｜Admin→业务对象`。前12批已定位120/121，本批完成最后1项，累计121/121。

## 2. 直接代码路径证据

| 证据层 | 直接路径 |
|---|---|
| FE | `AdminWorkbench.tsx#L1286-L1302`治理任务选中/详情；`#L1777-L1800`已发布作品精确work/revision→WATCH；`#L2020-L2075`账号列表/启停；`KnowledgeChainAssets.tsx#L53-L112`知识资产筛选/分页/局部详情；`AdminWorkbench.tsx#L133-L160`Admin Adapter只暴露本工作面上下文与返回Admin锚点 |
| BE | `api/admin/users/route.ts#L8-L16`；`api/admin/publications/route.ts#L8-L18`；`api/admin/works/qualification/route.ts#L8-L20`；`api/admin/knowledge/route.ts#L8-L38`；`api/admin/knowledge/asset/route.ts#L8-L23`；`api/admin/governance/records/route.ts#L12-L46` |
| DATA | Account/users、publication.work_revisions/published_pointers、world knowledge assets、control.gate_audits/governance records分别由各域真源读取；Admin选中项/队列位置为页面局部React状态；未定位统一handoff/对象焦点历史/跨面return-anchor记录 |

## 3. 本批源码Blob核验

- `apps/web/app/admin/AdminWorkbench.tsx` — `ec6ff6b5bdac92bdab8c5a3023021f30188b2586`
- `apps/web/app/admin/KnowledgeChainAssets.tsx` — `4a0711522a17c2bab1cc4319d91fc85174997c8e`
- `apps/web/app/api/admin/users/route.ts` — `4131fd45574a4e91d9c8c84fc8696cc11ab27d98`
- `apps/web/app/api/admin/publications/route.ts` — `4704373c011f4c4ab3f5c9a302b7262bdc260c84`
- `apps/web/app/api/admin/works/qualification/route.ts` — `6a4012a360893762e3fa28a907f841335f250157`
- `apps/web/app/api/admin/knowledge/route.ts` — `c2c05ec51cf5a9e3516e5b8092d13ae1ff294604`
- `apps/web/app/api/admin/knowledge/asset/route.ts` — `2dcc59da387da685a94efd0bf36c1fe9a221d799`
- `apps/web/app/api/admin/governance/records/route.ts` — `ddc10d696c96b010320b275084406e970b4e806e`

## 4. 定位结论与保留缺口

1. Admin可定位并读取治理任务、账号、作品发布/资格和知识链资产；知识资产详情在Admin内部局部展开。
2. 已发布作品提供一个明确跨面出口：携带精确work_id/revision_id与from=admin/return=/admin进入WATCH；这条边不等于Admin到所有业务工作面的统一交接。
3. 治理任务详情、账号详情、知识资产详情分别使用各自API和局部选中状态；Admin Adapter只向Host提供Admin工作面与本地returnAnchor。
4. 未定位统一Admin→EXP/Studio/Personal/Watch业务对象的handoff service、来源队列上下文快照、跨面对象导航receipt或返回队列焦点历史。
5. **XWK-011只完成代码路径定位，不把局部详情/已发布作品→WATCH链接扩展解释为全平台Admin业务对象导航能力PASS。**

## 5. 执行边界

- 仅读取当前main的Admin工作面、知识资产详情和对应只读API。
- 未修改应用代码、API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。
- 未执行任何治理动作、发布操作或生产验证。
