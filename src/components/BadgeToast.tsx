import React from 'react';
import { Award, X } from 'lucide-react';
import { BadgeDef } from '../types/lab';

interface BadgeToastProps {
  badge: BadgeDef | null;
  onDismiss: () => void;
}

export const BadgeToast: React.FC<BadgeToastProps> = ({ badge, onDismiss }) => {
  if (!badge) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl bg-[#102A43] border border-[#F59E0B]/70 shadow-2xl p-4 flex items-start gap-3.5 animate-badge-pop"
    >
      <span
        className="w-11 h-11 rounded-xl inline-flex items-center justify-center shrink-0"
        style={{ backgroundColor: `${badge.accent}26`, color: badge.accent }}
      >
        <Award className="w-6 h-6" />
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-[#F59E0B]">Badge Baru Terbuka!</p>
        <p className="text-base font-bold text-[#F8FAFC] leading-snug">{badge.title}</p>
        <p className="text-xs text-slate-300 mt-0.5">{badge.description}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup notifikasi badge"
        className="p-1 text-slate-400 hover:text-white rounded-lg"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
