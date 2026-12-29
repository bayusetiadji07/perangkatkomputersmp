import React, { lazy, Suspense, useState } from 'react';
import { ArrowRight, Box, CheckCircle2, Cpu } from 'lucide-react';
import { CATEGORY_LABELS, getHardwareById } from '../data/hardwareData';
import { PageId } from '../types/lab';
import { HardwareIconSvg } from './HardwareIconSvg';
import type { InternalComponentId } from './ThreePcLab';
import { Lab3DPartId, ThreeWorkstationLab, WorkstationPartId } from './ThreeWorkstationLab';

const ThreePcLab = lazy(() =>
  import('./ThreePcLab').then((m) => ({ default: m.ThreePcLab }))
);

interface Lab3DPageProps {
  exploredInternalIds: string[];
  onExploreInternal: (id: string) => void;
  onNavigate: (page: PageId) => void;
}

const WORKSTATION_IDS: WorkstationPartId[] = [
  'monitor',
  'keyboard',
  'mouse',
  'case',
  'speaker',
  'printer',
  'scanner',
  'webcam',
  'microphone',
];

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

export const Lab3DPage: React.FC<Lab3DPageProps> = ({
  exploredInternalIds,
  onExploreInternal,
  onNavigate,
}) => {
  const [mode, setMode] = useState<'workstation' | 'internal'>('workstation');
  const [selectedDeskId, setSelectedDeskId] = useState<Lab3DPartId>('case');
  const [exploredDeskIds, setExploredDeskIds] = useState<WorkstationPartId[]>(['case']);
  const [selectedInternalId, setSelectedInternalId] = useState<InternalComponentId>('cpu');

  const isInternalId = (id: Lab3DPartId): id is InternalComponentId =>
    INTERNAL_IDS.includes(id as InternalComponentId);

  const handleSelectDesk = (id: Lab3DPartId) => {
    setSelectedDeskId(id);
    if (isInternalId(id)) {
      setSelectedInternalId(id);
      onExploreInternal(id);
    } else {
      setExploredDeskIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  };

  const handleSelectInternal = (id: InternalComponentId) => {
    setSelectedInternalId(id);
    onExploreInternal(id);
  };

  const activeItem =
    mode === 'workstation'
      ? getHardwareById(selectedDeskId)
      : getHardwareById(selectedInternalId);

  return (
    <div className="space-y-6">
      <header className="pb-5 border-b border-white/10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#22D3EE]">Eksplorasi Interaktif Bebas</p>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
            Lab 3D Perangkat Komputer
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl">
            Putar, perbesar, dan klik langsung setiap perangkat keras di meja kerja 3D maupun di dalam casing PC (exploded view) untuk memahami fungsi serta jalur aliran data.
          </p>
        </div>

        {/* Mode Switcher */}
        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0B1220] border border-white/10 shrink-0 self-start lg:self-auto"
          role="tablist"
          aria-label="Mode tampilan Lab 3D"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'workstation'}
            onClick={() => setMode('workstation')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
              mode === 'workstation'
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Box className="w-4 h-4" />
            <span>Meja Kerja &amp; PC (17)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'internal'}
            onClick={() => setMode('internal')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
              mode === 'internal'
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Bedah Internal (8)</span>
          </button>
        </div>
      </header>

      {/* Main 3D Stage (full width, unobstructed) */}
      {mode === 'workstation' ? (
        <div className="space-y-4">
          <ThreeWorkstationLab
            selectedId={selectedDeskId}
            onSelect={handleSelectDesk}
            exploredIds={exploredDeskIds}
            exploredInternalIds={exploredInternalIds}
          />

          {/* Compact Cable Color Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#102A43]/70 border border-white/10 px-4 py-2.5 text-xs text-slate-300">
            <span className="font-semibold text-[#F8FAFC]">Legenda Kabel Aliran Data:</span>
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-1.5 rounded-full bg-[#22D3EE]" />
                Data Input → ke Casing PC
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-1.5 rounded-full bg-[#2DD4BF]" />
                Data Output → ke Monitor
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-1.5 rounded-full bg-[#F59E0B]" />
                Perintah Cetak → ke Printer
              </span>
            </div>
          </div>

          {/* Quick Select Bar: External + Internal inside PC Tower */}
          <div className="space-y-3 rounded-2xl bg-[#0B1220]/70 border border-white/10 p-4">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Perangkat Luar &amp; Meja (9)
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih perangkat di meja 3D">
                {WORKSTATION_IDS.map((pid) => {
                  const info = getHardwareById(pid);
                  const active = selectedDeskId === pid;
                  const seen = exploredDeskIds.includes(pid);
                  return (
                    <button
                      key={pid}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectDesk(pid)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#2563EB] border-[#22D3EE] text-white'
                          : seen
                            ? 'bg-[#102A43] border-[#0D9488]/60 text-teal-100 hover:border-[#22D3EE]'
                            : 'bg-[#0B1220] border-white/10 text-slate-300 hover:border-[#22D3EE]/50'
                      }`}
                    >
                      {seen && <CheckCircle2 className="w-3.5 h-3.5 text-[#2DD4BF]" />}
                      <span>{info?.shortName ?? pid}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#22D3EE]">
                  Perangkat di Dalam Casing PC (8) — klik untuk membuka kaca &amp; zoom
                </p>
                <button
                  type="button"
                  onClick={() => setMode('internal')}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#F59E0B] hover:underline"
                >
                  <span>Mode Bedah Terpisah (Exploded View)</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih komponen di dalam casing PC 3D">
                {INTERNAL_IDS.map((cid) => {
                  const info = getHardwareById(cid);
                  const active = selectedDeskId === cid;
                  const seen = exploredInternalIds.includes(cid);
                  return (
                    <button
                      key={cid}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectDesk(cid)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#0D9488] border-[#2DD4BF] text-white'
                          : seen
                            ? 'bg-[#102A43] border-[#0D9488]/60 text-teal-100 hover:border-[#22D3EE]'
                            : 'bg-[#0B1220] border-white/10 text-slate-300 hover:border-[#22D3EE]/50'
                      }`}
                    >
                      {seen && <CheckCircle2 className="w-3.5 h-3.5 text-[#2DD4BF]" />}
                      <span>{info?.shortName ?? cid}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <Suspense
            fallback={
              <div className="w-full h-[400px] sm:h-[460px] rounded-2xl bg-[#091322] border border-white/15 flex items-center justify-center text-sm text-slate-300">
                Memuat Bedah Internal 3D…
              </div>
            }
          >
            <ThreePcLab
              selectedId={selectedInternalId}
              onSelect={handleSelectInternal}
              exploredIds={exploredInternalIds}
            />
          </Suspense>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih komponen internal 3D">
            {INTERNAL_IDS.map((cid) => {
              const info = getHardwareById(cid);
              const active = selectedInternalId === cid;
              const seen = exploredInternalIds.includes(cid);
              return (
                <button
                  key={cid}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectInternal(cid)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#2563EB] border-[#22D3EE] text-white'
                      : seen
                        ? 'bg-[#102A43] border-[#0D9488]/60 text-teal-100 hover:border-[#22D3EE]'
                        : 'bg-[#0B1220] border-white/10 text-slate-300 hover:border-[#22D3EE]/50'
                  }`}
                >
                  {seen && <CheckCircle2 className="w-3.5 h-3.5 text-[#2DD4BF]" />}
                  <span>{info?.shortName ?? cid}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Clean Selected Component Inspector BELOW the 3D viewport */}
      {activeItem && (
        <section className="rounded-2xl bg-[#102A43] border border-white/10 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 flex items-start gap-4">
            <div className="w-16 h-16 rounded-xl bg-[#0B1220] border border-white/10 inline-flex items-center justify-center p-2 shrink-0">
              <HardwareIconSvg id={activeItem.id} className="w-12 h-12" />
            </div>
            <div>
              <p className="text-xs text-[#22D3EE]">
                {CATEGORY_LABELS[activeItem.category]} ·{' '}
                {activeItem.placement === 'internal' ? 'Internal' : 'Luar / Eksternal'}
              </p>
              <h2 className="text-2xl font-bold text-[#F8FAFC] mt-0.5 leading-snug">
                {activeItem.name}
              </h2>
              {mode === 'workstation' && (selectedDeskId === 'case' || isInternalId(selectedDeskId)) && (
                <button
                  type="button"
                  onClick={() => setMode('internal')}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F59E0B] hover:underline"
                >
                  <span>
                    {selectedDeskId === 'case'
                      ? 'Buka isi casing (Bedah Internal 3D)'
                      : 'Lihat terpisah (Exploded View 3D)'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-3 text-sm">
            <p className="text-slate-100 leading-relaxed">{activeItem.functionDesc}</p>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              <strong className="text-[#22D3EE]">Contoh penggunaan: </strong>
              {activeItem.exampleUse}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl bg-[#0B1220]/70 border border-white/10 p-3.5 text-xs text-slate-200 leading-relaxed">
                <strong className="text-[#22D3EE]">Fakta Menarik: </strong>
                {activeItem.funFact}
              </div>
              {activeItem.misconceptionNote && (
                <div className="rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/35 p-3.5 text-xs text-amber-100 leading-relaxed">
                  <strong>Pelurusan Miskonsepsi: </strong>
                  {activeItem.misconceptionNote}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Bridge back to missions */}
      <div className="rounded-2xl bg-[#0B1220] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-slate-300">
          Sudah puas menjelajahi Lab 3D? Uji pemahamanmu di misi praktik atau tantangan kuis!
        </p>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold whitespace-nowrap"
          >
            Buka Peta Misi
          </button>
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="px-4 py-2.5 rounded-xl bg-[#102A43] hover:bg-[#163656] border border-white/15 text-[#F8FAFC] text-xs font-semibold whitespace-nowrap"
          >
            Tantangan Kuis
          </button>
        </div>
      </div>
    </div>
  );
};
