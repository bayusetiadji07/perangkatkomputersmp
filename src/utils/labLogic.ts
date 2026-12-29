import {
  IoDeviceItem,
  LevelDef,
  Mission1Item,
  MissionId,
  QuizQuestion,
  StudentState,
} from '../types/lab';
import { LEVELS } from '../data/badgesData';

export const MISSION_ORDER: MissionId[] = [1, 2, 3, 4, 5];

export function createInitialState(): StudentState {
  return {
    nickname: '',
    xp: 0,
    completedMissions: [],
    missionRecords: {
      1: { completed: false, bestScore: 0, maxScore: 10, attempts: 0 },
      2: { completed: false, bestScore: 0, maxScore: 12, attempts: 0 },
      3: { completed: false, bestScore: 0, maxScore: 8, attempts: 0 },
      4: { completed: false, bestScore: 0, maxScore: 6, attempts: 0 },
      5: { completed: false, bestScore: 0, maxScore: 5, attempts: 0 },
    },
    quizHistory: {
      bestPercent: 0,
      lastScore: 0,
      totalQuestions: 25,
      attempts: 0,
      categoryBest: {},
    },
    unlockedBadges: [],
    exploredInternalIds: [],
  };
}

export function calculateLevel(xp: number): {
  current: LevelDef;
  next: LevelDef | null;
  progressPercent: number;
} {
  const safeXp = Math.max(0, Math.floor(xp));
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (safeXp >= LEVELS[i].minXp) {
      idx = i;
    }
  }
  const current = LEVELS[idx];
  const next = idx < LEVELS.length - 1 ? LEVELS[idx + 1] : null;
  if (!next) {
    return { current, next: null, progressPercent: 100 };
  }
  const span = next.minXp - current.minXp;
  const filled = safeXp - current.minXp;
  const progressPercent = Math.min(100, Math.max(0, Math.round((filled / span) * 100)));
  return { current, next, progressPercent };
}

export function calculateCompletionPercent(completedMissions: MissionId[]): number {
  const unique = new Set(completedMissions.filter((id) => MISSION_ORDER.includes(id)));
  return Math.round((unique.size / MISSION_ORDER.length) * 100);
}

export function isMissionUnlocked(
  missionId: MissionId,
  completedMissions: MissionId[]
): boolean {
  if (missionId === 1) return true;
  return completedMissions.includes((missionId - 1) as MissionId);
}

export function getBadgeIdForMission(missionId: MissionId): string {
  const map: Record<MissionId, string> = {
    1: 'badge-explorer',
    2: 'badge-io',
    3: 'badge-engineer',
    4: 'badge-analyst',
    5: 'badge-technician',
  };
  return map[missionId];
}

export function evaluateMission1Selection(
  selectedIds: string[],
  items: Mission1Item[]
): {
  correctHardwareIds: string[];
  wrongHardwareIds: string[];
  missedHardwareIds: string[];
  score: number;
  total: number;
  passed: boolean;
} {
  const selectedSet = new Set(selectedIds);
  const correctHardwareIds: string[] = [];
  const wrongHardwareIds: string[] = [];
  const missedHardwareIds: string[] = [];
  let score = 0;

  for (const item of items) {
    const picked = selectedSet.has(item.id);
    if (item.isHardware && picked) {
      correctHardwareIds.push(item.id);
      score += 1;
    } else if (item.isHardware && !picked) {
      missedHardwareIds.push(item.id);
    } else if (!item.isHardware && picked) {
      wrongHardwareIds.push(item.id);
    } else {
      // Correctly ignored software
      score += 1;
    }
  }

  return {
    correctHardwareIds,
    wrongHardwareIds,
    missedHardwareIds,
    score,
    total: items.length,
    passed: score >= 8,
  };
}

export function evaluateIoSorting(
  placements: Record<string, 'input' | 'output' | undefined>,
  items: IoDeviceItem[],
  passingThreshold = 10
): {
  correctIds: string[];
  wrongIds: string[];
  unplacedIds: string[];
  score: number;
  total: number;
  passed: boolean;
} {
  const correctIds: string[] = [];
  const wrongIds: string[] = [];
  const unplacedIds: string[] = [];

  for (const item of items) {
    const placed = placements[item.id];
    if (!placed) {
      unplacedIds.push(item.id);
    } else if (placed === item.correctType) {
      correctIds.push(item.id);
    } else {
      wrongIds.push(item.id);
    }
  }

  const score = correctIds.length;
  return {
    correctIds,
    wrongIds,
    unplacedIds,
    score,
    total: items.length,
    passed: score >= passingThreshold,
  };
}

export function evaluateInternalMatching(
  userMatches: Record<string, string | undefined>,
  expectedIds: string[]
): {
  correctIds: string[];
  wrongIds: string[];
  score: number;
  total: number;
  passed: boolean;
} {
  const correctIds: string[] = [];
  const wrongIds: string[] = [];

  for (const id of expectedIds) {
    if (userMatches[id] === id) {
      correctIds.push(id);
    } else {
      wrongIds.push(id);
    }
  }

  return {
    correctIds,
    wrongIds,
    score: correctIds.length,
    total: expectedIds.length,
    passed: correctIds.length >= Math.min(6, expectedIds.length),
  };
}

export function scoreQuizAnswers(
  questions: QuizQuestion[],
  results: Record<string, boolean>
): {
  correctCount: number;
  totalQuestions: number;
  percent: number;
  earnedXp: number;
  categoryScores: Partial<Record<MissionId, { correct: number; total: number }>>;
} {
  let correctCount = 0;
  let earnedXp = 0;
  const categoryScores: Partial<Record<MissionId, { correct: number; total: number }>> = {};

  for (const q of questions) {
    const prev = categoryScores[q.missionCategory] ?? { correct: 0, total: 0 };
    const isCorrect = results[q.id] === true;
    prev.total += 1;
    if (isCorrect) {
      correctCount += 1;
      earnedXp += q.xp;
      prev.correct += 1;
    }
    categoryScores[q.missionCategory] = prev;
  }

  const totalQuestions = questions.length;
  const percent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return {
    correctCount,
    totalQuestions,
    percent,
    earnedXp,
    categoryScores,
  };
}

export function completeMissionState(
  state: StudentState,
  missionId: MissionId,
  score: number,
  maxScore: number,
  xpReward: number
): { nextState: StudentState; newlyUnlockedBadge: string | null } {
  const alreadyCompleted = state.completedMissions.includes(missionId);
  const completedMissions: MissionId[] = alreadyCompleted
    ? state.completedMissions
    : [...state.completedMissions, missionId].sort((a, b) => a - b);

  const prevRecord = state.missionRecords[missionId];
  const badgeId = getBadgeIdForMission(missionId);
  const hadBadge = state.unlockedBadges.includes(badgeId);
  const unlockedBadges = hadBadge
    ? state.unlockedBadges
    : [...state.unlockedBadges, badgeId];

  const earnedXp = alreadyCompleted ? 0 : xpReward;
  const nowIso = new Date().toISOString();

  const nextState: StudentState = {
    ...state,
    xp: state.xp + earnedXp,
    completedMissions,
    unlockedBadges,
    earnedCertAt:
      completedMissions.length === MISSION_ORDER.length
        ? state.earnedCertAt ?? nowIso
        : state.earnedCertAt,
    missionRecords: {
      ...state.missionRecords,
      [missionId]: {
        completed: true,
        bestScore: Math.max(prevRecord.bestScore, score),
        maxScore,
        attempts: prevRecord.attempts + 1,
        completedAt: prevRecord.completedAt ?? nowIso,
      },
    },
  };

  return {
    nextState,
    newlyUnlockedBadge: hadBadge ? null : badgeId,
  };
}

export interface QuizFinishPayload {
  correctCount: number;
  totalQuestions: number;
  percent: number;
  earnedXp: number;
  isFullQuiz: boolean;
  categoryScores: Partial<Record<MissionId, { correct: number; total: number }>>;
}

export function calculateQuizBonusXp(
  previousBestPercent: number,
  percent: number,
  earnedXp: number,
  isFullQuiz: boolean
): number {
  if (!isFullQuiz) return 0;
  return percent > previousBestPercent ? Math.round(earnedXp * 0.5) : 0;
}

export function applyQuizFinishState(
  state: StudentState,
  payload: QuizFinishPayload
): { nextState: StudentState; awardedBonusXp: number; isNewBest: boolean } {
  const updatedCategoryBest = { ...state.quizHistory.categoryBest };
  (Object.entries(payload.categoryScores) as [string, { correct: number; total: number }][]).forEach(
    ([k, val]) => {
      const mid = Number(k) as MissionId;
      const pct = val.total > 0 ? Math.round((val.correct / val.total) * 100) : 0;
      updatedCategoryBest[mid] = Math.max(updatedCategoryBest[mid] ?? 0, pct);
    }
  );

  const isNewBest = payload.isFullQuiz && payload.percent > state.quizHistory.bestPercent;
  const awardedBonusXp = calculateQuizBonusXp(
    state.quizHistory.bestPercent,
    payload.percent,
    payload.earnedXp,
    payload.isFullQuiz
  );

  const nextState: StudentState = {
    ...state,
    xp: state.xp + awardedBonusXp,
    quizHistory: {
      bestPercent: payload.isFullQuiz
        ? Math.max(state.quizHistory.bestPercent, payload.percent)
        : state.quizHistory.bestPercent,
      lastScore: payload.isFullQuiz ? payload.correctCount : state.quizHistory.lastScore,
      totalQuestions: payload.isFullQuiz
        ? payload.totalQuestions
        : state.quizHistory.totalQuestions,
      attempts: state.quizHistory.attempts + 1,
      categoryBest: updatedCategoryBest,
    },
  };

  return { nextState, awardedBonusXp, isNewBest };
}

export function formatIndonesianDate(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}
