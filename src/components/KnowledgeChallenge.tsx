import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Info, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { MissionId, QuizQuestion } from '../types/lab';
import { calculateQuizBonusXp, QuizFinishPayload, scoreQuizAnswers } from '../utils/labLogic';
import { HardwareIconSvg } from './HardwareIconSvg';

interface KnowledgeChallengeProps {
  bestPercent: number;
  onFinishQuiz: (payload: QuizFinishPayload) => void;
}

const CATEGORY_FILTER: { id: 'all' | MissionId; label: string }[] = [
  { id: 'all', label: 'Semua (25 Soal)' },
  { id: 1, label: 'Misi 01' },
  { id: 2, label: 'Misi 02' },
  { id: 3, label: 'Misi 03' },
  { id: 4, label: 'Misi 04' },
  { id: 5, label: 'Misi 05' },
];

const TYPE_LABEL: Record<QuizQuestion['type'], string> = {
  'multiple-choice': 'Pilihan Ganda',
  'true-false': 'Benar / Salah',
  matching: 'Mencocokkan Pasangan',
  categorize: 'Kategorisasi (Tap)',
  'identify-image': 'Identifikasi Ilustrasi',
  'case-study': 'Studi Kasus',
};

export const KnowledgeChallenge: React.FC<KnowledgeChallengeProps> = ({
  bestPercent,
  onFinishQuiz,
}) => {
  const [filterCat, setFilterCat] = useState<'all' | MissionId>('all');
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [choice, setChoice] = useState<string>('');
  const [matchSelections, setMatchSelections] = useState<Record<string, string>>({});
  const [catSelections, setCatSelections] = useState<Record<string, string>>({});
  const [checkedCurrent, setCheckedCurrent] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [lastResultMeta, setLastResultMeta] = useState<{
    awardedBonusXp: number;
    previousBest: number;
    isFullQuiz: boolean;
  } | null>(null);

  const activeQuestions = useMemo(() => {
    if (filterCat === 'all') return QUIZ_QUESTIONS;
    return QUIZ_QUESTIONS.filter((q) => q.missionCategory === filterCat);
  }, [filterCat]);

  const currentQ = activeQuestions[index];

  const resetCurrentInputs = () => {
    setChoice('');
    setMatchSelections({});
    setCatSelections({});
    setCheckedCurrent(false);
    setShowHint(false);
  };

  const handleStart = (cat: 'all' | MissionId) => {
    setFilterCat(cat);
    setIndex(0);
    setResults({});
    resetCurrentInputs();
    setCompleted(false);
    setLastResultMeta(null);
    setStarted(true);
  };

  const canCheck = (): boolean => {
    if (!currentQ) return false;
    if (currentQ.type === 'matching' && currentQ.matchingPairs) {
      return currentQ.matchingPairs.every((p) => Boolean(matchSelections[p.left]));
    }
    if (currentQ.type === 'categorize' && currentQ.categorizeItems) {
      return currentQ.categorizeItems.every((i) => Boolean(catSelections[i.id]));
    }
    return Boolean(choice);
  };

  const evaluateCurrent = (): boolean => {
    if (!currentQ) return false;
    if (currentQ.type === 'matching' && currentQ.matchingPairs) {
      return currentQ.matchingPairs.every((p) => matchSelections[p.left] === p.right);
    }
    if (currentQ.type === 'categorize' && currentQ.categorizeItems) {
      return currentQ.categorizeItems.every((i) => catSelections[i.id] === i.group);
    }
    return choice === currentQ.correctAnswer;
  };

  const handleCheck = () => {
    if (!currentQ || !canCheck()) return;
    const isRight = evaluateCurrent();
    setResults((prev) => ({ ...prev, [currentQ.id]: isRight }));
    setCheckedCurrent(true);
  };

  const handleNext = () => {
    if (index < activeQuestions.length - 1) {
      setIndex((prev) => prev + 1);
      resetCurrentInputs();
    } else {
      const summary = scoreQuizAnswers(activeQuestions, results);
      const isFullQuiz = filterCat === 'all';
      const awardedBonusXp = calculateQuizBonusXp(
        bestPercent,
        summary.percent,
        summary.earnedXp,
        isFullQuiz
      );
      setLastResultMeta({
        awardedBonusXp,
        previousBest: bestPercent,
        isFullQuiz,
      });
      setCompleted(true);
      onFinishQuiz({ ...summary, isFullQuiz });
    }
  };

  if (!started) {
    return (
      <div className="space-y-6">
        <header className="pb-5 border-b border-white/10">
          <p className="text-xs font-medium text-[#22D3EE]">Evaluasi Interaktif</p>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
            Tantangan Kuis (25 Soal)
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl">
            Uji pemahamanmu dari seluruh lima kategori misi dengan beragam format soal: pilihan ganda, benar/salah, mencocokkan pasangan, kategorisasi, identifikasi ilustrasi, dan studi kasus.
          </p>
        </header>

        <div className="rounded-2xl bg-[#102A43] border border-white/10 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#F8FAFC]">Pilih Mode Kuis</h2>
            <span className="text-xs font-mono tabular-nums text-[#F59E0B]">
              Skor terbaik sebelumnya: {bestPercent}%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {CATEGORY_FILTER.map((cat) => (
              <button
                key={String(cat.id)}
                type="button"
                onClick={() => handleStart(cat.id)}
                className="text-left rounded-xl bg-[#0B1220] border border-white/10 hover:border-[#22D3EE] p-4 transition-colors"
              >
                <p className="font-semibold text-base text-[#F8FAFC]">{cat.label}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {cat.id === 'all'
                    ? 'Seluruh 25 soal dari Misi 01 sampai 05'
                    : `5 soal latihan kategori Misi 0${cat.id}`}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (completed) {
    const summary = scoreQuizAnswers(activeQuestions, results);
    return (
      <div className="rounded-2xl bg-[#102A43] border border-white/10 p-7 sm:p-8 space-y-6 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#0D9488]/20 text-[#2DD4BF]">
          <Award className="w-8 h-8" />
        </div>
        <div>
          <p className="text-xs font-medium text-[#22D3EE]">Kuis Selesai</p>
          <h2 className="mt-1 text-3xl font-bold text-[#F8FAFC]">
            Nilai Kamu: {summary.percent}%
          </h2>
          <p className="mt-2 text-sm text-slate-300 tabular-nums">
            Benar {summary.correctCount} dari {summary.totalQuestions} soal
          </p>
          {lastResultMeta?.isFullQuiz ? (
            <p className="mt-1.5 text-xs font-medium text-[#22D3EE] tabular-nums">
              {lastResultMeta.awardedBonusXp > 0
                ? `+${lastResultMeta.awardedBonusXp} XP ditambahkan (50% bonus rekor baru dari kuis lengkap)`
                : `0 XP tambahan (belum melampaui rekor terbaik sebelumnya: ${lastResultMeta.previousBest}%)`}
            </p>
          ) : (
            <p className="mt-1.5 text-xs font-medium text-slate-400">
              Latihan kategori tersimpan per misi dan tidak menimpa rekor kuis lengkap 25 soal.
            </p>
          )}
        </div>

        <div className="max-w-lg mx-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
          {Object.entries(summary.categoryScores).map(([cat, sc]) => (
            <div
              key={cat}
              className="rounded-xl bg-[#0B1220] border border-white/10 px-4 py-3 flex items-center justify-between text-xs"
            >
              <span className="text-slate-300">Misi 0{cat}</span>
              <span className="font-mono font-bold tabular-nums text-[#22D3EE]">
                {sc?.correct}/{sc?.total}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => handleStart(filterCat)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Ulangi Mode Ini</span>
          </button>
          <button
            type="button"
            onClick={() => setStarted(false)}
            className="px-5 py-3 rounded-xl bg-[#0B1220] border border-white/15 text-slate-200 text-sm font-medium hover:border-[#22D3EE]"
          >
            Pilih Kategori Lain
          </button>
        </div>
      </div>
    );
  }

  const isCurrentCorrect = results[currentQ.id] === true;

  return (
    <div className="space-y-6">
      {/* Progress Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <button
          type="button"
          onClick={() => setStarted(false)}
          className="text-sm text-slate-300 hover:text-[#22D3EE]"
        >
          ← Pilih Mode Kuis
        </button>
        <div className="text-xs font-mono tabular-nums text-[#22D3EE]">
          Soal {index + 1} / {activeQuestions.length} · Misi 0{currentQ.missionCategory}
        </div>
      </div>

      <div className="h-2 rounded-full bg-[#102A43] overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#2563EB] to-[#22D3EE] transition-all duration-300"
          style={{ width: `${((index + 1) / activeQuestions.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <section className="rounded-2xl bg-[#102A43] border border-white/10 p-6 space-y-5">
        <div className="text-xs text-[#F59E0B] font-medium">
          {TYPE_LABEL[currentQ.type]} · +{currentQ.xp} XP
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-[#F8FAFC] leading-snug">
          {currentQ.prompt}
        </h2>

        {currentQ.type === 'identify-image' && currentQ.imageIconId && (
          <div className="inline-flex items-center justify-center rounded-2xl bg-[#0B1220] border border-white/10 p-6">
            <HardwareIconSvg id={currentQ.imageIconId} className="w-28 h-28" />
          </div>
        )}

        {showHint && (
          <div className="rounded-xl bg-[#2563EB]/15 border border-[#22D3EE]/35 p-3.5 text-xs text-slate-200 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
            <span>{currentQ.hint}</span>
          </div>
        )}

        {/* Answer Input Area */}
        {currentQ.options && (
          <div className="space-y-2.5">
            {currentQ.options.map((opt) => {
              const selected = choice === opt.id;
              const isAnswer = opt.id === currentQ.correctAnswer;
              let cls = 'bg-[#0B1220] border-white/10 hover:border-[#22D3EE]/60';
              if (checkedCurrent) {
                if (isAnswer) cls = 'bg-[#0D9488]/20 border-[#2DD4BF]';
                else if (selected && !isAnswer) cls = 'bg-[#F59E0B]/20 border-[#F59E0B]';
                else cls = 'bg-[#0B1220]/60 border-white/5 opacity-65';
              } else if (selected) {
                cls = 'bg-[#2563EB]/25 border-[#22D3EE] ring-1 ring-[#22D3EE]';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={checkedCurrent}
                  onClick={() => setChoice(opt.id)}
                  className={`w-full text-left rounded-xl border px-4 py-3.5 text-sm text-[#F8FAFC] transition-colors flex items-center justify-between gap-3 ${cls}`}
                >
                  <span>{opt.label}</span>
                  {checkedCurrent &&
                    (isAnswer ? (
                      <CheckCircle2 className="w-5 h-5 text-[#2DD4BF] shrink-0" />
                    ) : selected ? (
                      <XCircle className="w-5 h-5 text-[#F59E0B] shrink-0" />
                    ) : null)}
                </button>
              );
            })}
          </div>
        )}

        {currentQ.type === 'matching' && currentQ.matchingPairs && (
          <div className="space-y-3">
            {currentQ.matchingPairs.map((pair) => {
              const val = matchSelections[pair.left] ?? '';
              const ok = checkedCurrent && val === pair.right;
              const bad = checkedCurrent && val !== pair.right;
              return (
                <div
                  key={pair.left}
                  className={`rounded-xl border p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center ${
                    ok
                      ? 'bg-[#0D9488]/15 border-[#2DD4BF]/60'
                      : bad
                        ? 'bg-[#F59E0B]/15 border-[#F59E0B]/60'
                        : 'bg-[#0B1220] border-white/10'
                  }`}
                >
                  <div className="md:col-span-4 font-semibold text-sm text-[#F8FAFC]">
                    {pair.left}
                  </div>
                  <div className="md:col-span-8">
                    <select
                      disabled={checkedCurrent}
                      value={val}
                      onChange={(e) =>
                        setMatchSelections((prev) => ({
                          ...prev,
                          [pair.left]: e.target.value,
                        }))
                      }
                      aria-label={`Pasangan untuk ${pair.left}`}
                      className="w-full rounded-lg bg-[#102A43] border border-white/15 px-3 py-2.5 text-sm text-[#F8FAFC]"
                    >
                      <option value="">-- Pilih pasangan fungsi --</option>
                      {currentQ.matchingPairs!.map((opt) => (
                        <option key={opt.right} value={opt.right}>
                          {opt.right}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {currentQ.type === 'categorize' &&
          currentQ.categorizeItems &&
          currentQ.categorizeGroups && (
            <div className="space-y-3">
              {currentQ.categorizeItems.map((item) => {
                const picked = catSelections[item.id];
                const ok = checkedCurrent && picked === item.group;
                const bad = checkedCurrent && picked !== item.group;
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      ok
                        ? 'bg-[#0D9488]/15 border-[#2DD4BF]/60'
                        : bad
                          ? 'bg-[#F59E0B]/15 border-[#F59E0B]/60'
                          : 'bg-[#0B1220] border-white/10'
                    }`}
                  >
                    <span className="font-semibold text-sm text-[#F8FAFC]">{item.label}</span>
                    <div className="flex gap-2">
                      {currentQ.categorizeGroups!.map((grp) => (
                        <button
                          key={grp}
                          type="button"
                          disabled={checkedCurrent}
                          onClick={() =>
                            setCatSelections((prev) => ({ ...prev, [item.id]: grp }))
                          }
                          className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                            picked === grp
                              ? 'bg-[#2563EB] border-[#22D3EE] text-white'
                              : 'bg-[#102A43] border-white/15 text-slate-300 hover:border-[#22D3EE]/50'
                          }`}
                        >
                          {grp}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        {/* Explanatory Feedback */}
        {checkedCurrent && (
          <div
            className={`rounded-xl border p-4 text-sm space-y-1 ${
              isCurrentCorrect
                ? 'bg-[#0D9488]/15 border-[#2DD4BF]/50'
                : 'bg-[#F59E0B]/15 border-[#F59E0B]/50'
            }`}
          >
            <p className="font-bold text-[#F8FAFC]">
              {isCurrentCorrect ? 'Benar!' : 'Belum Tepat'}
            </p>
            <p className="text-slate-200 leading-relaxed">{currentQ.explanation}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="px-4 py-2.5 rounded-xl bg-[#0B1220] border border-white/15 text-xs font-medium text-slate-200 hover:border-[#22D3EE]/60"
          >
            {showHint ? 'Sembunyikan Petunjuk' : 'Butuh Petunjuk?'}
          </button>

          {!checkedCurrent ? (
            <button
              type="button"
              disabled={!canCheck()}
              onClick={handleCheck}
              className="px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold"
            >
              Periksa Jawaban
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold"
            >
              {index < activeQuestions.length - 1 ? 'Soal Berikutnya' : 'Lihat Hasil Kuis'}
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
