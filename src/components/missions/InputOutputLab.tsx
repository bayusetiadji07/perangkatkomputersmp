import React, { useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, CheckCircle2, Info, RotateCcw, XCircle } from 'lucide-react';
import { IO_DEVICE_ITEMS } from '../../data/missionsData';
import { evaluateIoSorting } from '../../utils/labLogic';
import { HardwareIconSvg } from '../HardwareIconSvg';

interface InputOutputLabProps {
  onComplete: (score: number, maxScore: number) => void;
  alreadyCompleted: boolean;
}

export const InputOutputLab: React.FC<InputOutputLabProps> = ({
  onComplete,
  alreadyCompleted,
}) => {
  const [placements, setPlacements] = useState<Record<string, 'input' | 'output' | undefined>>({});
  const [selectedChipId, setSelectedChipId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [activeFeedback, setActiveFeedback] = useState<{
    name: string;
    correct: boolean;
    message: string;
  } | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const unplaced = IO_DEVICE_ITEMS.filter((item) => !placements[item.id]);
  const inputPlaced = IO_DEVICE_ITEMS.filter((item) => placements[item.id] === 'input');
  const outputPlaced = IO_DEVICE_ITEMS.filter((item) => placements[item.id] === 'output');

  const placeItem = (itemId: string, zone: 'input' | 'output') => {
    const item = IO_DEVICE_ITEMS.find((d) => d.id === itemId);
    if (!item) return;

    setPlacements((prev) => ({ ...prev, [itemId]: zone }));
    setSelectedChipId(null);
    setDraggingId(null);
    if (submitted) {
      setSubmitted(false);
    }
    setActiveFeedback({
      name: item.name,
      correct: true,
      message: `Ditempatkan sementara di kotak ${zone.toUpperCase()}. Ketuk kartu di dalam kotak bila ingin memindahkan, lalu tekan Periksa Hasil Akhir setelah semua 12 perangkat terisi.`,
    });
  };

  const removeItem = (itemId: string) => {
    const item = IO_DEVICE_ITEMS.find((d) => d.id === itemId);
    if (submitted && item && placements[itemId] === item.correctType) {
      return;
    }
    setPlacements((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
    setSelectedChipId(null);
    if (submitted) {
      setSubmitted(false);
    }
  };

  const handleDropZone = (zone: 'input' | 'output', ev: React.DragEvent) => {
    ev.preventDefault();
    const id = ev.dataTransfer.getData('text/plain') || draggingId;
    if (id) placeItem(id, zone);
  };

  const handleSubmit = () => {
    const res = evaluateIoSorting(placements, IO_DEVICE_ITEMS, 10);
    setSubmitted(true);
    if (res.passed) {
      onComplete(res.score, res.total);
    }
  };

  const handleReset = () => {
    setPlacements({});
    setSelectedChipId(null);
    setDraggingId(null);
    setActiveFeedback(null);
    setSubmitted(false);
  };

  const liveEval = evaluateIoSorting(placements, IO_DEVICE_ITEMS, 10);
  const placedCount = IO_DEVICE_ITEMS.length - unplaced.length;

  return (
    <div className="space-y-6">
      {/* Panduan Singkat Interaksi */}
      <div className="rounded-xl bg-[#102A43] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
        <div className="flex items-start gap-2.5 text-slate-200">
          <Info className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
          <span>
            <strong>Laptop:</strong> seret kartu perangkat ke kotak INPUT atau OUTPUT.{' '}
            <strong>HP / Tablet:</strong> ketuk kartu perangkat lalu ketuk kotak tujuan. Target minimal <strong>10/12 benar</strong>.
          </span>
        </div>
        <span className="font-mono tabular-nums text-xs text-[#22D3EE] shrink-0">
          {submitted ? `Skor: ${liveEval.score}/12` : `Ditempatkan: ${placedCount}/12`}
        </span>
      </div>

      {/* Live Placement Feedback Bar (neutral before submit) */}
      {activeFeedback && !submitted && (
        <div
          className="rounded-xl border p-3.5 flex items-start gap-3 text-sm bg-[#2563EB]/10 border-[#22D3EE]/35 text-slate-100"
          role="status"
        >
          <Info className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-xs sm:text-sm">{activeFeedback.name}</p>
            <p className="text-xs text-slate-300 mt-0.5">{activeFeedback.message}</p>
          </div>
        </div>
      )}

      {/* Drag Source Pool */}
      <section className="rounded-2xl bg-[#102A43] border border-white/10 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#F8FAFC]">
            Daftar Perangkat ({unplaced.length} belum dikelompokkan)
          </h2>
          {selectedChipId && (
            <span className="text-xs text-[#22D3EE]">
              Sekarang ketuk tombol INPUT atau OUTPUT di bawah!
            </span>
          )}
        </div>

        {unplaced.length === 0 ? (
          <p className="text-sm text-slate-300 py-4 text-center">
            Semua 12 perangkat sudah kamu masukkan ke kotak. Tekan <strong>Periksa Hasil Akhir</strong> di bawah!
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {unplaced.map((item) => {
              const iconId = item.id === 'speaker-lab' ? 'speaker' : item.id;
              const isSelected = selectedChipId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    setDraggingId(item.id);
                    e.dataTransfer.setData('text/plain', item.id);
                  }}
                  onDragEnd={() => setDraggingId(null)}
                  onClick={() => setSelectedChipId((prev) => (prev === item.id ? null : item.id))}
                  aria-pressed={isSelected}
                  className={`rounded-xl border p-3.5 flex flex-col items-center justify-center gap-2 text-center transition-all cursor-grab active:cursor-grabbing ${
                    isSelected
                      ? 'bg-[#2563EB]/25 border-[#22D3EE] ring-2 ring-[#22D3EE]'
                      : 'bg-[#0B1220] border-white/10 hover:border-[#22D3EE]/60'
                  }`}
                >
                  <HardwareIconSvg id={iconId} className="w-11 h-11" />
                  <span className="text-xs font-semibold text-[#F8FAFC] leading-tight">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Two Drop Zones: INPUT & OUTPUT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* INPUT ZONE */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDropZone('input', e)}
          className={`rounded-2xl border-2 border-dashed p-5 min-h-[240px] flex flex-col transition-colors ${
            selectedChipId
              ? 'bg-[#2563EB]/10 border-[#22D3EE]'
              : 'bg-[#102A43]/70 border-[#22D3EE]/35'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[#22D3EE]/15 text-[#22D3EE] inline-flex items-center justify-center">
                <ArrowDownToLine className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-bold text-lg text-[#F8FAFC]">INPUT (Masukan)</h3>
                <p className="text-[11px] text-slate-400">Memasukkan data/perintah ke komputer</p>
              </div>
            </div>
            <span className="font-mono tabular-nums text-xs text-[#22D3EE]">
              {inputPlaced.length} item
            </span>
          </div>

          {selectedChipId && (
            <button
              type="button"
              onClick={() => placeItem(selectedChipId, 'input')}
              className="mt-3 w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
            >
              Letakkan di Kotak INPUT
            </button>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {inputPlaced.map((item) => {
              const isCorrect = item.correctType === 'input';
              const cardCls = !submitted
                ? 'bg-[#2563EB]/20 border-[#22D3EE]/50 text-sky-100 hover:border-[#22D3EE]'
                : isCorrect
                  ? 'bg-[#0D9488]/20 border-[#2DD4BF]/60 text-teal-100 cursor-default'
                  : 'bg-[#F59E0B]/20 border-[#F59E0B]/70 text-amber-100 hover:border-amber-300';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => removeItem(item.id)}
                  title={submitted && isCorrect ? 'Sudah tepat' : 'Klik untuk memindahkan kembali'}
                  className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${cardCls}`}
                >
                  {submitted &&
                    (isCorrect ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2DD4BF]" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-[#F59E0B]" />
                    ))}
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* OUTPUT ZONE */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDropZone('output', e)}
          className={`rounded-2xl border-2 border-dashed p-5 min-h-[240px] flex flex-col transition-colors ${
            selectedChipId
              ? 'bg-[#0D9488]/15 border-[#2DD4BF]'
              : 'bg-[#102A43]/70 border-[#0D9488]/45'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[#0D9488]/20 text-[#2DD4BF] inline-flex items-center justify-center">
                <ArrowUpFromLine className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-bold text-lg text-[#F8FAFC]">OUTPUT (Keluaran)</h3>
                <p className="text-[11px] text-slate-400">Menampilkan/mengeluarkan hasil olahan</p>
              </div>
            </div>
            <span className="font-mono tabular-nums text-xs text-[#2DD4BF]">
              {outputPlaced.length} item
            </span>
          </div>

          {selectedChipId && (
            <button
              type="button"
              onClick={() => placeItem(selectedChipId, 'output')}
              className="mt-3 w-full py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold transition-colors"
            >
              Letakkan di Kotak OUTPUT
            </button>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {outputPlaced.map((item) => {
              const isCorrect = item.correctType === 'output';
              const cardCls = !submitted
                ? 'bg-[#0D9488]/15 border-[#2DD4BF]/45 text-teal-100 hover:border-[#2DD4BF]'
                : isCorrect
                  ? 'bg-[#0D9488]/20 border-[#2DD4BF]/60 text-teal-100 cursor-default'
                  : 'bg-[#F59E0B]/20 border-[#F59E0B]/70 text-amber-100 hover:border-amber-300';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => removeItem(item.id)}
                  title={submitted && isCorrect ? 'Sudah tepat' : 'Klik untuk memindahkan kembali'}
                  className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${cardCls}`}
                >
                  {submitted &&
                    (isCorrect ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2DD4BF]" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-[#F59E0B]" />
                    ))}
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={placedCount < IO_DEVICE_ITEMS.length}
            className="px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
          >
            {placedCount < IO_DEVICE_ITEMS.length
              ? `Tempatkan Semua Perangkat (${placedCount}/${IO_DEVICE_ITEMS.length})`
              : 'Periksa Hasil Akhir'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B1220] hover:bg-[#0F2337] border border-white/15 text-slate-200 text-sm font-medium transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Ulangi Pengelompokan</span>
          </button>
        </div>
        {alreadyCompleted && (
          <span className="text-xs text-[#2DD4BF]">Misi ini sudah selesai — bebas diulangi.</span>
        )}
      </div>

      {submitted && (
        <div
          className={`rounded-2xl border p-5 ${
            liveEval.passed
              ? 'bg-[#0D9488]/15 border-[#2DD4BF]/50'
              : 'bg-[#F59E0B]/15 border-[#F59E0B]/50'
          }`}
        >
          <h3 className="text-lg font-bold text-[#F8FAFC]">
            {liveEval.passed
              ? `Hebat! Skor ${liveEval.score}/12 — Kamu Lulus Misi 02`
              : `Skor ${liveEval.score}/12 — Masih perlu minimal 10 benar`}
          </h3>
          <p className="text-sm text-slate-200 mt-1">
            {liveEval.passed
              ? 'Badge Input Output Specialist berhasil diperoleh! Klik kartu berwarna kuning jika ingin memperbaiki semua menjadi 12/12.'
              : 'Klik kartu yang bertanda silang kuning untuk mengembalikannya lalu letakkan di kotak yang sesuai.'}
          </p>
        </div>
      )}
    </div>
  );
};
