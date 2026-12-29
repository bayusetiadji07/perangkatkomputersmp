import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyQuizFinishState,
  calculateCompletionPercent,
  calculateLevel,
  calculateQuizBonusXp,
  completeMissionState,
  createInitialState,
  evaluateInternalMatching,
  evaluateIoSorting,
  evaluateMission1Selection,
  isMissionUnlocked,
  scoreQuizAnswers,
} from './labLogic';
import { IO_DEVICE_ITEMS, MISSION_1_ITEMS, SIMULATION_STEPS } from '../data/missionsData';
import { QUIZ_QUESTIONS } from '../data/quizData';

test('calculateLevel assigns correct level across XP thresholds', () => {
  assert.equal(calculateLevel(0).current.title, 'Computer Beginner');
  assert.equal(calculateLevel(200).current.title, 'Hardware Explorer');
  assert.equal(calculateLevel(450).current.title, 'Computer Specialist');
  assert.equal(calculateLevel(680).current.title, 'Junior Technician');
  assert.equal(calculateLevel(800).next, null);
  assert.equal(calculateLevel(800).progressPercent, 100);
});

test('isMissionUnlocked unlocks sequentially from mission 1 to 5', () => {
  assert.equal(isMissionUnlocked(1, []), true);
  assert.equal(isMissionUnlocked(2, []), false);
  assert.equal(isMissionUnlocked(2, [1]), true);
  assert.equal(isMissionUnlocked(3, [1]), false);
  assert.equal(isMissionUnlocked(5, [1, 2, 3, 4]), true);
});

test('calculateCompletionPercent handles duplicates and bounds', () => {
  assert.equal(calculateCompletionPercent([]), 0);
  assert.equal(calculateCompletionPercent([1, 2]), 40);
  assert.equal(calculateCompletionPercent([1, 1, 2, 3]), 60);
  assert.equal(calculateCompletionPercent([1, 2, 3, 4, 5]), 100);
});

test('evaluateMission1Selection rewards picking hardware and avoiding software', () => {
  const onlyHardwareIds = MISSION_1_ITEMS.filter((i) => i.isHardware).map((i) => i.id);
  const perfect = evaluateMission1Selection(onlyHardwareIds, MISSION_1_ITEMS);
  assert.equal(perfect.score, 10);
  assert.equal(perfect.passed, true);
  assert.equal(perfect.wrongHardwareIds.length, 0);

  const wrongPick = evaluateMission1Selection(['m1-word', 'm1-browser', 'm1-os'], MISSION_1_ITEMS);
  assert.equal(wrongPick.passed, false);
  assert.equal(wrongPick.wrongHardwareIds.length, 3);
});

test('evaluateIoSorting enforces >= 10 correct threshold', () => {
  const perfectMap: Record<string, 'input' | 'output'> = {};
  IO_DEVICE_ITEMS.forEach((d) => {
    perfectMap[d.id] = d.correctType;
  });
  assert.equal(evaluateIoSorting(perfectMap, IO_DEVICE_ITEMS, 10).score, 12);
  assert.equal(evaluateIoSorting(perfectMap, IO_DEVICE_ITEMS, 10).passed, true);

  const nineMap = { ...perfectMap };
  nineMap[IO_DEVICE_ITEMS[0].id] = IO_DEVICE_ITEMS[0].correctType === 'input' ? 'output' : 'input';
  nineMap[IO_DEVICE_ITEMS[1].id] = IO_DEVICE_ITEMS[1].correctType === 'input' ? 'output' : 'input';
  nineMap[IO_DEVICE_ITEMS[2].id] = IO_DEVICE_ITEMS[2].correctType === 'input' ? 'output' : 'input';
  const failed = evaluateIoSorting(nineMap, IO_DEVICE_ITEMS, 10);
  assert.equal(failed.score, 9);
  assert.equal(failed.passed, false);
});

test('evaluateInternalMatching checks matched component IDs', () => {
  const ids = ['cpu', 'motherboard', 'ram', 'ssd', 'hdd', 'gpu', 'psu', 'cooling'];
  const matches: Record<string, string> = {};
  ids.forEach((id) => {
    matches[id] = id;
  });
  const res = evaluateInternalMatching(matches, ids);
  assert.equal(res.score, 8);
  assert.equal(res.passed, true);
});

test('completeMissionState grants XP and badge once and sets cert date at mission 5', () => {
  let state = createInitialState();
  const r1 = completeMissionState(state, 1, 10, 10, 100);
  assert.equal(r1.newlyUnlockedBadge, 'badge-explorer');
  assert.equal(r1.nextState.xp, 100);

  // Replaying mission 1 does not double-award XP
  const r1Repeat = completeMissionState(r1.nextState, 1, 9, 10, 100);
  assert.equal(r1Repeat.newlyUnlockedBadge, null);
  assert.equal(r1Repeat.nextState.xp, 100);
  assert.equal(r1Repeat.nextState.missionRecords[1].bestScore, 10);
  assert.equal(r1Repeat.nextState.missionRecords[1].attempts, 2);

  state = r1.nextState;
  state = completeMissionState(state, 2, 12, 12, 120).nextState;
  state = completeMissionState(state, 3, 8, 8, 150).nextState;
  state = completeMissionState(state, 4, 6, 6, 130).nextState;
  const r5 = completeMissionState(state, 5, 5, 5, 180);
  assert.equal(r5.nextState.completedMissions.length, 5);
  assert.ok(r5.nextState.earnedCertAt);
});

test('scoreQuizAnswers counts 25 questions and computes category scores', () => {
  assert.equal(QUIZ_QUESTIONS.length, 25);
  const results: Record<string, boolean> = {};
  QUIZ_QUESTIONS.forEach((q, idx) => {
    results[q.id] = idx < 20;
  });
  const summary = scoreQuizAnswers(QUIZ_QUESTIONS, results);
  assert.equal(summary.correctCount, 20);
  assert.equal(summary.totalQuestions, 25);
  assert.equal(summary.percent, 80);
  assert.equal(summary.categoryScores[1]?.correct, 5);
  assert.equal(summary.categoryScores[5]?.correct, 0);
});

test('applyQuizFinishState separates category practice from full 25-question quiz record and XP bonus', () => {
  const initial = createInitialState();

  // Single-category 5/5 drill must NOT overwrite overall bestPercent or totalQuestions or add XP
  const drillRes = applyQuizFinishState(initial, {
    correctCount: 5,
    totalQuestions: 5,
    percent: 100,
    earnedXp: 105,
    isFullQuiz: false,
    categoryScores: { 1: { correct: 5, total: 5 } },
  });
  assert.equal(drillRes.awardedBonusXp, 0);
  assert.equal(drillRes.nextState.xp, 0);
  assert.equal(drillRes.nextState.quizHistory.bestPercent, 0);
  assert.equal(drillRes.nextState.quizHistory.totalQuestions, 25);
  assert.equal(drillRes.nextState.quizHistory.categoryBest[1], 100);
  assert.equal(drillRes.nextState.quizHistory.attempts, 1);

  // Full 25-question quiz sets bestPercent and awards exactly 50% rounded bonus XP
  const fullRes = applyQuizFinishState(drillRes.nextState, {
    correctCount: 20,
    totalQuestions: 25,
    percent: 80,
    earnedXp: 420,
    isFullQuiz: true,
    categoryScores: { 1: { correct: 4, total: 5 } },
  });
  assert.equal(fullRes.awardedBonusXp, 210);
  assert.equal(fullRes.isNewBest, true);
  assert.equal(fullRes.nextState.xp, 210);
  assert.equal(fullRes.nextState.quizHistory.bestPercent, 80);
  assert.equal(fullRes.nextState.quizHistory.lastScore, 20);
  assert.equal(fullRes.nextState.quizHistory.totalQuestions, 25);
  assert.equal(fullRes.nextState.quizHistory.categoryBest[1], 100);

  // Lower full-quiz retry adds 0 bonus XP
  assert.equal(calculateQuizBonusXp(80, 72, 360, true), 0);
});

test('SIMULATION_STEPS never routes storage directly to monitor', () => {
  const directStorageToMonitor = SIMULATION_STEPS.some(
    (s) => s.fromNode === 'storage' && s.toNode === 'monitor'
  );
  assert.equal(directStorageToMonitor, false);
  const step3 = SIMULATION_STEPS.find((s) => s.stepNumber === 3);
  const step4 = SIMULATION_STEPS.find((s) => s.stepNumber === 4);
  assert.equal(step3?.fromNode, 'ram');
  assert.equal(step3?.toNode, 'cpu');
  assert.equal(step4?.fromNode, 'ram');
  assert.equal(step4?.toNode, 'storage');
});
