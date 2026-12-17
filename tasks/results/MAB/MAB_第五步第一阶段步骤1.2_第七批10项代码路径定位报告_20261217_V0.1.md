# MAB第五步第一阶段步骤1.2｜第七批10项代码路径定位报告

- 日期：2026-12-17（UTC+8）
- 版本：V0.1
- 状态：BATCH_7_10_OF_121_PATHS_LOCATED_WITH_REMAINING_GAPS
- 唯一施工计划：PLAN V3.60 §4.2第一阶段步骤1.2
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 本批起始HEAD：`152c0a8d2a2de2756f6d6ef7481edf31ed04bca6`
- 策略总表写入前Blob SHA：`bfd2b7bbd0f1ccaf8d2db3bece0e89be48a55daf`

## 1. 本批范围

按策略总表待定位记录原行序完成第七批10项：STD-008、STD-C02、STD-C14、STD-R05、STD-B04、STD-B05、STD-B06、STD-R07、STD-R08、STD-R09。累计70/121，剩余51项。

## 2. 逐项直接路径证据

| 能力ID | 能力 | FE直接路径 | BE直接路径 | DATA/边界路径 |
|---|---|---|---|---|
| STD-008 | 项目暂停/继续/停止 | `StudioWorkbench.tsx#L774-L790`仅HOLD续跑 | resume route；`studio-research.ts#L122-L230,L583-L668` | 当前状态路径使用hold/running/done；未定位独立paused/stopped状态机 |
| STD-C02 | 导演方案比较 | `StudioWorkbench.tsx#L2101-L2159`A/B同字段并列/预览/采纳/取消/改选 | `studio-creation.ts#L157-L184`；`studio-director.ts#L138-L168` | `director_plans.plan_a/plan_b/selected`；无独立比较快照/意见历史 |
| STD-C14 | 作品与研究资产分离 | `StudioWorkbench.tsx#L2667-L2676`明确13类资产抽屉尚未接入只读投影 | `api/studio/assets#L48-L80`；`studio-asset-repository.mjs#L98-L112,L268-L333` | `studio.asset_heads/asset_revisions`独立于作品修订与G0-G5资格 |
| STD-R05 | 内外Agent协作 | `ResearchPlan.tsx#L6-L53`展示委托节点/状态/撤销 | `studio-plans.ts#L17-L50`；`provider-dispatcher.ts#L198-L230` | 当前计划外发DENIED、预算0、仅prepare_candidate；治理记录不证明真实多Agent产出 |
| STD-B04 | 成本与范围约束 | `StudioWorkbench.tsx#L1576-L1635`多项约束明确未记录 | research task route#L47-L51传入undefined预算；`tool-ledger.ts#L44-L53`默认16 credits | project.research_scope/brief/checkpoint有部分字段；无完整Owner确认约束快照 |
| STD-B05 | 委托保存与修订 | 委托回执无编辑/修订操作；ResearchPlan为独立计划登记 | `api/studio/assets#L66-L80`；`studio-asset-repository.mjs#L268-L333`支持CAS修订；`studio-research.ts#L178-L191`固定首修订 | asset_heads/asset_revisions修订链存在；委托修订业务流程未接 |
| STD-B06 | 委托确认与启动 | `StudioWorkbench.tsx#L1524-L1534,L680-L694`第一句委托即U0确认并POST | `research-tasks/route.ts#L18-L51`；`studio-research.ts#L178-L221`保存brief后启动 | checkpoint与research_events记录task_created/brief_asset_saved/research_started；确认与启动未分成独立服务端Gate |
| STD-R07 | 来源资料登记 | `StudioWorkbench.tsx#L477-L530,L548-L566`选择/获取/回读/BOUND状态 | source-selection/acquisition routes；Commons/SHL acquisition；registration repository | private_originals→source/source_version/raw_item及private_source_registration绑定；仅已接入来源适配器 |
| STD-R08 | 原件与读取定位 | `StudioWorkbench.tsx#L1935-L1954`选择已绑定原件并输入真实页码 | private-text-reading repo#L31-L63；private-scanned-page repo#L21-L52；studio-research-read#L132-L205 | C01 UTF-8 byte range与quote校验；C02 scanned_page/page_number；无bbox/OCR版面坐标链 |
| STD-R09 | 证据追溯 | `StudioWorkbench.tsx#L2006-L2028`显示主张/材料/范围/反证，未见完整点击回源交互 | `evidence-bridge-repository.mjs#L12-L40`；`lineage-read-repository.mjs#L13-L57` | read_unit_evidence_links/claim_evidence_links按修订绑定；M2 bridge迁移candidate-only |

## 3. 本批源码Blob核验

- `apps/web/app/studio/StudioWorkbench.tsx` — `68369dce2026a6d193e994c1450b97eb5f8b9007`
- `apps/web/app/studio/desk/ResearchPlan.tsx` — `594cb10fb2f63aeeee2206f3592090ec29091aaf`
- `apps/web/lib/studio-creation.ts` — `56e4c25b823d3b06aee24523db0831c1a4360091`
- `apps/web/lib/studio-director.ts` — `9255fb5db8b26596b04df3bdd04be5a323684db3`
- `apps/web/lib/studio-plans.ts` — `bb6e1d9b0c26c6f4dc872c512f4f37459892232f`
- `apps/web/lib/studio/provider-dispatcher.ts` — `55246b5a56ffc2b748ec2c2099d92cf2a4044365`
- `apps/web/lib/studio/tool-ledger.ts` — `78ad4ea758ef6690de5afe0ae7dce04cb2ab3e05`
- `apps/web/app/api/studio/research-tasks/route.ts` — `3f525a7497bc1ac3ff3adea8deac8a291ae24311`
- `apps/web/lib/studio-research.ts` — `f0cdf9f3537be2b035af1b469ffbae58a1333a29`
- `apps/web/app/api/studio/assets/route.ts` — `3e2720d3648262b4fb322f1cfd5ffd7c409220b8`
- `packages/data-access/src/studio-asset-repository.mjs` — `ba22cff59f0da30ebebe5cf904586230bcbdc65b`
- `supabase/migrations/20261102105810_mab_studio_assets.sql` — `09dff5192c36fee5648c5006c923f428f3e0fac3`
- `apps/web/app/api/studio/research-tasks/[id]/source-acquisition/route.ts` — `90e94d2fd76f710405320df3777cde20e2d91e6c`
- `apps/web/app/api/studio/research-tasks/[id]/source-selection/route.ts` — `5492cf19038b3b5a618d5d7365c1377749fa3685`
- `apps/web/lib/studio-commons-acquisition.ts` — `755b7a2df885d80b387729ebef80d25ed15d1105`
- `apps/web/lib/studio-shl-acquisition.ts` — `732acbc38599a82a6f5c72973cf1888d55d15863`
- `packages/data-access/src/private-source-registration-repository.mjs` — `537a42a356d3756d5842aa0bd067f8ddf1b12a9e`
- `apps/web/app/api/studio/attachments/route.ts` — `680119afd3a369469b7d616acf14548b5e78b953`
- `supabase/migrations/20261110140000_mab_d00_y02_registration_locator.sql` — `a99d323eef7545e1f65fd0ea6f3e0fadf2270c0c`
- `packages/data-access/src/private-text-reading-repository.mjs` — `8ff1140b6e5b8bf5089727d2946ab965a57005ba`
- `packages/data-access/src/private-scanned-page-reading-repository.mjs` — `1ffd57d5472e2f5d79ca2bbdb049fad9b8ffb7af`
- `apps/web/lib/studio-research-read.ts` — `e1fa8bdf23076e275fff129212e2561fb200581c`
- `supabase/migrations/20261103143451_mab_m2_private_text_reading.sql` — `afd99b946a4961966fbc4ddc77616486fd42e0f9`
- `supabase/migrations/20261107120000_mab_m2_private_scanned_page.sql` — `6e5c4b6b25d1ec4c0efe6d50a55b0a265138e8ee`
- `packages/data-access/src/evidence-bridge-repository.mjs` — `fe5de842b9c0fb24dcb10b2ff237e89e633494dd`
- `packages/data-access/src/lineage-read-repository.mjs` — `48a29a8e45e06256e470d350d447e54e1acc77e4`
- `supabase/migrations/20261102145410_mab_m2_evidence_bridge.sql` — `2026eee38c139d2befc22904e12b7d1726b1a65f`

## 4. 定位结论与保留缺口

1. **10/10项均已定位直接仓库路径。** 策略总表对应10行更新为`REPO_PATH_LOCATED`，FE/BE/DATA证据字段及来源谱系增加本报告指针。
2. STD-008：研究任务有HOLD后续跑与阶段resume授权，但未定位Owner可独立执行的暂停/停止命令及对应状态/事件闭环。
3. STD-C02：A/B两套方案可同字段并列，用户可预览和采纳；未见独立比较评分、约束一致性/风险维度差异解释或比较意见修订历史。
4. STD-C14：研究资产/作品修订/知识资格在Schema和API域分离，但Studio资产抽屉明确尚未接入只读投影；数据分离不等于产品端可见。
5. STD-R05：研究计划节点、delegation、execution receipt、provider-dispatcher与成本控制路径存在；当前计划创建固定external_processing=DENIED、budget=0、仅prepare_candidate。隔离测试的no-provider-called不能证明真实多Agent协作。
6. STD-B04：研究范围与预算有部分底层字段，但UI将时间/空间/比较/受众/验收/预算限制显示为未记录，创建研究任务时budgetCeiling传undefined，内部默认16 credits，不等于用户指定预算。
7. STD-B05：通用知识资产修订机制支持CAS与不可变修订；当前研究委托创建research_brief固定expectedRevisionId=null，未见原委托的编辑、比较、恢复历史修订工作流。
8. STD-B06：第一句委托确实创建任务、保存brief并启动研究；U0确认与启动合并在一个请求，没有独立确认版本Gate。
9. STD-R07：Commons/上海图书馆来源获取可登记原件并回读来源绑定，但依赖来源适配器、上传开关、权利核验和精确候选；普通附件上传不等于正式来源登记。
10. STD-R08：可证实C01文本UTF-8字节定位和C02扫描页号定位；不等于OCR、版面文字框、图像区域或时空位置的细粒度定位。
11. STD-R09：私有原件→read_unit→evidence→claim_revision的字节核验关联路径存在；lineage-read从G5 PASS指针起读，M2 bridge迁移标注candidate-only；Studio UI尚无贯穿结论到原件位置的完整回溯视图。
12. 本批所有资格、外发、预算、生产迁移和Gate状态保持原状；路径定位不构成业务能力PASS。

## 5. 执行边界

- 仅读取当前main相关Studio组件、API、Repository、模型、迁移与证据链代码。
- 未修改应用代码、API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。
- 未执行功能测试、生产验证、外部模型调用、来源下载或原件写入。
- 下一批继续按策略总表待定位记录原行序，每批最多10项。
