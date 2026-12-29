export type PageId =
  | 'home'
  | 'map'
  | 'mission-1'
  | 'mission-2'
  | 'mission-3'
  | 'mission-4'
  | 'mission-5'
  | 'lab3d'
  | 'encyclopedia'
  | 'quiz'
  | 'achievements'
  | 'progress'
  | 'certificate';

export type MissionId = 1 | 2 | 3 | 4 | 5;

export type HardwareCategory =
  | 'input'
  | 'output'
  | 'process'
  | 'storage'
  | 'support';

export type PlacementScope = 'internal' | 'eksternal';

export interface HardwareItem {
  id: string;
  name: string;
  shortName: string;
  category: HardwareCategory;
  placement: PlacementScope;
  shortDesc: string;
  functionDesc: string;
  exampleUse: string;
  funFact: string;
  misconceptionNote?: string;
  keywords: string[];
  accentColor: string;
}

export interface MissionMeta {
  id: MissionId;
  pageId: PageId;
  code: string;
  title: string;
  subtitle: string;
  theme: string;
  briefing: string;
  objectives: string[];
  xpReward: number;
  badgeId: string;
  imagePath?: string;
  estimatedMinutes: number;
}

export interface Mission1Item {
  id: string;
  name: string;
  isHardware: boolean;
  categoryLabel: string;
  reason: string;
  iconId: string;
}

export interface IoDeviceItem {
  id: string;
  name: string;
  correctType: 'input' | 'output';
  hint: string;
  explanation: string;
}

export interface InternalMatchPrompt {
  componentId: string;
  name: string;
  functionClue: string;
}

export interface SimStep {
  stepNumber: number;
  id: string;
  title: string;
  stage: 'INPUT' | 'PROCESS' | 'MEMORY' | 'STORAGE' | 'OUTPUT';
  deviceIds: string[];
  summary: string;
  detail: string;
  exampleData: string;
  fromNode: string;
  toNode: string;
}

export interface TechCase {
  id: string;
  number: number;
  title: string;
  symptom: string;
  scenario: string;
  options: {
    id: string;
    label: string;
    iconId: string;
  }[];
  correctOptionIds: string[];
  bestPrimaryId: string;
  explanation: string;
  otherCausesNote: string;
  hint: string;
}

export type QuizQuestionType =
  | 'multiple-choice'
  | 'true-false'
  | 'matching'
  | 'categorize'
  | 'identify-image'
  | 'case-study';

export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizQuestion {
  id: string;
  missionCategory: MissionId;
  type: QuizQuestionType;
  prompt: string;
  imageIconId?: string;
  options?: QuizOption[];
  correctAnswer?: string;
  matchingPairs?: { left: string; right: string }[];
  categorizeItems?: { id: string; label: string; group: 'INPUT' | 'OUTPUT' | 'INTERNAL' | 'EKSTERNAL' }[];
  categorizeGroups?: ('INPUT' | 'OUTPUT' | 'INTERNAL' | 'EKSTERNAL')[];
  hint: string;
  explanation: string;
  xp: number;
}

export interface BadgeDef {
  id: string;
  title: string;
  missionId: MissionId;
  description: string;
  accent: string;
}

export interface LevelDef {
  level: number;
  title: string;
  minXp: number;
  maxXp: number;
  description: string;
}

export interface MissionScoreRecord {
  completed: boolean;
  bestScore: number;
  maxScore: number;
  attempts: number;
  completedAt?: string;
}

export interface QuizHistoryRecord {
  bestPercent: number;
  lastScore: number;
  totalQuestions: number;
  attempts: number;
  categoryBest: Partial<Record<MissionId, number>>;
}

export interface StudentState {
  nickname: string;
  xp: number;
  completedMissions: MissionId[];
  missionRecords: Record<MissionId, MissionScoreRecord>;
  quizHistory: QuizHistoryRecord;
  unlockedBadges: string[];
  exploredInternalIds: string[];
  earnedCertAt?: string;
}
