// C-02/C-03 演示关系边（B3 §11.9.1，Demo 范围内唯一关系表）：
// 一条边表示「某个策展/探索对象」与「某件演示作品」的对应关系，供 HOME、EXP、WATCH 三端共用，
// 避免各端各写一份映射导致身份不一致。
//
// 边界：
// - 这里的边是演示关系，不是已核验的历史因果、传播或地理邻近证据（H-13 仍 HOLD）；
// - 目标端仍必须按精确 work+revision 在发布投影中重验，关系边本身不授予消费资格；
// - Live 模式下这些边一律不生效：Live 相关探索由 H-13 证据门单独决定。

export interface DemoWatchLink {
  workId: string;
  revision: string;
  /** 打开作品时默认落到第几章（0 基）。 */
  chapter: number;
  /** EXP 侧对象 typed ref（demo: 命名空间）；没有则不从 EXP 进入本作品。 */
  expObjectRef: string | null;
  /** HOME 侧策展对象 typed ref（demo: 命名空间）；没有则不从 HOME 卡片进入。 */
  homeSubjectRef: string | null;
  /** 关系说明（展示给用户，避免把演示关系当成已证历史关系）。 */
  relationNote: string;
}

export const DEMO_WATCH_LINKS: DemoWatchLink[] = [
  {
    workId: "demo:work/jinze-bridges-chronicle",
    revision: "demo:revision/3",
    chapter: 0,
    expObjectRef: "demo:entity/wanan-bridge",
    homeSubjectRef: null,
    relationNote: "演示关系：本作品围绕万安桥与桥—寺—渡的空间线索，不证明其历史因果关系。",
  },
  {
    workId: "demo:work/waterside-temples",
    revision: "demo:revision/1",
    chapter: 0,
    expObjectRef: "demo:entity/yihao-temple",
    homeSubjectRef: null,
    relationNote: "演示关系：本作品讨论寺院选址与水道，寺址历史位置仍待核。",
  },
  {
    workId: "demo:work/waterside-daily-life",
    revision: "demo:revision/2",
    chapter: 0,
    expObjectRef: "demo:entity/jinze-dock",
    homeSubjectRef: null,
    relationNote: "演示关系：本作品围绕渡口与日常往来，航线与存废年代仍缺证据。",
  },
  {
    workId: "demo:work/home-shanghai-maps",
    revision: "demo:revision/1",
    chapter: 0,
    expObjectRef: null,
    homeSubjectRef: "demo:home-item/shanghai",
    relationNote: "演示关系：本作品以首页那张两张地图的策展卡为题材；同址配准未完成。",
  },
  {
    workId: "demo:work/home-waterfront-records",
    revision: "demo:revision/1",
    chapter: 0,
    expObjectRef: null,
    homeSubjectRef: "demo:home-item/waterfront",
    relationNote: "演示关系：本作品并置地图与水岸照片；拍摄点与视向未核，不作同地断言。",
  },
];

export function linkForExpObject(expObjectRef: string | null | undefined): DemoWatchLink | null {
  if (!expObjectRef) return null;
  return DEMO_WATCH_LINKS.find((link) => link.expObjectRef && link.expObjectRef === expObjectRef) ?? null;
}

export function linkForHomeSubject(homeSubjectRef: string | null | undefined): DemoWatchLink | null {
  if (!homeSubjectRef) return null;
  return DEMO_WATCH_LINKS.find((link) => link.homeSubjectRef === homeSubjectRef) ?? null;
}

export function linkForWatchWork(workId: string | null | undefined): DemoWatchLink | null {
  if (!workId) return null;
  return DEMO_WATCH_LINKS.find((link) => link.workId === workId) ?? null;
}
