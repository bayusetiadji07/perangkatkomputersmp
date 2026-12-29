import React, { useState } from 'react';
import { CheckCircle2, Info, RotateCcw, Wrench, XCircle } from 'lucide-react';
import { TECH_CASES } from '../../data/missionsData';
import { HardwareIconSvg } from '../HardwareIconSvg';

interface TechnicianChallengeProps {
  onComplete: (score: number, maxScore: number) => void;
  alreadyCompleted: boolean;
}

export const TechnicianChallenge: React.FC<TechnicianChallengeProps> = ({
  onComplete,
  alreadyCompleted,
}) => {
  const [caseIdx, setCaseIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);

  const currentCase = TECH_CASES[caseIdx];
  const chosenId = answers[currentCase.id];
  const isAnswered = Boolean(chosenId);
  const isCorrect = isAnswered && currentCase.correctOptionIds.includes(chosenId);

  const totalCorrect = TECH_CASES.filter((c) =>
    c.correctOptionIds.includes(answers[c.id])
  ).length;
  const answeredCount = Object.keys(answers).length;

  const allAnswered = answeredCount === TECH_CASES.length;

  const handleChoose = (optionId: string) => {
    setAnswers((prev) => {
      if (prev[currentCase.id]) return prev;
      return { ...prev, [currentCase.id]: optionId };
    });
  };

  const handleNext = () => {
    setShowHint(false);
    if (caseIdx < TECH_CASES.length - 1) {
      setCaseIdx((i) => i + 1);
    } else if (allAnswered) {
      setFinished(true);
      if (totalCorrect >= 4) {
        onComplete(totalCorrect, TECH_CASES.length);
      }
    }
  };

  const handleRestart = () => {
    setCaseIdx(0);
    setAnswers({});
    setShowHint(false);
    setFinished(false);
  };

  if (finished) {
    const passed = totalCorrect >= 4;
    return (
      <div className="rounded-2xl bg-[#102A43] border border-white/10 p-7 space-y-5 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#F59E0B]/20 text-[#F59E0B]">
          <Wrench className="w-8 h-8" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
          {passed
            ? 'Selamat! Kamu Lulus Tantangan Teknisi Junior'
            : 'Latihan yang Bagus — Coba Sekali Lagi'}
        </h2>
        <p className="text-lg font-mono font-bold tabular-nums text-[#22D3EE]">
          Skor Akhir: {totalCorrect} / {TECH_CASES.length}
        </p>
        <p className="text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
          {passed
            ? 'Kamu mampu menentukan komponen yang paling relevan untuk diperiksa sekaligus memahami bahwa satu gejala bisa memiliki beberapa penyebab. Badge Junior Technician dan sertifikatmu kini terbuka!'
            : 'Untuk lulus Misi 05, minimal 4 dari 5 studi kasus perlu dijawab tepat. Pelajari kembali penjelasan tiap kasus lalu ulangi.'}
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Ulangi Studi Kasus</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Case Selector + Visual */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 rounded-2xl bg-[#102A43] border border-white/10 p-6 space-y-5">
          {/* Case Step Dots */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
            <div className="flex flex-wrap gap-2">
              {TECH_CASES.map((tc, i) => {
                const ans = answers[tc.id];
                const ok = ans && tc.correctOptionIds.includes(ans);
                return (
                  <button
                    key={tc.id}
                    type="button"
                    onClick={() => {
                      setCaseIdx(i);
                      setShowHint(false);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                      i === caseIdx
                        ? 'bg-[#2563EB] border-[#22D3EE] text-white'
                        : ok
                          ? 'bg-[#0D9488]/20 border-[#2DD4BF]/50 text-[#2DD4BF]'
                          : ans
                            ? 'bg-[#F59E0B]/20 border-[#F59E0B]/50 text-[#F59E0B]'
                            : 'bg-[#0B1220] border-white/10 text-slate-400'
                    }`}
                  >
                    Kasus {tc.number}
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              Terjawab: {answeredCount}/5
            </span>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#F59E0B]">
              Studi Kasus 0{currentCase.number}
            </p>
            <h2 className="text-2xl font-bold text-[#F8FAFC] mt-1">
              {currentCase.title}
            </h2>
            <p className="mt-2 text-sm text-cyan-200 font-medium">
              Gejala: {currentCase.symptom}
            </p>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">
              {currentCase.scenario}
            </p>
          </div>

          {showHint && (
            <div className="rounded-xl bg-[#2563EB]/15 border border-[#22D3EE]/35 p-3.5 text-xs text-slate-200 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
              <span>{currentCase.hint}</span>
            </div>
          )}

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {currentCase.options.map((opt) => {
              const selected = chosenId === opt.id;
              const optionIsGood = currentCase.correctOptionIds.includes(opt.id);
              let style = 'bg-[#0B1220] border-white/10 hover:border-[#22D3EE]/60';
              if (isAnswered) {
                if (optionIsGood) {
                  style = 'bg-[#0D9488]/20 border-[#2DD4BF]';
                } else if (selected && !optionIsGood) {
                  style = 'bg-[#F59E0B]/20 border-[#F59E0B]';
                } else {
                  style = 'bg-[#0B1220]/60 border-white/5 opacity-70';
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleChoose(opt.id)}
                  className={`rounded-xl border p-4 text-left flex items-center gap-3.5 transition-all ${isAnswered ? 'cursor-default' : ''} ${style}`}
                >
                  <HardwareIconSvg id={opt.iconId} className="w-12 h-12 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#F8FAFC] leading-snug">
                      {opt.label}
                    </p>
                    {isAnswered && optionIsGood && (
                      <p className="text-[11px] text-[#2DD4BF] mt-0.5">Relevan diperiksa</p>
                    )}
                  </div>
                  {isAnswered &&
                    (optionIsGood ? (
                      <CheckCircle2 className="w-5 h-5 text-[#2DD4BF] shrink-0" />
                    ) : selected ? (
                      <XCircle className="w-5 h-5 text-[#F59E0B] shrink-0" />
                    ) : null)}
                </button>
              );
            })}
          </div>

          {/* Feedback */}
          {isAnswered && (
            <div
              className={`rounded-xl border p-4 space-y-2 text-sm ${
                isCorrect
                  ? 'bg-[#0D9488]/15 border-[#2DD4BF]/50'
                  : 'bg-[#F59E0B]/15 border-[#F59E0B]/50'
              }`}
            >
              <p className="font-bold text-[#F8FAFC]">
                {isCorrect
                  ? 'Analisis Tepat!'
                  : 'Kurang Tepat — Mari Cek Alasan Teknisnya'}
              </p>
              <p className="text-slate-200 leading-relaxed">{currentCase.explanation}</p>
              <p className="text-xs text-slate-300 leading-relaxed pt-1 border-t border-white/10">
                <strong>Catatan Teknisi:</strong> {currentCase.otherCausesNote}
              </p>
            </div>
          )}

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="px-4 py-2.5 rounded-xl bg-[#0B1220] border border-white/15 text-xs font-medium text-slate-200 hover:border-[#22D3EE]/60"
            >
              {showHint ? 'Sembunyikan Petunjuk' : 'Butuh Petunjuk?'}
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={caseIdx < TECH_CASES.length - 1 ? !isAnswered : !allAnswered}
              className="px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
            >
              {caseIdx < TECH_CASES.length - 1
                ? 'Kasus Berikutnya'
                : allAnswered
                  ? 'Lihat Hasil Akhir'
                  : `Jawab Semua Kasus (${answeredCount}/${TECH_CASES.length})`}
            </button>
          </div>
        </div>

        {/* Bench Visual Sidebar */}
        <aside className="lg:col-span-4 rounded-2xl overflow-hidden bg-[#0F2337] border border-white/10 flex flex-col">
          <img
            src="/src/assets/images/mission_technician_desk_1798514085255.jpg"
            alt="Meja kerja teknisi komputer junior dengan casing terbuka dan alat pemeriksaan"
            referrerPolicy="no-referrer"
            className="w-full h-56 lg:h-64 object-cover"
          />
          <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
            <div className="space-y-2">
              <h3 className="font-bold text-base text-[#F8FAFC]">Prinsip Kerja Teknisi</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Dalam dunia nyata, satu gejala komputer jarang hanya punya satu penyebab tunggal. Mulailah pemeriksaan dari komponen yang paling mungkin dan paling mudah dicek terlebih dulu.
              </p>
            </div>
            {alreadyCompleted && (
              <p className="text-xs text-[#2DD4BF]">
                Misi ini sudah pernah selesai — silakan ulangi untuk latihan tambahan.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
