# MoHen Experience Contract V2.1

**Status:** TARGET_NOT_APPLIED · Phase F retained as historical roadmap label
**Authority:** MHKA-02 / MHKA-03 / MHKA-04 / MHKA-05

> **MHKA代际映射校准（2026-12-02）**：本合同仍是未应用的体验接口目标合同。原C4 authority引用属于历史代际；当前设计权威为MHKA-02/03/04/05。正文中的旧层号必须按下表解释，不得将旧L4/L5/L6/L7误读为当前同号层。此说明只校准设计语义，不代表运行时已激活。
>
> | 正文旧代际语义 | 当前MHKA层 |
> |---|---|
> | 旧L4 Trusted Read Model | 新L5六类可信读模型 |
> | 旧L5 Experience Runtime | 新L6体验运行状态 |
> | 旧L6 Participation | 新L7参与贡献 |
> | 旧L7 Living Culture | 新L8当代文化新痕迹候选 |
>
> 旧C4仅保留历史研究与代码兼容参照，不再作为当前设计权威。

# 1｜L5 Experience Runtime

L5 不是真相层，也不拥有新的文化知识。

L5 保存和计算：

- ExperienceState
- ExperienceAction
- CompositionState
- Trail
- Proposal
- temporary interaction context

L5 默认消费 L4 Trusted Read Model。

# 2｜ExperienceState

最低字段：

```text
goal
intent
place
period
theme
depth

focus
viewport
time
visual
discovery
narrative
evidence
route
trail
nextActions
agentMessage
uiPreferences
```

其中 `uiPreferences`：

- dock mode
- visibility
- size
- position

属于用户界面偏好。

历史体验快照恢复时：

> 恢复语义状态，但保留用户最新 UI 偏好。

# 3｜ExperienceAction

合法语义 Action：

```text
map.focus
map.showLayer
map.hideLayer
map.compare
map.showRelation
time.set
time.compare
image.show
image.compare
entity.focus
entity.open
story.reveal
story.next
evidence.open
route.propose
route.start
experience.patch
experience.replace
agent.ask
agent.propose
```

Renderer 只渲染注册 Surface。

Agent 不操作 DOM，不动态生成未注册 UI。

# 4｜Patch-not-Replace

默认：

```text
experience.patch
```

只有 Goal 本身实质改变时：

```text
experience.replace
```

追问不得清空：

- place
- time
- selected discovery
- trail
- user layout preference

除非该字段与新 Goal 冲突。

# 5｜Evidence on Demand

Evidence 默认第二层。

`evidence.open`：

- 不新增独立 Truth；
- 调用 Agent Runtime Evidence Service；
- 原件细读可进入 Visual Stage；
- 证据摘要进入 MoHen Narrative；
- 必须保留 provenance / uncertainty / support scope。

# 6｜Observe → Replan

以下行为可成为 Participation Event：

- click
- dwell
- close
- skip
- ask
- map zoom/pan
- timeline move
- evidence open
- route start/end
- field observation
- correction
- contribution

这些事件首先属于 L6，不反向修改 L4。

# 7｜Two-primary-component rule

Human-facing 一级组件只保持：

```text
Visual Stage
Mohen Narrative
```

Map / Timeline / Evidence / Trail / Route / Proposal 是职责与 Surface，不强制成为常驻一级栏。

# 8｜Runtime honesty

UI 必须能表达：

- fact
- interpretation
- analogy
- reconstruction
- uncertainty
- conflict
- unknown

表达规则来自 L4，不由 Renderer 自行推断。
