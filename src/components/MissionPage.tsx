import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { MissionId, MissionMeta, PageId, StudentState } from '../types/lab';
import { isMissionUnlocked } from '../utils/labLogic';
import { HardwareExplorer } from './missions/HardwareExplorer';
import { InputOutputLab } from './missions/InputOutputLab';
import { InternalComponentLab } from './missions/InternalComponentLab';
import { WorkingSystemSimulation } from './missions/WorkingSystemSimulation';
import { TechnicianChallenge } from './missions/TechnicianChallenge';

interface MissionPageProps {
  mission: MissionMeta;
  state: StudentState;
  onNavigate: (page: PageId) => void;
  onCompleteMission: (missionId: MissionId, score: number, maxScore: number, xpReward: number) => void;
  onMarkInternalExplored: (componentId: string) => void;
}

export const MissionPage: React.FC<MissionPageProps> = ({
  mission,
  state,
  onNavigate,
  onCompleteMission,
  onMarkInternalExplored,
}) => {
  const unlocked = isMissionUnlocked(mission.id, state.completedMissions);
  const completed = state.completedMissions.includes(mission.id);
  const nextPage = mission.id < 5 ? (`mission-${mission.id + 1}` as PageId) : 'certificate';

  if (!unlocked) {
    return (
      <div className="rounded-2xl bg-[#102A43] border border-white/10 p-8 text-center space-y-4">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/5 text-slate-300">
          <Lock className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-[#F8FAFC]">
          {mission.code} Masih Terkunci
        </h1>
        <p className="text-sm text-slate-300 max-w-md mx-auto">
          Selesaikan Misi 0{mission.id - 1} terlebih dahulu untuk membuka {mission.title}.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('map')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Peta Misi</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header / Briefing */}
      <header className="space-y-4 pb-5 border-b border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-[#22D3EE] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Peta Misi</span>
          </button>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="font-mono text-[#22D3EE]">{mission.code}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-[#F59E0B]">
              Hadiah: {mission.xpReward} XP
            </span>
            {completed && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#2DD4BF] font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Selesai
                </span>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
              {mission.title}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
              {mission.briefing}
            </p>
          </div>
          <div className="lg:col-span-4 rounded-xl bg-[#102A43] border border-white/10 p-4">
            <p className="text-xs font-semibold text-[#22D3EE]">Tujuan Misi</p>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-300 list-disc pl-4 leading-relaxed">
              {mission.objectives.map((obj) => (
                <li key={obj}>{obj}</li>
              ))}
            </ul>
          </div>
        </div>
      </header>

      {/* Active Mission Module */}
      {mission.id === 1 && (
        <HardwareExplorer
          onComplete={(score, max) => onCompleteMission(1, score, max, mission.xpReward)}
          alreadyCompleted={completed}
        />
      )}
      {mission.id === 2 && (
        <InputOutputLab
          onComplete={(score, max) => onCompleteMission(2, score, max, mission.xpReward)}
          alreadyCompleted={completed}
        />
      )}
      {mission.id === 3 && (
        <InternalComponentLab
          exploredIds={state.exploredInternalIds}
          onExplore={onMarkInternalExplored}
          onComplete={(score, max) => onCompleteMission(3, score, max, mission.xpReward)}
          alreadyCompleted={completed}
        />
      )}
      {mission.id === 4 && (
        <WorkingSystemSimulation
          onComplete={(score, max) => onCompleteMission(4, score, max, mission.xpReward)}
          alreadyCompleted={completed}
        />
      )}
      {mission.id === 5 && (
        <TechnicianChallenge
          onComplete={(score, max) => onCompleteMission(5, score, max, mission.xpReward)}
          alreadyCompleted={completed}
        />
      )}

      {/* Next Step Navigation Banner */}
      {completed && (
        <div className="rounded-2xl bg-[#0D9488]/15 border border-[#0D9488]/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#2DD4BF]">
              Misi 0{mission.id} Tuntas
            </p>
            <p className="text-base font-semibold text-[#F8FAFC] mt-0.5">
              {mission.id < 5
                ? `Misi 0${mission.id + 1} sekarang terbuka dan siap kamu jelajahi!`
                : 'Selamat! Semua 5 misi selesai — sertifikat teknisi junior sudah terbuka.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(nextPage)}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <span>{mission.id < 5 ? `Lanjut ke Misi 0${mission.id + 1}` : 'Lihat Sertifikat'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
