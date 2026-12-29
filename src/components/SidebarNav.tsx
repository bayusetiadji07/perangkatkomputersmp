import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Box,
  Compass,
  Cpu,
  FileBadge,
  HelpCircle,
  Home,
  LineChart,
  Menu,
  X,
} from 'lucide-react';
import { PageId } from '../types/lab';

interface SidebarNavProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  completedCount: number;
  levelTitle: string;
  xp: number;
  onOpenGuide: () => void;
}

const NAV_ITEMS: { id: PageId; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'Beranda', icon: <Home className="w-4 h-4" /> },
  { id: 'map', label: 'Peta Misi', icon: <Compass className="w-4 h-4" /> },
  { id: 'lab3d', label: 'Lab 3D', icon: <Box className="w-4 h-4" /> },
  { id: 'encyclopedia', label: 'Ensiklopedia', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'quiz', label: 'Tantangan Kuis', icon: <HelpCircle className="w-4 h-4" /> },
  { id: 'achievements', label: 'Penghargaan', icon: <Award className="w-4 h-4" /> },
  { id: 'progress', label: 'Progres Saya', icon: <LineChart className="w-4 h-4" /> },
  { id: 'certificate', label: 'Sertifikat', icon: <FileBadge className="w-4 h-4" /> },
];

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activePage,
  onNavigate,
  completedCount,
  levelTitle,
  xp,
  onOpenGuide,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isNavActive = (id: PageId) => {
    if (id === 'map' && activePage.startsWith('mission-')) return true;
    return activePage === id;
  };

  const handleSelect = (id: PageId) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Top Bar (compact, < 10% viewport height) */}
      <header className="no-print lg:hidden sticky top-0 z-40 flex items-center justify-between gap-4 px-4 py-3 bg-[#0B1220]/95 border-b border-white/10 backdrop-blur-sm">
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#2563EB] text-white">
            <Cpu className="w-4 h-4" />
          </span>
          <span className="font-display font-bold tracking-tight text-base text-[#F8FAFC]">
            KOMPUTER LAB
          </span>
        </button>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-mono tabular-nums text-[#F59E0B] whitespace-nowrap">
            {xp} XP
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#102A43] text-[#F8FAFC] border border-white/10 hover:border-[#22D3EE]/60 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="no-print lg:hidden fixed inset-0 z-50 flex">
          <button
            type="button"
            aria-label="Tutup latar menu"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/60"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-[#0B1220] border-r border-white/10 p-5 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="font-display font-bold text-lg text-[#F8FAFC]">
                  KOMPUTER LAB
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Tutup menu"
                  className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav aria-label="Menu Utama" className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const active = isNavActive(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#2563EB] text-white'
                          : 'text-slate-300 hover:bg-[#102A43] hover:text-white'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="pt-5 mt-5 border-t border-white/10 space-y-3">
              <div className="text-xs text-slate-400">
                <div className="font-semibold text-[#F8FAFC]">{levelTitle}</div>
                <div className="mt-0.5 tabular-nums">
                  {xp} XP · {completedCount}/5 misi selesai
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenGuide();
                }}
                className="w-full py-2.5 px-4 rounded-xl text-sm font-medium bg-[#102A43] text-[#22D3EE] border border-[#22D3EE]/30 hover:bg-[#163656] transition-colors"
              >
                Panduan Belajar
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[#0B1220] border-r border-white/10 p-5 justify-between">
        <div>
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="flex items-center gap-3 mb-8 text-left group w-full"
          >
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0D9488] text-white shrink-0 transition-transform group-hover:scale-105">
              <Cpu className="w-5 h-5" />
            </span>
            <span className="min-w-0">
              <span className="block font-display font-bold text-lg leading-tight tracking-tight text-[#F8FAFC] whitespace-nowrap">
                KOMPUTER LAB
              </span>
              <span className="block text-[11px] text-[#22D3EE]/90 whitespace-nowrap">
                Informatika Kelas VII
              </span>
            </span>
          </button>

          <nav aria-label="Navigasi Laboratorium" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-300 hover:bg-[#102A43] hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-5 border-t border-white/10 space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-400">Progres Misi</span>
              <span className="font-mono tabular-nums text-[#22D3EE]">
                {completedCount}/5
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#102A43] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#22D3EE] transition-all duration-300"
                style={{ width: `${(completedCount / 5) * 100}%` }}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-xs">
              <span className="text-slate-300 truncate max-w-[140px]">{levelTitle}</span>
              <span className="font-mono tabular-nums text-[#F59E0B]">{xp} XP</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenGuide}
            className="w-full py-2.5 px-4 rounded-xl text-sm font-medium bg-[#102A43] text-[#F8FAFC] border border-white/10 hover:border-[#22D3EE]/50 transition-colors whitespace-nowrap"
          >
            Panduan Belajar
          </button>
        </div>
      </aside>
    </>
  );
};
