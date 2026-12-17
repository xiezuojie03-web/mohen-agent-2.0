// STC-04 Personal Demo Repository（B3 §11.7.1）：
// 只读/写统一 PersonalDemoState（sessionStorage）；不调用 /api/**、Supabase、Storage、LLM/Provider/邮件。
// 所有操作只产生 Demo 副作用，不写真实业务，也不推导隐式兴趣/进度。
import { readPersonalDemoState, writePersonalDemoState } from "./demo-personal-session";
import type {
  PersonalDemoSnapshot,
  PersonalInterestRecord,
  PersonalInterestStatus,
  PersonalJourneyRecord,
  PersonalJourneyStatus,
  PersonalNoteRecord,
  PersonalResumeRecord,
  PersonalSaveRecord,
} from "./demo-personal-fixtures";

function mutate(
  mutator: (s: PersonalDemoSnapshot) => PersonalDemoSnapshot,
): PersonalDemoSnapshot | null {
  const current = readPersonalDemoState();
  if (!current) return null;
  const next = mutator(current);
  writePersonalDemoState(next);
  return next;
}

function setInterestStatus(
  list: PersonalInterestRecord[],
  id: string,
  status: PersonalInterestStatus,
): PersonalInterestRecord[] {
  return list.map((i) => (i.id === id ? { ...i, status, updatedAt: new Date().toISOString() } : i));
}

export const personalDemoRepository = {
  confirmInterest(id: string) {
    return mutate((s) => ({ ...s, interests: setInterestStatus(s.interests, id, "CONFIRMED") }));
  },
  rejectInterest(id: string) {
    return mutate((s) => ({ ...s, interests: setInterestStatus(s.interests, id, "REJECTED") }));
  },
  hideInterest(id: string) {
    return mutate((s) => ({ ...s, interests: setInterestStatus(s.interests, id, "HIDDEN") }));
  },
  addSave(record: PersonalSaveRecord) {
    return mutate((s) => ({ ...s, saves: [record, ...s.saves] }));
  },
  addResume(record: PersonalResumeRecord) {
    return mutate((s) => ({ ...s, resumes: [record, ...s.resumes] }));
  },
  removeSave(id: string) {
    return mutate((s) => ({ ...s, saves: s.saves.filter((x) => x.id !== id) }));
  },
  addNote(record: PersonalNoteRecord) {
    return mutate((s) => ({ ...s, notes: [record, ...s.notes] }));
  },
  removeNote(id: string) {
    return mutate((s) => ({ ...s, notes: s.notes.filter((x) => x.id !== id) }));
  },
  addJourney(record: PersonalJourneyRecord) {
    return mutate((s) => ({ ...s, journeys: [record, ...s.journeys] }));
  },
  setJourneyStatus(id: string, status: PersonalJourneyStatus) {
    return mutate((s) => ({
      ...s,
      journeys: s.journeys.map((j) => (j.id === id ? { ...j, status } : j)),
    }));
  },
  revokeGrant(id: string) {
    return mutate((s) => ({
      ...s,
      grants: s.grants.map((g) => (g.id === id ? { ...g, status: "REVOKED" } : g)),
    }));
  },
};
