# MAB施工计划清理前归档｜PLAN V3.50

> 归档性质：2026-12-16清理前完整快照。仅供历史追溯，不再作为当前施工入口或执行依据。当前有效施工安排以 `tasks/implementation/MAB/PLAN.md` 为准。

本版更新（V3.49 / 2026-12-16，第四步Owner正式验收及第五步条件性启动授权）：新增§18.10.59；记录Owner正式接受第四步五项成果及全部披露限制，第四步验收完成；确认第五步条件性启动授权生效，但17项B3来源核查、121项代码路径定位、策略总表准入复核及其他强制前置条件仍须完成，不豁免专业Gate和生产权限。承接V3.48 §18.10.58前四步成果继承规则。
本版更新（V3.47 / 2026-12-16，第五步以308项全平台能力实际建成为最终交付目标）：新增§18.10.57；重构第五步最终交付定义、七类完整施工路径、三条主线衔接、实际工程施工/跨能力集成/真实业务验收、308项逐项终态登记及整体准出；保留V3.46分类36/3/0/45/170/14/40、三条主线和既有策略总表，不重新审查308项原始分类；正式施工仍须完成既有准入条件并由Owner另行书面授权。
本版更新（V3.46 / 2026-12-16，第五步启动准备：308项分类处理原则、执行标准与策略总表）：新增§18.10.56；明确七类分类处理规则和A设计依据补充/B工程整改要求/C证据受限解决三条主线；形成308项策略总表V0.2（308行/32列），继承原始分类与来源。核定原20项KNO仅16项设计完整、3项设计缺项、1项部分覆盖；KNO-020为第5类工程缺陷。识别第4类17项需定点B3来源核查（10项缺具体缺项边界、7项需DLG阶段拆分），第5类170项中49项已有路径级定位、81项模块级定位、40项缺直接代码路径。第五步正式施工仍暂停，当前NOT_READY_FOR_FORMAL_STEP5_AUTHORIZATION，Owner须另行审阅并授权。
本版更新（V3.50 / 2026-12-16，MAB第五步第一阶段第一批6项B3来源核查与准入核验）：新增§18.10.60；完成DLG-001/002/003/007/004/005六项来源核查，六项均保持第4类设计依据部分覆盖，不改变前序分类和第三步状态；确认对应B3专业阶段设计已有基础，但缺少独立DLG能力级字段/事件/Receipt/责任/恢复/终态映射；完成A/B/C准入核验，本批A线来源核查环节完成、设计补充施工仍待17项整体核查，B线121项代码路径定位和策略总表交叉复核仍为全局阻断，C线HOLD/NOT_VERIFIED保持；更新唯一策略总表V0.2六行并形成批次报告。未修改B3正文、工程或生产系统。
# 墨痕 MoHen｜MAB工程施工方案与计划

版本：V3.50
本版更新（V3.45 / 2026-12-16，第四步最终技术自检与Owner正式验收准备收口）：新增§18.10.55；对V0.3统一矩阵执行机器复算，确认308/308唯一ID、66列、七类36/3/0/45/170/14/40、分类依据和来源定位完整，I/II路径137/171；重点复核B3 §11.2—§11.9、§13与G0—G5合同；纠正Owner验收报告与第三步影响报告中未同步Owner后续裁决的旧文字。技术自检结论READY_WITH_OWNER_DECISIONS；Owner直接验收，项目级外部Reviewer不适用；第三步HOLD不变、第五步继续暂停。
本版更新（V3.44 / 2026-12-16，Owner裁决取消MAB第四步项目级外部Reviewer签署门槛）：新增§18.10.54；第四步技术自检、交叉复核与限制披露由ChatGPT执行，Owner直接进行第四步正式验收；不设置临时外部Reviewer、账户、权限或签署流程。G0—G5专业Gate Reviewer独立职责与原架构完全不变。
本版更新（V3.42 / 2026-12-16，第四步308项整体正式收口与Owner验收准备）：新增§18.10.52；统一矩阵V0.3补齐308项最终七类分类及逐项来源定位，最终统计36/3/0/45/170/14/40；继承107项、6项交叉复核、五批195项完整归并；定点纠正KNO-008过时分类（第2类→第5类）；形成整体基线、独立复核、第三步影响、Owner验收、差异纠正及Reviewer/Owner待办六份正式成果。数据一致性复核PASS_WITH_LIMITATIONS；正式独立Reviewer签署PENDING，Owner验收PENDING；第三步NOT_READY，第五步继续暂停。
本版更新（V3.41 / 2026-12-16，II-2批次63项能力级B3反向审查收口）：新增§18.10.51；63项完成逐项设计依据审查、执行方内部二次复核和统一矩阵回写，七类统计为5/0/0/7/51/0/0；85触发63项NOT_VERIFIED、60项G229及3项B类关系HOLD全部原样保留；第四步308项未分类0项；第五步继续暂停。
本版更新（V3.39 / 2026-12-16，I-3批次16项能力级B3反向审查收口）：新增§18.10.49；I-3 16项完成逐项设计依据审查、执行方内部二次复核和308项统一矩阵回写，七类统计为3/0/0/4/9/0/0；16项G229限制全部保留，正式独立Reviewer签署仍PENDING；下一批II-1按既有授权继续。
本版更新（V3.38 / 2026-12-16，I-2批次39项能力级B3反向审查收口）：新增§18.10.48；I-2 39项完成逐项设计依据审查、执行方内部二次复核和308项统一矩阵回写，七类统计为2/0/0/2/35/0/0；39项G229限制全部保留，正式独立Reviewer签署仍PENDING；下一批I-3按既有授权继续。
本版更新（V3.37 / 2026-12-16，I-1批次42项能力级B3反向审查收口）：新增§18.10.47；I-1 42项完成逐项设计依据审查、执行方内部二次复核和308项统一矩阵回写，七类统计为5/0/0/8/29/0/0；正式独立Reviewer签署仍PENDING，第三步37项G229及5项B9限制不变；下一批I-2按既有授权继续。
本版更新（V3.36 / 2026-12-16，第三步停止施工与第四步完整承接）：新增§18.10.46；第三步正式状态保持NOT_READY，管理状态裁定为STOPPED_NOT_READY_CURRENT_SOURCE_SET_EXHAUSTED，不再重复同源搜索/补证；第四步按Owner新授权进入活动施工阶段。形成308项第二—第三—第四步统一承接矩阵（63列）、第三步最终裁决报告及第四步承接施工范围/执行顺序。保留40 PASS、41 NOT_VERIFIED、5 HOLD、85触发未判定、79项B9/C10/D13/E47、229项G-HOLD；第四步195项未分类拆分97项I类、98项II类，107项既有继承、6项Reviewer签署待办。第五步继续暂停。
本版更新（V3.34 / 2026-12-15，第三步剩余证据云端最终收口与准出预审）：新增§18.10.44，复核GitHub main、Vercel Production部署/构建/Runtime日志、Supabase候选项目结构/迁移/历史对象与日志；确认Production部署与Git提交对应，但数据库身份映射未闭合；候选项目历史记录不能关联85项能力级触发条件。86项仍40 PASS/41 NOT_VERIFIED/5 HOLD，85项0触发/0未触发/85无法判定，79项B9/C10/D13/E47不变（D13不重复审查），229项G-HOLD解除0项；本轮新增合格Production证据0项，第三步NOT_READY。新增V0.5 308项台账、79/86/85/229逐项矩阵及最终预审报告；第四步未启动，第五步继续暂停。
本版更新（V3.32 / 2026-12-15，第三步云端补充审查与关系逐项收口）：新增§18.10.42，形成V0.4逐项执行台账、云端补充审查报告及13项本地定点只读补证包；85项触发状态0已确认触发/0已确认未触发/85无法确定，86项剩余46项保持41 NOT_VERIFIED/5 HOLD，79项按B9/C10/D13/E47逐项分类，229项G-HOLD一致性复核无解除。第三步仍未准出，第四步/第五步不启动。
本版更新（V3.31 / 2026-12-15，第三步本地一次性交接成果独立复核）：本地执行方已完成171项逐项检查并提交脱敏证据；独立复核将3项证据不足的本地PASS降级，当前86项为40 PASS/41 NOT_VERIFIED/5 HOLD，85项全部NOT_VERIFIED；新执行台账V0.3区分本地原始结果与独立复核状态。另登记GET懒创建Principal的生产写入副作用及登录会话边界偏差。第三步未准出，第四步/第五步不启动。详见§18.10.41。
本版更新（V3.29 / 2026-12-15，第二至第四步继承关系统一核定与第五步暂停）：依据Owner最新指令，MAB第五步正式暂停，停止KNO-007/KNO-021及后续设计补充、独立复核和准入清单施工；已写入B3 V1.39的成果保留、不回滚，但暂不作为继续施工授权。现有第二步—第三步专项审计及第四步影响评估成果已完成部分继承关系核查，但仍有A-G中G=229、308×11矩阵3216格待核实、第四步308能力级B3分类及40项Mapping双向关系未全量收口等问题。当前任务改为先统一核定第二、第三、第四步308项能力继承关系，形成唯一跨阶段关系总矩阵；再据此形成第三步必要补充和第四步必要补充清单，按序执行。I类137项直接进入第四步，II类171项先进入第三步再进入第四步；98项A/B/C、A-G、第二步Ⅰ/Ⅱ/Ⅲ/Ⅳ、B3七类及40项Mapping保持不同统计维度。详见§18.10.37及正式报告。第五步恢复须待第二至第四步关系核定、第三/第四步必要补充收口并经Owner重新授权。
本版更新（V3.28 / 2026-12-14，第五步生产证据数量复核闭环）：统一修正§18.10.32—§18.10.35与B3 V1.39的当前有效生产数量；world.claim_revisions 97条（均缺epistemic_status，8条asserted_time_json非空），world.relation_claims 89条（time_scope/space_scope为空对象），world.events 0条、world.changes 55条、world.visual_objects 14条且均today_photo、world.historical_space_claims 0条。B3 V1.39最终Blob SHA 9765a49514d01fb382b7129dd12a47f2a2044e4b。前述只校正审查数据，不改变设计结论或解除HOLD。第六批KNO-004/005设计不变；正式独立Reviewer签署仍PENDING。下一批按既定顺序KNO-007、KNO-021。
本版更新（V3.20 / 2026-12-14，第五步启动前完整准备审查）：新增正式准备审查报告V1.0；按Owner本次明确的KNO-008/009产品输入收口参与/贡献语义，不再将其列为待裁决；20项设计缺项逐项建立施工输入映射，第三步11项HOLD分类为A0/B9/C2并保留原HOLD；明确第五步任务依赖、唯一B3回写位置、独立复核与工程/真实运行验收标准。最终判定READY，仅表示第五步具备启动条件；第五步正式设计施工仍须Owner另行授权，不修改B3正文、不执行工程整改或生产变更。
本版更新（V3.19 / 2026-12-14，第二至第四步交叉核对及第五步启动条件判定）：新增正式交叉核对报告V1.0。第二、第三、第四步的原始审计结论均保留；KNO-001—026复核后，KNO-025原“依据冲突”判定因违背Owner 2026-12-10“不按日历到期、按内容/依赖等变化失效”裁决而修正为“双消费者用途/资格施工映射缺项”，最终分类调整为20项设计依据缺项、0项设计冲突、1项工程缺陷、5项依据完整。第五步结论为部分达到启动条件；仅登记候选设计补充范围，KNO-008/009相关语义继续HOLD；本版不启动第五步、不修改B3正文、不执行任何工程或生产整改。
本版更新（V3.18 / 2026-12-14，完成第三步领域11 Runtime日志审查与11领域最终清点）：生产差异台账V0.26 §35—§36、矩阵V5.04 §4.56—§4.57。确认主应用当前生产部署dpl_5LY近24小时无Runtime Error，7天11组错误均归属旧生产部署或Preview；Supavisor日志确认D00 Authority/Gate Reader连接映射到mohen-cloud；D01—D05实际数据库身份与完整请求到终态关联仍HOLD。第三步状态AUDIT_COMPLETE_WITH_HOLDS，不构成生产验收或STC-06通过。
本版更新（V3.17 / 2026-12-14，完成第三步领域05权限与安全第二批审查）：生产差异台账V0.25 §34、矩阵V5.03 §4.55。确认D00 readiness配置目标返回journal/gateReader ready；D01—D05共享D01 Authority受限Pools与分阶段Journal，但readerPool未实际使用；Studio四个SECURITY DEFINER函数默认PUBLIC EXECUTE且Attestor/Runtime有Schema USAGE，形成P1权限暴露。生产DB项目映射及D01真实DB身份仍HOLD。领域06—10已有审查记录，不重做；下一项为领域11 Runtime日志审查。
本版更新（V3.16 / 2026-12-14，补齐第三步领域03 WATCH播放进度持久化与Owner/Revision隔离审查）：台账V0.24 §29.7、矩阵V5.02 §4.50.5。当前main与READY生产部署7c301d的WATCH UI/API文件Blob一致；Live WatchGallery未调用/api/watch/sessions，播放位置仅组件状态；Demo SessionStorage不构成Live业务持久化。候选watch_sessions表仅work_id/playhead/updated_at，Owner/Revision列与复合唯一键缺失；Owner/Revision设计Migration 202611020900未在候选Migration ledger登记。播放进度持久化和Owner/Revision隔离均D/S/C/HOLD，生产数据库映射未闭合。下一项仍为领域05权限与安全第二批。
本版更新（V3.15 / 2026-12-14，第三步领域05权限与安全第二批API身份与Studio正式发布调用链复核）：台账V0.23 §32—§33、矩阵V5.01 §4.53—§4.54；保留并发窗口第十项修订级依赖与资格撤权审查（台账§31/矩阵§4.52）。当前main的Owner/Operator API入口具备服务端Session/角色/作品归属检查；SECURITY DEFINER函数本身依赖调用方传入operator/submitted_by字符串。formalDecide虽存在于formal-publication-chain.ts，但publication.ts未导入/调用，当前API路由清单未发现独立决策入口；Admin decision approve路径调用publishWork，formal Studio publish又要求已有APPROVED editorial_decisions，存在正式裁决入口缺口风险。formal-publication-chain通过queryRows直接调用publication/studio函数，而mohen_app_runtime无publication Schema USAGE；若生产DATABASE_URL为worker_login/runtime身份可能不可调用，若为高权限身份则RLS边界不同。实际生产连接角色仍HOLD，不认定已发生越权或生产失败。下一批继续领域05：D00—D05角色映射、关键函数search_path/ACL、真实连接身份与Runtime证据；随后领域06复核。生产只读边界不变。
上版更新（V3.14 / 2026-12-14，第三步领域05权限与安全首轮审查）：
上版更新（V3.13 / 2026-12-14，第十项修订级依赖审查）：
本版更新（V3.12 / 2026-12-14，第三步领域04 Personal主体映射、对象持久化、RLS与授权审计只读复核）：生产差异台账V0.20 §30、矩阵V4.98 §4.51。候选项目3条ACTIVE Principal、3条VERIFIED Account映射；Personal对象包括3 saves、8 collections、7 action notes、8 tags、1 tag assignment及12条HTTP 201写入回执。所查对象均关联现存Principal，CollectionItem归属匹配。identity 7张表与personal 12张表均启用RLS且各有1条Policy；Personal对象Policy按current_app_principal_id限制，源码事务SET LOCAL ROLE mohen_app_runtime并从可信Session解析Principal。当前Grant/Grant Events/治理Grant/访问请求/事件/项目成员/邀请均为0，无真实授权撤销样本；Personal三份Migration在候选生产Migration账本未找到登记，但表实际存在，执行来源HOLD。未进行跨会话恢复或跨用户越权HTTP验证，Vercel最近30分钟日志无返回。Tag Assignment目标关联未单独核验。全部D/S/HOLD，生产数据库映射未闭合，不升级为P/L。下一项按固定顺序进入领域05权限与安全。
上版更新（V3.11 / 2026-12-14，第三步领域03 WATCH发布指针、公开读取与资格重验只读复核）：候选项目publication.works 18条、work_revisions 26条、published_pointers 6条；6条指针均指向存在且归属匹配的published最新修订，无孤立指针；另有2条published修订没有当前指针。当前Studio正式封套绑定0、Studio发布指针0，历史快照/撤回/编辑裁决不等于当前Studio发布闭环。published_pointers/work_revisions有public SELECT Policy，publication.works虽启用RLS但Policy=0，实际Vercel连接身份未证实。当前G5 WATCH资格投影2条、共享资格通过0。Legacy WATCH源码使用共享consumer资格校验；Studio WATCH分支仅以G5 PASS/current_valid和Revision条件筛选，不调用共享consumer资格函数，存在潜在资格隔离风险但当前无Studio指针，未观察到触发。相关WATCH发布代码与较早READY部署提交相同；未执行HTTP请求。证据D/S/C/HOLD，不升级为P/L。下一项按固定顺序进入领域04 Personal。
上版更新（V3.10 / 2026-12-14，第三步领域02来源与Evidence只读复核）：候选Supabase项目57条Sources、134条SourceVersions、194条RawItems、28条ReadRuns、263条Source ReadUnits、53条Evidence ReadingUnits、178条MaterialEvidence。Sources/SourceVersions/RawItems父级关系未发现孤立引用；ReadRuns中27条关联production_run、1条completed记录无production_run且缺raw_item/G0/engine/version；28条均缺upstream_g0_decision_id。MaterialEvidence仅11/178具备source_version/raw_item/reading_unit三项关联，10条source_id与SourceVersion一致，1条冲突，167条缺三项结构化关联。候选项目数据库直接观测均为D/HOLD，不升级为P类生产真实运行证据。下一项按固定顺序进入领域03 WATCH。生产数据库映射HOLD，生产只读边界不变；不执行修复、迁移、任务触发、重试、恢复、撤销、部署或B3施工。
上版更新（V3.09 / 2026-12-14，第三步权威状态恢复、领域01/09候选数据库复核及证据身份校准）：重新确认GitHub main HEAD、PLAN/矩阵/第二步报告/第三步台账版本；Supabase mohen-cloud仍为候选项目，Vercel主应用与D00 Authority最新列出的生产部署均CANCELED，主应用较早READY部署对应旧SHA，最近50分钟Runtime Logs无返回。Vercel生产DATABASE_URL实际host/project ref仍未取得，数据库生产映射继续HOLD。领域01计数复核仍为97条private_originals、91 STORED_VERIFIED、指定Bucket对象8、83条未匹配、89条RawItem联合匹配、11/178条Evidence三项关联；领域09候选项目68条RUNNING且finished_at缺失，67条无current_stage、1条D00。均为D类候选数据库观测，不升级为P类生产真实运行证据。下一批按固定顺序进入领域02来源与Evidence。未修改生产系统、未执行施工或部署。
上版更新（V3.08 / 2026-12-14，第九项production_runs长期RUNNING只读审查）：台账V0.16 §26、矩阵V4.94 §4.47。Supabase候选项目中68条RUNNING全部超过30天且无finished_at；未关联Task/Event/Gate/Grant链。受控收口函数仅postgres可执行但未调用，development-only注释未落实为函数内过滤。因Vercel生产DB映射未证实，数据库记录生产身份HOLD；下一项进入第十项修订级依赖审查。
本版更新（V3.07 / 2026-12-14，D01—D05数据库证据身份复核更正）：台账升至V0.15 §25.6。mohen-cloud本身日志标记env=prod，但未取得Vercel生产DATABASE_URL实际host/project ref，不能证明与主应用/D00 Authority部署对应；§25.1—§25.3数据库记录作为候选项目观测，生产真实运行证据身份HOLD。Vercel生产部署及环境变量名称/target独立确认；下一项继续第九项production_runs长期RUNNING审查。
本版更新（V3.06 / 2026-12-14，D01—D05恢复链只读审查收口）：生产差异台账V0.14 §25、矩阵V4.92 §4.46。13条恢复授权全部已消费且当前过期；历史4条关联运行中1条完整PASS、3条HOLD，另有1条孤立D01授权。当前生产Cloud恢复开关与D01—D05 Issue Provider配置缺失，Local恢复分支未传from_stage/可信输入，当前恢复能力HOLD。下一项进入第九项production_runs长期RUNNING审查。
本版更新（V3.05 / 2026-12-14，G5资格与Reviewer Binding关系生产复核收口）：生产差异台账升至V0.13 §24，矩阵升至V4.91 §4.45。按gate_code=G5过滤后，当前24条资格/23个对象，22条日历过期，2条通过共享函数，其中1条过期仍通过；WATCH 0条通过。Binding到期不自动撤销资格，Binding自身签发/撤销机制未证实。下一项按序进入D01—D05恢复链只读审查。
本版更新（V3.04 / 2026-12-14，第三步Studio正式发布链生产复测第七批新增回写）：生产差异台账升至V0.12 §23，矩阵升至V4.90 §4.44。当前Studio正式封套绑定为0、Studio published pointer为0；历史投稿/裁决/发布快照存在但不能证明当前闭环。8条director_source正文均无project_id，2个项目绑定作品无director_source；正式发布DB函数直接检查Producer/生产用途G5而未按consumer/purpose调用共享资格函数，形成潜在跨用途风险；当前G5已过期、尚无Studio指针，未观察到实际触发。下一项按序进入D01—D05恢复链只读审查。
本版更新（V3.03 / 2026-12-14，第三步G5资格专项第五批新增回写）：生产差异台账升至V0.11 §22，矩阵升至V4.89 §4.43。生产共享资格函数按内容/依赖/当前投影校验，不按单纯valid_until日历到期；当前仅2个Producer对象通过，WATCH/Agent/Visual Stage/Evidence on Demand均无当前共享资格通过对象。G5历史撤销14条且共享函数拒绝，但current_valid仍可能为true；Studio WATCH分支直接依赖current_valid、不调用共享校验，且无consumer隔离，当前Studio发布指针为0，标记HOLD。非Watch消费者rights_valid_until复核不统一，G5 Migration执行来源未由生产账本证实。
本版更新（V3.02 / 2026-12-14，第三步全域权限安全生产复测第四批新增回写）：生产差异台账升至V0.10 §21，矩阵升至V4.88 §4.42。Supabase Security Issues确认9张表Policy存在但RLS关闭；public默认ACL对anon/authenticated授予宽泛权限，但13张表的匿名/普通用户只读模拟均为0行。发现publication/studio部分直接queryRows路径未经过createAppTransaction，mohen_app_runtime缺少目标Schema/Table权限；若路径实际成功需高权限连接，实际Vercel连接角色尚未取得运行证据。PostgREST exposed schemas、数据库连接身份、函数实际调用及跨Owner拒绝仍NOT_VERIFIED/HOLD。所有生产权限修改继续禁止。
本版更新（V3.01 / 2026-12-14，第三步Personal生产真实运行证据复测第三批新增回写）：生产差异台账升至V0.9 §20，矩阵升至V4.87 §4.41。当前生产Identity 7表、Personal 12表存在；3个Principal均ACTIVE、3条Account映射均VERIFIED；个人对象数据与RLS/Policy/SECURITY DEFINER结构有证据，真实登录态API闭环仍NOT_VERIFIED。三项Personal Migration不在生产账本，文件标注仅适用于mohen_dev，生产对象来源不可追溯。历史12月9日还原演练PASS但当前生产已135表/50条Migration，当前备份覆盖与还原未验证。所有生产写入/备份/恢复保持HOLD。
本版更新（V3.00 / 2026-12-14，第三步WATCH生产真实运行证据复测第二批新增回写）：生产差异台账更新V0.8 §19，矩阵更新V4.86 §4.40。重新确认public.watch_sessions生产表仅work_id/playhead/updated_at三列、2条进度记录；RLS已启用但Policy为0，Owner/Revision隔离Migration未应用；生产部署API要求owner_user_id/revision_id及复合冲突目标，存在确定性Schema/API不匹配。实际运行DB角色、登录态API响应、持久化读回与恢复仍NOT_VERIFIED；未发送POST或修改生产环境。第四步B3反向审查KNO-001—026已由并行窗口正式收口，本版仅交叉引用，不覆盖其成果。
本版更新（V2.99 / 2026-12-14，第四步B3施工依据反向审查正式收口）：矩阵升至V4.85，§4.35—§4.36及§4.38完成KNO-001—009反向审查，§4.39完成KNO-001—026全量分类与第三步生产证据交叉核对；KNO-001—026共26/26完成，最终分类为设计依据缺项19、设计冲突1、工程缺陷但非设计缺失1、依据完整5。正式收口报告已形成。B3 V1.29正文未修改；第五步定点补图尚未启动。第三步生产审查按V0.7继续并行，不将其未完成项推定为当前事实。
本版更新（V2.98 / 2026-12-14，第三步生产真实运行证据复测第一批新增回写）：承接V0.6历史基线，重新核验原件Storage、RawItem、ReadUnit与Evidence链；生产差异台账更新V0.7 §18，矩阵更新V4.83 §4.37。当前97条private_originals中91条STORED_VERIFIED仅8条匹配当前Bucket对象、83条未匹配；89/97条与RawItem元数据联合匹配；178条material_evidence中11条具备三项结构化关联，其中1条source_id与SourceVersion不一致。对象字节/逐条SHA-256及D00—D02生产E2E仍NOT_VERIFIED。未修改生产环境或B3正文；第四步KNO-001—006既有审查结论保持不变。
本版更新（V2.97 / 2026-12-14，第四步KNO-004—KNO-006第二批B3反向审查回写）：矩阵升至V4.82，新增§4.36；KNO-004—006均判定为依据缺项，需要定点补充。第四步累计完成23/26项，分类为设计缺项16、设计冲突1、工程缺陷但非设计缺失1、依据完整5；剩余KNO-007—009。308项独立复核计数保持308/308；B3正文仍未修改，未进入第五步补图。
本版更新（V2.96 / 2026-12-14，第四步KNO-001—KNO-003首批B3反向审查回写）：矩阵升至V4.81，新增§4.35，KNO-001—003逐项判定为依据缺项，需要定点补充；不改变308项初轮/独立复核计数，不重写KNO-010—026原结论，不修改B3正文。B3仍为内容V1.29（正文设计基线V1.24）；第四步已审20/26，剩余KNO-004—009。只读审查及审计文档回写，不执行补图、生产整改或本地施工。
本版更新（V2.95 / 2026-12-14，第二步308项独立复核收口）：矩阵V4.80已完成剩余EXP-022—024、EXP-026—031及GL-001—004、GL-018共14项独立复核，累计308/308。初轮308/308及初轮统计283部分实现、20未实现、5实现异常、0已实现均保留；所有308项E2E仍为无法验证，本批未运行生产浏览器E2E或生产业务写入。已形成第二步收口报告，明确生产风险基线、未解决证据冲突、HOLD及下一步准入边界。第二步工程审计工作底稿收口不等于真实运行验收通过、生产风险修复或STC-06准出。当前仅只读工程审计及审计文档回写，不修改生产环境、应用代码、Schema/Migration/RLS/GRANT/Storage/Runtime/环境变量/部署，不进入B3补图或整改施工。
本版更新（V2.77 / 2026-12-13，WAT-009—WAT-012独立复核第三批回写）：新增4项独立复核，WAT-009/010/011确认部分实现，WAT-012确认未实现；再次确认WATCH进度API与生产Schema断层及Live未接线，作品依据仅有基础媒资/出处文本，EXP侧会话API不等于Watch已接通交接动作。独立复核累计175/308，剩余133项，详见矩阵V4.61 §4.16。本轮只读，无生产写入、代码修改或部署。
本版更新（V2.76 / 2026-12-13，WAT-005—WAT-008独立复核第二批回写）：新增4项独立复核，WAT-005—WAT-008均确认部分实现；明确WATCH当前为图文/原件/旁白章节体验，完整音视频播放、观看进度持久化生产闭环尚未成立；章节导航及导演时码字段/校验代码存在，但真实E2E未验证。独立复核累计171/308，剩余137项，详见矩阵V4.60 §4.15。本轮只读，无生产写入、代码修改或部署。
本版更新（V2.75 / 2026-12-13，WAT-001—WAT-004独立复核首批回写）：新增4项独立复核，WAT-001/003/004确认部分实现、WAT-002确认未实现；补充WAT-001观看进度API与生产Schema不匹配、Live前端未接线的证据边界。独立复核累计167/308，剩余141项；原始矩阵结论保留，详见矩阵V4.59 §4.14。下一批继续WAT-005—WAT-012及跨工作面高风险项。本轮只读，无生产写入、代码修改或部署。
本版更新（V2.74 / 2026-12-13，KNO域B3反向审查第二批回写）：新增KNO-010、KNO-012—KNO-020、KNO-022—KNO-024、KNO-026共14项B3反向审查。KNO-010—KNO-026共17/17项已审查，其中10项设计缺项、1项设计冲突、1项工程缺陷但非设计缺失、5项设计依据完整；KNO-001—KNO-009尚待B3反向审查。矩阵V4.58；独立复核仍163/308；生产台账V0.6。未修改B3正文，下一步进入已确认缺项/冲突的定点补充与独立复核。
本版更新（V2.73 / 2026-12-13，KNO域独立复核与生产证据批次回写）：新增KNO-010、KNO-012—KNO-020、KNO-022—KNO-024、KNO-026共14项独立复核，KNO领域26/26已独立复核；累计163/308，剩余145项按风险定向选择。生产差异台账更新V0.6，补充World证据/认识/时空、Studio资产Storage、失效撤权、L5消费者资格及运行终态证据。E2E仍全部无法验证，未执行生产写入或整改。详见矩阵V4.57 §4.12、台账V0.6 §17。
本版更新（V2.72 / 2026-12-13，B3反向审查首批回写）：新增KNO-011、KNO-021、KNO-025三项B3施工依据反向审查；其中2项设计依据存在缺项、1项与Owner明确的有效期/过期拒绝要求冲突。当前只形成审查结论，未修改B3设计条款；必要设计补充及独立复核进入后续步骤。矩阵V4.56，独立复核仍149/308；生产台账V0.5。详见矩阵§4.11。
本版更新（V2.71 / 2026-12-13，独立复核与生产只读证据批次回写）：308项初轮审计状态不变；新增KNO-011、KNO-021、KNO-025三项独立可信度复核，累计149/308，159项未独立复核且不要求机械全量复核；生产差异台账更新为V0.5，复核原件Storage、证据关联、WATCH Schema、Personal迁移、RLS、G5有效期、修订依赖、Studio发布、恢复授权与长期RUNNING状态。全部只读，未修复生产或修改工程代码。详见矩阵V4.55 §4.10、生产台账V0.5 §16。
本版更新（V2.70 / 2026-12-13，全景计划校准与MAB连续任务链授权承接）：以main最新证据校准唯一计划，确认308项初轮审计308/308、总体判断283部分实现/20未实现/5实现异常，独立复核146/308（162项未独立复核，不构成机械补审要求），E2E 308项均无法验证；生产差异台账V0.4作为独立证据源；唯一B3施工图正文V1.25。明确M0—M8、阶段B/C和STC-00—STC-06既有关系不变；真实运行验证作为STC-06工程审计、整改验收与最终集成验收的证据要求，不增设阶段；本次Owner授权覆盖308项定向复核收口、生产只读证据审查、B3反向审查、必要施工依据定点补充及独立复核、定点整改准入清单，生产整改和本地施工仍须另行授权。详见§18.10。
本版更新（V2.69 / 2026-12-13，跨工作面交接第三批XWK-007—XWK-009连续审计回写）：XWK-007确认PersonalSave/Collection/ActionNote后端存在，但Studio无保存到个人空间/继续接续入口，Personal Space LiveResume仍HOLD；XWK-008确认Demo Watch→EXP可传作品/章节/精确返回锚点，但Live Watch没有继续探索入口，缺work revision到EXP焦点映射；XWK-009确认Demo Watch支持收藏/札记/继续体验，PersonalSave/ActionNote后端存在，但Live Watch三按钮明确disabled，播放进度未接入Personal Space。三项E2E均无法验证。矩阵更新为V4.42，提交`e4c39117cf364f14f0ce015e7e69625036ef64a8`，Blob `92399ce1dd01f3a01f9c991273315da8bd7da7fa`。累计280/308，待28；XWK-001—XWK-009已审9/20，下一批XWK-010—XWK-012。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.68 / 2026-12-13，跨工作面交接第二批XWK-004—XWK-006连续审计回写）：XWK-004未发现EXP→Studio入口、预填研究委托、handoff API或交接数据关系，严格判未实现；XWK-005确认Demo EXP→WATCH精确work/revision链接与WATCH目标端资格重验存在，但Live EXP没有对象→公开作品链接，实体/事件/关系详情API仍423；XWK-006确认Studio交付阶段有通用`/watch`目录入口，WATCH有G5过滤/精确修订消费，但没有当前Studio work/revision直达链接、from=studio上下文和返回委托/交付锚点。三项E2E均无法验证。矩阵更新为V4.41，提交`fb6626851bb6c4eb8da2f1707c6cdb7405f86e70`，Blob `24c6df42cc0a01489e14ee6cd36f445263408bf8`。累计277/308，待31；XWK-001—XWK-006已审6/20，下一批XWK-007—XWK-009。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.67 / 2026-12-13，跨工作面交接首批XWK-001—XWK-003连续审计回写）：XWK-001确认HOME→EXP typed refs/来源/证据/问题/视角/返回锚点参数存在，但HOME Live无可交接卡片、EXP交入objectRef固定DEMO，缺Live handoff envelope/receipt；XWK-002确认WATCH精确修订/资格重验与return anchor已实现，但HOME subject→published pointer链接仅Demo，Live无入口；XWK-003未发现HOME→Studio入口、预填委托、handoff API或交接数据模型，严格判未实现。三项E2E均无法验证。矩阵更新为V4.40，提交`93ac3f605c0eaf09465bb09c8d9352426b1455db`，Blob `bd6036c93ffe3ec32b9542c843a39dc5856ceea9`。累计274/308，待34；XWK-001—XWK-003已审3/20，下一批XWK-004—XWK-006。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.66 / 2026-12-13，研究资产第五批AST-013—AST-015连续审计回写）：AST-013确认consented_feedback后端要求显式同意/可撤回、Owner隔离、不可变撤回tombstone、历史脱敏和禁止复活均实现，但没有用户操作页面；AST-014确认稳定asset_id/revision、typed ref精确版本、跨项目授权、rights/freshness与use event后端/数据模型实现，但Notebook缺跨项目搜索/选择/授权/复用界面；AST-015确认studio资产与publication WorkRevision分离、作品撤回不级联删除知识资产、Gate revoke可按dependency_snapshot递归失效下游资格，但Admin invalidation API仍503 HOLD，缺跨对象影响清单/产品操作入口。三项E2E均无法验证。矩阵更新为V4.39，提交`7ebb84dbdbb5bbc2a6f9ba564b9259c086b90ab1`，Blob `4f49c9acdd0b502403cefb6c68d7734e5c1b6536`。累计271/308，待37；AST全域15/15已完成，下一批XWK-001—XWK-003。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.65 / 2026-12-13，研究资产第四批AST-010—AST-012连续审计回写）：AST-010确认verified媒体候选目录与权利元数据可读，但媒体选择POST明确返回503 HOLD，通用资产写入也禁止media_selection，未形成保存/当前权利/用途/依赖快照；AST-011确认不可变WorkRevision/CAS/局部改稿API与publication.work_revisions、studio.work_revisions两类数据模型存在，但Studio Live历史/恢复UI为H-08 HOLD，双模型未统一且引用快照覆盖不足；AST-012确认citation_snapshot通用资产类型、director plan研究快照和studio.work_revisions.source_and_rights_refs字段存在，但无独立用户入口/专用服务/完整精确版本冻结与失效管理。三项E2E均无法验证。矩阵更新为V4.38，提交`6afe99764cef8f334c092075e339a65fc8774bce`，Blob `04d7169c094296be7389e64d0ca83e423ce5c0db`。累计268/308，待40；AST-001—AST-012已审12/15，下一批AST-013—AST-015。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.64 / 2026-12-13，研究资产第三批AST-007—AST-009连续审计回写）：AST-007确认Notebook可保存自由文本humanistic_insight并保留修订，D04/G4正式finding链另存，但缺结构化解释/反证/当下联系与source_refs强制/Notebook→finding回链；AST-008确认research_collection类型及dependency_refs通用仓储存在，但Notebook不发送成员引用，缺集合成员管理/精确版本快照；AST-009确认Studio可生成A/B导演方案、绑定项目/委托/来源快照、选择并生成节拍/四面板，但public.director_plans与studio.director_plans双模型未统一，选择理由/版本链不完整。三项E2E均无法验证。矩阵更新为V4.37，提交`9c953651ed248730d335a5fd78026f0e6e7cce26`，Blob `de80fc1e57515afc7017014e9e468e88fc60fb6e`。累计265/308，待43；AST-001—AST-009已审9/15，下一批AST-010—AST-012。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.63 / 2026-12-13，研究资产第二批AST-004—AST-006连续审计回写）：AST-004确认evidence_note/observation资产和来源强制校验存在，但Notebook无片段/locator/source_ref控件，保存被STUDIO_SOURCE_REFERENCE_REQUIRED拒绝；AST-005确认spacetime_candidate/hypothesis通用资产类型和空间主张模型存在，但缺时间精度/空间范围/CRS/认识状态结构化表单与强类型绑定，且缺source_refs无法保存；AST-006确认relation_hypothesis/hypothesis资产与世界关系证据模型存在，但缺两端typed refs/谓词/方向/时空/反证结构化校验，且缺source_refs无法保存。三项E2E均无法验证。矩阵更新为V4.36，提交`640a92a950ab167bd7b7079d9639f573c289e8eb`，Blob `69a2191fcab639f9470d65f184d04dcb87fd28c8`。累计262/308，待46；AST-001—AST-006已审6/15，下一批AST-007—AST-009。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.62 / 2026-12-13，研究资产首批AST-001—AST-003连续审计回写）：AST-001确认研究任务与immutable research_brief同请求创建、Notebook可保存/查看Brief修订，资产数据含来源/依赖/权利/项目/任务快照；AST-002确认D00 source/source_version/raw_item/locator与Studio asset repository的source_anchor类型存在，但Notebook未提供source_anchor编辑/修订入口，source records与asset revision未统一；AST-003确认reading_note资产/observation source_refs强制校验和版本仓储已实现，但ProjectNotebook表单不传source_refs，当前阅读笔记保存会被STUDIO_SOURCE_REFERENCE_REQUIRED拒绝。三项E2E均无法验证。矩阵更新为V4.35，提交`246a619bcd09c6af38a6f032f52635a938d19634`，Blob `7c41fccafd88ccef67030215c9f8fb876aecd629`。累计259/308，待49；AST-001—AST-003已审3/15，下一批AST-004—AST-006。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.61 / 2026-12-13，独立Gate资格链第四批GAT-010连续审计回写）：确认独立Gate撤销handler/独立signer repository/SQL递归失效函数与blocked_count、资格current validity及长期复审条件数据链存在；但Web Operator撤销API调用legacy wrapper并返回HOLD/503，Admin Gate区只读，未发现Reviewer撤销页面、受影响对象列表或下游影响可视化。撤销handler测试定义存在，本轮无生产撤销/阻断E2E回执。矩阵更新为V4.34，提交`9d3011199a31dda795bcc057b4a3f6cb5f0fee63`，Blob `a3b23ab216b9f66dca8383df80dd8e22acb7ea74`。累计256/308，待52；GAT全域10/10已完成，下一批AST-001—AST-003。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.60 / 2026-12-13，独立Gate资格链第三批GAT-007—GAT-009连续审计回写）：GAT-007确认独立Gate service有decide/revoke/current与Reviewer binding，但Admin页面明确只读、禁止代签G0—G5，未发现产品内独立Reviewer操作页面；GAT-008确认PASS/HOLD/REJECT/REVOKED/UNASSESSED五态、独立撤销/current validity和资格投影数据模型存在，但UI仅展示部分结果，legacy撤销函数保持HOLD；GAT-009确认对象/修订/用途/范围/消费者/规则版本/依赖快照的后端和数据绑定已实现，Reviewer界面未完整呈现/操作这些字段。三项E2E均无法验证，独立服务生产部署/签署未核实。矩阵更新为V4.33，提交`56bb5a82c727db32a689b1c9c730cb25700fc263`，Blob `fdbbad5e8623c47b7cbcf8c883d7546bb14dd04e`。累计255/308，待53；GAT-001—GAT-009已审9/10，下一批GAT-010。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.59 / 2026-12-13，独立Gate资格链第二批GAT-004—GAT-006连续审计回写）：确认G3精确绑定claim_revision、G4精确绑定finding、G5绑定精确L5修订/用途/消费者/范围/上游依赖的独立Gate校验与资格/撤销数据结构存在；Admin Gate审计仍只读且禁止代签G0—G5，未发现独立Reviewer正式G3/G4/G5审查页面。D03/D04候选生成未就绪，D05 P01—P07组合生成未实现、P03/P06 HOLD；作品发布审核不能替代专业G5。三项E2E均无法验证。矩阵更新为V4.32，提交`e642a06331997f9617440f4b9a433f0b0e616e8f`，Blob `cc6a3d9accadc1a5b96fef24dfb9be0b3e5d7375`。累计252/308，待56；GAT-001—GAT-006已审6/10，下一批GAT-007—GAT-009。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.58 / 2026-12-13，独立Gate资格链首批GAT-001—GAT-003连续审计回写）：确认G0/G1/G2独立Gate service、精确对象/修订/证据绑定校验、Reviewer binding、内容/依赖指纹、qualification_current与撤销机制代码/数据模型存在；Studio仅展示来源/读取/材料状态，Admin Gate审计只读且明确禁止代签G0—G5，未发现独立Reviewer正式G0/G1/G2审查页面。独立Gate服务部署/凭据及生产签署未核实，三项E2E均无法验证。矩阵更新为V4.31，提交`6fe5d8c4087b7d102dc12ad0ba072ec1080be386`，Blob `5111d9633c5c52fe51460fd2bde28585898e4e4f`。累计249/308，待59；GAT-001—GAT-003已审3/10，下一批GAT-004—GAT-006。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.57 / 2026-12-13，Studio D00—D05生产链第三批DLG-007—DLG-009连续审计回写）：DLG-007确认Studio五阶段UI、D00—D05执行器、G0—G5门禁、research_tasks/checkpoint/events存在，但阶段输入/输出/责任/交接条件未完整呈现，交接真源部分仍为JSON；DLG-008确认HOLD/checkpoint/resume API与部分补证路径存在，但统一失败责任映射和stage-specific修复入口不完整，D03/D04/D05缺失依赖时仍HOLD；DLG-009确认候选修订与正式published pointer分离、独立Reviewer/Gate审计、G5发布与WATCH重验后端/数据链已实现，前端版本关系呈现部分，生产E2E无回执。三项E2E均无法验证。矩阵更新为V4.30，提交`66614b3bc2ab75febe73733f187b77a04a0f3aff`，Blob `a7fb3ff6db56363b3fcad8d8a38e8aee2845e527`。累计246/308，待62；DLG全域9/9已完成，下一批GAT-001—GAT-003。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.56 / 2026-12-13，Studio D00—D05生产链第二批DLG-004—DLG-006连续审计回写）：DLG-004确认D03 W01—W10/独立G3与world claim schema存在，但adapter明确N01—N06 AI抽取未实现，缺extractWorldClaim即HOLD；DLG-005确认D04 A01—A12/G4/finding schema存在，但adapter明确N01—N06 AI推理未实现，缺extractHumanisticFinding即HOLD；DLG-006确认D05六类L5/P01—P08合同、G5资格、Admin发布与P08失效控制存在，但P01—P07依赖publishReadModels未实现，事实分支仅P02可产出，P03/P06明确HOLD。三项E2E均无法验证。矩阵更新为V4.29，提交`27734098514fd168fcc7ecb79352d34290184cf9`，Blob `6a4ea08dad7dc0e93076210dc64172c534b027f8`。累计243/308，待65；DLG-001—DLG-006已审6/9，下一批DLG-007—DLG-009。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.55 / 2026-12-13，Studio D00—D05生产链首批DLG-001—DLG-003连续审计回写）：DLG-001确认Studio有来源候选/许可提示/选择/Commons与SHL获取/私有保存/登记回读及D00执行器，但提供方覆盖有限，来源获取不等于G0资格通过；DLG-002确认真实原件/页码选择、文本byte-range/扫描页定位仓储、D01 Worker与G1门存在，但多载体版面/区域/完整度检查和生产签署未验证；DLG-003确认材料/研究线索展示、D02观察Worker/证据绑定/G2门存在，但`generateMaterialObservation`依赖未证明生产接通，逐条材料理解工作台不完整。三项E2E均无法验证。矩阵更新为V4.28，提交`958806690862f64237c169194172f62f59d7eeff`，Blob `63db80f46ff740cba1a85decde1f4555b6452ae1`。累计240/308，待68；DLG-001—DLG-003已审3/9，下一批DLG-004—DLG-006。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.54 / 2026-12-13，EXP探索舞台第十一批EXP-031—EXP-032连续审计回写）：EXP-031确认搜索/空间/证据/WATCH多处按资格过滤或失败关闭，具基本空态/错误态，但缺Explore Session级资格失效记录、逐项停止消费/其他合法内容继续及恢复流程；EXP-032确认Owner-scoped Explore Session CRUD/return/query API与最小origin_snapshot表存在，但Live页面无会话恢复入口，数据库也未保存路径/分支/焦点/证据/布局状态，不能恢复完整探索过程。两项E2E均无法验证。矩阵更新为V4.27，提交`f6c0aaa72a59b5a9d7a0248a02ec43d4f828f686`，Blob `cbf2e1c18c7571fa0200d484f84d482fb8749f3b`。累计237/308，待71；EXP全域32/32已完成，下一批DLG-001—DLG-003。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.53 / 2026-12-13，EXP探索舞台第十批EXP-028—EXP-030连续审计回写）：EXP-028确认空间面板能区分未验证/缺证据/权利/资格状态，专用发现Surface有“尚未证实”与openQuestions，但Live缺统一发现叙事/下一步研究建议；EXP-029确认空间不确定性前后端与数据模型落实了不把文本位置/现代坐标/视觉贴合冒充历史事实的失败关闭规则，geometry默认不可渲染；EXP-030确认关系字符串统一标记UNVERIFIED_STRING_EDGE且supports/contradicts/contextualizes证据关联存在，但Live关系详情API仍423，缺提及/候选/结构/有证四态和冲突解释并存。三项E2E均无法验证。矩阵更新为V4.26，提交`4a2bdca9a380a912ef225df77450be3ea3315904`，Blob `25c59569670bb19b8f8c8a7be806e9f729a459c8`。累计235/308，待73；EXP-001—EXP-030已审30/32，下一批EXP-031—EXP-032。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.52 / 2026-12-13，EXP探索舞台第九批EXP-025—EXP-027连续审计回写）：EXP-025未发现EXP→Studio入口、handoff API或交接数据模型，严格判未实现；EXP-026确认WATCH目标端支持`from=explore`、精确work/revision、发布资格重验和安全returnAnchor，但EXP侧作品链接仅在DEMO分支由`linkForExpObject`映射，Live无对象→published pointer解析；EXP-027确认Live可按HOME/WATCH站内参数返回来源，session return API可读origin_snapshot，但Live不创建/绑定session，缺路径/焦点/证据/布局恢复。三项E2E均无法验证。矩阵更新为V4.25，提交`4a1e38f4d332006eb6d99723bd5990071b0a2378`，Blob `10746483f48e39e5960cd90259e8d803eac15394`。累计232/308，待76；EXP-001—EXP-027已审27/32，下一批EXP-028—EXP-030。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.51 / 2026-12-13，EXP探索舞台第八批EXP-022—EXP-024连续审计回写）：EXP-022确认Demo分支模型有完整分叉/路径/独立head，但`exploration-model.ts`明确纯内存，Live分支API和分支数据表均缺失；EXP-023确认PersonalSave API可保存typed ref书签/关注，但这不是研究发现记录，Explore没有发现/依据/反证/关联的Live保存服务和数据模型；EXP-024确认Demo可从关联对象继续探索，Live可重新输入检索，session query后端存在，但Live不绑定当前对象/证据上下文，详情API仍423。三项E2E均无法验证。矩阵更新为V4.24，提交`0c5d722f0c875129140bab4e74daf0a55a754404`，Blob `173453e91187ac68d63693fc2e37ab9b2d0e3ede`。累计229/308，待79；EXP-001—EXP-024已审24/32，下一批EXP-025—EXP-027。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.50 / 2026-12-13，EXP探索舞台第七批EXP-019—EXP-021连续审计回写）：EXP-019确认布局显隐仅为React本地状态，未发现布局偏好API/数据库模型；EXP-020确认Demo路径/分支轨迹可见，但Live明确不写路径，`explore_sessions`仅存intent/origin_snapshot/title/archived，没有path nodes/branch events；EXP-021确认Live有返回HOME/WATCH来处的returnHref及Owner会话origin_snapshot读取API，但无Live路径栈、根对象/上一步/历史位置回退。三项E2E均无法验证。矩阵更新为V4.23，提交`cd1437bc1674aa220b64507b09ec4f44335c9686`，Blob `525006f72f80f5657d17e7e3e019e49b47c6a544`。累计226/308，待82；EXP-001—EXP-021已审21/32，下一批EXP-022—EXP-024。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.49 / 2026-12-13，EXP探索舞台第六批EXP-016—EXP-018连续审计回写）：EXP-016确认叙事抽屉默认隐藏、可展开/Escape关闭，但只有本地开合状态，无轻提示/摘要多级态、后端状态迁移或持久化；EXP-017确认叙事与证据两个抽屉可独立开合，但固定抽屉覆盖层，缺停靠/悬浮/拖拽/尺寸及布局偏好保存；EXP-018确认舞台主区占满可用空间、两抽屉关闭后保留右上重新唤醒入口，前端布局逻辑已实现，未获本轮多视口E2E执行回执。三项E2E均无法验证。矩阵更新为V4.22，提交`6088e2f16948b73bf647b3908b75a56355e5e5f1`，Blob `33ce632d4587381050f803fd0a6b39a86e0137b5`。累计223/308，待85；EXP-001—EXP-018已审18/32，下一批EXP-019—EXP-021。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.48 / 2026-12-13，EXP探索舞台第五批EXP-013—EXP-015连续审计回写）：EXP-013确认G5 story_seeds/present_connections/openQuestions与专用ProductionDiscovery组件存在，但通用Live EXP不连接发现/解释/Research Agent；EXP-014确认Live证据抽屉可显示空间主张/来源状态，但不显示当前焦点完整来源链、原件定位/quote及支持范围，Evidence-on-Demand API未接入；EXP-015确认证据抽屉支持开合/Escape与空间服务重试，但没有概览→展开→原件细读多级状态，开合仅为临时本地状态，未绑定Explore Session。三项E2E均无法验证。矩阵更新为V4.21，提交`d3cdf789a6eb8ff3f216be12cf4ed69769082738`，Blob `0222815ec87f7c7b8aed11ed4b6cd67500e9bbb4`。累计220/308，待88；EXP-001—EXP-015已审15/32，下一批EXP-016—EXP-018。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.47 / 2026-12-13，EXP探索舞台第四批EXP-010—EXP-012连续审计回写）：EXP-010确认Demo节点跳转、专用G5关系画布和关系/证据数据存在，但通用Live实体/事件/关系详情API均因qualified projection未就绪返回423；EXP-011确认Demo/专用体验有比较Surface，`/api/explore/spatial/compare`仅返回时间投影，没有通用跨对象/跨地域/同时代比较UI与服务；EXP-012确认L0/L1原件、byte-range证据桥接、G5 evidence_pointer及公开Evidence API存在，但公开API需独立服务端资格上下文，EXP Live未接通原件/原图/页码/版面/证据阅读入口。三项E2E均无法验证。矩阵更新为V4.20，提交`e97d93673623d7b23ee8656c5c694e7f6aad5bfc`，Blob `f8d599ceea829a98455818d74af330d3128f4b55`。累计217/308，待91；EXP-001—EXP-012已审12/32，下一批EXP-013—EXP-015。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.46 / 2026-12-13，EXP探索舞台第三批EXP-007—EXP-009连续审计回写）：EXP-007确认空间证据API/历史空间模型/专用地图组件存在，但通用Live EXP只呈证据面板，几何明确不可渲染，缺合格历史几何/配准与地图服务；EXP-008确认历史地图原生文档Surface占位、历史切片/锚点/来源证据模型和D00原件链存在，但无合格史料图像呈现，历史配准/照片Surface失败关闭，Live未接入；EXP-009确认G5 map_timeline_projections、时间轴组件及确年/约年/未知表达规则存在，但通用Live EXP不消费timeline，仅专用Surface可用，连续时空比较未闭合。三项E2E均无法验证。矩阵更新为V4.19，提交`6d8d1c8e57fc9db63589256f140856be023058fa`，Blob `85ecd785b26f2c54dccd4cbcc2bb048bbb042a78`。累计214/308，待94；EXP-001—EXP-009已审9/32，下一批EXP-010—EXP-012。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.45 / 2026-12-13，EXP探索舞台第二批EXP-004—EXP-006连续审计回写）：EXP-004确认Demo有七类叙事Surface/候选/确认，G5 story_seeds/openQuestions与Research API存在，但Live EXP UI不连接session query/Research Agent；EXP-005确认Demo七Surface及Jinze专用生产地图/时间/关系/证据组件存在，空间/时间API有数据，但通用Live EXP只呈现检索单一Surface与空间证据面板，未整合多模态舞台；EXP-006确认G5时间投影/空间证据API与Demo时空Surface存在，但Live未消费timeline/relations形成连续时空叙事，部分实体/关系接口仍423。三项E2E均无法验证。矩阵更新为V4.18，提交`05b968ceecb45812fbb24f072c9ddca02a00c255`，Blob `4c2f9646e62f094fccaf697891b0e2a16bafda9b`。累计211/308，待97；EXP-001—EXP-006已审6/32，下一批EXP-007—EXP-009。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.44 / 2026-12-13，EXP探索舞台首批EXP-001—EXP-003连续审计回写）：EXP-001确认Live自然语言检索/空间证据入口与Demo多对象探索存在，但实体/事件/关系详情API因qualified projection未就绪返回423，Live会话/路径/分支未接通；EXP-002确认自然语言输入UI与`/api/explore/sessions/:id/query`/`runResearch`后端存在，但Live UI只调用`/api/explore/search`独立检索，不连接session query/连续上下文；EXP-003确认URL来源/对象/证据/返回参数解析存在，但HOME/WATCH交入objectRef和EXP Host Adapter refs固定DEMO，Live未形成统一ContextEnvelope/焦点上下文。三项E2E均无法验证。矩阵更新为V4.17，提交`fbc97a2170c7e21e058cbb13c1d44f57b89fd47f`，Blob `b068f44b9e52946d184c6b4b97f8e3c8d087a1af`。累计208/308，待100；EXP-001—EXP-003已审3/32，下一批EXP-004—EXP-006。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.43 / 2026-12-13，HOME发现世界第六批HOM-016连续审计回写）：确认Live无G5合格内容时显示明确诚实空态/错误态、保留专题和价值文案、Demo明确标识；但G5摘要未转为可消费主题卡片，无法呈现可浏览的稀疏内容集合。E2E测试定义存在，本轮无实际运行日志或生产空/稀疏/异常回执。矩阵更新为V4.16，提交`7fb2e59c25f9cd520100cf5a28e0779e2a55e199`，Blob `362dd0dfbbc0c13a686b95c6750c2381942428aa`。累计205/308，待103；HOM全域16/16已完成，下一批EXP-001—EXP-003。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.42 / 2026-12-13，HOME发现世界第五批HOM-013—HOM-015连续审计回写）：对Studio创作入口、HOME与EXP情境交接、HOME与WATCH情境交接完成FE/BE/DATA/E2E逐项审计。HOM-013确认Studio入口/五阶段工作台存在，未登录跳转登录，项目/外发授权在部分操作处校验，但入口未按明确creator role/Grant统一准入；HOM-014确认HOME→EXP完整typed refs/来源/证据/返回锚点结构存在，但`/explore`将HOME交入objectRef.dataMode固定为DEMO，完整旅程测试明确只跑Demo；HOM-015确认WATCH精确work/revision资格重验与返回锚点存在，但HOME→WATCH subject映射仍为Demo绑定，生产HOME卡片为空。三项E2E均无法验证。矩阵更新为V4.15，提交`d9cc50997289954164d56f040534d75e6c63f91c`，Blob `9df6d667919ebb70a88aa12789f94f881ce97d83`。累计204/308，待104；HOM-001—HOM-015已审15/16，下一批HOM-016。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.41 / 2026-12-13，HOME发现世界第四批HOM-010—HOM-012连续审计回写）：对公开作品发现、EXP探索入口、WATCH观看入口完成FE/BE/DATA/E2E逐项审计。HOM-010确认`/api/works/published`与`/api/search`按发布指针/G5资格过滤公开作品，WATCH目标端每次精确重验修订，但HOME无Live公开作品卡片发现；HOM-011确认HOME→EXP typed refs/证据/来源/返回参数与EXP Live检索/空间读取存在，但完整HOME→EXP E2E仅Demo，HOME Live卡片为空；HOM-012确认WATCH目录与精确work/revision资格重验、播放会话存在，但HOME subject→published pointer映射仍是Demo绑定，生产HOME→WATCH入口未闭合。三项E2E均无法验证。矩阵更新为V4.14，提交`6e99de369db5f953142334e21e92ad4b53cb5559`，Blob `3ba793a4ec7f702939ab976e85d1372db0089c47`。累计201/308，待107；HOM-001—HOM-012已审12/16，下一批HOM-013—HOM-015。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.40 / 2026-12-13，HOME发现世界第三批HOM-007—HOM-009连续审计回写）：对推荐内容发现、附近线索发现、当下生活切入完成FE/BE/DATA/E2E逐项审计。HOM-007确认Demo卡片连接线索与G5内容投影底座存在，但无Live用户上下文推荐服务/依据/排序；HOM-008仅有Demo fixture connections生成的“附近线索”浮层，未发现位置上下文/空间范围/证据联合查询Live服务，严格区分策展关系线索与地理邻近；HOM-009确认L5 world_projection.present_connections、agent_context/story_seed及G5只读检索底座可承载当下联系，但HOME Live feed未消费逐卡内容，缺真实旅行/街区/饮食/日常生活策展内容。三项E2E均无法验证。矩阵更新为V4.13，提交`1b51e0615f62fbd92f1ca1f301ee736508df6309`，Blob `ef55fed9bffdc3da4626337ea3a6483f9adee54a`。累计198/308，待110；HOM-001—HOM-009已审9/16，下一批HOM-010—HOM-012。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.39 / 2026-12-13，HOME发现世界第二批HOM-004—HOM-006连续审计回写）：对主题/作品卡片浏览、多视图浏览、多尺度内容组织完成FE/BE/DATA/E2E逐项审计。三项总判断均为部分实现；E2E均无法验证。HOM-004确认卡片识别/焦点/交接字段在Demo结构存在，但Live卡片数组为空，G5摘要未映射成`HomeCardViewModel`；HOM-005确认七视角Dock与G5分视角读取定义存在，但目前只是专题筛选与叙事视角，缺真实Live卡片及不同知识组织视图；HOM-006确认多尺度错落卡片与HOME→EXP typed refs交接在Demo实现，EXP可按对象切换Surface，但生产逐卡层级关联和宏观→地方→对象→事件递进链缺失。三项E2E均无法验证，相关旅程测试明确在Demo模式运行。矩阵更新为V4.12，提交`051ee3e708dd22816eb2b8002d575008bb99ca2c`，Blob `f9e19f61d43036cae130a4b80cf03242e397fe80`。累计195/308，待113；HOM-001—HOM-006已审6/16，下一批HOM-007—HOM-009。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.38 / 2026-12-13，HOME发现世界首批HOM-001—HOM-003连续审计回写）：对产品价值表达、策展式知识世界入口、多主题内容发现完成FE/BE/DATA/E2E逐项审计。三项总判断均为部分实现；E2E均无法验证。HOM-001确认HOME产品价值文案与六专题视角存在，但核心内容主要是静态文案/Demo卡片，Live合格内容为空；HOM-002确认连续策展漫游舞台、七视角Dock、27项Demo卡片与G5读取Action存在，但Live摘要当前被`HomeDiscoveryStage`明确置为空卡片集；HOM-003确认六专题topicKey及G5分视角读取逻辑存在，但无真实Live逐卡内容、跨主题覆盖与推荐依据回执。矩阵更新为V4.11，提交`b7e299bc83240a8aab72342811e8b5ea1d5f1c1a`，Blob `d46e184a57d8d03bf73d347233230dfe1492d87e`。累计192/308，待116；HOM-001—HOM-003已审3/16，下一批HOM-004—HOM-006。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.37 / 2026-12-13，GL全局底座第六批GL-016—GL-018连续审计回写）：对全局回退与返回锚点、统一消息与操作反馈、无障碍与交互可达完成FE/BE/DATA/E2E逐项审计。GL-016确认六工作面Adapter返回锚点、typed refs、WATCH安全return path及EXP/WATCH局部来源恢复存在，但Host跨面交接明确为Demo结构，Live未接Runtime，完整view/card/scroll恢复缺失；GL-017确认工作面局部状态、结构化API错误、ExecutionReceipt/通知等存在，但缺统一消息/操作反馈服务与跨域状态事件模型，Host Live仍未接Runtime；GL-018确认全局focus-visible、reduced-motion、Escape焦点恢复、移动端aria语义与safe-area存在，但字体放大/完整辅助技术覆盖及实际运行验证不足。三项E2E均无法验证。矩阵更新为V4.10，提交`17e3ae11bcb411417e3f7e81a5bcc2293becb6ef`，Blob `fc0b07ecfb2adfd8d2ea2713c1c641b2e0b54d15`。累计189/308，待119；GL全域18/18已完成，下一批HOM-001—HOM-003。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.36 / 2026-12-13，GL全局底座第五批GL-013—GL-015连续审计回写）：对个人等级与申请、身份与角色上下文、授权状态可见完成FE/BE/DATA/E2E逐项审计。GL-013未发现个人等级/下一等级/等级申请的FE、BE或DATA实现，严格判未实现，不以业务角色、Principal状态或Grant状态替代等级；GL-014确认`public.users.roles`、`identity.principals`、PersonalDataGrant分离建模并在Personal Space局部呈现，但缺用户等级、独立Owner身份类别及全工作面统一上下文；GL-015确认Personal Space可查看部分个人/项目授权状态与范围，Grant申请/撤回/审计数据链存在，但激活端点保持GRANT_ACTIVATION_HOLD，生产迁移/配置未核实，授权解释未统一覆盖全工作面。三项E2E均无法验证。矩阵更新为V4.9，提交`bbfc0f210fee3fcdb983a9e4a5b7a41aef00376e`，Blob `9a3f00d8f1be5a5d4c36cb376408be414405534c`。累计186/308，待122；GL-001—GL-015已审15/18，下一批GL-016—GL-018。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.35 / 2026-12-13，GL全局底座第四批GL-010—GL-012连续审计回写）：对账户入口与身份摘要、注册与登录入口、账户退出完成FE/BE/DATA/E2E逐项审计。三项总判断均为部分实现；E2E均无法验证。GL-010确认账户菜单显示email/用户名及角色，`/api/session/me`重新读取当前用户状态与角色，但未展示账户状态/用户等级；GL-011确认登录/注册表单与API、用户表及HttpOnly会话签发存在，但注册模式由环境变量控制，invite模式下UI未提供邀请码输入；GL-012确认退出后清Cookie/客户端状态，服务端Token撤销依赖`MOHEN_REVOCABLE_SESSIONS_ENABLED`及候选撤销迁移是否启用，未核实生产状态。矩阵更新为V4.8，提交`22c282bd5097d536eeb908cc882dfe3a51a39220`，Blob `350ac05caf4efaddd550a7dd5e2806eaf445a1bd`。累计183/308，待125；GL-001—GL-012已审12/18，下一批GL-013—GL-015。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.34 / 2026-12-13，GL全局底座第三批GL-007—GL-009连续审计回写）：对全局通知入口、通知已读管理、通知异常恢复完成FE/BE/DATA/E2E逐项审计。三项总判断均为部分实现；E2E均无法验证。GL-007确认全局通知面板、未读数、当前Principal隔离读取及`notifications`表/RLS存在，但生产通知事件源目前主要是Studio execution_receipt触发器，未证明全域事件覆盖；GL-008确认单条/全部已读FE/BE/DATA链与Owner隔离实现，API支持分页但GlobalNav未消费cursor；GL-009确认401/503错误区分与重新打开重试路径存在，但无明确重试按钮、故障诊断与故障恢复E2E证据。矩阵更新为V4.7，提交`676bfae987bdf07f9a72b6f20db8557a38248e15`，Blob `ca722be07f18cb74e762404bdd8b019983185fb0`。累计180/308，待128；GL-001—GL-009已审9/18，下一批GL-010—GL-012。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.33 / 2026-12-13，GL全局底座第二批GL-004—GL-006连续审计回写）：对响应式导航、全局搜索入口、搜索反馈与恢复完成FE/BE/DATA/E2E逐项审计。三项总判断均为部分实现；E2E均无法验证。GL-004确认CSS已设置桌面/平板/手机断点，手机切换五项底栏并处理safe-area，但768—900px仍沿用桌面导航组织，缺平板专门运行验证；GL-005确认全局关键词搜索已连接`/api/search`，从G5合格L5知识投影及已发布作品读取，但无范围/过滤器选择与搜索历史；GL-006确认基本加载/结果/空结果反馈存在，但前端忽略API的`degraded`字段、不检查HTTP状态，异常会被误显示为空结果，缺明确错误/重试提示。矩阵更新为V4.6，提交`f69a0afa05eb9874e318cf4b5eb9dbe319c37a3a`，Blob `09c2b2bec6a79bc02a93cf9e27280ea299b95b10`。累计177/308，待131；GL-001—GL-006已审6/18，下一批GL-007—GL-009。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.32 / 2026-12-13，GL全局底座首批GL-001—GL-003连续审计回写）：对全局品牌与产品入口、六工作面全局导航、当前工作面识别完成FE/BE/DATA/E2E逐项审计。三项总判断均为部分实现；E2E均无法验证。GL-001确认RootLayout统一挂载品牌标识/首页入口，BE与DATA不适用，部署呈现E2E未取得运行回执；GL-002确认桌面四项主导航、移动五项底栏、Personal账户入口与角色控制Admin入口并存，身份/角色API及users角色数据存在，但导航显隐不能代替服务端授权；GL-003确认桌面/移动当前路由激活态及Host Adapter情境底座存在，当前工作面识别主要由客户端pathname派生，任务/焦点语境并非全工作面完整。矩阵更新为V4.5，提交`3c60e2b01af8567dbbbb9da3fb5111a122a62020`，Blob `e2ae28bd67e8fdd15099f98b93bb81dd817ad04c`。累计174/308，待134；GL-001—GL-003已审3/18，下一批GL-004—GL-006。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.31 / 2026-12-13，KNO知识域第三批KNO-007—KNO-009连续审计回写）：对L6运行体验记录、L7参与记录、L8活态文化新痕迹完成FE/BE/DATA/E2E逐项审计。三项总判断均为部分实现；E2E均无法验证。KNO-007已有EXP/WATCH局部会话与播放进度API/数据，但体验Runtime本身是零DB纯状态机，缺统一Agent编排、操作Trace与replan历史持久化；KNO-008仅有参与事件规范化纯函数，缺Live入口、同意服务、写入API和Participation持久化模型；KNO-009仅有consent门控的参与事件→living trace→D01来源线索转换函数，缺Live提交、持久化、撤回/权利治理和D00/D01真实回流，L5—L8合同仍标注DESIGN_TARGET_NOT_APPLIED。矩阵更新为V4.4，提交`8099f5bbc4968fb47f6917e0d5954a02e57e9f74`，Blob `cb43baa9f681034bca5f3b7cea6e6bfef0d4982d`。累计171/308，待137；KNO-001—KNO-009已审9/26，下一能力域GL-001—GL-003。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.30 / 2026-12-13，KNO知识域第二批KNO-004—KNO-006连续审计回写）：对L3历史世界建构、L4人文发现与解释、L5可信发布分面完成FE/BE/DATA/E2E逐项审计。三项总判断均为部分实现；E2E均无法验证。关键结论：D03/D04数据模型、Adapter/Executor与G3/G4独立资格门存在，但源码明确W01—W10世界抽取、A01—A12人文推理的N01—N06 AI作业尚未实现，缺少相应前端工作台；D05目前只确定性产出P02 world_projection，P03地图时间轴与P06证据指针明确HOLD，L5多分面未完成。矩阵更新为V4.3，提交`c96e8e379c5c680c0b2cc516c2f13f69a55d79f9`，Blob `77df31ae906d36a1409d134368822765ed214cc5`。累计168/308，待140；KNO-001—KNO-006已审6/26，下一批KNO-007—KNO-009。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.29 / 2026-12-13，KNO知识域第一批KNO-001—KNO-003连续审计回写）：对L0来源与原始资产、L1载体技术读取、L2材料理解与证据观察完成FE/BE/DATA/E2E逐项审计。三项总判断均为部分实现；E2E均无法验证。确认私有原件、来源版本/权利绑定、SHA256、D00取得账、C01文本/C02扫描页精确读取、D02 H05观察、C04视觉观察及read_unit→evidence桥接均有工程底座；但上传/私有Worker受环境开关和独立身份授权约束，Provider/载体覆盖、前端完整证据呈现、G1/G2资格和生产运行证据未闭合。矩阵更新为V4.2，提交`5971f143bed8d3722efe9187ab2734c5504914f7`，Blob `84584fcdf28829be5c28bcdf3261075aa11ca567`。累计165/308，待审143；KNO-001—KNO-003已审3/26，下一批KNO-004—KNO-006。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.28 / 2026-12-13，MoHen Host第六批MOH-017—MOH-020连续审计回写，MOH域收口）：对MOH-017对话历史连续性、MOH-018失败与不可执行说明、MOH-019 Host与工作面状态协调、MOH-020用户采纳/忽略建议完成FE/BE/DATA/E2E逐项审计，MOH 20/20全部完成。四项总判断均为部分实现；E2E均无法验证。确认Demo仅支持当前Tab消息/交接恢复，Live Host无对话历史；Live HOLD提示诚实但失败/阻塞解释不足；六Adapter无任务状态订阅，Live工作面任务未与Host同步；Demo建议采纳可在EXP生成待确认候选，忽略仅内存抑制，Live决策未接通。矩阵更新为V4.1，提交`ad435e48934153dd0da37bb1f3bec10c038b9f9e`，Blob `d35a4a079929455d71a1e39f29fcf8be03123fe2`。累计162/308，待审146；MOH 20/20完成，下一能力域KNO-001。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.27 / 2026-12-13，MoHen Host第五批MOH-014—MOH-016连续审计回写）：对MOH-014上下文恢复、MOH-015用户信号与Agent信号、MOH-016自动提示与轻提示完成FE/BE/DATA/E2E逐项审计。三项总判断均为部分实现；E2E均无法验证。确认上下文恢复目前仅为Demo交接记录恢复并按path返回，未恢复完整视图锚点或验证失效/撤权；消息模型只在Demo区分user/mohen与simulated，缺Live来源/系统信号审计；自动轻提示仅由Demo Fixture触发，忽略/偏好未持久化，Live提示未接通。矩阵更新为V4.0，提交`0c8d37672e016e89ff89da1c36751ff21b8259c3`，Blob `6fcc7b40b48d9a783a913c9ff35d4546c7e75f55`。累计158/308，待审150；MOH-001—MOH-016已审16/20，下一批MOH-017—MOH-020。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.26 / 2026-12-13，MoHen Host第四批MOH-011—MOH-013连续审计回写）：对MOH-011建议与用户确认、MOH-012受授权动作执行、MOH-013跨面上下文交接完成FE/BE/DATA/E2E逐项审计。三项总判断均为部分实现；E2E均无法验证。确认建议/确认/拒绝、任务回执和ContextEnvelope主要由DemoMohenAdapter驱动；M5既有执行基础与Receipt类型存在，但Host Live未接入真实授权动作，所有Adapter允许动作仍为空；Live requestHandoff不执行，Demo交接只存sessionStorage且sourceRefs/evidenceRefs为空。矩阵更新为V3.9，提交`01ccff06a99194afe5efa4be17e0e998bcd90528`，Blob `fecfab0acaf9a3ef278d1f71735224f4e89938dd`。累计155/308，待审153；MOH-001—MOH-013已审13/20，下一批MOH-014—MOH-016。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.25 / 2026-12-13，MoHen Host第三批MOH-009—MOH-010连续审计回写）：对MOH-009焦点对象识别、MOH-010用户意图理解完成FE/BE/DATA/E2E逐项审计。两项总判断均为部分实现；E2E均无法验证。确认多个工作面可提供有限焦点TypedRef，但Personal无焦点对象、Admin仅传选中作品任务，且未见服务端统一解析/重新鉴权/修订校验；既有/api/mohen/ask及Agent Runtime拥有L0/可选LLM意图理解链，但全局Host Live输入明确不发送、不调用该接口，Demo只作模拟。矩阵更新为V3.8，提交`41cb8bd9985ff1b2b615bf9c70fdec180f1e4189`，Blob `7c378b4a070c973e5601a82005a356f47c51ea69`。累计152/308，待审156；MOH-001—MOH-010已审10/20，下一批MOH-011—MOH-013。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.24 / 2026-12-13，MoHen Host第二批MOH-006—MOH-008连续审计回写）：对MOH-006情境感知、MOH-007情境摘要、MOH-008工作面Adapter完成FE/BE/DATA/E2E逐项审计。三项总判断均为部分实现；E2E均无法验证。确认六工作面均存在V2 Adapter注册和客户端最小情境读取，但Personal无焦点对象引用、Admin只传有限选中对象；ContextSummary仅展示工作面标签/TypedRef/intent，并非Agent生成的完整情境理解；六个Adapter的getAllowedActions均为空、subscribeTaskState均为空退订函数，真实Runtime事件/动作接线未闭合。矩阵更新为V3.7，提交`59f7edd1f79ae424731568f23c1776097e2c39b4`，Blob `eb0ec66d5e9d39fa7402d3e17df25061619a5494`。累计150/308，待审158；MOH-001—MOH-008已审8/20，下一批MOH-009—MOH-010。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.23 / 2026-12-13，MoHen Host首批MOH-001—MOH-005连续审计回写）：依据当前main源码、Host状态/Adapter合同、STC-01交付报告及对应测试定义，对MOH-001全局在场、MOH-002全局对话面板、MOH-003面板形态控制、MOH-004面板尺寸调整、MOH-005静音与提示偏好完成FE/BE/DATA/E2E逐项审计。五项总判断均为部分实现；E2E五项均无法验证（测试定义不等于本轮测试执行回执）。确认全局唯一Host根布局挂载、浮动/并列控制与桌面宽度调整源码存在；Live对话未接入真实Runtime/Provider，Demo消息仅为sessionStorage模拟；提示静音/自动提示只影响轻提示状态，未见声音能力或偏好持久化。矩阵更新为V3.6，提交`a1f343d19ce4c07a1e7e4f4f9ee46dd6bb872394`，Blob `9690150d00a857bf93b5075aeedcd7a7a9f26530`。累计147/308，待审161；STD 64/64、WAT 21/21、PER 25/25、ADM 32/32、MOH 5/20完成；下一批MOH-006—MOH-010。仅回写审计矩阵与本PLAN，不修改应用代码、数据库、Migration、权限、Runtime、生产配置或部署。
本版更新（V2.22 / 2026-12-13，ADMIN能力域ADM-029—ADM-032收口）：对ADM-029四类治理队列分流、ADM-030单人Owner多角色隔离、ADM-031运营审核与知识Gate分离、ADM-032风险阻断与复核入口完成FE/BE/DATA/E2E逐项审计，Admin能力域32/32全部完成。ADM-029/030/032总判断部分实现；ADM-031 FE/BE/DATA已实现、总判断部分实现；四项E2E均无法验证。四类队列结构和部分真实源表投影存在，但Agent task-bound事件/执行接续HOLD；Session角色和Reviewer/Operator/Gate职责分离存在，但Principal多角色映射与上下文审计不足；作品运营审核与G0—G5知识Gate在FE/BE/DATA层分离；风险阻断、失效事件和部分复审投影存在，统一风险案例/申诉复核闭环不足。保留各域源表、Session/Principal、EditorialDecision/GateAudit/PublishedPointer和Invalidation真源；后续按差异ADAPT，不把运营审核等同知识Gate。唯一矩阵更新为V3.5，提交`1eed0504c3ede3be62abacfb5af56b2ce9d06061`，Blob `a4c41c5b2a096adb44265e73cd94aabe84e735d6`。本批仅修改审计矩阵与计划文档，不修改应用代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署。累计142/308，待审计166；STD 64/64、WAT 21/21、PER 25/25、ADM 32/32完成；下一能力域按清单原序进入MoHen Host（MOH-001）。

本版修订（V2.21 / 2026-12-13，计划进度统计口径校准）：复核发现V2.20写入后，计划底部汇总仍残留V3.2/130项时期的旧统计，且V2.19历史批次累计数被上一轮全局替换误改。本版恢复V2.19历史记录为134/308、ADM已审24/32、下一项ADM-025；将当前汇总统一校准为矩阵V3.4、138/308、待审170、ADM已审28/32、下一项ADM-029，并将E2E无法验证计数校准为138。唯一矩阵未变，仍为V3.4，Blob `90db5102989421d99866e4d1e80f353778d0b3a9`。

本版更新（V2.20 / 2026-12-13，ADMIN能力域ADM-025—ADM-028连续审计回写）：对ADM-025治理记录、ADM-026平台运行观察、ADM-027异常诊断与恢复、ADM-028治理动作确认完成FE/BE/DATA/E2E逐项审计。四项总判断均部分实现，E2E均无法验证。治理记录已聚合治理动作、Gate/失效/访问事件、质量报告和迁移账本，但缺原始事件详情深链与对象时间线；平台运行页有配置/数据库探针/production_runs计数/迁移账本，缺逐条异常记录和全面健康探针；异常诊断/恢复尚无授权恢复执行服务；治理动作有理由、目标、权限校验、幂等和审计，但缺统一影响预览与二次确认。保留各域治理/运行/任务/失效/权限操作真源，按工作面与确认/恢复服务缺口ADAPT，不把观察记录视为恢复、不把单击提交视为完整确认。唯一矩阵更新为V3.4，提交`cd0493e15cd45cae4089976b9123af24c14576c3`，Blob `90db5102989421d99866e4d1e80f353778d0b3a9`。本批仅修改审计矩阵与计划文档，不修改应用代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署。累计142/308，待审计166；STD 64/64、WAT 21/21、PER 25/25完成；ADM已审28/32，剩余4；下一项ADM-029。

本版更新（V2.19 / 2026-12-13，ADMIN能力域ADM-021—ADM-024进度同步）：经核对当前main唯一审计矩阵V3.3，ADM-021角色与授权管理、ADM-022 Owner决策事项、ADM-023质控与治理规则、ADM-024质量问题追踪均已有逐项FE/BE/DATA/E2E审计记录。ADM-021/022/024总判断部分实现，ADM-023部分实现（FE/BE/DATA已实现）；四项E2E均无法验证。确认Membership/Grant/Invite/AccessRequest受控治理已存在但全局角色/Principal映射不完整；Owner队列投影存在但统一OwnerDecision及证据/理由/源对象回执未接通；质量规则/版本/机审范围具受控读取与变更链；Finding独立台账及人工处置/复核闭环未接通。保留现有身份授权、OwnerReview/ResearchTask/GateCandidate、QualityRule/CheckRun/QualityReport真源；按缺口ADAPT，不让Admin替代领域专业决定。矩阵V3.3，Blob `f054a26da368d7b83cd6c38f8f1dcee9d7eff24f`。本批仅同步审计计划进度，不修改应用代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署。累计134/308，待审计174；STD 64/64、WAT 21/21、PER 25/25完成；ADM已审24/32，剩余8；下一项ADM-025。

本版更新（V2.18 / 2026-12-12，ADMIN能力域ADM-017—ADM-020连续审计回写）：对ADM-017失效与依赖影响查看、ADM-018用户与权限治理、ADM-019用户详情、ADM-020等级申请处理完成FE/BE/DATA/E2E逐项审计。ADM-017/ADM-018/ADM-019部分实现，ADM-020未实现；四项E2E均无法验证。M5有依赖/来源引用、UseEvent、invalidation事件及撤权申请，但无ImpactAssessment影响闭包；Account/Principal/Membership/Grant/Invite/AccessEvent分散存在，Admin缺Principal读取与单用户聚合详情；UserLevel仅读账户字段，没有等级申请/决定流程。保留各身份/权限/依赖/失效真源，按缺失读模型与流程ADAPT。唯一矩阵更新为V3.2，提交`602fdd4ed719b7c070421b41fe34e884b7fbd809`，Blob `9e8c0d071352fb5ce3dfcccd902055144f103884`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计130/308，待审计178；STD域64/64、WAT域21/21、PER域25/25完成；ADM域已审20/32，剩余12；下一项ADM-021。

本版更新（V2.17 / 2026-12-12，ADMIN能力域ADM-013—ADM-016连续审计回写）：对ADM-013知识资产检索、ADM-014知识来源追溯、ADM-015知识关系查看、ADM-016权利与用途矩阵完成FE/BE/DATA/E2E逐项审计。四项总判断均部分实现，E2E均无法验证。知识资产检索具类型/关键词/状态基础查询，缺来源/对象/关系复合检索；来源追溯有引用摘要/部分回链但缺原件/read_unit/Evidence/Claim逐级视图；知识关系图/解释Finding链未接通；资产级rights_by_action/UseEvent存在，但Admin全局权利矩阵明确未接入。保留Source/Original/ReadUnit/Evidence/Claim/Relation/rights_by_action/UseEvent真源，按缺失读模型ADAPT，不建副本。唯一矩阵更新为V3.1，提交`5fd4ac965e6b92fd32b4fba0633e2ac6ef012901`，Blob `c37f4aaf68a7966c7f1544d83e79ef7f09ebc439`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计126/308，待审计182；STD域64/64、WAT域21/21、PER域25/25完成；ADM域已审16/32，剩余16；下一项ADM-017。

本版更新（V2.16 / 2026-12-12，ADMIN能力域ADM-009—ADM-012连续审计回写）：对ADM-009公开目录管理、ADM-010知识资产治理入口、ADM-011知识资产列表、ADM-012知识资产详情完成FE/BE/DATA/E2E逐项审计。ADM-009/ADM-010/ADM-011的FE/BE/DATA已实现，ADM-012部分实现；四项E2E均无法验证。确认公开目录管理、知识资产治理入口及多类型资产列表已接通；知识资产详情的原件/来源关系/权利矩阵/依赖影响/人工审核存档及修订回放多层仍明确PARTIAL或NOT_CONNECTED。保留各类AssetRevision/Source/Evidence/Gate/Quality真源，不用空字段宣称无关联。唯一矩阵更新为V3.0，提交`8c3034fd5580eea79266d11cec6ee42e3525029b`，Blob `ba3cabdf7bf12e1d3b0e387bc067c42b711b1e1a`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计122/308，待审计186；STD域64/64、WAT域21/21、PER域25/25完成；ADM域已审12/32，剩余20；下一项ADM-013。

本版更新（V2.15 / 2026-12-12，ADMIN能力域ADM-005—ADM-008连续审计回写）：对ADM-005作品列表、ADM-006作品审核、ADM-007作品版本比较、ADM-008发布与撤回控制完成FE/BE/DATA/E2E逐项审计。ADM-005/ADM-006总判断部分实现，ADM-007未实现，ADM-008部分实现；四项E2E均无法验证。确认Admin作品全量清单/资格状态/发布状态已接通；审核数据与formal决策函数支持CHANGES_REQUESTED，但Admin实际操作/API主要接通approve/reject；版本比较服务明确未接通；正式发布/撤回FE/BE/DATA链完整。保留WorkRevision/EditorialDecision/SubmissionSnapshot/PublishedPointer/Withdrawal真源，按Admin工作面缺口ADAPT。唯一矩阵更新为V2.9，提交`4e27936b3f3c44d47663a3e64672999d0082cb96`，Blob `aa9e957cf2f79c47cb2fa3b0052016a8a5f2b9ef`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计118/308，待审计190；STD域64/64、WAT域21/21、PER域25/25完成；ADM域已审8/32，剩余24；下一项ADM-009。

本版更新（V2.14 / 2026-12-12，ADMIN能力域ADM-001—ADM-004首批审计回写）：对ADM-001治理总览、ADM-002待治理工作队列、ADM-003任务治理与迁移轨迹、ADM-004作品治理入口完成FE/BE/DATA/E2E逐项审计。四项总判断均部分实现，E2E均无法验证；ADM-004后端与数据已实现。确认Admin已有真实治理总览、四类主队列投影、跨域Audit/Quality/Migration索引、GovernanceAction及作品提交/审核/发布/撤回链；但Owner/Agent task-bound事件、全任务迁移时间线及结构化返工入口仍不完整。保留各域源业务表、Gate/Publication/审计真源，按治理投影与工作面差异ADAPT，不复制审核/签发事实。唯一矩阵更新为V2.8，提交`ef25d730508b1a723989359bf6585ab0d57355be`，Blob `89a5da480969aaafd616dd13c61ad993b053dc3e`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计114/308，待审计194；STD域64/64、WAT域21/21、PER域25/25完成；ADM域已审4/32，剩余28；下一项ADM-005。

本版更新（V2.13 / 2026-12-12，PERSONAL能力域PER-021—PER-025收口）：对PER-021个人资料与控制、PER-022个人数据导出、PER-023个人数据删除/关系清理、PER-024个人隐私边界、PER-025跨面体验恢复完成FE/BE/DATA/E2E逐项审计。PER-021/PER-023/PER-024部分实现，PER-022/PER-025未实现；五项E2E均无法验证。确认Principal/Grant/隐私RLS与最小权限、单项个人关系软删除已有底层；个人资料/偏好编辑、数据导出、统一删除工作流及跨面体验恢复仍不完整。PER域25/25完成。保留Principal/Grant/Personal对象及各源工作面锚点真源，按个人域缺口ADAPT，不复制源业务状态。唯一矩阵更新为V2.7，提交`8cdbd40f82c3fe50ef9555e6c50ff9229d27af2f`，Blob `f2748e5ba737ffef0c41fd4aeb6579d86eaecfc1`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计110/308，待审计198；STD域64/64、WAT域21/21、PER域25/25完成；ADM域已审ADM-001—ADM-020，下一项ADM-021。

本版更新（V2.12 / 2026-12-12，PERSONAL能力域PER-017—PER-020连续审计回写）：对PER-017个人札记列表、PER-018新建与编辑札记、PER-019札记关联、PER-020札记依据查看完成FE/BE/DATA/E2E逐项审计。四项总判断均部分实现，E2E均无法验证。确认ActionNote列表/CRUD/版本校验API与数据已实现，但Live只显示最近5条、无新建编辑入口；札记可保存单个typed target_ref，但缺对象选择、多对象/精确修订关联及依据链解析回查。保留ActionNote CRUD/typed ref/Source-Evidence真源，按UI和回查接线差异ADAPT。唯一矩阵更新为V2.6，提交`5828363ca53bf11a59f23f946ae13d13085e7390`，Blob `256ce62412ea068d6ac2df6e9557b2a962dff91e`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计105/308，待审计203；STD域64/64、WAT域21/21完成；PER域已审20/25，剩余5；下一项PER-021。

本版更新（V2.11 / 2026-12-12，PERSONAL能力域PER-013—PER-016连续审计回写）：对PER-013旅程阶段与Checkpoint、PER-014旅程分叉、PER-015旅程暂停与恢复、PER-016旅程归档完成FE/BE/DATA/E2E逐项审计。四项总判断均未实现，E2E均无法验证。Live个人旅程阶段/Checkpoint、分叉、暂停/恢复、归档的入口、服务端状态机和持久化对象均未接入；Demo JourneyPanel本地状态操作不作为生产能力证据。保留EXP/Studio各自Checkpoint与状态机，未来PersonalJourney只引用源对象，不复制或覆盖源业务记录。唯一矩阵更新为V2.5，提交`5223bf5ac8423ab9e5749b6a5dd13b725a281ab2`，Blob `09e382204ce10360c70342e82ec028785d821c14`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计101/308，待审计207；STD域64/64、WAT域21/21完成；PER域已审16/25，剩余9；下一项PER-017。

本版更新（V2.10 / 2026-12-12，PERSONAL能力域PER-009—PER-012连续审计回写，并修正WAT-012）：对PER-009恢复EXP体验、PER-010恢复WATCH体验、PER-011恢复Studio相关体验、PER-012我的旅程完成FE/BE/DATA/E2E逐项审计。PER-009/PER-010/PER-011部分实现，PER-012未实现；四项E2E均无法验证。确认EXP ExploreSession/origin_snapshot/return API、WatchSession/READ_LATER、Studio Project/Task/Revision及Personal Membership/Grant底层存在，但没有Personal统一Resume聚合/权限感知恢复入口；Live个人旅程API和数据模型未接入。另修正WAT-012：EXP已有ExploreSession来源锚点/返回API，BE/DATA改判部分实现，但Watch adapter允许动作为空、入口disabled，整体仍未实现。唯一矩阵更新为V2.4，提交`e7b8ec99ba7032123ba01917b4aa4e09dc35bade`，Blob `e723219259170d519cac6b2640908af206e03d99`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计97/308，待审计211；STD域64/64、WAT域21/21完成；PER域已审12/25，剩余13；下一项PER-013。

本版更新（V2.09 / 2026-12-12，PERSONAL能力域PER-005—PER-008连续审计回写，并修正WAT-015）：对PER-005兴趣主题整理、PER-006候选兴趣联系、PER-007确认加入兴趣、PER-008继续体验总览完成FE/BE/DATA/E2E逐项审计。PER-005/PER-006/PER-007未实现，PER-008部分实现；四项E2E均无法验证。确认Live兴趣主题/候选/确认服务均未接入，通用Tag/Assignment不能替代Interest/CandidateInterest；继续体验总览仍HOLD，虽有WatchSession与PersonalSave底层。另核对`/api/personal/saves`明确支持READ_LATER及精确typed source_ref，修正WAT-015：BE/DATA改判已实现，缺口是Watch端入口与恢复接线。唯一矩阵更新为V2.3，提交`e2c921355503bc26ac81c81efd5cbb795d423aa8`，Blob `af7b0e520b8fdde393f7723f90196574658aba73`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计93/308，待审计215；STD域64/64、WAT域21/21完成；PER域已审8/25，剩余17；下一项PER-009。

本版更新（V2.08 / 2026-12-12，PERSONAL能力域PER-001—PER-004首批审计回写）：依据唯一能力基准及当前main工程，对PER-001个人空间入口、PER-002个人空间访问门、PER-003个人概览、PER-004兴趣脉络完成FE/BE/DATA/E2E逐项审计。PER-001 FE/BE/DATA已实现；PER-002/PER-003部分实现；PER-004未实现；四项E2E均无法验证。确认PersonalSpaceWorkbench、可信Session/Principal、本人访问申请/邀请、收藏/专题集/札记/标签/授权读取已接通；兴趣/继续体验/旅程仍明确HOLD。Demo兴趣关系/时间线不作为Live实现证据，通用标签不等于正式兴趣脉络。保留M5 Principal/AccessRequest/Membership/Grant/PersonalCollection/ActionNote/Tag真源，按缺失个人域接线差异ADAPT。唯一矩阵更新为V2.2，提交`2b9f6740290e0c2419ff98fb39339a0cd39050e3`，Blob `e11028631d8f472f4e01f1b8793e971e19c6cd3d`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计89/308，待审计219；STD域64/64、WAT域21/21完成；PER域已审4/25，剩余21；下一项PER-005。

本版更新（V2.07 / 2026-12-12，WATCH能力域WAT-017—WAT-021收口）：依据唯一能力基准及当前main工程，对WAT-017保存当前位置、WAT-018进入Personal Space、WAT-019结束本次体验、WAT-020媒体缺失与权利降级、WAT-021公开作品撤权处理完成FE/BE/DATA/E2E逐项审计。五项总判断均为部分实现，E2E均无法验证。确认WatchSession进度API/数据已实现但UI未接入；Personal Space入口未接入；体验结束状态缺失；媒体端点逐次核验display权利、原件状态和哈希并拒绝非法字节，但降级原因/字幕替代不足；公开作品撤回指针移除、目录过滤及Watch逐次重验代码完整。WAT域21/21全部完成。保留M5 WatchSession/Personal对象/媒体rights/唯一published pointer/withdrawal真源，按工作面接线差异ADAPT。唯一矩阵更新为V2.1，提交`bd5b723630933f56af2b37222ece3c1efba6f13b`，Blob `88e405053fcf3094f853025feb98d20985ff0935`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计85/308，待审计223；STD域64/64、WAT域21/21完成；PER域PER-001—PER-025已全部完成；下一能力域ADM，从ADM-001开始。

本版更新（V2.06 / 2026-12-12，WATCH能力域WAT-013—WAT-016连续审计回写）：依据唯一能力基准及当前main工程，对WAT-013带版本起源锚点、WAT-014收藏作品、WAT-015稍后继续、WAT-016个人札记完成FE/BE/DATA/E2E逐项审计。WAT-013/WAT-015未实现，WAT-014/WAT-016部分实现；四项E2E均无法验证。确认Watch只输出typed work/revision ref与自身returnAnchor，EXP handoff未接通；PersonalCollection/CollectionItem及ActionNote API/数据存在，但Watch收藏、稍后继续、札记按钮明确disabled，稍后继续缺专用业务状态。保留M5 PersonalCollection/ActionNote/WatchSession真源，按Watch接线差异ADAPT，不另建个人数据表。唯一矩阵更新为V2.0，提交`9fc18d0ceb4795c5bae4d66d783dfb6200fc4f6e`，Blob `2d6457341fa1c4ca8597be6cbb6650424a6ebaa3`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计80/308，待审计228；STD域64/64完成；WAT域已审16/21，剩余5；下一项WAT-017。

本版更新（V2.05 / 2026-12-12，WATCH能力域WAT-009—WAT-012连续审计回写）：依据唯一能力基准及当前main工程，对WAT-009章节目录、WAT-010阅读进度、WAT-011作品依据查看、WAT-012作品与EXP连接完成FE/BE/DATA/E2E逐项审计。WAT-009—WAT-011总判断部分实现，WAT-012未实现；四项E2E均无法验证。确认章节轴/基础定位已接通，Owner隔离进度API和watch_sessions数据已实现但未接入Live播放器；基础出处/依据侧栏存在但公开来源/原件/Claim/Evidence回查不足；EXP↔WATCH入口明确disabled，adapter允许动作为空。保留M5 WatchSession、WorkRevision provenance、Evidence Bridge及typed work ref/returnAnchor真源，按接线差异ADAPT。唯一矩阵更新为V1.9，提交`7585d05485ce4a8d334426e91e39c1875a035966`，Blob `c515b95a2bc05e823d7958659acfae0794e0e585`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计76/308，待审计232；STD域64/64完成；WAT域已审12/21，剩余9；下一项WAT-013。

本版更新（V2.04 / 2026-12-12，WATCH能力域WAT-005—WAT-008连续审计回写）：依据唯一能力基准及当前main工程，对WAT-005沉浸式作品阅读/播放、WAT-006播放控制、WAT-007章节与片段导航、WAT-008节目时码与历史时间区分完成FE/BE/DATA/E2E逐项审计。四项总判断均为“部分实现”，E2E均为“无法验证”；WAT-006前端已实现，WAT-007/WAT-008的FE/BE/DATA均已实现。确认真实WATCH具备图文/原件/旁白章节舞台、播放暂停、章节导航和导演时码区分；音视频沉浸式播放能力不足，WatchSession进度保存/恢复API虽存在但未接入播放器。保留M5 WorkRevision媒体/节拍快照、WatchSession和发布资格重验真源，按媒体和进度接线差异ADAPT。唯一矩阵更新为V1.8，提交`79e128961205a172cd678242af3cb2aa23ee544e`，Blob `f120bf088026eb32239a6774f1dddffc6208c42c`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计72/308，待审计236；STD域64/64完成；WAT域已审8/21，剩余13；下一项WAT-009。

本版更新（V2.03 / 2026-12-12，WATCH能力域WAT-001—WAT-004首批审计回写）：依据唯一能力基准及当前main工程，对WAT-001作品世界浏览、WAT-002作品分类发现、WAT-003作品详情、WAT-004正式作品进入完成FE/BE/DATA/E2E逐项审计。WAT-001/WAT-003总判断部分实现，WAT-002未实现，WAT-004部分实现；四项E2E均无法验证。确认真实WATCH已有公开作品目录、精确修订进入、逐次资格/撤回重验；Live主题分类未接入（themes为空、Live theme固定all）；观看进度API和Personal收藏/札记服务存在但Watch UI明确禁用/未接入；作品详情的原件/Claim/Evidence回查不完整。保留M5 publication pointer/qualification/WatchSession/Personal对象真源，按接线差异ADAPT，不以Demo样例代替Live能力。唯一矩阵更新为V1.7，提交`98e0f1c9502c5d0a3fa4c91c0227165faeaab2d5`，Blob `07b986b7d34917adf0dc6ab8be3c6b8a9cb48383`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计68/308，待审计240；STD域64/64完成；WAT域已审4/21，剩余17；下一项WAT-005。

本版更新（V2.02 / 2026-12-12，Studio交付阶段STD-D05—D08四项连续审计回写，并修正STD-C11）：依据唯一能力基准及当前main工程，对STD-D05返工与补改、STD-D06交付结果回执、STD-D07发布状态与作品状态区分、STD-D08交付后继续研究完成FE/BE/DATA/E2E逐项审计。四项总判断均为“部分实现”，E2E均为“无法验证”；D06前端未实现，D06/D07后端与数据已实现，D08数据已实现。确认M5已有正式CHANGES_REQUESTED/REJECTED决定、不可变SubmissionSnapshot、EditorialDecision、PublicationSnapshot、唯一published pointer及Withdrawal；Studio缺返工补证接续、结果回执、发布状态读模型和交付后继续研究入口。另据`formal-publication-chain.ts`明确注释与ST-07/ST-09迁移核实，修正STD-C11：`publication.work_revisions`为唯一作品正文真源，`studio.work_revisions`为同revision_id的资格/发布封套，不是第二套正文；C11 FE/BE/DATA改判已实现，E2E仍无法验证。唯一矩阵更新为V1.6，提交`549f5f51155adda6801446b11036148878fd5abe`，Blob `1b58ef52db65f7338a7efe70b1e3b2f4e68ac721`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计64/308，待审计244；STD域64/64全部完成；WAT域已审21/21完成；下一能力域PER-001。

本版更新（V2.01 / 2026-12-12，Studio交付阶段STD-D01—D04四项连续审计回写）：依据唯一能力基准及当前main工程，对STD-D01交付预检、STD-D02阻断原因说明、STD-D03交付版本选择、STD-D04受控提交完成FE/BE/DATA/E2E逐项审计。四项总判断均为“部分实现”，E2E均为“无法验证”；D03的数据维度已实现。确认M5已有阶段聚合、精确修订、G4/G5资格检查、细分阻断原因码及formal受控提交/审核发布分离；Studio预检明细、阻断责任/下一步解释、多版本交付选择和统一提交回执快照尚不完整。保留M5 formal submission/G5/审核发布分离真源，不绕过门禁，按体验与回执差异ADAPT。唯一矩阵更新为V1.5，提交`df7163ca8923a7df64ab87ecf24f59cf9617a637`，Blob `0d2fe1bf0554e3f20753fd398f23102f20af8f41`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计60/308，待审计248；STD域已审60/64，剩余4；下一项STD-D05。

本版更新（V2.00 / 2026-12-12，Studio创作阶段STD-C11—C14四项连续审计回写）：依据唯一能力基准及当前main工程，对STD-C11版本保存、STD-C12版本比较、STD-C13历史版本恢复、STD-C14作品与研究资产分离完成FE/BE/DATA/E2E逐项审计。四项总判断均为“部分实现”，E2E均为“无法验证”；C13的FE/BE/DATA均已实现，C12的数据维度已实现。确认M5已有不可变作品修订/CAS、历史版本读取/差异/恢复分支，以及研究资产、作品修订、正式知识资格三类独立数据/治理边界；作品保存涉及publication与studio两套修订对象，统一指针/一致性未证实；版本比较目前偏正文差异，Studio资产列表投影仍未接通。保留M5 WorkRevision/资产/资格真源，先核清双修订路径，不重建版本或资产系统。唯一矩阵更新为V1.4，提交`2bb66a37cb7303f37cfa2255a7506f3b15da8deb`，Blob `03ed51a7ce6ad33ad6cf1d10b511635a4e9d8816`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计56/308，待审计252；STD域已审56/64，剩余8；下一项STD-D01。

本版更新（V1.99 / 2026-12-12，Studio创作阶段STD-C07—C10四项连续审计回写）：依据唯一能力基准及当前main工程，对STD-C07作品结构编辑、STD-C08局部定向修改、STD-C09修改差异呈现、STD-C10修改方案采纳或拒绝完成FE/BE/DATA/E2E逐项审计。四项总判断均为“部分实现”，E2E均为“无法验证”；C09的FE/BE/DATA均判定已实现。确认M5已有节拍重排API、beat级patch/CAS、不可变WorkRevision、版本历史/差异/恢复分支；Studio缺结构/局部编辑入口，修改accept仅返回无状态kept回执，暂缓/调整/拒绝理由及决策持久化不足。保留M5 WorkRevision/CAS/fork真源，按工作台和决策留痕差异ADAPT，不重建版本系统。唯一矩阵更新为V1.3，提交`01151f3003d4de4dfd03e37a0f9ce2a1736c2152`，Blob `5ab89baf028e1ae7b9ae8c4eb3dc88b2a39f84f7`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计52/308，待审计256；STD域已审52/64，剩余12；下一项STD-C11。

本版更新（V1.98 / 2026-12-12，Studio创作阶段STD-C03—C06四项连续审计回写）：依据唯一能力基准及当前main工程，对STD-C03 H2导演判断、STD-C04 H3联合节拍、STD-C05视觉叙事舞台、STD-C06素材选择与权利约束完成FE/BE/DATA/E2E逐项审计。四项总判断均为“部分实现”，E2E均为“无法验证”；C06后端正式素材选择判定未实现，媒体选择API明确返回HOLD。确认M5已有H2 D1-D7取舍提示、H3节拍生成/来源引用校验、作品修订与WorldProjection依赖、故事结构/视觉风格/旁白/音乐面板及素材权利快照字段；完整视觉舞台和正式素材选择/精确权利绑定未接通。保留M5导演/节拍/WorkRevision/素材权利真源，按差异ADAPT，不重建。唯一矩阵更新为V1.2，提交`637c55d100d88730440aad661bef7aaceba59978`，Blob `2d022a84e4ead31287c23a2dad27597dbaa64b4a`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计48/308，待审计260；STD域已审48/64，剩余16；下一项STD-C07。

本版更新（V1.97 / 2026-12-12，Studio认识收口与创作阶段STD-I09—I10、STD-C01—C02四项连续审计回写）：依据唯一能力基准及当前main工程，对STD-I09认识方向选择、STD-I10认识成果与证据回查、STD-C01导演方案生成、STD-C02导演方案比较完成FE/BE/DATA/E2E逐项审计。四项总判断均为“部分实现”，E2E均为“无法验证”。确认M5已有受控DirectorPlan选择、ClaimRevision—Evidence—read_unit—原件来源回查底座、受控H1/H2生成及A/B双方案持久化；Studio认识成果回查链未接通，比较缺独立维度/决策留痕，真实Provider端到端成功尚无本轮运行回执。保留M5 Director/Dispatcher/Claim/Evidence真源，按接续差异ADAPT，不重建创作引擎。唯一矩阵更新为V1.1，提交`b7fa99fe37aed06b2c53866a9c28a0b16b1366a3`，Blob `9f158d9c0e68346dc2bf19057afde7a4da437677`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计44/308，待审计264；STD域已审44/64，剩余20；下一项STD-C03。

本版更新（V1.96 / 2026-12-12，Studio认识阶段STD-I05—I08四项连续审计回写）：依据唯一能力基准及当前main工程，对STD-I05多种解释比较、STD-I06五母题认知线索、STD-I07当下生活联系、STD-I08未决问题与不确定性完成FE/BE/DATA/E2E逐项审计。四项总判断均为“部分实现”，E2E均为“无法验证”。确认M5已有H1/H2 A/B导演方案、H1 Finding/motif字段、humanistic_insight/spacetime_candidate/relation_hypothesis资产类型、研究缺口/资格HOLD/Checkpoint/事件；但导演方向不等于替代历史解释比较，五母题、历史—当下生活关联和未决问题尚未形成逐项证据化、可追溯且可裁决的Studio工作流。保留M5 H1/H2/Finding/Claim/Evidence/资产及研究任务真源，按接续差异ADAPT，不重建。唯一矩阵更新为V1.0，提交`c036d014650243780a90df51413dae27c686a1b9`，Blob `6980665e433cc8e093a4a176160397dd7c06ef75`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计40/308，待审计268；STD域已审40/64，剩余24；下一项STD-I09。

本版更新（V1.95 / 2026-12-12，Studio认识阶段STD-I01—I04四项连续审计回写）：依据唯一能力基准及当前main工程，对STD-I01当前认识总览、STD-I02历史事实与解释区分、STD-I03关系与变化梳理、STD-I04时空演变分析完成FE/BE/DATA/E2E逐项审计。四项总判断均为“部分实现”，E2E均为“无法验证”；I04的Studio前端入口判定未实现，其余三项前端部分实现。确认M5已有DirectorPlan/Finding、ClaimRevision/Evidence、RelationClaim及历史空间证据/空间适用性投影基础；Studio持久化Claim读取、事实/解释分类投影、关系变化视图、纵向演变/跨地域/同时代比较尚未形成完整接续。保留M5 World/Claim/Relation/Evidence/空间证据真源，按工作台接线和体验差异ADAPT，不重建知识/时空底座。唯一矩阵更新为V0.9，提交`a5b609a741ae8b97a95db319b311f61bcc2f3ac8`，Blob `5f74a4d0952c827086afaf65d0413f9c9ec510a0`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计36/308，待审计272；STD域已审36/64，剩余28；下一项STD-I05。

本版更新（V1.94 / 2026-12-12，Studio研究阶段STD-R13—STD-R16四项连续审计回写）：依据唯一能力基准及当前main工程，对STD-R13研究资料与权利查看、STD-R14研究缺口识别、STD-R15研究暂停/继续/补证、STD-R16研究成果保存完成FE/BE/DATA/E2E逐项审计。四项总判断均为“部分实现”，E2E均为“无法验证”。确认M5已有G0-G4用途资格复核、rights-by-action消费判定、材料评分与缺口诊断、HOLD/Checkpoint/事件/CAS预算受控续跑、不可变研究委托及13类资产修订Repository；Studio仍缺统一权利限制视图、结构化缺口/补证闭环、全阶段补证状态机及研究结果成果资产归档/下游引用体验。保留M5来源/资格/消费、研究任务/续跑、资产版本真源，按界面和接续差异ADAPT，不重建M5。唯一矩阵更新为V0.8，提交`60b75b1ed976079a183fb0f397929be4078db73e`，Blob `f2129aa00842b95189281f38fe12f3448e4e040d`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计32/308，待审计276；STD域已审32/64，剩余32；下一项STD-I01。

本版更新（V1.93 / 2026-12-12，Studio研究阶段STD-R07—STD-R12六项连续审计回写）：依据唯一能力基准及当前main工程，对STD-R07来源资料登记、STD-R08原件与读取定位、STD-R09证据追溯、STD-R10研究观察与笔记、STD-R11证据与反证对照、STD-R12研究资产分类查看完成FE/BE/DATA/E2E逐项审计。六项总判断均为“部分实现”，E2E均为“无法验证”。关键发现：已接入Commons/上海图书馆的来源获取、原件私有保存及来源/版本/Raw绑定和受控登记回读，但通用上传仍可能UNBOUND，来源渠道与权利完整性不能由原件保存推定；文本UTF-8字节定位和扫描页号定位底层存在，Studio研究界面尚无完整原件阅读/区域定位体验；字节核验read_unit与evidence/claim_revision支持、反驳、语境化关联已存在，但Studio未形成从具体结论回到原件位置的完整可操作链；阅读服务可自动保存不可变reading_note，但未证实接入Studio主研究流程且缺人工观察/札记编辑入口；底层supports/contradicts/contextualizes关系已持久化，工作台仍只呈现缺口提示，未形成逐主张证据反证对照；13类资产Schema及分类查询API已存在，但Studio抽屉明确未接入资产列表投影。保留M5来源/原件/读取/证据桥/Claim/Evidence/资产Repository与既有规范对象真源，按界面与调用链差异ADAPT，不重建M5。唯一矩阵更新为V0.7，提交`9ab0c7900fec4aa805a6a7c08b75e44c1df32494`，Blob `85e3cfea62196248991c0ba88e813205c9c4cbc8`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计28/308，待审计280；STD域已审28/64，剩余36；下一项STD-R13。

本版更新（V1.92 / 2026-12-12，Studio研究阶段STD-R01—STD-R06六项连续审计回写）：依据唯一能力基准及当前main工程，对STD-R01既有知识检索、STD-R02项目授权研究读取、STD-R03外部来源发现、STD-R04研究计划与任务拆解、STD-R05内外Agent协作、STD-R06研究任务状态管理完成FE/BE/DATA/E2E逐项审计。六项总判断均为“部分实现”，E2E均为“无法验证”。关键发现：G5合格知识与项目G0-G4检索已存在，但跨Project共享L0-L4覆盖未验证；Owner项目私有L0-L4读取及L5资格读取已接入研究链，但候选资格与覆盖/截断仍有限；多渠道来源发现已有运行代码，search_trace未写入任务/D00账本的完整证据不足，Y04聚合目录回溯未接；研究计划已有五节点依赖DAG、不可变计划资产及委托记录，但明确零预算、execution_authorized=false、HOLD，不能视为已执行；委托/Provider/执行控制基础存在，但真实内外Agent协作和候选回包未验证；研究任务状态/checkpoint/events/预算与受控续跑已实现基础能力，但缺真实成功研究全生命周期E2E证据。保留M5知识检索、项目读取、来源、计划、委托、执行控制及任务真源，按差异ADAPT，不重建M5。唯一矩阵更新为V0.6，提交`4c2d7720ced2ea1f90f5a2bbf1ae065a1b76a048`，Blob `091a98f42832886d7877b759414d59de5318dfa4`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计22/308，待审计286；下一项STD-R07。

版本：V1.91

本版更新（V1.91 / 2026-12-12，Studio委托阶段STD-B02—STD-B06五项连续审计回写）：依据唯一能力基准及当前main工程，对STD-B02委托澄清、STD-B03来源与材料指定、STD-B04成本与范围约束、STD-B05委托保存与修订、STD-B06委托确认与启动完成FE/BE/DATA/E2E逐项审计。五项总判断均为“部分实现”，E2E均为“无法验证”：B02已有澄清结果和追加追问API，但Studio未接入该API且多轮消息留痕不完整；B03已有来源候选选择、来源获取、私有原件与登记分段能力，但上传开关/Storage及生产迁移激活未获运行证据；B04已有项目scope与内部16-credit预算账本，但缺少用户可填写确认的范围/成本/时间约束；B05已有不可变research_brief及通用CAS修订存储机制，但缺少工作台委托修订流程；B06首次提交会保存brief并触发研究，但确认与启动合并，未见独立U0确认版本回执。保留M5研究、来源、资产、预算和任务引擎，按各项差异ADAPT，不重建M5。唯一矩阵更新为V0.5，提交`9ee2f387dcd891d955674ae4b3b41d6afb0391b0`，Blob `929ce937dd312a1384f19b9d1b1d49ff25af10ac`。本批无代码、Migration、数据库、RLS/GRANT、Storage、Runtime、生产配置或部署修改。完成累计16/308，待审计292；下一项STD-R01。

本版补记（2026-12-12，审计基准来源元数据核对）：当前main读取的能力清单Blob为`e804c27136bc7e4c394e6b2800116c0a9ee06fcf`，正文§1.1内嵌的“当前main HEAD”仍记为历史值`a27858620a269b2beaee1b859afd71dbcfddf04d`，与本轮续审开始时main HEAD `8c5091c682794735a75f5ddb8097ddbf84472c73`不同；该差异属于清单来源元数据陈旧，不改变本轮实际读取的清单内容与Blob身份。STD域后续54项原始ID按委托B、研究R、认识I、创作C、交付D分阶段编号，不存在连续形式的STD-011—STD-064；审计按矩阵行顺序计数并保留原始ID。

本版更新（V1.89 / 2026-12-12，Studio第11项结构化委托审计回写）：唯一矩阵更新为V0.4，完成STD-B01（Studio能力顺序第11项）FE/BE/DATA/E2E逐项审计；总判断部分实现，FE/BE/DATA均部分实现，E2E无法验证。确认现有M5项目、研究任务与不可变research_brief资产链存在，但委托入口仍为单一文本，topic固定generic，audience为空且purpose固定，尚未覆盖结构化题材/意图/受众/范围/成果字段。处置建议KEEP既有M5项目/任务/资产真源，ADAPT委托输入与brief schema，不重建研究引擎。矩阵提交`2c304822161b32d61b23e349f78ba656ca047dbf`，回读Blob `e5874b56238c399e7c0b65c2b6b01b16ddc647a9`。能力基准及矩阵原始编号实际采用STD-B01等分阶段ID；本计划所称第11项按原始ID记载，不另造STD-011编号。下一项为STD-B02。

本版更新（V1.87 / 2026-12-12，308项能力工程差异审计首批回写）：唯一矩阵更新为V0.2，已逐项完成STD-001—STD-004共4项；四项FE/BE/DATA均按能力适用性给出判断，E2E均标记无法验证（缺生产登录态运行回执/测试执行日志），因此总判断为部分实现，不宣称真实端到端闭环通过。矩阵提交`f34ed238eb5cd40fc14dcf8e2a601dcc066dbf6d`，回读Blob `aa751ccd795cbff9bbc4242b1ce851256f98cc07`。下一批从STD-005开始。

本版更新（V1.86 / 2026-12-12，308项全平台能力工程差异审计分步实施方案）：新增§18.9，明确第一步308项能力与现有工程逐项差异审计、第二步依据差异反向审查B3施工图充分性、第三步仅对确有缺失/冲突的设计依据定点补充并独立复核；明确只读审计边界、分批提交GitHub与上下文交接规则、进度统计口径及Owner授权门。本版不修改B3、应用工程、数据库、权限、Storage、Runtime、生产配置或部署。

本版更新（V1.85 / 2026-12-12，STC-06第一阶段完整真实运行能力补充盘点结果回读与基线字段校准）：保留2026-12-11原40项Mapping盘点完成记录，新增129项独立能力记录及R4/代码/API/生产Schema/运行证据反向核查；新增《全平台完整真实运行能力总清单》V1.0、《第一阶段补充盘点与原报告差异说明》V1.0、《完整真实运行能力覆盖与证据审查报告》V1.0。新清单状态为0 PASS、85 PARTIAL、14 FAIL、10 HOLD、20 NOT_VERIFIED；残余无法验证区域明确列出，不宣称已证明绝无遗漏。第二步B3施工图充分性审查仍为NOT_STARTED。本版不修改B3、应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、生产配置或部署。

本版更新（V1.83 / 2026-12-11，STC-06第一阶段未施工能力总盘点完成）：新增§18.7及唯一盘点结果报告引用，确认六个工作面、全局MoHen、M5真实生产链、C-01—C-06跨面连接及40项Mapping均已纳入状态盘点；第二步B3施工图充分性检查保持NOT_STARTED，须待Owner另行指令。本版仅登记盘点结果，不修改B3施工图、应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、生产配置或部署。

本版更新（V1.81 / 2026-12-11，STC-06技术合同收口）：将STC-06唯一B3输入更新至V1.23；新增B3 §11.6.14 Admin四队列真实API接续、§11.7.10 Personal P-03服务缺口边界、§13.5.1十一张RLS关闭表逐表目标权限合同、§13.6.1唯一Host到M5真实任务链接线合同、§18.6 STC-06最终集成准出门。明确packages/agent-runtime与experience-engine不是M5生产任务引擎；禁止将现有宽泛Policy原样启用；前序STC责任、安全授权、备份/还原、真实浏览器与Owner签收条件不变。仅更新唯一施工依据和引用，不修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime或部署，不新增STC节点、Mapping或任务关系。

本版更新（V1.82 / 2026-12-11，MAB-STC04-P03-LOCAL-CONTRACT-CLOSE-01）：将唯一B3施工图更新至V1.24，新增§11.7.11 P-03本地施工级技术合同，明确兴趣主题/候选/关系、Resume索引、Journey聚合、追加事件、复用现有Principal/Grant/typed-ref/write_receipts、资源级API、源Checkpoint适配器、RLS目标、幂等/CAS、异常和本地验收。STC-04原有责任不变；STC-06只消费其最终交付，不接管P-03开发。仅修订PLAN/B3施工依据，不修改代码、数据库、Migration、RLS/GRANT、Storage、Runtime、生产环境或部署，不新增STC节点/Mapping。

本版更新（V1.80 / 2026-12-11，STC-06施工依据证据刷新）：将STC-06唯一输入指针更新至B3 V1.22；B3 §13.3—§13.6、§13.9、§14、§18.5已依据当前main代码、生产Supabase只读Schema/权限/数据、CI和Vercel部署记录定点刷新，40项Mapping保留原编号并逐项记录原状态/当前状态/证据/差距/责任。明确Personal G1—G3及Admin治理真实Schema/API已存在、EXP事件持久化缺口、WATCH API/Schema不匹配、11张RLS关闭表与public会话表Policy/GRANT事实、迁移账本差异、六工作面Adapter声明与Host Live Runtime未接线。仅同步施工依据权威指针和当前证据，不改变STC-00—STC-06、M5—M8、40项Mapping ID、R-01—R-13、既有批次责任/依赖/授权边界；不修改应用代码、生产数据库、Migration、RLS/GRANT、Storage、Runtime或部署，不新增计划节点。

本版更新（V1.79 / 2026-12-11，STC-06唯一输入指针校准）：将STC-06唯一输入从B3 V1.18 / PLAN V1.76校准至当前main上的B3 V1.21 / PLAN V1.79；纳入B3 V1.20 Admin屏幕级施工依据与V1.21 Studio五阶段施工依据。仅修正当前STC-06有效输入指针，不改写历史快照，不改变STC-00—STC-06编号、40项Mapping、R-01—R-13、既有批次责任、专业HOLD或施工授权边界。后续B3或准出状态发生有效变化时，须同步更新PLAN及相关状态镜像。

本版更新（V1.78 / 2026-12-10，MAB-STC-03-STUDIO-DESIGN-AUDIT-01）：依据R4最终整合原型、PDW-02/Studio技术规范、MHKA-02—05、当前main Studio源码及M5真实接续审计，完成Studio五阶段九维视觉舞台设计审查、M5能力映射、差距矩阵和唯一施工依据补全；B3更新为V1.21并新增§11.5.11。STC-03输入更新为B3 V1.21 §11.5.1—§11.5.11、§11.6.1—§11.6.13、§13.3—§13.7；明确U1/U3/U4分离、旧三栏布局失效、M5真实运行状态与界面接入分列。Studio设计施工图结论PASS_WITH_LIMITATIONS；不新增STC阶段/任务、不改变40项Mapping、批次顺序/依赖/责任，不修改生产代码/API/Schema/RLS/GRANT/Storage/Runtime/部署，不构成M5整链PASS或Owner体验签收。

本版更新（V1.76 / 2026-12-09，`MAB-STC06-DOC-RECTIFY-01`）：依据2026-12-09独立STC-06审计，定点更新唯一B3施工图至V1.18，纠正旧LIVE_TEST环境前置与生产真实验收裁决冲突；B3 §18.3/§18.4现明确以生产真实Owner体验入口执行，同时保留完整备份/可验证还原、专用真实测试账户、既有业务数据保护、跨Owner/匿名负向证明和CI鉴权门。当前备份/还原证据PARTIAL、跨Owner/匿名负向证明NOT_VERIFIED、CI run 48197991716 Auth Coverage FAIL，均不得写成PASS；STC-06继续实施但集成验收未就绪。本版只同步权威指针和已生效Owner裁决，不改STC编号、Mapping、既有能力主责或专业授权边界，不授权生产配置变更。

本版更新（V1.75 / 2026-12-08，`MAB-LIVE-FIRST-PROD-ACCEPT-01`）：Owner依据Live-first路线裁决，**取消新建LIVE_TEST云端隔离环境作为STC-06启动前置**。依据：当前唯一用户即Owner本人，历史M5运行环境只有生产（Supabase+Vercel）与本地隔离测试链两级，不存在第三级；`apps/web`无任何Supabase客户端依赖、无anon key下发，全部数据访问经服务端`set local role mohen_app_runtime`事务，生产库RLS未启用属平台侧卫生问题而非网页可利用面；STC-06终局本就要求`LIVE_PRODUCTION_ACCEPTED`与`OWNER_ACCEPTED`。因此STC-06改为**生产真实验收路线**：以现有生产库+部署作为Owner真实体验入口，启动前置改为「库备份与可验证还原证据齐备＋专用真实测试账户＋不触碰既有真实业务数据的操作约束＋跨Owner隔离证明取自既有本地隔离链与CI」。生产RLS/GRANT整改从STC-06启动前置降级为并行独立生产安全任务，不阻断本批启动，仍须单独专业授权。本版不解除任何生产DB/权限/Storage/Runtime/付费Provider/部署授权门，不改变STC编号、40项Mapping、R-01—R-13及准出分层。

本版更新（V1.74 / 2026-12-08，MAB-M5-PDW-LIVE-CONTINUITY-01，历史状态快照，已由V1.75/V1.76取代）：依据清理已完成；M5→PDW生产能力接续审查已完成，详细证据见tasks/results/MAB/M5_PDW_Live_First_生产能力接续审查报告_20261208_V1.0.md及B3 V1.17 §18（由V1.18定点更新当前验收口径）。审查确认M5真实项目、研究任务、D00—D05 Runner、DirectorPlan、Work/Revision、正式投稿/发布与WATCH读取能力仍存在，必须优先KEEP/ADAPT，不得无依据重建。HOME/EXP/Admin部分/Personal/MoHen Host仍有Live接线缺口；真实执行受Registry、私有原件、Gate、RLS/GRANT、Runtime和环境门阻断。Owner已授权按既定顺序进入重新定义的STC-06，当前状态为STC06_AUTHORIZED_TO_START / LIVE_TEST_ENVIRONMENT_HOLD。（本段其余内容为当时审查快照；其中“先建立/核实安全隔离的LIVE_TEST环境”及“禁止当前生产库用于Owner真实体验”的前置口径已由Owner裁决MAB-LIVE-FIRST-PROD-ACCEPT-01及PLAN V1.75/V1.76明确取代，不再执行。）

本版更新（V1.73 / 2026-12-08，MAB-LIVE-FIRST-01）：依据Owner正式裁决，取消Demo作为产品建设阶段、批次准出条件和STC-06前置的地位；将B3 §12重定义为真实测试环境（LIVE_TEST）、真实测试账户、真实业务数据与隔离自动化测试夹具合同。六工作面和唯一MoHen均以真实系统能力为施工目标，允许少量真实预置测试数据/作品，不要求内容库先丰富；不得用DemoActor、DemoSession、静态Fixture、固定回执或模拟Repository代替真实服务。新增STC-06启动前置：先完成依据清理后的M5→PDW生产能力接续审查，确认M5既有研究/创作/任务/资产/版本/发布/治理能力的KEEP/ADAPT/HOLD/ADD/退役边界，再进入重新定义的STC-06。此前STC06_START_CONDITION_MET仅表示旧Demo/工程批次准入规则下的历史状态，不再构成当前STC-06启动准入；STC-06本体保持未启动。此修订不授权生产DB/RLS/GRANT/Storage/Runtime/部署或公众开放，所有专业HOLD继续有效。

本版更新（V1.72 / 2026-12-08，`MAB-PERSONAL-G1-G3-PLAN-01`）：依据Owner授权，将B3 V1.15 §11.7.2—§11.7.9个人域G1/G2/G3数据模型及WATCH watch_sessions目标结构正式纳入唯一施工计划。STC-04新增Principal/Account、PersonalDataGrant及个人保存/专题集/札记/标签服务的定向工程任务、身份映射只读核验、迁移/RLS/GRANT/API/验收和产品语义保守运行边界；STC-05同步承担watch_sessions扩展与历史行隔离的WATCH端责任，并明确与STC-04的接口协作。三项Owner产品语义尚未签认，不据推荐方案默认为已裁决；Grant默认DENY、不激活，札记限已批准对象类型，专题集API暂限单一类型。既有Live Runtime/DB/RLS/GRANT/Storage及相关专业HOLD全部保留；本次仅修订计划，不构成任何新增生产施工授权或HOLD解除。

本版更新（V1.71 / 2026-12-07，`MAB-STC-03-04-05-FILL-01`）：STC-03/04/05 并行首轮施工后的定向补齐批次。①跨阶段：STC-04 personalState 从独立键 `mohen:demo-personal:v1` 回迁到统一 `DemoSessionV1.personalState`（复用 `mohen:demo-session:v1`），STC-05 C-05（WATCH↔Personal）Demo 接线（收藏/札记/继续体验→STC-04 `personalDemoRepository`，零 `/api/**`）。②各阶段：STC-03 S-02 补齐 U2「拒绝返回」持久化（`studioState.directionReturned`，刷新恢复 U 门状态）。证据层 typecheck PASS、生产构建 PASS、单测 1008 过/3 败（均为 `mab-m5-formal-chain-wiring` 本地隔离库依赖，长期登记）。本版**不**解除 S-04/A-02/A-05/A-06/A-07/A-08、C-02/C-03/C-04、W-02/W-03/W-04 及 Live Runtime/DB/RLS/GRANT/Storage、H-12/H-13/H-18 等专业 HOLD；不改变 40 项 Mapping、批次顺序或既有 FAIL 历史基线。

本版更新（V1.70 / 2026-12-06，`MAB-STC-05-EXECUTE-01`）：STC-05首轮W-01 Demo/UI施工完成（提交`8a2fa23c`）——WATCH首次进入改为R4策展作品世界（策展导语＋主题筛选＋作品卡，不再自动打开阅读器）；新增`DemoSessionV1.watchState`命名空间、`watch-demo-fixtures`（3策展作品×每件2章）、`watch-demo-repository`、`watch-view-model`及`WatchWorld`/`WatchWorkCard`/`WatchDemoGallery`组件；Demo走DemoSession夹具、零`/api/**`，Live保留只读目录（`/api/works/published`＋PublishedPointer/WorkRevision）并以策展世界为首次进入。证据层`LOCAL_BROWSER_VERIFIED`＋`PRODUCTION_BUILD_VERIFIED`＋单测（stc05 E2E 7/7 PASS、unit 1009/2中2败为既有`mab-m5-formal-chain-wiring`本地隔离库依赖）；部署浏览器矩阵/物理真机/真实屏幕阅读器仍NOT_RUN。本版**不**解除W-02/W-03（API-081进度＋watch_sessions Schema/RLS/GRANT）、W-04真实Storage撤权、C-02—C-05跨面连接与H-03—H-05/H-12/H-13/H-18专业HOLD，**不**改变40项Mapping、批次顺序或既有FAIL历史基线。

本版更新（V1.69 / 2026-12-06，`MAB-STC-05-AUTH-01`）：Owner正式授权启动STC-05（WATCH作品世界、正式消费与跨工作面连接），与STC-03、STC-04并行施工。本版在§7.2 STC-05下增补第13条授权与施工图状态：W-01策展作品世界Demo/UI与既有只读Live（仅消费/api/works/published与现有PublishedPointer/WorkRevision）达到直接施工深度；W-02/W-03（API-081进度与watch_sessions Schema/RLS/GRANT）、C-02—C-05跨面连接与W-05个人行为服务分别保持专业HOLD/依赖，不在对应端点就绪前施工。本版**不**解除Live Runtime/DB/RLS/GRANT/Storage与H-03—H-05/H-12/H-13/H-18等专业HOLD，**不**改变40项Mapping、批次顺序或既有FAIL历史基线；实际main写入仍受`TASK_EXECUTION_PROTOCOL`§5.1单main纪律约束。

本版更新（V1.68 / 2026-12-06，`MAB-STC-04-EXECUTE-01`）：STC-04首轮Demo/UI施工完成（提交`211e7a2c`）——Personal Space五区R4布局（桌面左侧Rail+主舞台、移动顶部标签）、Demo/Live分流（Demo读DemoActor、Live仅以`/api/auth/me`展示账户身份、Demo模式`isDemoMode()`守卫不请求）、兴趣候选确认/拒绝/隐藏、Resume模拟恢复、Journey状态生命周期、收藏/札记/Grant撤回Demo交互、诚实Live HOLD。证据层`LOCAL_BROWSER_VERIFIED`＋`PRODUCTION_BUILD_VERIFIED`＋单测（stc04 E2E 6/6 PASS、unit 1004/2中2败为既有`mab-m5-formal-chain-wiring`本地隔离库依赖）；部署浏览器矩阵/物理真机/真实屏幕阅读器仍NOT_RUN。`personalState`先以STC-04独立键`mohen:demo-personal:v1`承载，待STC-03在途`demo-session.ts`改动落盘后回迁`DemoSessionV1.personalState`。本版**不**解除Live个人数据（P-02/Schema/RLS/GRANT/API/Grant）HOLD、**不**授权STC-05、**不**改变40项Mapping、批次顺序或既有FAIL历史基线。

本版更新（V1.67 / 2026-12-06，`MAB-STC-04-AUTH-01`）：Owner正式授权启动STC-04（Personal Space），与STC-03、STC-05并行施工。本版在§7.2 STC-04下增补第11条授权与施工图状态：Demo/UI达到直接施工深度，Live个人数据（P-02 Principal/Account、identity/personal Schema、RLS/GRANT、Personal API、Grant到期/撤销/审计）继续HOLD；C-05归STC-05不提前施工。本版**不**解除Live Runtime/DB/RLS/GRANT/Storage与H-12/H-13/H-18等专业HOLD，**不**授权STC-05代码施工，**不**改变40项Mapping、批次顺序或既有FAIL历史基线；实际main写入仍受`TASK_EXECUTION_PROTOCOL`§5.1单main纪律约束。

本版更新（V1.66 / 2026-12-06，`MAB-STC-03-AUTH-01` / `MAB-STC-03-EXECUTE-01`）：Owner正式授权启动STC-03（Studio/Admin），冻结门`MAB-STC-03-OWNER-SEQUENCE-GATE-01`的启动条件已满足（STC-01/STC-02均PASS_WITH_LIVE_HOLDS且Owner已完成真实浏览器签收）。本版只在§7.2 STC-03下增补第11条授权与首轮施工记录，并按B3 §11.5.10/§11.6.12内部顺序完成Studio三栏主体→R4单一中心舞台＋五阶段可操作旅程＋项目资料抽屉、Admin四队列真实来源/进入条件/动作边界＋任务详情/决策面板/审计时间线。证据层为`LOCAL_BROWSER_VERIFIED`＋`PRODUCTION_BUILD_VERIFIED`＋单测＋规格更新：STC-03规格11/11 PASS、STC-01/STC-02回归39/39 PASS；部署验证、物理真机与真实屏幕阅读器仍NOT_RUN。本版**不**解除Live Runtime/DB/RLS/GRANT/Storage与H-12/H-13/H-18等专业HOLD，**不**授权STC-04/STC-05，**不**改变40项Mapping、批次顺序或既有FAIL历史基线。

本版更新（V1.65 / 2026-12-06，`MAB-STC-01-02-GATE-PASS-01`）：Owner于2026-12-06以本人登录态体验部署`42fa39d1`并认可HOME/EXP/底座，同时裁决桌面导航维持现四项并在管理员登录后出现「管理」标签、不新增「我的」；依Owner「检查背后技术支撑没问题即可正式判断stc-01、stc-02通过」的委托，执行方完成技术核验并出具准出判定：STC-01为`PASS_WITH_LIVE_HOLDS`（STC-01报告§16），STC-02为`PASS_WITH_LIVE_HOLDS`（STC-02报告§14），两者成熟准出达成。核验证据：typecheck/生产构建PASS、`test:unit`993过2败（既有本地隔离库依赖）、STC-01/STC-02全量E2E 40/40 PASS、八个守卫全OK、部署资产与本地同源构建逐字节一致、CI `ci` run 47649914769与47650421093均SUCCESS。本版仅同步§7.2准入条件2—3与成熟准出门的当前状态：**不撤销**任何历史FAIL总判定，**不解除**Live Runtime/DB/RLS/GRANT/Storage、H-12/H-13/H-18等专业HOLD，**不构成**STC-03启动授权（冻结门中"STC-01/STC-02成熟"条件已满足，但启动仍须Owner明确批次启动指令），也不改变40项Mapping、批次顺序或STC-04/05依赖。

本版更新（V1.64 / 2026-12-06）：依据Owner明确的当前执行顺序，增设STC-03 Owner执行冻结门：STC-01须完成当前设计基线独立复验、授权范围内工程与部署验证、遗留缺陷分级及Owner体验签收，达到成熟准出；STC-02须在STC-01成熟后完成同等设计—工程整改闭环并达到成熟准出；两者均成熟后方可启动STC-03。该门是Owner当前执行顺序，不改变40项Mapping主责、既有技术依赖或专业授权门，不将STC-04/05自动并入串行顺序，不解除Live Runtime/DB/RLS/GRANT/Storage等HOLD，也不构成任何新代码施工授权。

本版追加（V1.64 / 2026-12-06，`MAB-STC-02-EXECUTE-01`）：仅更新§7.2阶段C准入条件2—3的事实状态——STC-02报告§8的4项P1、3项P2已在提交`7675c9c3`完成整改并取得`LOCAL_BROWSER_VERIFIED`＋`PRODUCTION_BUILD_VERIFIED`＋CI证据，另修复HYD-01/MOB-01/CFG-01；STC-01的E-01—E-08在`7675c9c3`上复验仍成立。不改变本条STC-03冻结门、40项Mapping、批次顺序、依赖或专业授权门，不解除Live HOLD，不构成任何新代码施工或STC-03启动授权。

本版更新（V1.63 / 2026-12-06）：依据Owner授权执行`MAB-STC-01-RECTIFY-01`第二批定点整改与第三批真实浏览器复验。回填B3唯一施工图G-01/G-03/G-04/G-06的当前工程事实与屏幕级参数（B3内容版本V1.12），同步体验合同§1.4共享组件职责与D-01/D-02/D-03生效口径、PDW-00 §10.20.2移动导航计数口径。代码侧只收敛全局壳、唯一Host用户可见表达、Studio单一委托回执与Admin工具区入口，未改动数据库/Schema/RLS/GRANT/Storage/Runtime/G5/Vercel配置或部署；真实Agent Runtime（R-01）仍HOLD，Live面板不得显示RUNNING/COMPLETED。复验证据为本地隔离实例的真实浏览器实测，记为`LOCAL_BROWSER_VERIFIED`，不等于Vercel部署验证或Owner体验签收。`MAB-STC-01-DESIGN-AUDIT-01`的FAIL总判定不撤销；STC-02复验、STC-03启动及STC-04/STC-05代码施工仍须Owner单独授权。不改变40项Mapping、STC编号、批次顺序、责任分配、依赖或专业授权门。

本版更新（V1.62 / 2026-12-06）：将B3唯一施工图指针更新至V1.11；STC-05补充当前main关键实现行号、作品发布/修订生命周期与WatchSession跨Revision处理规则，并明确Vercel Preview/Production/别名切换专业HOLD。同步最新STC-02骨架查看Preview已包含代码但尚未成为Owner正式验收地址的状态；STC-02独立体验审计仍FAIL，Owner签收待定，STC-03继续暂缓。仅同步B3指针和STC-05施工图状态/最小读取路线；不改变40项Mapping、STC编号、批次顺序、责任分配、依赖或授权门；不授权STC-05生产代码施工。STC-05施工图PASS_WITH_HOLDS，生产代码NOT_STARTED，产品体验验收NOT_STARTED。

本版更新（V1.61 / 2026-12-06）：依据Owner授权完成STC-05 WATCH工作面及C-02—C-05跨面连接施工图核查、当前main工程差距识别、唯一B3施工图定点补充及独立技术审查；B3更新为V1.10，新增§11.8.1—§11.8.8、§11.9.1—§11.9.2，明确R4/PDW-06/PDW-00最小读取路线、WATCH当前代码与数据库事实、W-01—W-04差距、Demo/Live边界、C-02—C-05连接合同和专业HOLD。同步当前main已完成的STC-02独立体验审计FAIL（4项P1、3项P2）状态，不将其写成通过；STC-03继续暂缓。仅同步B3指针、STC-05施工图状态及必要读取/状态记录；不改变40项Mapping、STC编号、批次顺序、责任分配、依赖或授权门；不授权STC-05生产代码/API/Schema/Migration/RLS/GRANT/Storage/Runtime/G5/Vercel/部署施工。STC-05施工图PASS_WITH_HOLDS；生产代码NOT_STARTED；产品体验验收NOT_STARTED；STC-04代码NOT_STARTED状态不变。

本版更新（V1.60 / 2026-12-05）：完成STC-04 Personal Space施工图核查、当前main差距识别、唯一B3施工图定点补全及独立审查。B3更新为V1.9，补充R4五区体验、PDW-05最小读取路线、代码入口、DemoSession/Repository、兴趣/Resume/Journey/Save/Note/Grant交互、Demo网络隔离、Live身份/Grant/API/Schema/RLS专业HOLD、失败恢复、施工顺序、验收矩阵及P-01/P-02/P-03/W-05差距映射；修正B3 V1.8头部残留V1.7元数据。仅同步施工依据，不改变40项Mapping、STC编号、批次责任、依赖、准入/准出或授权门；不授权STC-04生产代码/API/Schema/Migration/RLS/GRANT/Runtime/G5/Storage/Vercel/部署施工。STC-04代码NOT_STARTED；STC-02 Owner本地验收等待、STC-03暂缓状态不变。


本版更新（V1.59 / 2026-12-05）：依据Owner授权完成STC-03（Studio/Admin）页面基线核查、工程差距识别、施工图定点补全及独立技术审查；B3唯一施工图更新为内容版本V1.8，在原§11.5—§11.6下新增Studio §11.5.1—§11.5.10、Admin §11.6.1—§11.6.12，固定R4/PDW-02/PDW-04/PDW-00最小读取路线、当前main代码Blob、页面/组件/状态/交互/对象/Revision/CAS/队列/权限/MoHen/Demo-Live/异常/响应式/跨面责任、工程差距矩阵和验收合同；纠正旧九入口/四阶段等历史代码描述。仅同步施工依据与权威指针，不改变40项Mapping ID、STC编号、批次责任、依赖、准入/准出或Owner/专业授权门；不授权STC-03生产代码、API、Schema/RLS/GRANT、Runtime、Storage、Vercel或部署施工。STC-02代码施工提交序列已进入main，执行方技术自检记录DEMO_PASS；但Owner尚未验收本地运行效果，部署与Owner体验签收均待完成。当前状态为CODE_PUSHED_MAIN / DEMO_TECHNICAL_SELF_CHECK_PASS / LOCAL_UX_ACCEPTANCE_PENDING / DEPLOY_PENDING。Owner明确要求在STC-02本地效果验收前暂不启动STC-03；该等待是当前执行安排，不改变STC-03的技术依赖、Mapping或专业授权门。

本版更新（V1.57 / 2026-12-05）：依据Owner授权完成EXP页面基线核查、工程差距识别与施工图定点补全，将B3唯一施工图更新为内容版本V1.7；在原§11.4内新增§11.4.1—§11.4.13，明确EXP权威来源/最小读取路线、R4屏幕与行为基线、八类状态对象、事件/数据/API/持久化合同、MoHen协作、证据/空间边界、跨面交接、当前main代码差距矩阵及STC-02验收要求。与V1.6 HOME补全共同保留；不改变40项Mapping ID、STC批次编号、施工范围、依赖或专业授权门。更新STC-02—STC-06当前输入指针至B3 V1.7；STC-02按B3 §11.3.1及§11.4.1分别采用HOME/EXP最小来源读取路线。该版本仅同步施工依据与指针，不授权STC-02代码施工、数据库/Schema/RLS/GRANT、Runtime、部署或生产变更。

本版更新（V1.55 / 2026-12-05）：依据Owner授权，执行PDW最终体验基线工程化转译补全与Stage C重新准入准备。B3唯一施工图更新为内容版本V1.5，阶段B唯一总报告在原文件中更新为内容版本V1.2；保留PDW-00—06签收成果及R4为本专项体验权威，新增屏幕级施工、Demo/Mock/Preview、API/Schema/RLS/GRANT/Agent Runtime/跨面合同、40项最终矩阵、技术完整性审查和本地平台统一交接。重写本节STC-00—STC-06任务合同，保留全部原编号、40项Mapping ID、R-01—R-13及依赖原则；旧STC授权只覆盖B3 V1.4，不自动扩展到V1.5。当前仅完成文档修订，不授权生产代码、数据库、权限、部署或Stage C施工；新范围必须由Owner另行授权。

本版更新（V1.54 / 2026-12-04）：依据Owner授权及阶段C施工计划影响核查结果，按工作面工程量与端点依赖重排STC-02—STC-05：STC-02 HOME/EXP自身能力（含C-01）；STC-03 Studio/Admin；STC-04 Personal Space（含W-05个人行为服务）；STC-05 WATCH（含W-01—W-04及C-02—C-05跨面连接）。C-06明确为STC-01全局Host/通用适配基础，工作面适配随各批次渐进接入。保留STC-00—STC-06、40项Mapping ID和R-01—R-13测试标准；更新Mapping主批次、连接责任、依赖/并行规则、W-05分阶段交付和回归覆盖。阶段B总报告§13.2—§13.5及阶段C专项审查报告保持历史原文，V1.54明确其旧批次分配不再作为后续阶段C施工依据。增加STC-00本地执行宿主实机验收准出要求。本次仅修订施工计划与治理导航/状态镜像，不启动STC-00或阶段C施工，不构成阶段C施工授权。

本版更新（V1.53 / 2026-12-04）：记录Owner正式准签阶段B。B0—B5均达到阶段B交接准出条件，唯一阶段B总报告V1.1已由Owner签署，阶段B状态更新为`STAGE_B_SIGNED / OWNER_APPROVED`。本次仅完成阶段B交接签署与状态记录，不解除HOLD/PARTIAL/DEFER/NOT_RUN/NOT_VERIFIED，不构成阶段C或任何生产施工授权；阶段C仍须Owner独立授权并通过STC-00准入。此前V1.52及更早版本中“阶段B签署待完成”的状态仅为历史快照，自本版起不再作为当前阻断。

本版更新（V1.52 / 2026-12-04）：依据Owner明确授权，对阶段C STC-01—STC-05依赖关系作最小修订。保留STC-00—STC-06唯一任务编号、五个建设任务与STC-06最终集成验收门；将STC-05内部区分为HOME/EXP自身能力建设与跨工作面接线两种工作流，前者在STC-01通过且自身依赖/授权满足后可独立启动，并可与STC-02—STC-04按Mapping依赖及无共享写入冲突的条件并行；后者按源端/目标端能力逐项就绪后接线。明确STC-04独立个人数据服务不依赖STC-05产出才能建设或验收；STC-05产生的发现/探索个人化状态仅在两端均就绪后接入STC-04，消除循环依赖。补充EXP证据规则、对象模型与运行接线的内部先后关系。40项Mapping及R-01—R-13保持原样；不重新研究PDW，不重做B3/B4/B5，不恢复旧阶段任务编号，不启动阶段C施工，阶段B签署及阶段C独立授权门槛不变。

本版更新（V1.50 / 2026-12-03）：依据B3最终施工图册V1.4及阶段B总报告V1.1 §10.9，将B3当前准出状态更新为B3_PASS；七项标准均PASS。H-17 PASS/CLOSED；H-18继续PARTIAL/BLOCKED_REAL_DATA，但已明确基础空间观察与安全降级可施工、高级空间能力条件性开放。B4达到PLAN规定的B3前置准入条件，状态为READY_PENDING_OWNER_AUTHORIZATION / NOT_STARTED；本版不启动B4/B5/阶段C，不扩大工程实施授权。

本版状态补记（2026-12-03）：H1实际工程实施已完成；H-17具备进入H2专项测试的条件，H-18仅具备空数据/负向路径测试条件，H2尚未启动。仅同步实施状态及canonical developer continuation Skill入口，不改变既有任务顺序、范围、依赖、阶段门、准入/准出、验收或授权边界。

本版更新（V1.49 / 2026-12-03）：在V1.48基础上，仅补充canonical developer continuation Skill执行入口及H1授权/实施状态。Owner已明确授权并完成H1实际工程实施：H-17通知隔离、真实事件触发、API与UI已实现；H-18主张—证据关联结构、只读服务和API已实现，但真实空间主张与空间适用证据为0，正向数据验收仍受阻。主CI、MAB HTTP隔离测试和PostgreSQL 17隔离测试均通过。阶段B五层权威模型、40项映射、B3_PARTIAL、B4_HOLD及原有任务顺序/范围/依赖/准入/准出/验收保持不变；H1完成不代表H-17/H-18最终验收或B3通过，不启动B4/B5/阶段C。

本版更新（2026-12-03）：依据Owner本轮明确授权，重新打开PDW-MHKA-01并扩展为“PDW成果向MHKA及专业合同体系实质性融合及B0—B3接续复核”。上一轮PDW-MHKA-01仅完成UI权威身份/路由校准，未将PDW有效设计要求写入MHKA及专业合同正文，也未重验B0—B3，故其历史SELF_CHECK_PASS仅对原有限范围有效，不得作为本轮实质融合或B4准出依据。本轮须完成PDW逐项吸收映射、MHKA/专业合同双向核对、正式规范实质修订、OWNERSHIP_MAP及全部现行入口校准，并依次重新核验B0/B1/B2/B3；B3须按阶段B总报告七项标准逐项验收。版本启动时状态快照：PDW_MHKA_01_REOPENED_SCOPE_EXPANDED / IN_PROGRESS / B0_B1_B2_B3_REVALIDATION_PENDING / B4_HOLD / STAGE_C_NOT_AUTHORIZED；该快照已由本版后续实际执行结果更新，当前状态以CURRENT.md、AUTHORITY_INDEX和阶段B总报告最新状态为准。

本版更新（2026-12-02）：依据Owner决定，将B0.2完整双向核查矩阵及差异解决方案从阶段B总报告独立为B0.2专属报告；阶段B总报告V1.1仅保留阶段级摘要、状态与成果导航。B0.2专属报告成为B0.2唯一详细成果和B0.3直接执行依据；同步调整B0.3输入、阶段B报告治理、权威索引和CURRENT。未改变B0.2核查事实、56项矩阵、11项差异及Owner审核状态；不启动B0.3，不修改MHKA/专业合同正文或生产工程。当前状态：PLAN_V1.45_B0.2_DEDICATED_REPORT / OWNER_REVIEW_REQUIRED / B0.3_NOT_STARTED。

本版更新（2026-12-02）：将B0明确重构为三个有顺序门槛的连续子阶段：B0.1以PDW-06 R4及其正式签收成果为整合基准，只审核PDW-00至PDW-05各包的最终签发成果，不审核过程稿、过程报告或中间版本，形成并定稿唯一PDW设计权威基线；B0.2以该基线反向核对GitHub现行设计架构和适用专业合同/工程规范，识别差异、提出逐项解决方案并写入阶段B唯一总报告，提交Owner审核，期间不得修改被核对的架构/合同文件；B0.3仅在Owner明确审核通过后，按批准方案定向修改现有架构和合同文件，完成版本关系、交叉引用及一致性自检。B0三步未按序完成不得准出或启动B1。本次仅修订施工计划及必要治理导航/状态镜像，不启动B0实质审核，不修改MHKA、专业合同或生产工程。

本版更新（2026-12-02）：在V1.42基础上取消独立B3-R阶段，将其全部审查目标和执行责任重新分配至B0、B1、B2、B3：B0承担设计权威身份/版本/层级继承、PDW→MHKA、PDW→专业合同及横向一致性实质审查、必要修订与Owner裁决；B1承担既有Mapping及设计—工程证据的继承性复核；B2承担差异裁决、实施分类和授权边界的继承性复核；B3承担跨层最终一致性复核及B3初版施工图册的实际继承修订与最终交付。原B0/B1/B2/B3已完成成果全部保留，当前复核状态统一调整为ISSUED_PENDING_REVIEW；原历史签收、自检和准出事实仅作为历史记录，不自动构成本轮复核准出。B3-R既有审查矩阵和基础核验附件保留为历史证据，其未决事项按责任分配回归B0/B1/B2/B3。本轮仅修订施工计划及配套治理入口，不执行阶段B实质性复核、不修改MHKA/PDW/专业合同/施工图内容或生产工程。当前状态：PLAN_V1.43_B3R_CANCELLED / B0_NEXT / B0_B1_B2_B3_ISSUED_PENDING_REVIEW / STAGE_C_NOT_AUTHORIZED。

本版更新（2026-12-02）：同步B3-R第一步B0继承性复核准出状态，并优化阶段B治理文件分工：PLAN记录任务状态与阶段门；AUTHORITY_INDEX只承担权威来源定位和任务输入导航；CURRENT压缩为当前断点摘要；progress保留追加式过程与证据历史。B3-R第一步B0继承性复核已完成并通过，第二步B1继承性复核尚未启动；B3-R整体未准出。未改变任务顺序、范围和授权边界；未修改B3施工图或生产工程。当前状态：PLAN_V1.41_B0_INHERITANCE_STEP1_RECORDED / GOVERNANCE_DOCS_DEDUPLICATED / B3R_STEP2_B1_PENDING_OWNER_START / STAGE_C_NOT_AUTHORIZED。

本版更新（2026-12-02）：在V1.38深度审计基础上修复旧阶段门、旧版本号和章节迁移后的失效引用；将B2准出门明确为进入B3-R，B3-R不再引用PLAN V1.36；将M5相关的§19.1、§6.2、§0.2 E及验证/记录条款改为指向具体专业合同或TASK_EXECUTION_PROTOCOL章节；并补强B3-R专业合同定位和关键输入SHA核验。阶段顺序、任务范围和授权边界不变，B3-R仍为唯一下一任务。本轮仅修订施工治理文件，不启动B3-R、不修订B3施工图、不启动阶段C、不修改生产工程。当前状态：PLAN_V1.39_AUDIT_CORRECTIONS / B3-R_NEXT / STAGE_C_NOT_AUTHORIZED。

本版更新（2026-12-02）：在V1.37基础上重构施工计划的信息架构，建立“AGENTS固定入口—PLAN完整施工权威—CURRENT状态镜像—AUTHORITY_INDEX决策与任务输入索引—TASK_EXECUTION_PROTOCOL执行标准—专项正式来源”的分层文档体系。将通用任务读取/执行纪律、PDW统一设计—工程交接细则、阶段B报告与附件治理细则、阶段状态术语从PLAN中分离为独立标准文件；PLAN保留路线、任务、范围、依赖、交付、准入/准出及关键阶段门，并为每个任务提供权威输入索引入口。明确每次任务完整读取AGENTS、PLAN、AUTHORITY_INDEX和TASK_EXECUTION_PROTOCOL，并读取CURRENT顶部状态摘要及当前活动阶段/任务状态块，随后按索引读取原始决策来源及必要实体。阶段B顺序不变，B3-R仍为唯一下一任务；本轮仅重构治理文档，不启动B3-R、不修订B3施工图、不启动阶段C、不修改生产工程。当前状态：PLAN_V1.38_RESTRUCTURED / TASK_READ_PROTOCOL_ESTABLISHED / AUTHORITY_INDEX_ESTABLISHED / B3-R_NEXT / STAGE_C_NOT_AUTHORIZED。

本版更新（2026-12-02）：在V1.36基础上，正式纠正PDW-00—PDW-06设计成果的历史纳入、递进继承与原型权威关系：明确PDW-06是在PDW-05推进过程中后续增补、正式纳入PDW顺序的WATCH工作包；明确PDW-00—PDW-06是一条递进设计成果链，HTML原型按阶段继承叠加，前序原型仅作历史参考与溯源，PDW-06 R4是唯一当前全平台整合HTML原型基线；清除PDW-06已关闭后仍残留的待Owner审核/不得启动R5旧状态；同步PDW-06入口、R4/R5报告说明、阶段B总报告、B3初版图册、AGENTS、CURRENT、平台交接页及progress。保持阶段B顺序B0→B1→B2→B3-R→B3→B4→B5，当前下一任务仍为B3-R；不启动B3-R、不修订B3施工图、不启动阶段C、不修改生产工程。当前状态：PLAN_V1.37_UPDATED / PDW_CUMULATIVE_DESIGN_AND_PROTOTYPE_AUTHORITY_CORRECTED / B3-R_NEXT / STAGE_C_NOT_AUTHORIZED。

本版更新（2026-12-02）：在V1.35基础上纠正MAB-ENG-01文件权威位置与输入效力：GitHub仓库main是现行施工文件的唯一正式权威位置；仓库内仅核实存在MAB-ENG-01工程施工增量交接书V1.0，不存在可作为当前受控依据的《MAB-ENG-01受控任务书V1.1》。原资料库路径及版本记录仅为历史线索，不得作为当前施工输入、独立权威层级或验收依据。同步修正B3-R输入清单、文件权威规则及AGENTS/总报告/状态/进度记录；不改变B0→B1→B2→B3-R→B3→B4→B5顺序，不启动B3-R实际审查，不修订B3施工图，不修改生产工程。当前状态：PLAN_V1.36_UPDATED / MAB_ENG01_AUTHORITY_CORRECTED / B3-R_NEXT / STAGE_C_NOT_AUTHORIZED。

本版更新（2026-12-01）：在V1.32基础上重构整体施工路线与阶段章节：明确“阶段A→PDW-00—PDW-06→阶段B→阶段C”；阶段B/C详细章节后移至全部PDW工作包定义之后，并在开篇及PDW总阶段门保留阶段关系概述。阶段B拆分为B0—B5，覆盖基线锁定、设计—工程映射、差异裁决、工程施工图册、批次/回归整合、报告自检与Owner签署；阶段C统一使用STC-00—STC-06作为唯一任务编号，覆盖准入、五个工程建设批次及全平台集成验收；施工准备、批次验收、缺陷修复和回归等均并入各任务内部控制环节，不再设置第二套编号。阶段B宏观审查报告V1.0及既有证据继承，不重做PDW或全仓审计；阶段B施工图册增量仍未执行。当前状态：PLAN_STRUCTURE_REVISED / OWNER_REVIEW_REQUIRED；阶段B宏观审查完成、施工图册待补、阶段B整体未签署；阶段C未授权。本次仅修订计划和状态镜像，不修改生产代码、API、数据库、权限、Agent Runtime、Runner/Registry、CI或部署。

本计划以GitHub仓库main中的现行Owner裁决、MHKA-00—05及其授权专业合同/稳定规范、可核验工程事实为施工依据；PDW-00—06正式签收成果仅作设计来源和历史证据，其有效要求必须已吸收到现行MHKA/专业合同后方可作为工程执行输入；PLAN是唯一施工顺序、准入/准出和验收权威。MAB-ENG-01历史任务书/交接材料不构成高于或并列于上述权威的独立层级；只有已正式纳入GitHub main现行MHKA、专业合同或PLAN的具体条款，才按其正式归属和版本生效。总体施工路线为：阶段A前置基础工作→PDW-00—PDW-06产品设计→阶段B（PDW-MHKA-01（扩展实质融合）→B0再核验→B1再核验→B2再核验→B3再核验→B4→B5）工程交接与施工准备→阶段C工程实施与验证。阶段A既有定义与完成状态按原记录继承；PDW顺序见§6；阶段B/C详细执行结构见§7。M阶段工程主线M0—M8及M5专业合同继续独立有效，不因上述全平台设计/工程交接顺序而被替代或擅自扩大授权。

## 0. 当前执行裁决与任务入口

**唯一施工权威与冲突处理：** 本PLAN是墨痕仓库唯一施工权威文档，唯一规定工作包顺序、任务范围、依赖、准入/准出、交付物、验收和关闭条件。CURRENT只同步当前状态；正式入口用于提供工作包基线、范围索引和执行说明；阶段报告记录成果与证据；对话用于讨论、判断和授权，均不得替代或覆盖PLAN。任何文件、报告或对话安排与PLAN冲突时，不得自行择一执行，必须先识别冲突、提出PLAN修订，经Owner授权后更新PLAN并同步相关文件，再按修订后的PLAN执行。

**任务启动读取规则：** 每次启动、接续或重排任务前，严格按§0.3及TASK_EXECUTION_PROTOCOL执行；不另设第二套读取流程。涉及工程继承或映射时，必须按任务输入索引核验当前main源码、测试和适用运行证据。发现计划遗漏、顺序不合理、准入/准出或验收标准不明确时，先暂停受影响任务并修订计划，不得用临时对话流程补位。 工程执行工具/环境流程遵循 `.agents/skills/mohen-dev-continuation/SKILL.md`（canonical v0.2.1）及其 `references/task-tool-environment-map.json`；该Skill不改变本PLAN的任务顺序、授权范围和阶段门。

CURRENT的当前断点按§0.3规定读取；随后按本PLAN阶段顺序执行。当前工程重点为M5，不意味着M0—M4历史责任、已完成成果或未关闭固定条件失效。

**M阶段工程路线：** M0→M1→M2→M3→M4→M5→M6→M7→M8。M0—M4阶段沿革见§3.1—§3.5；M5主线见§3.6；M6—M8见§5。

**全平台设计—工程路线与阶段门：** 阶段A（前置基础工作，按既有正式定义和完成状态继承）→PDW-00→PDW-01→PDW-02→PDW-03→PDW-04→PDW-05→PDW-06→阶段B→阶段C。阶段B、阶段C均位于全部PDW设计工作包之后：阶段B按PDW-MHKA-01（扩展实质融合）→B0再核验→B1再核验→B2再核验→B3再核验→B4→B5顺序执行；PDW-MHKA-01扩展任务完成PDW有效设计要求向MHKA及专业合同体系的实质性融合；融合后MHKA/专业合同成为唯一现行设计输入，B0复核权威基线和文件归属，B1复核设计—工程映射，B2复核差异裁决和实施分类，B3继承原施工图并完成增量修订及七项标准自检；B4整合施工批次与回归，B5完成整体自检和Owner签署。原B3-R独立阶段取消，其全部目标分配至B0—B3。阶段C依据Owner签署的阶段B基线及独立授权实施和验证。阶段B未完成全部子阶段且未获Owner签署，不得启动阶段C；阶段B签署也不自动构成阶段C授权。阶段C每批须有明确授权范围、准入条件、施工证据、验收证据和关闭条件。阶段C不得突破M5既有专业合同、数据真源、身份权限、D/L/G生产链、Gate、Registry、Runner及其他治理约束。阶段门未通过时必须保留真实停留状态及关闭条件，不得用进度或局部PASS替代正式准出。

阶段A是PDW设计之前的前置基础工作，其既有正式定义、历史成果和完成状态均按本计划原有记录继承，不因本次重排而重做。PDW各包按序完成设计和五层交接；单包签收不授权页面专项施工。阶段B/C详细工作分解统一见§7。

**执行纪律：** 已验证且未受影响的实现与证据直接继承；只重验受合同、代码、数据或环境变化影响的范围。施工证据按[TASK_EXECUTION_PROTOCOL.md](TASK_EXECUTION_PROTOCOL.md) §5—§7、本PLAN §0.3及§7执行；当前状态以CURRENT和最新实证为准，历史记录不代替当前核验。

### 0.2 通用执行标准（引用）

单main写入、CI与部署隔离、环境/权利/费用、安全边界、工程证据及首用户验收的详细执行标准，统一见[正式任务启动、读取与执行协议](TASK_EXECUTION_PROTOCOL.md) §5。该协议是强制执行标准；本PLAN不重复维护其操作细则。

### 0.3 任务启动必读与权威继承

每次正式任务必须完整读取AGENTS、PLAN（本文件）、[权威决策与任务输入索引](AUTHORITY_INDEX.md)及[TASK_EXECUTION_PROTOCOL.md](TASK_EXECUTION_PROTOCOL.md)；CURRENT读取顶部状态摘要及当前活动阶段/任务状态块。随后按索引中当前任务的输入路线，读取原始正式来源指定的完整章节和必要实体；索引摘要不能替代原始来源。

阶段B当前采用PDW-MHKA-01（扩展实质融合）→B0再核验→B1再核验→B2再核验→B3再核验→B4→B5的连续继承性复核路线。PDW-MHKA-01先以当前唯一PDW交付包为设计来源，完成逐项吸收映射、MHKA/专业合同双向核对、正式规范实质修订及权威路由同步；完成后，**融合后的MHKA及其授权专业合同成为唯一现行设计输入，PDW包/R4仅作来源追溯**。B0本轮复核融合后设计权威基线、文件层级、Owner批准和OWNERSHIP_MAP一致性，不重做已签收PDW设计审核或B0.1—B0.3历史任务。B1继承原38项Mapping并增加必要的增量项，核对全部设计要求与当前main真实工程事实；B2继承原差异裁决，对新增/变化项补充双轴分类及授权边界；B3在原施工图册上保留有效条目、增量修订并按七项标准自检。原B0.1—B0.3、B3-R及B0/B1/B2/B3历史报告保留原始证据和结论，不作为本轮当前准出替代物。原B3-R矩阵和基础核验附件作为历史证据与既有分析输入，不构成独立阶段或额外阶段门。每项任务的详细范围、交付和准出以本文件§7.1为准；任务输入未在索引中登记、来源缺失或权威相互冲突时不得开始实质工作。

### 0.4 历史文件效力

MAB-ENG-01历史增量交接书的身份、效力及旧资料库副本的处理规则，统一登记于[AUTHORITY_INDEX.md](AUTHORITY_INDEX.md) §7。历史文件不构成当前独立任务书或权威层级；未被现行main正式来源承接的旧约束不自动生效。

## 1. 施工目标与总边界

### 1.1 目标结构

- 设计权威：MHKA-00—05。
- 唯一知识生产主线：D00—D05；L0—L5；G0—G5。
- 唯一生产编排入口：现有Runner/Registry；不得另造第二Runner、第二Registry或平行Gate。
- 知识资产：复用现有13类资产合同、唯一资产正文、不可变revision、CAS/幂等、来源/权利/用途/使用史。
- 产品：Studio是研究与创作核心；Admin管理Studio产生的知识资产；WATCH只消费合法发布的同一WorkRevision；EXP及L6—L8按既有延后激活边界处理。
- 人文方法：H1/H2/H3与19组件必须进入真实作品，不以静态页面、组件存在或结构测试代替实际职责验证。

### 1.2 M5验收场景

M5必须在**可持续进入、可恢复的非生产集成环境**完成至少一项真实历史文化作品的完整垂直切片。真实输入必须包含合法史料字节、精确来源和locator、真实Provider调用、Agent与外部AI互补、真实D/L/G链路、真实知识资产与作品修订。mock、合成业务材料、临时sandbox文件、静态页面或单项CI均不能代替真实全链验收。集成环境须能提供真实Web/UI操作、实际存储/审签/消费和回放证据；仍不等于正式生产启用。

隔离环境中的受控发布和WATCH消费可以用于M5验收；不因此授权生产DB/Storage迁移、生产Gate启用或公开生产发布。M6/M7/M8继续分别承担全量合同、双课题和正式生产切换。

### 1.3 明确不做

- 不重新研究MHKA/KAD-02/D00—D05/L0—L5/G0—G5已完成的设计。
- 不重新制作独立知识平台，不另建同义Truth库、第二套Agent调度、第二套Gate。
- 不重做五图UI模拟，不重开UXD-01；保留既有F01—F05和Owner认可的UI目标。
- 不因工程方便而删除旧五阶段代码；清退必须有调用者、CI、数据库迁移、引用和回滚证据。
- 不执行未经单独授权的生产迁移、生产Storage创建/写入、正式Reviewer/Gate启用或公开生产发布。

## 2. 施工证据入口

文件级责任、目标与代码位置见 [target-diff.csv](target-diff.csv)，历次实测见 [progress.md](progress.md)。每批仅核对当前交接受影响的合同、测试和证据。

## 3. M0—M5工程阶段与同一作品主线计划

### 3.1 M0｜工程基线审计与目标差异责任归属

历史准出：`M0_AUDIT_EXIT_PASS`。M0完成工程现场盘点、目标差异核对及责任归属，不代表M1—M8功能施工完成。既有M0审计证据直接继承；仅当后续代码/合同变化造成具体差异时定向复核，不重做全量盘点。

### 3.2 M1｜身份、安全、权限与恢复底座

历史准出：`M1_CONDITIONAL_EXIT`，不是完整安全PASS。既有代码和隔离验证范围继续继承；M1-C01—C04等生产身份、会话撤权、旧凭据失效及安全恢复固定条件，按原责任和最迟关闭点约束相应真实动作。

### 3.3 M2｜原件持久化、载体读取与授权复用

历史准出：`M2_CONDITIONAL_EXIT`，仅限定UTF8候选和最小持久层范围。真实原件/私有Storage、非UTF8载体读取、授权复用等M2-C01—C03继续按原合同和证据关闭；临时文件、ref/hash或元数据不等于原件字节PASS。

### 3.4 M3｜D00—D05、Registry与独立Gate

历史准出：`M3_CONDITIONAL_EXIT`，仅限定代码/隔离服务工程范围。D00—D05、L0—L5、G0—G5、Registry及独立资格链按既有合同执行；正式独立Reviewer、资格签发/撤权/消费与恢复条件未满足前，相关动作保持HOLD，不得以Producer/Operator代签。

### 3.5 M4｜混合Agent与受控Provider执行器

历史准出：`M4_CONDITIONAL_EXIT`；真实双主体协作曾明确为`MIXED_NOT_VERIFIED`。既有计划、候选收包、协调与恢复能力可继承；真实Provider、合法最小外发、实际费用、永久Receipt及真实中断恢复须按M4-C01—C04与M5实验准入要求关闭。Owner对既有API/模型调用的授权不等于真实混合协作已通过。

> M0—M4阶段沿革依据：[M5完整作品准出与M0—M4阶段准出复盘](../../results/MAB/M5_M0_M4_GATE_RETROSPECTIVE_20261106.md)。以上为历史复盘基线，每次执行仍须结合最新progress、真实回执和当前main核实；不把2026-11-06快照机械视为当前运行事实，也不要求无差别重做。

以下条件随对应业务交接核验，执行路线见§3.6 C。

- **委托与项目访问。** 用真实 Creator 验证本人项目可读写，会话使用事务局部身份，验证 Web 与 Worker 实际登录及最小权限。同一连接切换账号时隔离身份，拒绝匿名、跨项目、禁用、过期与退出后的旧会话。新增生产写入或上传前验证现有凭据失效边界及迁移、备份与恢复。
- **原件交给知识生产。** 经权利核验后保存真实字节，核对 SHA、精确来源版本、页或区域定位、逐动作权利及其证据。私有对象和数据按同一 `backup_id` 恢复并保留撤权审计。消费非文本材料前实测定位、原件返演、权限和恢复；跨任务复用前验证精确修订、授权写入、使用记录和幂等。
- **知识生产交给独立审核。** 沿唯一 Runner/Registry 核六阶段和 63 方法的唯一执行绑定、版本、权限及正反验证。执行授权的前置条件须有独立、当前且与环境一致的证据。Producer 提交候选，独立 Reviewer 以专用低权身份和可撤销凭据审签。消费方核精确对象、依赖、用途和当前资格；恢复后先保持关闭，重核策略、绑定和撤权再启用。事实与解释分别保留专业资格，撤权先阻断受影响消费。
- **协作、资产与作品交接。** 在同一 Root 下记录内部 Agent 与外部 Provider 的独立贡献、精确输入输出、逐源外发权、模型版本和实际费用。正式派工前核 Owner 授权、签名、Registry 与低权登录；并发预留须原子，超时、未知响应或费用先 HOLD、对账，再按原授权恢复。恢复重核身份、权利、策略、依赖和租约。资产保留精确来源、修订、使用史和失效关系，作品按 §3.5 交接。

### 3.6 M5｜Studio创作、Admin、发布与WATCH

ST-01—ST-09保留既有**业务动作与前后依赖**，直接复用已验部件；各实现可依据M5主干缺口按需接线和局部验证，但同一作品真实执行不得跳过合法输入、审批或资格前置。按[TASK_EXECUTION_PROTOCOL.md](TASK_EXECUTION_PROTOCOL.md) §5.1在持久隔离环境完成真实业务总装，工程自验后才进行Owner正式体验。ST-01既有Brief项目绑定、不可变修订和幂等回放仅在相关合同/代码未变且原证据有效时继承；Agent资料可得性、问题收敛与真UI入口仍按原ST-01完整验收。ST-02真实原件L0—L2未完成前不启动依赖真实材料的ST-03；ST-04必须是Creator显式正式请求，不能由ST-01自动触发。

- H1/H2/H3与19组件必须绑定真实研究来源、导演、创作、修改和保存；同一作品母本，不复制第二正文。
- 创建/提交/修订保持既有wire兼容；CAS、幂等和存储失败不得误报成功。
- ST-05—ST-07按[《知识资产生命周期合同》](../../../specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md) §19.1正文权威：新建Studio作品必须由服务端校验Owner本人的ACTIVE `studio.projects`身份，缺绑定HOLD且不猜回填历史行；DirectorPlan必须持久绑定同一Project、`delegation_id`、`root_task_ref`与服务端研究snapshot/source refs；WorkRevision必须与Work/Plan/DirectorPlan同Project并经CAS与幂等写入`publication.work_revisions`，`studio.work_revisions`只作封套，不作第二正文或正式G5对象。
- F05 Admin管理Studio真实产生的条目、精确revision、来源、证据、认识状态、权利、purpose、使用史、缺口和撤回。
- 发布必须核对Operator权限、精确WorkRevision、独立知识G5及媒资逐动作许可；发布指针采用事务或可验证补偿。
- WATCH、Evidence、visual_stage和Agent消费者逐请求核当前用途、consumer、rights、scope、revision和资格；消费者不得互借资格。
- 撤权立即阻断受影响消费并清理可控缓存；原件采用逐请求代理等可证方案，不能把短签URL称为即时失效。

验收：编辑→投稿→审核→发布→WATCH读取同一WorkRevision；并发/重复发布、部分失败、旧pointer、媒体撤权、错consumer、匿名访问私有原件均有拒绝证据。合法章节可局部保留，但不能绕过作品整体资格。

**Owner已批准的Provider调用范围：** M5必要低成本开发、隔离测试及受控真实研究使用现有已配置Provider已获授权；不再逐次申请同一范围。新增Provider/账号/密钥、订阅/额度/充值或明显扩大费用/批量调用须先说明并取得确认。该授权不替代来源权利、数据主体同意、Provider条款，也不授权生产迁移、正式Reviewer/Gate启用或公开生产发布。

#### B. M5八个维度的唯一验收矩阵

以下八项必须由**同一项真实作品**贯通；各项可分批施工，但最终不能用八个互不相关的演示拼成PASS。

| M5维度 | 对应既有合同/动作 | 必须补齐的真实验收 |
|---|---|---|
| **1. 自然语言创作入口** | ST-01 CreateWorkBrief | Owner以自然语言提出真实问题；Agent读取项目授权资产、判断资料可得性、收敛问题并形成可追溯Brief/Plan；失败原因和继续条件可见 |
| **2. 内外AI混合协作** | Delegation/ExecutionReceipt 与受控 Provider 执行器 | 同一root下Agent和外部AI分别产生可核验贡献；真实Provider、合法最小输入、实际成本、永久Receipt、失败/恢复均闭环 |
| **3. 真实来源、证据和D/L/G生产** | ST-02/03/04；D00—D05、L0—L5、G0—G5 | 从来源候选、合法取得、原件字节、读取单元、证据、主张到人文解释，按本次研究需要形成精确source/version/locator/revision与对应独立Gate回执；分别报告D阶段、L层和G资格，不以生产完成冒充资格通过；原文、转引、模型解释、推断分层 |
| **4. 13类知识资产沉淀** | R4.3资产合同、Admin | 13类各自的字段、创建/修订、状态、来源/权利、ACL、幂等/CAS、引用和失效规则均有真实业务正反验收；真实作品只沉淀研究实际产生的类型，不为凑数伪造资产；不适用类型须说明原因 |
| **5. Studio真实创作** | ST-05/06/07；H1/H2/H3与19组件合同 | H1/H2/H3实际参与导演、叙事、镜头/材料组织；作品呈现可验证的历史认识增量、时间/空间/关系发现及与当下生活的连接，兼具探索乐趣；视觉转换必须带来认识变化，不以机械翻页代替；创作者可预览、局部修改、保存/恢复并形成不可变WorkRevision |
| **6. Admin知识资产管理** | F05 Admin；ST-07/08/09关联 | 对同一作品实际形成的知识条目逐条显示类型、内容、认识状态、精确来源/locator、D/G资格、权利/用途、版本、研究贡献、被何处复用及缺口；仅授权Owner可执行相应管理/撤回动作 |
| **7. 独立G5、媒资权利与发布** | ST-08/09；独立Reviewer/G5、canonical media rights、精确WorkRevision | 独立Reviewer对精确WorkRevision及其知识/媒资依赖作当前资格审查；媒资逐动作权利明确；发布指针原子指向该修订；退回、通过、发布、撤回均有真实正反证据 |
| **8. WATCH同修订合法消费与撤权** | WATCH、Evidence、visual_stage及所有公开消费者 | WATCH只消费第7项发布的同一WorkRevision；每次新请求核当前G5、rights、purpose、consumer、scope和source；撤权后新请求立即拒绝、可控缓存失效、原件字节不经长期公开URL泄露；已交付字节的不可逆边界如实说明 |

**八维度之间的责任边界**：第3维核验D00—D05生产过程及对应知识资格G0—G5；第4维核验13类知识资产各自的数据合同与生命周期；第6维核验Admin对真实资产的治理和追溯，不能把“资产已入库”同时算作三维通过。第7维核验精确WorkRevision的作品审核/发布资格与媒体逐动作许可，不能用D05知识G5替代作品发布审查；第8维核验WATCH对已发布精确修订的持续消费资格和撤权。各维度可以共享同一证据引用，但必须分别证明各自责任，不重复计数。

**编号与验收口径**：[AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT.md](../../../specs/AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT.md) §6.2中的正式`ST-05`是`AssembleDirectorPlan`，与progress历史记录中曾简称为“ST05受控模型执行”的受控 Provider 执行器不是同一对象。后续统一称后者为“受控 Provider 执行器”，不得混用编号。13类必须全部完成类型级业务合同与正反测试，但真实作品不强制生成不符合研究语义的资产；19组件必须逐项完成组件级职责、输入输出、交互和失败行为验证，并在真实作品中使用与该作品相适配的组件子集，不得为凑数强迫单一作品使用全部19个组件，也不得以组件文件存在或静态截图代替功能验证。H1/H2/H3的专业判断按现有合同执行，不另造方法编号。

**八维进度报告口径**：八维结构及“同一真实作品、同一任务最终贯通”的整体准出条件保持不变；`0/8 OVERALL_HOLD`只表示尚未取得八维同一作品整体验收，不得被解释为代码完成率或“没有进展”。每个维度的进展必须分别报告五类证据状态：①能力已实现（源码/数据合同存在）；②上下游已集成（真实调用与数据交接成立）；③相关环境已验证（精确测试、环境与正反结果）；④同一真实任务已有节点证据（同一Creator/Project/Root/作品及精确对象）；⑤Owner体验/最终验收。五类状态不得相互替代，不折算成百分比，不另立验收分母；整体M5仍须八维全部满足原矩阵后才能准出。

**作品人文质量要求**：作品质量不是独立的第九维，而是第3维证据与第5维创作的必验内容。至少核验历史认识增量、时间/空间/人物/制度/日常生活之间的关系发现、跨地域或同时代比较的适用性、与当下生活的连接、叙事探索乐趣及视觉表达是否帮助认识变化；同时明确区分原始材料、史实主张、转引、作者/Agent解释与推断。Owner对作品的最终判断不能由Gate、测试数量或组件数量替代。

#### C. M5目标驱动：主干优先、必需支管随入、其余连线后置

**业务主干**

Studio 受权委托与研究意图 → 统一检索 L0—L5 并核权利与当前资格 → 按缺口选择 D00—D05 的必要工序并取得对应独立 G0—G5 → 可追溯知识资产与合法研究读 → 导演与 WorkRevision → Admin 回链、运营审核、作品资格与媒资许可 → 精确发布 → WATCH 消费与即时撤权。

1. **固定同一真实任务。** 在持久非生产环境沿同一 Creator、Project、Root、原件版本及作品修订推进，按 §3.6 B 验收，另以至少两个非模板题材验证 Studio 委托、合法来源接入、G0 和 Admin。每批找最前一处阻断，核对上游真实输出、下游消费、精确对象和回执。优先修交接合同，能力缺口在原职责内定向补齐。
2. **先查可复用资产。** 统一查询有权访问或明确共享的 L0—L5，核来源版本、逐动作权利、ACL、用途、consumer、scope 和当前资格。Studio 上传或指定资料为可选输入，按原件、研究成果、笔记或创作素材的各自合同处理。
3. **按缺口使用唯一 Runner/Registry。** 缺来源时才发现和获取，已有原件时只补缺失的登记或审签，已有合格结果直接复用。Runner 从 `from_stage` 到 `to_stage` 连续执行；跨阶段复用须具备精确 typed input 和当前上游资格。保留 L、D、G 的各自合同和边界。
4. **随交接补齐条件。** 身份、ACL/RLS、原件与私有存储、Provider 外发与费用、独立 Reviewer、资产合同、H1/H2/H3、19组件、媒资权利、恢复与撤权按实际动作核验。缺授权、证据或费用核对时，该动作 HOLD。优先打通同一任务的下游接收，验证正反、幂等和恢复；独立且已获授权的工作可继续。HOME/EXP 扩展和跨模式深链按后续范围推进。
5. **以下游回执关闭断点。** 每批将最远可信节点、最前阻断、复用和回归证据记入 `progress.md`，将当前运行事实记入 `CURRENT.md`。M5 后按 §5 接续 M6—M8。

<a id="m5-continuous-assembly"></a>
<a id="d-m5完整成果继承与连续总装执行安排owner要求落文2026-11-16"></a>

#### D. M5按设计复用与连续总装执行安排
按 §3.6 C 推进同一作品，按[TASK_EXECUTION_PROTOCOL.md](TASK_EXECUTION_PROTOCOL.md) §5—§7完成验证、状态标注与记录。每批在真实用户入口补通相邻交接。

**1. 有界实施核对：按需复用，不设历史审计前置**

每批围绕当前最前断点，在当批`progress.md`简要写明以下五项，关联现有`target-diff.csv`原路径/ID，不另建成果库。该记录服务实际施工，不要求完成全量历史核查后才能改动：

- 可用基础：注明本次实际复用的当前模块及有效测试/回执；只有需要追溯旧成果时才引用相关R编号或历史批次。缺旧回执可在当前合法环境定向验证，不将历史证据完备作为开工条件，不凭文件存在判业务PASS。
- 当前实现：定位实时main调用入口、上下游字段、持久化与权限边界，说明实际复用的函数/仓储/服务。文件存在只证明定位，不证明接口可用。
- 具体差异：分清代码缺口、配置/凭据/宿主缺口、现行合同变化及仅缺真实运行证据。云端行数为0不等于功能未实现，旧库不可达不等于旧成果作废。
- 最小改动：列出允许改动路径、受影响边、POS/NEG/AUTH、回滚/失败关闭和下游接收检查；拟新建或替换实现须说明当前设计要求及现实现为何不能满足；在原职责内受控替换，不建立平行Runner/Registry/Gate/账本，不因历史实现存在禁止必要修复。
- 证据继承：哪些旧证据仍有效，哪些因代码/合同/环境变化需重验及理由。只重跑受影响范围；历史签名不能复制为本次资格，历史原件不得混同其他馆藏/版本。

**2. 复用索引**

按受影响工序查 [D00—D05成果索引](../../results/MAB/M5_D00_D05_FULL_CHAIN_INHERITANCE_CURRENT.md)、[target-diff.csv](target-diff.csv) 和 [施工证据账](progress.md)。代码和验证入口见本节工作包。继承证据须与现行合同、代码和环境相符。

**3. 固定总装对象与一次有界接续准备**

准备与首个执行批合并，不设需要Owner再次签字的新停点，不等全仓或全部模块盘点完才启动真实集成：

1. 按[TASK_EXECUTION_PROTOCOL.md](TASK_EXECUTION_PROTOCOL.md) §5核main、CI、工作树/独有成果、无并发写入、自动生产部署隔离；核当前环境连接能力，不读取或输出密钥。若新的事实推翻旧断点，先保存原始证据并定向改判，不能照旧摘要施工。
2. 优先恢复已经存在且合法的真实Studio作品任务；不存在才经正常UI/API建立一项。固定Creator/Project/root_task与作品身份，在原progress记录非敏感ID、题材、来源/版本/字节hash/locator/权利证据引用、asset@revision、WorkRevision、run/Receipt及运行入口。未产生字段写“尚未产生”，不填样例UUID，不代登录Owner。
3. 同Root允许按既有状态机产生关联的阶段run或恢复attempt，须记录关联、幂等键和前次终态；不得为避开失败换Root/样板/环境，或覆盖不可变审计。纠错以新revision/新决定完成；不得手工灌合格候选或拼接不同实验为本任务成果。
4. 记录Studio、PG/Storage、Private Worker/授权服务、独立Reviewer、Runner、Provider分别由何宿主/身份承载、如何启动/重启/停止、依赖哪些安全配置名称、如何验证恢复及费用。按Owner已批准的云端优先路径验证现有有界请求执行适配；受保护Preview READY不证明执行器/Reviewer已可用。Vercel Function的spawn/unref不构成持久Worker已验；有界执行须验证认领、超时HOLD、终态、幂等及后续合法恢复，持续宿主按真实需求选择，不要求先回原Windows，不另造调度平台或未经授权订阅。
5. 在同批progress给八维逐项关联已证范围/旧证据/剩余差异/恢复条件及用户最远可用节点；尚未核清写未知，不阻止不依赖它的工作。不新增并行进度表/完成率。

**4. 连续施工工作包：复用→差异→真实下游接收**

以下是§3.6 C主干的展开，**不是六个必须重新报批的阶段，也不是必须顺序完成全部前置才可写下一包代码**。运行推进沿同一任务最前阻断；环境缺口只阻断依赖它的动作，可在同一main定向修已确认且不依赖它的代码缺口。一个执行方串行写入；授权、安全和专业门禁在相关动作前满足。若某包已由当前有效证据完成，直接继承后继续。

| 工作包（八维关联） | 继承与改动入口 | 本包动作和真实可见交付 | 受影响正反/恢复及回退 |
|---|---|---|---|
| **Studio统一知识资产检索与生产能力统筹调度**（1/3，涉及2时同步） | 继承原件、现有资产与独立审核能力、六阶段唯一Runner/Registry、现有L5 read-model、项目内L0—L4读取、外部来源发现、私有原件/Reviewer/Gate | 先从Studio自然语言→Brief/Plan，建立统一L0—L5知识资产视图/检索契约，汇合现有项目内资产读取与G5合格发布知识读取；逐项核精确版本、来源/权利、Owner/Project/共享范围、用途/consumer/scope及对应资格。Agent依据目标成果和局部缺口，从D00—D05整体生产体系选择最小必要阶段/依赖子图；复用已合格成果，不重跑已完成上游；上传原件/研究成果/笔记/创作素材作为可选输入并正确归类。沿用现有唯一Runner/Registry与独立Gate，不新建平行资产库/生产链。打通同Root实际运行、真实Receipt、Studio显示统一资产状态/生产进度/HOLD及恢复；底层存储分区仅作为适配器，不暴露成两套用户流程 | Owner/Project/共享范围、L层资格、用途/consumer、权利/版本/locator、错root、重复/过期Receipt、对已有各层级成果重复获取、重复读取、重复生产均做正反；跨Owner、匿名、撤权拒绝；进程中断和重复请求不丢任务、不重复收费。失败关闭相关新写入，保留合法既有知识、原件及审计 |
| **D00—D05连续生产与独立Gate交接**（2/3） | 继承R01/R02/R05/R07/R08/R10，原`orchestrator.mjs`、私有Adapter/Worker及H05存储 | 以唯一Registry为阶段/层级/Gate映射，逐一核对D00—D05的真实输入输出、持久对象、精确artifact revision、依赖快照和独立Gate当前资格；继承现有私有原件Worker、Runner、stage adapters及D01→D02 typed接线，按本次真实任务的可用合格输入选择合法起点与连续执行区间。按 CURRENT 定位同一任务已到达的节点，只验证下一处实际交接；不得把这些阶段拆成新的独立生产系统，也不得仅包装字段、编造观察/默认方法/默认PASS。只有真实邻接合同失败才定向修复；专业内容确需模型时先满足本节费用和合法外发条件 | 无当前G1/错read_unit/revision/project/root、篡改内容/摘要、无权外发/超预算拒绝；模型超时/未知费用持久HOLD并对账；失败维持原typed守卫和已合格L1，不回滚为候选直通 |
| **知识资产合法消费与研究成果深化**（2/3） | 继承R01/R02/R05/R07/R08/R09及现有W/A/P实现；同一Runner逐个相邻接口 | 承接同一知识生产链已取得资格的成果，按研究需要形成主张、时空关系、人文解释及必要的L5消费分面；统一呈现为同一知识资产体系中的不同层级成果，不另建“L2之后”的第二条链。每次仍核精确输入输出、依赖/用途/consumer和对应独立Gate；模型解释、原文、转引、推断分层；同Root记录Agent/Provider各自真实贡献、hash/Receipt，不把一次Provider调用称互补 | 错来源/范围/用途/方法、过期上游、冲突/反证、撤权和摘要不符拒绝；检查恢复不重复生成/计费。失败保留上一合格成果，按合法checkpoint恢复；不得搬回旧自签/直接Provider路径 |
| **研究消费→资产→Studio作品修订**（4/5，1/2随任务回核） | 继承R03/R04和13类资产/研究读、现有导演/组件/修订服务 | 已有合法研究读在允许L层即可接入，不人为等所有L5分面；同作品保存来源/依赖/使用史，实际预览、局部编辑、保存、退出/重启恢复并形成不可变WorkRevision；在真实内容中逐项核H1/H2/H3、19组件职责 | 跨Owner、无权来源、旧revision、并发CAS、重复提交、任务删除后永久资产保留；禁止内部研究缓存绕过公众资格。失败恢复合法旧修订、关闭不合格新发布，不覆盖资产正文 |
| **Admin→精确审核/发布→WATCH/撤权**（6/7/8） | 继承R03/R04及原Admin/资格桥接/运营/消费/撤权实现 | Admin对本作品实际条目逐条回链；独立资格及媒资逐动作许可、运营审批齐备后，在具名非公众集成入口原子发布精确WorkRevision；WATCH读取同修订，实际退回/修订/撤回/恢复。不得因本包文字而生产部署、公众开放 | Reviewer分权、错revision/媒体许可/consumer、发布半失败/重复发布、权限过期/撤权后的新请求及缓存失效；保留已交付字节不可逆边界。先阻断失权消费，恢复不得复活旧许可或覆盖撤权审计 |
| **M5八维收口与Owner体验**（1—8） | 继承全部有效局部回执、原13类型、19组件与非模板题材证据及原多角色测试 | 从同一作品逐项对照B节，不加新分母；13类型级真实正反完整，作品不适用者说明；19组件职责逐项证实；两个非模板主题沿用有效证据并只补受影响差异。交付入口、角色、作品/任务定位、复现步骤、预期与失败恢复，工程先自验再请Owner实际体验 | 工程正反未验不能把排错交Owner；任一八维HOLD保留准确阻断，不自签M5。M5满足并签收后，M6全量合同、M7双课题、M8投运按原边界另行推进 |

**每包可执行验证入口**：复用原命令，不把列出命令当运行结果；依赖安装使用仓库固定lockfile，不输出.env/凭据。DB/HTTP脚本须先读其环境与fixture限制，合成PG链不得被指向持久开发库，不能为“跑测试”清库。

- 源码前沿：`node --test tests/data-production/orchestrator.test.mjs tests/data-production/private-evidence-adapters.test.mjs tests/data-production/private-candidate-worker.test.mjs`；G绑定涉及`gate-stage-candidate-selection.test.mjs`、`gate-stage-output-attestation.test.mjs`时纳入同目录定向测试。
- 数据库/Gate：继承`tests/data-production/m5-root-g0-handoff.integration.mjs`、原私有原件/来源/资产集成用例，按`scripts/test-k3-db.mjs`及`.github/workflows/mab-isolated-db.yml`的隔离流程验证；当前持久真实任务另留实际PG/HTTP回执，不能以合成用例替代。
- 浏览器/原件/作品：继承`tests/e2e/private-original-http.spec.ts`、`tests/integration/m5-batch-h.integration.ts`、`scripts/test-mab-http.mjs`，检查原先手工/超级用户假设，仅适配现行差异；旧脚本存在不等于可直接作本次验收。
- 受影响类型/组件/Provider/消费路径：沿原测试补缺失断言；按[TASK_EXECUTION_PROTOCOL.md](TASK_EXECUTION_PROTOCOL.md) §5—§7执行必要typecheck/unit/production-boundary/build、权限与恢复验证及状态记录，并在main提交后核精确SHA CI/job。不可达写NOT_RUN/DEFERRED_ENV。

**5. 防反复、进度与工期约束**

- 每批最多三项关联实现操作后留检查点；符合既有授权即可继续下一批，不为批次结束再请Owner重复批准。单main提交前后核版本/并发；提交后CI红灯定向修，不强推、不放宽负例，不自动发布生产。
- 每批按本节D.1—D.5及[TASK_EXECUTION_PROTOCOL.md](TASK_EXECUTION_PROTOCOL.md) §7记录“可用基础→精确差异→改动→下游接收→回归→HOLD/恢复”；**对Owner报进展以§3.6 C业务主干的步骤完成度为主**：按主干段逐段标“已验/在跑/未启”，展开生产链 D00—D05 与 G0—G5 的节点进度，再报同任务最远已验节点与下一最前阻断。八维只作为 M5 准出条件保留，不再用 `0/8 OVERALL_HOLD` 作进展汇报项（该值的含义见 §3.6 B 进度报告口径）；该步骤计数直接由主干派生，不新增并行进度表、不折算成百分比、不替代八维准出。新增用户操作须实际重入可重复、既有合法路径仍可用；安全修复/必要依赖/代码单测也可构成有限工程成果，但须说明尚未扩大用户可用范围，不能报业务完成。
- 相同环境/输入/前置下两次失败后停止该操作，保留原始错误、排除项、剩余原因、影响和最小恢复动作；新窗口/新提示不算前置改变。连续两批仍未前进且无明确依赖消除时，复核根因与施工范围，停止无证据重试，继续不依赖该阻断的既有READY工作。
- 已证代码缺口可在运行受阻时定向适配；例如C01 L1→D02已补则转真实验证，后续未证接口不能照旧断点重做；不得以云端未实跑为由全面停工，也不得以代码修复绕过真实G1/权利/费用前置。若全部可执行工作受阻，给出具名宿主/权限/输入、已有安全命令或需实现的最小步骤、预期正反和返回条件，不用“缺环境”泛称。
- 文档维护按 §0.3 执行。
- 首个接续批结束须给上述工作包的工作量区间、可用执行时段假设、依赖、未知项及估算依据；不以commit/测试数折算完成率。首个真实G1→D02交接完成后，以实际接线/审核/专业生成成本修订M5交付日期区间；每批记录剩余量与偏差。尚无测量依据的包标“待实测估算”，不能编造日期，也不能将“等全盘评估完成”变成长期停工理由。
- M5八维完成、M6完整回归、M7跨题复用和M8受控投运分别报告剩余工作和授权。验收时的可用入口、宿主持续性、恢复/撤权及Owner体验必须存在；不得把短期演示结束后的不可进入系统称为交付。

**6. 新窗口执行责任与授权边界**

从[现行工程交接入口](ENGINEERING_HANDOFF_CURRENT.md)接续；其内容只指向本PLAN，不另立任务。工程执行方负责环境核验、增量配置、最小修复、真实自验及记录；Owner只承担必要裁决/新增费用/确属Owner的登录与专业签收，不能把日常集成排错转嫁Owner。现有开发库授权按§0有效继承；正式投运、公众开放、新增费用/凭据权限及独立专业资格边界按[TASK_EXECUTION_PROTOCOL.md](TASK_EXECUTION_PROTOCOL.md) §5及现行专业合同，不因“完整施工”泛化授权。

<a id="studio-d00-handoff"></a>

**7. Studio 缺口路由与 D00 原件接入**

1. Studio 先按 §3.6 C 复用授权知识。仅当 Project 范围的正式查询完整、未降级、未截断，且确实缺少可复用合格来源时，才触发既有候选发现。Project 范围的缺口只适用于该 Project。查询不完整、权限错误或结果不确定时保留相应 HOLD。
2. 沿同一 Creator、Project 和 Root 复用既有候选和获取适配器。核验来源定位、版本、逐动作权利及所需外发许可。允许获取时持久化至私有存储，由服务端回读 SHA 和字节数，再登记 Source → Version → Raw，关联原件、Owner/Project 及获取回执。
3. 将精确 `original_id` 和来源绑定交给既有 D00 Worker。验收以同一任务的获取、权利、字节回读、登记和 Worker 接收回执为准。重复请求应幂等；缺权利、缺字节或校验失败时，保留候选与明确的阻断原因。
4. 真实执行 D00/G0 前，验证所依赖的独立 Policy/Reviewer、Cloud Executor 及低权 Worker 身份。随后按 §3.6 C 推进必要阶段及同一作品的创作、审核和消费。通过持久 checkpoint 和 Receipt 恢复；已结算模型步骤仅复用可验证输出。缺少可靠输出时保留原记录，按既有授权处理与原 Root 关联的后续尝试。

运行前沿见 [CURRENT](../../../CURRENT.md)，历史证据见 [progress](progress.md)。

## 4. 主干衔接与必要条件

实际交接按 §3.6 C/D 执行，适用的安全和专业条件见 §3。公开消费须具备精确 WorkRevision、独立 G5、媒资许可及 Operator 批准。

## 5. M6—M8后续工程阶段边界

M6、M7、M8属于M阶段工程施工与准出，不属于PDW产品设计工作流。M5按§3.6验收。以下保留原有阶段施工范围与准出要求，不因PDW章节重排而删减。

### M6｜全量合同回归与延期能力闭环

依赖：M5真实作品八维准出，且适用的安全与专业条件均有有效回执。

- [ ] 85 API逐ID确认合法、错误、鉴权、版本/并发、幂等与wire兼容；仅同名路由存在不能通过。
- [ ] 152动作逐ID核前端触发→handler→API/事件→持久化/授权→界面状态，覆盖62模块和五图归属。
- [ ] 63方法/19Skill、H1/H2/H3、19组件及专业验收条款分别映射测试或明确激活延期。
- [ ] 开发 Skill 自生长闭环按「回执真实采集→候选生成→Owner 具名确认后激活」逐段验收；若当前仅有人工投喂与惰性候选建议，须在本项显式标延期，不得按 Skill 文件存在算闭环完成。
- [ ] 验证AT-01—16、X1 A01—A07、Gate合同26项及相关安全反例，不以方法/组件数量直接算运行通过。
- [ ] 对L6—L8及完整EXP形成设计冻结、实现、测试、启用四列账；实施范围内全部闭合，晚启用部分提交具名排期。
- [ ] 完整仓库类型检查、构建、既有回归、集成、E2E及设备体验检查；使用仓库现有验证脚本。

- [ ] 吸收③（附录D）：7 份代际合同与 3 份 requirements 验收矩阵完成逐字段 diff 合并入库；7 份合同生效切换留待 M8 并需 Owner 具名授权；未完成不得关闭 M6。

验收：全部分母逐行有结果与证据；核心准出不允许未关闭P0/P1或关键链路NOT_RUN。延期项只能标延期，不计入完整运行验收通过。

### M7｜KAD5关联双课题真实验收

依赖：M6核心链路通过、合法原件、真实Provider权限/预算及Gate启用范围具备。

A：隋唐大运河及江南水路连接。B：宋代江南运河沿线的城镇与日常生活。

- [ ] A首次即双主体协作；至少一份合法可校验原件、一段可回放读取、一条材料观察，向有据主张及人文解释延伸；不足如实HOLD。
- [ ] A保存research_brief、source_anchor、reading_note、evidence_note及研究集合等真实asset@rev，并留永久委托回执。
- [ ] B开题合法检索A，精确复用至少一个稳定修订；源项目与目标项目分别鉴权。
- [ ] B新增来源、读取、关系或人文发现至少一类，保存证据与不确定性；重复摘要不能记增长。
- [ ] 通过创作、Admin条目、合法发布/观看、撤权及恢复，保存provider/版本/费用、DB迁移及G决定引用。

逐门保留KAD5原编号A1/A2/A3/A4/B1/B2/P1/G1/O1；其中G1是该验收表的“恢复安全”行名，不等同专业G1读取资格。真实研究无原件或资格时可交诚实失败报告，但不能签`KAD5_VERIFIED_LIVE`。

跨题复用记录至少含：`A_project_id,A_asset_id,A_revision_id,B_project_id,B_reuse_event_id,requested_action,rights_decision_ref,actual_source_locator,B_new_asset_revision_ref,knowledge_delta_type,qualification_state,work_revision_id,used_at`。

### M8｜生产授权启用、旧运行代际退役与交接

依赖：M6/M7结果及具体投运范围审定；若仍有延期项，交接明确为核心范围阶段交付。

- [ ] 形成可审阅发布包：准确commit、构建/测试报告、Schema差分、备份ID、恢复实测、权限/策略清单、风险与回退触发条件。
- [ ] 对权威入口切换、真实DB/Storage变更、Gate启用、main推送及生产部署分别记录既有或新增授权范围；不以PR/分支合并作为执行步骤。
- [ ] 正式生产运行资格、旧运行代际与权限、数据和兼容路径按受控切换退役；归档剩余只读运行资料，保留回退。
- [ ] 先在隔离/预发验证兼容，再按窗口执行生产迁移、切换及部署；记录各步骤SHA、操作者和结果。
- [ ] 运行冒烟覆盖本人导入、跨用户拒绝、候选待G、合法发布/消费、撤权及恢复检查；新旧合法能力回归。
- [ ] 建立经授权的**Owner首用户私有入口**，公众仍不开放；真实浏览器从首页、登录、Studio、Admin、独立审核/发布、WATCH和已启用探索角色走完实际数据链，完成多角色POS/NEG/AUTH、可恢复与撤权验证。不得以管理员全权账户代替真实独立Reviewer，也不得以无数据演示代替内容可用。
- [ ] 满足[TASK_EXECUTION_PROTOCOL.md](TASK_EXECUTION_PROTOCOL.md) §5.1 E“具备对外开放条件”的全角色体验、权限、性能/稳定性、原件和媒资权利、日志监测、备份恢复、回滚与发布门；未覆盖的角色/功能标HOLD，不得谎称全功能可开放。
- [ ] 更新CURRENT真实状态，工程执行方先完成工程自验及投运验收报告，Owner再从各真实角色进行人文体验、业务和可开放级签收；未完成项逐项HOLD并给下一批计划。

回退：优先关闭新入口/新写入，按已演练的兼容方案回到仍合法版本；DB和对象需一致恢复，撤权审计必须保留并重放，不盲恢复旧公开权限。



## 6. 产品设计深化与设计工程衔接工作流（PDW）

**定位：** PDW是独立于M0—M8的产品设计深化与工程衔接工作流，不替代工程施工、真实运行或生产准出，不改变D00—D05、L0—L8、G0—G5、Runner/Registry及既有专业合同。

**唯一顺序：** PDW-00全平台统一体验底座 → PDW-01 HOME继承性完善 → PDW-02 Studio工作空间重构 → PDW-03 EXP → PDW-04 Admin → PDW-05个人空间 → PDW-06 WATCH浏览与内容消费。不得跳过、合并或并行启动工作包。每项须按正式入口和本节阶段安排完成，并达到规定的Owner签收/准出条件后，方可启动下一工作包；PDW-06内部R1—R5按本工作包阶段门顺序执行。

**工作包纳入历史与正式效力：** PDW-06并非PDW最初规划时即存在的工作包，而是在PDW-05推进过程中，因WATCH浏览与内容消费工作面需要独立完成产品体验、全平台继承和M5工程合同映射而后续增补。增补后，PDW-06正式纳入唯一顺序并置于PDW-05之后，成为第七个正式工作包；不得因其后续增补而将其降为附属任务，也不得倒改早期计划版本，抹去其后续纳入的历史。

**递进式设计与HTML原型继承规则：** PDW-00至PDW-06是一个产品设计连续演进过程，不是七个互不相关的页面设计，也不是七套并列的全平台原型。后续工作包必须在前序已签收成果上继承、叠加、校准和深化；HTML原型按实际工作阶段沿用前一有效父壳/整合成果逐步演进。早期原型文件是各阶段形成过程、阶段性体验和版本差异的参考与溯源材料，不构成当前并列有效的全平台原型基线。当前唯一完整全平台整合HTML原型为PDW-06 R4；PDW-00至PDW-05阶段原型不得与R4并列作为当前全平台原型使用。R4是最终整合表达基线，但不取代七个工作包各自最新正式签收成果所承担的专项规则、行为/数据/权限合同、独有责任、工程映射和未关闭事项。

### 6.1 统一执行与关闭要求

每个PDW工作包必须：确认权威输入与范围；盘点本工作包明确授权范围内的既有成果；按需核验当前main代码；完成本工作包负责的用户旅程、信息架构、关键状态和人工控制点；遵循统一视觉系统交付完整、可操作的HTML交互原型；HTML是唯一视觉/交互原型交付物，不再制作或要求概念图图片；完成本工作包范围内的设计—工程映射；列出Owner体验验收任务和失败判据。模拟内容必须明确标注，不得冒充真实运行能力。**PDW-00为全局底座例外：不得开展六个页面的专属设计继承研究，不定义其内部信息架构、内容舞台或业务流程；六个页面只用明确占位表示。**

#### 6.1.1 统一设计—工程交接契约（PDW-00至PDW-06强制适用）

七个PDW工作包共同适用的详细设计规范、组件与行为契约、工程映射、原型及验收交接标准，统一见[PDW统一设计—工程交接标准](../PDW/PDW统一设计—工程交接标准.md)。本计划只保留各工作包的顺序、范围、专属责任及阶段门；具体执行时必须按该标准和对应PDW正式入口共同核验。已签收成果可继承，不为满足格式而重做；发现冲突按Owner裁决和本计划的权威冲突规则处理。

### 6.1.2 PDW全局阶段门：先完成全部设计与交接，再进入统一工程阶段

**本条是PDW-00至PDW-06的强制总阶段门；优先于各工作包旧有“签收后即可施工/接续实施”的历史措辞。** 五层交接标准仍按§6.1.1逐包执行，但单个工作包完成交接文件，不构成该工作面的工程施工授权。

**PDW设计阶段｜全工作面设计与交接准备（PDW-00→PDW-06）**
- 严格按§6.1规定的唯一顺序逐包开展设计；前一工作包的设计成果经Owner签收后，方可启动下一工作包设计。PDW-00签收后可启动PDW-01的HOME继承性完善设计；PDW-01该项签收后可启动PDW-02设计，后续依此类推。
- 每个工作包均须形成§6.1.1规定的五层交付包，完成Owner设计/交接签收。单包完成状态统一记为`DESIGN_COMPLETE / HANDOFF_READY / IMPLEMENTATION_NOT_STARTED`；如仍待Owner审阅，保持实际审阅状态，不得提前标记完成。
- **PDW设计阶段期间不得启动PDW-00至PDW-06对应的新页面/全局体验专项业务代码施工。** 完成PDW-00全局底座交接文件，不得提前施工全局组件；完成PDW-01 HOME继承交接，不得提前施工HOME；其余工作面同理。原型与文档是设计交接资产，不是工程施工。
- PDW-01既有HOME专项设计的`CLOSED / OWNER_APPROVED`历史签收继续有效；当前待完成的是PDW-00签收后的全局规则—HOME继承性完善，不得把既有签收误写为该继承性完善已完成。
- PDW-03至PDW-06按既定依赖顺序启动设计；PDW-06必须等待PDW-05正式签收后启动；不得为了并行施工而提前启动，也不得因施工冻结而跳过设计。

**原型成果递进与阶段B继承基线：** 阶段B不得把PDW各阶段HTML当作多套并列设计输入。必须以PDW-06 R4最终整合HTML为唯一全平台视觉/交互原型基线，并按实际问题定点读取PDW-00—PDW-06正式入口、最终关闭报告和专项责任成果。PDW-05 V1.1仅是PDW-06 R4的直接历史父原型；PDW-00至PDW-05其他HTML仅用于演进过程参考、历史核对和专项溯源，不得取代或并列于R4。R4未完整展开的专项细节仍须从相应PDW正式签收成果继承，不得因R4为唯一原型而遗漏。

**阶段B｜工程交接与施工准备（详细执行结构见§7.1）**
- 阶段B仅在PDW-00至PDW-06全部达到设计交接关闭状态、逐包Owner签收后启动。
- 阶段B继承既有《墨痕全平台统一工程交接审查与实施基线》V1.0及其有效源码证据、工程裁决、阶段C任务建议STC-00—STC-06、R-01—R-13回归范围；不重做PDW、不重复宏观审查、不开展无依据全仓扫描。
- 阶段B须完成基线锁定、设计—工程逐项映射、差异裁决、全平台工程施工图册、施工批次/依赖/回归整合，以及唯一报告自检。分类采用本计划§7.1规定的`UI_ONLY`、`ADAPT_EXTEND`、`NEW_ENGINEERING`、`HOLD / DEFER`。
- 工程施工图册必须覆盖全局体验底座、HOME、EXP、Studio、Admin、WATCH、个人空间及跨工作面关键旅程；须足以让开发平台明确保留、调整、替换、新增、禁止修改的对象，以及依赖、授权门和验收方法。
- 阶段B宏观报告V1.0不因本次计划修订失效；施工图册增量须整合进同一阶段B正式报告的后续修订版，不另立平行权威报告。阶段B整体准出必须同时满足宏观审查和施工图册要求，并经Owner正式签署。
- 阶段B不实施代码、不修改M5专业合同、不解除HOLD/DEFER/NOT_RUN/NOT_VERIFIED。未签署前阶段C保持未授权。

**阶段C｜工程实施与验证（详细执行结构见§7.2）**
- 阶段C仅在阶段B全部子阶段完成、唯一阶段B报告经Owner正式签署，且Owner另行明确阶段C启动授权后启动。
- 阶段C先冻结本轮获准批次、范围和禁止变更项，核实main、CI、环境、数据库、权限和部署基线，再按阶段B批准的STC-00—STC-06任务实施；不得顺带实施未授权工作。
- 每批必须分别记录施工完成、批次验收通过或未通过、测试证据、代码提交、部署状态、缺陷及回归结果；未运行测试不得标PASS。局部页面可见或单一接口成功不等于完整业务链通过。
- 全部批次完成后，还须通过跨工作面集成、缺陷修复与回归、全平台最终验收，并由Owner正式签收。阶段C完成不自动解除历史M5 HOLD；仅可关闭授权范围内且证据充分的事项。
- 阶段C严格遵守M5及D/L/G、身份权限、数据真源、Gate、Registry、Runner、费用、生产发布和回滚治理。发现设计/合同冲突先暂停受影响范围并走变更治理，不得自行猜测或改写签收设计。

**PDW与M5/M阶段的并行边界**
- 阶段B/C是PDW全平台设计完成后的统一工程交接与实施阶段，不替代M0—M8的既有专业工程主线，也不追溯撤销既有独立授权。
- M5既有业务合同、已授权施工批次、必要安全/数据完整性/CI阻断修复继续按原计划和授权执行；不得借本阶段门扩大其范围。
- WATCH产品体验与继承设计归PDW-06；M5继续负责作品/修订真源、Admin发布治理、媒资权利、消费资格、撤权及服务端合同实现与运行验收。PDW-06及阶段B/C均不得复制或改写M5业务真源和合同。
- PDW设计签收、阶段B报告存在、阶段C批次施工完成，均不能单独替代对应层级的运行验收或Owner正式签收。

### PDW-00｜全平台统一体验底座设计补强

状态：DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED。Owner已于2026-11-28正式签收PDW-00设计与五层交接材料；唯一入口：[PDW-00正式入口V0.9](../PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md)。签收仅允许启动PDW-01 HOME继承性完善设计，不构成PDW专项代码施工授权。PDW-00全局组件及其他页面专项施工仍须等待PDW-00至PDW-06全部签收、阶段B全局交接审查通过及Owner统一实施授权。范围仅包括：同一个墨痕Agent的全局统一身份与服务入口/面板/用户控制/上下文与权限边界；六个工作面共用的桌面顶部导航、账户/角色入口、全局页尾和移动端底部导航；全站基础视觉Token与共用组件规则；六个页面的中性占位；完整可操作HTML交互原型及全局层设计—工程映射。明确排除六个页面的专属设计继承研究、页面内部布局/信息架构/业务组件/业务流程设计。不得修改业务代码、API、数据库、权限/RLS、CI或部署。PDW-00经Owner签收后方可启动PDW-01设计；任何PDW页面/全局专项施工均须等待PDW-00至PDW-06全部完成并签收、阶段B全局交接审查通过及Owner统一实施授权。

### PDW-01｜HOME CEI继承性完善（详细执行与交接标准见PDW-01正式入口V1.5 §27）

既有CEI HOME专项设计交付保持`CLOSED / OWNER_APPROVED`，不重做。本轮PDW-01已完成V1.8.3主体恢复、PDW-00 V0.9全局继承映射、V0.3可操作HTML原型及五层交付材料执行方自检，正式关闭。唯一交付原型为[PDW-01 HOME V0.3](../PDW/prototypes/PDW-01_HOME_CEI_V1.8.3_PDW00视觉统一校准_可操作原型_V0.3.html)，提交`86a7567e2e19575753589ac6bea6b1b4d6d567d4`，Blob SHA`77738a04b25a8364194adddf17a571eaefe88ce3`；V0.1/V0.2仅作历史记录，不再作为验收版本。Owner仅验收原型效果，已认可V0.3；技术文件、五层映射、版本/路径/提交、工程边界及验证记录由执行方自检，结果`FIVE_LAYER_HANDOFF_SELF_CHECK_PASS`。工作包状态：`CLOSED / DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED`。浏览器真实运行、多视口、触屏、键盘/屏幕阅读器及减少动态偏好运行时验证仍为`NOT_RUN`；真实EXP/Agent/权限为`NOT_RUN / OUT_OF_SCOPE`，不得宣称运行PASS。唯一入口：[PDW-01正式入口V1.5](../PDW/PDW-01_HOME_CEI工程衔接入口与审查报告_V0.1.md)。PDW-01关闭允许启动PDW-02 Studio设计，不构成HOME代码施工授权；仍须等待PDW-00至PDW-06全部签收、阶段B统一工程交接审查及阶段C Owner明确施工授权后才能施工。

### PDW-02｜Studio工作空间结构重构

状态：`CLOSED / DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED`。Owner于2026-11-29确认Studio V0.2原型暂时认可，并要求执行方完成PDW-02技术交付自检与任务收口；本轮据此完成设计级签收与五层交接自检。唯一入口：[PDW-02正式入口V1.1](../PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md)。

五阶段“委托—研究—认识—创作—交付”及U0—U4 Creator人工决策关口、准入/退出条件和受控回退均已落实；U0—U4不与D00—D05、L0—L5、G0—G5内部生产链编号混淆。每阶段均明确“用户必须看到、用户必须决定、常规幕后执行”，舞台以可视对象、关系、关键状态和当前决策为主，详细依据按需展开；交付HOLD/UNKNOWN时不得授权提交。

Studio遵循双组件：Studio研究/创作视觉舞台 + PDW-00全局墨痕体验组件。墨痕全局视野优先于当前页面/Project/Task/阶段情境；不新增Studio Agent，不另造状态语义。浮层、桌面固定并列和自由拖动属于同一全局墨痕组件的空间呈现模式，窄屏退化规则与全局状态轴分离。

**唯一Owner体验原型：** [PDW-02 Studio V0.2整合HTML原型](../PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-02_Studio_V0.2.html)，Blob SHA `3034b6964a0c03da6c737ab2dbff96793e5a963a`，提交 `104f890ae72e176327f405e35c220c62a0b3df4d`。文件名版本为Studio V0.2；HTML标题中的全平台整合原型版本标记为V0.4，二者分别标识Studio定向版本与整合外壳版本，不构成冲突。

**五层交付自检：** 设计规范层§24；组件与行为契约层§25；设计—工程映射层§22、§26；可操作原型层§27及唯一HTML；工程实施与验收层§28—§30。执行方复核五层相互一致、关键设计要求均有映射、已知DEFER/HOLD有责任和关闭条件。JavaScript静态语法、HTML标签栈、五阶段渲染入口、唯一全局墨痕宿主、交付HOLD保护及响应式/减少动态效果静态规则检查通过。

**验证边界：** 真实浏览器渲染/点击、多视口截图、键盘、屏幕阅读器、触屏、真实API/Agent/DB/权限、Admin/M5/WATCH端到端均保持`NOT_RUN`；静态检查和原型本地演示不代表真实运行PASS。该限制已在PDW-02 V1.1关闭回执中登记，作为后续统一工程实施阶段的真实运行验收前置项，不伪装为本轮已通过。

PDW-02关闭仅表示Studio设计交付和工程交接准备完成，不授权Studio业务代码、API、数据库、权限、Agent Runtime、D/L/G、Admin/WATCH实现施工，也不启动阶段B/C。PDW-03 EXP设计研究的前置依赖现已满足，可按唯一顺序启动；PDW-04/05仍须等待前序工作包签收。

### PDW-03｜EXP完整探索体验设计与真实主题双组件验证

依赖PDW-02 CLOSED / OWNER_APPROVED。真实主题双组件试验是完整EXP体验设计的验证手段，不等于EXP工作包全部交付。

### PDW-04｜Admin完整治理工作面设计与Agent辅助深化

依赖PDW-03 CLOSED / OWNER_APPROVED。须完成完整治理旅程、角色权限、审核/退回/发布/撤回状态、Agent辅助边界、可操作HTML交互原型和工程映射。

### PDW-05｜个人空间完整产品体验与数据架构规划

**正式状态：** `CLOSED / DESIGN_COMPLETE / ENGINEERING_HANDOFF_READY / OWNER_APPROVED / SELF_CHECK_PASS_WITH_LIMITATIONS / IMPLEMENTATION_NOT_STARTED`。Owner已明确认可全平台整合原型V1.1；R4设计成果整合、设计—工程映射、工程依赖与实施边界审查及R5最终自检已完成。唯一原型保持不变：`tasks/implementation/PDW/prototypes/墨痕_PDW-05_全平台整合原型_V1.1.html`，Blob SHA `da0fe228dea58b0cd1b6a89664491666a08e49c5`。正式入口：[PDW-05入口](../PDW/PDW-05_个人空间完整产品体验与数据架构规划正式入口_V0.1.md)；R4映射与依赖：[R4报告](../PDW/PDW-05_R4_设计成果整合与设计—工程映射及依赖清单_V0.1.md)；最终关闭回执：[R5报告](../PDW/PDW-05_R5_最终交付自检与正式收口报告_V0.1.md)。

**工程交接边界：** 个人空间设计、数据对象语义、页面/功能/交互/权限/Agent映射和D1—D6实施依赖已明确；个人兴趣、旅程、收藏、札记、Resume Index、完整User Level/Grant/Membership服务、Agent个人数据授权、WATCH页面进度接线、导出/删除等仍待工程实施。EXP Operator跨所有者访问须在个人私有数据功能开放前修正。真实浏览器、数据库/RLS、Agent Runtime和生产端到端未运行验证，均如实保留NOT_RUN / NOT_VERIFIED。

**正式关闭范围：** 仅表示个人空间设计交付与工程交接准备完成；不授权生产代码、API、数据库、Schema、RLS、权限或Agent Runtime施工，不代表工程实现或生产验收完成。PDW-05正式关闭后，PDW-06具备按唯一顺序启动的前置条件；阶段B/C仍按§6.1.2执行。

### PDW-06｜WATCH浏览与内容消费工作面完整继承设计

**正式状态：** `CLOSED / DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / SELF_CHECK_PASS_WITH_LIMITATIONS / IMPLEMENTATION_NOT_STARTED`。PDW-06是PDW-05推进过程中后续增补、正式纳入的第七个工作包；其前置依赖PDW-05已满足。R0—R5全部完成；R1 V0.2和R4唯一全平台整合HTML原型均已由Owner签收，R2/R3/R4/R5技术交付由执行方自检通过。R4唯一原型：[PDW-06 R4全平台整合交互原型V0.1](../PDW/prototypes/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html)，Blob SHA `aa2a31a6238d42d793a75d6bb1fdffce8104e00a`，提交 `ff54afba317dc829b1b7448374d6c8137f2f039e`；R4报告：[全平台整合HTML交互原型交付与自检报告V0.1](../PDW/PDW-06_R4_全平台整合HTML交互原型交付与自检报告_V0.1.md)，R5正式关闭报告：[五层交付自检与正式收口报告](../PDW/PDW-06_R5_五层交付自检与正式收口报告_V0.1.md)。R4于2026-12-01获Owner签收，R5已完成并正式关闭PDW-06。R4报告中的`OWNER_REVIEW_REQUIRED`和“未签收前不得启动R5”仅是R4报告生成时的历史阶段快照，不是当前状态。API-081资格复核、watch_sessions迁移应用状态、进度单位/章节映射及生产运行验证继续保持M5 HOLD.

**依赖与权威输入：** PDW-05 `CLOSED / DESIGN_COMPLETE / ENGINEERING_HANDOFF_READY / OWNER_APPROVED`，前置条件满足。PDW-05 V1.1是R4的直接历史父原型，不是当前全平台主基线；R4是唯一当前全平台整合原型。R0报告：[PDW-06 R0｜WATCH现状与全平台设计继承基线盘查](../PDW/PDW-06_R0_WATCH现状与全平台设计继承基线盘查报告_V0.1.md)。R1正式基线：[PDW-06 R1｜WATCH作品世界与沉浸式消费体验架构设计报告V0.2](../PDW/PDW-06_R1_WATCH最小完整体验架构设计报告_V0.2.md)。正式入口：[PDW-06 WATCH浏览与内容消费工作面完整继承设计正式入口](../PDW/PDW-06_WATCH浏览与内容消费工作面完整继承设计正式入口_V0.1.md)。唯一父原型：`tasks/implementation/PDW/prototypes/墨痕_PDW-05_全平台整合原型_V1.1.html`，不得另起孤立WATCH原型或丢失既有工作面。

**任务定位与责任边界：** WATCH负责正式发布且当前可消费作品的浏览、进入和沉浸式消费，并向全局墨痕提供合法、最小且经授权的观看情境。PDW-06负责产品体验、全平台继承研究、现有工程继承核验及设计交接；M5继续负责作品/修订真源、Admin发布治理、媒资权利、消费资格、撤权、服务端接口与运行合同。PDW-06不得复制业务真源、重建消费服务或改写M5合同。

**已签收的R1基线：** WATCH是有编辑立场、有作品关系、有个人记忆的历史人文作品世界；不是视频播放器入口，也不是第二个HOME。编辑策展构成作品展示的稳定组织，个人记忆延续真实观看经历，沉浸式消费以作品本身为主体，全局墨痕理解当前作品与授权观看情境。作品世界、作品进入和沉浸式体验是连续状态，不要求机械拆成三个独立页面。R1定义的是产品架构原则，不代表所有媒介、个人数据或Agent能力已经实现。

**R0工程基线继承：** 当前main已有部分正式作品读取、精确修订、资格检查、私有原件图片代理、出处/依据和撤权重新核验代码；WatchGallery尚未接入API-081进度闭环，收藏/关注/个人空间记录未形成完整接线，related API不构成语义关系，生产全局墨痕接线未证；API-081资格复核和watch_sessions迁移应用状态属于M5 HOLD。R0已完成的源码/测试盘查和证据等级直接继承；后续只针对R2设计新增要求、相关代码变化及当前工程映射缺口定向复核，不重复全量盘查。

**R1—R5正式执行阶段：**

1. **R1｜作品世界与沉浸式消费体验架构：已完成并由Owner签收。** 权威成果为R1 V0.2。后续阶段继承其产品定义、边界和M5约束；除非发现实质冲突并经Owner授权，不得无理由推翻。
2. **R2｜WATCH核心体验结构与交互行为深化（已完成）。** 已形成正式报告：[PDW-06 R2 WATCH核心体验结构与交互行为深化设计报告V0.1](../PDW/PDW-06_R2_WATCH核心体验结构与交互行为深化设计报告_V0.1.md)。报告覆盖作品浏览/选择/进入、沉浸式消费、文本与图像能力边界、进度与个人空间交接、全局墨痕情境输入及提示门槛、跨工作面返回、组件职责、用户旅程、状态/异常/撤权/修订失效与恢复，并保留M5既有HOLD和媒介DEFER。执行方独立自检通过，状态`R2_COMPLETE / DESIGN_SELF_CHECK_PASS / R3_READY`；未制作HTML原型，未修改父原型或生产工程。
3. **R3｜跨工作面关系、数据边界与设计—工程映射。** 在R1/R2已确定设计基础上，细化HOME→WATCH、EXP↔WATCH、Studio→Admin→WATCH、WATCH↔个人空间及全局墨痕的对象引用、最小ContextEnvelope、返回锚点、用户确认、授权范围和重新鉴权；明确作品、精确WorkRevision、观看进度、个人关系/兴趣证据的唯一真源与引用边界。对每项设计要求建立设计—工程映射，至少包含要求ID/用户情境、组件职责、当前main代码路径、源码/测试证据、KEEP/ADAPT/REPLACE/ADD/DEFER、依赖/HOLD责任、验证方法与准出条件。继承R0盘查证据，不重做无变化范围；只对新增要求、关键缺口和当前main变化定向核验。完成M5合同一致性矩阵，严格保留精确修订、G5、rights、purpose、consumer、scope和撤权规则。R3不修改生产代码、API、数据库、Schema、迁移、RLS、权限、Agent Runtime或部署。
4. **R4｜全平台整合HTML交互原型（已完成并获Owner体验签收，2026-12-01）。** 以PDW-05 V1.1为唯一父原型，在原父壳内深化WATCH并交付唯一完整全平台HTML文件：[墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html](../PDW/prototypes/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html)。父原型其余内容经逆向还原核验逐字节一致；HOME、EXP、Studio、Admin、个人空间、全局导航和唯一全局墨痕宿主完整保留。WATCH作品浏览/选择、沉浸体验、章节/依据、全局墨痕情境提示、收藏/稍后继续/札记、个人空间交接、EXP交接/返回及异常情境均已表达，模拟数据/身份/资格/Agent响应明确标识。R4报告：[PDW-06 R4全平台整合HTML交互原型交付与自检报告V0.1](../PDW/PDW-06_R4_全平台整合HTML交互原型交付与自检报告_V0.1.md)。静态结构、6段JavaScript语法、新增ID、父壳继承和响应式规则自检通过；真实浏览器、多视口、键盘/屏幕阅读器、触屏及生产运行均为NOT_RUN/NOT_TESTED，不得冒充通过。状态：`R4_COMPLETE / DESIGN_SELF_CHECK_PASS / OWNER_ACCEPTED`。Owner已于2026-12-01明确认可R4唯一整合HTML原型，R5准入条件满足。R4不修改生产代码/API/数据库/Schema/迁移/RLS/权限/Agent Runtime或M5合同，不解除任何M5 HOLD/DEFER。
5. **R5｜五层交付自检与PDW-06正式收口（已完成）。** 已对照§6.1.1五层标准核验设计规范、组件与行为契约、设计—工程映射、唯一整合HTML原型、工程实施与验收标准；同步核验M5合同一致性矩阵、跨工作面旅程/交接矩阵、HOLD/DEFER责任表、父壳继承及关键交互。R5报告：`tasks/implementation/PDW/PDW-06_R5_五层交付自检与正式收口报告_V0.1.md`。Owner已签收R4体验原型；执行方完成最终自检。浏览器/多视口/辅助技术及生产服务验证仍如实保留NOT_RUN，不作为设计交付PASS。全部未关闭工程事项均保留在M5 HOLD或DEFER清单中，不阻断本次设计收口。

**阶段准入与准出：**

- R1→R2：R1 V0.2已由Owner正式签收；本条件已满足。
- R2→R3：R2体验结构、组件职责、主要交互和异常状态形成完整契约；关键产品原则无冲突；执行方自检通过。若出现超出R1授权边界、改变M5合同或必须由Owner裁决的关键事项，暂停受影响设计并提交明确选项，不得自行决定。
- **R2→R3准入核验：** R2 V0.1报告已逐项覆盖体验结构、组件职责、主要交互和异常状态，并完成执行方自检；未发现需Owner追加裁决的关键产品冲突，R3准入满足。
- **R3→R4准入核验：** R3 V0.1报告已完成四组旅程/六条连接边、数据对象/权限边界、ContextEnvelope边界、M5合同一致性和R2要求逐项工程映射；当前main代码路径及源码/测试证据已定向核验；全部HOLD/DEFER均登记责任和关闭条件；未发现未登记的关键设计空白。结论`R3_COMPLETE / DESIGN_SELF_CHECK_PASS / R4_READY_TO_START`。R4只可在唯一V1.1父原型中制作完整整合HTML；既有M5 HOLD继续有效。
- R4→R5：完整全平台HTML原型交付，父壳与全部已签收工作面继承自检通过，核心WATCH体验路径可操作；Owner已于2026-12-01签收唯一R4原型，准入满足。
- R5关闭：五层交付一致；所有重要要求有可追溯映射；M5合同无擅改；关键HOLD/DEFER有具名责任和关闭条件；Owner完成原型体验签收；执行方正式自检通过。**已满足，PDW-06正式关闭。** 关闭状态：`CLOSED / DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / SELF_CHECK_PASS_WITH_LIMITATIONS / IMPLEMENTATION_NOT_STARTED`。设计关闭不代表WATCH生产实现、M5工程验收或生产运行通过。

**五层正式交付包：** WATCH设计规范；组件与行为契约；逐项设计—工程映射（路径、证据、KEEP/ADAPT/REPLACE/ADD/DEFER、依赖与验证）；完整全平台整合可操作HTML原型（延续PDW-05 V1.1父壳及全部已完成工作面）；工程实施边界与验收清单。另附M5合同一致性矩阵、跨工作面旅程/交接矩阵、HOLD/DEFER遗留差距责任表。

**明确不做：** 不复制作品、知识资产或发布指针真源；不重建WATCH消费API/服务、Admin治理或独立Agent；不修改生产代码、数据库、Schema、迁移、RLS、权限、Agent Runtime、M5业务合同或部署；不将原型模拟描述为真实登录、授权或消费运行。发现M5合同自身缺陷时登记HOLD并提交Owner裁决，不在PDW-06擅自改写。

**关闭条件：** R1—R5阶段按序完成；五层交付完整一致；工程继承结论有当前main源码/测试证据；M5合同边界无冲突；跨工作面旅程和状态可追溯；唯一整合HTML静态/模拟自检完成并由Owner体验签收；浏览器未执行项如实标记NOT_RUN/NOT_TESTED。Owner签收PDW-06只代表设计交付与工程交接准备完成，不代表WATCH生产实现或M5验收通过。

## 7. 阶段B工程交接与阶段C工程实施计划

本章是阶段B、阶段C的唯一详细施工计划。阶段B/C均位于阶段A及PDW-00—PDW-06设计工作包之后；开篇路线与§6.1.2仅作阶段关系和门禁概述，本章定义完整任务、交付、验收和关闭条件。PLAN仍是唯一施工权威；阶段B正式报告承载工程交接基线和施工图册；CURRENT只同步状态；progress只记录过程证据。

**Owner Live-first强制解释（MAB-LIVE-FIRST-01，优先于本章所有历史文字）：** 本章及其引用的B3旧章节中出现的“Demo”“DEMO_PASS”“Demo完整体验”“Demo/UI施工包”等，仅保留为历史记录或自动化测试夹具术语，不再代表产品建设阶段、用户体验入口、批次准出条件或STC-06启动条件。所有工作面必须以真实服务、真实认证身份、真实权限、真实数据持久化和真实业务状态为实现目标。允许在隔离LIVE_TEST环境使用专用测试账户和少量真实预置数据体验真实业务；Fixture/Mock仅用于自动化测试。若旧条款与本裁决冲突，以本裁决及B3 V1.17 §12、§17、§18为准。生产安全、权利、RLS/GRANT、Storage、Runtime、费用和部署专业HOLD不因Live-first而解除。

### 7.1 阶段B｜全平台工程交接与施工准备

**总体使命：** 将PDW-06 R4唯一全平台整合设计基线、PDW-00—PDW-06专项独有约束和M5当前真实工程能力逐项映射，形成开发平台无需猜测产品意图、工程边界、依赖或验收条件即可执行的完整工程交接基线。

**阶段B准入条件：** 阶段A前置基础工作保持既有完成状态；PDW-00—PDW-06均为正式关闭/设计交接完成，并已完成Owner逐包签收；R4原型及各专项正式关闭成果可读取；M5阶段B报告V1.0及其审查基线可核验。任一设计包签收或权威文件有效性存在实质疑问时，仅对相关事项HOLD，不得重做全部PDW。

**阶段B证据与分类规则：** 既有报告V1.0中的源码证据只在原始main SHA、文件内容及合同未发生影响性变化时继承；变化项定点复核。实施分类统一为：
- `UI_ONLY`：服务、数据、API、权限和状态合同足以支撑设计，仅需UI/交互呈现调整。
- `ADAPT_EXTEND`：既有能力可复用，但需要补充接线、状态、数据映射、API调用、事件/回执、上下文、权限校验或异常恢复。
- `NEW_ENGINEERING`：缺少必要工程能力，需新增组件之外的服务、API、数据对象/Schema、权限/RLS、Agent/事件/持久化或其他工程能力。
- `HOLD / DEFER`：受证据、合同、资格、权限、数据、权利、环境、Owner决策或范围约束暂不能实施。必须记录责任、受阻动作、关闭证据/决策和可先行部分。

同一设计要求可以拆分为多个实施单元；不得用单一标签掩盖UI、服务、数据、权限等不同层次。源码存在不等于能力可用；未执行的验证保持NOT_RUN，证据不足保持NOT_VERIFIED。

**阶段B五层设计权威与工程依据模型（必须按层判断，不得混用）：**

| 层级 | 权威或材料 | 职责与边界 |
|---|---|---|
| 第一层 | Owner正式裁决与MHKA-00治理章程 | Owner保留产品方向、重大架构、业务规则和授权边界的最终裁决；MHKA-00定义权威生效、职责分工、变更与冲突升级 |
| 第二层 | MHKA-01—05现行架构章程；其中MHKA-02是产品体验上位权威 | 分别定义价值战略、产品/体验、知识/数据、Agent/专业能力和软件工程/运营语义；任何下位规范不得改变其上位职责 |
| 第三层 | MHKA授权的专业合同与稳定规范（包括MHKA-02下位体验合同） | 细化各自专业责任。产品体验详细视觉/布局/交互唯一合同为`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md`，从属于MHKA-02；其他合同分别承载API、数据、权限、Agent、持久化、资产生命周期等约束 |
| 第四层 | M5当前真实工程状态及证据 | 说明已实现、部分实现、未施工、未验证的真实情况；工程现状是事实证据，不是产品目标权威 |
| 第五层 | MAB工程施工方案 | 决定如何保留、适配、补建、替换、延后及如何安排施工批次和验收；不得反向改写上位设计或专业合同 |

**PDW身份：** PDW-00—PDW-06最终签收成果是产品体验规范融合的设计来源与历史证据，不构成独立现行权威层级；有效要求必须进入MHKA-02及其授权下位合同，或进入各自专业Owner负责的MHKA/专业合同。R4仅保留视觉/结构/交互参照身份。

执行规则：MHKA标注`RUNTIME_NOT_ATTESTED`不使设计失效，也不证明设计已实现；PDW仅是已签收设计来源，不能作为现行规范执行入口；PDW可揭示MHKA定义不足/矛盾，但正式规范修订必须按各自语义Owner职责和MHKA-00变更规则执行；MHKA-02及其下位体验合同承载产品体验规范，专业合同保持各自唯一责任；M5未实现不等于设计冲突，工程能力不得反向裁剪已批准目标；任何设计权威变更均保留原版本、变更原因、影响范围、批准状态和新旧版本关系。

#### B0｜PDW设计权威基线定稿、现行架构/合同差异审查与获批定向修订

**原B0历史状态：** B0_REVIEW_ACCEPTED。**本轮融合后再核验：** PASS；原B0.1—B0.3签收事实保留，现行体验权威已由MHKA-02及其唯一详细体验下位合同承接，OWNERSHIP_MAP已校准。以下B0.1—B0.3详细条款是首次执行时的历史任务定义，保留作为历史证据，不要求本轮重新审核PDW签收成果或重复Owner审核。

**B0总目标：** 先定稿PDW设计权威基线，再以该基线反向核对GitHub现行设计架构和专业合同，形成差异及解决方案报告供Owner审核；Owner明确审核通过后，才对现有架构和合同文件实施定向修改。B0.1、B0.2、B0.3必须依序完成，任何一步不得与后一步合并或倒置。

##### B0.1｜PDW设计权威基线审核定稿（历史首次执行任务，已完成）

1. **目的：** 以PDW-06正式签收成果及R4全平台整合HTML原型为唯一全平台整合基准，审核PDW-00至PDW-05各阶段的正式签发成果，厘清递进继承关系、专项独有责任和有效设计内容，形成唯一、明确、可追溯的PDW设计权威基线。
2. **输入/前置：** PDW-06正式入口、最终签收/关闭回执、R4完整HTML实体；PDW-00—PDW-05各正式入口中的最终签发成果及其Owner签收/关闭回执；PDW-00—PDW-05最终签发成果的实体文件及当前main Blob SHA；原B0成果中与PDW权威身份/继承关系直接相关的已核验记录。
3. **审核规则与执行步骤：**
   1. 先核验PDW-06正式签收状态、最终交付物路径与Blob SHA，并完整检查R4实体；确认R4是当前唯一全平台整合原型基准。
   2. 对PDW-00—PDW-05逐包只定位并审核各自最终正式签发成果，核验其正式签发身份、最终版本、Owner签收/关闭回执、实体路径和Blob SHA。
   3. 明确PDW-00—PDW-05正式签发成果与R4之间的继承、吸收、校准、保留及专项独有责任关系；重点确认R4未显式表达但仍由专项正式成果承担的责任，不得因R4整合表达而遗漏。
   4. 对正式签发成果之间或其与R4之间的实质冲突、缺失、边界不清逐项记录；不得自行改写已签收设计。涉及设计取舍、核心体验或权威关系变化的事项，列为Owner待裁决并保持HOLD，不能由执行方擅自定案。
   5. 形成PDW设计权威基线定稿表，至少记录：工作包、最终签发成果名称/版本/路径/SHA、签收回执位置、R4对应承载、专项独有责任、继承关系、审核结论及未决事项。明确R4为唯一整合基准、PDW-00—PDW-05最终签发成果为专项责任依据。
4. **审核对象排除项：** 不审核PDW-00—PDW-05的过程稿、过程报告、阶段推进记录、中间原型、未签发草案、临时清单、讨论纪要或其他过程成果；不以过程材料中的临时表述推翻最终签发成果。只有当最终签发成果明确引用某过程材料为其正式组成部分或唯一证据时，才按该最终成果的明确引用范围核验，不得借此扩展为过程审查。
5. **明确不做：** 不重新开展PDW设计；不重新评价已签收成果的创意过程；不审核PDW-06之前的中间HTML原型；不读取或审查与最终签发成果无关的过程档案；不在本子阶段修改MHKA、专业合同或生产工程。
6. **交付物/路径：** 阶段B总报告V1.1的B0.1阶段级结论及其登记的PDW设计权威基线表；不新建B0.1平行总报告。定稿表应成为B0.2唯一PDW设计输入。
7. **自检/验收：** PDW-06/R4身份及实体已核验；PDW-00—PDW-05六个工作包均且仅以最终签发成果为审核对象；签发/签收状态、版本、路径、SHA均可追溯；R4与专项成果的继承及独有责任明确；过程成果未被误列为审核对象；所有实质冲突和待裁决项均如实登记。
8. **进入B0.2条件：** PDW设计权威基线表完整、无来源身份不明或最终签发成果缺失；所有会影响基线成立的Owner待裁决事项已取得正式裁决。未满足时B0停留在B0.1，不得开始B0.2。

##### B0.2｜现行设计架构与专业合同反向核对、差异方案报告及Owner审核（历史首次执行任务，已完成）

1. **目的：** 以B0.1定稿的PDW设计权威基线为唯一产品设计对照基准，反向核对GitHub main现有MHKA设计架构及适用专业合同/工程规范，识别其承接不足、定义冲突、责任缺失、重复或边界不一致，并提出可执行的定向解决方案，形成B0.2专属报告提交Owner审核。
2. **输入/前置：** B0.1正式定稿并通过自检的PDW设计权威基线表；PDW-06 R4及B0.1确认的PDW-00—PDW-05最终签发成果；GitHub main现行MHKA-00—05；与PDW基线所涉能力、对象、数据、权限、Agent、生产流程及跨工作面协作直接相关的现行专业合同/工程规范；原B0及原B3-R审查记录中仍与本轮差异核对相关的证据。
3. **执行步骤：**
   1. 依据B0.1定稿表，将每项PDW设计要求/责任映射到应由MHKA承载的上位设计原则、产品目标、系统/能力架构，或应由专业合同承载的专业能力、对象/数据、权限、流程、接口、责任及验收约束。
   2. 逐份核对适用的MHKA和专业合同现行文件及完整相关条款，区分：已准确承接、承接不完整、定义冲突、责任缺失、合同约束冲突、仅属工程未实现、证据不足及不适用；不得将工程未实现误判为设计/合同缺失，也不得以现有架构或合同限制反向裁剪PDW已签收目标。
   3. 对每项差异记录稳定ID、PDW来源、现行架构/合同来源及版本/SHA、差异事实、影响范围、风险、建议处理动作、拟修改文件/章节、修改原则、依赖关系及是否需要Owner裁决。
   4. 对不需要修改的对象也记录依据和结论；对存在多种可行处理方式或触及上位目标/核心体验/重要架构的事项，明确列出方案选项、影响与推荐意见，不替Owner作最终取舍。
   5. 汇总形成B0.2专属报告，完整承载逐项核查矩阵、差异事实、处理方案、Owner审核事项和自检证据；报告必须清楚区分“事实核对结果”“执行方建议”“待Owner批准决定”。阶段B总报告V1.1仅写入阶段级结论、状态及B0.2专属报告路径/版本/状态，不重复承载矩阵或逐项差异明细。
4. **明确不做：** 本子阶段只核对、分析和提出方案；不得修改MHKA-00—05正文、专业合同/工程规范正文或其他设计权威文件；不得把建议方案标记为已批准；不得执行生产代码、API、数据库、权限、Agent Runtime、D/L/G、Gate、Registry、Runner、CI或部署变更。
5. **交付物/路径：** `tasks/results/MAB/墨痕_B0.2_MHKA架构与专业合同双向核查及差异解决方案报告_20261202_V1.0.md`（B0.2唯一专属报告，含完整56项矩阵及差异处理方案）；阶段B总报告V1.1只保留摘要和该专属报告的登记链接。提交Owner正式审核。不得另建第二份B0.2矩阵或差异台账。
6. **Owner审核门：** Owner必须对差异事实、建议解决方案、拟修改文件/章节及影响范围作出明确审核结论。明确通过的项目方可进入B0.3；退回、拒绝、要求补充或附带条件的项目按Owner意见修订报告/方案，未获明确通过的项目保持HOLD。Owner未回复不视为通过。
7. **自检/验收：** PDW基线覆盖完整；MHKA及适用合同逐份有核对结论；每项差异有双向来源、事实证据、影响、方案和目标文件；未发现差异的对象也有依据；工程未实现与设计/合同差异已区分；报告中的事实、建议和待批准决定分层清晰；Owner审核记录可追溯。
8. **进入B0.3条件：** Owner对本轮拟修改方案明确审核通过，批准范围、目标文件/章节和处理动作均可定位；未通过或未裁决项目不得进入相应修改。

##### B0.3｜按Owner审核通过方案定向修改现行架构与合同文件（历史首次执行任务，已完成）

1. **目的：** 将Owner在B0.2明确审核通过的差异解决方案，实际落实到GitHub main现有设计架构和专业合同文件，消除PDW设计基线与现行架构/合同之间已确认的差异，形成一致、可追溯的B0最终权威基线。
2. **输入/前置：** B0.2唯一专属报告及其中经Owner审核批准的差异ID/方案/目标文件章节/边界；Owner明确审核通过记录；当前main最新HEAD及待修改文件的现行Blob SHA。B0.2专属报告是B0.3逐项执行的直接依据，不得以总报告摘要替代。
3. **执行步骤：**
   1. 写入前逐项核对Owner批准记录与拟修改文件/章节，确认修改范围没有扩大；未获批准、被拒绝或附带条件未满足的事项不得写入。
   2. 仅对Owner批准的现有MHKA设计架构和专业合同/工程规范文件进行最小必要定向修改；保持原有文件身份、职责边界和版本沿革，不因本轮审查重建整套架构或合同体系。
   3. 每项修改保留修改前后版本、Blob SHA、章节/条款、原因、对应差异ID、Owner批准依据、影响对象及未修改项；不得静默覆盖历史决策。
   4. 对修改后的文件逐份回读，核验条款完整性、上下文、交叉引用、术语/对象/责任定义及相互一致性；同时回查B0.1的PDW基线，确认修改准确承接已批准设计，没有引入新冲突或扩大授权。
   5. 更新AUTHORITY_INDEX中受影响来源的版本/SHA和读取定位；在阶段B总报告V1.1中记录B0.3阶段级修改结论、状态及相关文件导航；在B0.2专属报告中仅追加必要的差异处理状态/结果指针（不得改写Owner批准的原始核查事实和方案）；同步AUTHORITY_INDEX及CURRENT。必要时仅更新受影响的权威入口，不复制来源全文。
   6. 对Owner未批准、待补证或不在本轮范围的差异，保留原状并标记HOLD/DEFER及责任/恢复条件，不得为了追求“全部一致”而擅自处理。
4. **明确不做：** 不修改生产代码、API实现、数据库/Schema/迁移、RLS/权限配置、Agent Runtime、D/L/G执行链、Gate、Registry、Runner、CI或部署；不执行未批准的架构重构、合同重写或产品目标变更；不解除既有专业HOLD或授权门。
5. **交付物/路径：** 经批准定向修改后的现有MHKA/专业合同文件；阶段B总报告V1.1中的B0.3阶段级摘要；B0.2专属报告中与差异ID对应的处理结果状态/指针；更新后的AUTHORITY_INDEX和CURRENT；progress追加完整执行证据。不得新建并列架构/合同或第二份B0总报告。
6. **自检/验收：** 每项改动均有Owner批准依据及差异ID；仅修改批准范围；文件版本/SHA、引用和索引准确；修改后文件完整回读；PDW—MHKA—专业合同之间相关定义/责任/边界一致；未批准事项保持原状并如实标记；无生产工程或未授权能力变更。
7. **B0准出条件：** B0.1设计基线定稿、B0.2差异报告Owner审核、B0.3获批文件定向修改与一致性自检全部完成；阶段B总报告、AUTHORITY_INDEX、CURRENT及progress同步准确；无未解决且会改变B1基线的关键HOLD。满足后B0方可正式准出并启动B1。
8. **状态处理：** 依序记录B0.1_IN_REVIEW → B0.1_BASELINE_FINALIZED → B0.2_IN_REVIEW → B0.2_OWNER_REVIEW_REQUIRED → B0.2_OWNER_APPROVED → B0.3_IN_PROGRESS → B0.3_SELF_CHECK_PASS → B0_REVIEW_ACCEPTED。若Owner退回或拒绝，回到B0.2修订方案；若无须修改的差异项，须在报告中明确记载“无需修改”及依据，不得跳过Owner审核门。
9. **与阶段C关系：** B0只定稿设计基线并修订设计架构/专业合同文件，不授权B3工程施工或阶段C实施。

#### B1｜全平台设计需求与既有工程能力逐项映射继承性复核

**原B1历史状态：** B1_COMPLETE / MAPPING_SELF_CHECK_PASS_WITH_LIMITATIONS。**本轮再核验：** PASS_WITH_LIMITATIONS；原38项保留，新增G-07/B-01与X-04/B-02，合计40项；当前代码/数据缺口见融合报告。下列B1首次执行条款保留为历史标准；本轮增量Mapping及结论以扩展任务和本轮专项报告为准。

1. **目的：** 在本轮B0最终锁定的设计权威和专业合同基线上，继承并逐项复核原38项Mapping，确认PDW-06 R4全平台表达、七包专项责任、MHKA目标和专业合同要求均准确映射至当前main真实工程事实。
2. **输入/前置：** 本轮B0正式准出；原B1.1—B1.9及38项Mapping；R4完整原型及PDW专项成果；B0锁定的MHKA/合同权威清单；阶段B报告V1.0证据索引和附录A；当前main定点源码、调用链、测试及适用运行证据。
3. **工作范围与执行步骤：**
   1. 继承原38个稳定Mapping ID及既有有效证据，不另建第二套Mapping；核对每项设计来源、对象、用户情境、工作面、交互/状态、数据真源、API/事件、身份权限、Agent上下文、跨面交接、异常/撤权/恢复及验收要求。
   2. 对照R4唯一整合表达，逐包核验PDW-00—06仍有效的专项行为、状态、数据/权限边界、依赖和HOLD/DEFER是否在Mapping中有对应承载；R4未显式展开的专项责任不得遗漏。
   3. 将B0锁定的MHKA目标和专业合同要求关联到对应Mapping；发现未映射、错误归属、重复、冲突或责任断点时补强映射与追溯关系。
   4. 复核当前main的路径、调用链、文件Blob SHA和测试证据。原SHA/合同未变且证据仍适用的范围可继承；变化项、关键路径、证据定位错误和权限风险定点补读。源码存在不等于运行通过，未执行测试保持NOT_RUN，证据不足保持NOT_VERIFIED。
   5. 对原B3-R矩阵中PDW03-H13证据边校验等Mapping/证据缺口进行逐项回查并修订，不将工程实现现状反向改写为设计目标。
4. **明确不做：** 不重复无变化的全仓源码盘查；不以文件名/接口存在推断完整能力；不改变已批准产品设计或专业合同；不开展B2实施分类裁决；不修改生产工程。
5. **交付物/路径：** 阶段B唯一成果权威总报告V1.1中的38项设计—工程Mapping及相关证据字段更新；不建立平行报告或第二套Mapping。
6. **自检/验收：** 38项Mapping全部逐项复核；每项设计要求可追溯至R4和/或专项成果，并关联适用MHKA/专业合同；当前代码路径/SHA真实可定位；测试/运行状态准确；跨工作面旅程无未登记断点；PDW独有责任全部有Mapping承载。
7. **进入B2条件：** 全平台覆盖完成；关键实现事实有精确证据；未知项明确为HOLD/NOT_VERIFIED；所有映射差异和证据缺口均有稳定ID/责任及处理建议。
8. **状态处理：** 本轮状态独立记录；历史B1自检结论不自动升级为本轮准出。Mapping完成但运行未执行仍可按静态映射准出，相关运行项必须保持NOT_RUN/NOT_VERIFIED。
9. **与阶段C关系：** B1仅确认设计要求与工程现状，不允许据此自行开工。

#### B2｜差异裁决、工程实施分类与授权边界继承性复核

**原B2历史状态：** B2_COMPLETE / IMPLEMENTATION_CLASSIFICATION_SELF_CHECK_PASS_WITH_LIMITATIONS。**本轮再核验：** PASS_WITH_LIMITATIONS；G-07为ADAPT_EXTEND+ADAPT，X-04为NEW_ENGINEERING+ADD；原H-01—H-16/D-01—D-03继续有效，新增H-17/H-18保持HOLD。下列B2首次执行条款保留为历史标准；本轮增量裁决以扩展任务和本轮专项报告为准。

1. **目的：** 在本轮B0/B1最终结果上，继承并复核原差异裁决，确保每个实施单元的工作性质、工程处理动作、依赖、责任、HOLD/DEFER及授权边界仍准确、可执行。
2. **输入/前置：** 本轮B1正式准出；原B2.1—B2.6、38项Mapping分类、专业合同索引及HOLD/DEFER记录；B0最终权威清单；当前main与适用专业合同。
3. **工作范围与执行步骤：**
   1. 继承原38项Mapping ID和双轴分类：实施性质UI_ONLY / ADAPT_EXTEND / NEW_ENGINEERING / HOLD / DEFER；工程处理动作KEEP / ADAPT / REPLACE / ADD / DEFER，不得混为一轴。
   2. 逐项对照B0/B1更新后的设计、合同和工程证据，复核分类依据、可复用部分、需要调整部分、禁止变更项、最小实现边界、依赖、责任角色、解除条件及授权门。
   3. 对新发现或已解决事项重新裁决：区分设计冲突、合同缺失/冲突、工程未施工、部分实现和证据不足；不得以工程未实现将设计目标裁减，也不得把Owner未裁决事项默认为可实施。
   4. 复核H-01—H-16、D-01—D-03及个人数据/权限相关HOLD/DEFER；更新责任、关闭证据和后续归属。对Schema/RLS、身份权限、Agent Runtime、D/L/G、Gate、Registry、Runner、CI、部署及生产发布逐项标明专业授权门。
   5. 对每项分类变化记录原分类、新分类、变化原因、依据、影响的B3施工图条目和是否需要Owner裁决。
4. **明确不做：** 不执行工程实施；不弱化专业合同；不将HOLD转为施工许可；不将REPLACE解释为全系统重建；不擅自解除阶段C或生产授权门。
5. **交付物/路径：** 阶段B唯一成果权威总报告V1.1中的差异裁决与实施分类表更新，与38项Mapping ID一一对应。
6. **自检/验收：** 每项分类有B0/B1证据和理由；38项全部覆盖；复用优先；新增/替换范围明确；HOLD/DEFER有责任和关闭条件；专业合同及授权门未弱化；没有隐藏Owner决策。
7. **进入B3条件：** 38项分类与工程处理动作复核完成；所有会影响施工图的差异已裁决；未决事项明确隔离且不被误认为已授权施工；B3输入和Owner裁决引用齐备。
8. **状态处理：** 本轮状态独立记录；历史B2_COMPLETE/B3_READY仅为历史快照；任何分类未复核、证据缺失或授权不清均不得带入B3作为已确认施工指令。
9. **与阶段C关系：** B2形成施工图决策输入，不授权工程施工或阶段C。

#### B3｜跨层最终一致性复核与工程施工图册继承性修订交付

**原B3历史状态：** B3_COMPLETE / B4_READY（仅对原设计基线和原38项Mapping有效）。**本轮最终准出：** B3_PASS；唯一施工图册V1.4保留40项施工单元，七项标准全部PASS。H-17 PASS/CLOSED；H-18 PARTIAL/BLOCKED_REAL_DATA，但其真实数据依赖高级空间能力已被明确条件性隔离，不阻断基础施工图准出。B4达到前置准入条件，等待Owner明确授权；下列首次执行条款保留为历史编制标准，当前结论以B3图册V1.4 §10.9和阶段B总报告V1.1 §10.9为准。

**施工图定义与验收标准（强制引用）：** B3施工图的正式定义、编制深度、Codex开发约束和验收准出，统一依据阶段B总报告V1.1《B3施工图定义、编制要求与验收标准》章节。B3交付及经Owner授权的B0—B3定点审查均须按该标准核验；本PLAN不重复标准正文。该标准不改变B0—B5顺序、任务范围、专业合同或施工授权边界。

1. **目的：** 将B0锁定的设计/合同权威、B1复核后的38项Mapping、B2复核后的差异裁决及原B3施工图册整合为唯一最终工程施工图；完成MHKA—PDW—专业合同—工程事实—施工图的跨层最终一致性检查，消除设计要求、映射、裁决和施工任务之间的断点。
2. **输入/前置：** 本轮B0、B1、B2正式准出及全部Owner裁决/批准修订；PDW-06 R4唯一整合原型与七份专项责任成果；原B3施工图册V1.0；现行专业合同；当前main工程证据；原B3-R审查矩阵及历史发现中归入B3的施工图问题（包括PDW03-H13、PDW05 U-006样例及其他经B0—B2确认需落实到图册的事项）。
3. **工作范围与执行步骤：**
   1. 继承原B3 V1.0的38项施工图内容、Mapping ID、工程对象、依赖、风险、授权门和自检证据；不无差别推倒重做。
   2. 逐项回查38项Mapping与施工任务，确认均可追溯至R4/PDW专项责任、B0锁定的MHKA/合同及B1/B2本轮准出结果；实际修订所有受影响的施工图条目、数据/接口/权限约束、依赖、验收/回归、失败处理、责任和关闭条件。
   3. 将原B3-R中已识别且经B0—B2确认的施工图遗留事项落实到对应Mapping/图册条目；未获Owner裁决的事项保持HOLD，不得以备注代替必要修订。
   4. 执行跨层最终一致性检查：PDW整合原型与七包专项成果、MHKA上位目标与PDW承接、专业合同与产品能力/专业约束、当前工程事实与设计目标、B1 Mapping与B2分类、施工图任务/验收/回归之间逐项一致。工程未实现不得反向裁剪设计；设计或合同未决不得转交阶段C决定。
   5. 对原B3初版的工程施工边界、数据对象、API/事件、权限/RLS、Agent、D/L/G、Gate、Registry、Runner、Provider、CI/部署、依赖、批次和回滚逐项核对专业授权；施工图列入不等于获准施工。
   6. 按附属文档治理标准更新原B3施工图册并形成明确的新版本/继承记录；同步阶段B总报告B3章节、附件索引、AUTHORITY_INDEX和状态记录。
4. **明确不做：** 不无差别重建全部施工图；不只在报告中声明“已考虑”而不修订实际Mapping/图册；不修改生产工程；不将未批准争议转交B4或阶段C；不把施工图交付解释为施工授权。
5. **交付物/路径：** 原B3附属施工图册的正式修订版本（沿用既有唯一文档ID和归档责任）；阶段B唯一总报告V1.1中的B3最终成果章节及附件索引；38项Mapping的最终施工输入和跨层一致性核验记录。不得建立并列图册或第二套Mapping。
6. **自检/验收：** 38项Mapping逐项复核；所有受影响条目实际修订；每项施工任务均有设计来源、合同依据、工程证据、实施分类、授权边界、依赖、验收/回归及失败处理；跨层一致性通过；Owner裁决和HOLD/DEFER如实保留；报告/附件路径、版本、Blob SHA及引用一致。
7. **进入B4条件：** B0—B2本轮复核全部准出；B3最终施工图册完成并通过执行方自检；总报告和附件索引同步；无未解决的关键设计/合同争议或缺失施工决策；HOLD/DEFER明确隔离。
8. **状态处理：** 原B3 V1.0历史初版身份与原自检结论保留；本轮最终B3必须单独记录复核结果和新版本。未实际修订的受影响Mapping不得标记完成；未运行验证继续NOT_RUN/NOT_VERIFIED。
9. **与阶段C关系：** B3最终交付只形成B4及阶段C后续施工安排的设计/工程输入，不授权阶段C施工。

#### PDW-MHKA-01｜PDW成果向MHKA及专业合同体系实质性融合及B0—B3接续复核（重新打开/扩展范围）

**当前状态：** DOCUMENT_FUSION_COMPLETE / B0_REVALIDATED_PASS / B1_REVALIDATED_PASS_WITH_LIMITATIONS / B2_REVALIDATED_PASS_WITH_LIMITATIONS / B3_PARTIAL / H-17_H-18_READONLY_AUDIT_COMPLETE_BUT_HOLD / B4_HOLD（2026-12-03）。本轮文档授权范围已完成：正式规范融合、权威路由校准、B0—B3再核验及H-17/H-18代码/云端Schema只读审查均已完成；B3仍因实际系统支撑与工程实现未闭合而PARTIAL。下一步须另行授权工程任务解决H-17/H-18，不得将本轮只读核验误读为阻断关闭。上一轮窄范围报告仅保留其历史事实，不作为本轮准出证据。

1. **唯一目标：** 将PDW唯一设计初稿交付包中仍有效的设计要求，按MHKA-00—05及专业合同各自职责正式吸收，形成唯一现行规范链；随后依据融合后的正式规范重新核验B0—B3成果。
2. **输入：** AGENTS、OWNERSHIP_MAP、PLAN、AUTHORITY_INDEX、CURRENT、TASK_EXECUTION_PROTOCOL；MHKA-00—05；PDW交付包总索引、R4 HTML和七份专项规范；现行适用专业合同；阶段B总报告及B0—B3成果/B3七项验收标准。按实际相关性读取，不扩展为无关全仓审计。
3. **执行顺序：**
   1. 核实OWNERSHIP_MAP与真实文件归属、目录职责、版本和唯一权威入口；必要时定点修订并提交。
   2. 以当前唯一PDW交付包为输入，建立逐项吸收映射：来源位置、真实含义、责任Owner、现行覆盖条款、重复/冲突/遗漏、吸收方式和目标文件。
   3. 双向核对MHKA-00—05和相关专业合同；区分已覆盖、需修订、需新增、其他专业责任和仅作来源追溯的内容。
   4. 直接修订承载规范要求的MHKA及专业合同正文。允许在既有`specs/experience-ui/`下建立MHKA-02授权的下位详细体验合同，但必须明确从属关系，不得与MHKA-02并列或建立平行产品体验权威。PDW包及R4不搬迁、不复制为第二套现行规范。
   5. 同步OWNERSHIP_MAP、MHKA-00权威路由、MHKA-02产品体验职责、experience-ui README、AGENTS、AUTHORITY_INDEX、CURRENT和progress；只改必要入口，不批量改写历史报告。
   6. 以融合后的MHKA/专业合同为唯一现行设计输入，依次重新核验B0、B1、B2、B3。保留仍有效的原成果与38项Mapping；对新增/变化内容补充明确Mapping、差异裁决和施工图，不推倒重编。
   7. B3按阶段B总报告“B3施工图定义、编制要求与验收标准”中的七项标准逐项自检，使用PASS、PARTIAL、HOLD、NOT_APPLICABLE并提供文件/条目证据。不得预设B3通过。
4. **B0—B3再核验责任：**
   - B0：复核原设计权威基线、MHKA/专业合同身份、版本、层级和双向融合结果；保留原B0.1—B0.3已成立且未受影响的证据。
   - B1：保留原38项Mapping，识别融合新增/变化/失效项；特别对B-01（GlobalSearch/NotificationCenter）和B-02（EXP空间证据S1—S5）建立明确来源与Mapping，不得仅凭语义相似判定覆盖。
   - B2：继承有效裁决，新增/变化项按UI_ONLY、ADAPT_EXTEND、NEW_ENGINEERING、HOLD及KEEP/ADAPT/REPLACE/ADD/DEFER双轴裁决；保留真实技术与授权边界。
   - B3：继承原38项施工图有效内容，新增或定点修改必要施工单元；保留原有HOLD/DEFER；完成七项标准自检和B3准出判断。
5. **交付物：** PDW逐项吸收映射及双向核对报告；正式修订的MHKA/专业合同；更新后的OWNERSHIP_MAP和权威入口；B0—B3再核验结果；修订后的唯一B3施工图册；B3七项标准自检报告；progress记录。阶段B总报告V1.1继续作为唯一连续更新总报告，不新建平行阶段报告。
6. **授权边界：** 本任务授权main上的文档级规范/合同/索引/状态/施工图修订和提交；不授权生产代码、API实现、数据库/Schema/迁移/RLS、权限实现、Agent Runtime、CI或部署变更，不启动B4和阶段C。
7. **Owner决策：** 只有发现必须由Owner裁决的产品方向、业务规则、重大架构边界或权限扩大事项时，才暂停受影响范围并提交选项/影响/建议。其他独立工作继续执行，不以技术细节反复请示。
8. **准出：** 规范融合完成；权威入口唯一且一致；OWNERSHIP_MAP与真实文件归属一致；B0/B1/B2完成继承性再核验；B3七项标准逐项结论及证据齐备。若任一B3关键标准为PARTIAL/HOLD，则B3不准出，B4保持HOLD；未运行验证继续NOT_RUN/NOT_VERIFIED。
9. **历史状态：** 上一轮PDW-MHKA-01报告只保留其当时的窄范围完成事实；本轮扩展任务的状态以本PLAN、CURRENT及本轮总报告新增章节为准，不覆盖或改写历史报告。

#### B4｜施工顺序、批次与回归依赖整合

1. **目的：** 将工程施工图册组织为阶段C可授权、可交接、可验收的批次施工序列。
2. **输入/前置：** PDW正式规范实质融合完成且B0—B3本轮全部准出；B3最终施工图册及其Mapping/实施ID；阶段B报告V1.0 §10—§11中的阶段C任务建议（按本计划统一编号为STC-00—STC-06）和R-01—R-13回归范围。
3. **工作范围：** 继承阶段C任务建议并统一编号为STC-00—STC-06，及R-01—R-13范围，只有明确证据说明依赖/风险/顺序有变化时才调整；逐批标明施工图ID、前置依赖、可并行工作、阻塞关系、授权门、批次测试、批次验收、跨批次回归和下游接收条件。区分批次施工任务、批次验收任务、跨批次回归任务及最终集成验收。建立批次依赖图和阻塞清单。
4. **明确不做：** 不得擅自改变STC-00—STC-06任务顺序；不将批次建议视为已授权；不把跨批次集成测试混入单批施工完成状态。
5. **交付物/路径：** 唯一阶段B报告V1.1中的“施工批次与依赖矩阵”“R-01—R-13回归矩阵”和阶段C交接清单。
6. **自检/验收：** 每个批次有明确输入、输出、范围、依赖、并行条件、测试和关闭条件；原批次/回归编号保持可追溯；变更均有依据；无循环依赖或无责任阻塞。
7. **进入B5条件：** STC-00—STC-06及R-01—R-13全部映射到施工图ID和验收证据；阶段C启动前置、授权和冻结项明确。
8. **状态处理：** 未决依赖HOLD并标明解除条件；暂缓批次DEFER；未执行验证NOT_RUN；不确定的外部环境NOT_VERIFIED。
9. **与阶段C关系：** B4形成批次施工路线，但每批仍需阶段C授权/准入，不自动放行。

#### B5｜阶段B整合、自检与Owner签署

1. **目的：** 将B0设计权威继承与一致性审查、B1映射、B2差异裁决、B3最终施工图册和B4批次安排整合为唯一、完整且可执行的阶段B正式交接基线。
2. **输入/前置：** 本轮B0、B1、B2、B3及B4全部准出成果；阶段B报告V1.0历史基线；当前main最新状态；本计划阶段B准出标准。
3. **工作范围：** 在V1.0基础上形成同一报告的V1.1修订版；V1.0作为历史版本保留，不另建平行报告。完成以下完整自检：五层设计权威/工程依据完整；MHKA、PDW、专业合同之间一致；M5事实未反向裁剪批准目标；B0—B1—B2—B3继承链完整；最终B3施工图及40项Mapping完整、可追溯、可施工；B4施工顺序/批次/依赖/回归可执行；Owner裁决及未决事项有据；报告、附件、版本、路径和状态一致。另完成覆盖性、可执行性、依赖完整性、授权边界、测试可验证性和状态真实性自检；核对HOLD/DEFER/NOT_RUN/NOT_VERIFIED责任及关闭条件；更新CURRENT状态镜像并提交Owner正式审阅/签署入口。
4. **明确不做：** 不执行阶段C施工；不解除历史M5 HOLD；不把自检PASS等同Owner签署；不自动授权生产变更。
5. **交付物/路径：** 唯一阶段B报告修订版：`tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md`；PLAN §7.1为唯一施工计划；CURRENT.md为状态镜像；progress.md记录过程。不得新增平行权威施工计划或独立权威图册。
6. **自检/验收：** A—E五类正式自检全部通过；阶段B宏观报告与施工图册两部分完整；路径/章节/Mapping ID/批次引用有效；未决事项有责任；报告自检通过且Owner可据此作出签署决定。
7. **阶段B准出：** PDW正式规范实质融合及B0、B1、B2、B3本轮再核验、B4、B5全部完成；唯一阶段B报告V1.1通过执行方自检；Owner明确签署该统一工程交接基线。仅Owner签署后，阶段B状态才可标记`STAGE_B_SIGNED / OWNER_APPROVED`。
8. **状态处理：** 任一子阶段未完成保持IN_PROGRESS；关键证据/合同问题保持HOLD；未运行/未验证保持NOT_RUN/NOT_VERIFIED；明确暂缓保持DEFER。Owner未签署保持OWNER_REVIEW_REQUIRED，禁止将阶段B标记整体完成。
9. **与阶段C关系：** B5签署仅满足阶段C的必要前置之一；阶段C仍须独立启动授权。阶段B完成后停止，等待Owner明确决定。

**本轮正式状态记录（2026-12-04）：** Owner已正式签署唯一阶段B总报告V1.1，阶段B现为`STAGE_B_SIGNED / OWNER_APPROVED`。历史`OWNER_REVIEW_REQUIRED / NOT_SIGNED`记录仅表示签署前状态，不得继续作为当前状态或阶段C准入判断中的“未签署”事实。阶段C仍为`NOT_AUTHORIZED`，除非Owner另行独立授权；不得将阶段B签署解释为阶段C施工授权。

**阶段B整体准出门：**
`PDW全部完成并签收 → B0.1 PDW设计权威基线定稿→B0.2架构/合同差异报告Owner审核→B0.3按批准方案定向修订与自检 → B1逐项映射复核 → B2差异裁决与实施分类复核 → B3跨层最终一致性审查/施工图继承修订 → B4批次/回归整合 → B5整合自检 → 唯一报告Owner签署`。
任一门未通过，停留在对应子阶段，记录阻断对象、证据、责任角色和恢复条件；不得跳关或以局部PASS替代。

#### 7.1.1 阶段B成果总报告与附属技术文档治理

阶段B成果总报告、B0.2专属报告、其他附属技术文档、子阶段回写、版本冻结、冲突处理及体量控制的详细规则，统一见[阶段B成果总报告与附属技术文档治理标准](STAGE_B_REPORT_GOVERNANCE_STANDARD.md)。本计划保留以下不可变要求：

- 阶段B总报告文件tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md是唯一连续更新的阶段级汇总与导航文件；当前内容版本V1.2，V1.1的Owner正式签署历史保留；B0—B5及签署后专项的结论、状态和成果指针须同步回写。
- B0.2专属报告是Owner明确批准设立的唯一子阶段详细成果报告，承载完整核查矩阵与差异解决方案，并作为B0.3直接依据；不得另建第二份B0.2矩阵或差异台账。
- B3唯一施工图继续使用原路径tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md，当前内容版本V1.11；其他专项文档仅承载有独立使用/维护价值且由PLAN或总报告登记的内容；总报告必须登记其路径、版本、责任及状态。
- 子阶段准出必须核验总报告同步、引用有效及结论与证据一致；缺失或冲突时不得准出。
- PLAN仍唯一规定阶段B施工顺序、范围、准入/准出和验收；总报告及附件不得替代PLAN或改写专业合同。

### 7.2 阶段C｜全平台工程实施与验证

**唯一编号规则：** 阶段C只使用STC-00—STC-06作为任务/施工批次编号。B3施工图中的C-01—C-06继续是40项核心Mapping中的稳定工程识别ID，不是阶段C任务编号，不得重编号、删除或与STC混淆。

| 唯一编号 | 阶段C任务 | 任务性质 |
|---|---|---|
| STC-00 | 阶段C重新准入、授权与施工基线冻结 | 准入门；不实施业务代码 |
| STC-01 | 全局体验底座、唯一MoHen Host与真实运行底座 | 工程建设批次 |
| STC-02 | HOME知识世界与EXP对象驱动探索 | 工程建设批次 |
| STC-03 | Studio五阶段生产舞台与Admin治理工作台 | 工程建设批次 |
| STC-04 | Personal Space个人体验与私有数据服务 | 工程建设批次 |
| STC-05 | WATCH作品世界、正式消费与跨工作面连接 | 工程建设批次 |
| STC-06 | 全平台集成、回归、最终验收与Owner签收 | 唯一集成验收及阶段关闭门 |

**本阶段唯一产品体验基线：**
- PDW-00—06最终签收成果是产品体验验收依据；PDW-06 R4是屏幕级布局、视觉层级、工作面关系和交互结构基线。
- MHKA-00—05及现行专业合同继续约束架构、数据、权限和运行方式；不得以旧代码、旧组件、正式数据为空或专业合同未写明为由缩减PDW体验。
- B3唯一施工图为原文件路径、当前内容版本V1.24；阶段B唯一总报告为原文件路径、内容版本V1.2；40项Mapping ID和R-01—R-13保持不变。
- 本节及B3 V1.24是当前Stage C的唯一施工组织和工程合同入口。旧STC-00—STC-06执行结果仅是B3 V1.4授权范围的历史证据，不自动构成本轮B3 V1.17范围的准入或验收。

**阶段C重新准入条件：**
1. 阶段B专项文档修订任务完成，B3 V1.17、阶段B总报告V1.2、PLAN V1.64均已进入main。
2. Stage C总体重新授权已由Owner 2026-12-05以MAB-STAGE-C-AUTH-02正式下达；各建设批次仍须按Owner批次启动要求取得明确授权。**当前状态（2026-12-06 V1.65）：STC-00、STC-01、STC-02均为PASS_WITH_LIVE_HOLDS。**STC-01经`MAB-STC-01-02-GATE-PASS-01`判定准出（报告§16）：D-01—D-03已落实、E-01—E-08复验成立、本轮另修复2项真实缺陷、部署资产与本地同源构建逐字节一致、Owner以真实浏览器签收；STC-02经同一判定准出（报告§14）：§8的4项P1/3项P2于`7675c9c3`关闭（报告§12）、EXP沉浸式单舞台版式差距于`42fa39d1`关闭（报告§13）、全量E2E 40/40与Owner真实浏览器签收。两份报告的V1.0 FAIL总判定均作为历史基线保留、不撤销；执行方脚本化部署浏览器矩阵、物理真机与真实屏幕阅读器仍NOT_RUN（部署受Vercel Authentication保护、无自动化旁路密钥），不得据此宣称自动化矩阵通过。Live Runtime/DB/RLS/GRANT/Storage、H-12/H-13/H-18继续HOLD。STC-03的冻结门中「STC-01与STC-02均成熟」条件已满足，但启动仍须Owner明确批次启动指令，本版不构成启动授权。
3. STC-00已于2026-12-05重新准入PASS（STC-00_PASS_WITH_LIVE_HOLDS）。STC-01原工程批次PASS_WITH_LIVE_HOLDS仅对B3 V1.17/PLAN V1.55冻结范围有效；2026-12-06在`MAB-STC-01-02-GATE-PASS-01`下按其报告§16重新判定为PASS_WITH_LIVE_HOLDS（覆盖当前HEAD/当前部署版本），该判定取代此前「独立审查原判FAIL且尚待复验」的中间状态作为当前结论，但V1.0 FAIL仍为历史基线、不撤销。STC-02独立产品体验验收报告V1.0判定FAIL（4项P1、3项P2）同为历史基线，整改闭环与准出判定见其§12—§14。两份报告§16/§14均已显式登记：执行方脚本化部署浏览器矩阵、物理真机与真实屏幕阅读器NOT_RUN，仅以Owner真实浏览器体验＋部署资产等价为部署侧证据。STC-03冻结门保持不变；其「STC-01和STC-02均成熟」条件已满足，但启动仍须Owner明确指令。
4. LIVE_TEST真实服务施工与自动化Fixture/Mock测试必须分开记录；Fixture测试通过不得替代真实API、数据库、权限、Runtime和生产验收。
5. 所有Live HOLD必须有明确依赖、责任、解除证据和禁止动作；不得由本地开发平台自行解释或解除。

**Owner当前执行顺序与成熟准出门（2026-12-06）：**

**当前门状态（2026-12-06 V1.65）：** STC-01与STC-02均已按下列成熟条件判定PASS_WITH_LIVE_HOLDS（见两份报告§16/§14）；执行方脚本化部署浏览器矩阵/真机/读屏仍NOT_RUN，Live专业HOLD未解除。**STC-03仍未启动，等待Owner明确批次启动指令。**

- **STC-01成熟：** D-01—D-03设计裁决已落实；E-01—E-08工程整改有本地真实浏览器证据；仍须完成当前HEAD/当前部署版本的独立设计—代码—施工图复验，确认无未解决P1/P2设计或工程缺陷；完成部署版本浏览器验证及Owner真实体验签收。Live Runtime、数据库/RLS/GRANT等超出本批授权的专业HOLD必须继续显式登记，不得伪装关闭，也不单独阻断已授权且无依赖的真实测试环境UI/服务接续施工。
- **STC-02成熟：** 必须在STC-01成熟后执行；对HOME/EXP按最终R4与B3 V1.17进行独立设计—代码—施工图复验，修复已确认P1/P2差距，完成本地与部署浏览器验证及Owner真实体验签收；Live/H-13/H-18等专业HOLD按原合同独立保留。
- **STC-03启动门：** 只有STC-01和STC-02均满足上述成熟条件、对应正式复验结论更新且Owner明确授权后，方可启动。此为Owner附加的当前执行冻结门，优先于原先“按Mapping依赖可并行”的一般施工组织规则。
- 本门不改变STC-03本身的设计图册、Mapping责任和专业合同，不授权STC-03施工，也不改变STC-04/STC-05各自原有依赖；除非Owner另行明确调整，不得将STC-04/STC-05擅自提前或纳入本门的串行链。

**阶段C统一施工纪律：**
- 单main；每个STC任务记录起止SHA、变更文件、测试、CI、部署、迁移（如另获授权）、缺陷、回滚和Owner授权范围。
- STC-00通过后，STC-01是STC-02—STC-05共同底座前置。
- STC-01通过后，STC-02（HOME/EXP）、STC-03（Studio/Admin）、STC-04（Personal Space）按自身Mapping、专业合同、授权和共享写入冲突条件推进；不要求三者整批串行。
- STC-05的WATCH自身能力可在其依赖满足后施工；C-02—C-05连接必须等待源端和目标端能力分别验收。Studio/Admin真实发布链是C-04和WATCH正式消费的硬依赖。
- HOME/EXP自身能力归STC-02，不能被STC-05跨面接线任务替代；C-01由STC-02完成；C-06通用Host基础归STC-01，各工作面适配随对应批次渐进接入。
- 每批次内部依次执行准入/依赖核验、施工、单元测试、批次验收、缺陷修复及受影响回归；这些是任务内控制环节，不新增任务编号。
- 优先复用M5既有Project、ResearchTask/Event、StudyAssetReceipt、Delegation、ExecutionControl、ExecutionReceipt、AssetRevision、WorkRevision、PublishedPointer、D/L/G、Gate、Registry、Runner；不得创建第二套同义真源。
- 每个工作面必须同时有DEMO和LIVE状态合同。没有正式业务数据不是不实现页面的理由；DEMO必须完整可体验且与LIVE完全隔离。
- 发现设计/合同/施工图冲突，暂停受影响单元并提交正式设计变更审查及Owner裁决；工程执行方不得自行裁决产品方向。
- 浏览器自动化不可用不阻断文档施工、组件/DOM/CSS/API/数据库检查；没有真实浏览器证据的视觉交互项目必须NOT_VERIFIED，不得伪造PASS。

**40项Mapping唯一主批次归属：**

| 主批次 | Mapping ID | 数量 | 责任说明 |
|---|---|---:|---|
| STC-01 | G-01、G-03、G-04、G-05、G-06、G-07、C-06 | 7 | 全局壳、唯一Host、通用适配基础、Demo运行底座 |
| STC-02 | G-02、H-01、H-02、X-01、X-02、X-03、X-04、C-01 | 8 | HOME/EXP自身能力及HOME→EXP连接 |
| STC-03 | S-01—S-04、A-01—A-04、M5-01、M5-03 | 10 | Studio生产、Admin治理、合法发布源端 |
| STC-04 | P-01—P-03、W-05 | 4 | Personal Space核心、个人行为服务和私有数据 |
| STC-05 | W-01—W-04、C-02、C-03、C-04、C-05 | 8 | WATCH正式消费及面向WATCH的跨工作面连接 |
| STC-00共享准入 | AUTH-01、AUTH-02、M5-02 | 3 | 共享身份/安全/Runtime准入引用；具体修复在相关批次按本节责任分解 |
| **合计** | **40项稳定Mapping全部覆盖** | **40** | STC-06对全部40项作最终集成验收引用，不重复建设 |

AUTH-01/AUTH-02是共享安全门：STC-00核实身份、权限和RLS基线；实际表/接口修复由对应工作面批次承担，涉及Studio/Publication由STC-03，EXP由STC-02，Personal由STC-04，WATCH由STC-05，通用Host上下文由STC-01。M5-02的现有执行资产由STC-01/03按Host接线和Studio生产流程复用，不创建第二Runtime。

**跨工作面连接责任：**

| Mapping | 连接定义 | 主责任批次 | 端点依赖 | 准入原则 |
|---|---|---|---|---|
| C-01 | HOME→EXP | STC-02 | 同批HOME与EXP | 两端自身能力、TypedRef和ReturnAnchor就绪后连接 |
| C-02 | HOME→WATCH | STC-05 | STC-02 HOME源端 | HOME来源能力与WATCH合法消费端均就绪 |
| C-03 | EXP↔WATCH | STC-05 | STC-02 EXP源端 | EXP对象/证据能力与WATCH消费端均就绪 |
| C-04 | Studio→Admin→WATCH | STC-05 | STC-03生产/治理源端 | 同一WorkRevision经过真实治理/发布并可被WATCH精确消费 |
| C-05 | WATCH↔Personal Space | STC-05 | STC-04个人数据/授权端点 | WATCH进度/行为与PersonalDataGrant、Resume/收藏服务均就绪 |
| C-06 | 全局唯一MoHen Host与工作面适配 | STC-01 | STC-02—STC-05渐进适配 | STC-01建立唯一Host/通用合同；各工作面在自身批次完成实际接线 |

C-01—C-05是连接Mapping，不是独立批次，也不构成强制串行顺序。主责任批次承担端到端验收；关联批次提供源端/目标端能力。端点未就绪时只将对应连接标记HOLD/DEFER，不阻断不依赖该连接的工作面自身能力施工。

#### STC-00｜阶段C重新准入、授权与施工基线冻结

1. **目标/范围：** 重新确认B3 V1.17、阶段B总报告V1.2、PLAN V1.55与新STC范围一致；核实Owner新授权、main基线、环境、执行宿主、CI/部署隔离、数据库/Storage/凭据、回滚和费用边界。
2. **唯一输入：** 根AGENTS.md；本PLAN V1.55；B3 V1.17 §11—§16；阶段B总报告V1.2 §14；PDW-00—06签收成果和R4；MHKA-00—05及专业合同；当前main、CURRENT、progress、Supabase只读状态和部署证据。（本条为2026-12-05 STC-00实际执行输入历史，不因后续V1.56文件指针更新而改写。）
3. **施工范围：** 仅准入核验、授权范围冻结和环境基线记录；不写业务代码、不改数据库、不改权限、不部署。
4. **必须核验：** Owner授权的具体STC任务、Mapping范围、是否允许Schema/RLS/GRANT/部署；main HEAD与工作区干净；本地开发宿主实机可读取权威文件、执行测试、提交main并保留证据；CI、部署、数据库迁移、密钥隔离、回滚路径；生产和Demo环境边界。
5. **交付证据：** 授权原文/日期/范围、精确HEAD、环境映射、CI状态、宿主工具及版本、测试命令和真实输出、数据库迁移基线、部署回滚证据；写入progress并同步CURRENT。
6. **禁止事项：** 不得将旧B3 V1.4授权自动扩展为V1.5；不得默认全部STC任务均获授权；不得先施工后补授权；不得读取或输出密钥值。
7. **准出条件：** 新范围Owner授权明确；B3 V1.17与PLAN V1.55一致；main/CI/环境/宿主/回滚均可验证；STC-01依赖明确。否则STAGE_C_NOT_AUTHORIZED/HOLD。
8. **失败状态：** 授权缺失HOLD；CI/宿主不可用CI_BLOCKED；环境证据不足NOT_VERIFIED；未执行施工NOT_RUN。不得以旧STC-00 PASS覆盖本次重新准入。

#### STC-01｜全局体验底座、唯一MoHen Host与真实测试环境接入底座

1. **输入/权威：** B3 V1.17 §11.2、§12、§13.1—§13.3、§13.6、§13.9；PDW-00、PDW-06 R4；MHKA-02/04/05；EXPERIENCE_CONTRACT、AGENT_CONTRACT、AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT、SECURITY_ACCESS_CONTRACT。
2. **工程范围：** 全局AppShell、导航、账户入口、移动导航、页尾、Token/共享组件；唯一MoHenHost；ContextEnvelope/TaskReceipt/ExecutionReceipt/Checkpoint适配；自动化测试Fixture/Mock隔离设施；LIVE_TEST真实身份/服务接入与环境边界守卫；通用SurfaceAdapter注册。
3. **保留资产：** 当前layout、GlobalNav、GlobalFooter、MobileNav、design tokens、MohenHost/host-context/adapter-contract、packages/agent-runtime、packages/experience-engine、packages/data-access、M5执行/回执Repository。先评估再改造，不重建同义Runtime。
4. **必须替换/改造：** 静态悬浮宿主改为统一状态宿主，并支持并列(docked)/浮动(overlay)双呈现模式（桌面端 EXP/Studio/WATCH 并列侧栏让位、HOME/Admin/Personal 低干扰浮层、窄屏自动降级、宽度可调 320—520px）；清除各工作面第二套常驻Agent UI；Adapter从声明式布尔值升级为带getContext/getAllowedActions/getReturnAnchor/subscribeTaskState的适配合同；Host必须能呈现真实状态或明确HOLD。
5. **API/数据/权限依赖：** 使用B3 §13.1—§13.3公共类型和错误合同；Live请求服务端派生Actor；使用受控M5 Runtime接线；自动化测试Fixture/Mock与LIVE_TEST真实服务隔离；LIVE_TEST不使用DemoActor、DemoSession或客户端模拟状态。
6. **测试设施验收：** Fixture/Mock仅在自动化测试中运行并验证隔离，不建设面向Owner的Demo入口；LIVE_TEST中全局MoHen只呈现真实Runtime状态或诚实HOLD。
7. **Live验收：** Host只有在真实Runtime事件、TaskReceipt和权限接线通过后才可显示RUNNING/COMPLETED；仅静态组件或Adapter注册不能通过。
8. **回归/证据：** 单一Host实例、各路由挂载、状态转换、键盘/移动端、Demo网络隔离、真实事件与Receipt、CI和精确Commit。
9. **禁止事项：** 不创建第二Agent/Runtime/ExecutionReceipt；不使用service_role/postgres作为浏览器通道；不把Demo执行标为真实Provider执行。
10. **准出条件：** 全局底座与真实测试环境接入合同通过；唯一Host对已获准真实服务完成接线验证；未获授权的Runtime保持明确HOLD。测试夹具只作为自动化测试，不构成产品准出。
11. **定点整改与复验（`MAB-STC-01-RECTIFY-01`，2026-12-06）：** 依据`MAB-STC-01-DESIGN-AUDIT-01`FAIL结论与Owner裁决`MAB-STC-01-DESIGN-RULING-01`（D-01五项底栏＋独立墨痕＝六个可见入口；D-02 R4 `30/28/0`紧凑单行信息条为唯一可见Footer且须真实公开链接；D-03 Mark桌面bottom 42px／移动right 14px、bottom `calc(80px + env(safe-area-inset-bottom))`、Mark 56×56、浮动面板约410px与70vh上限、Dock top 56px默认宽400px），完成E-01—E-08定点整改与本文件§13第三批真实浏览器复验。复验证据层为本地隔离实例的真实浏览器实测（`LOCAL_BROWSER_VERIFIED`）：Vercel部署读回、正式唯一验收地址指定、屏幕阅读器/辅助技术实测与Owner体验签收均为`NOT_RUN`；不得以CI构建或本地实测替代产品体验验收。本项不授权R-01真实Runtime接线、数据库/Schema/RLS/GRANT/Storage变更、Vercel配置或部署，也不授权STC-02复验或STC-03启动。

#### STC-02｜HOME知识世界与EXP对象驱动探索

1. **输入/权威：** B3 V1.17 §11.3.1—§11.3.7、§11.4.1—§11.4.13、§11.9、§12.3、§13.1—§13.9（§13.4—§13.5仅用于Live HOLD/授权边界）；EXP按§11.4.1最小读取PDW-03与PDW-00指定章节；PDW-01 §23.2—§24.6及§27、PDW-00 §9.2—§9.6、PDW-03相关正式合同、PDW-06 R4；现有read_model、G5、ExperienceEngine、EXP证据合同。HOME只按B3 §11.3.1规定的最小来源路线读取，不重读无关PDW历史。
2. **工程范围：** HOME六视角连续横向策展舞台、27项稳定内容身份、多尺度卡片；27项身份不要求用模拟内容填满，LIVE_TEST可先使用少量真实测试记录、自动漫游/暂停/附近线索/对象聚焦/返回锚点；EXP对象驱动舞台、八类对象生命周期、证据/空间/时间/关系、分支/轨迹/回退/恢复；C-01 HOME→EXP。
3. **保留资产：** HomeDiscoveryStage、home-perspectives、readProductionRelationSummary、现有read_model与G5；ExploreWorkbench、ExplorationModel、现有explore_sessions、空间证据读取及ExperienceEngine。保留真实数据源，不保留与R4冲突的旧布局作为最终主体。
4. **必须替换/改造：** HOME从视角切换/单视角Feed改为连续横向策展；cardId必须稳定且对象引用typed；EXP从普通表单/内存模型升级为可恢复状态和事件模型；HOME→EXP传递对象Revision、source/evidence refs和卡片位置。
5. **API/Schema/权限：** 按B3 §13.3 EXP API及§13.4 explore_sessions/event候选；Owner-only默认拒绝；RLS/GRANT逐表验收；H-18高级空间能力继续独立HOLD，不伪造正向证据。
6. **真实测试环境验收：** 使用真实测试账户读取真实合格数据，完成HOME→EXP对象交接、候选确认/拒绝、分支/回退/恢复及返回锚点；状态必须由真实服务持久化。Fixture只用于自动化测试，不作为Owner体验入口。
7. **Live验收：** 只显示G5合格数据；无数据显示Live空态，不自动填Demo；对象和证据引用真实可追溯；RLS跨Owner负向测试通过。
8. **回归/证据：** 视口、键盘、Reduced Motion、对象版本冲突、会话恢复、证据状态、权限、C-01端到端。
9. **禁止事项：** 不把六视角缩减成按钮；不把EXP缩减成搜索表单；不以Demo数据冒充Live；不将H-18高级能力标记为完成。
10. **准出条件：** HOME/EXP真实可用能力和C-01分别通过本批次要求；缺少真实数据时可用少量合法测试数据验证，不以模拟数据代替；C-02/C-03等WATCH连接不阻断本批次自身能力。

#### STC-03｜Studio五阶段生产舞台与Admin治理工作台

1. **输入/权威：** B3 V1.21 §11.5.1—§11.5.11、§11.6.1—§11.6.13、§13.3—§13.7；Admin专项审计`tasks/results/MAB/attachments/MAB-STC-03-ADMIN-DESIGN-CONFORMANCE-AUDIT_20261210_V1.0.md`；Admin屏幕级施工图补充`tasks/results/MAB/attachments/MAB-STC-03-ADMIN-SCREEN-LEVEL-CONSTRUCTION-SUPPLEMENT_20261210_V1.0.md`；PDW-02、PDW-04、PDW-06 R4；MHKA-03—05；D/L/G、KALC、API_TOOL、PERSISTENCE_BINDING、SECURITY_ACCESS。
2. **工程范围：** Studio委托→研究→认识→创作→交付中心舞台；Admin八工作区、四队列、治理任务详情、决策面板和审计时间线；复用M5生产/发布真源。
3. **保留资产：** Project、ResearchTask/Event、StudyAssetReceipt、DirectorPlan、Delegation、ExecutionControl/Event、ExecutionReceipt、AssetHead/Revision/Link、WorkRevision、SubmissionSnapshot、PublishedPointer、现有Studio/Admin API和control治理表。
4. **必须替换/改造：** Studio旧三栏主体必须替换为R4中心舞台+唯一全局MoHen；本地常驻聊天助手移除/并入Host；Admin四队列从静态配置改为control/production/research真实投影，Owner空队列必须如实为空；八工作区不是侧边栏替代物。
5. **API/Schema/权限：** 复用现有M5接口，不创建第二套WorkRevision/PublishedPointer/ExecutionReceipt；治理队列使用B3 §13.3投影和动作合同；9张RLS关闭表按§13.5启用并收窄策略；Owner、Reviewer、Gate Authority、Operator分离。
6. **真实测试环境验收：** 使用真实测试账户和真实服务，完成委托、研究、认识、创作、版本比较、提交；Admin队列读取真实治理数据并按真实角色/权限执行已获准动作。Fixture仅供自动化测试，不得作为产品演示流程。
7. **Live验收：** 同一真实Project/Root/WorkRevision完成真实任务状态；四队列来源可追溯；发布/治理决策由真实角色和Gate完成；Owner和Reviewer不能互相代签。
8. **回归/证据：** M5既有资产无损；CAS/幂等/回执/资格/权限/审计/负向访问测试；Studio五阶段和Admin队列浏览器/视口测试；C-04源端可提供精确Revision和决策引用。
9. **禁止事项：** 不沿用旧三栏主体；不创建平行生产真源；不以静态队列冒充Live；不绕过Gate/权利/Owner/Project作用域。
10. **准出条件：** Studio/Admin本批次Mapping、真实测试环境中已获准业务链和权限正反测试分别达标；不存在以Demo完整体验替代真实业务验证的准出条件；C-04目标端WATCH接线由STC-05完成。
11. **批次授权与首轮施工（`MAB-STC-03-AUTH-01` / `MAB-STC-03-EXECUTE-01`，2026-12-06）：** Owner正式授权启动本批次，`MAB-STC-03-OWNER-SEQUENCE-GATE-01` 的启动条件已满足。首轮按B3 §11.5.10 与 §11.6.12 的内部顺序施工：①Studio 由旧「对话/研究资料/创作生产」三栏主体改为 R4 单一中心舞台（`role=tabpanel`）＋五阶段可操作旅程（`role=tab`）＋按需项目资料抽屉，五阶段内容按 §11.5.3 分场（委托/研究/认识/创作/交付），U0—U4 状态与 D00—D05、G0—G5 仍互不代替，切换阶段不构成任何确认（STC03-S01/S07/S09）；②Admin 四队列补齐 §11.6.2 的真实数据来源、进入条件、动作边界与诚实状态（已接通/部分接通/未接入HOLD），并在选中治理任务后显示对象身份、精确 Revision、权限依据、expectedVersion、决策面板与审计时间线，理由未持久化如实标注（STC03-A01/A02/A10）。证据层为本地真实浏览器 E2E（`stc03-*` 11/11 PASS；`stc01-global-shell`＋`stc01-demo-mohen`＋`stc02-*` 39/39 PASS，`next start` 生产构建承载）、typecheck、生产构建与单测；部署验证、物理真机与真实屏幕阅读器仍 NOT_RUN，不得据此宣称 Demo/Live 全旅程或产品体验通过。本项**不**授权 Live Runtime 接线、数据库/Schema/RLS/GRANT/Storage 变更、Vercel 配置或部署，**不**授权 STC-04/STC-05。
12. **Admin屏幕级施工依据补全（`MAB-STC-03-ADMIN-DESIGN-AUDIT-01`，2026-12-10）：** 先完成只读设计符合性审计，再依据审计补充B3 §11.6.13；当前结论为`DESIGN_CONFORMANCE_FAIL / SCREEN_LEVEL_CONSTRUCTION_SUPPLEMENT_REQUIRED`，补充施工图已发布，代码整改尚未执行。Admin本地施工必须以B3 V1.21 §11.6.1—§11.6.13为输入，按ADM-V01—V13逐屏实现和验收；先补图后施工，不重新研究PDW、不重新设计Admin、不重建M5。此项是STC-03既有工作面收口，不新增任务编号或改变原批次边界。

    **Studio屏幕级施工依据补全（MAB-STC-03-STUDIO-DESIGN-AUDIT-01，2026-12-10）：** 已完成只读设计/工程符合性审查，依据审查证据补充B3 §11.5.11；当前Studio设计施工图结论为PASS_WITH_LIMITATIONS。Studio本地施工必须以B3 V1.21 §11.5.1—§11.5.11为唯一屏幕级施工依据，按五阶段九维定义、M5映射矩阵、U1/U3/U4分离、异常/响应式/回退规则实施。M5现有服务优先KEEP/ADAPT；真实生产链、Live Host、来源载体、资产投影、Revision历史和资格预检的HOLD/NOT_CONNECTED不得用Demo替代。本项只补既有STC-03施工依据，不新增STC编号或计划节点，不授权重建M5、生产Schema/API/权限/Runtime或部署。


#### STC-04｜Personal Space个人体验与私有数据服务

1. **输入/权威：** B3 V1.24 §11.7.1—§11.7.11（其中§11.7.2—§11.7.9为G1/G2/G3及WATCH进度既有模型；§11.7.11为P-03兴趣/Resume/Journey本地施工级合同）；B3 §11.9、§12.3—§12.4、§13.3—§13.5及§14中P-01/P-02/P-03/W-05/H-09/H-10/H-14/H-15；PDW-05最终签收成果与PDW-06 R4（最小读取路线见B3 §11.7.1）；MOHEN_PRODUCT_EXPERIENCE_CONTRACT §7及WATCH↔Personal、PERSISTENCE_BINDING_CONTRACT、SECURITY_ACCESS_CONTRACT、MHKA-03、API_TOOL个人数据Grant合同。
2. **工程范围：** 五区域个人体验、Principal/Account映射、兴趣确认、Resume、Journey、Save、Note、PersonalDataGrant、导出/删除/撤销；负责W-05个人行为服务。
3. **保留资产：** public.users当前账户/Session机制、现有WorkRevision/PublishedPointer/Watch对象引用；public.work_engagement仅作为作品聚合计数，不得误作个人数据。
4. **必须新增/改造：** 按B3 V1.24 §11.7.2—§11.7.9落实G1 Principal/Account映射、G2 PersonalDataGrant及追加式审计事件、G3 PersonalSave/PersonalCollection/PersonalActionNote/Tag对象模型；按§11.7.11落实P-03兴趣/Resume/Journey本地隔离施工；实现前先只读核验public.users真实主键、认证账户映射及现有身份表，不得把候选字段当作已证实事实。允许在本地隔离PG实现和验证新增Schema/Migration/RLS/API及真实个人数据业务链；生产Schema/Migration/RLS/GRANT和Live个人数据写入仍须对应专业HOLD解除及独立授权。本条不解除任何现有HOLD。
5. **API/权限：** 使用B3 V1.24 §11.7.6—§11.7.7及§13.3 Personal API契约；Principal不是Account，current_app_user_id映射Principal必须通过受控identity映射；所有个人对象按Owner/Principal边界实施RLS与最小GRANT；Grant逐次核验grantee、purpose、scope、actions、期限、源对象当前权限/Revision及撤销状态，不得以Grant替代RLS或源对象权限。
6. **真实测试环境验收：** 真实测试账户完成兴趣确认、Journey、Save、Note、Resume及已获准的Grant操作；数据写入隔离测试数据库并可刷新/重新登录恢复。未获准Grant操作明确不可用，不以模拟状态代替。
7. **Live验收：** 双账户/跨Owner隔离；Principal映射；RLS/GRANT；个人记录持久化/刷新恢复；导出删除/分享撤回；所有行为有审计回执。
8. **回归/证据：** 个人数据负向权限测试、Grant撤销后拒绝、Resume精确Revision、数据生命周期、浏览器体验和CI。
9. **禁止事项：** 不把账户资料页当作Personal Space；不把浏览停留自动转兴趣；不把work_engagement计数当收藏；不在身份/RLS未闭合时开启Live写入。
10. **准出条件：** 个人域真实测试环境业务链及权限测试通过；Principal/Account、Schema、RLS/GRANT和API未完成真实验证的功能保持HOLD，不得用模拟交互判定批次准出。WATCH端C-05接线不阻断本批次个人服务自身验收。
11. **本轮授权与施工图状态（`MAB-STC-04-AUTH-01`，2026-12-06）：** Owner正式授权启动STC-04，与STC-03、STC-05并行施工。Demo/UI达到直接施工深度；Live个人数据（P-02 Principal/Account、identity/personal Schema、RLS/GRANT、Personal API、Grant到期/撤销/审计）继续HOLD，不在身份/RLS未闭合时开启Live写入；C-05归STC-05不提前施工。实际main写入仍受`TASK_EXECUTION_PROTOCOL`§5.1单main纪律约束，不同窗口并发写main须先受控交接。

12. **G1/G2/G3个人域数据模型专项施工（新增计划任务，施工图唯一依据为B3 V1.24 §11.7.2—§11.7.9）：**
   - **12.1 定向只读核验：** 仅读取B3上述章节及其明确引用的权威条款，再对当前main身份/个人数据实现做定向源码与Schema核验。确认public.users真实主键、认证账户到用户的映射、现有Principal/Account候选表、个人数据表、RLS/GRANT、API调用点和迁移状态。输出字段级“已存在/缺失/冲突”证据；未证实的主键、FK或身份映射不得写入迁移，不得全仓库漫游式盘查。
   - **12.2 G1｜Principal / Account：** 按§11.7.2实现独立Principal与Account映射、唯一性和生命周期约束；首次创建必须幂等并基于已验证登录身份；禁止按email猜测合并、禁止把Account ID当Principal ID。真实账户外键只能引用12.1核验确认的主键。
   - **12.3 G2｜PersonalDataGrant：** 按§11.7.3实现Grant主体、目的、对象/类别范围、允许动作、有效期、状态机及追加式事件审计；每次消费重新校验授权主体、purpose、scope、actions、期限、源对象当前权限/Revision。撤回/到期/暂停须阻断后续请求并使可控缓存、异步任务和副作用失效。产品语义未签认前按B3规定保守执行：默认DENY、不创建或激活Grant，不推断永久授权。
   - **12.4 G3｜个人对象：** 按§11.7.4实现PersonalSave、PersonalCollection、PersonalActionNote、Tag及其关联项；只保存typed ref、精确Revision和必要摘要，不复制源作品/知识正文；源对象失效、撤权和删除按引用模型处理。札记对象类型在Owner签认前限于B3已批准类型；专题集API在跨类型语义签认前仅允许单一类型写入。
   - **12.5 RLS / GRANT：** 按§11.7.6逐表落实Owner restrictive边界、匿名拒绝、最小角色授权和负向隔离测试；普通API不得使用service_role或BYPASSRLS绕过用户边界。先在授权的隔离环境验证，生产迁移/权限启用仍须各自专业HOLD解除及单独授权。
   - **12.6 API与冲突：** 按§11.7.7落实Principal、Save/Collection/Note/Tag、Grant API；重复幂等键同请求体返回同回执、不同请求体返回冲突；CAS版本冲突不得覆盖较新状态；Grant失效与源对象权限变化须即时重新判定。
   - **12.7 迁移、回滚与历史数据：** 按§11.7.8执行可重入迁移、约束/索引顺序、备份和回滚验证。任何历史个人记录不得猜测Owner/Principal；WATCH两条无法识别Owner/Revision的历史记录由STC-05依§11.7.5隔离，不得由STC-04补造归属。迁移目标设计不代表已应用。
   - **12.8 验收：** 按§11.7.9逐项执行正向、跨Owner/匿名/越权、Grant撤销/到期、对象Revision失效、幂等冲突、CAS冲突、数据导出/删除及恢复测试；分别标记代码实现、隔离环境验证、生产验证和Owner签收，不得互相替代。
   - **12.9 任务依赖与边界：** 12.1只读核验先行；G1身份映射是G2/G3 Live数据归属前置；G2授权校验是任何受Grant保护消费的前置；Schema→RLS/GRANT→API→端到端验收按§11.7.8顺序推进。Demo/UI可继续独立推进。此专项不替代STC-05的WATCH端接线，也不解除Live Runtime/DB/RLS/GRANT/Storage专业HOLD。
   - **12.10 三项Owner语义裁决：** B3 §11.7.9列出的札记绑定范围、Grant粒度/期限、专题集跨类型三项建议均为待Owner签认事项。执行方不得把推荐方案自行升级为Owner决定；在签认前严格采用12.3—12.4所列保守行为。
   - **12.11 P-03兴趣/Resume/Journey：** 唯一施工依据为B3 V1.24 §11.7.11。按其中六类最小聚合表、资源级API、personal.domain_events、现有write_receipts、Session→Principal、RLS目标和CAS/幂等合同实施；先做定点预检，发现等价实现必须复用。P-03本地代码与Migration仅在隔离PG施工/验收；生产Schema/RLS/GRANT/Agent候选与Resume源适配器仍按§11.7.11保持HOLD，WATCH进度和Adapter归STC-05。不得改写G1—G3或新建第二套M5/EXP/WATCH状态。

#### STC-05｜WATCH作品世界、正式消费与跨工作面连接

1. **输入/权威：** B3 V1.17 §11.7.5—§11.7.9及§11.8—§11.9、§12.3、§13.3—§13.5；其中§11.7.5为watch_sessions目标结构及历史记录隔离的直接施工图；PDW-06 R4；PDW-06 WATCH专项技术规范V1.1；PDW-00全局底座正式合同适用章节；MOHEN_PRODUCT_EXPERIENCE_CONTRACT §7及WATCH↔Personal、PERSISTENCE_BINDING_CONTRACT、SECURITY_ACCESS_CONTRACT、KALC、API_TOOL、Rights/G5/PublishedPointer合同。
2. **工程范围：** WATCH策展作品世界、作品页、沉浸阅读/观看、章节/媒资、精确WorkRevision、观看进度/恢复适配，以及C-02—C-05 WATCH端连接。W-05个人行为服务主体由STC-04负责，STC-05仅提供WATCH端调用适配和连接验证。
3. **保留资产：** publication.works、work_revisions、published_pointers、现有published作品API、媒资代理和逐请求资格/权利校验；API-081作为唯一观看进度入口。
4. **必须替换/改造：** WatchGallery从作品列表/播放器结构升级为策展作品世界；接入API-081；按B3 V1.17 §11.7.5扩展唯一真源public.watch_sessions，补齐Owner/Principal、Work/Revision、session/device scope、playhead value/unit、chapter/segment引用、version及idempotency key等目标字段；两条无法识别Owner/Revision的历史行必须隔离至LEGACY_UNATTRIBUTED quarantine，保留原始数据与审计信息，严禁猜测归属或静默丢弃；连接Personal行为必须调用STC-04按§11.7.2—§11.7.7交付的真实个人服务。
5. **API/权限：** PublishedPointer和精确WorkRevision逐次重验；媒资每次请求校验rights；API-081进度读写必须按§11.7.5校验Owner/Principal、work、revision、session/device scope、playhead_value/unit、chapter_ref/segment_ref、version与idempotency_key；与STC-04共用Principal身份映射和Grant判定，不复制个人数据真源；C-02/C-03/C-04/C-05传递typed refs和ReturnAnchor，目标端重新鉴权。
6. **真实测试环境验收：** 使用真实测试账户和测试作品，完成作品世界、章节、进度、继续体验、收藏/札记、相关EXP和Personal返回；所有操作调用真实API并持久化。仅在自动化测试中使用Fixture/Mock。
7. **Live验收：** 只消费已发布且当前合格的精确Revision；进度按用户/作品/Revision隔离；媒资撤权后拒绝；四条跨面连接逐项通过；不得自动回填未知历史Owner/Revision。
8. **回归/证据：** API-081、WorkRevision、PublishedPointer、rights、撤权、进度恢复、C-02—C-05、Owner/Grant负向测试和浏览器证据。
9. **禁止事项：** 不把WATCH做成列表加播放器；不绕过发布指针/资格/权利；不创建第二观看进度API；不把C-06重复分配到本批次。
10. **准出条件：** WATCH真实消费能力和本轮获准的C-02—C-05连接分别通过；未满足端点的连接保留HOLD/DEFER，不得以模拟连接冒充PASS。

11. **责任边界：** W-05个人行为服务、G1/G2/G3个人域数据真源由STC-04建设和验收；STC-05只负责WATCH端Adapter/C-05调用与验证，以及watch_sessions进度模型、API-081与两条历史行隔离。两批次共享Principal身份契约和精确对象引用，但不得复制个人数据真源或绕过Grant/RLS。C-06通用Host底座由STC-01负责，STC-05只接入WATCH Adapter。跨工作面最终集成、R-01—R-13全量回归和Owner签收由STC-06负责。
12. **本轮施工图状态：** STC-05施工图PASS_WITH_HOLDS；生产代码NOT_STARTED；产品体验验收NOT_STARTED。施工图准出不等于代码开工或产品体验验收。
13. **本轮授权与施工图状态（`MAB-STC-05-AUTH-01`，2026-12-06）：** Owner正式授权启动STC-05，与STC-03、STC-04并行施工。W-01策展作品世界Demo/UI与既有只读Live（仅消费/api/works/published与现有PublishedPointer/WorkRevision）达到直接施工深度；W-02/W-03（API-081进度、watch_sessions Schema/RLS/GRANT）在H-03/H-04/H-05与DB/Security授权解除前保持HOLD；W-04媒资沿用服务端代理、云端Storage撤权未验证保持NOT_VERIFIED/HOLD；W-05个人行为服务由STC-04负责，C-05归本批次、待STC-04交付后接线；C-02/C-03/C-04分别依赖STC-02 HOME、STC-02 EXP＋H-13、STC-03发布链就绪。实际main写入仍受`TASK_EXECUTION_PROTOCOL`§5.1单main纪律约束，不同窗口并发写main须先受控交接。

14. **个人域模型与WATCH进度专项补充（本计划V1.72）：** B3 V1.17 §11.7.5—§11.7.9取代旧版本中对watch_sessions目标字段、个人数据对象及接口边界的不完整描述；STC-05必须与STC-04按唯一Principal/Grant/Personal API合同联调。隔离历史行、Schema、RLS/GRANT和API-081真实写入均须在对应专业HOLD解除及单独授权后实施；在此之前仅允许获准的Demo/UI或只读范围，不得将设计目标标记为已迁移、已接通或Live PASS。

#### STC-06｜全平台真实系统集成、回归、最终验收与Owner签收

**启动前置（强制，未满足不得启动STC-06）：**
1. 本PLAN V1.75与B3 V1.17的Live-first依据清理已进入main并完成交叉引用核验。
2. 完成独立的M5→PDW生产能力接续审查：以M5真实代码/API/数据库对象/运行证据逐项核验原有研究、创作、任务执行、资产、版本、发布、治理与Agent能力；输出唯一能力接续矩阵，标明INHERIT_AS_IS、ADAPT_TO_PDW、BLOCKED_BY_AUTHORITY_OR_ENVIRONMENT、GENUINELY_MISSING或RETIRED_OR_DUPLICATE，每项附精确代码/接口/数据证据和下一步责任。不能以“PDW新界面尚未调用”推定M5能力不存在。
3. M5能力接续审查中发现的未解释生产能力断点必须关闭，或逐项形成明确HOLD、依赖、Owner决策/专业授权要求；不得将未知项默认为ADD或重建。
4. 真实体验环境与回滚证据（`MAB-LIVE-FIRST-PROD-ACCEPT-01`，2026-12-08 Owner裁决）：以现有生产环境（Supabase生产库＋Vercel部署）作为Owner真实体验入口，不再新建LIVE_TEST隔离云端环境。启动前必须具备：①完整库备份与可验证还原证据（导出—还原—哈希比对，不得只写"已备份"）；②专用真实测试账户，经真实认证，不使用DemoActor；③不触碰既有真实业务数据的操作约束（体验期只新建测试Project/作品，不改动既有真实记录）；④跨Owner/匿名隔离的负向证明取自既有本地隔离链`scripts/test-k3-db.mjs`、`scripts/test-mab-http.mjs`及CI，不得在生产库造数替代。生产RLS/GRANT整改为并行独立生产安全任务，不阻断本批启动，仍须单独专业授权。
5. 由Owner依据上述证据确认STC-06启动准入。历史STC06_START_CONDITION_MET或READY_FOR_STC06只保留为旧规则下的历史判定，不满足本条新准入。**本条已于2026-12-08由Owner以「按生产验收走」正式授权（`MAB-LIVE-FIRST-PROD-ACCEPT-01`）：第1—3条已达成，第4条按上述生产验收口径执行，STC-06进入实施。**

1. **输入/权威：** B3 V1.24 §11—§18（Admin四队列接续以§11.6.14为准；P-03技术合同见§11.7.11且由STC-04负责、STC-06只做集成验证；安全目标以§13.5.1为准；Host→M5接线以§13.6.1为准；Mapping和最终准出以§14、§18.3—§18.6为准）；本PLAN V1.82；阶段B总报告V1.2；STC-01—05批次报告及其Live HOLD清单；M5→PDW生产能力接续审计报告V1.0；R-01—R-13；PDW-00—06最终签收成果。
2. **工程范围：** 六工作面+唯一MoHen完整集成；真实测试账户登录；同一真实测试Project/研究任务/资产/WorkRevision从Studio生产、Admin治理、WATCH消费到Personal恢复；已获准的真实EXP/HOME数据和对象交接；全平台真实服务回归和Owner体验。
3. **真实业务验收：** 不设Demo产品验收。Owner使用专用真实测试账户在**生产真实环境**中执行真实委托、研究、认识、创作、版本、提交、治理、发布、观看、进度恢复和个人保存等已获准操作；每项操作调用真实服务、通过真实权限校验并形成可核验持久化记录。允许少量预置测试资料/作品，不要求先建设丰富内容库。体验期只新建测试Project/作品，不改动既有真实业务记录。
4. **能力边界验收：** 未获专业授权或仍处HOLD的能力明确显示不可用/待授权；不以模拟流程填补。已具备真实实现且无依赖阻断的能力必须接入并可体验，不得因其他能力HOLD而整体回退为Demo。
5. **跨面验收：** HOME→EXP、HOME→WATCH、EXP↔WATCH、Studio→Admin→WATCH、WATCH↔Personal、任一工作面→唯一MoHen；每条验证同一真实对象、精确Revision、来源/证据、上下文、权限重验、真实Receipt/事件和ReturnAnchor。
6. **R-01—R-13：** 逐项记录PASS/FAIL/NOT_RUN/NOT_VERIFIED/HOLD；未执行不得写PASS；旧批次J1—J8及Demo/Fixture测试不能替代本轮真实系统回归。
7. **交付证据：** 精确main commit、CI、生产环境/部署ID、测试账户身份与角色核验（不记录秘密）、浏览器/HTTP、API、DB/RLS/GRANT、Storage、Agent/Provider、真实任务事件/Receipt、跨面旅程、缺陷、HOLD、回滚和Owner签收记录。
8. **禁止事项：** 不以路由200、CI绿灯、组件存在、接口存在、Fixture测试、空态安全或正确显示HOLD代替真实业务体验；不把隔离测试环境通过写成生产环境通过；不修改未获授权的生产配置。
9. **准出条件：** 已纳入本批的真实系统能力和跨面旅程通过；所有阻断/严重缺陷关闭或获Owner明确接受；所有NOT_RUN/NOT_VERIFIED/HOLD逐项披露；Owner使用真实测试账户完成端到端体验并正式签收。未满足不得宣布STAGE_C_COMPLETE/OWNER_ACCEPTED。

**阶段C状态分层：**
- TASK_IMPLEMENTED：对应STC施工完成，不代表真实运行测试通过。
- TASK_ACCEPTED：对应STC批次真实测试通过，不代表全平台集成通过。
- LIVE_TEST_ACCEPTED：真实测试账户、真实服务、真实持久化与权限测试通过，不代表生产环境开放。
- LIVE_PRODUCTION_ACCEPTED：指定生产能力通过生产环境验证及专业授权，不代表Owner最终签收。
- INTEGRATION_ACCEPTED：STC-06指定真实跨面旅程通过，不代表Owner签收。
- FINAL_ACCEPTANCE_PASS：执行方完成全平台真实系统验收，不代表Owner签收。
- OWNER_ACCEPTED：Owner正式签收；仅此后阶段C可关闭。

**依赖与并行：**
- 阶段B V1.2/B3 V1.17进入main→Owner新范围授权→STC-00→STC-01。
- STC-01通过后，STC-02、STC-03、STC-04按自身Mapping和共享写入条件推进；不建立无依据的整批串行依赖。
- STC-05正式消费和C-04依赖STC-03合法发布链；C-02/C-03依赖STC-02源端；C-05依赖STC-04真实个人数据/Grant端点。
- 完成M5→PDW生产能力接续审查与本条全部启动前置后，STC-06才可启动；STC-06不得承担本应由前序批次完成的能力重建或用Demo补洞。

**R-01—R-13批次覆盖责任：**
| 回归项 | 批次内覆盖 | 跨批次/最终覆盖 |
|---|---|---|
| R-01 全局壳 | STC-01基础壳；STC-02—05工作面装配 | STC-06六工作面统一构建/浏览器 |
| R-02 全局MoHen | STC-01 Host；STC-02—05适配器 | STC-06全局任务/上下文/Receipt |
| R-03 工作面职责 | STC-02—05各自数据/组件Owner | STC-06职责冲突检查 |
| R-04 导航/对象/恢复 | STC-02 C-01；STC-03生产源端；STC-04个人端点；STC-05跨面连接 | STC-06完整旅程 |
| R-05 身份权限 | STC-00身份基线；STC-01—05专业边界 | STC-06全角色/跨Owner |
| R-06 Studio生产 | STC-03 | STC-06同一作品全链 |
| R-07 Admin治理 | STC-03 | STC-06治理/发布闭环 |
| R-08 WATCH消费 | STC-03发布端；STC-05消费端 | STC-06精确Revision/rights/撤权 |
| R-09 API-081/个人行为 | STC-04个人服务；STC-05进度及C-05 | STC-06个人行为/播放恢复 |
| R-10 EXP探索 | STC-02 | STC-06完整探索旅程 |
| R-11 个人数据治理 | STC-04Grant；STC-05授权消费 | STC-06授权、撤回、导出/删除 |
| R-12 响应式/辅助技术 | STC-01—05各批次 | STC-06全平台视口/辅助技术 |
| R-13 真实运行证据 | STC-00环境门；STC-01—05真实证据 | STC-06同一作品链全套证据 |

R-01—R-13测试主题和原关闭标准不变；本表只明确批次覆盖。未执行为NOT_RUN，证据不足为NOT_VERIFIED，专业条件阻断为HOLD，DEFER不因批次重排自动解除。

**HOLD/PARTIAL/DEFER继承：**
- H-07/H-11约束Host真实Runtime及相关工作面接线。
- H-03—H-05约束WATCH进度及个人消费。
- H-09/H-10/H-14/H-15约束Personal数据和Grant。
- H-12及EXP证据/对象持久化约束STC-02。
- H-13治理相关约束STC-03。
- H-16约束真实浏览器/无障碍验收；无浏览器证据不得标PASS。
- H-18只限制高级空间能力，不阻断已明确的基础观察和安全降级。
- Supabase Security Advisor当前报告11张业务表RLS关闭；public.explore_sessions/public.watch_sessions开启RLS但无策略，同时存在anon/authenticated表级CRUD GRANT；watch_sessions物理字段不足。以上按B3 V1.23 §11.7.5—§11.7.7、§13.4—§13.5.1保持生产安全HOLD；逐表目标策略、角色/函数授权和负向测试未获独立授权并通过前，不得执行生产RLS/GRANT变更。
- D-01—D-03继续DEFER；任何HOLD/PARTIAL/DEFER不得因任务改名或批次重排自动解除。

**阶段B历史批次效力边界：** 阶段B总报告V1.1中旧批次分配和旧STC验收保留为历史证据；后续施工唯一以本PLAN V1.72、B3 V1.17和阶段B总报告V1.2为准。旧批次PASS只对原授权范围有效，不得扩展为PDW完整体验PASS。

**本次V1.55不改变：** STC-00—STC-06唯一编号、40项Mapping ID、R-01—R-13测试编号、阶段B Owner签署历史、Stage C独立授权要求；不启动任何STC施工，不修改生产代码、数据库、权限、Storage、Vercel或部署配置。



### 7.3 阶段状态与异常术语

HOLD、DEFER、NOT_RUN、NOT_VERIFIED、CI_BLOCKED及阶段状态分层的统一定义和记录要求，见[TASK_EXECUTION_PROTOCOL.md](TASK_EXECUTION_PROTOCOL.md) §6。阶段B/C必须使用统一术语；不得把未运行、未验证或宿主阻断写成PASS/FAIL，也不得用局部PASS替代阶段准出。

### 7.4 阶段B/C文档与权威关系

1. PLAN（本文件）是唯一施工计划和唯一任务顺序/准入/准出权威。
2. 阶段B报告V1.0是既有宏观审查历史成果；V1.1是当前唯一阶段级汇总与导航总报告。B0.2专属报告是经PLAN明确授权的唯一子阶段详细成果报告，二者职责不同、不构成并列总报告；B0.2矩阵及差异明细只在专属报告维护。本轮PDW实质融合报告是一次性专项结果证据，不替代阶段B总报告、PLAN或正式MHKA/专业合同。
3. 阶段C最终交付报告只记录已授权实施结果、测试证据、缺陷、部署和Owner签收，不替代PLAN或阶段B施工图册。
4. CURRENT.md仅镜像当前状态、阻断和唯一下一步；progress.md追加过程记录和证据；正式入口只提供范围/证据定位，不得形成平行施工路线。
5. 本次PLAN修订本身不执行B0—B3实质性继承复核、不修订MHKA/PDW/专业合同或B3施工图内容、不启动B4/B5或阶段C；不修改生产工程。




## 18.7 STC-06第一阶段｜未施工能力总盘点（2026-12-11）

**状态：COMPLETED。** 第一阶段唯一结果文件：[`STC06_未施工能力总盘点报告_20261211_V1.0.md`](../../results/MAB/STC06_未施工能力总盘点报告_20261211_V1.0.md)。

盘点范围已覆盖六个工作面（HOME、EXP、Studio、Admin、Personal Space、WATCH）、全局MoHen Host与六个Adapter、M5真实生产链、C-01—C-06跨工作面连接、40项核心Mapping，以及生产数据/权限/Migration/备份还原/CI/部署/真实浏览器/Owner签收状态。40项Mapping当前统计为：0 PASS、30 PARTIAL、6 FAIL、3 HOLD、1 NOT_VERIFIED；详细逐项状态、证据摘要、未闭合能力和原责任归属以唯一结果报告为准。

**第二步：NOT_STARTED。** 本次只完成第一阶段盘点，不开展B3施工图充分性检查，不补施工依据，不形成最终施工清单，不向本地执行方派发施工任务。后续必须由Owner另行明确授权后方可启动。


## 18.8 STC-06第一阶段补充｜全平台完整真实运行能力穷尽式盘点（2026-12-12）

**状态：SUPPLEMENT_COMPLETED_WITH_EXPLICIT_NOT_VERIFIED_AREAS。** 本节继承§18.7和原第一阶段报告，不删除原40项Mapping及其历史状态。原40项Mapping盘点仍记为COMPLETED；本轮把真实运行能力从Mapping层细化为独立能力记录，并明确尚未取得证据的区域。

### 18.8.1 唯一依据与版本

- 本轮盘点读取前main HEAD：`45a433cb6a6c6e2a5033204b4f0d9067a82d9f18`；补充成果文档基线字段校准提交后、PLAN更新前main HEAD：`e56a6e1d82fa0444627c0f1a71696580e35fb69f`。此前三份成果首轮提交HEAD为`7e7e847fa2351362ffa11ce738b0fe8625a23623`。
- 唯一PLAN本版：V1.84（本次唯一更新，不创建第二份PLAN）。
- 唯一B3：V1.24，Blob `286addbaa7cbab50bd9c717d86c9fe9619f8be4a`；本轮未修改。
- R4：PDW-06 V0.1，Blob `0102249b419409ee6696347db81ce9527b0e9435`。
- 原第一阶段报告V1.0保留，Blob `4c337621d41d2e3d5f970c7f5f8f7c8832f52ab6`。

### 18.8.2 本轮唯一成果及Git提交

| 成果 | 唯一路径 | 版本 | Git提交SHA | 文件Blob SHA |
|---|---|---|---|---|
| A. 全平台完整真实运行能力总清单 | `tasks/results/MAB/STC06_全平台完整真实运行能力总清单_20261212_V1.0.md` | V1.0 | `cf50fb3a66b7ab4ec9cb86a5689a54ccd99cc4ec` | `2671a377ca387c44467dc2a7cecbb872052b079f` |
| B. 第一阶段补充盘点与原报告差异说明 | `tasks/results/MAB/STC06_第一阶段补充盘点与原报告差异说明_20261212_V1.0.md` | V1.0 | `f614e304228936647369b974b5c507f3c0407b63` | `04179e6893bc30d03176fa16deb846f8496a9996` |
| C. 完整真实运行能力覆盖与证据审查报告 | `tasks/results/MAB/STC06_完整真实运行能力覆盖与证据审查报告_20261212_V1.0.md` | V1.0 | `e56a6e1d82fa0444627c0f1a71696580e35fb69f` | `778590723e4bff244deba7fe5172b268ccda06ab` |

### 18.8.3 能力记录统计与范围

- 新增独立能力记录129项；其独立ID不与原40项Mapping混用。记录包含对原有Mapping子能力的细化，以及原报告未独立建档的能力/依赖，不应将129项全部理解为原系统完全没有任何实现。
- 状态分布：0 PASS、85 PARTIAL、14 FAIL、10 HOLD、20 NOT_VERIFIED。
- R4 HTML解析得到215个唯一静态ID、约400个交互节点；全部唯一ID已收入A清单索引，并逐域映射到能力记录。
- 当前main统计148个API route.ts；生产数据库177张表（含平台系统表）、135张业务表；main迁移文件126个，生产ledger 50条。
- 生产关键对象和运行状态、RLS/Policy/GRANT、部署commit、匿名只读HTTP证据及其限制见A/C报告。

### 18.8.4 关键补充发现

1. 当前main HEAD为`45a433cb6a6c6e2a5033204b4f0d9067a82d9f18`；唯一PLAN V1.83；唯一B3 V1.24。
2. 当前Vercel Production仍READY，但运行commit为`7c301d1496083bfec0f6b0be48b0950047ce1bb1`，落后当前main；生产页面HTTP结果不能冒充当前main已部署。
3. 生产HOME页面HTTP 200但真实Feed为空；`GET /api/works/published`返回空数组，而数据库有6个Published Pointer，逐项资格拒绝原因尚未取得。
4. Host Live未连接M5任务Runtime；六Adapter注册只证明声明存在。
5. EXP Trail/Branch持久化缺少物理字段/API；WATCH进度API写入字段与物理Schema不匹配；WATCH收藏/札记/继续体验未接Personal服务。
6. Personal G1-G3 Schema/API存在；Grant相关业务数据为空，approve保持503 HOLD；Interest/Resume/Journey服务未实现。
7. 生产11张业务表RLS关闭；public.explore_sessions/watch_sessions RLS开启但0 Policy并存在表级CRUD GRANT。生产权限保持HOLD。
8. 生产ProductionRun有68条RUNNING记录，started_at最新为2026-11-13；不得视为当前活跃运行。GateAudit中711条legacy_untrusted不得作为当前有效资格。
9. Supabase生产Migration ledger 50条，最新20261209140000；Personal三份和Admin两份历史已应用迁移未登记，禁止盲目重放或伪造登记。

### 18.8.5 尚未证明无遗漏的区域

- R4所有动态DOM/模态/键盘/焦点/读屏分支尚未逐项真实浏览器验证。
- 148条API尚未逐条完成Owner/匿名/跨Owner/过期Grant/错误输入HTTP矩阵。
- 135张业务表尚未逐表完成索引、约束、触发器、函数EXECUTE、Schema USAGE和GRANT全量对账。
- 126个Migration文件与50条ledger尚未完成全量逐文件三方对账；五份已应用未登记迁移已明确列出。
- Storage对象字节、完整备份还原、所有环境变量/Provider凭证健康、后台调度/队列、日志保留和告警触发仍未验证。
- 无专用Owner测试账户和Owner A/B双主体授权，本轮未执行登录态完整跨面旅程、跨Owner负向测试或生产写入。

这些缺口已列入A清单§6和C报告§10。它们不阻止已可核实能力的盘点，但阻止宣称已证明绝对穷尽或完整真实运行。

### 18.8.6 状态和边界

- 原第一阶段40项Mapping盘点：保留为已完成历史成果。
- 本次补充盘点：已完成当前可核实范围；明确保留HOLD/NOT_VERIFIED和未完成反向核查区域。
- 完整真实运行能力总清单最终版本：V1.0，见上表A。
- 第二步B3施工图充分性审查：**NOT_STARTED**，等待Owner另行授权。
- 本轮不审查/修改B3，不形成本地施工指令，不修改代码、数据库、Migration、RLS/GRANT、Storage、Runtime、生产配置或部署。
- 墨痕不是重新开发M5；后续处理必须保留M5既有生产能力，按原STC责任补缺，不得建立替代任务引擎。

- B3 V1.24文件正文版本保持不变；其现有文档头部仍保留PLAN V1.82交叉引用。本轮不修改B3（明确排除范围），该元数据交叉引用差异保留待第二步获授权后核对。
- 本版V1.85同时完成三份结果文件的核查基线字段澄清和最终Blob/提交SHA回读登记；应用代码与生产环境未改变。


## 18.9｜308项全平台能力工程差异审计及后续施工依据闭环（2026-12-12）

**本节性质：** 本轮工程审计的唯一分步实施方案与执行边界。纳入唯一施工计划，不另建平行计划。审计对象为唯一能力清单所列308项真实运行能力；本节不授权工程施工、B3修改、数据库/配置变更或生产写入。

### 18.9.1 总体目标与不可偏离原则

1. 目标是查清墨痕当前工程对308项真实运行能力的实际实现情况，并据此确定哪些能力已实现、部分实现、未实现、实现异常或无法验证；不是重新开发M5，也不是按PDW界面从头重建系统。
2. 以现有M5真实生产能力为继承基础。凡已有且可复用的真实能力，优先KEEP/ADAPT；不得因新界面未接入、局部页面缺失或审计暂时无法验证，就推定能力不存在或列为重建。
3. 设计能力清单是审计范围基准；当前GitHub main工程代码、API、数据结构、迁移、权限、运行与测试证据是实现判断依据。页面/API/表/测试文件单独存在均不等于能力闭环。
4. 任何审计结论必须逐项绑定能力ID及可复核证据。无法验证必须明确缺少的证据和验证条件，不得把NOT_VERIFIED等同于FAIL或未实现。
5. 本轮审计期间只读。不得修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、生产配置、B3或其他设计依据；不得部署、推送工程变更或执行生产写操作。

### 18.9.2 分步实施与准出门

**第一步｜308项能力与现有工程差异审计（本轮当前执行阶段）**

- 唯一能力基准：`tasks/results/MAB/STC06_墨痕全平台设计能力完整清单_20261212_V1.0.md`（正文V1.1，308项）。
- 唯一逐项事实台账：`tasks/results/MAB/308项全平台能力工程实现逐项审计矩阵_20261212_V0.1.md`。所有能力ID、四维状态、证据、总判断、差异和待核实事项均回写此矩阵。
- 每项分别审查FE前端、BE后端、DATA数据与权限、E2E真实端到端四维；按能力需要检查源码/组件、API/服务、数据库Schema/数据/约束/索引/触发器/函数/权限/Migration、任务与队列、Agent/Provider、Storage、运行日志、CI/自动化测试及可用的真实运行证据。
- 必须将此前已取得的Studio、WATCH、Personal、Admin、MoHen Host、DLG、KNO等阶段性发现映射到明确能力ID，并重新核对支撑结论所需的关键证据；阶段性摘要本身不自动计为完成项。
- 审计按能力域和证据依赖分批进行；不得以读过文件、检查过域或写过阶段性总结作为完成计数。只有矩阵中四维判断、总判断、证据和限制均达到本节规则的能力项，才计入已审计数。
- 第一阶段成果：308项完整矩阵、由矩阵派生的工程差异清单、工程审计报告、施工候选清单。施工候选清单仅用于识别后续需要对照设计依据的候选，不构成施工授权。
- 准出条件：308项逐项均有结论；所有非待审计状态均有可定位证据；无法验证项及其缺证条件明确列示；能力清单、矩阵、差异清单、报告、施工候选清单的编号和统计完全一致；独立复核完成。未满足不得宣布第一步完成。

**第二步｜反向审计B3施工图册的施工依据充分性（第一步完成后）**

- 以第一步矩阵和施工候选清单为唯一缺口入口，逐项追溯B3对应施工合同、输入输出、接口、数据模型、状态/异常、权限、安全边界、依赖、责任归属、验收方法和证据要求。
- 逐项裁定：施工依据完整可执行；施工依据存在但有冲突/过时/缺项；设计依据缺失；工程差异实际不需要施工；或因外部专业授权/运行条件而HOLD。
- 不得把“工程未实现”自动推定为“B3设计缺失”；也不得因B3有文字描述就默认达到施工深度。必须验证设计条款能否直接指导本地执行方完成工程实现及验收。
- 本步只审查B3充分性，不直接改写B3、不派发施工；若发现确需修订，先形成带能力ID、B3章节、缺口证据和建议修订范围的定点修订清单。
- 准出条件：所有需施工候选均已对应B3条款和充分性结论；设计缺失、冲突、过时、无需施工及HOLD分别清晰；无未解释候选项。第二步完成后提交Owner确认是否进入第三步。

**第三步｜必要设计依据定点补充与独立复核（须经Owner确认后）**

- 仅修订第二步明确判定为缺失、冲突或不足的B3条款/必要设计依据；不因审计发现而整体重写B3，不新增无必要的架构层、任务节点或并行计划。
- 每一处修改必须引用能力ID、第一步工程证据、第二步B3审查结论，明确修改前后差异、责任归属、依赖、施工输入/输出、异常与验收标准。
- 修订完成后由非修改视角进行独立复核，检查是否足以直接指导施工、是否与PLAN/MHKA/其他专业合同冲突、是否误伤既有M5能力及既有已完成工程。
- 准出条件：所有定点修订均有证据链和独立复核结论；PLAN与B3权威指针一致；Owner确认后，才可为对应范围另行形成明确的本地施工指令。设计修订完成不等于工程施工完成。

### 18.9.3 分批回写GitHub与上下文连续性控制（强制）

1. 不得等到全部审计完成后才集中回写。每个可独立闭合的审计批次完成后，必须立即更新唯一矩阵并提交GitHub main；提交成功且重新读取核验后，方可把该批次计入完成进度。
2. 批次粒度以证据链和上下文容量为准：优先按能力域拆分；单域过大时按能力ID连续区间或明确子主题拆分。不得为追求批次数量而拆散同一能力的必要证据链。
3. 每批提交至少记录：审计日期、覆盖能力ID范围/数量、FE/BE/DATA/E2E结论、证据定位、无法验证事项、未完成能力ID、矩阵版本、Git提交SHA及回读核验结果。
4. 每批次完成后同步维护本PLAN的审计进度摘要或指向最新矩阵提交；若更新PLAN，应同步更新版本号和本节进度，不另建CURRENT或阶段性文件充当第二事实源。矩阵始终是逐项审计事实唯一来源。
5. 上下文接近容量边界、会话准备切换或审计暂停前，必须先把已完成能力项、未完成能力项、关键证据定位、待复核问题和下一批起点写入GitHub并回读确认。禁止仅依赖对话记忆、临时摘要或口头承诺续接。
6. 续接时先读取本PLAN、本矩阵及其最近一次Git提交，核对能力清单版本、main HEAD、矩阵统计和上次停止点；只读取本批次所需的代码/数据/测试证据，不无差别重读全部仓库。
7. 如GitHub提交失败、回读不一致或main发生并发变化，暂停进度计数，先核实并解决版本冲突；不得在未落盘时宣称批次完成。

### 18.9.4 进度统计与当前基线（由V2.74校准；下列数字取代本节早期快照）

- 能力总数：308项；覆盖GL 18、HOM 16、EXP 32、STD 64、WAT 21、PER 25、ADM 32、MOH 20、KNO 26、DLG 9、GAT 10、AST 15、XWK 20。
- 初轮审计：308/308全部完成；总体判断为部分实现283项、未实现20项、实现异常5项、已实现0项、总体无法验证0项。以上是初轮总体判断，不得将其解释为E2E通过。
- 独立可信度复核：163/308；尚未独立复核145项。145项不是要求机械全部重审的欠账，按V2.74 §18.10.3所列风险、矛盾和证据优先级定向选择；所有复核必须保留原始审计结论并单列独立复核结论。
- E2E真实运行维度：308/308均为“无法验证”；当前没有任何一项获得足以判定整体端到端真实运行通过的证据。此状态不等于所有局部能力未运行。
- 最新矩阵：V4.58；Blob SHA `92b75e1435fd1374cd7f379a831cdcfb79893170`。初轮总体判断分布、FE/BE/DATA/E2E维度分布、独立复核及B3反向审查记录，以矩阵§4.8—§4.13为准。生产专项证据以台账V0.6为准。
- 生产差异专项：`tasks/results/MAB/MAB_生产环境关键差异定向核查台账_20261213_V0.1.md` V0.6，Blob SHA `28e5516c6f7217d45f7bbbdaead148871df1c30a`。本台账不替代308项矩阵。
- 当前工作状态：全量初轮审计完成；独立复核按风险定向收口中；生产只读证据审查已完成首批并继续；B3反向审查KNO-010—KNO-026共17项已完成（10项设计缺项、1项设计冲突、1项工程缺陷、5项设计完整）；必要设计补充未开始；定点整改准入清单未形成。各阶段状态以§18.10为当前有效安排。
- 每次进度汇报仍须同时给出：初轮审计308/308、独立复核308/308及新增复核数量、生产证据审查状态、B3反向审查状态、E2E无法验证项数、最新矩阵SHA、下一批明确能力ID/主题。不得用百分比或文件浏览数量掩盖未完成项。

### 18.9.5 授权边界（由V2.72 §18.10扩展；历史原授权记录保留）

2026-12-12原授权范围仅覆盖308项差异审计。自2026-12-13 Owner在本轮明确授权后，当前授权范围以§18.10为准：包括定向独立复核、生产只读证据审查、B3反向审查、必要施工依据定点补充及独立复核、定点整改准入清单。仍不包括生产代码/数据库/Schema/Migration/RLS/GRANT/Storage/环境变量/Runtime/部署变更、生产写入或本地工程施工；这些动作须另行取得明确授权。



## 18.10｜2026-12-13全景施工计划校准与MAB连续任务链（当前有效）

**效力声明：** 本节为PLAN V2.72当前有效的全景执行安排，覆盖并校准§18.9的历史进度快照及原授权边界。§0—§18.9中的M0—M8总体路线、阶段B成果、阶段C批次体系、40项Mapping、R-01—R-13及专业合同责任继续有效；其历史版本号、旧统计、旧下一任务和旧授权边界不再作为当前状态依据。除本节明确修正外，不重开既有阶段、不重编号、不新建平行治理文件。

### 18.10.1 当前唯一权威基线

| 项目 | 当前有效基线 | 说明 |
|---|---|---|
| 唯一施工计划 | 本文件 V2.74 | 唯一规定顺序、依赖、阶段门和准出 |
| 唯一施工图册 | `tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，内容V1.29（正文设计基线承接V1.24；V1.25—V1.29仅同步PLAN指针） | V1.25—V1.29仅同步PLAN指针；B3反向审查KNO-010—KNO-026共17项见矩阵§4.11—§4.13，定点补图按本节推进 |
| 阶段B最终成果 | 原唯一阶段B总报告路径，内容V1.2，Owner已签署 | 已签署成果继承，不重新开启B0—B5 |
| 最终体验基线 | PDW-06 R4，Blob `0102249b419409ee6696347db81ce9527b0e9435`；有效体验要求由MHKA-02及其授权下位合同承接 | R4是屏幕级体验基线，不替代架构/技术合同 |
| 全栈设计能力基准 | `tasks/results/MAB/STC06_墨痕全平台设计能力完整清单_20261212_V1.0.md`，正文V1.1 | 308项设计能力ID基准 |
| 工程审计事实矩阵 | `tasks/results/MAB/308项全平台能力工程实现逐项审计矩阵_20261212_V0.1.md`，矩阵V4.58 | 初轮逐项事实、原始结论与独立复核唯一记录载体 |
| 生产差异证据 | `tasks/results/MAB/MAB_生产环境关键差异定向核查台账_20261213_V0.1.md`，V0.6 | 生产专项事实，不替代能力矩阵 |
| 真实运行能力范围补充 | `tasks/results/MAB/STC06_全平台完整真实运行能力总清单_20261212_V1.0.md` V1.0及其证据审查报告V1.0 | 真实运行能力细项与未验证区域输入；不替代308项设计能力ID矩阵 |
| 状态镜像/过程记录 | 根目录`CURRENT.md`、本目录`progress.md` | 只记录当前快照与过程回执；不得替代本PLAN |

根目录`CURRENT.md`为唯一当前状态镜像入口；`tasks/implementation/MAB/CURRENT.md`在main上不存在，不得将其作为当前文件或为满足旧引用而另建副本。AUTHORITY_INDEX只导航，不产生新的权威。

### 18.10.2 M0—M8、阶段B/C与STC批次关系校准

1. M0—M8仍是M5工程主线的总体阶段路线，既有阶段定义、已签署/已准出的历史结果和未关闭专业条件继续有效。本轮不是重开M5，也不是把308项审计改造成新的M阶段。
2. 阶段B已完成并由Owner正式签署；B0—B5的既有成果、PDW融合、MHKA/专业合同和B3唯一施工图继续继承。阶段B不重做。
3. 阶段C仍只使用STC-00—STC-06：STC-00为重新准入/基线冻结，STC-01—STC-05为既有建设批次，STC-06为全平台集成、回归、最终验收与Owner签收门。40项Mapping及C-01—C-06识别ID保持不变；不新增STC-07或其他平行批次。
4. M5既有真实代码、服务、数据库对象、API、Runner/Registry、业务状态机、发布链和生产数据优先KEEP/ADAPT。PDW/R4是体验与工作面接续升级，不构成重新开发M5的理由；只有证据证明能力真实缺失时才提出ADD。
5. 本轮审计、生产只读核查和B3反向审查是STC-06集成验收准备中的证据治理与施工依据工作，不替代、不扩展STC-06，也不改变STC-01—STC-05的原有责任归属。任何已完成批次的成果只在受影响范围内复核，不因本轮重新全量施工。
6. 真实运行验证不是新增阶段。它是STC-06内贯穿工程差异确认、整改验收和最终集成验收的证据要求；对每项能力分别记录代码实现、数据/权限、真实运行、持久化/恢复、日志/审计回执，不能以CI、部署READY、数据行数或代码存在代替。

### 18.10.3 当前授权工作链与唯一执行顺序

**第一步｜全景施工计划与权威指针校准（本次完成后关闭）**

- 校准PLAN、B3文件头、AUTHORITY_INDEX、根目录CURRENT和progress的当前版本/状态/链接；不存在的MAB CURRENT只记录缺失，不创建。
- 保留所有历史报告、原始审计字段、历史统计及已签署成果；只把过时信息标为历史快照，不覆盖历史结论。

**第二步｜308项工程审计收口（审计覆盖已完成；真实运行证据仍HOLD）**

- 初轮审计已完成308/308，初轮总体判断：部分实现283、未实现20、实现异常5、已实现0；总体状态分类不能与FE/BE/DATA局部状态混用。
- 独立复核已完成308/308，按唯一能力ID去重；WAT-017、XWK-015专项交叉复核不重复计数。最后14项EXP/GL能力已于矩阵V4.80 §4.34完成。所有能力保留初轮结论，并记录独立复核结论及证据差异。
- 每项复核均保留能力ID、初轮结论、独立结论、证据来源、差异、是否修正及理由；不充分时保持UNVERIFIED。初轮原始记录不可覆盖。
- 308项E2E当前全部为无法验证；任何真实E2E通过必须另有完整运行回执，不得根据代码/CI/数据记录推断。
- 每批完成后立即回写唯一矩阵、更新必要统计、提交main并回读核验；只有落盘批次才计入新增复核数。

**第三步｜生产真实运行证据审查（只读，允许与第二步独立复核并行）**

- 以生产差异台账V0.6为起点，定向审查Storage原件字节与SHA、source/raw_item/reading_unit/evidence关联、WATCH Schema/API/Owner/Revision、Personal迁移与Schema/备份还原、RLS/Policy/GRANT/PostgREST/SECURITY DEFINER调用链、G5有效期与消费者、Studio WorkRevision/formal revision/published pointer、D01—D05恢复授权及长期RUNNING终态、修订级依赖/撤权传播、真实运行日志。
- 只读审查生产Schema、元数据、日志和源码。需要生产真实写入才能证明的事项，形成受控验证申请（测试身份、对象范围、操作范围、风险、回滚/清理和验收证据），保持HOLD，等待另行授权。
- 每批生产事实先写入生产差异台账，再在证据充分时关联到矩阵具体能力；不得强行归类，不得改变生产环境。

**第四步｜B3施工依据反向审查（已按证据充分的能力批次启动，持续推进）**

- 以矩阵已证实工程缺口及生产差异证据为入口，逐项检查B3能力ID、条款映射、FE/BE/DATA/运行、输入输出、对象结构、权限、状态/异常/恢复、跨面依赖、验收方法及与M5/R4/MHKA/专业合同的一致性。
- 每项仅归入：依据完整可施工；依据缺项需定点补充；依据冲突待裁决；已有实现无需重复施工；工程缺陷非设计缺失；外部依赖HOLD；证据不足无法判断。
- B3审查记录按批次回写；不整体重写B3，不把工程未实现自动归为设计缺失，不因B3文字存在就假定达到施工深度。

**第五步｜必要设计补充、独立复核与定点整改准入清单**

- 仅对第四步明确判定为缺项/冲突/不足的条款，定点补入唯一B3施工图册；保留原条款、变更理由、能力ID、工程证据、输入输出、权限、异常恢复、依赖及验收要求。
- 对新增/修订设计由独立复核视角检查施工可执行性、与PLAN/MHKA/专业合同/R4一致性及对既有M5/STC成果的非破坏性；不通过则定点返修并复核。
- 最终形成唯一《MAB｜定点整改准入清单》，按证据风险与依赖排序，逐项包含能力ID、事实、初轮结论、独立结论、生产验证、B3条款、设计完整性、前置依赖、建议范围、验收证据和Owner额外授权要求。
- 清单只供Owner审阅；不执行生产整改，不向本地执行方派发施工任务。Owner明确批准具体整改项后，才进入相应STC责任范围的本地施工。

### 18.10.4 并行、依赖与阻断规则

- 第二步独立复核与第三步生产只读审查可以并行；两者共享同一矩阵/生产台账事实，新增证据须先写入各自唯一记录，再交叉关联。
- 第四步B3反向审查可以按已充分证据的能力批次启动，不必等待145项全部独立复核；但对应能力的初轮证据、需要的独立复核和生产专项证据必须足以支持结论。
- 第五步设计补充必须在对应第四步结论后进行；同一条款若有Owner产品语义、架构、权限或生产风险裁决事项，先列具体问题与推荐方案并HOLD该项，其他不依赖项继续。
- 定点整改准入清单必须在第二至第五步的相关条目完成交叉核对后汇总；任何缺失证据不得用总体进度推断。
- 任何生产写入、迁移、RLS/GRANT/Storage/环境变量/Runtime/部署或应用代码变更均不在本轮授权内；需另行明确授权。Owner尚未裁决的产品/架构/权限决策不阻断无关只读审计。

### 18.10.5 真实运行证据标准（STC-06内嵌，不新增阶段）

真实运行验证至少须同时具备：部署代码版本与测试环境版本对应；数据库Schema、迁移、权限与应用代码一致；真实身份和有效权限；真实业务对象或明确授权的受控对象；完整业务链请求/响应；成功持久化；重新读取、恢复或继续操作；请求ID/响应、数据库状态、Runtime日志及审计回执。异步业务须追踪到明确终态。缺少其中必要证据时按具体维度记录NOT_VERIFIED/UNVERIFIED，不得将任务创建、HTTP 200、CI PASS、部署READY、表中有数据或短期无Runtime Error判为真实运行通过。

### 18.10.6 当前已知生产风险基线（只作审计入口，不代替台账）

- KNO原件：97条private_originals中91条标记STORED_VERIFIED，但当前bucket仅8个匹配对象；83条尚未匹配，字节完整性/SHA-256未逐项验证。178条material_evidence中仅11条同时具备source_version_id、raw_item_id、reading_unit_id。
- WATCH：生产watch_sessions仅有work_id/playhead/updated_at三列，而当前API读写owner_user_id/revision_id；真实Owner/Revision隔离和播放进度持久化未验证。
- Personal：生产已有Identity/Personal对象，但三份对应迁移未登记于生产migration ledger；完整Schema diff、对象来源授权和可重复还原未证明。
- 安全：11张业务表RLS未启用（9张策略定义不生效、2张无策略）；不能据此直接宣称匿名已可访问，也不能宣称安全已解决；需核实实际角色、PostgREST暴露和SECURITY DEFINER调用链。
- G5：共享资格有效性函数未将当前时间与valid_from/valid_until比较；55条已过期资格中，8条调用current_qualification_is_valid仍返回true、47条返回false。visual_stage/agent/evidence_on_demand当前无qualification_current资格记录；历史legacy_untrusted不等于独立资格。
- Studio发布：生产studio.work_revisions 5条formal_revision_id均为空；Studio来源published pointer为0，不能以legacy publication记录替代Studio正式发布链。
- 恢复与运行记录：D01—D05共13条恢复grant回执均已消费且过期；production_runs有68条长期RUNNING且无finished_at，需判明孤儿/历史记录/终态回写缺失。
- 以上仅是当前台账V0.4所载已证实/部分证实事实；具体证据边界、未证实事项和下一步只读动作以台账为准。不得据此直接执行修复。

### 18.10.7 交付与签署条件

- 每批文档回写均记录文件版本、Blob SHA、Git提交SHA、回读核验和证据范围。
- 最终交付必须分别列明：已完成且有GitHub证据、已审查但未通过、证据不足、依赖/授权HOLD、尚未开始；不得以审计覆盖率、文档数量或代码存在代替工程完成率。
- 本轮终点是可信、可审阅、可执行的定点整改准入清单及当前是否具备进入本地定点整改施工的判断。清单交Owner审阅；未取得具体整改授权前，保持不施工。


### 18.10.8｜当前进度回执（2026-12-14，唯一能力ID口径）

- **统计口径：** 308项按唯一能力ID计数。§4.18对WAT-017（已在§4.1复核）和XWK-015（已在§4.9复核）属于补充交叉复核，不新增能力项；此前V2.79—V2.90累计数多计2项，已在V2.91/矩阵V4.76纠正。
- **当前独立复核：** 308/308，剩余0项。已复核范围包括：141项初始独立复核范围；KNO-010—026；XWK-013—020；WAT-001—012；GL-001—018；HOM-001—016；EXP-001—032；STD-R01—R16、STD-I01—I10、STD-C01—C14、STD-D01—D08、STD-B01—B06、STD-001—STD-010。
- **准确剩余能力ID：** 无。EXP-022—024、EXP-026—031及GL-001—004、GL-018已于矩阵V4.80 §4.34完成独立复核；STD-R15—R16已于V4.79 §4.33完成。
- **Studio全局基础工作面关键事实：** 项目API/Owner RLS、五阶段导航/单一舞台、资料抽屉、研究任务状态/Checkpoint/Event、研究与作品双输出数据模型均存在；但生产登录态创建/刷新/恢复E2E缺失。全局Host Live NOT_CONNECTED，/api/mohen/ask不等于全局Host；任务状态仅created/running/hold/done，暂停/停止无独立状态；Studio Adapter的allowedActions与subscribeTaskState为空，Live跨面交接未接通。
- **Studio委托链关键事实：** B01单一文本委托且purpose/audience固定/缺省；B02追问API未接Studio；B03材料上传与来源登记分段存在、上传为declared_unverified；B04默认16 credits但无用户范围/预算结构化输入；B05Brief首版持久化但业务修订入口缺失；B06提交启动研究检索但正式D00—D05生产仍需独立Creator动作。
- **Studio认识/创作/交付关键事实：** I01 Claim读取NOT_CONNECTED；I04空间证据/状态投影存在但Studio分析链未接；I10完整Claim/Evidence/Source/Original回查未接。C06素材选择API明确HOLD；C07/C08结构化编辑API未接完整UI；C10 accept不持久化决策；C11/C13 WorkRevision/CAS/restore代码存在但生产formal关联样本仍缺；D06 Studio FE未呈结果回执，D07生产Studio published pointer为0，D08资产抽屉未接。
- **生产证据链差异：** material_evidence 178条仅11条具备完整来源关联；Studio asset revisions 138条仅1条有dependency_refs；Storage原件91条STORED_VERIFIED中83条未匹配当前对象；Studio work revisions 5/5 formal_revision_id为空、Studio来源published pointer为0。各集合边界分别限定。
- **下一步：** 第二步独立复核覆盖已完成。剩余事项不再是代码静态审计计数，而是第三步生产真实运行证据只读审查、第四步B3反向审查剩余KNO-001—009及跨域关联、第五步必要设计补充与整改准入清单。
- **阶段边界：** 本阶段仅只读工程审计和审计文档回写；不进入B3补图或整改施工，不修改应用代码、数据库、Schema、Migration、RLS/GRANT、Storage、Runtime、环境变量或部署。第二步达到准出条件后再进入后续工作。


### 18.10.9｜第二步正式收口结论与后续准入（2026-12-14）

- 本节只承接第二步既有授权，不新增阶段、不重开M5、不重做阶段B；按唯一能力ID计数，308/308已完成独立复核。
- 矩阵V4.80 §4.34完成EXP-022—024、EXP-026—031与GL-001—004、GL-018共14项收尾复核；初轮记录未覆盖，独立结论单列。第二步独立复核计数为308/308，剩余0项。
- 本批对EXP/GL按当前main源码、API和迁移定义完成静态独立复核；生产数据现状和浏览器E2E未在本批重跑，相关维度保持无法验证。测试定义不等于执行回执，迁移定义不等于生产已应用，代码存在不等于真实业务闭环。
- 每批写入唯一审计矩阵并回读验证；随后同步本PLAN、progress、AUTHORITY_INDEX及根CURRENT的版本/计数/下一步指针。未实际落盘的审计不得计数。
- 第二步收口报告已形成：308项唯一ID覆盖与计数去重核对；初轮总体统计保持283部分实现/20未实现/5实现异常/0已实现；独立复核308/308；E2E 308/308仍无法验证。报告交叉引用生产差异台账V0.6与B3 KNO-010—026反向审查记录，并明确二者未替代逐项生产E2E，也未完成KNO-001—009审查；未解决风险、冲突及HOLD逐项列明。
- 第二步审计覆盖收口不等于真实运行验收、生产风险修复、B3施工依据完整或STC-06验收通过。生产写入、代码/Schema/Migration/RLS/GRANT/Storage/Runtime/部署、本地施工、B3补图及整改均不在本步授权内；后续按第三至第五步既有顺序推进并保留各自授权门。


### 18.10.10｜第四步B3反向审查批次回执（2026-12-14，当前）

- **权威输入：** main PLAN V2.95（本次更新为V2.96）、308项矩阵V4.80（本批更新为V4.81）、第二步收口报告V1.0、唯一B3内容V1.29（正文设计基线V1.24）、生产差异台账V0.6及对应MHKA/专业合同。B3 V1.29文件头的PLAN V2.74为历史指针，不作为本轮施工计划；B3正文基线未因V1.25—V1.29指针同步而发生实质补图。
- **本批范围与结论：** KNO-001 L0来源与原始资产、KNO-002 L1载体技术读取、KNO-003 L2材料理解与证据观察，3/3完成；均为“依据缺项，需要定点补充”。矩阵V4.81 §4.35保存逐项工程证据、B3定位、上位合同对应、缺项和定点补图建议。三项已有不同程度FE/BE/DATA底座，判定缺项指B3没有提供完整可施工转译，不表示工程完全不存在。
- **累计范围：** KNO-010—KNO-026原17项结论保持不变；本次新增KNO-001—003后，第四步共审20/26。当前分类合计：依据缺项13项（原10项＋本批3项）、依据冲突1项、工程缺陷但非设计缺失1项、依据完整5项；尚有KNO-004—009共6项未审。以上为审查项分类，不与308项独立复核计数混算。
- **证据边界：** 生产台账V0.6 §1—§2为2026-12-13只读快照，涉及原件Storage匹配、字节SHA与material_evidence来源关联；本轮未重新查询生产，不将其表述为当前实时事实。KNO-001/003与KNO-011存在来源链证据交叉，但不重写KNO-011、不重复计数。
- **GitHub回写：** 矩阵V4.81 Blob `514d7c03cfd3dc53014d6da5ab1de1bab1e910c8`，提交`f190cc233e46e34e40d46b6ec953cc9eceaf2f91`；progress追加本批回执。其余状态指针以本次main回读后的CURRENT/AUTHORITY_INDEX为准。
- **下一批：** KNO-004—KNO-006。优先核对D03/D04的工作台、方法输入输出、对象/修订/证据关系、G3/G4及状态恢复；对KNO-006核对六类L5投影、D05 P01—P08、G5和消费者资格。完成后及时分批回写，再继续KNO-007—009。
- **权限边界：** 只读审查和审计文档回写；不修改B3正文、应用代码、数据库/Schema/Migration/RLS/GRANT/Storage/Runtime/环境变量/部署或生产数据；不派发本地施工任务。第五步补图与独立复核尚未开始，第四步完成不等于B3全部通过或可以施工。


### 18.10.11｜第四步B3反向审查第二批回执（2026-12-14，当前）

- **本批范围：** KNO-004 L3历史世界建构、KNO-005 L4人文发现与解释、KNO-006 L5可信发布分面，3/3完成；矩阵V4.82 §4.36逐项记录工程事实、B3定位、专业合同、设计分类和补图建议。
- **分类：** 三项均为“依据缺项，需要定点补充”。D03/D04专业方法、L3/L4数据模型和G3/G4资格门虽在上位合同/部分工程中存在，但B3未形成可施工的前端工作台、方法执行、对象生命周期和API映射；D05上位合同已定义P01—P08及六类L5成果，B3缺少投影生产、消费者分面、G5资格、P08失效和逐项验收施工合同。
- **交叉核对：** KNO-006与KNO-024存在主题相邻但责任不同：KNO-006审查D05六类投影生产方法与发布分面，KNO-024审查L5消费者表达/资格读取；不互相替代、不重复计数。生产台账V0.6 §17.1—§17.6为2026-12-13历史只读快照，本批未重新查询生产；68条长期RUNNING不推断为当前仍运行，六类L5数据行数不推断消费者真实可用。
- **累计状态：** KNO-010—026原17项结论不变；KNO-001—003及KNO-004—006新增6项均为设计依据缺项。第四步完成23/26项，分类累计为设计依据缺项16、设计冲突1、工程缺陷但非设计缺失1、依据完整5；剩余KNO-007—009共3项。308项初轮/独立复核计数不变，E2E 308/308仍无法验证。
- **GitHub回写：** 矩阵V4.82 Blob `b52d3f7a7a6ce3fce67cf4d001401f01bc404a4a`，提交`cad8c25948e67fb52a82b313e30081a24f8b3d5c`；progress已追加本批回执。当前状态指针在本批回写后同步更新。
- **下一批：** KNO-007—KNO-009，审查L6统一运行体验记录、L7显式参与记录、L8活态文化新痕迹；重点判断上位合同是否定义了完整对象/权限/状态/回流，但B3是否缺少可执行的FE/BE/DATA/API施工转译。
- **权限边界：** 只读审查与审计文档回写；未修改B3正文、应用代码、数据库/Schema/Migration/RLS/GRANT/Storage/Runtime/环境变量/部署或生产数据；未运行发布/重算/资格签发；未派发本地施工任务。第五步补图及独立复核尚未开始。


### 18.10.12｜第三步生产真实运行证据复测第一批新增回执（2026-12-14）

- **权威输入：** main上的PLAN V2.97、矩阵V4.82（第四步并行窗口新增KNO-004—006见§4.36）、第二步收口报告V1.0、生产差异台账V0.6历史基线；本批执行期间第四步窗口继续提交，所有写入均基于回读后的最新main和目标文件Blob，不覆盖其成果。
- **审查范围：** KNO-001—003相关的原件Storage、private_originals—RawItem、SourceVersion—ReadRun—ReadUnit—MaterialEvidence结构化关联；生产项目Supabase只读SQL；当前main的private-original-storage/evidence-bridge代码。未执行生产API写入、Storage字节修改、Migration、DDL、RLS/GRANT、Runtime/环境变量/部署。
- **生产台账：** 原唯一生产差异台账更新为V0.7，新增§18。当前Bucket对象8条；91条STORED_VERIFIED登记仅8条匹配、83条未匹配；6条PENDING均未匹配。private_originals与RawItem按bucket/path+SHA+byte_size联合匹配89/97；194条RawItem中7条storage_ref匹配当前Storage对象。material_evidence共178条，仅11条同时具备source_version_id/raw_item_id/reading_unit_id；11条目标均存在，RawItem/SourceVersion/Evidence ReadingUnit关联一致，但仅10条source_id与SourceVersion.source_id一致，1条冲突；其余167条缺少三项结构化关联。source.read_runs 28条、source.read_units 263条、evidence.reading_units 53条；263条source.read_units均关联read_run，53条evidence.reading_units中52条与对应RawItem版本一致。
- **能力矩阵：** 矩阵V4.83新增§4.37，仅增加第三步生产证据关联KNO-001—003、DLG-001—003；不覆盖原始FE/BE/DATA/E2E字段，不改变308项独立复核308/308计数，也不改变第四步§4.35—§4.36设计分类。
- **证据边界：** 当前main代码具备Storage GET/字节长度/SHA-256校验和证据quote/byte-range校验；本批没有取得生产端实际字节读取回执，未逐条重算SHA，83条对象去向未明，D00—D02同一业务对象的请求—执行—持久化—读回—恢复—终态—审计闭环仍NOT_VERIFIED。Storage元数据size相等不等于字节完整性；UNASSESSED不等于Gate资格通过。
- **累计与下一步：** 生产差异台账历史V0.5/V0.6与本次V0.7共形成三版连续生产证据记录；第三步仍在进行，不能据此宣布生产验收或STC-06通过。下一批按既定优先级核查WATCH生产Schema/API、Owner/Revision隔离及播放进度持久化，再继续Personal、权限安全、G5、Studio发布、恢复与Runtime日志。
- **第四步并行边界：** 本批仅以KNO-001—003、DLG-001—003作能力关联，不修改或覆盖第四步B3反向审查；当前第四步进度以main最新PLAN/矩阵为准。


### 18.10.13｜第四步B3施工依据反向审查正式收口（2026-12-14）

- **授权范围完成：** KNO-001—KNO-009已逐项审查；KNO-010—KNO-026原17项结论完成必要交叉核对且原始记录不覆盖。KNO-001—026共26/26完成，按唯一能力ID计数，不新增308项独立复核数量。
- **最终分类：** 依据缺项19项（KNO-001—KNO-009、KNO-011—KNO-019、KNO-021）；依据冲突1项（KNO-025）；工程缺陷但不是设计缺失1项（KNO-020）；依据完整可施工5项（KNO-010、KNO-022、KNO-023、KNO-024、KNO-026）；本轮无最终归类为外部依赖HOLD或证据不足无法判断的能力。
- **唯一审计矩阵：** V4.85，Blob `ae32a1fdd3aeaed448938d306574a8de513bb7db`。§4.35 KNO-001—003；§4.36 KNO-004—006；§4.37第三步生产复测；§4.38 KNO-007—009；§4.39全量分类与交叉核对。保留KNO-010—026原始记录§4.11—§4.13。
- **正式收口报告：** `tasks/results/MAB/MAB_第四步B3施工依据反向审查收口报告_20261214_V1.0.md`，Blob `4845d2d44fc57ad06ff4bb29ef7c7ab63e3e96cc`，Git提交`8c6af7ff5d8df4c3f7dd1ef1f3ba193b1d198973`；已从main回读核验。
- **生产证据交叉核对：** 第三步当前生产台账V0.7 §18及矩阵§4.37只对KNO-001—003提供2026-12-14 D00—D02只读复测。Storage对象匹配、RawItem关联、Evidence结构化关联和1条Source ID冲突已纳入§4.39；对象字节/SHA及D00—D02真实E2E仍NOT_VERIFIED。KNO-004—009没有本批新生产实测；KNO-010—026的旧生产快照不冒充本轮实时事实。第三步仍继续，不因第四步收口而关闭。
- **B3状态：** 唯一B3仍为内容V1.29（正文设计基线V1.24），Blob `0aed61cfa814ca6f42a3a250e364d45ff55564ee`；本步未修改B3正文。19项缺项与1项冲突尚未补图，第四步完成不等于B3全册通过或可直接施工。
- **第五步准入范围：** 可进入第五步定点补充审查的范围为KNO-001—009、KNO-011—019、KNO-021及KNO-025。KNO-008/009的参与类型、同意用途、审核责任、隐私/公开范围与D00准入语义须先列Owner/架构待裁决问题并保持相应子项HOLD；KNO-025按既有Owner明确方向修订有效期规则。KNO-020作为工程缺陷独立处理，不以补图替代；KNO-010、KNO-022—024、KNO-026不重复补设计。
- **阶段边界：** 第五步仅获既有任务链准入，不在本次自动执行。当前仍只允许审计文档回写；未修改B3、应用代码、数据库/Schema/Migration/RLS/GRANT/Storage/Runtime/生产数据/环境变量/部署；未向本地执行方派发施工任务。Owner审阅第五步补图范围后，方可另行批准具体施工。


### 18.10.14｜第三步生产真实运行证据复测第二批：WATCH会话与播放进度（2026-12-14）

- **权威输入：** main PLAN V2.99、矩阵V4.85（第四步B3 KNO-001—026反向审查已收口）、生产差异台账V0.7 §18、WATCH能力矩阵WAT-001—012及XWK-008—009相关原始行；当前main和生产部署提交中的WATCH API、data-access查询路径与两份WATCH Migration。
- **审查范围：** 生产`public.watch_sessions`真实Schema/数据、RLS/Policy/GRANT/角色属性、Migration生产账本、Vercel生产别名/部署源提交/Runtime日志、WATCH GET/POST代码调用链。全部只读；未发送生产POST、未修改进度数据、未执行Migration/DDL/RLS/Policy/GRANT/Runtime配置或部署。
- **生产Schema：** `public.watch_sessions`仅work_id uuid、playhead numeric、updated_at timestamptz三列；2条记录均有playhead。仅有work_id主键；没有watch_session_id、owner_user_id、revision_id及Owner/Work/Revision复合唯一索引。
- **Migration：** `202610280950_watch_sessions.sql`创建旧三字段表；`202611020900_kad1_watch_revision_isolation.sql`文件头明确DESIGN TARGET, NOT APPLIED，设计目标才包含Owner/Revision隔离、复合索引、mohen_app_runtime授权和Owner Policy。生产Migration账本未登记上述两个版本；实际表结构与第一份旧Migration一致，但生产创建来源不能由Migration账本证实。
- **权限：** RLS启用但Policy为0；anon/authenticated有表级SELECT授权但受RLS默认拒绝；mohen_app_runtime无直接SELECT/INSERT/UPDATE权限；service_role有SELECT/INSERT且BYPASSRLS，但实际Vercel连接角色未核实。WATCH路由调用queryRows，未调用createAppTransaction或显式SET LOCAL ROLE；PostgREST exposed schemas配置未验证。
- **API/部署：** 生产别名`mohen-agent-2-0.vercel.app`指向`dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM`，源提交`7c301d1496083bfec0f6b0be48b0950047ce1bb1`；WATCH API路由Blob与当前main一致。API要求owner_user_id/work_id/revision_id/playhead及复合冲突目标，当前生产表不具备对应字段和索引；当请求通过身份/公开修订前置检查并进入SQL时，Schema无法满足API合同。未发送GET/POST，未把结构推断伪装成HTTP实测响应。
- **日志边界：** Vercel近24小时Runtime Errors无记录、近30分钟Runtime Logs无记录；Supabase近24小时owner_user_id缺列日志来自mgmt-api管理审查只读查询，不是WATCH业务API失败。没有真实登录身份、API响应、进度读回、跨设备恢复或撤权阻断回执。
- **回写：** 生产差异台账V0.8 §19记录全部Schema、Migration、权限、API、日志证据；矩阵V4.86 §4.40关联WAT-001、WAT-005、WAT-006、WAT-010及XWK-009。原矩阵FE/BE/DATA/E2E静态审计字段保留，只校准“202611020900已应用”的生产证据断言；不改变308项独立复核计数。
- **结论：** WATCH生产Schema/API字段与唯一键存在确定性不匹配；Owner/Revision隔离Migration未应用；RLS开启但无Policy，mohen_app_runtime无直接权限，实际运行角色未知。两条playhead记录不能证明Owner/Revision隔离、API写入或恢复闭环。WATCH API实际请求/响应与播放进度E2E继续NOT_VERIFIED，所有生产修复保持HOLD。
- **下一步：** 按既定顺序进入Personal迁移账本、生产Schema、备份覆盖与可重复还原证据核查；随后权限安全、G5、Studio发布、D01—D05恢复、长期RUNNING和Runtime日志。第四步B3已完成26/26反向审查，但第五步补图/整改准入仍须按PLAN与Owner授权执行。


### 18.10.14｜第四步收口后的第三步生产证据同步（2026-12-14）

- **第三步最新版本：** 生产差异台账V0.8，Blob `e501043e4755c8f69f1d18f2a0568ffcb6cbe6c3`，新增§19 WATCH生产Schema/Migration/权限/API只读复测；308项矩阵V4.86，Blob `47358d710f1519e348de5b533ce2325e79c16ef6`，新增§4.40。第三步仍进行中，下一专项按第三步既定顺序推进Personal迁移、权限安全、G5、Studio发布、恢复与Runtime日志。
- **WATCH当前生产证据：** `public.watch_sessions`仅work_id/playhead/updated_at三列、2条进度记录；缺owner_user_id/revision_id及复合唯一索引；Revision隔离Migration未在生产Migration账本登记；RLS已启用但Policy为0；mohen_app_runtime无直接表权限，Vercel实际DATABASE_URL连接角色未知。未发送业务POST请求，未执行Migration/DDL/RLS/GRANT或部署。详见台账V0.8 §19及矩阵V4.86 §4.40。
- **对第四步的影响：** 该批证据关联WAT/XWK能力，不修改KNO-001—026 B3设计分类；第四步收口报告V1.0仍为其收口时的有效快照。KNO-001—003生产证据仍以V0.7 §18/矩阵§4.37为D00—D02复测；KNO-004—009没有新增生产复测事实；KNO-010—026历史生产证据仍按原核查日期理解。
- **第四步当前状态：** KNO-001—026已26/26完成反向审查；最终分类19项依据缺项、1项设计冲突、1项工程缺陷但非设计缺失、5项依据完整。矩阵V4.85 §4.35—§4.39及收口报告V1.0为第四步收口记录；后续矩阵V4.86仅新增第三步WATCH证据，未改变第四步结论。
- **权限边界：** 第三步仍只读；WATCH字段/权限修复、Migration、生产API写入、Schema/RLS/GRANT、Runtime和部署均保持HOLD，须另行Owner授权。第四步收口不授权第五步实际补图或任何工程施工。


### 18.10.15｜第三步生产真实运行证据复测第三批：Personal身份、对象、授权与备份还原（2026-12-14）

- **权威输入：** main PLAN V3.00、矩阵V4.86、生产差异台账V0.8；Supabase生产项目`mohen-cloud`（ref `fwrhxddcpkibsnmddcfl`）、Vercel正式生产部署`dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM`及其源提交`7c301d1496083bfec0f6b0be48b0950047ce1bb1`；当前main三项Personal Migration、Personal API/Repository/事务边界源码、历史备份/还原脚本与回执。
- **只读范围：** 生产Identity/Personal Schema、行数、Migration账本、RLS/Policy/GRANT/SECURITY DEFINER函数定义；部署源码Blob比对；Vercel Runtime Logs近30分钟。未执行生产POST/PATCH/DELETE、Migration/DDL/GRANT、备份、恢复或部署；未读取连接凭据。
- **Schema与数据：** 当前生产受管表135张、Migration账本50条、最新`20261209140000`；Identity 7表、Personal 12表。Principal 3条均ACTIVE，Account映射3条均VERIFIED；Personal Saves 3、Collections 8、Items 1、ActionNotes 7、Tags 8、Assignments 1、WriteReceipts 12；Grant/Events/Purpose/Grantee均0，typed_ref_registry仅work_revision 1条。
- **迁移差异：** 当前main三项Personal Migration（`20261208120000`、`20261208121000`、`20261208122000`）均未登记生产Migration账本；三份文件头均标注本地隔离环境mohen_dev，生产应用须另行授权。生产Identity/Personal对象和数据实际存在，故结论应为“生产对象存在但Migration来源/授权/执行顺序不可追溯”，不得写成生产Schema不存在，也不得推断Migration一定从未执行。
- **权限与调用链：** Identity/Personal 19张表均启用RLS且各有1条Policy；个人对象Policy按当前Principal隔离；关键SECURITY DEFINER函数由postgres拥有并向mohen_app_runtime授予执行权；Personal Repository通过createAppTransaction执行SET LOCAL ROLE、注入可信session token、解析当前Account并执行业务SQL。生产部署Personal API/Repository/事务文件Blob与当前main一致。结构路径有证据，但真实登录态API请求、跨Owner拒绝、写后读回、撤权和Grant消费者重验未执行/未取回执，保持RUNTIME_NOT_VERIFIED。
- **备份与还原：** 2026-12-09历史整体Schema演练PASS（125表、48条Migration，脚本清单含identity/personal），但当前已135表、50条Migration；历史演练不能证明当前快照可还原。历史Managed Backup回执记录PITR关闭、restore_points=0；本机快照覆盖84/86条STORED_VERIFIED原件，2条缺失且未执行异盘备份。当前备份/PITR状态与2026-12-14当前快照恢复未验证。mab_backup五张表为M1预检快照，不是Personal持续备份。
- **运行日志：** Vercel生产近30分钟`/api/personal`无日志、无Runtime Error/Fatal日志；无日志不代表成功。Supabase唯一Personal/Identity相关近24小时日志是管理审查端对不存在表执行的只读盘点错误，不是业务API错误。
- **回写：** 生产差异台账V0.9新增§20，提交`e727504fd152af9d3b640384a84445f48b3ca78c`，Blob `db3e07f4f87cbd90d08885cc41c5b00b7fcd52e9`，已回读确认；矩阵V4.87新增§4.41，提交`4236d8de1b47393c94897dde1330bb75474e9e69`，Blob `0bf4eb9aa0b139488f4238c9b5a7cd7dabae5508`，已回读确认。
- **结论：** Personal身份、对象、RLS/Policy、关键SECURITY DEFINER函数及当前部署调用结构有生产证据；真实业务API行为、跨Owner隔离E2E、Grant生命周期消费和当前备份/还原没有生产回执。三项Personal Migration的生产来源不可追溯，当前备份/还原保持NOT_VERIFIED/HOLD。
- **下一步：** 继续权限安全专项，重点核查RLS/Policy/GRANT/PostgREST/SECURITY DEFINER实际调用链与各业务消费者；之后G5资格、Studio正式发布、D01—D05恢复、长期RUNNING与Runtime日志。任何生产写入、备份生成或恢复演练均须另行Owner授权。
- **阶段边界：** 第三步继续进行；本批不构成生产验收通过或STC-06通过，不修改第四步B3正文/结论，不启动第五步定点补图或生产整改。


### 18.10.16｜第三步生产真实运行证据复测第四批：全域权限安全与SECURITY DEFINER调用链（2026-12-14）

- **权威输入：** main PLAN V3.01、矩阵V4.87、生产差异台账V0.9；Supabase生产项目mohen-cloud（ref fwrhxddcpkibsnmddcfl）；Vercel正式生产部署dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM、源提交7c301d1496083bfec0f6b0be48b0950047ce1bb1。
- **只读范围：** 全域表级RLS/Policy/GRANT、Schema USAGE、角色属性/成员关系、pg_default_acl、SECURITY DEFINER函数定义/EXECUTE、PostgREST配置可见性、生产应用代码调用路径、pg_stat_activity/数据库日志/Vercel Runtime Logs。未修改任何生产权限、Schema、函数、环境变量或部署。
- **Security Issues：** 生产安全检查返回9项Critical（Policy存在但RLS关闭）、20项Warning（mutable search_path）、36项Info（RLS启用但无Policy）。9张Critical涉及control.artifact_content_columns、publication.editorial_decisions/publication_snapshots/withdrawals及studio.director_plans/execution_control_events/execution_controls/submission_snapshots/work_revisions。
- **public默认授权：** pg_default_acl对public新建表、序列、函数默认向anon/authenticated/service_role授予宽泛权限；当前13/15张public表有anon/authenticated表级权限，但13张表均启用RLS，分别以anon/authenticated角色进行只读COUNT均为0行。没有执行写请求，不推断写请求响应或已发生泄露。
- **角色边界：** mohen_app_runtime为NOLOGIN/NOBYPASSRLS；mohen_m5_worker_login可SET ROLE mohen_app_runtime。app_runtime没有publication Schema USAGE和publication核心表写权限，也没有studio.work_revisions/director_plans直接写权限。当前可登录角色中postgres/supabase_admin具有publication核心写权限且均BYPASSRLS；实际Vercel连接角色未观察到。mohen_gate_authority为NOLOGIN，当前只有postgres可SET ROLE。
- **调用路径差异：** createAppTransaction会SET LOCAL ROLE mohen_app_runtime、注入签名Session Token并解析control.current_app_user_id；studio.apply_execution_control使用该事务路径。publication.ts、formal-publication-chain.ts、studio-director.ts、studio-formal-qualification.ts部分关键路径直接queryRows/run；node-pg-client从DATABASE_URL建立pg Pool，不自动切换app_runtime或注入Session Token。生产部署提交与当前main对应文件Blob一致。该直接路径若实际成功，必须使用更高权限连接或未发现的其他代理机制；实际连接身份仍NOT_VERIFIED。
- **SECURITY DEFINER：** control22、identity14、personal9、publication4、studio29、world1，共79个业务函数均固定search_path；未发现SECURITY DEFINER缺少search_path。另有20个mutable search_path Warning属于其他函数。publication/studio部分SECURITY DEFINER函数有anon/authenticated EXECUTE元数据，但anon/authenticated无相应私有Schema USAGE；不能仅凭EXECUTE推断PostgREST可调用。部分业务函数不在数据库内绑定当前Session/Principal，依赖API路由守卫。
- **PostgREST/运行证据：** pgrst.db_schemas、pg_settings、pg_db_role_setting、pgrst Schema表及项目元数据均未提供实际exposed schemas配置。pg_stat_activity无可归属Vercel业务连接；pg_stat_user_functions.track_functions=none；Supabase近24小时无Vercel业务SQL身份日志；Vercel近30分钟/api/works、/api/studio与Error/Fatal Logs均无记录。
- **回写：** 生产差异台账V0.10新增§21，提交343b50748aa7fd56200537c5d48cebb415e69752，Blob 5ced8ba203f342c8e08b02766f64c3969f5fc073，已回读确认；矩阵V4.88新增§4.42，提交05d902c6b8517ec0c868a68e8dbd7015ed292392，Blob c0385afd8944c91e5e6227424a451c99849840a3，已回读确认。
- **结论：** 生产存在RLS关闭、public默认ACL宽泛和数据库调用身份边界不一致等确定性结构风险；未证实匿名数据泄露，也未证实Vercel实际使用BYPASSRLS连接。实际连接角色、PostgREST exposed schemas、SECURITY DEFINER真实调用和跨Owner拒绝均NOT_VERIFIED/HOLD。
- **下一步：** 进入第六项G5资格专项，核查有效期、撤销、共享资格校验函数及各业务消费者资格使用；权限安全HOLD继续保留。任何生产GRANT/RLS/Policy/函数/Schema修复或真实身份写入测试均须另行Owner授权。
- **阶段边界：** 第三步继续进行；本批不构成生产验收或STC-06通过，不修改第四步B3正文/结论，不启动第五步定点补图或生产整改。


### 18.10.17｜第三步生产真实运行证据复测第五批：G5资格有效性、撤销与业务消费者（2026-12-14）

- **权威输入：** main PLAN V3.02、矩阵V4.88、生产差异台账V0.10；Supabase生产项目mohen-cloud（ref fwrhxddcpkibsnmddcfl）；Vercel生产部署dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM，源提交7c301d1496083bfec0f6b0be48b0950047ce1bb1。
- **审查范围：** G5 gate_audits、qualification_current、gate_policy_versions、gate_reviewer_bindings、gate_service_credentials、invalidation_events；current_qualification_is_valid/qualification_allows/sign_gate_candidate/revoke_gate_qualification/authenticate_gate_service函数；WATCH/Agent/Visual Stage/Evidence on Demand/Producer消费者源码与路由。全部只读，未签发/撤销资格或修改绑定、凭据、发布指针。
- **共享资格规则：** current_qualification_is_valid检查独立Gate PASS、当前资格投影、Artifact Revision、审核人账户/绑定active、策略enabled及依赖闭包；不按gate_audits.valid_until日历到期自动失效。qualification_allows再按consumer/purpose/scope精确匹配。sign_gate_candidate签发时检查Reviewer Binding有效时间窗和max_validity=365 days；长期资格需long_term_basis及变化后复核条件。Reviewer Binding消费时只要求active，时间窗主要在签发/撤销时检查。
- **生产资格分布：** 独立G5 PASS：producer33、watch20、agent0、visual_stage0、evidence_on_demand0；资格投影：producer22、watch2、其余0；共享函数通过：producer2、watch0、其余0。Agent另有297条、Visual Stage另有257条legacy_untrusted PASS，不可作为独立G5资格。当前WATCH两条投影均因Artifact Revision变化而不通过，其中一条rights_valid_until已过期。Producer有1条valid_until已过期但共享函数仍通过，证明当前为内容/依赖绑定有效性。
- **撤销：** 生产存在14条G5 BLOCKED撤销事件（WATCH12、Producer2，unknown_dependency=false）。对应历史审计仍可能current_valid=true，但qualification_current投影已删除、共享函数返回false。消费者不得只检查current_valid。
- **Consumer差异：** Legacy WATCH使用work-qualification-reader/qualification_allows并检查rights_valid_until；Studio WATCH的listWatchEligible分支使用STUDIO_REVISION_WATCHABLE_SQL直接加入，不调用共享资格函数，未按consumer/decision_origin/资格投影/撤销/rights_valid_until完整校验。当前Studio published pointer为0，未观察到实际触发，但该分支已部署，发布前HOLD。Agent使用current_qualification_is_valid；Visual Stage使用qualification_allows；Evidence on Demand使用read-model-repository/qualification_allows；后三者均无当前独立G5资格，且rights_valid_until复核不统一。
- **Producer/撤销操作入口：** gate_service_credentials共14条（7 live、6 revoked、1 expired-not-revoked），authenticate_gate_service按有效期/撤销状态拒绝。独立Signer Repository/CLI存在；/api/internal/gate-review仅Preview可用，Production返回404；/api/governance/gates/revoke包装在Production返回503。历史撤销事件证明过去发生过撤销，但当前生产HTTP操作入口未证实可用。
- **Migration来源：** main存在20261210120000_gate_qualification_content_bound_validity.sql及20261210160000_gate_long_term_qualification.sql，但生产Migration账本未登记；生产函数/策略体现内容绑定规则，但正式执行来源NOT_VERIFIED。生产尚无long_term_basis非空G5记录。
- **回写：** 生产差异台账V0.11新增§22，提交7e1d26820f35a799f63dd8090b616d46474ad7e5，Blob 31cf954296f2a8d226118dacd4569417a7105805，已回读确认；矩阵V4.89新增§4.43，提交b20f6622a9287691868487801d2e3b7ac63c1584，Blob d1a9ae0c14378af1d75b1ea0fa8d69a1ca63215f，已回读确认。
- **结论：** 只有2个Producer对象通过共享资格函数；WATCH/Agent/Visual Stage/Evidence on Demand均无当前共享资格通过对象。G5撤销链数据存在，current_valid不能替代共享函数。Studio WATCH分支存在潜在资格/撤销/consumer绕过；当前Studio指针为0，尚未触发。非Watch消费者rights_valid_until复核不统一；G5 Migration来源与生产HTTP签发/撤销入口未验证。
- **下一步：** 按优先级进入第七项Studio发布链，核查WorkRevision、formal_revision_id、published pointer与正式发布闭环；Studio WATCH弱资格分支保留HOLD，不自行修改生产代码或数据。
- **阶段边界：** 第三步继续进行；本批不构成生产验收或STC-06通过，不修改第四步B3正文/结论，不启动第五步生产整改。


### 18.10.18｜第三步生产真实运行证据复测第七批：Studio正式发布链（2026-12-14）

- **权威输入：** main PLAN V3.03、矩阵V4.89、生产差异台账V0.11；Supabase生产项目mohen-cloud；Vercel生产部署源提交7c301d1496083bfec0f6b0be48b0950047ce1bb1，审查时main HEAD cc2abe8ba41dbb4befe56a1a57099f2d9b5a76e1。
- **审查对象：** Studio WorkRevision正文/封套、formal_revision_id、投稿快照、编辑裁决、正式发布快照、published pointer、G5用途/消费者隔离、WATCH公开目录及ST07/ST09 Migration执行来源。
- **生产数据：** publication.work_revisions 26条（8 published/6 submitted/12 draft），8条带director_source但全部所属作品project_id为空；2个project_id非空作品没有director_source。studio.work_revisions 5条均draft/UNASSESSED、formal_revision_id为NULL、无同ID正文匹配，且关联3个不存在于publication.works的work_id。当前正文—封套正式绑定为0。
- **历史发布数据：** 5条submission_snapshots全部publication_eligible=false；5条editorial_decisions全部APPROVED，其中2条仍有5项rights gaps；3条publication_snapshots中1条已撤回、另2条当前无指针。当前6条published_pointers全部legacy，Studio指针0。
- **公开读取：** 生产GET /api/works/published返回HTTP 200但works=[]。Vercel近7天Runtime Errors无记录；最近30分钟Runtime Logs无路径记录，但Hobby只保留1小时日志，不能据此推断7天内没有请求。未执行任何POST。
- **关键断点：** Studio当前正文数据没有同时满足project binding与director_source的候选；正式发布DB函数直接检查G5 PASS/current_valid/valid_until，未调用共享qualification函数或校验consumer/purpose；Studio资格生成路径签发producer/data-production用途G5，形成潜在跨用途风险。当前相关G5均已过期、Studio pointer为0，尚未观察到实际触发。Studio WATCH SQL仍绕过共享资格函数，与§18.10.17及台账§22一致。
- **Migration来源：** main存在ST07、ST09和formal-body相关Migration文件，但Supabase生产Migration API未登记这些版本；Schema对象/函数确实存在，执行来源NOT_VERIFIED。
- **状态判定：** 历史数据库记录VERIFIED；当前Studio正式封套绑定/Studio pointer为0；真实用户投稿—裁决—发布—WATCH闭环NOT_VERIFIED/HOLD；G5跨用途与Studio WATCH校验为VERIFIED CODE GAP/HOLD；Migration执行来源NOT_VERIFIED。
- **回写：** 生产差异台账V0.12新增§23；矩阵V4.90新增§4.44；本节作为唯一施工计划状态记录。未修改生产业务数据、应用代码、Schema/Migration/RLS/GRANT/Storage/Runtime/环境变量/部署。
- **下一步：** 按既定顺序进入第八项D01—D05恢复链，核查恢复授权有效性、消费状态、恢复链及审计回执；Studio发布链问题保留HOLD，后续进入整改准入评审，不在本轮自行修复。
- **阶段边界：** 第三步继续；本批不构成生产验收、STC-06通过或生产整改授权，不修改第四步B3正文/结论，不启动第五步补图/整改施工。


### 18.10.19｜第三步G5资格与Reviewer Binding生产复核收口（2026-12-14）

- **权威输入：** main HEAD a32315cd2e75531dbc79b2d9e8f5b4d40cfd98d0；PLAN V3.04、矩阵V4.90、生产差异台账V0.12；本批只读复核Supabase项目mohen-cloud（fwrhxddcpkibsnmddcfl）。
- **生产项目/部署边界：** Supabase项目ACTIVE_HEALTHY、PostgreSQL 17.11。Vercel生产项目mohen-agent-2-0的最新READY部署源提交仍为7c301d1496083bfec0f6b0be48b0950047ce1bb1。环境变量只读取名称元数据、不读取secret；Vercel实际DB连接角色及变量目标host仍NOT_VERIFIED。
- **G5当前实测：** 607条G5 gate_audits；24条qualification_current、23个对象；22条日历过期；共享资格函数返回true 2条，其中1条已过期；qualification_allows仅Producer 2个对象通过，WATCH 0个。G5 Reviewer Binding 11条全部active，其中2条过期；22条Producer当前资格均有签发时有效Binding，但对应Binding当前均过期。
- **撤销与回执：** 22条invalidation_events中20条带revoked_gate_audit_id；其中14条指向G5审计，14条对应投影均已删除。24条当前G5资格均关联终态production_run，23条有decision_request_id及fingerprint；真实HTTP消费者调用/拒绝仍NOT_VERIFIED。
- **资格/Binding规则：** sign_gate_candidate在签发时校验Binding当前有效时间窗；current_qualification_is_valid只检查Binding active及scope，不检查Binding当前到期时间，也不比较当前时间与资格valid_until；qualification_allows未补日期检查。revoke_gate_qualification要求撤销时Binding仍在有效窗内。Binding表无专属生命周期触发器/签发撤销函数，完整操作链NOT_VERIFIED。
- **迁移来源：** G5内容绑定/长期资格Migration 20261210120000、20261210160000均未登记生产Migration ledger；执行来源NOT_VERIFIED。
- **结论：** G5资格审查工作底稿收口，但业务安全状态HOLD：1条日历过期G5资格仍通过共享函数；Binding到期不自动撤销资格；Studio WATCH共享校验绕过缺口保持HOLD；Agent/Visual Stage/Evidence on Demand当前无独立G5资格。不得把2个Producer对象通过等同全域G5通过。
- **回写：** 生产差异台账V0.13 §24；矩阵V4.91 §4.45；PLAN V3.05 §18.10.19；CURRENT V3.05；AUTHORITY_INDEX §1.5。只回写审计文档，未修改生产数据、Binding、资格、Schema、Migration、RLS/GRANT、Storage、Runtime、环境变量、应用代码或部署。
- **下一项：** 按既定顺序进入第八项D01—D05恢复链只读审查，核查授权有效性、消费状态、恢复链、终态和审计回执；不重做G5历史审查。第三步继续，不代表生产验收通过或STC-06通过。


### 18.10.20｜第三步D01—D05恢复授权与生产恢复链只读审查收口（2026-12-14）

- **权威输入：** main HEAD e2c51df20d0b78b50ca69e59c4f226ef2b7aa70f；PLAN V3.05、矩阵V4.91、生产差异台账V0.13；Supabase生产项目mohen-cloud（fwrhxddcpkibsnmddcfl）。
- **部署核对：** 主应用READY生产部署dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM，源码7c301d1496083bfec0f6b0be48b0950047ce1bb1；D00 Authority READY生产部署dpl_62f4Zu2swhe67HKErGavAsqx3XHr，源码0dfc45af7a642847557ef577784247e49da9efe3。关键代码Blob与各自部署源码一致。
- **生产授权账本：** D01五条、D02—D05各两条，共13条，全部已消费且当前过期；12条关联4条终态production_run，1条D01授权孤立。
- **运行结果：** 4条关联运行中1条完整D00—D05 PASS，3条HOLD；所有关联运行均有Owner身份、research_tasks checkpoint及research_events。两条HOLD运行的G1/G5 PASS审计晚于原终态，原HOLD不被后续审计自动改写。
- **安全链：** D01—D05独立Provider/输入重建/阶段授权/一次性Journal源码存在；五张Journal表RLS和Policy存在，登录角色非SUPERUSER、非BYPASSRLS。部分Migration版本不在生产ledger，执行来源NOT_VERIFIED。
- **当前配置阻塞：** 主应用production缺少MOHEN_CLOUD_EXECUTION_ENABLED、D01 ISSUE URL及共享Credential；D02—D05 Issue URL虽存在，但缺共享及专用Credential。Cloud Provider无法构造；Local路径未传from_stage与trusted resume input。当前恢复能力HOLD。
- **回写：** 生产差异台账V0.14 §25；矩阵V4.92 §4.46；PLAN V3.06 §18.10.20；CURRENT V3.06；AUTHORITY_INDEX §1.6。仅审计文档回写，未改变生产数据、Grant、环境变量、Runtime、Schema、应用代码或部署。
- **下一项：** 按既定顺序进入第九项production_runs长期RUNNING，识别孤儿运行、历史记录、缺失终态回写及真实运行状态。


### 18.10.21｜第三步D01—D05数据库证据身份复核更正（2026-12-14）

- **更正范围：** 本节更正§18.10.20及台账§25对Supabase项目数据“生产实测”的身份表述，不撤销原始SQL结果、源码检查、Vercel部署核对或13条授权/4条运行记录的项目内事实。
- **Supabase项目：** mohen-cloud（fwrhxddcpkibsnmddcfl）ACTIVE_HEALTHY，项目日志env=prod；可确认该项目本身是prod环境。
- **映射缺口：** Vercel主应用及D00 Authority的生产DATABASE_URL变量名存在，但本轮未读取secret值，也未取得安全host/project ref指纹；pg_stat_activity及最近24小时postgres_logs未提供业务登录角色连接证据。因此不能确认这些生产部署实际连接到该Supabase项目。
- **结论：** §25.1—§25.3的Grant、Run、Task、Event、Journal、RLS/Policy及Migration数据只作为Supabase项目直接观测；其“墨痕生产真实运行证据”身份为HOLD，不计入已确认生产E2E。Vercel生产部署源码、环境变量名称/target及调用链证据仍有效，可独立确认当前Cloud恢复开关、D01 Issue URL及必要Credential缺项，当前恢复能力继续HOLD。
- **授权边界：** 不读取或输出secret，不修改环境变量、部署、生产数据、Grant、Schema、Policy或权限。任何为确认连接映射而进行的写入或配置变更均须Owner另行授权。
- **下一项：** 不新增阶段或任务节点，继续第九项production_runs长期RUNNING只读审查；候选Supabase项目数据与Vercel生产应用映射分栏记录，未确认前不得将候选项目行计为生产证据。


### 18.10.22｜第三步第九项production_runs长期RUNNING只读审查（2026-12-14）

- **数据库对象：** Supabase mohen-cloud（fwrhxddcpkibsnmddcfl）自身日志标记env=prod；但Vercel生产应用数据库映射仍HOLD，故本批数据库行仅作为候选项目直接观测。
- **状态分布：** 152条production_runs：FAILED 16、HOLD 54、PASS 14、RUNNING 68；68条RUNNING全部finished_at为空、年龄超过30天（2026-11-07至11-13），67条current_stage为空、1条D00。
- **关联审查：** 68条均无root_task_id、无Task checkpoint、无research_events、无Gate audit/candidate、无Owner review、无D00或D01—D05 Grant；65条有project_id并对应3个ACTIVE项目，3条scope为空。仅1条关联source.read_runs且status=done、qualification=UNASSESSED、无G0决策。
- **受控收口函数：** 候选项目Migration ledger登记20261118123000；control.m5_reconcile_legacy_unclaimed_run为SECURITY DEFINER，仅postgres可执行。函数对超24小时、未claim的RUNNING记录按production_failed事件写FAILED，否则写HOLD。68条当前均无payload.run_id事件，若调用将被写为HOLD；本轮未调用。
- **新增风险：** Migration注释称仅开发记录，但函数体未验证development-only项目/环境标记，依赖postgres独占权限与人工筛选。任何批量调用均须Owner单独授权；不自动更改68条状态。
- **证据限定：** 上述数据库数据的墨痕生产身份HOLD，未计入生产E2E；Vercel部署/环境变量与Supabase数据库映射未证实。历史运行记录、状态和函数定义均可在候选项目内复查。
- **回写：** 台账V0.16 §26、矩阵V4.94 §4.47、PLAN V3.08 §18.10.22、CURRENT V3.08、AUTHORITY_INDEX §1.8、progress同步。本批只读查询及GitHub文档回写，不修改生产/候选数据库业务状态、环境变量、Schema、Migration、应用代码或部署。
- **下一项：** 按既定顺序进入第十项修订级依赖审查：dependency_refs、Claim revision绑定、资格撤权及依赖传播。


### 18.10.23｜第三步第十项修订级依赖与资格撤权传播只读审查（2026-12-14）

- **权威输入：** main HEAD 2eb642f0096948a67b70dd10dad188a8e16c3fda；PLAN V3.12、矩阵V4.98、生产差异台账V0.20。承接已回写的领域01/09（台账§27、矩阵§4.48）、领域02（§28/§4.49）、领域03 WATCH（§29/§4.50）、领域04 Personal（§30/§4.51），不重做已充分证实的审查。
- **通用依赖图：** Supabase候选项目world.dependency_edges共964条，from_claim_revision_id/to_claim_revision_id均为空；world.claim_revisions 97条均无claim_family_id、supersedes_revision_id、evidence_snapshot_id；89条relation_claim的time_scope/space_scope为空对象，7条change仅引用evidence_id/change_id对象。claim_evidence_links 7条全部revision-bound。
- **Asset/Work：** 138条asset_revisions仅1条dependency_refs非空，3个引用对象resolved但revision_verified=0，Guard只拒绝blocked引用，不强制Revision验证。studio.work_revisions 5条全部draft/UNASSESSED、formal_revision_id为空，仅对象级依赖；publication.work_revisions 26条content无显式dependency_refs/depends_on/dependencies。
- **Gate依赖子链：** 115条dependency_snapshot父引用的audit/revision/digest全部匹配；97条父资格投影存在、18条缺失；3条子投影仍在而父投影缺失的记录被current_qualification_is_valid递归拒绝。该机制与world.dependency_edges不是同一依赖图。
- **撤权传播：** 22条invalidation_events均BLOCKED，20条直接撤销事件无dependency_paths/affected_publication_revisions；2条路径/发布修订影响为P08 sample-trial样例。revoke_gate_qualification只删除目标资格投影并写直接consumer事件；Studio invalidation API当前fail-closed返回503。没有真实通用依赖图传播到正式发布修订的证据。
- **有效期政策：** Owner迁移文件20261210120000/160000明确资格不按日历到期；DB共享函数及WATCH状态模块符合。但M5 Runner、D01 G0、D05 G4和gate-stage JS仍比较valid_until，造成跨消费者冲突。G5 §24.6已记录；Binding仍需可审计的active撤权入口。
- **Migration：** schema_migrations 50条，最新20261209140000；相关迁移文件和数据库对象存在但缺对应登记；director_plan的artifact_revision_for映射与迁移文件不一致，执行来源EVIDENCE_CONFLICT。
- **数据库身份：** 以上数据库记录均为Supabase项目直接观测，Vercel生产应用映射仍HOLD，不计入生产E2E。
- **回写：** 台账V0.21 §31/§24.6、矩阵V4.99 §4.52、PLAN V3.13 §18.10.23、CURRENT V3.13、AUTHORITY_INDEX §1.9、progress同步。本批只读核查与GitHub文档回写，未执行Migration、未改Schema/Policy/GRANT、未修改Claim/Revision/依赖边/资格/撤权/发布对象。
- **下一项：** 第十一项Runtime日志审查：请求、执行、异常、恢复、终态与审计关联。


### 18.10.24｜第三步领域03 WATCH播放进度持久化与Owner/Revision隔离补充审查（2026-12-14）

- **补充原因：** 领域03原§29/矩阵§4.50已覆盖发布指针、公开读取和资格复验；本节补齐WATCH播放进度持久化与Owner/Revision隔离，未新增任务节点，也不改变11领域顺序。
- **活动生产部署：** 主应用生产别名仍指向READY部署dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM，源SHA 7c301d1496083bfec0f6b0be48b0950047ce1bb1；WatchGallery、sessions API route、publication-watch-sql、watch-entry与当前main Blob一致。
- **Live UI：** WatchGallery不调用/api/watch/sessions，只读取published目录和媒体；播放进度仅组件状态，没有Live持久化写入/恢复。Demo Gallery使用SessionStorage的统一DemoSession，不属于真实业务数据。
- **API与Schema：** sessions API合同按owner_user_id/work_id/revision_id三元组查询和写入；候选Supabase项目public.watch_sessions仅work_id/playhead/updated_at、PRIMARY KEY(work_id)、2条旧记录；无Owner/Revision字段或复合唯一键。表RLS enabled但Policy=0，mohen_app_runtime无表权限。
- **Migration：** 202611020900_kad1_watch_revision_isolation.sql明确标注DESIGN TARGET, NOT APPLIED；候选Migration ledger 50条、最新20261209140000，无该版本登记。文件存在不等于已执行。
- **Runtime/生产身份：** 活跃READY部署最近50分钟Runtime Logs没有watch/session/published目录记录；Vercel production DATABASE_URL缺失，生产DB host/project ref和连接角色未证实。候选数据库事实保持D/HOLD。
- **结论：** Live播放进度持久化与Owner/Revision隔离均未形成可验证的真实生产闭环；Demo SessionStorage不替代Live持久化。未执行POST、写入、Migration、RLS/GRANT修改或部署。
- **下一项：** 领域05权限与安全第二批：D00—D05角色映射、关键函数search_path/ACL、真实Vercel数据库连接身份及RLS应用身份验证。


### 18.10.25｜第三步领域05权限与安全第二批：D00—D05角色映射、关键函数ACL与生产运行探测（2026-12-14）

- **权威输入：** main HEAD `77ab78ebd476cbc36094eded3a3132a99c582f10`、PLAN V3.16、矩阵V5.02、生产差异台账V0.24；候选Supabase项目mohen-cloud（ref `fwrhxddcpkibsnmddcfl`）；主应用生产部署dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM（源7c301d1）；D00 Authority生产部署dpl_62f4Zu2swhe67HKErGavAsqx3XHr（源0dfc45）。
- **部署/配置：** 主应用生产部署READY，部署后至当前main的19个文件变更均为文档/计划/报告/矩阵/B3文档，没有应用运行代码变更。D00 Authority生产别名仍指向READY部署；项目最新部署尝试CANCELED。Production环境变量key/target显示D00/D01—D05配置名称存在，未读取secret值。
- **D00运行探测：** GET `/api/readiness`返回`{"ok":true,"journal":"ready","gateReader":"ready"}`。它只证明配置目标上的D00 Journal与Gate Reader角色检查通过，不返回Supabase project ref，故不能据此将mohen-cloud认定为生产库。
- **D01运行探测：** 未认证GET `/api/d01-issue`返回HTTP 401，证明生产路由可达且拒绝未认证请求；没有HMAC/请求体，不触发数据库查询或Grant签发。D01—D05实际数据库连接身份仍NOT_VERIFIED。
- **角色映射：** D00 Authority login→mohen_d00_grant_journal；D00 Gate Reader login→mohen_gate_reader；D01 Authority login→mohen_d00_grant_journal及mohen_gate_reader；D01 Attestor login→mohen_gate_signer_m5_machine→mohen_gate_signer。相关LOGIN均非SUPERUSER/NOBYPASSRLS。D02—D05通过D01 Authority共享Pools、分别使用Journal与路由，不要求独立LOGIN。
- **Journal/RLS：** D00—D05六张Journal表均存在、RLS开启，Policy数量3/4/4/4/4/4。mohen_d00_grant_journal具有列级INSERT/UPDATE权限，无DELETE；RLS限制签发最长5分钟、未消费/未过期消费及过期/已消费受限重发。
- **代码接线：** D01 Authority创建journalPool/readerPool/attestorPool；Journal writer和attestor read pool有实际代码调用，readerPool仅创建/释放、无查询调用。D01—D05 G0—G4读取实际走attestorPool。readerPool连接配置未形成真实身份验证证据。
- **P1函数权限：** Studio四个SECURITY DEFINER函数`persist_private_director_plan`、`persist_private_submission_snapshot`、`persist_private_work_revision`、`private_work_rights_summary`均为默认PUBLIC EXECUTE；D01 Attestor、mohen_gate_signer_m5_machine及mohen_app_runtime具有studio Schema USAGE。三个persist函数未校验调用者Owner/签名会话，rights_summary未校验调用者Owner，构成受限数据库身份绕过预期API身份边界的P1可调用路径。未实际调用或写入；不声称发生过越权。Studio撤权/函数修复需另行授权。
- **Migration来源：** 当前ledger 50条，最新20261209140000；仓库D00/D01初始Journal文件与登记版本不一致，D01初始及D02—D05 Journal迁移文件缺对应登记，但六张表和Policy实际存在。结论为来源链EVIDENCE_CONFLICT/NOT_VERIFIED，不是表缺失。
- **状态：** 领域05第二批审查完成，整体`REVIEWED_WITH_P1_HOLD`。生产数据库映射、D01真实连接身份、应用身份负向测试仍HOLD；未修改生产数据、代码、Schema/Migration/RLS/GRANT/函数、Storage、Runtime、环境变量或部署。
- **后续顺序：** 领域06—10已在§18.10.17—§18.10.23形成审查和回写，不重复执行。当前唯一尚未完成的领域审查是第十一项Runtime日志：请求、执行、异常、恢复、终态与审计关联；其后进行11领域最终清点和正式收口。


### 18.10.26｜第三步领域11 Runtime日志、请求执行异常恢复与终态关联审查（2026-12-14）

- **生产部署基线：** 主应用当前生产别名为dpl_5LY（READY、2026-12-11、源7c301d1）；D00 Authority当前生产别名为dpl_62f（READY、源0dfc45）。主应用部署后至当前main HEAD 77ab的19个文件变化均为文档/计划/审计材料，无应用运行代码变化。
- **当前运行：** 主应用dpl_5LY近50分钟Runtime Logs无记录、近24小时Runtime Errors无记录；D00 Authority近24小时无Runtime Errors，近50分钟只见本轮readiness与未认证D01 issue探测。
- **历史异常：** 7天错误聚合11组，全部归属dpl_5LY之前的旧生产部署或Preview。旧生产异常包括EMAXCONNSESSION 6次、DATABASE_SESSION_KEY_UNAVAILABLE 5次、D01_RESUME_UNCERTAIN 3次、runner-stderr 4次（含动态令牌403、ORIGINAL_NOT_FOUND）及UUID undefined 1次；Preview dpl_5hND有9条Schema/API不匹配，不计生产故障。当前生产代码包含连接池排队、keepAlive、15秒连接超时、只读瞬时重试及Personal串行读取改进；没有当前部署错误组，不等于压力测试通过。
- **Supabase日志：** 近24小时postgres_logs 88、pgbouncer_logs 72、supavisor_logs 17。postgres_logs的61条ERROR均为mgmt-api/postgres管理SQL查询，不计产品Runtime故障；pgbouncer日志为内部loopback连接轮换。Supavisor日志明确显示tenant fwrhxddcpkibsnmddcfl、用户mohen_d00_authority_login与mohen_d00_gate_reader_login；结合D00 readiness响应，确认D00生产数据库映射。D01—D05用户未见连接日志。
- **D01探测：** 无HMAC/无body的GET /api/d01-issue返回401，拒绝发生在数据库查询前；不证明D01 Pools真实连接或恢复链通过。D01_RESUME_UNCERTAIN仅是旧部署历史事件，无当前成功恢复回执。
- **关联结论：** 未取得HTTP request→run_id→D01 Grant→Gate Audit→Task/Event→恢复→terminal state→audit receipt完整链。domain09长期RUNNING与domain08 Grant仍为候选项目观测，未与当前Vercel生产请求关联。Runtime日志保留窗口不足以恢复旧requestId和完整事件序列。
- **领域11状态：** REVIEWED_WITH_RUNTIME_CORRELATION_HOLD；只读审查完成，运行闭环保持HOLD。

### 18.10.27｜MAB第三步11领域最终清点与正式审查收口（2026-12-14）

- **覆盖确认：** 领域01原件/Storage、02来源/Evidence、03 WATCH、04 Personal、05权限安全、06 G5、07 Studio正式发布、08 D01—D05恢复、09 production_runs、10修订级依赖/资格撤权、11 Runtime日志，11/11均有独立审查记录、矩阵条目和生产差异台账记录。
- **历史成果处理：** 领域06—10既有审查与回写全部继承，不重复审查；领域05第二批已补齐D00—D05角色/ACL与P1函数权限风险；领域11完成日志与跨源关联审查。
- **最终状态：** `AUDIT_COMPLETE_WITH_HOLDS`。第三步只读生产真实运行证据审查任务完成，未知项、生产映射缺口、P1权限暴露和端到端运行关联HOLD均保留。该状态不等于PRODUCTION_PASS、生产验收通过或STC-06通过。
- **数据完整性：** 308项初轮审计308/308、独立复核308/308与既有分类计数不变。矩阵V5.04、台账V0.26、CURRENT V3.18、AUTHORITY_INDEX与progress同步回写。
- **执行边界：** 本阶段未修改生产业务数据、应用代码、Schema/Migration/RLS/GRANT/函数/Storage/Runtime/环境变量/Vercel配置或部署。P1整改与其他生产问题整改须单独授权；本次不自动启动后续阶段。
- **后续：** 依PLAN后续阶段和授权门继续，不以第三步审查收口替代第五步施工依据补充或生产整改准入。


### 18.10.28｜第二、第三、第四步交叉核对及第五步启动条件判定（2026-12-14）

- **权威输入：** 本批从main重新读取AGENTS.md、PLAN V3.18、CURRENT V3.18、AUTHORITY_INDEX、TASK_EXECUTION_PROTOCOL、第二步收口报告V1.0、矩阵V5.04、生产差异台账V0.26、第三步最终收口记录、第四步收口报告V1.0及唯一B3 V1.29。相关Blob与完整结论见交叉核对报告V1.0。
- **第二步×第三步：** 308项初轮审计308/308、独立复核308/308、原始分类283部分实现/20未实现/5实现异常/0已实现保持；第三步11/11领域审查完成但AUDIT_COMPLETE_WITH_HOLDS，不将代码/表/权限/部署存在升级为生产通过。
- **第三步×第四步：** 第四步原§4.39只吸收当时V0.7对KNO-001—003的复测；第三步后续WATCH、Personal、权限安全、G5、Studio发布、恢复、production_runs、依赖及Runtime证据必须追加交叉判断。KNO-001—003缺项分类保持，生产验收细节补强；KNO-004—009无新增生产PASS；KNO-010—026按能力关联新增证据，不覆盖原始审查。
- **KNO-025纠正：** progress.md的MAB-STC06-CONSUMER-QUAL-01记录Owner于2026-12-10明确裁决资格不按日历到期、按内容/依赖/权利/用途/政策变化失效。B3中“到期日仅记录”与该裁决一致。第四步原“日期冲突”结论依据不成立；本次将KNO-025改判为双消费者用途/资格独立施工映射缺项，不改变Owner政策。M5 Runner、D01/D05等残留日历比较属于工程语义不一致，需独立整改授权。
- **KNO最终分类：** 20项设计依据缺项（KNO-001—009、KNO-011—019、KNO-021、KNO-025）；0项设计依据冲突；KNO-020为工程缺陷但非设计缺失；KNO-010、KNO-022—024、KNO-026共5项依据完整。原第四步报告及矩阵历史分类保留，不覆盖。
- **第三步HOLD：** 11领域分别保留原件/Storage字节与SHA、来源/Evidence结构关联、WATCH Owner/Revision及Live接线、Personal迁移/备份还原、Studio SECURITY DEFINER P1、G5消费者/Binding、Studio正式发布、D01—D05身份/恢复、68条长期RUNNING、修订级依赖/撤权传播、Runtime完整请求到终态关联等HOLD。D00映射已确认；D01—D05身份仍HOLD。逐项事实、证据缺口、责任和解除条件见报告V1.0。
- **第五步启动判定：B｜部分达到启动条件。** 第二至第四步交叉核对已完成；候选设计补充范围为KNO-001—007、KNO-011—019、KNO-021、KNO-025。KNO-008/009的参与类型、同意用途、审核责任、隐私/公开范围、撤回及D00准入语义必须先Owner/架构裁决；KNO-020不补图；KNO-010、KNO-022—024、KNO-026不重复补图。候选范围只表示技术准备，不构成本次开工授权。
- **Owner门与阶段边界：** Owner审阅本报告并另行批准具体第五步设计补充范围后方可启动。当前未启动第五步，未修改B3正文/应用代码/数据库/生产环境，未派发本地任务。生产Schema/Migration/RLS/GRANT/Storage/Runtime/环境变量/部署和数据整改仍须分别授权。
- **正式成果：** `tasks/results/MAB/MAB_第二至第四步交叉核对及第五步启动条件判定报告_20261214_V1.0.md` V1.0。第二步、第三步、第四步原始报告、矩阵及台账保持原样；本报告是本次交叉核对的独立新增成果。


### 18.10.29｜第五步启动前完整准备审查（2026-12-14）
> **历史适用性修订（2026-12-16 / V3.46）：** 本节20项KNO范围、旧依赖顺序及READY结论均为2026-12-14历史准备状态。其后Owner于2026-12-15暂停第五步；现行分类、范围、执行标准和准入条件以§18.10.56及其引用的分类处理标准为准。本节不得作为当前第五步正式施工授权或全平台任务范围。


- **权威输入：** 本轮从main重新读取PLAN V3.19、AUTHORITY_INDEX、CURRENT V3.19、progress、AGENTS、TASK_EXECUTION_PROTOCOL、交叉核对报告V1.0、第四步收口报告V1.0、B3 V1.29、生产差异台账V0.26，并回读MHKA-02/03/05及DATA、SECURITY、API、PERSISTENCE、AGENT、EXPERIENCE专业合同。起始main HEAD为`97a29cb8040b78de6ab47685f8b132e643cfaddf`。
- **Owner产品输入更新：** Owner本次正式授权明确KNO-008/009：用户贡献为研究线索而非自动历史事实；身份/资格认证按平台管理与合规需要，不作为资料可信度；可信度由来源、证据、交叉核查和研究过程判断；隐私、同意、用途/范围、公开、署名/匿名、撤回必须形成规则；L8候选线索经D00审查，不直写L0正式Source或Truth。该输入关闭原交叉核对报告中的KNO-008/009产品语义待裁决状态。本次不改写历史报告原结论。
- **KNO施工输入：** 20项设计依据缺项为KNO-001—009、KNO-011—019、KNO-021、KNO-025；逐项施工输入、现状、设计补充目标、依赖和验收重点见`tasks/results/MAB/MAB_第五步启动前完整准备审查报告_20261214_V1.0.md`。KNO-020仍为工程缺陷，不补图；KNO-010、KNO-022—024、KNO-026依据完整，不重复补图。
- **11项生产HOLD：** 分类A=0、B=9、C=2。B类设计目标可明确但生产验收继续HOLD；C类隔离至后续工程整改/生产验收。所有HOLD均保留，D01—D05身份、Studio P1权限、WATCH Schema/API/RLS、Storage字节/SHA、完整Runtime链等均未解除。
- **依赖顺序：** 输入冻结→KNO-001/008基础→KNO-002/014→KNO-003/009→KNO-015—019→KNO-011—013→KNO-004→KNO-005→KNO-007与KNO-021（按字段冻结并行）→KNO-006/025→全量交叉整合与独立复核。并行范围、冻结条件、输出条件及交叉复核责任见准备审查报告；不增加阶段编号，不改变第五步定义。
- **唯一施工位置及验收：** 设计补充只回写唯一B3 `tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`；PLAN仅维护任务顺序/范围/依赖/阶段门。逐项执行16字段施工输入模板、独立复核、工程施工验收和真实运行验收两层标准；最终形成唯一《MAB｜定点整改准入清单》供Owner审阅。
- **准入结论：READY。** 产品输入、20项设计输入、HOLD隔离、任务依赖、B3唯一回写位置、独立复核及验收标准具备。READY不表示第五步已启动、设计已完成、工程整改已准入或生产已验收。
- **授权边界：** 本轮只进行只读核验与治理文档回写；未修改B3正文、应用代码、数据库Schema/Migration/RLS/GRANT/函数、Storage、生产数据、Runtime、环境变量或部署；未执行生产写入/恢复/发布/撤回/资格签发撤销/清理；未派发本地施工。第五步正式设计施工仍等待Owner另行授权。


#### 18.10.29-A｜Owner正式授权及第一批执行状态更新（2026-12-14）
> **历史授权状态修订（2026-12-16 / V3.46）：** 本节所载2026-12-14第五步正式授权及MAB_STEP5_IN_PROGRESS均为历史事实；该授权随后被Owner暂停决定取代。当前不得据此继续KNO施工、B3回写或工程整改。第五步须完成§18.10.56启动准备并经Owner另行书面授权后方可恢复。


- **正式授权：** Owner于2026-12-14明确授权启动“MAB第五步｜必要设计补充、独立复核与定点整改准入清单编制”。该授权覆盖第五步设计补充、唯一B3回写、独立复核、定点返修/再复核、跨步证据核对、唯一准入清单及必要治理文档同步；不覆盖应用代码、Schema/Migration/RLS/GRANT/函数、Storage、生产数据、Runtime、部署、本地工程施工或STC整改。
- **范围：** 仍严格为KNO-001—009、KNO-011—019、KNO-021、KNO-025共20项。KNO-020是工程缺陷不补图；KNO-010、KNO-022—024、KNO-026依据完整不重复补图。
- **依赖顺序：** 完全继承本节既定顺序：输入冻结→KNO-001/008→KNO-002/014→KNO-003/009→KNO-015—019→KNO-011—013→KNO-004→KNO-005→KNO-007/021→KNO-006/025→全量整合/独立复核/唯一准入清单。不增加施工阶段，不因本次执行状态改写原依赖。
- **第一批回写：** 唯一B3由V1.29升级至V1.31。KNO-001补齐L0来源/原件、D00获取账、九动作权利、字节验证/桥接、现有API及恢复边界；KNO-008按MHKA-03/KALC修正为复用consented_feedback/StudioAssetRevisionV1，不新增L7 Schema/表/平行API，并补齐同意快照、权限、Reviewer范围授权、撤回及P08失效设计。B3 Blob SHA为f7e5e867ff7a1fb5d84b21929286aa46b7b9d537，提交a42662f46992319a1dedafd3b26bfffec52bd5e6，已回读一致。
- **复核状态：** 第一批已完成第二轮原始矩阵、MHKA、KALC、专业合同、Migration、Route、Repository证据交叉核对，结论PASS_WITH_LIMITATIONS。由于当前执行主体仍为同一ChatGPT会话，尚无第二名独立Reviewer签署回执，故正式独立Reviewer签署仍PENDING；不得把第二轮交叉核对写成外部独立签发。后续批次继续执行设计与证据复核，最终清单必须保留该签署限制。
- **生产HOLD：** 第三步11项保持A0/B9/C2；KNO-001的83条未匹配原件、字节/SHA/备份恢复及D00—D02真实链，KNO-008相关Personal迁移/备份恢复和Studio权限限制均未解除。
- **下一批：** KNO-002、KNO-014。KNO-002使用KNO-001的Source/SourceVersion/RawItem及精确原件引用作为暂定输入；若正式独立Reviewer后续提出影响字段的修订，必须登记并同步调整直接依赖，不得静默冻结。KNO-014按既定身份读取顺序执行。
- **当前阶段状态：** MAB_STEP5_IN_PROGRESS；第一批DESIGN_DRAFT_COMPLETE / SECOND_PASS_CONTRACT_CROSS_CHECK_PASS_WITH_LIMITATIONS / FORMAL_INDEPENDENT_REVIEWER_PENDING；尚未形成最终定点整改准入清单，工程整改仍未获准。

### 18.10.30｜第五步第二批KNO-002/KNO-014设计补充、证据交叉核对与回写（2026-12-14）

- **授权与范围：** 承接§18.10.29-A Owner正式授权，执行既定第二批KNO-002、KNO-014；不新增施工阶段，不改变20项范围、九批依赖顺序或Owner授权边界。
- **权威输入：** 重新读取唯一B3 V1.31、第五步准备审查报告V1.0、308项矩阵V5.04、D01 C01—C08载体读取规范、D03职责/方法/L3持久化合同及当前main相关Repository/Worker代码；生产数据只读证据沿用第三步正式收口范围。
- **唯一B3回写：** 在原B3同一文件路径和文档ID中新增§19.5 KNO-002、§19.6 KNO-014，内容版本V1.32。KNO-002明确Source/SourceVersion/RawItem/ProductionRun/ReadRun/ReadUnit/MaterialEvidence/Gate之间的对象职责、G0方法计划、C01—C08定位与版本、状态机、幂等、异步恢复、Receipt/Trace、G1用途隔离及两层验收；复用既有M5与Repository，不新建第二读取引擎。KNO-014明确Entity Anchor/EntityRevision/EntityAlias/IdentityCandidate/IdentityDecision/EntityLineage分层、候选匹配、合并/拆分/回滚、证据与反证、ClaimRevision边界、权限和跨域失效；对新增物理对象仅列为设计目标，须先Catalog/迁移核验，不代表当前生产Schema。
- **证据核对：** KNO-002代码证据确认现有文本与扫描页私有读取Repository、方法计划引用校验及G0批准计划门；不代表C01—C08全部实现。生产观测28条ReadRun、263条ReadUnit，17条ReadRun缺RawItem关联、28条缺G0关联，1条completed记录缺完整上下文；68条RUNNING仍按第三步HOLD保留。KNO-014生产观测106条实体均为candidate、aliases为空、identity_decisions/identity_decision_evidence/claim_revisions均为0；不将候选实体当作确定事实。
- **第二轮设计交叉核对：** 对照D01专业方法规范与D03 L3持久化合同、当前Repository/Worker和第三步数据证据，未发现将Gate签发权交给Runner、将ReadUnit等同Evidence、将ClaimRevision冒充EntityRevision或以名称相似自动合并实体的设计路径。KNO-002与KNO-014设计补充可作为下一批输入；该核对由同一执行主体完成，不构成独立外部Reviewer签署。
- **回写验证：** B3 Blob SHA a45d4411496043d4c3bccf175c5225fd83d25e1a；提交 0b47c4eb6d830477fdeddefe6e2f6de01c50d43c；回读确认V1.32、§19.5/§19.6及全部子条款存在。未修改代码、数据库Schema/Migration/RLS/GRANT/函数、Storage、生产数据、Runtime、环境变量或部署。
- **当前结论：** KNO-002、KNO-014设计补充已回写，第二轮合同/代码/数据交叉核对完成；正式独立Reviewer签署仍PENDING。第三步11项生产HOLD维持A0/B9/C2，不因设计补充解除；工程整改、STC整改和生产写入均未获准。
- **下一批：** KNO-003、KNO-009。KNO-003依赖KNO-001/002精确来源与读取链；KNO-009依赖KNO-008参与/同意合同及KNO-001/002来源与定位。任何Reviewer后续意见如改变共享字段，必须登记并同步影响项。

### 18.10.31｜第五步第三批KNO-003/KNO-009设计补充、证据交叉核对与回写（2026-12-14）

- **授权与范围：** 承接§18.10.29-A Owner正式授权，按既定第三批执行KNO-003、KNO-009；不新增阶段，不改变20项范围、依赖顺序或授权边界。
- **权威输入：** 唯一B3 V1.32、第五步准备审查报告V1.0、308项矩阵V5.04、D02主规/新L2证据化观察与L1关联持久化合同/新G2独立资格与D02—D03交接合同、D00主规/新L0-G0-D01交接合同、D01—D02可信交接合同，以及当前main的private-evidence-stage、Studio Asset Repository、Source Discovery Repository与D00来源候选辅助代码。
- **KNO-003设计：** 在B3 §19.7明确L1 ReadUnit与L2 ReadingUnit双层身份；保留evidence.material_evidence并按D02合同落实reading_units、classification_decisions、read_unit_evidence_links、material_mentions、reading_unit_dependencies五类逻辑实体；MaterialEvidence修订追加新行、supersedes旧版本；精确绑定SourceVersion/RawItem、L1定位、方法、声音、陈述类型、时间/空间适用范围、转引依赖与不确定性；G2独立绑定Evidence Revision×输入指纹×用途×范围；D03接收有界材料主张，不接收已确认史实。
- **KNO-003现状核对：** 当前private-evidence-stage已有observeMaterial、linkReading和G2候选提交；Observe路径核验当前G1、SourceVersion/RawItem、原件SHA及精确ReadUnit，但当前局部路径限定C01/H05。D02合同中的五类逻辑实体为设计目标，不代表已全部部署。生产178条MaterialEvidence中11条具备三项结构关联、167条缺关联、1条Source ID冲突，全部保持待证据归因，不自动补链。
- **KNO-009设计：** 在B3 §19.8承接KNO-008的consented_feedback/StudioAssetRevisionV1作为L8提交唯一身份；L8只表达用户贡献/活态文化研究线索。D00来源需求、目录候选、核查、获取尝试/覆盖复用source_needs、resource_catalog、candidate_verifications、acquisition_attempts、acquisition_coverages；只有D00完成来源身份/版本/原件/权利/依赖核验并经独立G0针对D01用途批准，才可形成正式L0交接。明确不新增LivingTrace、SourceLead、Participation或Consent平行表，不将用户身份认证当作内容可信度，不直接写正式Source或Truth。
- **KNO-009现状核对：** 当前Studio Asset Repository仅有基础consented_feedback保存校验与撤回终态；Source Discovery Repository已有D00需求、目录、核查、获取和覆盖写入口；当前D00 intake对已登记/已核验原件处理，未取得线索须走目录候选审查，不得伪装已取得。完整同意快照、Reviewer范围授权、跨域撤回传播仍是设计/工程缺项。
- **第二轮专业合同/代码/数据交叉核对：** 检查D02 G2对象身份、L1/L2字段分离、Evidence追加修订、ReadUnit有序链接、G2与G1独立、D03事实边界；检查D00 source_needs/catalog与Source/SourceVersion/RawItem/G0分离、L8 consented_feedback复用、用户身份/事实可信度分离及撤回传播。结论：设计交叉核对通过；没有新增平行L8/L0真源或将G2/G0提升为事实确认的路径。该复核由同一执行主体完成，不构成独立外部Reviewer签署。
- **B3唯一回写：** 同一文件路径/文档ID新增§19.7、§19.8，内容V1.33；Blob SHA 4896f4f8b28a26355a94da140d919ddb7e20951b；提交9bc43d9a77f5839b487d21115f9c13d200240195；回读确认所有子条款及L1/L2分层、五类D02实体、G2、D00候选链与无平行表约束。
- **生产HOLD：** 178条MaterialEvidence关联缺项、Source ID冲突、G2真实签发、D00候选回流、L8同意/撤回传播及Personal/Studio迁移备份恢复均未解除；第三步11项HOLD维持A0/B9/C2。
- **执行边界：** 仅修改B3设计文档；未修改应用代码、数据库Schema/Migration/RLS/GRANT/函数、Storage、生产数据、Runtime、环境变量或部署；未派发本地施工、未启动STC整改、未进行生产写入或真实来源获取。
- **下一批：** KNO-015—019。按既定依赖联合设计实体/事件/关系/时间/空间/视觉对象的身份、Revision、证据、时空语义与跨域依赖；必须继承KNO-014 Entity Anchor/EntityRevision及KNO-003 Evidence/ReadUnit边界，联合校准字段，不得各自新建重复实体或Revision真源。

### 18.10.32｜第五步第四批KNO-015—019领域模型联合设计、跨域校准与回写（2026-12-14）

- **授权与范围：** 承接§18.10.29-A Owner正式授权，执行既定第四批KNO-015—019；五项作为同一组领域模型联合设计，不拆成五套并行真源，不新增施工阶段，不改变20项范围和Owner授权边界。
- **权威输入：** 唯一B3 V1.33、PLAN V3.23、第五步准备审查报告V1.0、D03 W01—W10历史世界建构专业方法、D03 L3持久化/独立G3/D04交接合同、KNO-014 EntityRevision与KNO-003 Evidence/G2合同、当前historical-space-evidence-repository、API-013/014/018、视觉旧域Migration及当前main相关World/API代码。静态V2目标DDL不替代真实pg_catalog。
- **KNO-015事件/变化：** 在B3 §19.9复用world.events/world.changes稳定Anchor，使用world.claim_revisions承载事件/变化Revision，复用world.event_participations承载多主体角色；明确事件阶段与认识状态/G3资格分离、命令/计划不等于实际发生、before/after差异不等于变化原因、Event-Change关联不自动成为因果。
- **KNO-016关系主张：** 在B3 §19.10复用world.relation_claims Anchor及world.claim_revisions；主体/客体引用精确EntityRevision或显式typed object_value；复用world.provenance_assessments评估来源独立性；修正为89条relation_claims，time_scope/space_scope均为空对象，新增修订级Evidence/G2快照和撤销/反证传播设计；共现不自动生成关系。
- **KNO-017时间主张：** 在B3 §19.11复用各领域ClaimRevision及asserted_time_json，区分event_time、record_time、source_created_time、source_published_time、observation_time、decision_time、qualification_time、current_system_time；保留原始纪年、历法/换算版本、精度/区间/单边界/不确定性与竞争解释，不新建第二时间轴。
- **KNO-018空间主张：** 在B3 §19.12复用world.historical_space_claims及ClaimRevision，严格分离文字位置、空间关系与几何主张；补齐method_ref、valid_extent、control_basis、spatial_reference、epistemic_status、rights/qualification/provenance目标语义。当前API-018和Repository明确geometryRenderable=false、PostGIS未安装、几何验证未实现；不补造坐标、不强制GIS化、不把旧historical_features域自动晋级。
- **KNO-019视觉材料身份：** 在B3 §19.13复用world.visual_objects Anchor及ClaimRevision版本；明确VisualObject与DepictedEntity分离，精确回指SourceVersion/RawItem/ReadUnit/MaterialEvidence/Studio AssetRevision，区分视觉对象身份、描绘身份、材料真实性、权利/用途四轴；旧visual_assets/visual_entity_links/promotion gate不自动等同world.visual_objects。
- **跨域联合合同：** 在B3 §19.14统一Anchor/ClaimRevision/证据快照/ProvenanceAssessment/G2/G3/依赖边/W10失效语义；主张版本、证据版本和资格用途/范围一致；先阻断受影响资格再重审；五类跨域场景覆盖身份拆分、事件/时间冲突、关系反证/同源、空间几何/权利撤回、视觉对应变更。
- **第二轮设计交叉核对：** 对照D03 W01—W10、L3八表复用+必要扩展合同、历史空间Repository/API-018、API-013/014 qualified projection fail-closed、视觉旧域Migration及第三步数据证据。核对重点为：不创建第二Anchor/Revision/Dependency真源；不把maturity当认识状态或G3；不将Event/Change、Relation、Time、Space、Visual claim提升为史实；空间几何未具备CRS/控制点/误差/PostGIS时不渲染；视觉素材身份不等于描绘对象身份。结论：领域模型联合设计交叉核对通过；仍需真实Catalog/pg_catalog、独立Reviewer及工程/生产验收。该核对由同一执行主体完成，不构成独立Reviewer签署。
- **B3唯一回写：** 同一文件路径/文档ID新增§19.9—§19.14，内容V1.36；Blob SHA c7f19270f34c53de92191677b6f9c2d3f058544d；提交27b9f0bfda88322d0324172b1317f3ac4408fcc4；回读确认五项KNO子条款、跨域合同及权限/状态补充存在。
- **生产HOLD：** 89条relation_claims的time_scope/space_scope为空对象、ClaimRevision/Provenance/G3真实闭环、事件参与、时间精度/历法转换、空间主张/证据为0与PostGIS缺失、视觉身份/权利/资格映射均未解除；第三步11项HOLD维持A0/B9/C2。
- **执行边界：** 仅修改唯一B3与治理文档；未修改应用代码、数据库Schema/Migration/RLS/GRANT/函数、Storage、生产数据、Runtime、环境变量或部署；未派发本地工程施工、未启动STC整改、未执行生产写入、真实空间计算、视觉处理或公开发布。
- **下一批：** KNO-011—013。承接KNO-001—003来源/证据链及KNO-014—019领域对象/主张模型，完成来源可回溯、证据与反证并存、认识状态管理；不得另造来源图、证据图或状态真源。

### 18.10.33｜第五步第五批KNO-011—013来源谱系、证据反证与认识状态补充（2026-12-14）

- **授权与范围：** 承接§18.10.29-A Owner正式授权，按既定第五批执行KNO-011、KNO-012、KNO-013；不新增阶段，不改变20项范围和Owner授权边界。
- **权威输入：** 唯一B3 V1.36、PLAN V3.24、第五步准备审查报告V1.0、D03 L3持久化/独立G3/D04交接合同、D03 W01—W10专业方法、KNO-001—003来源/读取/材料证据合同、KNO-014—019实体与世界主张模型、第三步生产差异台账及当前world.dependency_edges/claim_evidence_links/conflicts等只读证据。
- **KNO-011来源可回溯：** 在B3 §19.15明确下游WorkRevision/PublishedPointer/Agent/EXP消费至ClaimRevision、MaterialEvidence、L2 ReadingUnit、L1 ReadUnit/ReadRun、RawItem/SourceVersion/原件字节/SHA的反向谱系；区分来源证据链、world.dependency_edges领域修订依赖、control.gate_candidates.dependency_snapshot资格快照三类依赖；964条旧dependency_edges缺ClaimRevision两端绑定的记录标LEGACY_UNPINNED，不猜测补链；先失效后重审、精准用途范围和TRACE_INCOMPLETE失败关闭。
- **KNO-012证据/反证：** 在B3 §19.16将supports、contradicts、contextualizes作为一等证据关系；复用world.provenance_assessments评估INDEPENDENT/DERIVED/POSSIBLY_SHARED/UNKNOWN；复用world.conflicts与world.world_decision_events保存竞争主张及裁决历史；保留当前7条候选链接全为supports的生产观测，不以来源数量/数值权重代替研究判断。
- **KNO-013认识状态：** 在B3 §19.17明确ClaimRevision层CANDIDATE、SUPPORTED_IN_SCOPE、CONTESTED、UNRESOLVED、RETRACTED、SUPERSEDED；严格分离epistemic_status、maturity、G0—G3资格与workflow status；状态迁移必须绑定精确Evidence/G2快照、范围、理由、Reviewer及影响闭包。97条world.claim_revisions均有assertion_payload_json但未见epistemic_status键，其中8条asserted_time_json非空；106条实体均candidate、identity_decisions为0，均保留原始观测，不自动补字段/状态。
- **跨域统一：** 在B3 §19.18明确来源可回溯不等于证据支持、证据支持不等于无反证、认识状态支持不等于G3用途PASS；统一上游变化→依赖影响→证据关系更新→认识状态修订→G3重审→D04/D05/Agent/EXP/WATCH当前资格复核。
- **第二轮合同/数据交叉核对：** 对照D03依赖边、主张版本、来源独立性、冲突及G3目标合同，检查现有964条dependency_edges、7条claim_evidence_links和97条assertion_payload_json观测；未将历史无Revision边自动升级为新链，未把supports全量观测解释为不存在反证能力，未把缺epistemic_status推断为主张真伪。该复核由同一执行主体完成，不构成独立Reviewer签署。
- **B3唯一回写：** 同一文件路径/文档ID新增§19.15—§19.18，内容V1.37；Blob SHA 6abbc10a68b205977f65da9feb87ecaa0d146b99；提交ea789a24ba090eb16c217a5aa15b6b944dfd4d0d；回读确认来源链、三类依赖、三种证据关系、四类状态轴及六种认识状态。
- **生产HOLD：** 964条依赖边、7条全supports、97条ClaimRevision缺epistemic_status、8条asserted_time_json非空、撤权传播和真实G3/D04消费均未解除；第三步11项HOLD保持A0/B9/C2。
- **执行边界：** 仅修改唯一B3与治理文档；未修改代码、Schema/Migration/RLS/GRANT/函数、Storage、生产数据、Runtime、环境变量或部署；未派发本地工程施工、未启动STC整改、未执行生产回填、关系补写、状态迁移或Gate签发。
- **下一批：** KNO-004、KNO-005。承接KNO-001—003来源/证据链、KNO-014—019世界对象/主张模型及KNO-011—013谱系/认识状态合同，明确D03生产世界建构流程与独立G3资格签发/消费边界；不得将设计补充误作真实G3 PASS。

### 18.10.34｜第五步第六批KNO-004/KNO-005 D03世界建构与D04人文发现设计补充（2026-12-14）

- **授权与范围：** 承接§18.10.29-A Owner正式授权，按既定第六批执行KNO-004、KNO-005；不新增阶段，不改变20项范围和Owner授权边界。
- **权威输入：** 唯一B3 V1.37、PLAN V3.25、第五步准备审查报告V1.0、D03主规/W01—W10方法/L3持久化与G3合同、D04 A01—A12方法/L4持久化与G4交接合同、method-binding-contract.json、gate-contracts.v3.json、D03/D04 Adapter、Resume Input/Issue/Consume、G3/G4 Stage Output Attestation、M5六阶段Gate迁移与当前main代码。
- **KNO-004 D03设计：** 在B3 §19.19补齐D03工作台主流程、W01—W10方法输入输出、N01—N06 Stage绑定作业合同、八类World对象与ClaimRevision持久化、研究Reviewer与独立G3、D04精确交接。N01—N06没有可验证的具体映射，未猜测编号语义；要求以stage+job_id+version+W method+Schema绑定。
- **KNO-004当前实现核对：** d03-world-construction依赖context.extractWorldClaim，缺绑定时HOLD；d03-resume-input只从G2有效MaterialEvidence派生窄W07/change候选；method-binding-contract仅W07有持久化绑定，W01—W06/W08—W10与N01—N06未实现；G3输出核验当前仅W07/change。Adapter disposition=PASS只表示候选输出，不代表G3 PASS。
- **G3用途与Gate：** D03七用途为world.explain_bounded、world.show_original_region、world.map_anchor_link、world.map_registered_overlay、world.reconstruct_bounded、world.change_compare、world.relation_explain；20261113180000迁移目前仅world.explain_bounded有Reviewer binding，其他六项保持HOLD。202610160300六阶段Gate迁移已扩展control.gate_audits/qualification_current并移除旧唯一约束；D03合同的vNext审计/资格逻辑须与真实Catalog对账，满足则复用M5唯一Gate真源，不满足才提出受控映射，不建立第二Gate。
- **KNO-005 D04设计：** 在B3 §19.20补齐A01—A12方法、N01—N06 Stage绑定、L4九类逻辑职责、Finding稳定身份/不可变Revision、understanding_delta/反证/竞争解释、G4独立资格及D05交接。L4九类职责不等于九张表；meaning.findings当前持久化行不证明稳定FindingRevision已实现。
- **KNO-005当前实现核对：** d04-humanistic-discovery依赖context.extractHumanisticFinding，缺绑定时HOLD；d04-resume-input仅从G3有效ClaimRevision派生窄A06 bounded explanation，不调用付费Provider/LLM；method-binding-contract仅A06有meaning.findings persistence binding，A01—A05/A07—A12及N01—N06未实现；20261113190000扩展持久化函数到A01—A12不等于方法实现。G4 Stage Output Attestation/ d05-g4-qualification是输出核验/消费前检查，不是G4签发器。
- **G4五用途：** BE bounded_explanation、BC bounded_comparison、RF grounded_relation_focus、PS bounded_process_sequence、PL qualified_present_link；return_to_evidence与agent_followup为共用能力，不是新用途。五用途按FindingRevision×purpose×scope×consumer×上游G3/Evidence快照独立审查；不得因A06或BE通过外推其他方法/用途。
- **跨阶段边界：** 在B3 §19.21明确Adapter候选产出、Gate输出核验/独立签发、下游资格预检、内部签名恢复/交接四种动作；d04-g3-qualification只预检G3，d05-g4-qualification只预检G4；D03/D04 issue/consume不是FE工作台。Owner治理审批不自动等于研究Reviewer或G3/G4 Signer。
- **第二轮合同/代码/迁移交叉核对：** 对照D03/D04专业合同、method-binding-contract、gate-contracts.v3、Adapter、Resume Input、Issue/Consume、Gate Attestation和M5六阶段Gate迁移。结论：当前只有窄W07/A06恢复与持久化绑定；完整D03/D04 FE、N01—N06、W/A方法实现、全用途G3/G4和真实消费者链未证明。设计已明确差距和失败关闭条件；该复核由同一执行主体完成，不构成独立Reviewer签署。
- **B3唯一回写：** 同一文件路径/文档ID新增§19.19—§19.21，内容V1.38；Blob SHA 9064e7363e384c00524ba8b97e049c9ca6d4094a；提交c946fbf37945e2fb2e5356c626397bb36e5b1e31；回读确认D03/D04全链路、方法/作业/资格分离与当前实现限制。
- **生产HOLD：** D03 W01—W10、D04 A01—A12完整实现、N01—N06、G3七用途/G4五用途、FE工作台、FindingRevision、真实G3/G4签发和D04/D05消费均未解除；第三步11项HOLD保持A0/B9/C2。
- **执行边界：** 仅修改唯一B3与治理文档；未修改应用代码、Schema/Migration/RLS/GRANT/函数、Storage、生产数据、Runtime、环境变量或部署；未派发本地工程施工、未启动STC整改、未执行Provider调用、Gate签发或生产写入。
- **下一批：** KNO-007、KNO-021。承接来源/读取/证据/实体/事件/关系/时间/空间/视觉/世界建构/人文发现合同，完成跨工作面全局身份权限与审计治理及跨工作面恢复/运行时治理；不得再建第二身份/权限/审计/恢复真源。

### 18.10.35｜第五步生产证据数量复核修正与治理文档同步（2026-12-14）

- **修正原因：** 第六批后复查唯一生产差异定向核查台账及第五步准备审查报告时，发现前一版执行摘要/部分KNO段落存在历史查询摘要与最新权威生产台账计数不一致。按最新可回读生产台账修正，保留原审查结论，不把计数差异解释为能力已实现。
- **KNO-013修正：** world.claim_revisions当前为97条，不是0；97条均有assertion_payload_json但未见epistemic_status键，其中8条asserted_time_json非空。106条world.entities均为candidate，world.identity_decisions为0。
- **KNO-016修正：** world.relation_claims为89条，不是90条；89条的time_scope与space_scope均为空JSON对象。删除此前“90条无upstream_refs”的不准确描述，不再以该字段作为本次数量事实。
- **KNO-015补充：** world.events为0条，world.changes为55条；表存在和变化记录存在不等于事件/变化研究闭环。
- **KNO-018补充：** world.historical_space_claims为0；world.entities中98/106条spatial_scope非空但JSON键仅textual_position；evidence.material_evidence的spatial_applicability全部NULL；PostGIS未安装。
- **KNO-019补充：** world.visual_objects为14条，全部visual_type=today_photo，time_scope非空而space_scope为空对象；不能据此证明历史视觉材料/描绘对象对应能力。
- **B3唯一修正：** 在唯一B3 V1.39中校正上述事实与KNO-015—019相关生产边界；不改变既有设计职责、对象模型、施工顺序或HOLD状态。
- **同步范围：** 后续同步CURRENT、AUTHORITY_INDEX与progress，均指向B3 V1.39；旧计数只保留在原始历史审查记录中并标注为被本节修正，不再作为当前判断依据。
- **执行边界：** 本次只读核对与文档修正；未执行数据库写入、代码修改、Migration、Storage操作、部署、生产运行或工程整改。
- **下一批：** KNO-007、KNO-021按既定顺序继续；独立Reviewer复核仍需基于正式B3条款进行，不能以本次自我复核替代。

### 18.10.36｜第五步证据计数修正的跨文档收口（2026-12-14）

- **唯一有效生产计数：** world.claim_revisions 97条，97条assertion_payload_json均未见epistemic_status键，其中8条asserted_time_json非空；world.relation_claims 89条且time_scope/space_scope为空对象；world.events 0条、world.changes 55条；world.visual_objects 14条且均today_photo、time_scope非空、space_scope为空对象；world.historical_space_claims 0条；world.entities 106条均candidate、identity_decisions 0。
- **历史计数处理：** §18.10.32、§18.10.33中的90条relation_claim与ClaimRevision空记录表述已改为当前有效数量；B3 §19.18.5及V1.37版本历史注记已修正。progress中的原历史记录保留时间顺序，后续更正记录作为当前事实依据。
- **唯一B3：** V1.39，Blob SHA 9765a49514d01fb382b7129dd12a47f2a2044e4b，提交87aa00a3f372353995758a5bca84f89979d67968。
- **治理状态：** 第六批KNO-004/005设计范围与结论不变；第五步仍处于设计补充/独立复核阶段，正式独立Reviewer签署PENDING。
- **执行边界：** 仅修正生产事实记录和治理文档；未执行生产写入、工程整改、代码/Schema/Migration/Storage/Runtime/部署或Gate签发。
- **下一批：** KNO-007、KNO-021，按原授权继续。

### 18.10.37｜第二至第四步继承关系统一核定、第三/第四步补充范围重建与第五步暂停（2026-12-15）

- **Owner最新指令：** 第五步明确暂缓，原因是现有第二、第三、第四步的继承方向与范围尚未统一；下一步先确定第四步与第二步、第三步的关系，再根据结果补充执行第三步、第四步。本节为当前有效施工顺序和状态，覆盖此前§18.10.36“下一批KNO-007、KNO-021”的继续施工指令。
- **第五步状态：** `MAB_STEP5_PAUSED_BY_OWNER`。暂停所有未完成设计补充批次（包括KNO-007/KNO-021、KNO-006/KNO-025）、第五步独立复核、定点返修和整改准入清单编制。已完成的第一至第六批及B3 V1.39保留，不回滚、不删除；但不据此继续第五步，也不宣称第五步完成或正式独立Reviewer通过。正式独立Reviewer签署仍PENDING。
- **当前任务：** 执行《MAB第二至第四步继承关系统一核定及第三、第四步补充执行范围重建》。正式报告：`tasks/results/MAB/MAB_第二至第四步继承关系统一核定及第三第四步补充执行范围重建报告_20261215_V1.0.md`。本任务不新增MAB阶段编号。
- **既有成果继承：** 第二步308项初轮/定向独立复核308/308；第三步11/11领域级审查已收口但状态为`AUDIT_COMPLETE_WITH_HOLDS`；第二步—第三步308×11关系矩阵、A-G清单及第四步/第五步影响评估报告均已形成，必须作为本任务输入，不从零重做。既有第四步KNO-001—026、第二至第五批报告和Mapping关系成果均先继承，再核对其覆盖、遗漏、错映射、修正和证据边界。
- **当前统一统计：** 第二步主分类Ⅰ124/Ⅱ86/Ⅲ98/Ⅳ0；98项Ⅲ类触发状态A0/B13/C85；308项阶段承接I137（直接进入第四步）、II171（先进入第三步再进入第四步）；第二步—第三步A-G为A0/B9/C10/D13/E47/F0/G229；308×11矩阵3388格中直接65、间接63、跨域44、无依赖0、待核实3216；第四步40项Mapping为15项已有可验证关系、25项尚未建立。以上维度互不替代、不得相加。
- **当前明确缺口：** A-G中229项跨域关系/证据未决；9项仅领域03范围级映射；第四步既有能力级分类需在第一至第五批逐项ID去重后重新核算；第五批82项为局部可识别范围，不能与既有73项历史快照直接相加；第五批54项STD缺失阻塞理由已被后续308母集逐项核验反证，不再有效；308项能力→B3分类与40项Mapping双向关系仍未全量收口。
- **执行顺序一｜统一关系核定：** 以308个唯一能力ID为唯一行主键，逐项合并第二步原始分类、I/II承接路径、98项A/B/C、第三步11领域证据/A-G/HOLD、第四步B3七类分类、40项Mapping主责/覆盖/依赖/交叉影响及既有批次接收状态。建立能力→领域、领域发现→能力、能力→B3、B3结论→能力、能力→Mapping、Mapping→能力的双向追溯；保留主责、从属、阶段对应、依赖、交叉影响及待核实关系，不强制建立无证据Mapping。
- **执行顺序二｜确定第三步补充范围：** 按I/II承接路径和A-G逐项确定第三步必要动作。II类86项完成能力级真实生产验证；II类85项补证触发状态，确认触发后验证；A-G中D/E及G类只有在逐项证据确认属于第三步责任且仍未闭合时才纳入补充。G=229不得整体自动转成第三步任务；无证据保持HOLD。第三步补充不得重做11领域已完成的领域级审查，不得制造生产行为、事件或数据。
- **执行顺序三｜确定第四步补充范围：** I类137项直接进入第四步；II类171项按各自第三步验证/补证条件承接。对308项逐项核定B3七类主分类和证据；继承已完成且证据有效的批次，只补漏纳、错映射、未吸收的第三步新发现和证据冲突。对40项Mapping完成双向核验；25项未建立关系不自动变成缺陷，也不为凑数建立关系。第四步能力覆盖必须按唯一ID去重后计算，不得使用旧73/235快照或直接相加73+82。
- **准出成果：** ①308项唯一能力跨阶段关系总矩阵（CSV）；②第二至第四步继承关系统一核定报告；③第三步补充执行清单（能力ID、证据对象、责任、HOLD、关闭条件）；④第四步补充执行清单（B3七类、Mapping双向关系、未审查能力）；⑤第四步既有成果继承/校准/作废/待核实清单。Owner审阅统一关系结果后，按确定范围补充执行第三步和第四步。
- **阶段门：** 在统一关系矩阵及第三/第四步补充清单完成并经Owner审阅前，不启动第三步或第四步新的实质施工批次；只允许完成关系核定所需的只读审查、计算、证据追溯和治理文档同步。不得进行生产写入、代码整改、Schema/Migration/RLS/GRANT/Storage/Runtime变更或部署。
- **第五步恢复门：** 第二至第四步关系统一核定完成、第三步必要补充收口、第四步必要补充收口后，必须由Owner重新审阅并明确恢复授权；此前第五步所有后续批次保持暂停。
- **边界：** 不重做第二步308项原始工程审计，不重做第三步11领域既有审查，不重复第四步已完成且有效的批次，不修改B3 V1.39，不改变Owner已确认的产品/资格/事实可信度政策。

### 18.10.38｜Owner六项实际施工顺序完成、独立交叉复核与Owner审阅门（2026-12-15）

- **Owner确认的六项顺序：** ①完成308项统一关系总矩阵，保留所有阶段关系和原始证据定位；②定点解决六项B3分类冲突；③完成第三步补充执行清单，区分86项必须验证、85项触发补证、其他关系补充候选及G类HOLD；④完成第四步补充执行清单，明确195项未分类能力、六项冲突及既有成果继承；⑤完成40项Mapping双向核验；⑥完成独立交叉复核、定点纠错并同步权威文件。
- **六项执行状态：** 六项准备工作均已完成；本节替代§18.10.37中“统一关系矩阵及第三/第四步清单仍待完成”的当前状态描述，但不撤销其历史审查事实和阶段门。
- **第1项｜308项统一关系总矩阵：** tasks/results/MAB/MAB_第二至第四步308项唯一能力跨阶段继承关系总矩阵_20261215_V0.2.csv，308行、308个唯一能力ID；I=137直接进入第四步，II=171先进入第三步再进入第四步。原始关系和证据定位保留。矩阵新增六项第六项复核字段。
- **第2项｜六项分类冲突：** ADM-012、WAT-011最终为第4类（2项）；ADM-031、XWK-015、XWK-017、XWK-020最终为第5类（4项）。第六项交叉复核已确认；正式独立Reviewer签署仍PENDING。原始批次分类与冲突理由全部保留。
- **第3项｜第三步补充执行清单：** tasks/results/MAB/MAB_第三步补充执行清单_308项四类工作标签与交叉关系矩阵_20261215_V0.1.csv，308行。86项必须验证与85项触发补证互斥，合计171项II路径；79项关系补充候选、229项G类HOLD为独立交叉维度。另13项未触发证据全部属于I路径，保留原证据，不重新进入第三步。该清单仅完成范围编制；86项生产验证和85项触发补证均未执行。
- **第4项｜第四步补充执行清单：** tasks/results/MAB/MAB_第四步补充执行清单_308项既有成果继承与195项未分类能力审查矩阵_20261215_V0.3.csv，308行。113项已有能力级分类记录，其中107项继承既有成果、6项冲突经交叉复核确认；195项仍未形成能力级B3分类，绝不等于195项设计缺项。107项本轮仅完成继承记录结构/索引交叉核对，不声称重新审查所有原始批次。
- **第5项｜40项Mapping双向核验：** B3 V1.39 §9共40项Mapping；15项有可验证关系、25项保留未建立；60个能力ID至少关联一个Mapping，248个能力ID暂无可验证关系；119条唯一带类型关系边、114个唯一Mapping—能力关系对，正反向不一致0项。25项未建立不等于无依赖，不为凑数建立关系。
- **第6项｜交叉复核及定点纠错：** tasks/results/MAB/MAB_第六项独立交叉复核报告_20261215_V0.1.md。已核验三份308能力矩阵ID集合一致；六项分类与B3及专业合同一致；Mapping正反向表和边表一致。第四步矩阵V0.1的16个重复列已无损去重（V0.2），并增加复核状态字段（V0.3）；第四步报告的矩阵Blob SHA已校正；Mapping边表重复来源记录已合并并保留来源定位。
- **统计边界：** I/II承接路径、第二步Ⅰ/Ⅱ/Ⅲ/Ⅳ、98项A/B/C、第三步A-G、第四步B3七类、40项Mapping实体、Mapping—能力关系边数均为不同维度，不相加、不互相替代。
- **当前未完成事项：** 第三步86项能力级生产验证、85项触发补证；第四步195项能力级B3反向审查；25项未建立Mapping关系继续保持未建立；正式独立Reviewer签署PENDING；Owner审阅及后续施工授权待定。
- **下一阶段门：** 将六项成果及第六项复核报告提交Owner审阅。Owner明确批准后，才可按其决定启动第三步能力级验证/补证或第四步195项B3分类施工。未获新授权前不启动任何生产验证、代码整改、数据库/Schema/Migration/RLS/GRANT/Storage/Runtime变更、部署或生产写入。
- **MAB第五步：** 继续保持MAB_STEP5_PAUSED_BY_OWNER。本节“第5项40项Mapping核验”是六项准备工作中的序号，不是MAB第五步恢复；不得混淆。
- **正式独立Reviewer：** 本轮交叉复核不等于组织指定Reviewer签署；签署仍PENDING。Owner验收与正式Reviewer签署分开记录。
- **权威成果：** 六项详细结果见MAB_第六项独立交叉复核报告_20261215_V0.1.md、MAB_第四步补充执行清单_195项未分类能力六项冲突与既有成果继承范围报告_20261215_V0.3.md、MAB_40项Mapping双向核验报告_20261215_V0.1.md及六项分类V0.2报告。B3 V1.39未修改。


### 18.10.39｜第三步补充执行正式启动与生产验证准入阻断（2026-12-15）

- **Owner授权：** Owner于2026-12-15明确授权启动“第三步补充执行｜基于第二至第四步308项统一承接矩阵的第三步必要验证、触发补证与关系收口”。本节记录该项新授权，作为§18.10.38 Owner审阅门后的正式执行指令；不改变MAB阶段编号。
- **唯一执行范围：** 仅处理II类171项，其中86项必须验证、85项先补证触发状态；79项关系补充候选与229项G类HOLD作为独立交叉维度逐项处理；I类137项不重新进入第三步。86/85互斥且合计171；79/229不得与其相加。13项既有未触发证据仍属I类，不重验。
- **既有工作继承：** 第三步11/11领域级审查不重做；308项统一关系总矩阵V0.2、第三步补充清单V0.1、统一核定报告V1.1、第六项交叉复核报告V0.1、40项Mapping双向核验报告V0.1及六项B3分类裁决V0.2均为本轮输入，不重新审计其已确认部分。
- **执行与验收：** 按能力ID分批。86项必须以真实生产/适用真实运行环境、真实对象、实际调用链及原始运行回执验证；85项先判定已触发/未触发/证据不足HOLD，仅确认触发后执行能力验证。每项状态仅使用PASS/FAIL/NOT_RUN/NOT_VERIFIED/HOLD，并保留原始证据定位。79项逐项判断关系责任；229项G-HOLD逐项保留，不自动转为施工任务。
- **生产环境核验：** 当前Vercel Production READY部署为dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM，源代码提交7c301d1496083bfec0f6b0be48b0950047ce1bb1；该提交至本轮main HEAD的GitHub比较显示变更仅为治理/审查文档及B3文档，无应用代码文件变更。Supabase项目mohen-cloud（fwrhxddcpkibsnmddcfl）ACTIVE_HEALTHY，但当前仍缺少其与该Vercel Production部署DATABASE_URL的可验证映射，故不得将其记录认定为生产数据库证据。
- **当前启动阻断：** 生产浏览器自动化未能启动，TinyFish钱包余额为-$0.04，最低充值金额$10；本轮未充值、未授权新增费用。现有“MoHen production audit”浏览器档案未记录已登录站点，未确认有效生产登录态。生产数据库身份映射亦未闭合。上述事项解除前，受影响的生产验证保持HOLD/NOT_RUN，不得用候选数据库、源码、Demo或历史记录替代。
- **候选数据库安全提示：** Supabase候选项目结构检查返回11张表RLS未启用的Critical advisory（publication.publication_schedules、studio.work_revisions、studio.director_plans、control.artifact_content_columns、studio.submission_snapshots、studio.execution_controls、studio.execution_control_events、publication.editorial_decisions、publication.publication_snapshots、publication.withdrawals、control.consumption_blocks）。因生产数据库映射未证实，该发现仅记为候选项目风险，不认定为当前生产暴露；本任务不执行RLS/GRANT修改。
- **本轮实际状态：** 已完成权威入口和既有成果读取、承接分类复算、Vercel/Supabase只读环境核验；尚未执行任何能力生产验证或触发补证，0项PASS、0项FAIL；86项保持NOT_RUN/HOLD，85项保持NOT_VERIFIED/HOLD，79项未完成关系判定，229项G类HOLD原样保留。首批实际能力验证尚未开始。
- **工程边界：** 不修改B3 V1.39、应用代码、数据库Schema/Migration、RLS/GRANT、Storage、Runtime、生产配置或部署；不执行生产数据写入/回填、权限变更、Gate签发或新增付费服务。MAB第四步和第五步均不启动；第五步继续暂停。
- **下一动作：** Owner确认是否授权支付TinyFish最低充值费用，并确认可用于MoHen生产站点的有效登录态/浏览器档案；同时补齐Vercel Production部署与Supabase数据库项目的身份映射。解除后从能力ID顺序第一批继续，先做只读可验证项，任何需要生产写入的项目单独HOLD并请示。


### 18.10.40｜生产验证替代通道与数据库身份结论校准（2026-12-15）

- **Owner决定：** Owner明确不为TinyFish浏览器验证通道充值；不得再将最低$10充值作为第三步继续执行的前置条件，不得新增浏览器工具费用。
- **验证通道调整：** 优先使用已连接的GitHub、Vercel、Supabase工具进行只读证据核验，包括部署元数据/源提交、CI与已有测试回执、Production运行日志、Supabase项目状态/只读SQL/数据库日志、真实对象与调用记录；对可公开访问的HTTP/API健康端点可采用无状态只读请求。不得仅凭源码、静态配置或Demo认定能力PASS。
- **本地验证分流：** 需要已登录浏览器、真实用户交互、表单/发布操作或本轮工具无法安全执行的真实运行操作，列为LOCAL_EXECUTOR_REQUIRED，输出精确能力ID、前置条件、步骤、预期结果、证据采集方式及禁止操作，交由本地执行方验证。需要生产写入/权限/发布等超出现有授权的项目仍为HOLD，不得借本地执行名义绕过授权。
- **数据库身份结论校准：** 当前Supabase连接器可访问mohen-cloud（project ref fwrhxddcpkibsnmddcfl，ACTIVE_HEALTHY）；Vercel Production环境中存在三个加密数据库URL变量。此前没有取得这三个变量指向的Supabase project ref，因此只能说“ChatGPT当前连接的Supabase项目与Vercel Production使用的数据库尚未建立可验证映射”，不能表述为生产数据库身份不存在、生产数据库异常或用户此前的对话数据库连接不可用。该差异是证据映射缺口，不是已证实的生产故障。
- **敏感信息边界：** 不解密、不输出、不复制Vercel生产数据库凭据；不要求Owner提供密码或连接串。优先从既有部署元数据、已授权只读日志、项目管理元数据及本地执行方的脱敏project-ref核验完成映射。
- **继续施工原则：** 数据库映射未闭合不构成所有86/85项的整体阻断。逐项识别所需证据源；不依赖生产数据库的项目继续验证，Supabase候选项目上的观察只标记为候选环境证据；依赖生产数据库但暂不能确认环境的项目单项HOLD；浏览器专属项目转本地执行。
- **第三步边界不变：** 不重做11领域级审查；不改变I=137、II=171、86/85互斥关系、79/229独立维度；不启动第四步/第五步，不修改B3、生产代码、Schema/Migration、RLS/GRANT、Storage/Runtime，不执行生产写入、部署或新增费用。


### 18.10.41｜第三步本地一次性交接成果独立复核与状态校准（2026-12-15）

- **复核授权与范围：** 承接§18.10.39—§18.10.40及Owner已授权的第三步补充执行范围；本节仅对本地一次性交接结果报告、脱敏证据和308项执行台账进行独立技术复核与状态同步，不新增生产操作授权，不改变I/II承接路径、86/85分类、79/229交叉维度或第四/第五步阶段门。
- **本地执行交付：** 报告 `tasks/results/MAB/MAB_第三步本地一次性交接执行结果_20261215_V0.1.md`；证据目录 `tasks/results/MAB/evidence/third-step-local/`。本地报告覆盖86项必须验证与85项触发补证，共171项；ID集合与308项V0.2台账一致，86/85互斥、无重复无遗漏。
- **本地报告原始结果：** 86项43 PASS、38 NOT_VERIFIED、5 HOLD；85项85 NOT_VERIFIED；合计43 PASS、123 NOT_VERIFIED、5 HOLD。85项均因历史请求/运行日志覆盖不足及Production DB身份映射未闭合，无法判定触发或未触发；未将“未找到记录”推定为“未触发”。
- **独立复核定点降级：** GAT-006（仅有consumer=producer的G5样本，没有public consumer合格样本）、GAT-007（历史APPROVED记录缺少独立Reviewer身份归属，QA样本账号同时具有operator/reviewer角色，Gate审计为machine signer）、XWK-016（只验证operator与peer member部分接口，完整角色×接口矩阵未穷举）由本地报告PASS降级为NOT_VERIFIED。其余40项PASS暂予接受，但仅限已观察的Production对象、主体、请求/页面及时间点，不外推全平台不变式。
- **独立复核后状态：** 86项40 PASS、41 NOT_VERIFIED、5 HOLD；85项85 NOT_VERIFIED；171项合计40 PASS、126 NOT_VERIFIED、5 HOLD，0 FAIL、0 NOT_RUN。79项关系候选仍为B9/C10/D13/E47原分类；229项G类HOLD原样保留；I类137项不纳入本次验证。
- **执行台账同步：** 原V0.2保留为执行前路由基线；新增 `tasks/results/MAB/MAB_第三步补充执行清单_308项四类工作标签与交叉关系矩阵_20261215_V0.3.csv`（308行、94列），保留原90列与原始字段，并新增本地执行原始结果、独立复核状态、复核说明和证据定位字段。V0.3区分本地原始PASS与独立复核降级，作为当前第三步执行状态台账。
- **安全边界偏差：** 本地报告证据确认，2026-12-15T12:25:18Z对专用peer QA测试账号执行 `GET /api/personal/principal` 时，系统懒创建该账号自身Principal映射（`created:true`）。这是GET触发的真实Production数据写入副作用，违反本任务严格只读边界；影响范围为该测试账号自身一条映射。执行方发现后停止重复调用，未尝试删除/回滚。本轮不授权清理，不得自动回滚。另报告披露使用 `POST /api/auth/login` 建立本轮会话，与总任务包“使用既有会话”的要求不完全一致；是否形成持久化会话写入未获证据，登记为授权边界偏差，不推断为已确认数据库写入。
- **其他执行边界：** 未发现本地报告披露其他业务对象写入、权限变更、Gate签发、发布/撤回、部署、迁移、代码/Schema变更或新增付费Provider调用。Production DB↔Supabase项目映射仍未闭合；候选项目观测不升级为Production证据。
- **正式复核报告：** `tasks/results/MAB/MAB_第三步本地一次性交接执行成果独立复核报告_20261215_V0.1.md`。
- **阶段状态：** 本地一次性交接执行已交付，独立复核已完成；第三步仍未达到准出条件。85项触发补证、86项中41项NOT_VERIFIED和5项HOLD仍未关闭；79项关系候选仍需独立逐项收口；229项G类HOLD保持独立。不得启动第四步或第五步，不得修改B3、生产代码、Schema/Migration、RLS/GRANT、Storage/Runtime、生产配置或部署。
- **下一动作：** 在现有无新增费用、无凭据解密、无生产写入边界下，继续核查85项可获得的既有历史请求/运行证据及Production DB身份映射；同步处理79项关系候选的逐项证据收口。证据不可得的项目保持NOT_VERIFIED/HOLD，不降低准出标准。



### 18.10.42｜第三步剩余任务云端补充审查、79项关系逐项收口与本地定点补证准备（2026-12-15）

- **任务授权边界：** 承接§18.10.39—§18.10.41及Owner本轮第三步剩余任务授权。本节只记录云端只读补充审查、79项关系逐项结论、229项G-HOLD一致性复算及一次性本地定点只读补证包；不改变I/II承接路径，不启动第四步或第五步。
- **当前机器台账：** tasks/results/MAB/MAB_第三步补充执行清单_308项四类工作标签与交叉关系矩阵_20261215_V0.4.csv，308行、103列。V0.2继续作为原始路由基线，V0.3继续作为本地执行及独立复核基线；V0.4只新增云端补充结论和逐项收口字段，不覆盖前序版本。
- **85项触发补证：** Vercel Production最近30分钟Runtime Logs无记录；Hobby日志保留仅1小时；项目无既有Log Drain。Hobby运行日志最多保留1小时，无法覆盖原触发条件所需的完整历史时间窗。Supabase候选项目mohen-cloud（fwrhxddcpkibsnmddcfl）最近24小时可见pgbouncer 72、postgres 31、postgrest 7、supavisor 576条日志，但其与Vercel Production DB映射未证明，不能作为Production证据。故85项为已确认触发0、已确认未触发0、触发状态无法确定85，全部保持NOT_VERIFIED；未把日志缺失推定为未触发。
- **Production DB身份映射：** Vercel项目mohen-agent-2-0（prj_nzfi9XWLJKuIMxWGKmYUrNpcyLtV）存在生产加密数据库URL变量，部署元数据不足以安全确认目标Supabase project ref。未解密、读取或输出任何生产凭据、Token、Cookie或连接串；不以候选项目冒充Production。映射缺口是证据限制，不认定为已证实生产故障。
- **86项必须验证：** 独立复核后的40 PASS原样继承、不重验；剩余46项保持41 NOT_VERIFIED、5 HOLD。本轮新增合格Production证据0项。GAT-006、GAT-007、XWK-016继续NOT_VERIFIED，不恢复PASS。
- **79项关系候选逐项结论：** B9（WAT-002/003/007/008/009/012、STD-D08、XWK-008/009）仅E03范围级列举，能力级关系未建立，保持HOLD；C10（GL-014、STD-C01/C06/C11、STD-D04、ADM-018/021/030、XWK-014/016）已映射到当前安全域能力ID，但历史SEC-001—SEC-0xx别名无法逐项还原；D13（DLG-007/008/009、KNO-012/013/014/015/016/017/018/019/024/026）由第四步反向审查确认并按能力ID回填；E47关系依赖明确，但Production DB身份、HTTP/Runtime或完整业务回执仍HOLD。79项全部逐项归入四种结论，不代表79项全部闭环。79项中I路径19、II路径60；与86项重叠43、与85项重叠17；不改变I/II承接路径。
- **229项G类一致性：** 229项A-G状态仍全部为G、HOLD仍全部保留；I路径118、II路径111，其中与86项重叠43、与85项重叠68；与79项关系候选交集0。无新证据达到解除条件，解除0项。
- **本地一次性交接：** 新增tasks/results/MAB/MAB_第三步剩余任务本地定点只读补证一次性交接包_20261215_V0.1.md，仅含13项可在既有Owner/QA会话与既有对象范围内尝试的只读补证：PER-021、ADM-030、AST-011、GAT-007、XWK-016、DLG-007、DLG-008、KNO-021、KNO-022、STD-D01、STD-D04、XWK-019、XWK-020。若无既有登录态、无对象或无法确认GET安全性则停止并记录，不要求Owner提供凭据。85项不重复本地浏览器检查；5项HOLD不进入本地包。
- **正式成果：** 云端审查报告tasks/results/MAB/MAB_第三步剩余任务云端补充审查与准出评估报告_20261215_V0.1.md；V0.4机器台账；本地一次性交接包。均保留原始定位和前序成果。
- **阶段准出：** 第三步仍NOT_READY：85项85 NOT_VERIFIED；86项剩余46项未关闭；79项B/C/E类仍有证据或映射缺口；229项G-HOLD未解除。正式独立Reviewer签署及Owner阶段验收仍按原PLAN门槛处理。
- **安全与阶段边界：** 未调用GET /api/personal/principal，未调用POST /api/auth/login，未清理既有Principal；未执行生产写入、删除、权限变更、Gate签发、发布/撤回、Schema/Migration/RLS/GRANT/Storage/Runtime/配置修改或部署；未充值TinyFish、未新增付费服务。第四步未启动，第五步继续MAB_STEP5_PAUSED_BY_OWNER。
- **下一动作：** 本地执行方按一次性交接包只读处理13项；如无既有登录态或对象则停止。云端证据限制未解除前，85项继续NOT_VERIFIED；任何需生产写入或新增授权的事项另行HOLD请示。


### 18.10.43｜第三步13项本地定点只读补证复核与状态保持（2026-12-15）

- **任务授权边界：** 承接§18.10.42及Owner本轮授权，仅处理一次性交接包内13项：PER-021、ADM-030、AST-011、GAT-007、XWK-016、DLG-007、DLG-008、KNO-021、KNO-022、STD-D01、STD-D04、XWK-019、XWK-020。只读；不重复85项触发补证，不处理既有5项HOLD，不启动第三步其他批次、第四步或第五步。
- **会话可得性与停止条件：** 未找到可直接确认、可复用的既有Production登录态/浏览器档案；既有 `work/third-step/` 脚本均通过 `POST /api/auth/login` 建立会话。按交接包§一.1—§一.2记录 `LOCAL_SESSION_UNAVAILABLE` 并停止新取证；本次未发起任何生产HTTP请求、页面访问或浏览器会话，未调用 `GET /api/personal/principal`，未调用 `POST /api/auth/login`，未读取/输出任何凭据，未创建/修改/删除任何对象，未修改代码、Schema/Migration、RLS/GRANT、Storage、Runtime、配置或部署，未购买或启用付费服务。
- **13项复核结果：** 13/13项完成既有证据只读复核；有效新证据0项；建议PASS 0项、NOT_VERIFIED 13项、HOLD 0项。各项均确认原证据缺口仍在（页签内容未取证、角色×接口矩阵未穷举、所有者Revision详情403、独立Reviewer身份归属缺失、交接/恢复/预检/提交回执与依赖边/失效对象清单未暴露等）。未把“未取得”推定为“未触发/不存在/未实现/无依赖”。
- **86项影响：** 13项均属86项必须验证集合且均处于剩余41项NOT_VERIFIED内；86项保持40 PASS、41 NOT_VERIFIED、5 HOLD（0 FAIL、0 NOT_RUN），无新增PASS；GAT-007、XWK-016原本地报告PASS不恢复，独立复核NOT_VERIFIED保持。
- **79项影响：** 13项中9项属79项关系候选（D13：DLG-007、DLG-008；E47：KNO-021、KNO-022、STD-D01、XWK-020；C10：ADM-030、STD-D04、XWK-016）；关系分类不变，证据缺口仍在；4项（PER-021、AST-011、GAT-007、XWK-019）非79候选。B9/C10/D13/E47=9/10/13/47不变，不重复计数。
- **85项/229项：** 85项不涉及，保持85 NOT_VERIFIED（0已确认触发/0已确认未触发/85无法确定）。13项中A-G=G的4项（PER-021、AST-011、GAT-007、XWK-019）继续属229项G-HOLD，解除0项。5项历史HOLD（WAT-017、PER-023、STD-C07、STD-C11、ADM-008）未纳入、未改变。
- **台账同步：** V0.4台账（`tasks/results/MAB/MAB_第三步补充执行清单_308项四类工作标签与交叉关系矩阵_20261215_V0.4.csv`）保持308行，追加4列（103列→107列）：`local_targeted_readonly_review_status`、`local_targeted_readonly_review_note`、`local_targeted_readonly_review_evidence_locator`、`local_targeted_readonly_review_report`；仅13个对应ID行填写（状态一律NOT_VERIFIED），原103列与其余295行原值不变，未覆盖原始证据、未重算类别数量。V0.1/V0.2/V0.3保留不动。
- **正式成果：** `tasks/results/MAB/MAB_第三步剩余任务本地定点只读补证报告_20261215_V0.1.md`；更新后V0.4台账Blob `833dae6c8a97913497703f20113d8c24c38781cb`、Git存储blob SHA-256 `1fea1441bcc14351e4765420ed50119b0d6a0765126d3488a0f51c4346a1524a`（工作区检出CRLF字节SHA-256 `df9076479ff76e06c34944731edaf1c08d5e00aee023e419007f697ce114ad1b`）。
- **阶段准出：** 第三步仍NOT_READY；无本次证据改变准出判断。正式独立Reviewer签署及Owner阶段验收仍待；第四步未启动，第五步继续 `MAB_STEP5_PAUSED_BY_OWNER`。既有Principal懒创建副作用与会话偏差未清理/回滚/撤销。
- **下一动作：** 如需关闭13项，须Owner另行授权既有Production只读会话或云端只读通道（Production DB身份映射闭合后）读取既有对象/回执，不得新建会话、对象或样本；85项等待完整历史生产日志与Production DB身份映射。本次任务完成后停止，不自动启动其他批次或第四/第五步。


### 18.10.44｜第三步剩余证据云端最终收口与准出预审（2026-12-15）

- **Owner授权与边界：** 承接Owner本轮《MAB第三步剩余证据云端收口与准出准备》授权。仅使用GitHub main、既有Vercel Production部署/构建/可用Runtime日志、既有Supabase项目元数据/数据库结构/迁移/可用历史日志与对象引用进行只读核查；不创建浏览器登录会话、不读取或解密密钥、不支付服务、不新增环境变量、不进行生产写入/删除/迁移/权限修改、不创建测试数据/账号、不修改M5应用代码或B3，不重验40项PASS，不重复13项本地补证，不解除G类HOLD，不启动第四步或第五步。
- **GitHub基线：** 起始main HEAD e0b00dd917f2f2ef5a1dfcc8e264f6a64cfd645c；第三步V0.4台账Blob 833dae6c8a97913497703f20113d8c24c38781cb，既有Git存储SHA-256 1fea1441bcc14351e4765420ed50119b0d6a0765126d3488a0f51c4346a1524a；308×11关系矩阵Blob ab707ae0e16e9a7e699755fb0afc6300f28cfc79。Production部署源提交7c301d1496083bfec0f6b0be48b0950047ce1bb1至起始HEAD的GitHub比较共150个文件变更（7 modified、143 added），应用源代码文件为0；该事实不证明Production数据库身份。
- **Vercel部署核查：** dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM仍为READY Production部署，源提交7c301d1496083bfec0f6b0be48b0950047ce1bb1，别名mohen-agent-2-0.vercel.app及mohen-agent-2-0-napoles1.vercel.app；最新记录dpl_2ArfvpqJdt8bTnufJfY2v4m6C1s4来自038f2228ca2f9e21c31b24549e17541be6fc3313，状态CANCELED，平台原因Skipping unaffected projects，不视为构建失败或新Production版本。既有构建日志显示部署完成。最近30分钟Runtime Logs无记录，当前项目无既有Log Drain，Hobby日志保留窗口1小时。
- **数据库身份映射：** Production目标下三个数据库连接变量MOHEN_PRODUCER_DATABASE_URL、MOHEN_PRIVATE_WORKER_DATABASE_URL、MOHEN_GATE_MACHINE_DATABASE_URL均为encrypted；本轮不解密。候选Supabase项目fwrhxddcpkibsnmddcfl虽为ACTIVE_HEALTHY，但无安全、非秘密的既有元数据将其project ref映射至Vercel Production连接。身份映射继续HOLD。
- **Supabase候选证据：** 候选项目177张表、50条迁移账本记录（最新20261209140000）；Production源提交仓库中有126个migration SQL文件。文件名与迁移账本不一一对应，不能据此判断迁移失败或Production身份。候选项目11张业务表RLS未启用，风险保留但不归因为已证实Production暴露，本轮不修改。候选项目可见历史对象：gate_audits 820、research_events 465、study_asset_receipts 535、execution_receipts 28、private_originals 97、published_pointers 6、dependency_edges 964，时间范围主要至2026-12-09；相关JSON payload/details未发现可直接关联本次85项的capability_id。近24小时候选日志686条（Supavisor576、PgBouncer72、PostgreSQL31、PostgREST7）；旧窗口2026-12-08T15:00Z至2026-12-09T15:00Z查询无记录。候选项目证据不得升级为Production证据。
- **86项：** 40 PASS原样继承且不重验；41 NOT_VERIFIED未发现新合格Production证据；5 HOLD无新授权解除条件。状态不变。
- **85项：** 0确认触发、0确认未触发、85无法判定；全部保持NOT_VERIFIED。当前日志或候选项目历史对象不得替代原触发时间窗及能力ID级证据。
- **79项：** B9范围级列举未形成能力级关系；C10当前安全域映射保留但历史SEC编号别名无法逐项还原；D13继承第四步已确认直接关系、不重复审查；E47关系明确但Production证据仍HOLD。本轮新关闭关系缺口0项。
- **229项G-HOLD：** 229/229仍A-G=G且HOLD，解除0；I路径118、II路径111；与86项重叠43、与85项重叠68、与79项交集0。G类关系证据分类不等同Gate G5资格状态，能力PASS或Gate审计记录不自动解除HOLD。
- **11领域与证据完整性：** 11/11领域级审查记录存在，状态AUDIT_COMPLETE_WITH_HOLDS；308×11矩阵3388格中直接65、间接63、跨域44、无依赖0、待核实3216。13项本地证据README列14个SHA-256条目且14个文件路径存在；本轮未重算全部二进制文件SHA-256。Vercel部署由deployment ID/commit SHA定位；Supabase日志无逐记录可下载哈希包，历史Production证据哈希完整性未满足逐项独立复核。
- **正式Reviewer/Owner：** 正式独立Reviewer签署仍PENDING；第三步最终Owner阶段验收未记录。部署READY、数据库对象存在和执行方自检均不得替代。
- **实际变更与结论：** 形成云端既有证据最终可获得性报告、79/86/85/229逐项矩阵、最终准出预审报告及308项V0.5台账；原V0.4的107列逐格继承，新增3列仅记录本轮云端证据日期/引用/结论。新增合格Production证据0项；第三步最终预审NOT_READY。READY_WITH_LIMITATIONS不是PLAN定义的能力/阶段状态，本轮不创造该状态。
- **后续安排：** 第三步仍为唯一活动阶段。只有获得可验证的Production数据库身份映射、完整历史事件/回执和能力ID级关联证据后，才按原标准逐项复核；B9需要能力级关系依据、C10需要历史SEC映射原始记录、E47需要Production证据。229项G-HOLD继续保留。正式Reviewer独立签署和Owner阶段验收仍待。第四步/第五步不启动。


### 18.10.45｜第三步剩余问题可解决性裁决与最终准出评估（2026-12-16）

- **任务授权与边界：** 承接Owner本轮“按可解决性裁决方案执行、尽早收口第三步”的授权。仅使用既有GitHub main、既有Vercel部署/Runtime日志元数据、既有Supabase项目元数据/只读日志及已登记矩阵进行只读复核与治理回写；不解密凭据、不新建登录会话、不付费、不执行Production写入/删除/迁移/权限修改、不部署、不修改M5应用代码或B3，不重验40项PASS、不重复13项本地补证、不解除G类HOLD。
- **起始main HEAD：** 3a168ac8960873e1499af491c79ff4744a54035d。新增可解决性裁决报告与479行逐项处置矩阵；随后更新PLAN/AUTHORITY_INDEX/CURRENT/progress。
- **本轮新增只读核验：** 既有Production READY部署dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM仍可定位，源提交7c301d1496083bfec0f6b0be48b0950047ce1bb1；最近30分钟Runtime Logs无记录；项目无既有Log Drain，Hobby保留期最多1小时。Vercel Production三个数据库URL变量仍为encrypted，本轮未解密。Supabase候选项目fwrhxddcpkibsnmddcfl仍ACTIVE_HEALTHY，但未建立与Vercel Production数据库连接的可信映射；本轮近24小时候选日志查询返回668条（Supavisor576、PgBouncer72、PostgreSQL20），无能力ID/部署/请求终态完整关联，不升级为Production证据。
- **86项裁决：** 40 PASS原样继承、不重测；41 NOT_VERIFIED标记为“当前来源集搜索完成、无新增合格Production证据”，不再重复同源搜索；5 HOLD（WAT-017、PER-023、STD-C07、STD-C11、ADM-008）因生产写入、对象所有者身份或单独授权边界继续HOLD。
- **85项裁决：** 85项全部保持TRIGGER_UNDETERMINED/NOT_VERIFIED；当前历史日志窗口不能覆盖原始触发时间，候选数据库日志不能证明Production触发。停止重复查询相同短保留日志；仅在取得原时间窗历史归档及能力ID级关联时重开。
- **79项裁决：** B9=9项E03范围级列举，能力级关系保持HOLD；C10=10项当前E05安全域关系已映射到真实能力ID，只有历史SEC-001—SEC-0xx别名缺原始映射；D13=13项继承第四步已确认关系，关闭第三步重复审查；E47=47项关系确认但Production证据HOLD。仍有66项关系/证据缺口，不将79项整体描述为全部未解决。
- **229项G类：** 229/229继续G_HOLD，解除0；不因能力PASS、Gate审计或候选数据库对象批量解除。
- **范围校准：** 308×11矩阵3388格中3216格仍待核实；该数字表示未知关系格，不等于无依赖，也不自动扩张为3216项第三步执行任务。第三步关系补充仍按PLAN既定79项候选范围处置。
- **停止重复劳动：** 当前可访问来源集的搜索与裁决已完成；不再安排同源重复搜索、重复13项本地补证或无新增来源的等待式任务。未来仅当出现新历史日志归档、非秘密Production DB身份映射、原始E03/SEC映射记录、合格Production运行证据或Owner新增授权时，按逐项处置矩阵重开受影响条目。
- **准出结论：** 第三步正式阶段状态仍NOT_READY；41项NOT_VERIFIED、5项HOLD、85项触发状态未判定、B9/C10/E47缺口、229项G-HOLD及正式独立Reviewer签署/Owner阶段验收未完成，均不能降低标准或虚构PASS。第四步不启动；第五步继续MAB_STEP5_PAUSED_BY_OWNER。
- **正式成果：** `tasks/results/MAB/MAB_第三步剩余问题可解决性裁决与最终准出评估报告_20261216_V0.1.md`；`tasks/results/MAB/MAB_第三步剩余问题最终处置矩阵_20261216_V0.1.csv`（86+85+79+229共479条；工作维度交叉，不能相加）。原始报告和矩阵不覆盖。
- **安全边界：** 未解密任何生产凭据，未创建会话，未发起生产HTTP写入，未修改数据库/Schema/Migration/RLS/GRANT/Storage/Runtime/配置或部署，未新增费用，未修改应用代码/B3，未解除任何HOLD。


### 18.10.46｜第三步最终施工裁决与第四步完整承接（2026-12-16）

- **Owner正式授权与阶段调整：** 承接Owner 2026-12-16《MAB第三步最终施工裁决与第四步承接方案》指令。该指令明确：第三步当前条件下不能正式准出时，停止第三步后续施工，不再重复搜索/等待，并直接形成第四步完整承接。本节是对§18.10.45中“第四步不启动”的最新Owner授权修订；不修改第三步原准出条件，不降低任何证据标准，不自动恢复第五步。
- **第三步最终管理裁决：** 第三步正式阶段状态仍为`NOT_READY`，不得记为PASS/完成/准出；管理状态为`STOPPED_NOT_READY_CURRENT_SOURCE_SET_EXHAUSTED`。当前来源集内可继续施工的第三步工程任务为0项。40项PASS按原证据范围继承、不重测；41项NOT_VERIFIED、5项HOLD、85项历史触发未判定、B9/C10历史别名/E47证据缺口、229项G_HOLD均保持原状态。D13已由第四步反向审查确认并回填，不重复施工；C10当前E05关系已映射，历史SEC别名仍缺原件。13项本地补证已复核、有效新证据0，不重复派发；11领域级审查记录已存在，状态AUDIT_COMPLETE_WITH_HOLDS。
- **第三步不可完成的真实阻断：** 生产数据库身份映射缺少可信非秘密project-ref证据；86项能力缺少合格Production主体/对象/Revision/请求/Runtime/Receipt/终态证据；85项历史触发缺少原时间窗归档和能力ID级关联；B9缺E03能力级原始映射，C10缺SEC历史别名原件，E47缺Production运行证据；G229按原标准缺少解除证据；正式独立Reviewer签署与Owner阶段验收尚未完成。上述不是等待式施工任务，只有新来源/新授权出现时才按479行矩阵增量重开。
- **第二步308项承接路径：** 严格保留I类137项直接进入第四步、II类171项先经第三步再进入第四步；不得重审或改写137/171分类。第二步工程审计主分类Ⅰ124/Ⅱ86/Ⅲ98/Ⅳ0与阶段承接I/II是不同维度。
- **第三步成果完整继承：** 86项40 PASS/41 NOT_VERIFIED/5 HOLD；85项85 NOT_VERIFIED；79项B9/C10/D13/E47=9/10/13/47；229项G_HOLD全部保留；11领域审查记录、13项本地补证、479行逐项处置矩阵及所有Production证据/限制一并继承。40 PASS不扩大解释；D13不重复施工；任何NOT_VERIFIED/HOLD不因进入第四步自动解除。
- **第四步既有成果与剩余工作：** 308项第四步能力级总账为107项既有分类结果继承（I路径40、II路径67）+6项已交叉复核但正式Reviewer签署待办（全部II路径）+195项未分类（I路径97、II路径98）。既有第一至第五批报告和原始证据不覆盖、不重复审查。
- **第四步I类立即施工：** 97项，分三批：I-1 GL/HOM/EXP/WAT共42；I-2 PER/STD/ADM共39；I-3 MOH/AST/XWK共16。可依据第二步成果、第三步已有合格证据及B3 V1.39独立开展能力级设计依据反向审查，不等待第三步未决Production证据。
- **第四步II类受限施工：** 98项，拆为II-1中与86项验证相交的35项（14项PASS仅限原观察范围、20项NOT_VERIFIED、1项HOLD）及II-2中与85项触发相交的63项（触发状态全部未判定）。可以继续B3设计依据审查，但Production事实、历史触发、对象/Revision、身份/权限和终态结论必须保留限制。
- **第四步III类HOLD：** 86/85/79/229四维度中至少存在一个未决限制的能力ID去重为299个。该数是限制覆盖数，不是新增施工任务数，也不与131项证据未决、66项关系/证据缺口、229项G_HOLD相加。III类只冻结依赖缺失证据/授权的最终事实与验收结论，不冻结可独立完成的B3条款反查和设计分类。
- **40项Mapping：** 15项关系已建立、25项明确未建立；60个能力ID至少关联一项Mapping，248个能力ID暂无可验证Mapping；119条带类型关系边、114个Mapping—能力关系对，正反向不一致0。不得为了凑数建立25项缺失关系；仅允许新原始证据触发定点增量更新。
- **第四步施工顺序：** 依次I-1（42）、I-2（39）、I-3（16）、II-1（35）、II-2（63）；六项正式Reviewer签署可与批次并行；最后完成308项状态统一、11领域/40 Mapping/第三步HOLD的双向关系收口。单一main写入者规则不变。
- **第五步继续暂停：** `MAB_STEP5_PAUSED_BY_OWNER`保持。恢复前须完成第四步308项能力级B3状态、195项反向审查、107项继承核对及六项正式Reviewer签署；40项Mapping状态完整；第三步全部未决状态逐项说明是否影响第五步候选范围；第三步/第四步正式Reviewer签署及Owner验收完成；若第三步仍NOT_READY，必须由Owner书面批准第五步拟开展范围与逐项未决限制，并另行明确恢复第五步授权。
- **正式成果：** `tasks/results/MAB/MAB_第三步最终施工裁决与剩余工程任务清单_20261216_V0.1.md`；`tasks/results/MAB/MAB_第二步—第三步—第四步完整承接关系矩阵_20261216_V0.1.csv`；`tasks/results/MAB/MAB_第四步承接施工范围与执行顺序_20261216_V0.1.md`。矩阵308行、63列，保留能力ID、第二步分类与证据定位、第三步86/85/79/229逐项状态、11领域关系、第四步既有分类/冲突/未分类、40 Mapping状态及I/II/III承接限制。
- **本轮边界：** 本轮仅完成权威文件审查、矩阵整理、既有证据交叉核对和治理文档修订；未修改B3正文、应用代码、Production数据库/Schema/Migration/RLS/GRANT/Storage/Runtime/配置/部署；未执行Production写入、删除、迁移、权限修改、Gate签发、发布、付费或第五步施工。


### 18.10.47｜I-1批次42项能力级B3设计依据反向审查、内部复核与成果回写（2026-12-16）

- **任务授权与承接：** 承接§18.10.46及Owner已明确的第四步批次顺序，本节记录I-1批次正式执行结果；不重新规划第四步、不重复第二步/第三步已完成工作、不新增阶段或改变I/II/III承接规则。
- **唯一范围：** GL/HOM/EXP/WAT共42项，按统一承接矩阵筛选handoff_class=I且第四步未分类行；GL10、HOM7、EXP18、WAT7，42个唯一能力ID，无遗漏、无重复。第二步原始工程分类38项Ⅰ、4项Ⅲ；第四步承接分类42项全部I，二者不得混用。
- **第三步限制继承：** 37项继续G_HOLD_RETAINED；WAT-002/007/008/009/012共5项继续SCOPE_ONLY_RELATION_UNRESOLVED_HOLD（B9）。本批42项86/85逐项字段为空，不套用全局86/85状态；不解除、不重判任何第三步限制。第三步仍NOT_READY / STOPPED_NOT_READY_CURRENT_SOURCE_SET_EXHAUSTED。
- **权威依据：** B3 V1.39（Blob 9765a49514d01fb382b7129dd12a47f2a2044e4b）；308项能力清单V1.1；第二步工程审计矩阵V5.04；MHKA-02—05及相关专业合同；R4仅按AUTHORITY_INDEX §1.1任务级Owner例外作为屏幕级布局/交互基线，不恢复为独立业务权威。
- **当前工程基线：** 第二步V5.04逐项FE/BE/DATA/E2E源码证据作为当前代码审计输入；能力清单基线a27858620a269b2beaee1b859afd71dbcfddf04d至本轮审查HEAD 523f68803d0cd8dba1d89ae3755a7a83ad4ae3d0的比较共159个变更文件，未发现apps/supabase/packages/数据库迁移/Vercel配置变更。42项E2E仍均为无法验证；不推断生产PASS或未实现。
- **七类最终分类：** 1设计依据完整5项；2设计依据缺项0项；3设计依据存在冲突0项；4设计依据部分覆盖8项；5工程实现缺陷但设计依据完整29项；6生产证据HOLD暂不能完成判定0项；7证据不足待核实0项。合计42项，逐项主分类互斥，设计状态与工程状态分轴记录。
- **初步候选差异：** GL-018/HOM-005/HOM-006/EXP-023/WAT-002/WAT-009/WAT-019确认第4类；EXP-019因EXPERIENCE_CONTRACT已定义uiPreferences及布局偏好保持，撤销设计缺项并归入第5类工程整改；新增GL-013第4类（ProductLevel枚举已定义，但等级申请生命周期合同不足）。
- **正式成果：** 42项逐项矩阵V1.0、B3设计依据反向审查报告V1.0、执行方内部独立复核报告V1.0；308项统一承接矩阵中42行完成B3分类/证据/状态回写，unclassified由195降为153，I类未分类剩余55项、II类98项。
- **复核与验收：** 执行方逐项初审及第二轮内部复核完成；指定正式独立Reviewer签署仍PENDING，第四步Owner验收仍PENDING。内部二次复核不得代替正式Reviewer签署或Owner验收。
- **设计补充与工程整改：** 第4类8项进入设计补充清单；第5类29项进入工程整改清单；第1类5项设计完整且源码实现存在，但E2E/Production仍无法验证。第4类项目可能同时存在工程缺口，必须先补齐设计合同再确定后续工程实现，不得按猜测施工。
- **安全与阶段边界：** 未修改B3正文、应用代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、Vercel配置或部署；未执行Production写入、权限变更、付费服务或HOLD解除。第五步继续MAB_STEP5_PAUSED_BY_OWNER。
- **下一动作：** 按§18.10.46既定顺序继续I-2（PER/STD/ADM，共39项），不要求Owner重复授权；I-1执行方技术审查完成不等于第四步整体验收完成，也不授权第五步。


### 18.10.48｜I-2批次39项能力级B3设计依据反向审查、内部复核与成果回写（2026-12-16）

- **任务授权与承接：** 承接§18.10.46及§18.10.47，按Owner既有授权继续I-2；不重新规划第四步、不重复第二步/第三步已完成工作、不新增阶段或改变I/II/III承接规则。
- **唯一范围：** PER/STD/ADM共39项，PER11、STD22、ADM6；39个唯一能力ID，无遗漏、无重复。第二步原始工程分类39项全部Ⅰ类；第四步承接路径39项全部I。
- **第三步限制继承：** 39项全部继续G229_HOLD；无B9项。本批86/85/79逐项字段为空，不套用全局统计；不解除、不重判任何第三步限制。第三步仍NOT_READY / STOPPED_NOT_READY_CURRENT_SOURCE_SET_EXHAUSTED。
- **权威依据：** B3 V1.39；MHKA-02/03/04；MOHEN_PRODUCT_EXPERIENCE_CONTRACT；EXPERIENCE_CONTRACT；SECURITY_ACCESS_CONTRACT；API_TOOL_CONTRACT；PERSISTENCE_BINDING_CONTRACT；KALC；H1/H2/H3组件合同；五母题深化V1.1；B3 §11.6.13纳入的Admin屏幕级施工图补充。R4仅按AUTHORITY_INDEX §1.1任务级Owner例外作为屏幕级布局/交互基线，不恢复为独立业务权威。
- **当前工程基线：** 第二步V5.04逐项FE/BE/DATA/E2E源码证据作为当前代码审计输入；能力清单/工程审计基线a27858620a269b2beaee1b859afd71dbcfddf04d至本轮审查HEAD 5965d29035a468600cf8925b834478c1602de6b0的比较共162个变更文件，未发现apps/supabase/packages/数据库迁移/Vercel配置变更。39项E2E仍均为无法验证；不推断生产PASS或未实现。
- **七类最终分类：** 1设计依据完整2项（STD-003/004）；2设计依据缺项0项；3设计依据冲突0项；4设计依据部分覆盖2项（PER-022/ADM-020）；5工程实现缺陷但设计依据完整35项；6生产证据HOLD暂不能完成判定0项；7证据不足待核实0项。合计39项，逐项主分类互斥，设计状态与工程状态分轴记录。
- **两项设计补充：** PER-022个人数据导出缺独立ExportRequest/ExportJob与文件生命周期合同；ADM-020 ProductLevel等级申请缺专属申请/审核状态机与责任角色合同。ADM-020与I-1 GL-013共享同一ProductLevelApplication生命周期设计，不重复建模。
- **工程整改：** 第5类35项按第二步FE/BE/DATA差异进入工程整改；第1类STD-003/004前端结构已存在但E2E无法验证；第4类PER-022/ADM-020先补设计再工程实现。当前不授权修改代码、Schema或生产环境。
- **Owner产品方向事项：** 后续设计补充需明确ProductLevel申请的最终审批职责主体，以及个人数据导出的范围/格式/下载有效期/保留规则；本批分类不等待这些决定，也不得由执行方擅自代选。
- **正式成果：** 39项逐项矩阵V1.0、B3设计依据反向审查报告V1.0、执行方内部复核报告V1.0；308项统一承接矩阵中39行完成B3分类/证据/状态回写。I-1/I-2累计完成81项，第四步未分类剩余114项（I类16、II类98）。
- **复核与验收：** 执行方逐项初审及第二轮内部复核完成；指定正式独立Reviewer签署仍PENDING，第四步Owner验收仍PENDING。内部二次复核不得代替正式Reviewer签署或Owner验收。
- **安全与阶段边界：** 未修改B3正文、应用代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、Vercel配置或部署；未执行Production写入、权限变更、付费服务或HOLD解除。第五步继续MAB_STEP5_PAUSED_BY_OWNER。
- **下一动作：** 按既有授权继续I-3（MOH/AST/XWK，共16项），不要求Owner重复授权；I-2执行方技术审查完成不等于第四步整体验收完成，也不授权第五步。


### 18.10.49｜I-3批次16项能力级B3设计依据反向审查、内部复核与成果回写（2026-12-16）

- **任务授权与承接：** 承接§18.10.46—§18.10.48，按Owner既有授权继续I-3；不重新规划第四步、不重复第二步/第三步已完成工作、不新增阶段或改变I/II/III承接规则。
- **唯一范围：** MOH/AST/XWK共16项，MOH5、AST6、XWK5；16个唯一能力ID，无遗漏、无重复。第二步原始工程分类16项全部Ⅰ类；第四步承接路径16项全部I。
- **第三步限制继承：** 16项全部继续G229_HOLD；无B9项。本批86/85/79逐项字段为空，不套用全局统计；不解除、不重判任何第三步限制。第三步仍NOT_READY / STOPPED_NOT_READY_CURRENT_SOURCE_SET_EXHAUSTED。
- **权威依据：** B3 V1.39 §11.2/§11.4.4/§11.5.4/§11.9；MOHEN_PRODUCT_EXPERIENCE_CONTRACT；EXPERIENCE_CONTRACT；API_TOOL_CONTRACT；KALC §10/§16；DATA_CONTRACT；MHKA-02/03/04；G-05 ContextEnvelope/TaskReceipt/ReturnAnchor。R4仅按AUTHORITY_INDEX §1.1任务级Owner例外作为屏幕级布局/交互基线，不恢复为独立业务权威。
- **七类最终分类：** 1设计依据完整3项（MOH-001/003/004）；2设计依据缺项0项；3设计依据冲突0项；4设计依据部分覆盖4项（MOH-005/007、XWK-003/007）；5工程实现缺陷但设计依据完整9项（AST六类资产、XWK-001/002/006）；6生产证据HOLD暂不能完成判定0项；7证据不足待核实0项。合计16项，逐项主分类互斥，设计状态与工程状态分轴记录。
- **设计补充：** MOH-005补充静音/声音/提示偏好模型；MOH-007补充ContextSummary内容/版本/来源证据/用户确认纠正；XWK-003补充HOME→Studio专属交接边；XWK-007补充Studio→Personal Space资产映射与交接边。AST-003/005/006/007/008/010六类资产均由KALC 13资产类型合同完整覆盖，不得重复设计。
- **跨面边界：** XWK-006按B3 C-04经Studio→Admin正式发布→WATCH消费；禁止Studio草稿直接进入WATCH。C-01 HOME→EXP、C-02 HOME→WATCH有完整设计；HOME→Studio与Studio→Personal当前无专属连接边。
- **当前工程基线：** 第二步V5.04逐项FE/BE/DATA/E2E源码证据作为当前代码审计输入；能力清单/工程审计基线a27858620a269b2beaee1b859afd71dbcfddf04d至本轮审查HEAD 443e8905ebb7f12a6e952212a5796bc28d942c91的比较共165个变更文件，未发现apps/supabase/packages/数据库迁移/Vercel配置变更。16项E2E仍均为无法验证；不推断生产PASS或未实现。
- **正式成果：** 16项逐项矩阵V1.0、B3设计依据反向审查报告V1.0、执行方内部复核报告V1.0；308项统一承接矩阵中16行完成B3分类/证据/状态回写。I-1/I-2/I-3累计完成97项，第四步未分类剩余98项，全部II类。
- **Owner产品方向事项：** 后续设计补充需明确静音/提示偏好粒度、情境摘要是否支持用户确认/纠正、HOME→Studio允许携带的主题/对象范围、Studio→Personal可保存资产类型及引用/复制规则；本批技术分类不等待这些决定，执行方不代选。
- **复核与验收：** 执行方逐项初审及第二轮内部复核完成；指定正式独立Reviewer签署仍PENDING，第四步Owner验收仍PENDING。内部二次复核不得代替正式Reviewer签署或Owner验收。
- **安全与阶段边界：** 未修改B3正文、应用代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、Vercel配置或部署；未执行Production写入、权限变更、付费服务或HOLD解除。第五步继续MAB_STEP5_PAUSED_BY_OWNER。
- **下一动作：** 按既有授权继续II-1（第三步86项验证交叉子集，共35项），不要求Owner重复授权；I-3执行方技术审查完成不等于第四步整体验收完成，也不授权第五步。


### 18.10.50｜II-1批次35项第三步86项验证交叉能力的B3设计依据反向审查、内部复核与成果回写（2026-12-16）

- **任务授权与承接：** 承接§18.10.46—§18.10.49，按Owner既有授权继续II-1；不重新规划第四步、不重复第二步/第三步已完成工作、不新增阶段或改变I/II/III承接规则。
- **唯一范围：** 第三步86项验证交叉子集35项，涉及EXP/PER/STD/ADM/MOH/GAT/AST/XWK八个领域；35个唯一能力ID，无遗漏、无重复，全部为第四步II类未分类能力；无既有第四步分类冲突项混入。
- **第三步86状态继承：** 14项PASS、20项NOT_VERIFIED、1项HOLD（PER-023）。14项PASS只对原观察对象/接口/主体/时间点成立，不外推为全量不变式；20项NOT_VERIFIED保持原状态；PER-023 HOLD因生产写入/对象所有者身份/单独授权边界而保持。不得重复第三步验证。
- **第三步G229状态继承：** 35/35全部G_HOLD_RETAINED，解除0。86状态与G229资格/关系状态是独立维度；PASS不得解除G229。无B9项；86/85/79其他逐项状态按原矩阵继承。
- **第二步工程证据：** 第二步工程审计矩阵V5.04逐项FE/BE/DATA/E2E源码证据作为原始工程差异；35项第二步E2E均无法验证。FE为34项部分/1项已实现；BE为31项部分/4项已实现；DATA为28项部分/7项已实现。PER-001的FE/BE/DATA均有实现证据，不因E2E未验证推断未实现。
- **权威依据：** B3 V1.39 §11.2/§11.4/§11.5/§11.6/§11.7/§11.9；MOHEN_PRODUCT_EXPERIENCE_CONTRACT；EXPERIENCE_CONTRACT；AGENT_CONTRACT；AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT；API_TOOL_CONTRACT；SECURITY_ACCESS_CONTRACT；PERSISTENCE_BINDING_CONTRACT；KALC；H1/H2/H3；Admin屏幕级施工图补充；G0-G5 Machine Gate Contract（路径文件名V3.0、正文V3.1，按正文V3.1使用）。
- **七类最终分类：** 1设计依据完整1项（PER-001）；2设计依据缺项0项；3设计依据冲突0项；4设计依据部分覆盖4项（MOH-002/015/017、PER-023）；5工程实现缺陷但设计依据完整30项；6生产证据HOLD暂不能完成判定0项；7证据不足待核实0项。合计35项，逐项主分类互斥，设计状态与工程状态分轴记录。
- **设计补充：** MOH-002/015/017共用一份GlobalMoHen Conversation/Signal合同，补充ConversationSession/Message持久化、UserSignal/AgentSignal/SystemSignal来源/可信级别/审计、历史读取/保留/删除/跨面连续性；PER-023补充统一个人数据删除请求、范围预览、跨对象关系清理/级联、匿名化/保留例外和完成回执。B3 §11.7.11.5引用的全量个人数据删除独立合同在当前权威索引/仓库未定位；不得以一般Persistence删除策略代替。
- **GAT-007专项判定：** G0-G5正文V3.1已定义独立Reviewer身份、资格决定和角色分离；Admin补充定义独立专业审核队列和DecisionPanel；设计完整。第三步NOT_VERIFIED源于Production记录未暴露独立Reviewer身份、QA账号兼任Operator/Reviewer、Gate审计为machine signer，属于生产身份/证据问题，不是设计缺失。Human_Review_Deliverable_Contract为DESIGN_TARGET_NOT_APPLIED，不作为现行设计依据。
- **权威版本核对：** G0-G5合同路径文件名V3.0、正文V3.1；未发现V3.1替代文件，按B3引用的唯一文件及正文V3.1使用；AUTHORITY_INDEX新增定位说明。该文件名/正文版本差异不授权改名或修改合同正文。
- **正式成果：** 35项逐项矩阵V1.0、B3设计依据反向审查报告V1.0、执行方内部复核报告V1.0；308项统一承接矩阵中35行完成B3分类/证据/状态回写。I-1/I-2/I-3/II-1累计完成132项；第四步未分类剩余63项，全部II-2。
- **复核与验收：** 执行方逐项初审及第二轮内部复核完成；指定正式独立Reviewer签署仍PENDING，第四步Owner验收仍PENDING。内部二次复核不得代替正式Reviewer签署或Owner验收。
- **安全与阶段边界：** 未修改B3正文、应用代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、Vercel配置或部署；未执行Production测试/写入、数据删除、权限变更、付费服务或HOLD解除。第五步继续MAB_STEP5_PAUSED_BY_OWNER。
- **下一动作：** 按既有授权继续II-2（第三步85项历史触发交叉子集，共63项），不要求Owner重复授权；II-1执行方技术审查完成不等于第四步整体验收完成，也不授权第五步。


### 18.10.51｜II-2批次63项第三步85历史触发交叉能力的B3设计依据反向审查、内部复核与成果回写（2026-12-16）

- **授权承接：** 按既有Owner授权继续II-2；不新增阶段，不改变第四步范围/分类口径，不重做第二步308项或第三步85项历史触发判定，不重审此前132项。
- **唯一范围：** 63项固定ID：GL-002、GL-010、GL-011、GL-012、GL-015、HOM-007、HOM-008、HOM-010、HOM-012、HOM-013、HOM-015、EXP-006、WAT-014、WAT-015、WAT-016、WAT-020、PER-008、PER-010、PER-011、PER-018、STD-001、STD-002、STD-006、STD-B01、STD-B02、STD-B03、STD-B04、STD-B05、STD-B06、STD-R01、STD-R02、STD-R03、STD-R04、STD-R06、STD-R07、STD-R08、STD-R09、STD-R10、STD-R11、STD-R12、STD-R13、STD-R14、STD-I09、STD-C09、STD-C13、STD-D08、STD-R15、STD-R16、ADM-001、ADM-002、ADM-003、ADM-010、ADM-022、ADM-023、ADM-032、MOH-016、MOH-020、AST-001、AST-013、AST-014、XWK-008、XWK-009、XWK-011；63个唯一能力ID，无遗漏、无重复、无范围外条目。
- **第二步证据继承：** 63项FE/BE/DATA/E2E原始状态与证据逐项回填。FE：8已实现/53部分实现/2未实现；BE：16已实现/46部分实现/1未实现；DATA：15已实现/47部分实现/1无法验证；E2E：63无法验证。总体判断63项均为部分实现。E2E无法验证不等于工程完全未实现。
- **第三步证据继承：** 63/63历史触发状态NOT_VERIFIED；0确认触发、0确认未触发。60项G229_HOLD_RETAINED，解除0；STD-D08/XWK-008/XWK-009三项B类关系范围级HOLD，解除0。63项均不属于86项验证子集。不得修改第三步任何状态。
- **B3审查重点：** 逐项对照B3 V1.39 §11.2—§11.9、§13及Product Experience、Security、API、Persistence、Agent、Agent Professional Capabilities、Data、KALC等合同；具体章节、行定位和逐项工程证据见II-2矩阵。
- **七类分类：** 设计依据完整5项（STD-001/002/C13、ADM-010/023）；设计依据缺项0；设计依据冲突0；设计依据部分覆盖7项（HOM-007/008、STD-C09/D08、WAT-020、MOH-016/020）；工程实现缺陷但设计依据完整51项；生产证据HOLD暂不能判定0；证据不足待核实0。合计63项，互斥。
- **设计补充：** HOM-007上下文推荐语义；HOM-008可信位置与历史关联规则；STD-C09修改影响范围/可撤销状态；STD-D08交付后继续研究；WAT-020媒资不可用时的替代媒介降级；MOH-016提示偏好持久化；MOH-020全局建议决策状态及审计。
- **工程整改：** 51项B3依据完整，但FE/BE/DATA至少一层存在第二步原始差异；逐项见工程整改清单。5项FE/BE/DATA均有实现证据，E2E无法验证不单独构成工程缺陷。
- **HOLD与待核实：** 类别6为0、类别7为0；85触发NOT_VERIFIED、60项G229及3项B类关系HOLD全部保留。其状态与B3设计分类分轴。
- **正式成果：** 逐项矩阵、正式审查报告、内部复核报告、设计补充清单、工程整改清单、HOLD保留清单、证据不足清单、七类统计清单及统一承接矩阵V0.2全部回写。
- **第四步整体：** I-1/I-2/I-3/II-1/II-2共195项新增分类全部完成；连同既有107项分类与6项交叉确认项，308项能力级分类覆盖完整，未分类0项。新增195项累计七类统计16/0/0/25/154/0/0。
- **复核与验收：** 执行方第二轮复核COMPLETE；正式独立Reviewer签署PENDING；第四步Owner验收PENDING。不得代签。
- **安全与阶段边界：** 未修改B3正文、应用代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、Production数据或部署；未解除HOLD。第三步NOT_READY保持。第五步继续 `MAB_STEP5_PAUSED_BY_OWNER`。
- **下一动作：** II-2为第四步最后一个能力级B3分类批次，无下一批能力ID。下一步仅为正式独立Reviewer对全部第四步成果签署、Owner验收及第三步未决状态影响审阅；不得因此启动第五步。


### 18.10.52｜第四步308项能力级B3设计依据整体正式收口、独立复核与Owner验收准备（2026-12-16）

- **正式授权：** Owner于2026-12-16授权执行《MAB第四步308项能力级B3设计依据整体独立复核、第三步遗留影响评估与Owner正式验收准备》。本节只记录本次整体收口，不增加能力级审查批次，不重新拆分I-1/I-2/I-3/II-1/II-2。
- **唯一总账：** `tasks/results/MAB/MAB_第二步—第三步—第四步完整承接关系矩阵_20261216_V0.3.csv`，308行/66列/308唯一ID，Blob `370b7492cb5dc48083842ee63c171d9ddffce3b2`。V0.2保留为历史基线，Blob `2298d5eb05beb37275b5a2e63ee35d4f9b410442`。V0.3新增最终七类分类、分类来源和逐项来源定位三个字段。
- **308项归并：** 107项既有成果、6项冲突交叉复核、五批195项新增分类，合计308项。五批分别42/39/16/35/63，ID互斥、无遗漏、无范围外项目；与第二步308项母集完全一致。第二步I类137项直接进入第四步、II类171项先经第三步再进入第四步，原路径不变。
- **最终七类统计：** 第1类设计依据完整36；第2类设计依据缺项3；第3类设计依据冲突0；第4类设计依据部分覆盖45；第5类工程实现缺陷但设计依据完整170；第6类生产证据HOLD暂不能判定14；第7类证据不足待核实40；合计308。195项新增分类为16/0/0/25/154/0/0；107项继承（含KNO-008纠正）为20/3/0/18/12/14/40；6项冲突交叉复核为0/0/0/2/4/0/0。
- **继承成果定点纠正：** KNO-008原第2类结论形成于B3补充前；B3 V1.39 §19.2已补齐L7参与记录的对象、同意、权利、Reviewer项目授权、撤回传播、API、持久化及验收合同。当前实现仍有明确工程差异，故由第2类定点纠正为第5类。未修改B3正文、代码或生产数据。
- **内部复核：** 五批逐项审查与执行方内部第二轮复核全部完成；本轮对308项母集、五批回写、七类统计、来源定位、第三步状态、40项Mapping正反向关系进行整体交叉复核。结论为数据与分类一致性PASS_WITH_LIMITATIONS；该复核不是组织指定的正式独立Reviewer签署。
- **B3/专业合同重点：** 按五批矩阵的B3 V1.39 §11.2—§11.9、§13及MHKA/KALC/UX/Experience/API/Data/Security/Persistence/H1-H3等专业合同定位，重点复核Studio委托—研究—认识—创作—交付、Personal授权/保存/恢复/导出/删除、全局MoHen提示/会话/历史、WATCH Revision/PublishedPointer/跨面交接。45项部分覆盖保留缺失边界，不以工程未实现反推设计缺失。
- **第三步影响：** 86项最终状态40 PASS、41 NOT_VERIFIED、5 HOLD；85项历史触发85 NOT_VERIFIED；79项B/C/D/E=9/10/13/47，其中D13由第四步确认，B9关系未建立，C10历史SEC别名缺原件，E47关系确认但Production证据HOLD；229项G_HOLD全部保留；11/11领域审查状态AUDIT_COMPLETE_WITH_HOLDS；13项本地只读补证有效新证据0；40项Mapping为15已建立/25未建立、119条关系边、114组唯一关系对、60项能力已关联、248项无可验证Mapping。第三步NOT_READY和STOPPED_NOT_READY_CURRENT_SOURCE_SET_EXHAUSTED状态不变。
- **正式成果：** 
  1. `tasks/results/MAB/MAB_第四步308项能力级B3设计依据整体复核基线及一致性报告_20261216_V0.1.md`
  2. `tasks/results/MAB/MAB_第四步308项能力级B3设计依据整体独立复核报告_20261216_V0.1.md`
  3. `tasks/results/MAB/MAB_第三步遗留问题对第四步验收及第五步启动影响评估报告_20261216_V0.1.md`
  4. `tasks/results/MAB/MAB_第四步Owner正式验收报告_20261216_V0.1.md`
  5. `tasks/results/MAB/MAB_第四步整体复核差异及定点纠正记录_20261216_V0.1.md`
  6. `tasks/results/MAB/MAB_第四步正式Reviewer签署及Owner验收待办清单_20261216_V0.1.md`
- **第四步项目级Reviewer：** 根据Owner后续正式裁决，取消本次MAB第四步审查成果的外部独立Reviewer签署门槛；不得再要求组织指定Reviewer、临时账户/权限、外部逐项复核或签署回执。ChatGPT技术自检/交叉复核如实记录，不包装成另一主体的独立签署。
- **Owner验收：** 验收材料已形成；第四步正式验收由Owner直接作出，不以项目级外部Reviewer签署为前置。Owner验收仍PENDING，未代Owner签收。ADM-020、PER-022、MOH-005、MOH-007、XWK-003、XWK-007、MOH-002/015/017、PER-023等产品政策按Owner验收报告记录；不把推荐方案视为已批准。
- **第五步：** 继续`MAB_STEP5_PAUSED_BY_OWNER`。第三步NOT_READY、所有HOLD、未建立Mapping关系及产品政策问题均不得被第四步分类完成自动解除。第五步恢复仍须Owner另行授权。
- **安全边界：** 本次只读核验和文档回写；未修改应用代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、Vercel生产配置；未执行Production写入、删除、权限变更、部署或付费服务。
- **下一项唯一任务：** ChatGPT完成定点技术自检、限制披露和文档一致性回读后，向Owner提交验收摘要；由Owner直接决定第四步是否验收。第五步继续暂停。


### 18.10.53｜Owner八项产品决策及岗位—权责—账户治理机制正式裁决（2026-12-16）

- **Owner正式决策：** Owner已接受八项产品建议，并形成专项裁决文件 `tasks/results/MAB/MAB_Owner专项产品决策与岗位权责账户治理机制裁决_20261216_V0.1.md`（决策ID：MAB-OWNER-PD-20261216-01）。
- **八项决策：** ADM-020 ProductLevel分级审批责任；PER-022个人数据分层导出（ZIP，内部按类型使用Markdown/JSON/CSV及合法原始文件，默认下载有效期7天并可提前撤销）；MOH-005账户默认+工作面/会话覆盖+提示类型控制；MOH-007情境摘要推断/用户确认/用户纠正分层及作用范围；XWK-003 HOME发现后经用户确认创建Studio Project/Brief并携带明确对象、来源、Revision和用户选择的关联对象；XWK-007 Studio→Personal默认引用、明确复制、私有收藏独立；MOH-002/015/017统一Agent身份、独立会话、授权式上下文共享；PER-023用户删除权、关系清理、备份受控清除及最小必要审计例外。
- **身份治理模型：** 正式采用岗位（Position）—权责（Authority）—账户（Account）三层分离；岗位数量、层级和权责由组织管理需要配置；账户可兼任多个岗位。ProductLevel、Project Membership、岗位任职、权责授予和账户身份不得混为一谈。
- **审批去重：** 同一账户在可合并的普通层级审批链中重复出现时，自动跳过其重复低级审批节点，在该账户覆盖的最高适用岗位权责节点完成一次审批；完整保留原始审批链、跳过节点、原因、实际岗位/账户、权责版本和审批结果。不同性质的独立Reviewer、专业Gate及法定/合规独立控制不得因去重而合并。
- **当前账户：** 当前项目只有Owner本人及其一个实际账户，该账户定义为Owner账户，可兼任Owner明确授予的其他岗位；不虚构其他自然人或账户。
- **独立Reviewer边界：** Owner本人或其控制的第二账户不构成独立Reviewer；MoHen Agent和执行方内部复核不得代签。G0—G5专业Gate Reviewer独立签发要求继续有效。MAB第四步项目级Reviewer门槛的后续调整见§18.10.54及Owner专项裁决第8节。
- **当前阶段影响：** 本决策作为第四步后续设计补充与工程合同修订的Owner输入；八项产品决策不改变308项分类、第三步NOT_READY/HOLD及第五步暂停状态。第四步项目级Reviewer与验收安排以Owner后续裁决§18.10.54为准。
- **读取路线：** 后续涉及上述八项能力、岗位权责账户模型、审批去重、专业Gate Reviewer独立性或跨工作面授权的任务，必须读取AUTHORITY_INDEX §1.39、§1.40及专项裁决全文。
- **计划版本：** 本节归档Owner产品与治理决策；第四步项目级Reviewer门槛后续调整见§18.10.54；PLAN当前版本V3.44。


### 18.10.54｜Owner裁决：MAB第四步项目级Reviewer门槛调整及G0—G5专业Gate独立性保护（2026-12-16）

- **正式Owner裁决：** Owner明确不赞同将MAB第四步审查成果Reviewer复杂化。研究阶段按现有实际协作结构执行：ChatGPT负责技术研究、证据核验、交叉复核、技术自检及限制披露；Owner负责产品方向决策和第四步最终验收。
- **取消范围：** 取消MAB第四步308项设计依据分类与整体复核成果的外部独立Reviewer签署作为项目级验收前置条件。不得建立临时外部Reviewer任职/授权、临时账户、只读权限、利益冲突登记、逐项外部复审、签署回执或撤权机制；不得要求外部人员重新审查308项。
- **技术责任：** ChatGPT对现有308项矩阵、107项继承、6项冲突复核、五批195项、B3条款与专业合同对应关系、第三步限制及统计一致性负责定点自检和交叉验证。自检结果必须如实标注为ChatGPT执行的技术自检/交叉复核，不得声称由另一主体独立签署，也不得伪造FORMAL_INDEPENDENT_REVIEWER_PASS。
- **Owner责任：** 产品方向问题由Owner决定；第四步整体成果由Owner直接验收。Owner验收仍须形成明确结论与限制接受记录，不能由ChatGPT代签或自动判定完成。
- **G0—G5严格不变：** 本裁决只调整MAB第四步项目级审查成果的验收安排，不修改G0—G5专业Gate架构。Producer候选提交、独立Gate Reviewer资格审查与签发、Agent边界、Owner治理职责、资格状态和消费者Guard继续按specs/data-production/gates/G0-G5_MACHINE_GATE_CONTRACT_V3.0.md正文V3.1及适用专业合同执行。不得由Owner、Producer、Agent、ChatGPT技术自检或执行方内部复核代替独立Gate Reviewer签发。
- **既有成果处理：** 308项最终分类36/3/0/45/170/14/40、107项继承、6项冲突交叉复核、五批195项、执行方第二轮复核、整体一致性PASS_WITH_LIMITATIONS及所有第三步HOLD/NOT_VERIFIED均保留；本裁决不改变其事实或证据等级。
- **阶段状态：** 第四步Owner正式验收PENDING，待Owner作出决定；第三步仍NOT_READY / STOPPED_NOT_READY_CURRENT_SOURCE_SET_EXHAUSTED；第五步继续MAB_STEP5_PAUSED_BY_OWNER，本裁决不构成第五步恢复授权。
- **工程边界：** 本裁决及本轮同步仅涉及治理文档，不授权代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、Vercel配置或部署变更，不解除任何HOLD。


### 18.10.55｜MAB第四步最终技术自检、遗留限制同步与Owner正式验收准备（2026-12-16）

- **任务授权：** 依Owner 2026-12-16正式指令，对第四步既有成果执行最终技术自检、交叉一致性核验、重点B3设计依据覆盖检查、遗留限制确认和必要文档定点纠正；不重新启动308项审查、不重复五批工作、不建立项目级外部Reviewer机制、不启动第五步。
- **权威基线：** main HEAD起始为`057300976fb0b1a664af6104a296f2056b6bc924`；PLAN V3.44、AUTHORITY_INDEX §1.40、统一矩阵V0.3及Owner专项产品决策文件按main读取。CURRENT核验HEAD为`c78a005c76f648991a28772d38e9c0d4b6d473b1`；其后提交`0573009`仅修改CURRENT核验指针，没有影响状态的新事实，CURRENT仍有效。
- **308项机器复算：** V0.3矩阵308行、308唯一能力ID、66列；最终分类36/3/0/45/170/14/40；308/308分类、分类依据和来源定位均非空；未分类0。第二步I/II承接路径137/171。
- **归并复核：** 107项继承分类20/3/0/18/12/14/40；KNO-008第2类→第5类定点纠正维持；六项冲突维持ADM-012/WAT-011第4类、ADM-031/XWK-015/XWK-017/XWK-020第5类；五批42/39/16/35/63合计195，互斥且与统一矩阵一致，新增分类16/0/0/25/154/0/0。
- **B3覆盖自检：** Studio、Personal、全局MoHen、WATCH、HOME/EXP、Admin均有可定位的B3与专业合同设计依据；但第2类3项（KNO-006/007/025）及第4类45项仍是明确设计补充输入，不得宣称全部覆盖。第5类170项保持工程差异；第6/7类54项保持证据限制。Owner已接受的八项产品政策及岗位—权责—账户机制不再是产品待决事项，但尚未全部转译为B3/专业合同详细规则，不能写成设计/工程已完成。
- **第三步边界：** 86项40 PASS/41 NOT_VERIFIED/5 HOLD；85项全部NOT_VERIFIED；79项B/C/D/E=9/10/13/47；229项G_HOLD全部保留；11/11领域AUDIT_COMPLETE_WITH_HOLDS；13项本地只读补证新增有效证据0。第三步NOT_READY / STOPPED_NOT_READY_CURRENT_SOURCE_SET_EXHAUSTED不变。
- **Mapping：** 40项中15已建立、25未建立；119条类型化关系边、114组唯一关系对；60项能力至少关联一条已建立关系、248项能力无可验证Mapping。未建立不等于无依赖，不自动构成设计缺项。
- **专业Gate：** G0—G5合同正文V3.1及独立资格、签发、Producer/Agent/Owner边界完全不变。第四步项目级外部Reviewer签署已由Owner取消，不得再作为第四步验收阻断项；ChatGPT技术自检不得冒充独立签署。
- **定点文档纠正：** 更新第四步整体技术自检报告（沿用原文件路径）、Owner正式验收报告和第三步影响评估报告；将Owner已接受的八项产品政策从“待决”改为“已裁决、详细设计转译尚待后续授权”，并删除外部Reviewer作为项目级验收/第五步恢复前置条件的旧表述。未改变308项分类、B3正文、G0—G5合同或任何第三步状态。
- **最终结论：** `READY_WITH_OWNER_DECISIONS`。ChatGPT技术自检完成，没有尚未解决且必须阻断第四步分类验收的技术错误；Owner须明确接受第2/4类48项设计补充输入、第5类170项工程差异、第6/7类54项证据限制、第三步NOT_READY及全部HOLD/NOT_VERIFIED，并作出正式验收决定。
- **第五步：** 继续`MAB_STEP5_PAUSED_BY_OWNER`，不自动启动。后续任何设计转译、工程整改、生产验证或部署均须遵循既有范围和Owner另行授权。
- **安全边界：** 本轮仅读取GitHub权威文件并回写治理/审查文档；未修改B3正文、应用代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、Vercel配置或部署；未解除任何HOLD。


### 18.10.56｜MAB第五步启动准备：308项能力分类处理原则、任务标准与施工计划定向修订（2026-12-16）

- **任务授权：** 依据Owner 2026-12-16正式指令，完成308项七类分类处理原则、第五步任务范围/工作主线/执行标准/验收机制、逐项策略总表及本PLAN定向修订。本任务是第五步启动准备，不是第五步正式施工授权。
- **起始权威：** 本轮从GitHub main重新读取AGENTS、CURRENT、PLAN V3.45、AUTHORITY_INDEX §1.41、TASK_EXECUTION_PROTOCOL、OWNERSHIP_MAP、progress当前记录、统一矩阵V0.3、第二步工程审计矩阵V5.04、B3 V1.39、五批B3能力级审查矩阵、第五批C/第二批A/B/六项分类冲突报告及原第五步20项KNO准备报告。
- **唯一权威分工：** PLAN仍是唯一施工计划；统一矩阵V0.3仍是308项能力母集和分类证据唯一输入；B3 V1.39仍是唯一正式设计依据回写位置；本次新增《MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md》是分类处理和验收标准，不是第二施工计划；《MAB_308项能力最终处置策略总表_20261216_V0.2.csv》是唯一逐项执行策略登记，不另建能力母集或平行分类矩阵。
- **最终分类基线：** 308行/308唯一ID/66列；第1—7类为36/3/0/45/170/14/40，合计308；每项主分类唯一。分类、设计依据、工程状态、生产状态和Mapping关系分开记录。第3类当前0项，不人为制造冲突。
- **七类处理规则：** 第1类保留B3并继承工程/生产状态，不重复补图；第2类补足具体设计缺项并回写唯一B3；第3类只在出现真实冲突证据时按变更控制；第4类逐项区分已覆盖/缺失，先回读既有B3避免重复补图；第5类以完整B3为工程整改基准，不重归设计缺项；第6类保持生产证据HOLD，只定义真实生产补证和解锁条件；第7类按设计依据、Mapping、工程证据、生产证据、历史触发和时间边界区分缺口，保持待定，不强行消除。
- **原20项KNO校准：** 原20项范围不再构成第五步全范围。KNO-001—005、008—009、011—019共16项为第1类，继承既有B3，不重复补图；KNO-006、007、025共3项为第2类，进入主线A；KNO-021为第4类，进入主线A但须按具体缺项施工；KNO-020不属于原20项，为第5类工程缺陷，进入主线B。旧20项依赖顺序只保留历史，不作为全平台施工顺序。
- **主线A｜设计依据补充：** 覆盖第2类3项和第4类45项，共48项。已形成逐项策略；其中28项第4类有明确缺项，可进入设计任务拆解；7项DLG能力须先按D00—D05阶段拆分具体对象/字段/输入输出/责任/Receipt/失败回退；10项ADM-004/005/006/008、STD-C07、STD-D01/D06/D07、STD-007/009缺少足够的能力级B3已覆盖/缺失边界，必须先回读B3和专业合同，不得凭工程状态推定设计缺项。完成后唯一B3补图、专业合同/M5连续性核对、独立复核和设计验收。
- **主线B｜工程整改要求：** 覆盖第5类170项。策略总表已继承第二步V5.04 FE/BE/DATA/E2E证据及差异。170项E2E全部无法验证；FE为150部分实现/15未实现/5已实现；BE为134部分实现/16未实现/19已实现/1不适用；DATA为125部分实现/12未实现/26已实现/4不适用/1无法验证/2实现异常；总判断157部分实现/11未实现/2实现异常。不得把E2E无法验证解释为未实现。代码定位成熟度：49项仓库路径级、81项模块/符号级、40项缺少直接代码路径；后121项须在整改准入前补齐路径级定位，不能可靠定位的层次转待补证。本阶段只形成整改要求和验收标准，不修改应用代码或数据库。
- **主线C｜证据受限解决途径：** 覆盖第6类14项和第7类40项，共54项。14项生产HOLD继续保持；40项待核实继续保持，其中20项须能力级设计依据核查、9项历史触发状态未核实、7项生产证据未完成、4项保留未来触发时间边界。每项明确缺失证据、获取路径、核验责任、解除条件、失败处置和重启条件；不得以Demo、模拟数据、代码存在或候选数据库代替生产证据。
- **308项策略总表：** 新增唯一位置 `tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，308行/308唯一ID/32列。字段包括最终分类、分类依据/来源、B3与专业合同、FE/BE/DATA/E2E、生产证据、既有成果、问题、策略、具体任务、依赖、主线、验收条件/证据、限制、Owner边界、证据谱系、策略成熟度、代码路径状态及证据缺口类型。其成熟度分布：36继承；3第2类设计任务拆解；28第4类缺项任务拆解；7项DLG阶段级缺口拆分；10项B3来源核查；170项工程差异登记（其中121项代码路径需补齐）；14项保持HOLD；40项保持待核实。
- **执行/验收标准：** 设计补充必须有B3唯一条款、明确缺项、专业合同/M5连续性、对象/状态/API/持久化/权限/失败恢复和可验收行为；工程整改要求必须有B3基准、FE/BE/DATA差异、代码/API/Schema定位、依赖、目标、完成标准和验收方法；证据受限事项必须有真实来源、主体/对象/Revision、请求/Runtime/Receipt/持久化/终态证据、责任核验和解除/重启条件；308项策略表必须保持308唯一ID、分类数量、来源定位、主线/依赖/验收字段完整且与分类一致。
- **跨能力与专业合同：** Mapping边和依赖按原始证据记录，区分主责/直接覆盖/依赖/交叉影响/交接/资格关系；跨能力缺陷不重复计数；B3变更核对MHKA、专业合同、M5/D-L-G、权限、持久化和工作面交接。任何未建立Mapping不等于无依赖。
- **Gate与Reviewer边界：** G0—G5专业Gate及独立Reviewer制度保持原样，按G0-G5_MACHINE_GATE_CONTRACT正文V3.1执行；Owner已取消的第四步项目级外部Reviewer门槛不得恢复；ChatGPT技术自检不得冒充专业Gate Reviewer或独立签署。Owner已接受的八项产品政策和岗位—权责—账户机制按MAB-OWNER-PD-20261216-01转译，不重复提交已裁决事项。
- **当前准入判断：** 分类处理原则已建立；第五步范围已覆盖308项；三条主线执行/验收标准已建立；308项策略总表已建立但尚未达到全量施工准入成熟度。当前启动阻断项：第4类17项能力级B3来源核查；第5类121项代码路径定位；策略总表后续逐项一致性/交叉关系复核；Owner对准备成果的审阅；第四步正式验收等现行前置条件须按既有PLAN处理，不得静默豁免。
- **正式启动边界：** 当前保持 `MAB_STEP5_PAUSED_BY_OWNER`。本次完成不自动恢复第五步。所有准备阻断项完成并回写后，另向Owner提交启动准备摘要；只有Owner另行书面授权后才可正式启动第五步。
- **安全边界：** 本轮仅读取/修订治理和任务文件；未修改应用代码、数据库Schema/Migration/RLS/GRANT/函数、Storage、生产数据、Runtime、Vercel配置或部署；未执行生产写入/恢复/发布/撤回/权限变更；未派发本地施工。



### 18.10.57｜MAB第五步最终目标校准：以308项全平台能力实际建成为交付结果（2026-12-16）

- **任务授权与性质：** 承接Owner本轮“按308项全平台能力实际建成为目标，定向修订PLAN V3.47并完成技术自检”的授权。本节只校准第五步目标、施工路径、完成定义、逐项状态和整体准出；不启动第五步正式施工，不执行第4类17项B3来源核查、不执行第5类121项代码定位，不修改应用代码/数据库/生产系统。
- **准出条款优先级：** 本节是第五步整体准出的最终定义；PLAN既有§8.2及§18.10.56中较早的准备阶段/策略成熟度表述，均须与本节合并解释。若旧表述被理解为仅完成设计补充、整改要求或补证路径即可准出，以本节“308项能力逐项实际完成、集成和验收”为准；不得降低308项能力完成门槛。\n- **目标裁定：** 第五步的最终交付不是308份任务记录、308条策略或48项设计补充，而是**依据既定产品设计与专业合同，逐项建成并验收308项全平台能力**。分类、策略表、设计补充、整改要求和证据处理都是达成该目标的手段。能力ID是唯一施工对象；不得以文档数量、任务关闭数量、代码提交数量或测试定义数量代替能力完成数量。
- **范围与分类冻结：** 继续以统一承接矩阵V0.3为308项能力母集，以最终七类36/3/0/45/170/14/40为本轮执行分类，以B3 V1.39为唯一正式设计依据，以策略总表V0.2为唯一逐项策略登记。保留A设计依据补充48项、B工程缺陷170项、C证据受限54项三条主线。不得重新审查或重算既有分类，不新增/删除/拆分能力ID；只有新原始证据确实改变分类时，才按变更控制逐项记录旧值、新值、证据、影响和批准。
- **能力完成的统一定义：** 单项能力只有在其适用设计要求已明确、适用工程层已真实实现并接通、数据/身份/权限/状态/版本/幂等/异常恢复符合合同、与上下游能力集成成功、适用验收用例通过、必要的真实业务场景证据合格、遗留限制已披露且不违反准出要求时，才可标记为CAPABILITY_COMPLETE。仅有设计文件、代码/Schema存在、静态页面、Demo、测试定义、任务记录、部署READY或执行方自报均不构成能力完成。
- **设计、工程、集成、业务、生产证据分轴：** 每项能力必须分别记录设计依据状态、FE/BE/DATA及其他适用工程实现状态、接口/数据/权限集成状态、端到端业务验收状态、真实生产证据状态和最终能力状态。不得把设计PASS推成工程PASS；不得把工程测试PASS推成生产PASS；不得把生产证据HOLD推成设计缺项；不得把E2E无法验证推成未实现。生产证据状态与能力实现状态分开记录；是否需要生产验证由原始判据和能力使用性质决定。
- **七类完整施工路径：**
  1. **第1类36项｜设计完整：** 继承B3和专业合同，不重复补图；逐项核实FE/BE/DATA现状、数据持久化、身份权限、状态/版本/恢复、上下游关系和实际使用闭环；对已有实现进行适用验收，对缺陷按证据转入工程整改；设计完整本身不等于能力完成。
  2. **第2类3项｜设计缺项：** 明确具体缺失行为/对象/字段/流程/状态/API/权限/持久化/失败恢复及验收要求；唯一回写B3并完成专业合同一致性复核；随后进入工程实现、集成测试和适用真实业务验收。补图完成不是能力完成。
  3. **第3类0项｜设计冲突：** 当前无能力。不得制造冲突；如后续出现真实冲突，先暂停受影响能力，保留双方有效依据，完成Owner/专业责任方裁决和变更控制，再按确定设计实施及验收。
  4. **第4类45项｜设计部分覆盖：** 先逐项划清已覆盖与缺失边界；仅对真实缺项补充B3，已有完整部分直接继承；补充后完成设计复核、工程实施/修复、跨能力集成和适用业务验收。17项来源核查仍是准备阻断，不因本次计划修订而视为完成。
  5. **第5类170项｜设计完整、工程有缺陷：** 不重复归类为设计缺项；按B3对FE/BE/DATA及其他适用层逐项定位差异，形成整改准入后执行真实工程整改；完成单元/API/数据库隔离/权限/状态恢复/版本/幂等/集成/E2E等适用测试，并完成业务验收。形成整改要求不等于整改完成；121项路径定位仍是准备阻断。
  6. **第6类14项｜生产证据HOLD：** 原HOLD和生产证据状态原样保留；分别核实能力的设计与工程实现状态，能独立施工的部分不得因证据HOLD而被错误忽略；受限生产事实不得伪造或降级。按真实证据、授权及原判据决定解除；未解除时能力状态不得标记为COMPLETE，除非该能力的既定完成判据明确不要求该生产证据且已有充分替代验收依据。
  7. **第7类40项｜证据不足待核实：** 不把“待核实”当作最终施工类型。逐项辨明缺口属于设计依据、Mapping、FE/BE/DATA、集成、历史触发、生产运行或未来时间边界；分别转入A设计补充、B工程整改或C证据核实路径；只有证据客观不可取得时才保持待定，并明确受影响能力、未完成状态、责任、解锁条件和重启触发。不得把无证据解释为已实现或未发生。
- **三条主线的关系：** A解决“能力应该如何工作”；B解决“系统是否按要求真实实现”；C解决“尚缺哪些事实/证据、如何核实或为何受限”。三线不是互斥能力集合：同一能力可先后或并行涉及多条主线，但308项主分类仍唯一、能力只计数一次。A完成后必须交接B；B实施中发现真实设计矛盾须回A按变更控制；C查明缺口后必须明确转A、转B、解除证据限制或保持待定，不得只形成一份补证说明即关闭能力。依赖与交接统一写入既有308项策略总表，不新建第二份能力台账。
- **实际施工要求：** Owner正式启动后，按既有准入和依赖组织实际设计转译、代码/API/Schema/权限/数据/运行实现及整改；每项变更均关联能力ID、B3条款、代码/数据定位、依赖和验收证据。任何数据库迁移、权限调整、生产数据变更、发布或部署仍须遵循各自专业授权与G0—G5门禁，不因第五步总体授权自动绕过。
- **跨能力集成与全平台验收：** 不以308项孤立单测替代平台验收。必须验证真实对象和Revision在相关工作面间连续流转、来源与返回锚点、身份/权限重验、Receipt/审计、状态与版本一致性、失败回退/恢复和跨面交接。按能力关系覆盖HOME、EXP、Studio、Admin、Personal Space、WATCH及全局MoHen；对每条适用关系验证源端产出、目标端接收、权限边界、回执及失败处理。没有真实关系证据时保持待核实，不臆造无依赖。
- **真实业务体验验收：** 以实际系统、实际服务和可追溯业务数据验证用户可完成预期任务；验证正常路径、关键异常、权限拒绝、重试/幂等、保存/恢复、版本切换和跨工作面连续性。Demo/静态原型仅可作设计参照，不可作为工程或业务验收替代。真实生产证据是否必须取得，逐项依原判据确定；需要生产证据时必须满足部署/数据库身份/主体/请求/对象Revision/Runtime或Receipt/持久化/终态可追溯要求。
- **308项逐项终态登记：** 继续使用唯一策略总表V0.2作为逐项执行登记，不新建并行矩阵。后续按统一字段增量补充/维护：设计状态、工程状态（FE/BE/DATA/其他适用层）、集成状态、业务验收状态、生产证据状态、能力最终状态、验收证据定位、未解决限制、责任/依赖和Owner结论。能力最终状态至少区分NOT_STARTED、IN_PROGRESS、BLOCKED、CAPABILITY_COMPLETE；证据状态独立使用PASS/NOT_VERIFIED/HOLD/NOT_APPLICABLE等原有语义。不得将BLOCKED、HOLD、NOT_VERIFIED或Owner接受限制改写成CAPABILITY_COMPLETE。
- **单项能力完成条件：** 设计依据及适用合同闭合；所有适用工程层实现并连接；关键数据/身份/权限/状态/版本/幂等/恢复正确；上下游关系和跨工作面交接通过；适用功能、集成及端到端验收通过；需要真实生产证据的能力取得合格证据并经责任方核验；不存在未披露的关键限制。每项能力必须有能力ID级验收记录和可追溯证据。
- **整体准出条件：** 308项逐项完成并机器核验308个唯一ID、308个CAPABILITY_COMPLETE；分类和来源未被覆盖；A/B/C涉及事项均有实际结果而非仅计划/说明；跨能力依赖及六工作面/全局MoHen相关业务链通过适用集成验收；所有适用G0—G5专业Gate及独立Reviewer责任完成；真实生产证据限制逐项披露；Owner正式审阅签收。若仍有未完成/受限能力，可提交“有条件验收”供Owner决定项目管理状态，但必须明确未完成数量及ID，不能宣称308项全平台能力已完成。
- **准备与施工边界：** 本次V3.47仅建立上述最终目标与验收标准。现有准备阻断项（第4类17项B3来源核查、第5类121项代码定位、策略总表交叉依赖/逐项验收证据复核、第四步Owner正式验收及其他PLAN前置条件）仍有效；准备任务完成不等于第五步准入通过。第五步仍为MAB_STEP5_PAUSED_BY_OWNER，须Owner另行书面授权正式施工。
- **Reviewer/Owner边界：** G0—G5专业Gate和独立Reviewer制度不变；不恢复已取消的第四步项目级外部Reviewer门槛。ChatGPT技术自检/交叉核对不冒充专业Gate Reviewer或独立签署。Owner决定产品方向、重大范围/规则变更、限制接受和正式阶段签收。
- **安全边界：** 本轮仅修订施工计划与稳定验收标准并执行文档技术自检；不修改B3、应用代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、Vercel配置或部署；不解除任何第三步HOLD/NOT_VERIFIED/G-HOLD。


### 18.10.58｜MAB第五步统一继承规则：以前四步正式成果为施工输入，禁止重复审查（2026-12-16）

- **规则性质与适用范围：** 本节是第五步A/B/C三条主线共同遵守的施工规则，与§18.10.56分类处理原则、§18.10.57最终目标及验收定义一并执行。本节不改变308项能力母集、七类分类、A/B/C主线范围、第五步准出标准及Owner授权边界。
- **总原则：** 第五步采用“前序结论继承制＋新增缺口定点处理制＋实际能力建成验收制”。前四步已经形成的有效事实、审查结论、证据、分类、设计依据定位和限制状态，均作为第五步正式施工输入；第五步不得以重新审计、重新分类、重新取证或重新制作同类成果替代实际施工。
- **第一步成果继承：** 继承项目既有治理基线、产品架构、设计权威关系、专业合同、施工规则及已确认的基础约束；不重新建立平行架构、权威文档或重复进行已完成的基础梳理。后续如确有新事实或正式决策改变基线，按既有变更控制处理。
- **第二步成果继承：** 直接继承308项工程差异审查的FE/BE/DATA/E2E状态、原始证据、代码/模块/符号定位、已确认缺陷及其限制。对已有充分定位和证据的能力，直接进入第五步相应工程施工、修复和验收；仅对施工准入确实缺少的定位或证据做定点补齐。不得重新对308项开展一轮同范围工程差异审计，不得把E2E无法验证直接解释为未实现。
- **第三步成果继承：** 直接继承生产领域审查结论、逐项PASS/NOT_VERIFIED/HOLD、历史触发状态、G类资格/关系状态、生产证据谱系、已执行的取证路径及停止/不可继续取证裁决。不得重做已完成的同源取证，不得将PASS外推到未覆盖对象，不得将NOT_VERIFIED/HOLD/G-HOLD改写为PASS或能力完成。只有出现新的、可核验且与原判据相关的证据，或取得必要授权，才按原规则定点复核状态。
- **第四步成果继承：** 直接继承308项最终七类分类36/3/0/45/170/14/40、逐项分类来源、B3 V1.39及专业合同条款定位、已确认的设计完整/缺项/部分覆盖边界、工程缺陷判断、第三步遗留影响和Owner已作出的正式产品决策。不得重新开展308项B3反向审查，不得把工程未实现反推为设计缺失，也不得把已经裁决的Owner产品政策重新作为待决事项。Owner尚未正式验收的阶段事项仍按既有准入条件处理，不因本条继承规则视为自动验收。
- **A/B/C共同执行的继承约束：**
  1. **A｜设计依据补充：** 继承第四步已确认的设计完整部分、缺项清单、部分覆盖边界和B3定位。只补确实缺失且已按准备规则完成定位的设计要求；已有完整设计直接引用和继承，不重复补图、不重新论证已确认结论。新增或修订内容按唯一B3及专业合同回写规则执行，并完成必要的一致性核对。
  2. **B｜工程实现与定点整改：** 继承第二步工程差异和第四步第5类170项结论，以及A线正式完成并生效的设计增量。直接对准已确认的FE/BE/DATA及其他适用工程缺陷实施整改；不重新审计已确认差异，不以重复制作整改清单代替代码、数据、服务和运行能力的真实修复。若施工发现新的设计矛盾，才将具体能力和证据定点转回A线按变更控制处理。
  3. **C｜证据受限处理：** 继承第三步及第四步确认的证据状态、HOLD原因、未验证事项、证据缺口和既有取证边界。仅处理尚未解决且存在新证据、新来源、新授权或明确解锁条件的事项；对已穷尽的同源取证不得重复搜索。查明后按事实转A、转B、按原判据更新证据状态，或有依据地保持受限，不得为追求清零而强行解除。
- **定点复核的准入条件：** 只有满足以下任一条件，才允许对既有结论做有限复核：出现可定位的新原始证据；发现前序成果存在具体且可证明的数据/引用/映射错误；Owner或有权专业责任方作出正式变更/复核指令；施工或验收暴露出前序结论未覆盖的真实问题。复核必须限定能力ID、原结论、触发原因、新证据、影响范围和处置结果，并保留原始历史记录；不得扩大为同领域或全308项重新审查。
- **准备任务边界：** §18.10.56/§18.10.57列出的第4类17项B3来源核查、第5类121项代码路径定位、策略总表交叉依赖与验收证据定点复核，均属于把前序成果补齐到可施工状态的有限准备工作，不代表重新审查45项、170项或308项。已达到所需成熟度的条目直接继承，不重复处理；准备任务不得擅自扩大范围。
- **唯一登记与证据谱系：** 继续使用统一承接矩阵V0.3作为308项母集/前序承接总账，使用策略总表V0.2作为唯一逐项施工策略登记，B3 V1.39及后续正式修订作为唯一设计依据位置。只对既有记录做增量更新，保留第二、三、四步来源、原始状态、第五步施工变化、验收证据和状态变更轨迹；不得新建平行台账或覆盖历史结论。
- **成果与验收导向：** 第五步每项工作都必须指向具体能力ID和实际交付结果：设计缺项被补齐并转入实施、工程缺陷被真实修复、证据限制被有依据地核实/解除或明确保持、能力完成必要的跨能力集成和真实业务验收。重复审查、重复分类、重复取证、重复写报告本身不构成施工进展或能力完成。
- **阶段与安全边界：** 本节只规定第五步正式施工时的成果继承和防重复规则，不构成第五步启动授权，不解除第三步任何HOLD/NOT_VERIFIED/G-HOLD，不改变G0—G5专业Gate，不授权应用代码、数据库、生产数据、权限、Runtime或部署变更。第五步继续保持MAB_STEP5_PAUSED_BY_OWNER，正式施工仍须Owner另行书面授权。



### 18.10.59｜Owner正式验收第四步并条件性授权启动MAB第五步（2026-12-16）

- **Owner正式验收：** Owner于2026-12-16明确指令：“正式接受第四步上述五项成果及其全部已披露限制，并对第四步作出正式验收。”该指令构成第四步正式Owner验收，不由ChatGPT代签或推定。
- **验收范围：** 接受第四步Owner正式验收报告所列五项成果及其全部已披露限制：①第2类3项＋第4类45项，共48项设计依据补充输入；②第5类170项设计依据完整但存在工程实现差异；③第6/7类54项生产证据HOLD/证据不足限制；④第三步NOT_READY及86/85/79/229项全部未决状态原样保留；⑤40项Mapping中15项已建立、25项未建立，且248项能力尚无可验证Mapping关系。
- **验收效力边界：** 第四步正式验收完成；不代表第三步转为READY/PASS，不解除任何PASS范围外推限制、NOT_VERIFIED、HOLD、G-HOLD或Mapping缺口，不代表308项能力已建成，不替代任何G0—G5专业Gate或独立Reviewer签发。
- **项目级Reviewer：** 第四步项目级外部Reviewer门槛继续按Owner既有裁决取消，不得恢复；G0—G5专业Gate及其独立Reviewer职责完全保留。
- **第五步Owner授权：** Owner已在2026-12-16明确正式授权启动“MAB第五步｜308项全平台能力实际建成、分批施工与验收”，并明确该授权仅在PLAN规定的全部强制启动前置条件满足后生效。该授权不是前置条件豁免，不自动授予数据库、Migration、RLS/GRANT、Storage、生产数据、Runtime、部署或其他受控操作权限。
- **当前执行状态：** 第四步Owner验收阻断已解除。第五步进入“正式启动准入核验/剩余准备”状态；17项B3来源核查、121项代码路径定位、策略总表施工准入字段交叉复核及其他强制前置条件仍须按§18.10.56—§18.10.58和第五步Owner启动指令完成。未完成前，不得提前开展受其阻断的正式设计、工程或生产变更。
- **下一动作：** 继续执行第五步第一阶段启动准入核验；先完成17项B3来源核查（按6/6/5分批）、121项代码路径定位（按约12—15项分批）及策略总表准入字段交叉复核，记录各批成果并回写既有唯一权威文件。强制前置条件全部满足后，依Owner已给出的条件性启动授权进入A/B/C实际施工，不要求重复提交已明确授权的事项；独立专业Gate、生产权限和其他专项授权仍按原制度执行。
- **权威记录：** Owner正式验收报告：tasks/results/MAB/MAB_第四步Owner正式验收报告_20261216_V0.1.md，内容版本V0.3；Owner验收日期2026-12-16（UTC+8）。
- **安全边界：** 本次仅记录Owner正式验收和条件性启动授权；未执行B3设计变更、应用代码修改、数据库/Schema/Migration/RLS/GRANT/Storage变更、生产数据写入、Runtime或部署操作，未解除任何证据限制。


### 18.10.60｜MAB第五步第一阶段第一批6项B3来源核查与A/B/C施工准入核验（2026-12-16）

- **任务范围：** 按§18.10.59既定6/6/5批次顺序，完成第1批6项：DLG-001、DLG-002、DLG-003、DLG-007、DLG-004、DLG-005。严格继承第二至第四步结论，不重审308项、45项或重新分类。
- **来源核查结论：** 六项均保持第四步最终第4类“设计依据部分覆盖”。DLG-001—005对应B3 §19.1/§19.5/§19.7/§19.19/§19.20及P0—P4专业阶段合同，已有对象、方法、持久化、Gate交接和异常处理设计；真实缺口是没有将独立DLG能力ID逐项映射到阶段输入/输出、字段、事件、Receipt、责任、失败回退/恢复、终态及阶段交接验收。不得把已有KNO阶段专业设计误写为DLG能力完整，也不得重建第二套KNO或D/L/G模型。
- **DLG-007专项结论：** B3 §9 S-03和§13.6.1已有唯一D00—D05链、同Root阶段绑定、阶段Receipt、不可越级、Host→M5任务/事件/Delegation/Receipt/Checkpoint接线规则；仍缺能力级逐阶段责任、输入/输出、交接状态、失败归属/回退/恢复和终态的标准化映射。Owner已批准的Position—Authority—Account三层分离、账户兼任及普通审批链去重规则是相关责任/审批字段的正式设计输入；独立Reviewer、G0—G5专业Gate及法定/合规双人控制不得合并，不得另建平行审批系统。
- **前序状态继承：** DLG-001—003第二步Ⅱ类、第三步E类；86项PASS仅在原验证范围内有效，79项关系确认但生产证据HOLD。DLG-007第二步Ⅱ类、第三步D类，86项NOT_VERIFIED继续保持，79项关系由第四步反向审查确认但不等于生产PASS。DLG-004/005第二步Ⅲ类、第三步关系确认但生产证据HOLD及未来触发时间边界继续保持。以上状态不因本批设计来源核查而变化。
- **策略总表回写：** 仅增量更新唯一策略总表V0.2中上述六行的B3条款、专业合同、已覆盖/缺失边界、任务、依赖、验收条件、证据和限制；六项主分类不变，策略成熟度仍为NEEDS_STAGE_SPECIFIC_GAP_BREAKDOWN，直至字段级设计拆解及后续准入工作完成。批次报告：`tasks/results/MAB/MAB_第五步第一阶段第一批6项B3来源核查与施工准入核验报告_20261216_V0.1.md`。
- **A/B/C准入核验：** A线本批6项来源核查环节完成，但其余11/17项来源核查及全量策略总表准入复核未完成，尚不启动设计补充施工；B线121项路径级代码定位仍是全局阻断，本批六项不转入B线；C线不解除任何HOLD/NOT_VERIFIED/G-HOLD，不以设计核查代替生产证据。A/B/C实际施工须待PLAN规定全部准备前置条件完成后方可进入。
- **下一批：** 按既定6/6/5顺序提取第二批6项；不得重审本批六项、308项母集或45项分类。完成第三批最后5项后，再与121项代码路径定位及策略总表交叉复核合并判断施工准入。
- **安全边界：** 本批仅读取专业合同并修订唯一策略总表/批次报告/治理计划索引；未修改B3正文、应用代码、API、数据库/Schema/Migration、RLS/GRANT、Storage、生产数据、Runtime、Vercel配置或部署；未执行生产写入、恢复、发布、权限变更或本地施工；未解除任何证据限制。
