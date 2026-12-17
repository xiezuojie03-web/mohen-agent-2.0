# MAB第五步第一阶段步骤1.2｜第六批10项代码路径定位报告

- 日期：2026-12-17（UTC+8）
- 版本：V0.1
- 状态：BATCH_6_10_OF_121_PATHS_LOCATED_WITH_REMAINING_GAPS
- 唯一施工计划：PLAN V3.60 §4.2第一阶段步骤1.2
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 本批起始HEAD：`b287b80b7e0857e7990e4269b30bd5f83c69545d`
- 策略总表写入前Blob SHA：`337273a2f40a7e1e19ea16a9f55c6841b60849a7`

## 1. 本批范围

按策略总表待定位记录原行序完成第六批10项：PER-016、PER-002、PER-003、PER-017、PER-021、PER-024、PER-008、PER-010、PER-011、PER-018。累计60/121，剩余61项。

## 2. 逐项直接路径证据

| 能力ID | 能力 | FE直接路径 | BE直接路径 | DATA/边界路径 |
|---|---|---|---|---|
| PER-016 | 旅程归档 | `LiveRegionPanels.tsx#L147-L172`（Live HOLD）；`JourneyPanel.tsx#L45-L82`（Demo归档） | `demo-personal-repository.ts#L1-L23,L59-L67`仅sessionStorage | 未定位生产Journey archived字段/事件 |
| PER-002 | 个人空间访问门 | `personal/page.tsx#L7-L12`；`MyAccessPanel.tsx#L51-L120,L131-L190` | principal#L9-L53；access#L44-L75；grants#L73-L147 | Principal/Membership/Grant/AccessRequest有独立路径；无完整等级/注册关联 |
| PER-003 | 个人概览 | `PersonalSpaceWorkbench.tsx#L74-L84,L123-L130,L380-L575` | 六个读取API由Workbench逐项调用；personal-space.ts#L70-L87标记兴趣/Resume/旅程未接 | 已接入六类真实数据；兴趣/候选/Resume/旅程Checkpoint未接 |
| PER-017 | 个人札记列表 | `PersonalSpaceWorkbench.tsx#L502-L523`（最近5条） | `action-notes/route.ts#L14-L22`Owner GET完整列表 | personal_action_notes字段见personal_03迁移#L172-L191 |
| PER-021 | 个人资料与控制 | `PersonalSpaceWorkbench.tsx#L620-L702`；`MyAccessPanel.tsx#L51-L120` | principal/grants GET/POST/revoke；approve API#L8-L30固定503 HOLD；未定位profile/preferences API | Principal与Grant/GrantEvent存在；未见profile/preferences对象 |
| PER-024 | 个人隐私边界 | `PersonalSpaceWorkbench.tsx#L639-L681`；`MyAccessPanel.tsx#L131-L140` | grants GET/POST、revoke；approve保持HOLD | personal_03迁移#L322-L363 RLS/自有Principal策略；personal_02迁移#L81-L166 Grant范围/期限/追加事件 |
| PER-008 | 继续体验总览 | `LiveRegionPanels.tsx#L108-L145`；`PersonalSpaceWorkbench.tsx#L429-L445` | watch sessions#L12-L59；personal saves#L14-L48；无跨工作面Resume聚合API | watch_sessions与PersonalSave分开存在，无统一ResumeCheckpoint |
| PER-010 | 恢复WATCH体验 | `LiveResumePanel#L108-L145`；`WatchGallery.tsx#L156-L184`（Watch内进度回读） | `api/watch/sessions/route.ts#L12-L59`；`api/personal/saves/route.ts#L14-L48` | 保存playhead/READ_LATER，但无Personal端资格复核+精确章节恢复对象 |
| PER-011 | 恢复Studio相关体验 | `PersonalSpaceWorkbench.tsx#L429-L445,L620-L702`；LiveResumePanel HOLD | studio projects#L10-L38；research task status#L10-L27；director plan#L8-L18；无Personal编排 | Studio项目/任务/方案与Personal Principal/Grant分离，无统一Resume关联 |
| PER-018 | 新建与编辑札记 | `PersonalSpaceWorkbench.tsx#L502-L523`只读；`WatchGallery.tsx#L489-L497`札记入口disabled | `action-notes/route.ts#L14-L53` GET/POST；`action-notes/[noteId]/route.ts#L13-L60` PATCH/DELETE | personal_action_notes#L172-L191含target ref/body/status/visibility/version，默认私有 |

## 3. 本批源码Blob核验

- `apps/web/app/personal/PersonalSpaceWorkbench.tsx` — `c9028c9c460d20bc3581cd1ec7f433fffce2feff`
- `apps/web/app/personal/components/LiveRegionPanels.tsx` — `7fea4790cae1d43b03c117cc7186879fe2fe7328`
- `apps/web/app/personal/components/JourneyPanel.tsx` — `e2645d9b679f26a637e4e07167140aa11c19afe3`
- `apps/web/app/lib/personal/demo-personal-repository.ts` — `5595e370285b3f174dc669b400e2519b99f396ec`
- `apps/web/app/personal/page.tsx` — `24782d41d65d1335d31820953c793738731a348e`
- `apps/web/app/personal/MyAccessPanel.tsx` — `e14e15facc32a9fd159fbbc0444045756cb52a1a`
- `apps/web/app/api/personal/principal/route.ts` — `317166220e8a17d2881d8101b204cdb3421602d8`
- `apps/web/app/api/personal/access/route.ts` — `8d9cdb301acbf2343f70362d1d8c293fd3dcf0c1`
- `apps/web/app/api/personal/grants/route.ts` — `2d57976e3929be70a4979ea8d2e89e18166f2fed`
- `apps/web/app/api/personal/grants/[grantId]/revoke/route.ts` — `ce5149039899094bb961359a3dad87837288cfbc`
- `apps/web/app/api/personal/grants/[grantId]/approve/route.ts` — `e3fbfec4a90be319dc744ce317c8c6b4bdc903ab`
- `apps/web/app/api/personal/action-notes/route.ts` — `1bf1edbda422e071bbbcda9b95e45d9e236e9d91`
- `apps/web/app/api/personal/action-notes/[noteId]/route.ts` — `e327a92b660341112a4f36d0ddfb3468b73f1c5c`
- `apps/web/app/api/personal/saves/route.ts` — `4ef4208d9227bad5106061dbf11199247a14a8c0`
- `apps/web/app/api/watch/sessions/route.ts` — `bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7`
- `apps/web/app/api/studio/projects/route.ts` — `fce4a26173e52de66e541057a7b6666435311e27`
- `apps/web/app/api/studio/research-tasks/[id]/status/route.ts` — `1f46a2efbd5b45e49bdc5ab61ef4ff535824a545`
- `apps/web/app/api/studio/director-plans/[id]/route.ts` — `81023702a9268c40e3f0a9210a2a978aad189403`
- `apps/web/lib/personal-space.ts` — `644e69a3ec579e47c6456db2db24d00a51e37561`
- `supabase/migrations/20261208121000_personal_02_grant_and_audit.sql` — `9bdbe3e1852a30eae9b52eb571f066d5355a8eba`
- `supabase/migrations/20261208122000_personal_03_personal_objects.sql` — `726f47421163edf363959e5bc9df0ef78dc84fbc`
- `apps/web/app/watch/WatchGallery.tsx` — `51ba93eb8ba40059a040885e0b1949223c2c60a9`

## 4. 定位结论与保留缺口

1. **10/10项均已定位直接代码路径。** 策略总表对应10行更新为`REPO_PATH_LOCATED`，FE/BE/DATA证据字段及来源谱系增加本报告指针。
2. PER-016：旅程归档按钮只存在于Demo JourneyPanel，调用sessionStorage repository；Live JourneyPanel仍HOLD，没有生产归档服务。
3. PER-002：个人空间有服务端登录门、Principal映射、项目权限申请/邀请接受和Grant读取；但个人空间等级/注册与分级内容访问关系未证实完整。
4. PER-003：Live概览读取Principal/Save/Collection/ActionNote/Tag/Grant六类真实服务；兴趣、候选、Resume、旅程仍明确HOLD，不是全量个人状态概览。
5. PER-017/018：札记GET/POST/PATCH/DELETE API存在，但LiveOverview只显示最近5条且没有新建/编辑表单；Watch札记入口disabled。底层API存在不等于产品工作面接线。
6. PER-021/024：账户身份、Principal、Grant与撤回路径存在；Grant默认DENY，批准端点固定503 HOLD，隐私边界有RLS/最小权限；未定位个人资料/偏好编辑对象与完整隐私可视化。
7. PER-008/010：Watch精确作品修订playhead读写和READ_LATER关系存在；Personal Resume聚合服务/Checkpoint/返回锚点/撤权重验流程未形成。
8. PER-011：Studio项目、研究任务状态、DirectorPlan读取API存在，但Personal没有按Principal/Grant聚合可恢复Studio工作并在进入前重新校验权限的服务。
9. 以上HOLD与生产迁移状态不变；本批不因API存在而判定UI闭环或生产验收PASS。

## 5. 执行边界

- 仅读取当前main相关Personal/Studio组件、API、Repository及迁移片段。
- 未修改应用代码、API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。
- 未执行功能测试、生产验证或资格签发。
- 下一批继续按策略总表待定位记录原行序，每批最多10项。
