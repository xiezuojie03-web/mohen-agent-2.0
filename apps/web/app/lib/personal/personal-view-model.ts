// STC-04 Personal ViewModel（B3 §11.7.1）：把 Demo/Live 状态投影为 R4 五区可渲染结构。
// 纯函数：不触 React/网络/DB。候选明确标注推测/待确认，不混入正式兴趣。
import type { PersonalDemoSnapshot, PersonalInterestRecord } from "./demo-personal-fixtures";

export interface PersonalOverviewModel {
  confirmedInterestCount: number;
  pendingCandidateCount: number;
  resumeCount: number;
  inProgressJourneyCount: number;
  saveCount: number;
  noteCount: number;
  activeGrantCount: number;
}

export function deriveOverview(s: PersonalDemoSnapshot): PersonalOverviewModel {
  return {
    confirmedInterestCount: s.interests.filter((i) => i.status === "CONFIRMED").length,
    pendingCandidateCount: s.interests.filter((i) => i.status === "CANDIDATE").length,
    resumeCount: s.resumes.length,
    inProgressJourneyCount: s.journeys.filter((j) => j.status === "IN_PROGRESS").length,
    saveCount: s.saves.length,
    noteCount: s.notes.length,
    activeGrantCount: s.grants.filter((g) => g.status === "ACTIVE").length,
  };
}

export type InterestViewKind = "RELATION" | "TIMELINE";

/** 兴趣区可见条目：隐藏/拒绝的不进入脉络展示。 */
export function visibleInterests(s: PersonalDemoSnapshot): PersonalInterestRecord[] {
  return s.interests.filter((i) => i.status !== "HIDDEN" && i.status !== "REJECTED");
}

export const JOURNEY_STATUS_LABELS: Record<string, string> = {
  DRAFT: "草稿",
  IN_PROGRESS: "进行中",
  PAUSED: "暂停",
  ARCHIVED: "归档",
};

export const RESUME_TARGET_LABELS: Record<string, string> = {
  EXP: "探索 EXP",
  WATCH: "观看 WATCH",
  STUDIO: "创作 Studio",
  JOURNEY: "个人旅程",
};
