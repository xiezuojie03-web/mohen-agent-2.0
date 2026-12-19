# MAB第五步第一阶段｜Studio私有持久化函数ACL与Migration设计差异追加报告

日期：2026-12-19（UTC+8）
依据：`MAB_第五步第一阶段Studio私有持久化函数权限与Gate资格阻断增量复核报告_20261219_V0.1.md`
范围：进一步对照两个生产SECURITY DEFINER函数与其main Migration中的REVOKE/GRANT声明；只读，不执行生产写入或权限修改。

## 1. 新增核验事实

两个函数均有明确的main Migration最小执行权限声明：

| 函数 | Migration | main Migration权限设计 | 生产实际ACL |
|---|---|---|---|
| `studio.persist_private_director_plan` | `20261114120000_mab_m5_director_plan.sql` | REVOKE PUBLIC、anon、authenticated、service_role、mohen_producer、mohen_gate_signer；只GRANT mohen_app_runtime | `proacl=NULL` |
| `studio.persist_private_work_revision` | `20261114150000_mab_m5_st07_work_revision.sql` | REVOKE PUBLIC、anon、authenticated、service_role、mohen_producer、mohen_gate_signer；只GRANT mohen_app_runtime | `proacl=NULL` |

两个Migration均未在生产`supabase_migrations.schema_migrations`登记。生产函数却存在，且其ACL仍为NULL。PostgreSQL函数ACL为NULL时采用默认EXECUTE PUBLIC，因此生产实际权限与Migration明示的最小授权范围不一致。

## 2. 机器登录角色实际执行权限

只读权限探针确认：
- `mohen_gate_signer_m5_machine`、`mohen_d01_attestor_login`均为LOGIN角色，属于`mohen_gate_signer`成员；
- 两者均有`studio` Schema USAGE；
- 两者对上述两个函数均有EXECUTE有效权限；
- 因此Migration中明确撤销`mohen_gate_signer`的预期在生产没有生效。
- anon/authenticated/service_role虽函数层权限判断为true，但无`studio` Schema USAGE，不能据此认定它们可直接调用。

这不是“函数ACL NULL就代表没人能用”；实际Gate Signer/Attestor机器登录身份具备调用条件。函数为postgres Owner的SECURITY DEFINER，函数内部又没有调用者Actor/Project Owner绑定，因此必须作为数据库安全HOLD处理。

## 3. 对照函数与设计边界

`control.artifact_revision_for(text,uuid)`生产ACL不是NULL，而是显式角色ACL；它的director_plan映射public符合后续Migration `20261123130000_mab_m5_director_plan_formal_body_authority.sql`。因此本次问题不是“生产所有函数都没有ACL”，而是两个私有持久化写函数的REVOKE/GRANT未反映到生产ACL。

当前应用未调用这两个私有持久化函数。不要为解决权限差异而将它们接入Studio；必须先完成函数是否保留、最小执行角色、数据库内Actor/Owner/Project Scope、上游引用归属和隔离验证设计。

## 4. 阶段影响

- 两个函数的生产ACL与main Migration设计不一致；
- 相关Migration未登记；
- Gate Signer/Attestor机器身份可执行两个高权限写函数；
- 函数内部缺少调用者Actor/Owner边界；
- 当前应用无调用点，未证明存在当前Studio UI利用路径，但不能排除其他受信任机器入口误用。

**结论：** 这是已证实的生产权限范围漂移与数据库内身份边界缺口。由DB/Security Owner在隔离环境形成最小权限修复方案；未获授权前不得执行REVOKE/GRANT、函数替换、Migration、生产写入或部署。
