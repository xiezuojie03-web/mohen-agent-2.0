// 单一版本化 Demo Fixture Manifest（B3 §12.2/§12.3）：
// 所有Demo对象ID使用 demo: 命名空间；TypedRef必须携带 dataMode=DEMO；
// 跨工作面对象引用相互一致，不得每个页面各自编造互不关联的样例。
// 历史事实/地图/考古内容未经正式证据资格审核：必须显示“演示样例，不代表墨痕正式知识结论”。
// STC-01 提供全局MoHen级Fixture与六工作面共用基础引用，版本保持1（STC-01 typed contract）；
// STC-02 在同一Manifest内扩展EXP演示层（对象/证据/候选/路径引用，见
// apps/web/app/lib/exploration/demo-exploration-repository.ts），
// 其存档版本由 EXP_DEMO_FIXTURE_VERSION 独立递增，不改变本STC-01会话契约常量。
import type { DemoActorRole, TypedRefV1 } from "../types";

export const DEMO_FIXTURE_VERSION = 1;

export const DEMO_DISCLAIMER = "演示样例，不代表墨痕正式知识结论";

export const DEMO_ACTORS: Record<
  DemoActorRole,
  { label: string; description: string }
> = {
  "demo:owner": {
    label: "演示所有者",
    description: "模拟项目/作品所有者：体验委托、审核决定与发布授权的完整流程，不获得任何真实权限。",
  },
  "demo:creator": {
    label: "演示创作者",
    description: "模拟受委托的创作者：体验研究、创作与提交流程，不获得任何真实权限。",
  },
  "demo:reviewer": {
    label: "演示独立审核",
    description: "模拟独立专业审核身份：体验预检与审核决定流程，不获得任何真实权限。",
  },
  "demo:operator": {
    label: "演示运营",
    description: "模拟运营身份：体验治理队列与审计视角，不获得任何真实权限。",
  },
  "demo:reader": {
    label: "演示读者",
    description: "模拟普通注册读者：体验发现、探索、观看与个人空间，不获得任何真实权限。",
  },
};

/** 跨工作面一致的Demo TypedRef集合（dataMode 一律 DEMO，id 一律 demo: 命名空间）。 */
export const DEMO_TYPED_REFS = {
  project: {
    dataMode: "DEMO",
    type: "project",
    id: "demo:project/jinze-water-town-notes",
    sourceSurface: "studio",
  } satisfies TypedRefV1,
  explorationSession: {
    dataMode: "DEMO",
    type: "exploration_session",
    id: "demo:exploration-session/waterside-trails",
    sourceSurface: "exp",
  } satisfies TypedRefV1,
  workRevision: {
    dataMode: "DEMO",
    type: "work_revision",
    id: "demo:work-revision/jinze-bridges-chronicle",
    revision: "demo:revision/3",
    sourceSurface: "studio",
  } satisfies TypedRefV1,
  entityWananBridge: {
    dataMode: "DEMO",
    type: "entity",
    id: "demo:entity/wanan-bridge",
    sourceSurface: "home",
  } satisfies TypedRefV1,
  entityPujiBridge: {
    dataMode: "DEMO",
    type: "entity",
    id: "demo:entity/puji-bridge",
    sourceSurface: "home",
  } satisfies TypedRefV1,
  explorationFocus: {
    dataMode: "DEMO",
    type: "exploration_focus",
    id: "demo:exploration-focus/bridge-and-temple",
    sourceSurface: "exp",
  } satisfies TypedRefV1,
} as const;

export interface DemoMohenSuggestion {
  suggestionId: string;
  surface: string;
  title: string;
  summary: string;
  impactScope: string[];
  requiresConfirmation: boolean;
}

/** 全局MoHen确定性建议（各工作面一条；不含未审核的历史事实结论）。 */
export const DEMO_MOHEN_SUGGESTIONS: DemoMohenSuggestion[] = [
  {
    suggestionId: "demo:suggestion/home-1",
    surface: "home",
    title: "沿着桥与寺的线索继续漫游",
    summary: "你正在关注的水乡线索，可以继续沿「桥—寺—渡口」的脉络横向漫游，或进入EXP深挖其中一条。",
    impactScope: ["进入EXP探索"],
    requiresConfirmation: false,
  },
  {
    suggestionId: "demo:suggestion/exp-1",
    surface: "exp",
    title: "把当前焦点保存为探索候选",
    summary: "当前焦点可以形成一条探索候选；确认后进入你的探索路径，不会自动写入任何真实数据。",
    impactScope: ["Demo探索路径"],
    requiresConfirmation: true,
  },
  {
    suggestionId: "demo:suggestion/studio-1",
    surface: "studio",
    title: "围绕水乡桥寺关系整理研究提纲",
    summary: "可以就「桥与寺的空间/时间关系」整理一份研究提纲，作为后续创作委托的起点。",
    impactScope: ["Demo研究任务"],
    requiresConfirmation: true,
  },
  {
    suggestionId: "demo:suggestion/watch-1",
    surface: "watch",
    title: "继续上次的观看进度",
    summary: "Demo作品世界里有你上次标记的进度；可以回到对应章节继续观看。",
    impactScope: ["Demo观看进度"],
    requiresConfirmation: false,
  },
  {
    suggestionId: "demo:suggestion/personal-1",
    surface: "personal",
    title: "把水乡线索加入兴趣脉络",
    summary: "可以把最近关注的线索加入个人兴趣脉络；确认后仅写入DemoSession，不写真实个人数据。",
    impactScope: ["Demo个人兴趣"],
    requiresConfirmation: true,
  },
  {
    suggestionId: "demo:suggestion/admin-1",
    surface: "admin",
    title: "查看治理队列示例",
    summary: "可以查看Demo治理队列与审计时间线；所有队列条目均为模拟，不调用真实治理接口。",
    impactScope: ["Demo治理队列"],
    requiresConfirmation: false,
  },
];

/** 各工作面模拟任务完成后返回的Demo结果引用（与上面TypedRef集合一致）。 */
export const DEMO_MOHEN_RESULT_REFS: Record<string, TypedRefV1[]> = {
  home: [DEMO_TYPED_REFS.entityWananBridge, DEMO_TYPED_REFS.entityPujiBridge],
  exp: [DEMO_TYPED_REFS.explorationSession, DEMO_TYPED_REFS.explorationFocus],
  studio: [DEMO_TYPED_REFS.project, DEMO_TYPED_REFS.workRevision],
  watch: [DEMO_TYPED_REFS.workRevision],
  personal: [DEMO_TYPED_REFS.explorationFocus],
  admin: [DEMO_TYPED_REFS.workRevision],
};
