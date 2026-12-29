import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, Save, Trash2 } from 'lucide-react';
import { BADGES } from '../data/badgesData';
import { MISSIONS } from '../data/missionsData';
import { StudentState } from '../types/lab';
import { calculateCompletionPercent, calculateLevel } from '../utils/labLogic';

interface StudentProgressProps {
  state: StudentState;
  onUpdateNickname: (name: string) => void;
  onResetAll: () => void;
}

export const StudentProgress: React.FC<StudentProgressProps> = ({
  state,
  onUpdateNickname,
  onResetAll,
}) => {
  const [nameInput, setNameInput] = useState(state.nickname);
  const [savedToast, setSavedToast] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { current } = calculateLevel(state.xp);
  const completionPct = calculateCompletionPercent(state.completedMissions);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateNickname(nameInput.trim().slice(0, 32));
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2200);
  };

  return (
    <div className="space-y-8">
      <header className="pb-5 border-b border-white/10">
        <p className="text-xs font-medium text-[#22D3EE]">Catatan Belajar Lokal</p>
        <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
          Progres Saya
        </h1>
        <p className="mt-2 text-sm text-slate-300 max-w-2xl">
          Semua data tersimpan langsung di perangkat ini (Local Storage) tanpa login atau akun.
        </p>
      </header>

      {/* Optional Nickname Editor */}
      <section className="rounded-2xl bg-[#102A43] border border-white/10 p-6">
        <form onSubmit={handleSaveName} className="space-y-3 max-w-lg">
          <label htmlFor="nickname-input" className="block text-sm font-semibold text-[#F8FAFC]">
            Nama Panggilan Siswa (opsional — tampil pada sertifikat)
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="nickname-input"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={32}
              placeholder="Contoh: Bima / Nadia"
              className="flex-1 rounded-xl bg-[#0B1220] border border-white/15 px-4 py-2.5 text-sm text-[#F8FAFC] placeholder:text-slate-400 focus:border-[#22D3EE]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold whitespace-nowrap shrink-0"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Nama</span>
            </button>
          </div>
          {savedToast && (
            <p className="text-xs text-[#2DD4BF] inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Nama panggilan berhasil disimpan!
            </p>
          )}
        </form>
      </section>

      {/* Stats Overview */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#102A43] border border-white/10 p-5">
          <p className="text-xs text-slate-400">Total XP</p>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#F59E0B] mt-1">
            {state.xp}
          </p>
          <p className="text-xs text-slate-400 mt-1">{current.title}</p>
        </div>
        <div className="rounded-2xl bg-[#102A43] border border-white/10 p-5">
          <p className="text-xs text-slate-400">Misi Selesai</p>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#22D3EE] mt-1">
            {state.completedMissions.length}/5
          </p>
          <p className="text-xs text-slate-400 mt-1">{completionPct}% tuntas</p>
        </div>
        <div className="rounded-2xl bg-[#102A43] border border-white/10 p-5">
          <p className="text-xs text-slate-400">Nilai Kuis Terbaik</p>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#2DD4BF] mt-1">
            {state.quizHistory.bestPercent}%
          </p>
          <p className="text-xs text-slate-400 mt-1 tabular-nums">
            {state.quizHistory.attempts} percobaan
          </p>
        </div>
        <div className="rounded-2xl bg-[#102A43] border border-white/10 p-5">
          <p className="text-xs text-slate-400">Badge Diperoleh</p>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#F8FAFC] mt-1">
            {state.unlockedBadges.length}/5
          </p>
          <p className="text-xs text-slate-400 mt-1">Dari 5 badge utama</p>
        </div>
      </section>

      {/* Mission Breakdown Table */}
      <section className="rounded-2xl bg-[#102A43] border border-white/10 overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10">
          <h2 className="text-lg font-bold text-[#F8FAFC]">Rincian Setiap Misi</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs text-slate-400 border-b border-white/10 bg-[#0B1220]/50">
                <th className="py-3 px-6 font-medium">Misi</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">Skor Terbaik</th>
                <th className="py-3 px-4 font-medium">Percobaan</th>
              </tr>
            </thead>
            <tbody>
              {MISSIONS.map((m) => {
                const rec = state.missionRecords[m.id];
                return (
                  <tr key={m.id} className="border-b border-white/5 last:border-b-0">
                    <td className="py-3.5 px-6 font-medium text-[#F8FAFC]">
                      {m.code} — {m.title}
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      {rec.completed ? (
                        <span className="text-[#2DD4BF] font-medium">Selesai</span>
                      ) : (
                        <span className="text-slate-400">Belum selesai</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-200">
                      {rec.completed ? `${rec.bestScore}/${rec.maxScore}` : '-'}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-400">
                      {rec.attempts}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Earned Badges Inline */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#F8FAFC]">Badge yang Telah Diperoleh</h2>
        {state.unlockedBadges.length === 0 ? (
          <p className="text-sm text-slate-400">
            Belum ada badge. Selesaikan Misi 01 untuk mendapatkan badge pertamamu!
          </p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {BADGES.filter((b) => state.unlockedBadges.includes(b.id)).map((b) => (
              <div
                key={b.id}
                className="rounded-xl bg-[#102A43] border border-[#22D3EE]/40 px-4 py-2.5 text-sm font-medium text-[#F8FAFC]"
              >
                {b.title}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Reset Progress */}
      <section className="rounded-2xl bg-[#0B1220] border border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#F8FAFC]">Reset Progres Belajar</h2>
          <p className="text-xs text-slate-400 mt-1">
            Menghapus nama panggilan, XP, status misi, nilai kuis, dan badge dari perangkat ini.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-red-500/20 border border-white/15 hover:border-red-400/60 text-sm font-semibold text-red-200 whitespace-nowrap shrink-0 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>RESET PROGRESS</span>
        </button>
      </section>

      {/* In-App Confirmation Modal (no window.confirm) */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#102A43] border border-white/15 p-6 space-y-4">
            <div className="flex items-center gap-3 text-[#F59E0B]">
              <Trash2 className="w-5 h-5" />
              <h3 id="reset-dialog-title" className="text-lg font-bold text-[#F8FAFC]">
                Hapus Semua Progres?
              </h3>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Tindakan ini akan mengulang seluruh misi, XP, badge, dan nilai kuis ke awal. Apakah kamu yakin?
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#0B1220] border border-white/15 text-sm font-medium text-slate-200"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setNameInput('');
                  setConfirmOpen(false);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-sm font-semibold text-white"
              >
                Ya, Reset Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
