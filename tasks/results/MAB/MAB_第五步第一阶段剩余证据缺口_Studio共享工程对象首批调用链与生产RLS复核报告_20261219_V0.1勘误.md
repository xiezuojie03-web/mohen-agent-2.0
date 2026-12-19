# Studio共享工程对象首批调用链与生产RLS复核报告｜V0.1勘误

日期：2026-12-19（UTC+8）
对应报告：`tasks/results/MAB/MAB_第五步第一阶段剩余证据缺口_Studio共享工程对象首批调用链与生产RLS复核报告_20261219_V0.1.md`

## 1. 唯一策略表Blob SHA指针

原报告§1引用的策略表Blob SHA为`667919444f71a622766de50f74715f88b40b5e72`。经在报告核验HEAD与当前main回读，当前main正确Blob SHA为：

`aaddee7f0759393e9a3494e9bf9598d5fc4f8607`

路径：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`

本项仅纠正引用指针，不改变策略表内容或308项状态。

## 2. DirectorPlan Gate Authority权限差异补充

生产只读权限探针显示：
- `studio.director_plans`：`mohen_gate_authority`无直接SELECT权限；
- `studio.work_revisions`：`mohen_gate_authority`有SELECT权限；
- `control.artifact_content_columns`：`mohen_gate_authority`有SELECT权限。

但当前main Migration `supabase/migrations/20261114120000_mab_m5_director_plan.sql`明确声明为`studio.director_plans`创建Gate Authority SELECT Policy并GRANT SELECT。

因此，生产权限状态与当前main该Migration定义不一致：不能仅凭Migration文件存在认定生产Grant已应用。该差异进一步支持“生产Migration账本/手工变更/实际GRANT需要DB Owner对账”的结论。

本勘误不执行GRANT、RLS、Migration或数据修改；不推断应直接补发Grant。必须先核实Gate Authority实际查询路径和最小对象范围，再由Security/DB Owner另行授权。
