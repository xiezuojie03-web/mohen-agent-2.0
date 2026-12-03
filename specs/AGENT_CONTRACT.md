# MoHen Agent Contract V2.2

**Status:** TARGET_NOT_APPLIED · Phase F retained as historical roadmap label
**Authority:** MHKA-00 / MHKA-03 / MHKA-04 / MHKA-05

> **MHKA代际映射校准（2026-12-02）**：本合同仍是未应用的Agent接口目标合同。原C1-C4 authority引用属于历史代际；当前设计权威为MHKA-00/03/04/05。正文中的旧层号必须按下表解释，不得将旧L4/L5/L6/L7误读为当前同号层。此说明只校准设计语义，不代表运行时已激活。
>
> | 正文旧代际语义 | 当前MHKA层 |
> |---|---|
> | 旧L4 Trusted Read Model | 新L5六类可信读模型 |
> | 旧L5 Experience Runtime | 新L6体验运行状态 |
> | 旧L6 Participation | 新L7参与贡献 |
> | 旧L7 Living Culture | 新L8当代文化新痕迹候选 |
>
> 旧C1-C4仅保留历史研究与代码兼容参照，不再作为当前设计权威。
**Default data boundary:** L4 Trusted Read Model

# 1｜Agent 的默认读取边界

Agent Runtime 默认只能消费：

```text
L4 Trusted Read Model
```

即：

- world_projection
- agent_context_view
- story_seed
- runtime_discovery_path
- map_timeline_projection
- evidence_pointer

禁止 Agent Runtime 默认直接查询：

```text
L0 source
L1 evidence
L2 world tables
L3 meaning tables
```

原因不是隐藏证据，而是保持：

> Production Truth → Trusted Read Model → Experience Runtime

之间的边界稳定。

# 2｜Evidence on Demand 例外

用户请求“依据 / 原文 / 为什么 / 证据在哪里”时，允许通过受控 Evidence on Demand Service 反向追溯：

```text
L4
↓
L3
↓
L2
↓
L1
↓
L0
```

要求：

1. 只读；
2. 必须从 L4 已存在 evidence pointer / lineage 出发；
3. 不允许任意绕过 L4 做开放式后台查询；
4. 必须返回 provenance；
5. 不改变任何事实、解释或 Gate 状态；
6. 不暴露内部 chain-of-thought；
7. 用户看到的是“故事 → 理解 → 事实 → 证据 → 原件”。

# 3｜Agent Judgment

Agent 可以决定：

- 当前 Goal 的下一步；
- 哪个 discovery / story seed 值得呈现；
- 哪种 ExperienceAction；
- 是否 Patch / Replace；
- 是否提出 Proposal；
- 是否需要 Evidence on Demand；
- 是否将用户观察转成 Participation Candidate。

Agent 不可以：

- 改写 L0–L4；
- 把用户输入直接写成 Truth；
- 绕过 G0–G4；
- 把模型推测伪装为文化事实；
- 直接生成任意前端代码作为体验。

# 4｜Agent 输出

Agent Runtime 输出的是：

```text
ExperienceAction[]
+
AgentMessage?
+
Proposal[]
+
ContextPatch?
```

而不是数据生产对象。

# 5｜Agent 与 Human Review

Owner Human Review 是数据生产质量治理，不属于 Agent Runtime。

Agent 可以读取已发布的：

- uncertainty
- expression_rule
- evidence pointer
- conflict exposure

但不替项目拥有者执行：

```text
ACCEPT / DEEPEN / DROP
```

# 6｜Feedback boundary

用户行为与现实观察进入：

```text
L6 Participation
→ L7 Living Culture
→ D01 Source Intake
```

不得直接：

```text
L6 → L2
L6 → L3
L7 → L2
```

Feedback 是新的文化资料线索，不是既成事实。


# 7｜B0.3全局Agent上下文投影与工作面连续协作

Agent是全局唯一的情境感知、人文发现与智能创作伙伴，不按工作面拆分为六个独立Agent。当前工作面、对象、用户意图、任务状态和授权范围改变其情境重点，但不改变Agent自身唯一身份。

Agent Runtime只接收由Experience Contract定义的ContextEnvelope经过权限过滤后的Agent Context Projection。投影至少包含当前surface、typed object@revision、task/project refs（适用时）、intent、purpose/scope、return anchor、有效期和失效标记；仅传递完成当前受托任务所需的最小内容，不默认传完整聊天历史或跨用户数据。投影不是授权凭据，任何工具/数据读取仍须重新按SECURITY_ACCESS与对应知识权利/资格合同校验。

Agent输出仍限于ExperienceAction、AgentMessage、Proposal和ContextPatch；不得直接改写ContextEnvelope语义真源、TaskReceipt、专业ExecutionReceipt、Checkpoint、知识Truth、作品修订或治理决定。Agent建议与执行状态分离；任务回执由Experience维护，方法执行回执由专业能力合同维护。无回执、超时或未知提交结果不得表达为完成。

墨痕在HOME承担发现引导，在EXP承担探索导演/解释与连续追问，在Studio承担委托研究/创作协作，在WATCH承担低干扰作品理解/依据说明/相关发现，在Personal Space承担个人兴趣与恢复建议，在Admin承担治理信息解释和有权操作的受控协作。Admin动作必须经过独立角色/Grant及必要的人类确认；Agent不得成为Owner、Operator、Reviewer或Gate签发者。


## 8｜唯一全局墨痕与六工作面情境协作（2026-12-03）

墨痕是HOME、EXP、Studio、Admin、Personal Space、WATCH共享的唯一协作主体；不得为每个工作面创建并列全局Agent、重复对话真源或独立全局任务状态。各工作面向全局墨痕提供当前surface、typed object@revision、必要project/task refs、intent、purpose/scope、return anchor和有效期等最小情境；Agent Runtime只消费经Experience Contract过滤后的Agent Context Projection。

工作面内可调用不同专业Skill/Tool，但能力选择不改变Agent主体身份或权限。HOME承担发现引导；EXP承担探索导演/证据解释；Studio承担研究与创作协作；WATCH承担低干扰作品理解/依据说明；Personal Space承担兴趣与恢复建议；Admin承担治理信息解释和授权范围内协作。Admin治理动作、个人数据处理、公开发布、专业Gate和外部Provider调用均须按各自授权合同核验，Agent不得替代用户确认、Owner决定或独立角色签发。
