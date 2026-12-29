import React, { useState } from 'react';
import { CheckCircle2, Info, RotateCcw, XCircle } from 'lucide-react';
import { getHardwareById } from '../../data/hardwareData';
import { INTERNAL_MATCH_PROMPTS } from '../../data/missionsData';
import { evaluateInternalMatching } from '../../utils/labLogic';
import { HardwareIconSvg } from '../HardwareIconSvg';
import { InternalComponentId, ThreePcLab } from '../ThreePcLab';

interface InternalComponentLabProps {
  exploredIds: string[];
  onExplore: (componentId: string) => void;
  onComplete: (score: number, maxScore: number) => void;
  alreadyCompleted: boolean;
}

const INTERNAL_IDS: InternalComponentId[] = [
  'cpu',
  'motherboard',
  'ram',
  'ssd',
  'hdd',
  'gpu',
  'psu',
  'cooling',
];

export const InternalComponentLab: React.FC<InternalComponentLabProps> = ({
  exploredIds,
  onExplore,
  onComplete,
  alreadyCompleted,
}) => {
  const [selectedId, setSelectedId] = useState<InternalComponentId>('cpu');
  const [activeTab, setActiveTab] = useState<'explore' | 'challenge'>('explore');
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const selectedItem = getHardwareById(selectedId);

  const handleSelectComponent = (id: InternalComponentId) => {
    setSelectedId(id);
    onExplore(id);
  };

  const handleMatchChange = (clueComponentId: string, chosenId: string) => {
    if (submitted) return;
    setMatches((prev) => ({ ...prev, [clueComponentId]: chosenId }));
  };

  const matchEval = evaluateInternalMatching(matches, INTERNAL_IDS);
  const selectedCounts: Record<string, number> = {};
  Object.values(matches).forEach((val) => {
    if (val) selectedCounts[val] = (selectedCounts[val] ?? 0) + 1;
  });
  const duplicateIds = new Set(
    Object.entries(selectedCounts)
      .filter(([, count]) => count > 1)
      .map(([id]) => id)
  );
  const filledCount = Object.values(matches).filter(Boolean).length;

  const handleCheckChallenge = () => {
    if (duplicateIds.size > 0 || filledCount < INTERNAL_IDS.length) return;
    setSubmitted(true);
    if (matchEval.passed) {
      onComplete(matchEval.score, matchEval.total);
    }
  };

  const handleResetChallenge = () => {
    setMatches({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-6">
      {/* Mode Switch Tabs */}
      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0B1220] border border-white/10">
        <button
          type="button"
          onClick={() => setActiveTab('explore')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'explore'
              ? 'bg-[#2563EB] text-white'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          1. Eksplorasi 3D ({exploredIds.length}/8)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('challenge')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'challenge'
              ? 'bg-[#2563EB] text-white'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          2. Tantangan Mencocokkan
        </button>
      </div>

      {activeTab === 'explore' ? (
        <div className="space-y-5">
          {/* Interactive 3D Viewport + Side Info Panel */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            <div className="xl:col-span-7 flex flex-col gap-3">
              <ThreePcLab
                selectedId={selectedId}
                onSelect={handleSelectComponent}
                exploredIds={exploredIds}
              />

              {/* Accessible Quick Component Selector Buttons */}
              <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih komponen internal">
                {INTERNAL_IDS.map((cid) => {
                  const info = getHardwareById(cid);
                  const active = selectedId === cid;
                  const seen = exploredIds.includes(cid);
                  return (
                    <button
                      key={cid}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectComponent(cid)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#2563EB] border-[#22D3EE] text-white'
                          : seen
                            ? 'bg-[#102A43] border-[#0D9488]/60 text-teal-100 hover:border-[#22D3EE]'
                            : 'bg-[#0B1220] border-white/10 text-slate-300 hover:border-[#22D3EE]/50'
                      }`}
                    >
                      {seen && <CheckCircle2 className="w-3.5 h-3.5 text-[#2DD4BF]" />}
                      <span>{info?.shortName ?? cid.toUpperCase()}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Info Panel */}
            {selectedItem && (
              <aside className="xl:col-span-5 rounded-2xl bg-[#102A43] border border-white/10 p-6 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-start gap-4 pb-4 border-b border-white/10">
                    <div className="w-16 h-16 rounded-xl bg-[#0B1220] border border-white/10 inline-flex items-center justify-center shrink-0 p-2">
                      <HardwareIconSvg id={selectedItem.id} className="w-12 h-12" />
                    </div>
                    <div>
                      <p className="text-xs text-[#22D3EE]">
                        Internal · {selectedItem.placement === 'internal' ? 'Di dalam casing' : 'Eksternal'}
                      </p>
                      <h2 className="text-2xl font-bold text-[#F8FAFC] mt-0.5">
                        {selectedItem.name}
                      </h2>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-slate-400">Fungsi Utama</h3>
                    <p className="mt-1 text-sm text-slate-100 leading-relaxed">
                      {selectedItem.functionDesc}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-slate-400">Contoh Penggunaan</h3>
                    <p className="mt-1 text-sm text-slate-300 leading-relaxed">
                      {selectedItem.exampleUse}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#0B1220]/70 border border-white/10 p-3.5 text-xs text-slate-200 leading-relaxed">
                    <strong className="text-[#22D3EE]">Fakta Menarik: </strong>
                    {selectedItem.funFact}
                  </div>

                  {selectedItem.misconceptionNote && (
                    <div className="rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/35 p-3.5 text-xs text-amber-100 leading-relaxed">
                      <strong>Perlu Diingat: </strong>
                      {selectedItem.misconceptionNote}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('challenge')}
                  className="w-full py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
                >
                  Lanjut ke Tantangan Mencocokkan
                </button>
              </aside>
            )}
          </div>
        </div>
      ) : (
        <section className="rounded-2xl bg-[#102A43] border border-white/10 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-[#F8FAFC]">
                Tantangan: Cocokkan Komponen Internal dengan Fungsinya
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                Pilih nama komponen yang paling sesuai untuk setiap penjelasan fungsi. Minimal 6 dari 8 benar untuk lulus.
              </p>
            </div>
            {alreadyCompleted && (
              <span className="text-xs text-[#2DD4BF] shrink-0">Sudah pernah selesai</span>
            )}
          </div>

          {exploredIds.length < 4 && (
            <div className="rounded-xl bg-[#2563EB]/10 border border-[#22D3EE]/35 p-3.5 flex items-start gap-2.5 text-xs text-slate-200">
              <Info className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
              <span>
                Saran belajar: kamu baru mengeksplorasi <strong>{exploredIds.length}/8</strong> komponen di model 3D. Tidak apa-apa melanjutkan, namun menjelajahi komponen 3D terlebih dulu akan sangat membantu menjawab tantangan ini.
              </span>
            </div>
          )}

          {duplicateIds.size > 0 && !submitted && (
            <div className="rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/50 p-3.5 text-xs text-amber-100">
              Ada komponen yang dipilih lebih dari satu kali. Pastikan setiap dari 8 fungsi dipasangkan dengan <strong>komponen berbeda</strong>.
            </div>
          )}

          <div className="space-y-3">
            {INTERNAL_MATCH_PROMPTS.map((item, idx) => {
              const chosen = matches[item.componentId] ?? '';
              const isDup = !submitted && Boolean(chosen) && duplicateIds.has(chosen);
              const isCorrect = submitted && chosen === item.componentId;
              const isWrong = submitted && chosen !== item.componentId;

              return (
                <div
                  key={item.componentId}
                  className={`rounded-xl border p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center transition-colors ${
                    isCorrect
                      ? 'bg-[#0D9488]/15 border-[#2DD4BF]/50'
                      : isWrong || isDup
                        ? 'bg-[#F59E0B]/15 border-[#F59E0B]/60'
                        : 'bg-[#0B1220] border-white/10'
                  }`}
                >
                  <div className="md:col-span-8 flex items-start gap-3">
                    <span className="font-mono text-xs text-[#22D3EE] mt-0.5 shrink-0">
                      0{idx + 1}.
                    </span>
                    <div>
                      <p className="text-sm text-[#F8FAFC] leading-relaxed">{item.functionClue}</p>
                      {isDup && (
                        <p className="text-xs text-[#F59E0B] mt-1">
                          Pilihan ganda — komponen ini sudah dipakai pada baris lain.
                        </p>
                      )}
                      {isWrong && (
                        <p className="text-xs text-[#F59E0B] mt-1">
                          Jawaban tepat: <strong>{item.name}</strong>
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="md:col-span-4 flex items-center gap-2">
                    <select
                      value={chosen}
                      onChange={(e) => handleMatchChange(item.componentId, e.target.value)}
                      disabled={submitted}
                      aria-label={`Pilih komponen untuk fungsi ${idx + 1}`}
                      className="w-full rounded-lg bg-[#102A43] border border-white/15 px-3 py-2.5 text-sm text-[#F8FAFC] focus:border-[#22D3EE]"
                    >
                      <option value="">-- Pilih komponen --</option>
                      {INTERNAL_MATCH_PROMPTS.map((opt) => (
                        <option key={opt.componentId} value={opt.componentId}>
                          {opt.name}
                        </option>
                      ))}
                    </select>
                    {submitted &&
                      (isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-[#2DD4BF] shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-[#F59E0B] shrink-0" />
                      ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {!submitted ? (
              <button
                type="button"
                onClick={handleCheckChallenge}
                disabled={filledCount < INTERNAL_IDS.length || duplicateIds.size > 0}
                className="px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
              >
                Periksa Jawaban
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetChallenge}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B1220] hover:bg-[#0F2337] border border-white/15 text-[#22D3EE] text-sm font-semibold"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Ulangi Tantangan</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('explore')}
              className="px-4 py-3 rounded-xl bg-[#0B1220] border border-white/15 text-slate-200 text-sm font-medium hover:border-[#22D3EE]/60"
            >
              Lihat Ulang Model 3D
            </button>
          </div>

          {submitted && (
            <div
              className={`rounded-xl border p-4 flex items-start gap-3 ${
                matchEval.passed
                  ? 'bg-[#0D9488]/15 border-[#2DD4BF]/50'
                  : 'bg-[#F59E0B]/15 border-[#F59E0B]/50'
              }`}
            >
              <Info className="w-5 h-5 text-[#22D3EE] shrink-0 mt-0.5" />
              <div className="text-sm text-slate-200">
                <p className="font-bold text-[#F8FAFC]">
                  {matchEval.passed
                    ? `Skor ${matchEval.score}/8 — Misi 03 Selesai!`
                    : `Skor ${matchEval.score}/8 — Masih perlu minimal 6 benar`}
                </p>
                <p className="mt-0.5">
                  {matchEval.passed
                    ? 'Badge Computer Engineer berhasil dibuka. Kamu sudah mengenal fungsi 8 komponen internal utama!'
                    : 'Cek ulang komponen bertanda kuning, lalu ulangi tantangan untuk mendapatkan skor lebih baik.'}
                </p>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
