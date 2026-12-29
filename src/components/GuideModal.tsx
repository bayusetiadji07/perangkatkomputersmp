import React from 'react';
import { BookOpen, CheckCircle2, Compass, Layers, ShieldCheck, X } from 'lucide-react';

interface GuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl bg-[#102A43] border border-white/15 p-6 sm:p-7 text-[#F8FAFC] shadow-2xl">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <p className="text-xs font-medium text-[#22D3EE]">Panduan Belajar</p>
            <h2 id="guide-modal-title" className="text-2xl font-bold mt-1">
              Cara Menggunakan KOMPUTER LAB
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan belajar"
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm leading-relaxed text-slate-200">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#2563EB]/20 text-[#22D3EE] shrink-0">
              <Compass className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-semibold text-[#F8FAFC]">1. Ikuti 5 Misi Secara Berurutan</h3>
              <p className="text-slate-300 mt-1">
                Selesaikan Misi 01 sampai Misi 05 untuk membuka stasiun berikutnya, mengumpulkan XP, dan meraih sertifikat Junior Computer Technician.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#0D9488]/20 text-[#22D3EE] shrink-0">
              <Layers className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-semibold text-[#F8FAFC]">2. Nyaman di Laptop maupun HP</h3>
              <p className="text-slate-300 mt-1">
                Di Misi 02 kamu bisa menyeret (drag-and-drop) kartu perangkat ke kotak INPUT atau OUTPUT. Jika memakai smartphone atau tablet, cukup ketuk kartu lalu ketuk kotak tujuan.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#F59E0B]/20 text-[#F59E0B] shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-semibold text-[#F8FAFC]">3. Konsep Penting yang Sering Keliru</h3>
              <ul className="mt-1.5 space-y-1.5 text-slate-300 list-disc pl-4">
                <li>CPU adalah chip prosesor di dalam motherboard, bukan keseluruhan kotak casing.</li>
                <li>RAM menyimpan sementara (hilang saat listrik mati), sedangkan SSD/HDD menyimpan jangka panjang.</li>
                <li>Monitor adalah perangkat OUTPUT visual, bukan input.</li>
                <li>GPU dapat terintegrasi di prosesor atau berupa kartu tambahan tersendiri.</li>
              </ul>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 text-[#22D3EE] shrink-0">
              <BookOpen className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-semibold text-[#F8FAFC]">4. Ensiklopedia & Tantangan Kuis</h3>
              <p className="text-slate-300 mt-1">
                Gunakan menu Ensiklopedia kapan saja untuk mencari fungsi 20 perangkat keras, lalu uji pemahaman lewat 25 soal interaktif di Tantangan Kuis.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 pt-2 border-t border-white/10">
            <span className="mt-0.5 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#0D9488]/20 text-[#22D3EE] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <p className="text-xs text-slate-300">
              Tidak perlu akun atau login. Seluruh progres belajar disimpan otomatis di browser perangkat ini (Local Storage) dan dapat direset kapan saja pada menu Progres Saya.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
          >
            Saya Mengerti
          </button>
        </div>
      </div>
    </div>
  );
};
