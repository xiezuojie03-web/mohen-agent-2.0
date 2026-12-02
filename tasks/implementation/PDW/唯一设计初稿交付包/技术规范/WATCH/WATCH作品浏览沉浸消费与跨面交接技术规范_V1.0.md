# WATCH作品浏览、沉浸消费与跨面交接技术规范

版本：V1.0  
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
