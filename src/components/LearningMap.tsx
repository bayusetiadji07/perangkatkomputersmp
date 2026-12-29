import React from 'react';
import { ArrowRight, CheckCircle2, Clock, Lock, RotateCcw } from 'lucide-react';
import { MissionId, PageId, StudentState } from '../types/lab';
import { MISSIONS } from '../data/missionsData';
import { calculateCompletionPercent, isMissionUnlocked } from '../utils/labLogic';

interface LearningMapProps {
  state: StudentState;
  onNavigate: (page: PageId) => void;
}

export const LearningMap: React.FC<LearningMapProps> = ({ state, onNavigate }) => {
  const completionPct = calculateCompletionPercent(state.completedMissions);

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <p className="text-xs font-medium text-[#22D3EE]">Peta Petualangan Laboratorium</p>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
            Peta 5 Misi Perangkat Keras
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl">
            Setiap misi terbuka setelah misi sebelumnya selesai. Kamu dapat mengulang misi kapan saja untuk memperdalam pemahaman.
          </p>
        </div>

        <div className="rounded-xl bg-[#102A43] border border-white/10 px-5 py-3 shrink-0">
          <p className="text-xs text-slate-400">Kemajuan Peta</p>
          <p className="text-xl font-bold font-mono tabular-nums text-[#22D3EE]">
            {state.completedMissions.length}/5 misi · {completionPct}%
          </p>
        </div>
      </header>

      <div className="relative space-y-5">
        {MISSIONS.map((mission, idx) => {
          const unlocked = isMissionUnlocked(mission.id as MissionId, state.completedMissions);
          const record = state.missionRecords[mission.id as MissionId];
          const completed = record.completed;

          return (
            <div key={mission.id} className="relative flex items-stretch gap-4 sm:gap-6">
              {/* Station Connector Spine */}
              <div className="hidden sm:flex flex-col items-center shrink-0 w-12">
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center font-mono font-bold text-sm border-2 ${
                    completed
                      ? 'bg-[#0D9488] border-[#22D3EE] text-white'
                      : unlocked
                        ? 'bg-[#2563EB] border-[#22D3EE] text-white'
                        : 'bg-[#0B1220] border-white/15 text-slate-500'
                  }`}
                >
                  {completed ? <CheckCircle2 className="w-5 h-5" /> : unlocked ? `0${mission.id}` : <Lock className="w-4 h-4" />}
                </div>
                {idx < MISSIONS.length - 1 && (
                  <div
                    className={`w-0.5 flex-1 my-2 ${
                      completed ? 'bg-[#0D9488]' : 'bg-white/10'
                    }`}
                  />
                )}
              </div>

              {/* Station Card */}
              <article
                className={`flex-1 rounded-2xl border p-5 sm:p-6 transition-colors ${
                  completed
                    ? 'bg-[#102A43] border-[#0D9488]/60'
                    : unlocked
                      ? 'bg-[#102A43] border-[#22D3EE]/50'
                      : 'bg-[#0B1220]/70 border-white/10 opacity-70'
                }`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                  <div className="lg:col-span-8 space-y-3">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                      <span className="font-mono font-semibold text-[#22D3EE]">{mission.code}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {mission.estimatedMinutes} menit
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-[#F59E0B]">
                        +{mission.xpReward} XP
                      </span>
                      {completed && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#2DD4BF] font-medium tabular-nums">
                            Selesai (Skor terbaik: {record.bestScore}/{record.maxScore})
                          </span>
                        </>
                      )}
                    </div>

                    <h2 className="text-2xl font-bold text-[#F8FAFC]">
                      {mission.title}
                    </h2>
                    <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                      {mission.briefing}
                    </p>
                  </div>

                  <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3">
                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => onNavigate(mission.pageId)}
                        className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap w-full sm:w-auto lg:w-full ${
                          completed
                            ? 'bg-[#0B1220] hover:bg-[#0F2337] text-[#22D3EE] border border-[#0D9488]/60'
                            : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                        }`}
                      >
                        {completed ? (
                          <>
                            <RotateCcw className="w-4 h-4" />
                            <span>Ulangi Misi</span>
                          </>
                        ) : (
                          <>
                            <span>Mulai {mission.code}</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/5 text-slate-400 text-sm font-medium border border-white/10 w-full sm:w-auto lg:w-full">
                        <Lock className="w-4 h-4" />
                        <span>Terkunci (Selesaikan Misi 0{mission.id - 1})</span>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            </div>
          );
        })}
      </div>
    </div>
  );
};
