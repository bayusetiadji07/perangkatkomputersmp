import React, { useState } from 'react';
import { CheckCircle2, Info, RotateCcw, XCircle } from 'lucide-react';
import { MISSION_1_ITEMS } from '../../data/missionsData';
import { evaluateMission1Selection } from '../../utils/labLogic';
import { HardwareIconSvg } from '../HardwareIconSvg';

interface HardwareExplorerProps {
  onComplete: (score: number, maxScore: number) => void;
  alreadyCompleted: boolean;
}

export const HardwareExplorer: React.FC<HardwareExplorerProps> = ({
  onComplete,
  alreadyCompleted,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const toggleItem = (id: string) => {
    if (submitted) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const result = submitted ? evaluateMission1Selection(selectedIds, MISSION_1_ITEMS) : null;

  const handleCheck = () => {
    const res = evaluateMission1Selection(selectedIds, MISSION_1_ITEMS);
    setSubmitted(true);
    if (res.passed) {
      onComplete(res.score, res.total);
    }
  };

  const handleReset = () => {
    setSelectedIds([]);
    setSubmitted(false);
    setShowHint(false);
  };

  return (
    <div className="space-y-6">
      {/* Materi Ringkas + Pelurusan Miskonsepsi */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-[#102A43] border border-white/10 p-6 space-y-4">
          <h2 className="text-xl font-bold text-[#F8FAFC]">Ringkasan Materi: Apa itu Hardware?</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            <strong>Perangkat keras (hardware)</strong> adalah seluruh bagian komputer yang berwujud fisik, dapat dilihat, dan dapat disentuh. Berbeda dengan <em>software</em> (aplikasi atau sistem operasi) yang berupa program digital.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="rounded-xl bg-[#0B1220]/70 border border-white/10 p-4">
              <p className="text-xs font-semibold text-[#22D3EE]">Perangkat Internal</p>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Terpasang di dalam casing komputer, seperti CPU (prosesor), Motherboard, RAM, SSD, HDD, GPU, dan PSU.
              </p>
            </div>
            <div className="rounded-xl bg-[#0B1220]/70 border border-white/10 p-4">
              <p className="text-xs font-semibold text-[#2DD4BF]">Perangkat Eksternal (Periferal)</p>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Berada di luar casing dan dihubungkan lewat kabel atau nirkabel, seperti keyboard, mouse, monitor, dan printer.
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 p-3.5 text-xs text-amber-100 leading-relaxed">
            <strong>Pelurusan Miskonsepsi:</strong> Kotak besar di samping monitor disebut <strong>casing</strong> komputer — bukan CPU. CPU adalah chip prosesor kecil yang terpasang di atas motherboard di dalam casing tersebut.
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden bg-[#0F2337] border border-white/10 flex flex-col">
          <img
            src="/src/assets/images/mission_hardware_station_1798514059993.jpg"
            alt="Ilustrasi berbagai perangkat keras komputer eksternal di atas meja laboratorium"
            referrerPolicy="no-referrer"
            className="w-full h-56 lg:h-full object-cover"
          />
        </div>
      </section>

      {/* Tantangan Interaktif */}
      <section className="rounded-2xl bg-[#102A43] border border-white/10 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#F8FAFC]">
              Tantangan: Pilih Semua Perangkat Keras (Hardware)
            </h2>
            <p className="text-sm text-slate-300 mt-1">
              Klik seluruh kartu yang termasuk <strong>hardware</strong> (jangan pilih software!). Target kelulusan minimal 8 dari 10 penilaian tepat.
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-[#22D3EE] shrink-0">
            Dipilih: {selectedIds.length} kartu
          </div>
        </div>

        {showHint && (
          <div className="rounded-xl bg-[#2563EB]/15 border border-[#22D3EE]/35 p-3.5 text-xs text-slate-200 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
            <span>
              Petunjuk: Tanyakan pada dirimu, &ldquo;Apakah benda ini memiliki wujud fisik yang bisa dipegang tangan?&rdquo; Jika ya, berarti itu hardware.
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {MISSION_1_ITEMS.map((item) => {
            const isSelected = selectedIds.includes(item.id);
            const isRightSelection = submitted && item.isHardware && isSelected;
            const isWrongPick = submitted && !item.isHardware && isSelected;
            const isMissed = submitted && item.isHardware && !isSelected;

            let cardStyle = 'bg-[#0B1220] border-white/10 hover:border-[#22D3EE]/60';
            if (!submitted && isSelected) {
              cardStyle = 'bg-[#2563EB]/20 border-[#22D3EE] ring-1 ring-[#22D3EE]';
            } else if (isRightSelection) {
              cardStyle = 'bg-[#0D9488]/20 border-[#2DD4BF]';
            } else if (isWrongPick || isMissed) {
              cardStyle = 'bg-[#F59E0B]/15 border-[#F59E0B]';
            }

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleItem(item.id)}
                className={`rounded-xl border p-4 text-left transition-all flex flex-col justify-between min-h-[148px] ${cardStyle}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <HardwareIconSvg id={item.iconId} className="w-12 h-12" />
                  {submitted ? (
                    item.isHardware && isSelected ? (
                      <CheckCircle2 className="w-5 h-5 text-[#2DD4BF] shrink-0" />
                    ) : (!item.isHardware && isSelected) || (item.isHardware && !isSelected) ? (
                      <XCircle className="w-5 h-5 text-[#F59E0B] shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-slate-500 shrink-0" />
                    )
                  ) : (
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center text-[10px] ${
                        isSelected
                          ? 'bg-[#22D3EE] border-[#22D3EE] text-[#0B1220] font-bold'
                          : 'border-white/25'
                      }`}
                    >
                      {isSelected ? '✓' : ''}
                    </span>
                  )}
                </div>

                <div className="mt-3">
                  <p className="font-semibold text-sm text-[#F8FAFC] leading-snug">
                    {item.name}
                  </p>
                  {submitted && (
                    <p className="text-[11px] text-slate-300 mt-1">{item.categoryLabel}</p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-3">
            {!submitted ? (
              <>
                <button
                  type="button"
                  onClick={handleCheck}
                  disabled={selectedIds.length === 0}
                  className="px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
                >
                  Periksa Jawaban
                </button>
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="px-4 py-3 rounded-xl bg-[#0B1220] hover:bg-[#0F2337] border border-white/15 text-slate-200 text-sm font-medium transition-colors"
                >
                  {showHint ? 'Sembunyikan Petunjuk' : 'Butuh Petunjuk?'}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B1220] hover:bg-[#0F2337] border border-white/15 text-[#22D3EE] text-sm font-semibold transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Coba Lagi</span>
              </button>
            )}
          </div>

          {alreadyCompleted && !submitted && (
            <span className="text-xs text-[#2DD4BF]">Kamu sudah pernah menyelesaikan misi ini.</span>
          )}
        </div>

        {/* Educational Feedback */}
        {result && (
          <div
            className={`rounded-xl border p-5 space-y-3 ${
              result.passed
                ? 'bg-[#0D9488]/15 border-[#2DD4BF]/50'
                : 'bg-[#F59E0B]/15 border-[#F59E0B]/50'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-[#F8FAFC]">
                {result.passed
                  ? 'Bagus Sekali! Kamu Lulus Misi 01'
                  : 'Hampir Berhasil — Yuk Periksa Penjelasannya'}
              </h3>
              <span className="font-mono font-bold tabular-nums text-lg text-[#F8FAFC]">
                Skor: {result.score}/{result.total}
              </span>
            </div>
            <p className="text-sm text-slate-200">
              {result.passed
                ? 'Kamu berhasil membedakan perangkat keras fisik (hardware) dari perangkat lunak (software). Badge Hardware Explorer kini terbuka!'
                : 'Perhatikan kartu bertanda kuning: pastikan kamu memilih semua hardware fisik dan tidak memilih software (program digital).'}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1 text-xs">
              {MISSION_1_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg bg-[#0B1220]/70 border border-white/10 p-3 text-slate-300"
                >
                  <span className="font-semibold text-[#F8FAFC]">{item.name}: </span>
                  {item.reason}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
