import React, { useState } from 'react';
import { Award, Cpu, Lock, Printer } from 'lucide-react';
import { BADGES } from '../data/badgesData';
import { PageId, StudentState } from '../types/lab';
import { calculateLevel, formatIndonesianDate } from '../utils/labLogic';

interface CertificatePageProps {
  state: StudentState;
  onUpdateNickname: (name: string) => void;
  onNavigate: (page: PageId) => void;
}

export const CertificatePage: React.FC<CertificatePageProps> = ({
  state,
  onUpdateNickname,
  onNavigate,
}) => {
  const [tempName, setTempName] = useState(state.nickname);
  const allComplete = state.completedMissions.length === 5;
  const { current } = calculateLevel(state.xp);
  const displayName = state.nickname || 'Calon Teknisi Komputer';
  const issuedDate = formatIndonesianDate(state.earnedCertAt);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <header className="no-print pb-5 border-b border-white/10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#22D3EE]">Sertifikat Penyelesaian</p>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
            Junior Computer Technician
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl">
            {allComplete
              ? 'Selamat! Kamu sudah menuntaskan kelima misi KOMPUTER LAB. Atur nama panggilanmu lalu cetak sertifikat.'
              : `Selesaikan seluruh 5 misi (${state.completedMissions.length}/5 selesai) untuk membuka sertifikat resmi.`}
          </p>
        </div>

        {allComplete && (
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Sertifikat</span>
          </button>
        )}
      </header>

      {!allComplete ? (
        <div className="rounded-2xl bg-[#102A43] border border-white/10 p-8 text-center space-y-4">
          <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/5 text-slate-300">
            <Lock className="w-7 h-7" />
          </span>
          <h2 className="text-xl font-bold text-[#F8FAFC]">Sertifikat Belum Terbuka</h2>
          <p className="text-sm text-slate-300 max-w-md mx-auto">
            Kamu baru menyelesaikan {state.completedMissions.length} dari 5 misi. Lanjutkan petualanganmu di Peta Misi untuk membuka sertifikat ini.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
          >
            Kembali ke Peta Misi
          </button>
        </div>
      ) : (
        <>
          <div className="no-print rounded-2xl bg-[#102A43] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
            <label htmlFor="cert-name" className="text-xs font-medium text-slate-300 whitespace-nowrap">
              Ubah nama di sertifikat:
            </label>
            <input
              id="cert-name"
              type="text"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              maxLength={32}
              placeholder="Masukkan nama panggilan"
              className="flex-1 max-w-xs rounded-lg bg-[#0B1220] border border-white/15 px-3 py-2 text-sm text-[#F8FAFC]"
            />
            <button
              type="button"
              onClick={() => onUpdateNickname(tempName.trim().slice(0, 32))}
              className="px-4 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold whitespace-nowrap"
            >
              Terapkan Nama
            </button>
          </div>

          {/* Printable Certificate Canvas */}
          <article className="print-certificate rounded-2xl bg-[#F8FAFC] text-[#0B1220] border-4 border-[#102A43] p-8 sm:p-12 shadow-2xl max-w-4xl mx-auto">
            <div className="border-2 border-[#0D9488]/60 rounded-xl p-6 sm:p-10 text-center space-y-6">
              <div className="flex items-center justify-center gap-2.5 text-[#102A43]">
                <Cpu className="w-7 h-7 text-[#2563EB]" />
                <span className="font-display font-bold text-xl tracking-wide">
                  KOMPUTER LAB
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold tracking-widest text-[#0D9488] uppercase">
                  Sertifikat Penyelesaian Laboratorium Virtual
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#0B1220]">
                  Junior Computer Technician
                </h2>
              </div>

              <div className="space-y-2 py-2">
                <p className="text-sm text-slate-600">Diberikan dengan bangga kepada:</p>
                <p className="text-3xl sm:text-4xl font-display font-bold text-[#2563EB] border-b-2 border-[#102A43]/20 inline-block px-8 pb-2">
                  {displayName}
                </p>
              </div>

              <p className="text-sm text-slate-700 max-w-xl mx-auto leading-relaxed">
                Atas keberhasilan menyelesaikan seluruh 5 misi pembelajaran interaktif perangkat keras komputer Informatika Kelas VII SMP, termasuk eksplorasi komponen internal 3D, simulasi sistem kerja komputer, dan tantangan analisis teknisi junior.
              </p>

              <div className="flex flex-wrap justify-center gap-2.5 py-2">
                {BADGES.map((b) => (
                  <span
                    key={b.id}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102A43] border border-[#102A43]/20 px-3 py-1.5 rounded-lg bg-[#102A43]/5"
                  >
                    <Award className="w-3.5 h-3.5 text-[#0D9488]" />
                    {b.title}
                  </span>
                ))}
              </div>

              <div className="pt-6 mt-4 border-t border-slate-300 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600">
                <div>
                  <p className="text-slate-400">Tanggal Penyelesaian</p>
                  <p className="font-semibold text-[#0B1220] mt-0.5">{issuedDate}</p>
                </div>
                <div>
                  <p className="text-slate-400">Capaian Level</p>
                  <p className="font-semibold text-[#0B1220] mt-0.5">
                    {current.title} ({state.xp} XP)
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Diterbitkan Oleh</p>
                  <p className="font-semibold text-[#0B1220] mt-0.5">
                    KOMPUTER LAB Virtual
                  </p>
                </div>
              </div>
            </div>
          </article>
        </>
      )}
    </div>
  );
};
