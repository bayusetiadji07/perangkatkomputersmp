import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CATEGORY_LABELS, HARDWARE_ITEMS } from '../data/hardwareData';
import { HardwareCategory, HardwareItem } from '../types/lab';
import { HardwareIconSvg } from './HardwareIconSvg';

const FILTER_KEYS: (HardwareCategory | 'all')[] = [
  'all',
  'input',
  'output',
  'process',
  'storage',
  'support',
];

export const HardwareEncyclopedia: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<HardwareCategory | 'all'>('all');
  const [selected, setSelected] = useState<HardwareItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HARDWARE_ITEMS.filter((item) => {
      const catMatch = category === 'all' || item.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.shortDesc.toLowerCase().includes(q) ||
        item.functionDesc.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  return (
    <div className="space-y-6">
      <header className="pb-5 border-b border-white/10">
        <p className="text-xs font-medium text-[#22D3EE]">Perpustakaan Digital</p>
        <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
          Ensiklopedia Perangkat Keras
        </h1>
        <p className="mt-2 text-sm text-slate-300 max-w-2xl">
          Cari dan pelajari {HARDWARE_ITEMS.length} komponen komputer lengkap dengan ilustrasi, fungsi, contoh penggunaan, dan catatan miskonsepsi.
        </p>
      </header>

      {/* Search & Category Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative w-full lg:max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari perangkat (mis. RAM, monitor, SSD)..."
            aria-label="Cari perangkat keras"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#102A43] border border-white/15 text-sm text-[#F8FAFC] placeholder:text-slate-400 focus:border-[#22D3EE]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter kategori perangkat">
          {FILTER_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={category === key}
              onClick={() => setCategory(key)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                category === key
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-[#102A43] text-slate-300 border border-white/10 hover:text-white hover:border-[#22D3EE]/50'
              }`}
            >
              {CATEGORY_LABELS[key]}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <p className="text-xs text-slate-400 tabular-nums">
        Menampilkan {filtered.length} dari {HARDWARE_ITEMS.length} perangkat
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#102A43] border border-white/10 p-10 text-center space-y-3">
          <p className="text-base font-semibold text-[#F8FAFC]">
            Perangkat tidak ditemukan
          </p>
          <p className="text-sm text-slate-300">
            Coba kata kunci lain atau pilih kategori &ldquo;Semua Perangkat&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold"
          >
            Reset Pencarian
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className="text-left rounded-2xl bg-[#102A43] border border-white/10 hover:border-[#22D3EE]/60 p-5 transition-all flex flex-col justify-between gap-4 hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                <div className="w-16 h-16 rounded-xl bg-[#0B1220] border border-white/10 inline-flex items-center justify-center p-2">
                  <HardwareIconSvg id={item.id} className="w-12 h-12" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">
                    {CATEGORY_LABELS[item.category]} · {item.placement === 'internal' ? 'Internal' : 'Eksternal'}
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-[#F8FAFC] leading-snug">
                    {item.name}
                  </h2>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                    {item.shortDesc}
                  </p>
                </div>
              </div>
              <span className="text-xs font-medium text-[#22D3EE]">
                Baca selengkapnya
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ency-modal-title"
        >
          <div className="w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl bg-[#102A43] border border-white/15 p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-[#0B1220] border border-white/10 inline-flex items-center justify-center p-2 shrink-0">
                  <HardwareIconSvg id={selected.id} className="w-12 h-12" />
                </div>
                <div>
                  <p className="text-xs text-[#22D3EE]">
                    {CATEGORY_LABELS[selected.category]} · {selected.placement === 'internal' ? 'Internal' : 'Eksternal'}
                  </p>
                  <h2 id="ency-modal-title" className="text-2xl font-bold text-[#F8FAFC] mt-0.5">
                    {selected.name}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup detail perangkat"
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <h3 className="text-xs font-semibold text-slate-400">Penjelasan Fungsi</h3>
                <p className="mt-1 text-slate-100 leading-relaxed">{selected.functionDesc}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-400">Contoh dalam Kehidupan Siswa</h3>
                <p className="mt-1 text-slate-300 leading-relaxed">{selected.exampleUse}</p>
              </div>
              <div className="rounded-xl bg-[#0B1220]/70 border border-white/10 p-4 text-xs text-slate-200 leading-relaxed">
                <strong className="text-[#22D3EE]">Informasi Tambahan: </strong>
                {selected.funFact}
              </div>
              {selected.misconceptionNote && (
                <div className="rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/35 p-4 text-xs text-amber-100 leading-relaxed">
                  <strong>Pelurusan Miskonsepsi: </strong>
                  {selected.misconceptionNote}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
