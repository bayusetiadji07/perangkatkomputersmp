import { lazy, Suspense, useEffect, useState } from 'react';
import { BadgeDef, MissionId, PageId, StudentState } from './types/lab';
import { BADGES } from './data/badgesData';
import { MISSIONS } from './data/missionsData';
import { applyQuizFinishState, calculateLevel, completeMissionState, QuizFinishPayload } from './utils/labLogic';
import { loadStudentState, resetStudentState, saveStudentState } from './utils/storage';
import { SidebarNav } from './components/SidebarNav';
import { HomePage } from './components/HomePage';
import { LearningMap } from './components/LearningMap';
import { MissionPage } from './components/MissionPage';
import { HardwareEncyclopedia } from './components/HardwareEncyclopedia';

const Lab3DPage = lazy(() =>
  import('./components/Lab3DPage').then((m) => ({ default: m.Lab3DPage }))
);
import { KnowledgeChallenge } from './components/KnowledgeChallenge';
import { AchievementPage } from './components/AchievementPage';
import { StudentProgress } from './components/StudentProgress';
import { CertificatePage } from './components/CertificatePage';
import { GuideModal } from './components/GuideModal';
import { BadgeToast } from './components/BadgeToast';

export default function App() {
  const [state, setState] = useState<StudentState>(() => loadStudentState());
  const [activePage, setActivePage] = useState<PageId>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'map';
      }
    }
    return 'home';
  });
  const [guideOpen, setGuideOpen] = useState(false);
  const [toastBadge, setToastBadge] = useState<BadgeDef | null>(null);

  useEffect(() => {
    saveStudentState(state);
  }, [state]);

  useEffect(() => {
    if (!toastBadge) return;
    const timer = window.setTimeout(() => setToastBadge(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toastBadge]);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCompleteMission = (
    missionId: MissionId,
    score: number,
    maxScore: number,
    xpReward: number
  ) => {
    setState((prev) => {
      const { nextState, newlyUnlockedBadge } = completeMissionState(
        prev,
        missionId,
        score,
        maxScore,
        xpReward
      );
      if (newlyUnlockedBadge) {
        const badgeObj = BADGES.find((b) => b.id === newlyUnlockedBadge) ?? null;
        if (badgeObj) {
          window.setTimeout(() => setToastBadge(badgeObj), 60);
        }
      }
      return nextState;
    });
  };

  const handleMarkInternalExplored = (componentId: string) => {
    setState((prev) => {
      if (prev.exploredInternalIds.includes(componentId)) return prev;
      return {
        ...prev,
        exploredInternalIds: [...prev.exploredInternalIds, componentId],
      };
    });
  };

  const handleFinishQuiz = (payload: QuizFinishPayload) => {
    setState((prev) => applyQuizFinishState(prev, payload).nextState);
  };

  const handleUpdateNickname = (nickname: string) => {
    setState((prev) => ({ ...prev, nickname }));
  };

  const handleResetAll = () => {
    const fresh = resetStudentState();
    setState(fresh);
    setToastBadge(null);
    setActivePage('home');
  };

  const { current: levelInfo } = calculateLevel(state.xp);
  const activeMission = MISSIONS.find((m) => m.pageId === activePage);

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row bg-[#0B1220] text-[#F8FAFC] lab-grid-bg"
      data-page={activePage}
    >
      <SidebarNav
        activePage={activePage}
        onNavigate={handleNavigate}
        completedCount={state.completedMissions.length}
        levelTitle={levelInfo.title}
        xp={state.xp}
        onOpenGuide={() => setGuideOpen(true)}
      />

      <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="max-w-[1180px] mx-auto">
          {activePage === 'home' && (
            <HomePage
              state={state}
              onNavigate={handleNavigate}
              onOpenGuide={() => setGuideOpen(true)}
            />
          )}

          {activePage === 'map' && (
            <LearningMap state={state} onNavigate={handleNavigate} />
          )}

          {activeMission && (
            <MissionPage
              mission={activeMission}
              state={state}
              onNavigate={handleNavigate}
              onCompleteMission={handleCompleteMission}
              onMarkInternalExplored={handleMarkInternalExplored}
            />
          )}

          {activePage === 'lab3d' && (
            <Suspense
              fallback={
                <div className="rounded-2xl bg-[#0B1220] border border-white/10 p-12 text-center text-sm text-slate-300">
                  Memuat Lab 3D…
                </div>
              }
            >
              <Lab3DPage
                exploredInternalIds={state.exploredInternalIds}
                onExploreInternal={handleMarkInternalExplored}
                onNavigate={handleNavigate}
              />
            </Suspense>
          )}

          {activePage === 'encyclopedia' && <HardwareEncyclopedia />}

          {activePage === 'quiz' && (
            <KnowledgeChallenge
              bestPercent={state.quizHistory.bestPercent}
              onFinishQuiz={handleFinishQuiz}
            />
          )}

          {activePage === 'achievements' && (
            <AchievementPage state={state} onNavigate={handleNavigate} />
          )}

          {activePage === 'progress' && (
            <StudentProgress
              state={state}
              onUpdateNickname={handleUpdateNickname}
              onResetAll={handleResetAll}
            />
          )}

          {activePage === 'certificate' && (
            <CertificatePage
              state={state}
              onUpdateNickname={handleUpdateNickname}
              onNavigate={handleNavigate}
            />
          )}
        </div>
      </main>

      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
      <BadgeToast badge={toastBadge} onDismiss={() => setToastBadge(null)} />
    </div>
  );
}
