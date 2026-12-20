# 墨痕2.0｜MAB第五步第二阶段 WP-G7-06｜Vercel部署源包与部署安全定点审查报告

版本：V0.1｜日期：2026-12-20（UTC+8）
起始main HEAD：7924c42dd1fcf1b469079ddd0c7f44b44a8dd393
Vercel项目：mohen-agent-2-0
最后READY生产部署：dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM
部署Git commit：7c301d1496083bfec0f6b0be48b0950047ce1bb1
B3：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，正文V1.69，Blob SHA `d9ce91293b164bcd2b0a9fe0068c3b0a0d65baa9`

## 1. 准出结论

**WP-G7-06：READY_WITH_LIMITATIONS（MAB审查工作包准出）。**

**生产部署源包安全状态：HOLD / NOT_READY，不能据此宣称部署源包干净或敏感文件未进入Vercel。**

本包完成最后READY生产部署的源包文件清单、GitHub关联commit树、Vercel CLI来源、.gitignore/.vercelignore、vercel.json、Next.js outputFileTracing配置、项目保护设置的交叉核验。未读取任何Secret、真实.env、私有原件、数据库页、备份或临时文件内容；未解密任何Vercel环境变量；未执行任何敏感路径GET、部署、Alias修改、环境变量修改或密钥轮换。

最重要发现：Vercel CLI部署源包含有GitHub关联commit树中不存在的本地/忽略文件，包括至少52个`.secrets`文件、一个真实`.env`、321个`.secrets/tmp`目录内未返回文件，以及本地private-originals、数据库数据、scratch和备份目录。当前`.vercelignore`没有排除这些路径；`.gitignore`中的排除规则未能阻止它们进入实际部署源包。此项证明源包边界失效，但**不等于已证明这些文件通过公开HTTP可读取**；公开可达性保持NOT_VERIFIED。

## 2. 范围与设计依据

### 2.1 本包范围

- 最后READY生产部署的源包文件数量、文件路径、截断范围和不完整目录；
- GitHub关联commit tree与Vercel部署源包差异；
- CLI部署来源、Git部署开关、.gitignore/.vercelignore过滤边界；
- .env/.secrets、private originals、本地数据库数据、备份、scratch、验证资料等敏感目录；
- Next.js Function outputFileTracingIncludes与源包文件边界；
- Production/Preview访问保护；
- 源包清洁、Secret处理、部署后完整文件树回读与准入标准。

不读取敏感文件内容，不测试敏感路径GET，不执行Vercel部署/Promotion/Alias变更，不修改生产环境变量或Secret。

### 2.2 设计依据

- B3 V1.69 §13.8：部署与环境合同、CLI source package边界、敏感文件allowlist/denylist。
- G7范围核定报告WP-G7-06：Vercel部署源包与部署安全范围。
- `.gitignore`、`.vercelignore`、`vercel.json`、`apps/web/next.config.mjs`。
- Vercel最后READY部署文件清单与deployment metadata。
- GitHub关联commit `7c301d1496083bfec0f6b0be48b0950047ce1bb1` 的完整递归树。

## 3. 实际部署来源与过滤规则

### 3.1 部署来源

Vercel deployment metadata显示：
- source=cli；
- target=production；
- READY；
- gitSource metadata关联GitHub main commit `7c301d1496083bfec0f6b0be48b0950047ce1bb1`；
- alias包括`mohen-agent-2-0.vercel.app`与`mohen-agent-2-0-napoles1.vercel.app`。

仓库`vercel.json`明确：
```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "git": {
    "deploymentEnabled": false
  }
}
```

因此该生产部署通过CLI上传，而不是由Vercel Git Integration自动构建。Git commit metadata只标识关联commit，不能证明上传源包等于Git commit tree。

### 3.2 忽略规则

当前`.gitignore`明确排除：
- `.env`、`.env.local`、`.env.*.local`（仅保留`.env.example`）；
- `.secrets/`；
- `/work/`；
- `tasks/results/MAB/ENGINEERING_DATA_UNIFICATION/backups/`；
- `verification/*`；
- `supabase/.temp/`；
- `data/raw/*`、`data/staging/*`、`data/exports/*`；
- 若干本地工具/IDE缓存。

但当前`.vercelignore`仅包含：
```
.mohen
.trae-html-share-packages
apps/web/.mohen
apps/web/.tmp_trigger.ts
```

它没有排除`.secrets`、真实`.env`、`work`、private-originals、pg-isolated、scratch、backups、verification、supabase/.temp和本地数据目录。

**实际Vercel源包清单已证明，仅有.gitignore并不足以阻止这些文件进入CLI上传包。** 本报告不推测CLI内部为何包含这些文件；只记录实际上传结果与当前过滤规则不一致。

## 4. Vercel源包真实文件证据

### 4.1 文件树规模与完整性

最后READY部署文件清单：
- totalFiles：6515；
- returnedFiles：500；
- omittedFiles：6015；
- selection：shallowest-first；
- incompleteDirectories：20个已返回目录；工具明确提示不能把未列出解释为文件不存在。

因此以下数量为可见文件与工具明确报告的未返回目录数量；不把500项当作完整部署清单。

### 4.2 敏感文件和本地数据目录

| 目录/文件类别 | 实际证据 | 风险性质 |
|---|---:|---|
| `src/.secrets/`可见文件 | 至少52个 | 文件名类别涉及数据库URL/密码、私钥、Token、Vercel/Supabase访问凭证、QA账户凭证等 |
| `src/.secrets/tmp/` | 321个未返回文件 | 临时凭据/工作文件内容未读取，性质待核 |
| `src/.env`与`src/.env.example` | 2个 | 包含一个真实.env；内容未读取 |
| `src/work/private-originals/b0a11000-0000-4000-8000-000000000001/` | 81个未返回文件 | 私有原件目录，内容未读取 |
| `src/tasks/results/MAB/ENGINEERING_DATA_UNIFICATION/backups/` | 74个未返回文件 | 备份目录，内容未读取 |
| `src/work/pg-isolated/data/base/1`、`base/4`、`base/5` | 301、300、301个未返回文件 | 本地PostgreSQL数据页 |
| `src/work/scratch/k3cluster/base/1`、`base/4`、`base/5` | 301、300、300个未返回文件 | 本地测试集群数据页 |
| `src/work/scratch/` | 162个未返回文件 | 本地临时工作目录 |
| `src/work/pg-isolated/data/global/` | 62个未返回文件 | 本地数据库集群数据 |
| `src/verification/data-production-runs/` | 60个未返回文件 | 验证/运行证据 |
| `src/tasks/results/`、`src/tasks/results/MAB/` | 192、78个未返回文件 | 项目结果文档/记录 |
| `src/supabase/migrations/` | 126个未返回文件 | 生产Migration源文件 |
| `src/pipelines/data-production/orchestrator/` | 68个未返回文件 | 执行器源代码 |

未读取以上任何文件内容、数据库页或原件字节。文件名仅用于分类，不据此推断Secret仍然有效或文件已公开。

### 4.3 与GitHub commit tree比对

GitHub关联commit的递归树：
- 3411个tracked paths；
- 仅有`.env.example`；
- 未发现`.secrets`、真实`.env`、`work/private-originals`、本地数据库数据目录或上述backups目录。

Vercel部署文件清单却出现`src/.secrets`、`src/.env`和大量`src/work`本地目录。由此确认：**Vercel CLI上传源包不是GitHub关联commit tree的纯净副本，带入了Git版本之外的本地/忽略文件。**

这比“Git仓库没有提交Secret”更重要：即使GitHub commit tree干净，CLI上传仍可能把本地凭据和工作目录一并带入Vercel部署源包。

## 5. Function tracing与公开访问边界

### 5.1 Next.js outputFileTracing

`apps/web/next.config.mjs`：
- outputFileTracingRoot指向仓库根目录；
- `/api/internal/production-execute`显式包括AGENTS.md、production-registry、pipelines/data-production、packages/data-access、specs/data-production、method-plan-input和provider-dispatcher；
- `/api/internal/gate-review`显式包括tools、pipelines/data-production、packages/data-access、specs/data-production；
- 构建时额外生成Runner依赖包。

本次未发现其显式将根级`.secrets`、真实`.env`、`work/private-originals`、本地pg数据或backups加入上述Function tracing includes。但源包清单中出现这些文件，不等于它们全部进入Function bundle；本包没有Function bundle完整文件树证明。

### 5.2 公开访问

Vercel项目当前：
- passwordProtection.enabled=false；
- SSO protection仅适用于Preview；
- Production alias仍指向READY部署。

这意味着生产域名本身没有Password/SSO保护；但不代表源包中的文件路径已被静态公开。返回的500项中没有发现位于public/static目录下的敏感文件路径，但6015项未返回，不能据此宣布整个部署不存在公开敏感文件。

Vercel URL fetch工具仅提供GET，本次没有对.env/.secrets/private-originals/backup路径发起GET，以避免读取和传播Secret或私有原件内容。因此：
- 源包包含敏感文件：CONFIRMED；
- 这些文件已进入公开静态资源：NOT_VERIFIED；
- 这些文件可通过公开HTTP直接读取：NOT_VERIFIED；
- 这些文件是否进入某个Serverless Function bundle：NOT_VERIFIED。

## 6. KEEP / ADAPT / ADD / 不准入

### 6.1 KEEP

1. KEEP使用明确Git commit SHA标识部署源版本。
2. KEEPNext.js针对production-execute与gate-review的显式outputFileTracingIncludes，不扩大为整个仓库无边界复制。
3. KEEP`.gitignore`中对本地凭据、真实.env、work、backup、verification、数据库临时目录的排除意图。
4. KEEP`.env.example`作为无Secret示例文件；禁止把真实.env作为部署源文件。
5. KEEP生产与Preview访问保护范围分离，但不得把Preview SSO当作Production安全措施。

### 6.2 ADAPT

1. CLI生产部署必须从干净、隔离、可复现的staging目录上传，不得从包含个人工作区、私有原件、备份、数据库文件或凭据目录的工作树直接部署。
2. 扩展`.vercelignore`或建立等价上传前白名单，至少排除：
   - `.secrets/**`、真实`.env*`（仅允许`.env.example`）；
   - `work/**`、private-originals、pg-isolated、scratch、数据库数据页；
   - `tasks/results/**/backups/**`、`verification/**`；
   - `supabase/.temp/**`、`data/raw/**`、`data/staging/**`、`data/exports/**`；
   - 工具缓存、IDE文件、临时日志、测试账户和本地凭据。
3. 生产部署前生成source manifest，逐项核对路径、文件类型、来源commit和允许用途；denylist命中即停止上传。
4. 部署后获取完整文件树并回读核验，不能仅依赖Vercel返回的前500项；对未返回目录必须另行取得完整清单。
5. 对已经进入Vercel源包的Secret文件，由对应凭据Owner确认其中哪些仍有效；任何仍有效的凭据必须在下一次生产部署前完成轮换并记录回执。此要求不等于本次已证明公开泄露。
6. 对private-originals、本地数据库数据页和备份目录，必须从部署源包中彻底移除；备份继续保存在独立备份介质，不得通过部署包充当备份。
7. 在清洁源包通过后，再用不返回敏感内容的安全方式验证公开路径拒绝访问；不得用GET读取真实Secret或原件。

### 6.3 ADD

- ADD部署源包预检与部署后回读门禁：完整Manifest、允许路径白名单、敏感目录denylist、文件数量/哈希清单、source commit一致性、环境变量Secret值不入包。
- ADD部署制品与Vercel源包的双重检查：source package与Serverless Function bundle分别核验，不将两者混为一谈。
- ADDSecret轮换登记：只记录Secret标识、所属系统、使用范围、轮换日期和回执，不记录Secret值。
- 不新增能力ID、Mapping、平行部署平台或第二套部署规范。

### 6.4 不准入

- 不准入将本地工作目录直接作为生产CLI上传根目录。
- 不准入以GitHub commit tree干净推断CLI上传包干净。
- 不准入以.gitignore存在推断Vercel CLI已经排除所有忽略文件。
- 不准入将真实.env、.secrets、private-originals、pg-isolated、scratch、数据库数据页、backups或测试凭据纳入部署源包。
- 不准入将Vercel source package inclusion写成已证明公网可读取；也不准入在没有完整文件树/安全HTTP证据时宣布不存在公开风险。
- 不准入读取、打印或复制部署包中的Secret、原件、数据库页或备份内容。
- 不准入本阶段修改部署、环境变量、Secret、Alias或生产数据。

## 7. 责任与验收标准

### 7.1 专业责任

- STC-06 / Deployment & Release：CLI上传根目录、.vercelignore、staging目录、source manifest、部署后完整文件树。
- Security/Secrets Owner：Secret文件识别、有效性判断、权限审查、必要轮换和回执。
- Data/Storage Owner：private-originals、本地数据库数据、备份目录从部署源包移除并确认独立保留。
- MAB本包：源包证据、设计差异、整改准入和验收条件；不执行清理、轮换或部署。

### 7.2 可验证验收标准

1. 从干净、隔离的staging目录执行生产CLI部署；记录唯一source commit和完整源包Manifest。
2. 部署前检查`.secrets`、真实.env、work、private-originals、pg-isolated、scratch、backups、verification、supabase/.temp、data/raw/staging/exports等目录均为0。
3. 生产源包仅包含经批准的应用源代码、必要Function tracing文件和必要构建产物；不包含个人工作区或本地运行数据。
4. 部署后取得完整6515类文件树的全量替代清单（不得只返回500项）；source package与GitHub commit/clean staging manifest逐项一致。
5. Serverless Function bundle单独核验，确认只包含明确的运行依赖，不含Secret、原件、数据库页和备份。
6. 对本次源包曾包含的52个.secrets可见文件、321个.secrets/tmp未返回文件及.env中的活动凭据完成识别；有效Secret全部轮换并记录，不将轮换值写入GitHub或报告。
7. 对private-originals 81项、backups 74项、pg-isolated/scratch数据页等目录确认已从部署源包排除；原件和备份仍由独立Owner/Storage策略保存。
8. 生产公开域名对敏感文件路径返回拒绝/不存在；测试不得读取响应内容，不得使用真实Secret路径GET。
9. Vercel Production/Preview环境变量visibility、target和部署快照分别核验；readable-secret标记有逐项结论。
10. 任一敏感文件再次进入源包即阻止生产部署；不得以事后删除静态文件替代源包清理。

## 8. 独立反向复核

- 没有把Vercel源包文件清单等同于公开静态资源清单。
- 没有把源包存在敏感文件写成公网已泄露。
- 没有把GitHub commit tree无敏感文件写成Vercel CLI上传包无敏感文件。
- 没有把.gitignore排除规则当成CLI上传过滤证明。
- 没有把500项返回清单当成6515项完整清单。
- 没有把321个未返回tmp文件推断为不存在或安全。
- 没有读取Secret、真实.env、私有原件、数据库页、备份或临时文件内容。
- 没有解密Vercel环境变量，没有公开任何Secret值。
- 没有通过GET测试敏感路径，没有触发部署、Alias、环境变量或Secret修改。
- 没有将Function tracing includes与完整源包混为一谈。
- 没有因Production alias公开就推断所有源包文件公开可读。

**最终状态：READY_WITH_LIMITATIONS。** WP-G7-06的MAB源包审查、设计补充和整改准入依据已完成；当前生产源包存在敏感文件/本地数据污染，部署安全子状态保持HOLD，必须在STC工程阶段完成清理、有效凭据轮换、完整源包回读及安全验收后才能重新认定部署安全。当前没有必须转交Owner的产品决策。
