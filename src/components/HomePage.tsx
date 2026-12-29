import React from 'react';
import { ArrowRight, Award, BookOpen, Box, Compass, HelpCircle, Lock, CheckCircle2 } from 'lucide-react';
import { MissionId, PageId, StudentState } from '../types/lab';
import { MISSIONS } from '../data/missionsData';
import {
  calculateCompletionPercent,
  calculateLevel,
  isMissionUnlocked,
} from '../utils/labLogic';

interface HomePageProps {
  state: StudentState;
  onNavigate: (page: PageId) => void;
  onOpenGuide: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  state,
  onNavigate,
  onOpenGuide,
}) => {
  const { current, next, progressPercent } = calculateLevel(state.xp);
  const completionPct = calculateCompletionPercent(state.completedMissions);
  const nextMission =
    MISSIONS.find((m) => !state.completedMissions.includes(m.id)) ?? MISSIONS[0];

  return (
    <div className="space-y-8">
      {/* Hero Split */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-7 flex flex-col justify-between rounded-2xl bg-[#102A43] border border-white/10 p-6 sm:p-8">
          <div>
            <p className="text-xs font-medium text-[#22D3EE] tracking-wide">
              Virtual Computer Hardware Exploration · Informatika Kelas VII SMP
            </p>
            <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.12] tracking-tight text-[#F8FAFC]">
              Kenali Komponennya, Pahami Cara Kerjanya!
            </h1>
            <p className="mt-4 text-base text-slate-300 max-w-2xl leading-relaxed">
              {state.nickname
                ? `Selamat datang kembali, ${state.nickname}. `
                : 'Selamat datang, calon teknisi. '}
              Masuki laboratorium komputer virtual, selesaikan lima misi interaktif, eksplorasi bagian dalam komputer secara 3D, dan raih sertifikat Junior Computer Technician.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
            >
              <Compass className="w-4 h-4" />
              <span>MULAI PETUALANGAN</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#0B1220] hover:bg-[#0F2337] text-[#F8FAFC] border border-white/15 font-medium text-sm transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4 text-[#22D3EE]" />
              <span>PANDUAN BELAJAR</span>
            </button>
          </div>
        </div>

        {/* Hero Workstation Illustration */}
        <div className="xl:col-span-5 relative rounded-2xl overflow-hidden bg-[#0F2337] border border-white/10 min-h-[260px] flex flex-col justify-end">
          <img
            src="/src/assets/images/hero_komputer_lab_1798514070004.jpg"
            alt="Ilustrasi meja laboratorium komputer desktop modern dengan monitor, keyboard, mouse, dan casing transparan"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220]/95 via-[#0B1220]/55 to-transparent" />
          <div className="relative p-5 sm:p-6">
            <p className="text-xs text-[#22D3EE]">Laboratorium Siap Digunakan</p>
            <p className="text-lg font-semibold text-[#F8FAFC] mt-0.5">
              {nextMission.code}: {nextMission.title}
            </p>
            <p className="text-xs text-slate-300 mt-1">{nextMission.subtitle}</p>
          </div>
        </div>
      </section>

      {/* Progress & Level Summary Strip */}
      <section
        aria-label="Ringkasan Progres Belajar"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="rounded-2xl bg-[#102A43] border border-white/10 p-5">
          <p className="text-xs text-slate-400">Level Teknisi</p>
          <p className="mt-1.5 text-xl font-bold text-[#F8FAFC]">{current.title}</p>
          <div className="mt-3 h-2 rounded-full bg-[#0B1220] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#F59E0B] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-400 tabular-nums">
            {next ? `${state.xp} / ${next.minXp} XP menuju ${next.title}` : `${state.xp} XP · Level Maksimal`}
          </p>
        </div>

        <div className="rounded-2xl bg-[#102A43] border border-white/10 p-5">
          <p className="text-xs text-slate-400">Misi Selesai</p>
          <p className="mt-1.5 text-3xl font-bold font-mono tabular-nums text-[#22D3EE]">
            {state.completedMissions.length} / 5
          </p>
          <p className="mt-2 text-xs text-slate-400">
            {state.completedMissions.length === 5
              ? 'Semua misi berhasil dituntaskan!'
              : 'Buka misi berurutan di Peta Misi.'}
          </p>
        </div>

        <div className="rounded-2xl bg-[#102A43] border border-white/10 p-5">
          <p className="text-xs text-slate-400">Persentase Penyelesaian</p>
          <p className="mt-1.5 text-3xl font-bold font-mono tabular-nums text-[#0D9488]">
            {completionPct}%
          </p>
          <div className="mt-3 h-2 rounded-full bg-[#0B1220] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0D9488] to-[#22D3EE] transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-[#102A43] border border-white/10 p-5">
          <p className="text-xs text-slate-400">Badge Terkumpul</p>
          <p className="mt-1.5 text-3xl font-bold font-mono tabular-nums text-[#F59E0B]">
            {state.unlockedBadges.length} / 5
          </p>
          <button
            type="button"
            onClick={() => onNavigate('achievements')}
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#22D3EE] hover:underline"
          >
            <Award className="w-3.5 h-3.5" />
            Lihat penghargaan
          </button>
        </div>
      </section>

      {/* Quick Mission Overview */}
      <section aria-labelledby="home-missions-heading">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
          <div>
            <h2 id="home-missions-heading" className="text-2xl font-bold text-[#F8FAFC]">
              Lima Stasiun Laboratorium
            </h2>
            <p className="text-sm text-slate-400 mt-0.5">
              Klik stasiun yang sudah terbuka untuk langsung memulai belajar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="text-sm font-medium text-[#22D3EE] hover:underline inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            Buka Peta Misi
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          {MISSIONS.map((mission) => {
            const unlocked = isMissionUnlocked(mission.id as MissionId, state.completedMissions);
            const completed = state.completedMissions.includes(mission.id as MissionId);
            return (
              <button
                key={mission.id}
                type="button"
                disabled={!unlocked}
                onClick={() => onNavigate(mission.pageId)}
                className={`text-left rounded-2xl p-5 border transition-all flex flex-col justify-between min-h-[168px] ${
                  completed
                    ? 'bg-[#102A43] border-[#0D9488]/60 hover:border-[#22D3EE]'
                    : unlocked
                      ? 'bg-[#102A43] border-white/15 hover:border-[#22D3EE] hover:-translate-y-0.5'
                      : 'bg-[#0B1220]/70 border-white/5 opacity-60 cursor-not-allowed'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[#22D3EE]">{mission.code}</span>
                    {completed ? (
                      <CheckCircle2 className="w-4 h-4 text-[#0D9488]" aria-label="Selesai" />
                    ) : !unlocked ? (
                      <Lock className="w-4 h-4 text-slate-400" aria-label="Terkunci" />
                    ) : (
                      <span className="text-[#F59E0B] font-mono tabular-nums">+{mission.xpReward} XP</span>
                    )}
                  </div>
                  <h3 className="mt-2.5 font-semibold text-base text-[#F8FAFC] leading-snug">
                    {mission.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                    {mission.subtitle}
                  </p>
                </div>
                <div className="mt-4 text-xs font-medium text-[#22D3EE]">
                  {completed ? 'Ulangi misi' : unlocked ? 'Masuk stasiun' : 'Selesaikan misi sebelumnya'}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Secondary Quick Links */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('lab3d')}
          className="text-left rounded-2xl bg-[#102A43] border border-[#22D3EE]/35 hover:border-[#22D3EE] p-6 transition-colors flex items-start gap-4"
        >
          <span className="w-11 h-11 rounded-xl bg-[#2563EB]/25 text-[#22D3EE] inline-flex items-center justify-center shrink-0">
            <Box className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-lg font-semibold text-[#F8FAFC]">Lab 3D Interaktif</h3>
            <p className="text-sm text-slate-300 mt-1">
              Jelajahi meja kerja komputer 3D, amati aliran data di kabel, lalu bedah isi casing PC secara langsung.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('encyclopedia')}
          className="text-left rounded-2xl bg-[#102A43] border border-white/10 hover:border-[#22D3EE]/60 p-6 transition-colors flex items-start gap-4"
        >
          <span className="w-11 h-11 rounded-xl bg-[#0D9488]/20 text-[#22D3EE] inline-flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-lg font-semibold text-[#F8FAFC]">Ensiklopedia Perangkat Keras</h3>
            <p className="text-sm text-slate-300 mt-1">
              Cari dan pelajari 20 komponen komputer lengkap dengan ilustrasi, contoh pemakaian, dan fakta menarik.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('quiz')}
          className="text-left rounded-2xl bg-[#102A43] border border-white/10 hover:border-[#F59E0B]/60 p-6 transition-colors flex items-start gap-4"
        >
          <span className="w-11 h-11 rounded-xl bg-[#F59E0B]/20 text-[#F59E0B] inline-flex items-center justify-center shrink-0">
            <HelpCircle className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-lg font-semibold text-[#F8FAFC]">Tantangan Kuis (25 Soal)</h3>
            <p className="text-sm text-slate-300 mt-1">
              Latih pemahamanmu lewat soal pilihan ganda, benar/salah, mencocokkan pasangan, kategorisasi, dan studi kasus.
            </p>
          </div>
        </button>
      </section>
    </div>
  );
};
