# MAB第五步第一阶段｜步骤1.2代码路径报告Blob与行号独立核验及纠错建议

版本：V0.1（只读纠错报告；未覆盖原批次报告）  
日期：2026-12-19（UTC+8）

## 1. 核验范围与方法

逐份读取步骤1.2第一至第十三批报告（第九批使用V0.2修订版，不重复计入V0.1），并将每条源码清单的路径与SHA同GitHub main树比较；另将第十一批报告声明的起始HEAD `e1ba0ee8b518712d9ea742c5dd631daf19c0e56d`的tree重新查询，排除“报告之后代码更新”造成的假差异。

当前有效13份报告覆盖121个能力ID，共287条路径+Blob SHA记录：277条与当前main Blob SHA一致；9条SHA不一致；另1条路径字符串在main不存在。9条不一致也不匹配第十一批起始HEAD的Blob SHA，不能解释为报告后代码发生变化。

## 2. 九项SHA不一致

| 当前main文件路径 | 报告记录SHA | 当前main真实Blob SHA | 代码内容复核 |
|---|---|---|---|
| `apps/web/app/api/studio/assets/withdraw/route.ts` | `98a5b0cf73cf6a4b16ad5d6b4e3c10f4473b1a2a` | `710523328c0b907aa0dab9c11c9b59a785b35f56` | PASS（已重读当前main内容） |
| `apps/web/app/api/studio/director-plans/route.ts` | `33f9d8efb89b5f22f88d7815f772bc77e8d4c8a4` | `0068479978294530389c254bfa7271abdef87f35` | PASS（已重读当前main内容） |
| `apps/web/app/api/studio/director-plans/[id]/route.ts` | `5a4d5a0ecf8bce6e9b75c9f2c1b4b2d67c8a3e11` | `81023702a9268c40e3f0a9210a2a978aad189403` | PASS（已重读当前main内容） |
| `apps/web/app/api/studio/director-plans/[id]/select/route.ts` | `5b92dbe6f30dd9aef8e85d1c83b7ec2f5f4abcf1` | `02551f77467466d0ee0797e1e4d0f7fbd8115f09` | PASS（已重读当前main内容） |
| `apps/web/app/api/studio/director-plans/[id]/panels/route.ts` | `6cbb8e0a6a6a0f1dbfaec6e8fbc73e3f57c6b1a0` | `c616d45346647bba013314d1ae73a74abd7327ab` | PASS（已重读当前main内容） |
| `apps/web/app/api/studio/works/[id]/media-candidates/route.ts` | `12e2f93a4b5e8f7f6d8a4b1c3e9f0a2b7c6d5e4f` | `a0271bf0e9b57cd2019f4c0e79bcfa72b1c933d6` | PASS（已重读当前main内容） |
| `apps/web/app/api/studio/works/[id]/media-selection/route.ts` | `78a4c31b0f2d9e6a5c7b8d9e0f1a2b3c4d5e6f70` | `089e35df72526e89f3212539570cade242a31073` | PASS（已重读当前main内容） |
| `apps/web/app/api/studio/works/[id]/revisions/route.ts` | `5f7e3a1b9c2d4e6f8a0b1c3d5e7f9a1b2c3d4e5f` | `2d52f4f321306aba0dc551bb84f5ecc8c5f84a31` | PASS（已重读当前main内容） |
| `supabase/migrations/20261114150000_mab_m5_st07_work_revision.sql` | `6c2fefad8f6d3c3f6b5a5d2d8a1c9b7e3d2f4a1b` | `d269d95fe441d4c9652ad3a3b9ed3aaf59013540` | PASS（已重读当前main内容） |

九项全部来自第十一批报告，涉及AST-009、AST-010、AST-011、AST-013、AST-015。对应文件均真实存在；本轮重新读取当前main代码，功能描述主体与报告基本一致，但原报告的Blob SHA核验不成立。

## 3. 行号锚点错误

第十一批报告的以下行号超过当前main文件实际长度：

| 能力 | 报告行号 | 当前文件长度 | 当前main有效定位 |
|---|---|---:|---|
| AST-013 | withdraw route `#L9-L36` | 35 | `apps/web/app/api/studio/assets/withdraw/route.ts` L10-L35 |
| AST-010 | media-candidates `#L10-L28` | 15 | `apps/web/app/api/studio/works/[id]/media-candidates/route.ts` L5-L15 |
| AST-010 | media-selection `#L8-L20` | 11 | `apps/web/app/api/studio/works/[id]/media-selection/route.ts` L6-L11 |
| AST-011 | work revisions `#L12-L58` | 42 | `apps/web/app/api/studio/works/[id]/revisions/route.ts` L12-L42 |

重新读取确认：withdraw route仅撤回Owner指定的私有反馈修订，不等于正式G决策；media-candidates只返回REGISTERED_CANDIDATES且selection_state=HOLD；media-selection固定返回HOLD；work revisions route调用commitWorkRevision。上述功能描述成立，但原行号不成立。

## 4. 第十二批路径拼写错误

第十二批报告列出`apps/web/components/MohenHost.tsx`，该路径在main不存在；真实文件为`apps/web/app/components/MohenHost.tsx`，Blob SHA `dc02569d74e38bcf29cd48ebc1ba82385cd8d872`与报告记录一致。属于路径字符串错误，不是文件缺失。

## 5. 影响范围与验收建议

- 287条路径/Blob SHA记录中，9条SHA不一致（3.1%）；另1条路径错误。不能据此推断对应代码不存在，因为9个文件均在main存在，且本轮已重读。
- 第十一批报告中AST-009/010/011/013/015的Blob身份与部分行号锚点必须更正；保留原V0.1，不覆盖历史。
- 第十二批XWK-012的MohenHost路径需更正为`apps/web/app/components/MohenHost.tsx`。
- 其余277条SHA记录通过当前main Blob核对；本结论仅证明路径/Blob身份，不等于每个能力的业务闭环、API调用、Schema/权限和E2E已通过。
- 建议将本报告作为步骤1.2原始路径定位的纠错附件；是否发布批次报告V0.2/更正版本由现有治理规则决定。本轮未修改原批次报告。

**结论：步骤1.2路径定位记录主体可用，但第十一批源码Blob与行号证据存在明确错误，第十二批有1条路径拼写错误。相关能力应按纠错附件复核，不得把原报告的SHA核验声明直接视为PASS。**