# 墨痕2.0｜MAB第五步第二阶段 WP-G6-02｜Personal概览、个人档案、札记、偏好与现有个人对象定点审查报告

版本：V0.1｜日期：2026-12-20（UTC+8）
起始main HEAD：d529b7c0b37b8c0db57d8f62c4049ff1fd928324
G6范围：31项能力、7个工作包
能力分母：PER-003、PER-017、PER-018、PER-019、PER-020、PER-021、MOH-005（7项）
原专业责任：STC-04；MOH-005只涉及既有Personal Preference域，不接管全局Host/Agent。

## 1. 准出结论

**WP-G6-02：READY_WITH_LIMITATIONS。** 已完成能力分母核对、B3/专业合同回溯、当前main Live与API/Repository核验、生产只读聚合数据核验、KEEP/ADAPT/ADD及不准入、验收判据和执行方分离式反向复核。

当前Personal既有对象（收藏、专题集、札记、标签）存在真实数据与读写服务；但Overview未呈现全部已读取对象，Profile仍是认证身份信息而非完整PersonalProfile，Preference未持久化；PER-019/020等证据不足项不准入。MOH-005已在唯一B3原§11.7下补充一条**待Owner正式确认的设计提案**；该提案不授权工程实施，也不将未确认默认值写成正式产品决定。

## 2. 设计依据回溯

- B3 V1.63 §11.7.1（Personal入口/概览/分区）、§11.7.2（个人对象）、§11.7.3（个人行为与源对象引用）、§11.7.7（Personal API/持久化）、§11.7.8（隐私边界）。
- API_TOOL_CONTRACT §10.1：复用既有PersonalProfile/Preference逻辑操作，不创建第二偏好存储或未经复用核验的新Route。
- PERSISTENCE_BINDING_CONTRACT §6.1：Preference属于Personal域；物理Schema/跨设备持久化必须以当前真实实现为准。
- EXPERIENCE_CONTRACT：静音、提示和用户主动行为边界；不得把点击、停留、浏览推断为兴趣或偏好。
- 308项策略表V0.2：PER-003/017/018/021为Personal对象呈现/行为工程差异；PER-019/020为分类7证据不足；MOH-005为分类4，只允许在既有Personal Preference域补足语义，不新增偏好存储。

## 3. 当前main实现逐项核验

| 能力 | 当前实现 | 判断 |
|---|---|---|
| PER-003 Personal概览 | LiveOverview读取Principal、Saves、Collections、Notes、Tags、Grants；显示主线/继续/兴趣/旅程的未接入状态，并显示最近札记、收藏、专题集。live.tags虽被读取但没有在LiveOverview渲染 | 部分实现；标签概览缺口明确 |
| PER-017 札记列表 | LiveOverview读取并展示最近5条札记标题、状态和更新时间；成功空列表与读取失败分开 | 列表读取/呈现已接通；不等于关联/依据查看已实现 |
| PER-018 札记创建/编辑 | POST/PATCH Route与Repository存在；Repository通过可信Principal、事务、幂等Receipt执行；DELETE是单条札记软删除。LiveOverview展示列表，但当前Live界面未见完整编辑器/创建操作接线 | BE存在，Live FE创建/编辑交互仍不完整；单条软删除不等于用户级数据删除 |
| PER-021 个人档案与控制 | LiveControl展示认证接口的username/email/roles与Principal状态；这些是Account/Session身份展示，不是完整PersonalProfile；personal schema未见独立profile表/完整资料服务 | 只证明认证身份展示，不能判定PersonalProfile完成 |
| PER-019 札记关联 | 当前note target_ref仅表示一个来源引用，未定义更广泛多类型关联/关系生命周期/权利/撤权 | 分类7，保持HOLD；不准入关联表/API/Mapping |
| PER-020 札记依据查看 | 当前札记target_ref不是源内容读取授权；没有完整依据查看服务、来源Revision/资格/rights消费合同 | 分类7，保持HOLD；不得由札记关系直接读取源内容 |
| MOH-005 静音与提示偏好 | uiPreferences仅覆盖dock模式/可见性/尺寸/位置；muted/autoHint为局部状态，不构成持久化Preference；未见跨设备偏好真源或音频实现 | 分类4；只允许在既有Personal Preference域补充语义，工程实施待Owner确认 |

### 3.1 Personal对象服务与生产数据

当前main的`packages/data-access/src/personal-objects-repository.mjs`为Personal Saves、Collections、CollectionItems、ActionNotes、Tags和Assignments提供事务化读写；对个人对象执行Owner/Principal隔离、软删除、幂等Receipt和状态/版本控制。当前Live读取错误不会伪装为0条。

生产只读聚合结果（未读取任何札记正文、标题、用户标识或私人内容）：

| 对象 | 行数 |
|---|---:|
| personal_saves | 3 |
| personal_collections | 8 |
| personal_collection_items | 1 |
| personal_action_notes | 7 |
| personal_tags | 8 |
| personal_tag_assignments | 1 |
| personal.write_receipts | 12 |

Personal schema目前12张表，没有PersonalProfile专属表、interest、resume_items、journey、ExportJob或DeletionRequest。typed_ref_registry目前仅允许work_revision且要求精确Revision。当前对象数据存在不等于兴趣、Resume、Journey、导出或完整Profile服务已接通。

## 4. MOH-005定点设计补充

MOH-005的设计缺口是静音、提示偏好、默认值、作用范围和跨设备持久化语义未明确。当前局部muted/autoHint状态不是持久化Preference，也不能证明音频/视觉提示控制链。

本次在唯一B3 §11.7下增加§11.7.12，内容标为**PROPOSED / OWNER_ACCEPTANCE_REQUIRED**：
1. `audio_muted`与`proactive_hints_enabled`必须是两个独立偏好，不得将静音解释为隐藏所有视觉提示，也不得把关闭主动提示解释为拒绝用户主动发起的响应。
2. 静音只控制音频输出；主动提示偏好只控制非用户请求的主动提示。用户主动发起的对话/任务不受主动提示开关影响。
3. 偏好只能由用户明确设置，不得根据点击、停留、浏览、Agent判断或兴趣候选自动改变偏好。
4. 复用API_TOOL_CONTRACT §10.1既有PersonalProfile/Preference逻辑对象；先检查现有服务能否承载，再确定接入。不得创建第二偏好Store、新表或未经复用核验的新Route。
5. 未持久化前，当前会话局部状态只能显示为临时状态；不能宣称跨设备同步。
6. 默认值、账号级/设备级作用范围、同步冲突规则及未来音频实现必须由Owner正式确认；本提案不擅自冻结这些产品决定。工程实现继续HOLD。

## 5. KEEP / ADAPT / ADD / 不准入

### KEEP
- 既有Personal Saves/Collections/ActionNotes/Tags对象和Repository；
- 可信Principal、Owner隔离、事务、幂等Receipt、软删除；
- LiveOverview对真实札记/收藏/专题集的读取与失败状态表达；
- PER-019/020/025分类7证据限制，不弱匹配、不补造关系。

### ADAPT
- PER-003：将已读取的live.tags按既有字段在概览中呈现；不把标签推断为兴趣。
- PER-018：核对现有POST/PATCH与Live编辑入口，明确保存回执、版本冲突、撤销和读取失败；单条札记删除与用户级删除分开。
- PER-021：明确认证身份卡片与PersonalProfile字段边界；不得用username/email/roles冒充用户自述档案。
- MOH-005：按B3 §11.7.12待确认提案复用既有Preference域，不新增存储/接口。

### ADD
- 本包不新增能力ID、Mapping、关联表、Profile表、Preference表、导出/删除服务或新API。

### 不准入
- PER-019札记多类型关联和PER-020依据读取；
- 将note.target_ref作为读取授权或证据资格；
- 将当前认证身份字段当作PersonalProfile；
- 未经Owner确认实现静音/主动提示默认值、跨设备同步或音频功能；
- 生产Schema/Migration/RLS/GRANT/数据写入、真实个人数据导出/删除。

## 6. 专业责任、验收标准与限制

STC-04负责Personal概览/札记/Profile/Preference；全局MoHen Host与Agent Runtime不转移给STC-04；G7负责底层数据库、权限、运行身份。G1负责Studio项目研究札记等Project资产，不能与PersonalActionNote共表或共Owner。

验收至少要求：
- Overview读取失败与成功空态区分；Tags展示不被解释为兴趣。
- 札记创建/编辑使用可信Principal、精确对象引用、幂等Receipt和冲突处理；单条软删除不触发源对象删除。
- Profile字段由明确PersonalProfile契约提供，不以Account字段替代。
- Preference两项独立；用户主动设置；Owner确认默认值、作用范围和同步规则；跨设备状态从唯一真源读取。
- PER-019/020在获得能力级B3和关系证据前继续HOLD。
- 不使用Demo内容替代Live真实数据。

## 7. 独立反向复核与结论

反向复核确认：未把live.tags已读取误判为已呈现；未把札记列表误判为完整关联/依据查看；未把单条札记软删除误判为用户级数据删除；未把Account身份展示误判为PersonalProfile；未把局部muted/autoHint状态误判为持久化Preference；未将PER-019/020/025由分类7擅自提升为可实施任务。

**最终状态：READY_WITH_LIMITATIONS。** PER-019/020/025继续证据HOLD；MOH-005设计提案已进入唯一B3，但默认值、作用范围、跨设备同步等Owner正式接受前不得工程实施。该限制不阻断WP-G6-03至WP-G6-07继续执行。

本包未修改业务代码/API/Schema/Migration/RLS/GRANT/生产数据/Storage/Runtime/Provider/部署；未读取个人内容；未启动第三阶段或STC交接。
