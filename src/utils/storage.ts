import { StudentState } from '../types/lab';
import { createInitialState } from './labLogic';

const STORAGE_KEY = 'komputer_lab_progress_v1';

export function loadStudentState(): StudentState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createInitialState();
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<StudentState>;
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      completedMissions: Array.isArray(parsed.completedMissions)
        ? parsed.completedMissions.filter((n) => [1, 2, 3, 4, 5].includes(n))
        : [],
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
      exploredInternalIds: Array.isArray(parsed.exploredInternalIds)
        ? parsed.exploredInternalIds
        : [],
      missionRecords: {
        ...base.missionRecords,
        ...(parsed.missionRecords ?? {}),
      },
      quizHistory: {
        ...base.quizHistory,
        ...(parsed.quizHistory ?? {}),
        categoryBest: {
          ...base.quizHistory.categoryBest,
          ...(parsed.quizHistory?.categoryBest ?? {}),
        },
      },
    };
  } catch {
    return createInitialState();
  }
}

export function saveStudentState(state: StudentState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode failures silently
  }
}

export function resetStudentState(): StudentState {
  const fresh = createInitialState();
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  return fresh;
}
