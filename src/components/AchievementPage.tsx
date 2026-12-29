import React from 'react';
import { Award, CheckCircle2, FileBadge, Lock } from 'lucide-react';
import { BADGES, LEVELS } from '../data/badgesData';
import { PageId, StudentState } from '../types/lab';
import { calculateLevel } from '../utils/labLogic';

interface AchievementPageProps {
  state: StudentState;
  onNavigate: (page: PageId) => void;
}

export const AchievementPage: React.FC<AchievementPageProps> = ({
  state,
  onNavigate,
}) => {
  const { current, next, progressPercent } = calculateLevel(state.xp);
  const allComplete = state.completedMissions.length === 5;

  return (
    <div className="space-y-8">
      <header className="pb-5 border-b border-white/10">
        <p className="text-xs font-medium text-[#22D3EE]">Sistem Penghargaan</p>
        <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
          Badge & Jenjang Level
        </h1>
        <p className="mt-2 text-sm text-slate-300 max-w-2xl">
          Kumpulkan kelima badge dengan menyelesaikan setiap misi dan kumpulkan XP untuk naik level hingga Junior Technician.
        </p>
      </header>

      {/* Active Level Progress */}
      <section className="rounded-2xl bg-[#102A43] border border-white/10 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-400">Level Saat Ini</p>
            <h2 className="text-2xl font-bold text-[#F8FAFC] mt-0.5">{current.title}</h2>
            <p className="text-sm text-slate-300 mt-1">{current.description}</p>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <p className="text-xs text-slate-400">Total Poin Pengalaman</p>
            <p className="text-3xl font-bold font-mono tabular-nums text-[#F59E0B]">
              {state.xp} XP
            </p>
          </div>
        </div>

        <div>
          <div className="h-3 rounded-full bg-[#0B1220] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#22D3EE] to-[#F59E0B] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-xs text-slate-400 mt-2 tabular-nums">
            {next
              ? `${Math.max(0, next.minXp - state.xp)} XP lagi menuju level ${next.title}`
              : 'Kamu sudah mencapai level tertinggi di KOMPUTER LAB!'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {LEVELS.map((lv) => {
            const reached = state.xp >= lv.minXp;
            return (
              <div
                key={lv.level}
                className={`rounded-xl border p-4 ${
                  reached
                    ? 'bg-[#0B1220] border-[#0D9488]/60'
                    : 'bg-[#0B1220]/50 border-white/10 opacity-60'
                }`}
              >
                <p className="text-xs font-mono text-[#22D3EE]">
                  Level {lv.level} · {lv.minXp} XP
                </p>
                <p className="font-semibold text-sm text-[#F8FAFC] mt-1">{lv.title}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Badges Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[#F8FAFC]">Koleksi Badge</h2>
          <span className="text-xs font-mono tabular-nums text-[#F59E0B]">
            {state.unlockedBadges.length} / {BADGES.length} terbuka
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGES.map((badge) => {
            const unlocked = state.unlockedBadges.includes(badge.id);
            return (
              <article
                key={badge.id}
                className={`rounded-2xl border p-6 flex flex-col justify-between gap-4 ${
                  unlocked
                    ? 'bg-[#102A43] border-[#22D3EE]/50'
                    : 'bg-[#0B1220]/70 border-white/10 opacity-65'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className="w-12 h-12 rounded-2xl inline-flex items-center justify-center border border-white/10"
                      style={{
                        backgroundColor: unlocked ? `${badge.accent}22` : 'rgba(255,255,255,0.04)',
                        color: unlocked ? badge.accent : '#64748B',
                      }}
                    >
                      <Award className="w-6 h-6" />
                    </span>
                    {unlocked ? (
                      <CheckCircle2 className="w-5 h-5 text-[#2DD4BF]" aria-label="Badge diperoleh" />
                    ) : (
                      <Lock className="w-4 h-4 text-slate-500" aria-label="Badge terkunci" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Misi 0{badge.missionId}</p>
                    <h3 className="text-lg font-bold text-[#F8FAFC] mt-0.5">{badge.title}</h3>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                      {badge.description}
                    </p>
                  </div>
                </div>
                <p className="text-xs font-medium text-[#22D3EE]">
                  {unlocked ? 'Sudah diraih' : `Selesaikan Misi 0${badge.missionId} untuk membuka`}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Certificate Callout */}
      <section className="rounded-2xl bg-[#0D9488]/15 border border-[#0D9488]/50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <FileBadge className="w-7 h-7 text-[#2DD4BF] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-lg font-bold text-[#F8FAFC]">
              Sertifikat Junior Computer Technician
            </h2>
            <p className="text-sm text-slate-200 mt-0.5">
              {allComplete
                ? 'Semua 5 misi telah selesai. Sertifikatmu siap ditampilkan dan dicetak!'
                : `Selesaikan ${5 - state.completedMissions.length} misi lagi untuk membuka sertifikat resmi laboratorium.`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('certificate')}
          className="px-5 py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold whitespace-nowrap shrink-0"
        >
          Buka Sertifikat
        </button>
      </section>
    </div>
  );
};
