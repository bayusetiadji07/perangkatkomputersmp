import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, Pause, Play, RotateCcw } from 'lucide-react';
import { SIMULATION_STEPS } from '../../data/missionsData';
import { HardwareIconSvg } from '../HardwareIconSvg';

interface WorkingSystemSimulationProps {
  onComplete: (score: number, maxScore: number) => void;
  alreadyCompleted: boolean;
}

const NODE_POS: Record<string, { x: number; y: number; label: string; sub: string; icon: string }> = {
  keyboard: { x: 90, y: 185, label: 'Keyboard', sub: 'INPUT', icon: 'keyboard' },
  cpu: { x: 280, y: 185, label: 'CPU', sub: 'PROCESS', icon: 'cpu' },
  ram: { x: 460, y: 108, label: 'RAM', sub: 'MEMORY', icon: 'ram' },
  storage: { x: 460, y: 262, label: 'SSD / HDD', sub: 'STORAGE', icon: 'ssd' },
  monitor: { x: 660, y: 108, label: 'Monitor', sub: 'OUTPUT', icon: 'monitor' },
  printer: { x: 660, y: 262, label: 'Printer', sub: 'OUTPUT', icon: 'printer' },
};

const EDGE_PATHS = [
  { id: 'kb-cpu', step: 1, d: 'M144 185 L224 185' },
  { id: 'cpu-ram', step: 2, d: 'M328 164 Q366 102 406 98' },
  { id: 'ram-cpu', step: 3, d: 'M406 122 Q364 134 332 170' },
  { id: 'ram-sto', step: 4, d: 'M460 148 L460 220' },
  { id: 'cpu-mon', step: 5, d: 'M332 178 Q468 186 556 154 Q586 142 606 120' },
  { id: 'cpu-prt', step: 6, d: 'M280 223 C280 362 548 364 606 286' },
];

const NODE_TO_STEP_IDX: Record<string, number> = {
  keyboard: 0,
  cpu: 1,
  ram: 2,
  storage: 3,
  monitor: 4,
  printer: 5,
};

export const WorkingSystemSimulation: React.FC<WorkingSystemSimulationProps> = ({
  onComplete,
  alreadyCompleted,
}) => {
  const [stepIdx, setStepIdx] = useState(0); // 0..5
  const [playing, setPlaying] = useState(false);
  const [showDetail, setShowDetail] = useState(true);
  const [visitedSteps, setVisitedSteps] = useState<number[]>([1]);
  const [speedMs, setSpeedMs] = useState(2600);

  const currentStep = SIMULATION_STEPS[stepIdx];

  const markVisited = (stepNumber: number) => {
    setVisitedSteps((prev) => (prev.includes(stepNumber) ? prev : [...prev, stepNumber]));
  };

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= SIMULATION_STEPS.length - 1) {
          setPlaying(false);
          return prev;
        }
        const next = prev + 1;
        markVisited(SIMULATION_STEPS[next].stepNumber);
        return next;
      });
    }, speedMs);
    return () => window.clearInterval(timer);
  }, [playing, speedMs]);

  const handleSelectStep = (idx: number) => {
    setPlaying(false);
    setStepIdx(idx);
    markVisited(SIMULATION_STEPS[idx].stepNumber);
  };

  const handlePlay = () => {
    if (stepIdx === SIMULATION_STEPS.length - 1) {
      setStepIdx(0);
      markVisited(1);
    }
    setPlaying(true);
  };

  const handleReset = () => {
    setPlaying(false);
    setStepIdx(0);
    setVisitedSteps([1]);
  };

  const allVisited = visitedSteps.length >= SIMULATION_STEPS.length;

  const handleFinishMission = () => {
    onComplete(visitedSteps.length, SIMULATION_STEPS.length);
  };

  return (
    <div className="space-y-6">
      {/* Studi Kasus Banner */}
      <div className="rounded-2xl bg-[#102A43] border border-white/10 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#22D3EE]">Studi Kasus Simulasi</p>
          <p className="text-base sm:text-lg font-semibold text-[#F8FAFC] mt-0.5">
            &ldquo;Seorang siswa mengetik sebuah tugas menggunakan komputer, kemudian menyimpan dan mencetak dokumen tersebut.&rdquo;
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums text-[#F59E0B] shrink-0">
          Tahap dipelajari: {visitedSteps.length}/6
        </div>
      </div>

      {/* Interactive SVG Flow Stage */}
      <section className="rounded-2xl bg-[#091322] border border-white/15 p-4 sm:p-6 space-y-5">
        <p className="sm:hidden text-[11px] text-[#22D3EE] font-medium text-right">
          Geser diagram ke kanan →
        </p>
        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 760 390"
            className="w-full min-w-[600px] h-auto"
            role="img"
            aria-label="Diagram interaktif aliran data antara Keyboard, CPU, RAM, SSD/HDD, Monitor, dan Printer"
          >
            {/* Subtle Background Lanes */}
            <rect x="24" y="14" width="132" height="360" rx="14" fill="rgba(34,211,238,0.04)" stroke="rgba(34,211,238,0.14)" />
            <rect x="196" y="14" width="330" height="360" rx="14" fill="rgba(37,99,235,0.05)" stroke="rgba(37,99,235,0.18)" />
            <rect x="576" y="14" width="160" height="360" rx="14" fill="rgba(13,148,136,0.05)" stroke="rgba(13,148,136,0.2)" />

            <text x="90" y="38" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">MASUKAN</text>
            <text x="361" y="38" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">PEMROSESAN · MEMORI · SIMPAN</text>
            <text x="656" y="38" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">KELUARAN</text>

            {/* Arrow Markers */}
            <defs>
              <marker id="arrow-muted" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                <path d="M0,0 L6,3 L0,6 Z" fill="#475569" />
              </marker>
              <marker id="arrow-cyan" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                <path d="M0,0 L6,3 L0,6 Z" fill="#22D3EE" />
              </marker>
            </defs>

            {/* Data Paths */}
            {EDGE_PATHS.map((edge) => {
              const isActive = currentStep.stepNumber === edge.step;
              const isPast = visitedSteps.includes(edge.step) && !isActive;
              return (
                <g key={edge.id}>
                  <path
                    d={edge.d}
                    fill="none"
                    stroke={isActive ? '#22D3EE' : isPast ? '#0D9488' : '#334155'}
                    strokeWidth={isActive ? 4 : 2.5}
                    strokeDasharray={isActive ? '10 6' : undefined}
                    className={isActive ? 'animate-dash-flow' : undefined}
                    markerEnd={isActive ? 'url(#arrow-cyan)' : 'url(#arrow-muted)'}
                  />
                  {isActive && (
                    <circle r="6" fill="#F59E0B">
                      <animateMotion dur="1.6s" repeatCount="indefinite" path={edge.d} />
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Nodes */}
            {Object.entries(NODE_POS).map(([key, pos]) => {
              const isFrom = currentStep.fromNode === key;
              const isTo = currentStep.toNode === key;
              const isHighlighted = isFrom || isTo;
              return (
                <g
                  key={key}
                  transform={`translate(${pos.x - 52}, ${pos.y - 38})`}
                  className="cursor-pointer"
                  onClick={() => {
                    const targetIdx = NODE_TO_STEP_IDX[key];
                    if (typeof targetIdx === 'number') handleSelectStep(targetIdx);
                  }}
                >
                  <rect
                    width="104"
                    height="76"
                    rx="12"
                    fill={isHighlighted ? '#102A43' : '#0B1220'}
                    stroke={isTo ? '#22D3EE' : isFrom ? '#F59E0B' : '#334155'}
                    strokeWidth={isHighlighted ? 2.5 : 1.5}
                  />
                  <text
                    x="52"
                    y="33"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="13"
                    fontWeight="700"
                    fontFamily="Outfit, sans-serif"
                  >
                    {pos.label}
                  </text>
                  <text
                    x="52"
                    y="53"
                    textAnchor="middle"
                    fill={isTo ? '#22D3EE' : isFrom ? '#F59E0B' : '#94A3B8'}
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {pos.sub}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-2.5">
            {!playing ? (
              <button
                type="button"
                onClick={handlePlay}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
              >
                <Play className="w-4 h-4" />
                <span>PLAY</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPlaying(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1220] text-sm font-semibold transition-colors"
              >
                <Pause className="w-4 h-4" />
                <span>PAUSE</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#102A43] hover:bg-[#163656] border border-white/15 text-slate-200 text-sm font-medium transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>RESET</span>
            </button>
            <button
              type="button"
              onClick={() => setShowDetail((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#102A43] hover:bg-[#163656] border border-[#22D3EE]/40 text-[#22D3EE] text-sm font-medium transition-colors"
            >
              <Info className="w-4 h-4" />
              <span>{showDetail ? 'SEMBUNYIKAN PENJELASAN' : 'LIHAT PENJELASAN'}</span>
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300">
            <span>Kecepatan:</span>
            <select
              value={speedMs}
              onChange={(e) => setSpeedMs(Number(e.target.value))}
              className="rounded-lg bg-[#102A43] border border-white/15 px-2.5 py-1.5 text-xs text-[#F8FAFC]"
            >
              <option value={3600}>Lambat</option>
              <option value={2600}>Normal</option>
              <option value={1500}>Cepat</option>
            </select>
          </label>
        </div>
      </section>

      {/* Step Selector Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {SIMULATION_STEPS.map((step, idx) => {
          const active = idx === stepIdx;
          const seen = visitedSteps.includes(step.stepNumber);
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => handleSelectStep(idx)}
              className={`rounded-xl border p-3 text-left transition-colors ${
                active
                  ? 'bg-[#2563EB] border-[#22D3EE] text-white'
                  : seen
                    ? 'bg-[#102A43] border-[#0D9488]/60 text-slate-100 hover:border-[#22D3EE]'
                    : 'bg-[#0B1220] border-white/10 text-slate-300 hover:border-[#22D3EE]/50'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span>0{step.stepNumber}</span>
                {seen && <CheckCircle2 className="w-3.5 h-3.5 text-[#2DD4BF]" />}
              </div>
              <p className="mt-1 text-xs font-semibold leading-snug">{step.stage}</p>
            </button>
          );
        })}
      </div>

      {/* Step Explanation Panel */}
      {showDetail && (
        <section className="rounded-2xl bg-[#102A43] border border-white/10 p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-3 flex items-center justify-center gap-3 rounded-xl bg-[#0B1220] border border-white/10 p-4">
            {currentStep.deviceIds.map((did) => (
              <HardwareIconSvg key={did} id={did} className="w-14 h-14" />
            ))}
          </div>
          <div className="md:col-span-9 space-y-2.5">
            <div className="text-xs font-mono text-[#22D3EE]">
              Tahap 0{currentStep.stepNumber} · {currentStep.stage}
            </div>
            <h2 className="text-2xl font-bold text-[#F8FAFC]">{currentStep.title}</h2>
            <p className="text-sm text-slate-200 leading-relaxed">{currentStep.detail}</p>
            <p className="text-xs text-[#F59E0B] font-mono">{currentStep.exampleData}</p>
          </div>
        </section>
      )}

      {/* Important Conceptual Clarification */}
      <div className="rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/35 p-4 text-xs sm:text-sm text-amber-100 leading-relaxed">
        <strong>Catatan Penting Konsep:</strong> Alur 1–6 di atas adalah <strong>ilustrasi konseptual</strong> agar mudah dipahami. Pada komputer nyata, proses input, pengolahan di CPU/RAM, penyimpanan di SSD/HDD, serta tampilan di monitor tidak selalu menunggu secara kaku satu per satu — semuanya saling terhubung dan berlangsung sangat cepat serta serentak.
      </div>

      {/* Mission Completion Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleFinishMission}
          disabled={!allVisited}
          className="px-6 py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
        >
          {alreadyCompleted
            ? 'Catat Selesai Lagi'
            : allVisited
              ? 'Selesaikan Misi 04 & Klaim Badge'
              : `Pelajari Semua Tahap (${visitedSteps.length}/6)`}
        </button>
        {!allVisited && (
          <p className="text-xs text-slate-400">
            Klik PLAY atau tekan setiap kartu tahap 01–06 agar seluruh alur terpelajari.
          </p>
        )}
      </div>
    </div>
  );
};
