# WATCH作品浏览、沉浸消费与跨面交接技术规范

版本：V1.2  
文件身份：PDW-06已签收设计成果的工程继承整理件。  
适用范围：已发布作品浏览、作品沉浸阅读、章节与依据、消费进度、个人主动行为、墨痕提示及跨工作面交接。

## 1. 产品责任

WATCH是已发布作品的策展浏览与沉浸消费空间，不是第二HOME、视频播放器入口或管理后台。首次进入以策展作品世界为主，后续可记忆用户明确的继续体验位置；进入作品后以作品内容为主视觉，提供章节、依据和必要操作。

## 2. 作品身份与消费资格

消费判断必须以精确WorkRevision及当前published pointer为对象身份，并同时核验rights、purpose、consumer、scope及撤权状态；这些条件是相互关联但不可互相替代的服务端判断。跨面引用不得将一个场景下的消费许可自动扩展为其他purpose、consumer或scope。

作品消费必须绑定精确WorkRevision及正式published pointer。页面不能以作品标题、列表缓存或旧修订代替唯一发布真源。访问资格、媒资权利、身份和撤权状态必须由服务端重新核验；审核通过不等于发布，未发布或已撤权内容必须失败关闭。

## 3. 沉浸消费结构

- 作品世界：策展浏览、筛选、选择和进入。
- 沉浸体验：作品内容主体、章节切换、当前位置及前后章节。
- 依据查看：按需展开来源与依据，区分原始来源、研究解释和推断。
- 返回：返回作品世界或原工作面时恢复有效作品/章节锚点；目标端仍重新核验权限。
- 复杂媒介：视频、音频、地图、时间线等能力保持DEFER，除非其专业合同和运行验证另行通过。

## 4. 进度与个人主动行为

必须区分观看事实和用户主动行为：打开不等于阅读，停留不等于理解，观看不等于喜欢，进度不等于认可，Agent推断不等于用户确认。收藏、稍后继续、札记和保存位置属于用户主动动作，必须有明确操作及真实回执。进度的单位、章节映射、持久化与资格检查以M5现行API/数据库合同为准。

## 5. 墨痕情境与跨面交接

沿用PDW-00唯一全局墨痕宿主，不建立WATCH专属Agent。提示必须与当前作品/章节有可核验关系，不自动跳离作品；用户主动进入EXP时只传递作品/章节引用及最小ContextEnvelope，不传正文或消费资格。返回WATCH恢复作品与章节状态，但目标端重新核权。

## 6. 异常与恢复

作品失效、消费资格不足、媒资权利失效、进度保存失败、返回锚点失效、墨痕不可用时，向用户说明原因和安全的继续/返回方式。状态未知不得显示完成；Provider/网络超时不得盲目重复副作用。

## 7. 当前HOLD/DEFER（必须原样继承）

- H-M5-01：API-081进度读写缺当前G5/consumer资格复核，完整进度闭环保持HOLD。
- H-M5-02：watch_sessions迁移在目标持久环境的应用状态、Schema和RLS未证。
- H-M5-03：playhead单位与章节/时码映射合同未形成。
- H-M5-04：生产浏览器、DB/RLS、Agent/E2E及持久集成环境未验证。
- H-PDW05-01：PersonalSave/ReadLater/Note/Resume/Interest及PersonalDataGrant未实现。
- H-PDW00-01：全局墨痕生产Host与ContextEnvelope接入未证。
- 视频/音频/地图/时间线等复杂媒介继续DEFER。

不得因PDW-06关闭或本整理件建立而解除任何HOLD/DEFER。

## 8. 权威来源

- PDW-06正式入口：`tasks/implementation/PDW/PDW-06_WATCH浏览与内容消费工作面完整继承设计正式入口_V0.1.md`，Blob `ee2d945552bbcecb1096c1c780236369334836e5`，重点§1—§7。
- PDW-06 R5最终交付自检：`tasks/implementation/PDW/PDW-06_R5_五层交付自检与正式收口报告_V0.1.md`，Blob `6b3451b5ce1e4d388a754fb833f9d4c2f28759ba`。
- PDW-06 R3跨面关系/数据/映射：`tasks/implementation/PDW/PDW-06_R3_跨工作面关系数据边界与设计—工程映射报告_V0.1.md`。
- 全平台唯一原型：PDW-06 R4，路径与Blob SHA见交付包总索引。
- 适用专业合同：`specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md`、`specs/API_TOOL_CONTRACT.md`、`specs/SECURITY_ACCESS_CONTRACT.md`、`specs/DATA_CONTRACT.md`。

## 9. 独立工程衔接补充（V1.1）

### 9.1 WATCH的产品职责与连续状态

WATCH是正式发布作品的浏览世界和沉浸式消费工作面，不是视频播放器入口、第二个HOME或管理后台。进入后先看到可合法消费的作品；用户选择后进入作品体验。作品世界/浏览与作品体验/沉浸是连续状态，不强制拆成复杂详情中心。

主要旅程：进入作品世界 → 浏览编辑策展作品 → 选择作品 → 沉浸式阅读/观看 → 查看章节、来源与依据 → 用户主动收藏/笔记/继续/返回 → 将有意义行为写入个人空间引用体系。首次进入可呈现策展；再次进入应优先恢复用户授权范围内的真实观看经历。

### 9.2 精确作品和资格真源

WATCH消费的唯一内容依据是当前合法发布指针指向的精确WorkRevision；作品标题、Work ID、旧缓存或前端状态都不能代替精确修订。M5负责Work/WorkRevision真源、SubmissionSnapshot、Reviewer/Owner发布责任确认、PublicationEvent/PublishedPointer、G5、rights、purpose、consumer、scope、媒资逐请求核验和撤权。WATCH不得自建或复制这些真源。

每次进入、继续、读取媒资、返回或恢复都必须重新核验当前主体、consumer、purpose、scope、精确修订、权利/资格和撤权状态。ContextEnvelope、导航参数、历史观看记录、返回锚点均不是授权凭证。失败关闭，不展示失效媒资，不以旧缓存绕过撤权。

### 9.3 个人关系与全局墨痕

WATCH不建立第二套个人数据系统；收藏、进度、重复访问、札记和继续观看只通过PDW-05个人空间体系记录或引用。墨痕是唯一全局伙伴，理解当前作品、精确修订、章节/焦点和经授权观看情境；默认安静，只有存在有价值、可靠且当前授权允许的相关线索时轻提示。不得强制聊天或频繁打断。EXP建议必须说明与当前作品的关系及证据，用户确认后才进入EXP；不得直接改写EXP焦点。

### 9.4 跨工作面交接

- HOME→WATCH：由明确的作品选择进入当前可消费作品；不得把普通主题卡当作已发布作品。
- EXP↔WATCH：从作品关联内容进入EXP或从EXP返回作品时，传递精确作品/修订、焦点、来源引用和返回锚点；目标端重新核权。
- Studio→Admin→WATCH：Studio交付精确WorkRevision；Admin完成适用审核/资格/发布；WATCH只读取PublishedPointer指向的修订。
- WATCH↔Personal Space：观看进度、收藏、札记和继续体验保存为个人关系/引用；个人空间不复制作品正文或WATCH资格。
- 所有跨面跳转保留source/target、object_ref@revision、actor/session、purpose/scope、授权引用和return anchor；返回只恢复体验位置，不恢复过期权限。

### 9.5 状态、异常与验收

必须区分：可浏览、不可消费/未发布、当前修订变化、媒资权利受限、资格失效、访问撤销、进度待保存、保存失败、恢复中、来源失效、无关联推荐、服务异常。异常显示原因和可采取动作；无回执不得声称保存成功，撤权后立即阻断后续读取。

验收：作品列表只包含当前可消费作品；点击后进入沉浸式作品体验；精确WorkRevision与PublishedPointer一致；章节/来源/依据能回查；进度/收藏/札记不创建第二个人数据真源；墨痕低干扰且情境正确；跨面交接不携带授权；返回锚点有效但目标端重新核权；撤权/版本变化/权利失效失败关闭。

当前API-081与WatchGallery接线、watch_sessions迁移应用状态、进度单位/章节映射、生产浏览器/DB/RLS/Agent/E2E均按既有状态保持HOLD/NOT_VERIFIED/NOT_RUN。R4/R5 HTML及本规范是设计交付，不代表生产实现通过。

本规范前文所列PDW-06正式入口及R4/R5报告仅作来源追溯；WATCH职责、精确修订、资格、用户路径和跨面交接要求已内化，不要求回读PDW历史材料。

## 10. A18独立施工级补充（V1.2；W-01、WAT-009/011）

### 10.1 策展身份与检索

现行R4的三个作品展示视角是 `place`（地方与空间：作品明确以地方、空间组织或场所为表达对象）、`daily`（日常与生活：明确以人群生活、物质文化、日常实践为表达对象）、`relation`（历史关系：明确以可回查的历史关系为表达主题）。`all` 是UI无分类筛选，不是作品分类。三者非互斥；分类仅是编辑表达归类，不是知识事实、因果边或个性化推荐。一个作品可有多个标签或无经确认标签，未归类仍在全部；不得按标题、正则、发布时间、相似词或Demo卡片自动猜填。标签由具名有权的作品编辑/策展责任人按既有治理权限确认（未确认/未获权不得公开为编辑精选）；具名编辑决定跟踪确切Revision、标签理由、actor、time、taxonomy version和source_ref，不能改写正式内容或资格。撤回标签仅改变策展投影；作品自身撤回则全部策展分组立即失效。

`WatchCurationV1` 是现有正式作品资格读模型的编辑投影：curation_ref@revision、title/intro、ordered entries（work_ref@revision、category_keys、ordinal、editorial_reason_ref）、effective_state（DRAFT/ACTIVE/RETIRED，只有ACTIVE且作品复验合法才能展示）。精选排序为已确认ordinal，缺号、冲突或修订变更不猜顺序；普通全部目录使用当前发布时刻+work/revision稳定排序。筛选返回确实匹配的当前可消费作品及当前小计/下一游标，不匹配为明确空态；未知分类为无效参数，服务失败与真实空集合区分。精选不存在不显示虚构主题，不影响合法全部目录；作品发布后新Revision须独立确认分类，旧关联只保存历史。合法Continue条仅本人真实WatchSession/已准入Resume合法引用，匿名不显示他人历史；无记录先策展/全部目录，Demo另标且隔离。相关作品若无合法语义关联，最多标为“更多已发布作品”，不冒真实关联。D-02保持DEFER。

### 10.2 精确章节/片段/导语与进度

在已有WorkRevision content/Studio beats上形成不可变 `WatchOutlineV1`：work_ref@revision、schema_version、ordered chapters[{chapter_ref（同修订内稳定id）、ordinal（0起）、title、lead（内容提供则显示，未提供明确省略）、ordered segment_refs、first_beat_index/last_beat_index、director_timecode_ms?}]；每segment={segment_ref、chapter_ref、ordered beat_refs、合法内容/媒资/依据引用、可选导演时码}；Beat属于准确WorkRevision并有稳定id/ordinal，和原Studio Beat/Frame映射，不复制正文。章节组覆盖每个可消费Beat且顺序连续、不可重叠，缺/重复/跨修订引用拒绝该目录（不删已有合法正文）。旧内容没有独立分组时明确“片段导航（未提供独立章节目录）”；旧Beat标题和原directorTimecodeMs可用于片段，不把它冒成正式章标题；不能由内容时长猜章、历史年代或媒体进度。

正文导语/章和片段由原精确作品修订创作及审核链确定；目录和正文分开展示，当前章/片段、前后及独立目录跳转、返回保持同一精确身份，键盘及读屏播报。当当前合法目录与保存的位置匹配时恢复真正位置；同章首次定位首合法片段，已保存有效片段优先。现有API-081 CHAPTER_INDEX以Beat索引作为兼容定位，不静默改成组ordinal；提交chapter_ref/segment_ref与playhead之间严格映射，域不一致返回定位冲突，不clamp到任意末章或换修订。MEDIA_SECONDS仅在独立获准的媒介和单位合同存在时使用，不启用复杂媒介。旧纯Beat数据仍原指数校验，未知映射不伪造章节；返回位置失效显示安全恢复选项，保留明确用户选择优先及SAVE_POSITION/END_SESSION/USER_MARKED_COMPLETE独立状态，禁止将导航/停留自动完成或写个人兴趣。

### 10.3 逐对象依据消费投影

沿既有B3 WAT-011的完整链，服务端以当前精确work+revision+publication id及chapter/segment/beat refs为上下文查询已绑定CitationSnapshot/ClaimRevision/证据关联、source.source_versions/source.read_units/source.raw_items及已有studio.private_originals/public.assets（实际schema以原专业绑定为准）。公开依据项逻辑形状：opaque evidence_ref、claim_ref（仅公开可读引用）、关系类别（原始来源/研究解释/推断；来源真实字段）、public citation label/公开 locator、rights facets{access_view,quote,display}的有效可见状态、quote_text?、media_ref?；每项持久源版本与真实链、资格/rights判定由服务器核对，响应不包含内部locator、私有对象存在/归属、存储key或原始私有URL。未提供真实绑定、跨项目/不同章或断边仅显示未提供/不可用；不得根据现有provenanceRefs字符串或媒体列表推导Claim、SourceVersion、ReadUnit。每层分别验证consumer/purpose/scope、实际权限/版本，引用元数据不授权摘录或媒体，已允许媒体不授权文字。媒资以work+revision+published pointer及精确media_ref为请求上下文；现有按assetId全局扫描任一合格作品不能代替当前选中作品/章节。可兼容原URL但须带可信上下文，缺少/失效不返回字节。现有真实逐请求asset/hash、原件、Owner/Project守卫保留；不允许借其他合法作品为已撤回作品继续供字节。同Revision合法替代、合法文字/旁白、停止显示的既有顺序保持。内部失败原因只供受权审计，公共同类404/no-store安全降级。引用客户端原始media/source字段必须先服务端逐facet白名单投影，不因存在content字段展示。

### 10.4 验收与实际限制

在同一真实已发布Revision上：1）编辑确认两标签/一无标签，分别筛选、排序、空态、翻页和版本/撤回（无重复、无未授权作品）；2）两个章与多片段、真实导语、切换/回到同片段、旧Beat仅片段导航、冲突/跨Revision/失效定位拒绝，现有API-081正证不回归；3）真实Claim→Evidence→SourceVersion→ReadUnit→Raw/Original精确链逐层核验、交叉rights三个独立轴、无证/错误章/撤权/同asset不同版本/坏hash和Storage故障反例、无秘密和私有存在性泄露；4）明确结束不等于完成/喜欢，匿名与两账号进度隔离；5）目标EXP/Personal继续按C-03/C-05既有准入及独立目标验证。真实API/浏览器、动态撤权、同人同作品/章恢复均另验；保留Batch已具备的局部API081/Session及窄WATCH→EXP、Personal Resume API证据，不把本设计当作Live C-05接通或产品准出。D-01/D-02及实际合法消费者资格缺口仍保持HOLD/DEFER。本次没有改动发布指针、作品、权利数据、代码、Schema、部署。
