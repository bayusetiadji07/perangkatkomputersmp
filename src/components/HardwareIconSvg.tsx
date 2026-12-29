import React from 'react';

interface HardwareIconSvgProps {
  id: string;
  className?: string;
}

export const HardwareIconSvg: React.FC<HardwareIconSvgProps> = ({
  id,
  className = 'w-16 h-16',
}) => {
  switch (id) {
    case 'keyboard':
      return (
        <svg viewBox="0 0 96 64" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="14" width="88" height="38" rx="6" fill="#0F2337" stroke="#22D3EE" strokeWidth="2.5" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect key={`r1-${i}`} x={11 + i * 9.5} y={21} width="7" height="6" rx="1.5" fill="#1E3A5F" stroke="#38BDF8" strokeWidth="0.9" />
          ))}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect key={`r2-${i}`} x={11 + i * 9.5} y={30} width="7" height="6" rx="1.5" fill="#1E3A5F" stroke="#38BDF8" strokeWidth="0.9" />
          ))}
          <rect x="11" y="39" width="14" height="6" rx="1.5" fill="#0D9488" />
          <rect x="28" y="39" width="38" height="6" rx="1.5" fill="#1E3A5F" stroke="#22D3EE" strokeWidth="1" />
          <rect x="69" y="39" width="16" height="6" rx="1.5" fill="#1E3A5F" stroke="#38BDF8" strokeWidth="0.9" />
          <path d="M48 14V6H64" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'mouse':
      return (
        <svg viewBox="0 0 64 80" fill="none" className={className} aria-hidden="true">
          <path d="M32 14V4" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="16" y="14" width="32" height="54" rx="16" fill="#0F2337" stroke="#22D3EE" strokeWidth="2.5" />
          <path d="M16 36H48" stroke="#38BDF8" strokeWidth="1.5" />
          <path d="M32 14V36" stroke="#38BDF8" strokeWidth="1.5" />
          <rect x="29" y="21" width="6" height="10" rx="3" fill="#22D3EE" />
          <path d="M24 52C26 56 38 56 40 52" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'scanner':
      return (
        <svg viewBox="0 0 96 72" fill="none" className={className} aria-hidden="true">
          <rect x="12" y="36" width="72" height="24" rx="4" fill="#0F2337" stroke="#22D3EE" strokeWidth="2.5" />
          <path d="M16 36L28 14H80L68 36H16Z" fill="#102A43" stroke="#0D9488" strokeWidth="2.2" />
          <rect x="24" y="42" width="48" height="4" rx="2" fill="#22D3EE" opacity="0.85" />
          <rect x="30" y="20" width="32" height="10" rx="1.5" fill="#F8FAFC" opacity="0.9" />
          <path d="M34 24H54M34 27H48" stroke="#102A43" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="72" cy="51" r="2.5" fill="#F59E0B" />
        </svg>
      );
    case 'microphone':
      return (
        <svg viewBox="0 0 64 80" fill="none" className={className} aria-hidden="true">
          <rect x="22" y="10" width="20" height="32" rx="10" fill="#0F2337" stroke="#22D3EE" strokeWidth="2.5" />
          <path d="M22 21H42M22 27H42M22 33H42" stroke="#0D9488" strokeWidth="1.5" />
          <path d="M14 34C14 45 22 52 32 52C42 52 50 45 50 34" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M32 52V66M21 66H43" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'webcam':
      return (
        <svg viewBox="0 0 80 72" fill="none" className={className} aria-hidden="true">
          <rect x="14" y="16" width="52" height="30" rx="15" fill="#0F2337" stroke="#22D3EE" strokeWidth="2.5" />
          <circle cx="40" cy="31" r="10" fill="#102A43" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="40" cy="31" r="5" fill="#0D9488" />
          <circle cx="38" cy="29" r="1.8" fill="#F8FAFC" />
          <circle cx="57" cy="25" r="2" fill="#F59E0B" />
          <path d="M30 46L22 60H58L50 46" fill="#102A43" stroke="#22D3EE" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'joystick':
      return (
        <svg viewBox="0 0 88 72" fill="none" className={className} aria-hidden="true">
          <rect x="12" y="40" width="64" height="22" rx="6" fill="#0F2337" stroke="#22D3EE" strokeWidth="2.5" />
          <path d="M32 40V22" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          <circle cx="32" cy="18" r="9" fill="#0D9488" stroke="#22D3EE" strokeWidth="2" />
          <circle cx="29" cy="15" r="2.2" fill="#F8FAFC" opacity="0.8" />
          <circle cx="54" cy="49" r="4" fill="#F59E0B" />
          <circle cx="65" cy="46" r="4" fill="#2563EB" />
          <circle cx="61" cy="55" r="3" fill="#22D3EE" />
        </svg>
      );
    case 'monitor':
      return (
        <svg viewBox="0 0 96 72" fill="none" className={className} aria-hidden="true">
          <rect x="8" y="8" width="80" height="46" rx="5" fill="#0F2337" stroke="#0D9488" strokeWidth="2.5" />
          <rect x="14" y="14" width="68" height="34" rx="2" fill="#102A43" />
          <path d="M22 36L34 24L46 32L60 20L74 34" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="22" y="40" width="28" height="3" rx="1.5" fill="#0D9488" />
          <path d="M40 54L36 64H60L56 54" fill="#102A43" stroke="#0D9488" strokeWidth="2" />
          <path d="M28 64H68" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'printer':
      return (
        <svg viewBox="0 0 96 76" fill="none" className={className} aria-hidden="true">
          <rect x="24" y="10" width="48" height="18" rx="2" fill="#F8FAFC" opacity="0.92" />
          <rect x="10" y="26" width="76" height="30" rx="5" fill="#0F2337" stroke="#0D9488" strokeWidth="2.5" />
          <circle cx="74" cy="35" r="2.5" fill="#22D3EE" />
          <circle cx="66" cy="35" r="2" fill="#F59E0B" />
          <rect x="24" y="46" width="48" height="22" rx="2" fill="#F8FAFC" stroke="#0D9488" strokeWidth="1.5" />
          <path d="M31 53H65M31 58H58M31 63H50" stroke="#102A43" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'speaker':
      return (
        <svg viewBox="0 0 72 80" fill="none" className={className} aria-hidden="true">
          <rect x="16" y="8" width="40" height="64" rx="6" fill="#0F2337" stroke="#0D9488" strokeWidth="2.5" />
          <circle cx="36" cy="25" r="7" fill="#102A43" stroke="#22D3EE" strokeWidth="2" />
          <circle cx="36" cy="25" r="2.5" fill="#22D3EE" />
          <circle cx="36" cy="50" r="13" fill="#102A43" stroke="#0D9488" strokeWidth="2.5" />
          <circle cx="36" cy="50" r="6" fill="#1E3A5F" stroke="#22D3EE" strokeWidth="1.5" />
          <circle cx="36" cy="50" r="2" fill="#F8FAFC" />
        </svg>
      );
    case 'projector':
      return (
        <svg viewBox="0 0 96 68" fill="none" className={className} aria-hidden="true">
          <path d="M62 32L90 16V52L62 38" fill="#22D3EE" opacity="0.18" />
          <rect x="8" y="22" width="60" height="28" rx="6" fill="#0F2337" stroke="#0D9488" strokeWidth="2.5" />
          <circle cx="52" cy="36" r="9" fill="#102A43" stroke="#22D3EE" strokeWidth="2.5" />
          <circle cx="52" cy="36" r="4" fill="#22D3EE" />
          <path d="M18 32H34M18 38H34M18 44H30" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
          <rect x="16" y="50" width="8" height="6" rx="2" fill="#0D9488" />
          <rect x="52" y="50" width="8" height="6" rx="2" fill="#0D9488" />
        </svg>
      );
    case 'headphone':
      return (
        <svg viewBox="0 0 80 76" fill="none" className={className} aria-hidden="true">
          <path d="M16 42V34C16 20.7 26.7 10 40 10C53.3 10 64 20.7 64 34V42" stroke="#0D9488" strokeWidth="5" strokeLinecap="round" />
          <rect x="10" y="38" width="14" height="26" rx="6" fill="#0F2337" stroke="#22D3EE" strokeWidth="2.5" />
          <rect x="56" y="38" width="14" height="26" rx="6" fill="#0F2337" stroke="#22D3EE" strokeWidth="2.5" />
          <path d="M14 48H20M60 48H66" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'cpu':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          {[22, 32, 42, 52].map((p) => (
            <React.Fragment key={p}>
              <path d={`M${p} 10V18M${p} 62V70M10 ${p}H18M62 ${p}H70`} stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
            </React.Fragment>
          ))}
          <rect x="18" y="18" width="44" height="44" rx="5" fill="#0F2337" stroke="#2563EB" strokeWidth="2.5" />
          <rect x="27" y="27" width="26" height="26" rx="3" fill="#1E3A5F" stroke="#22D3EE" strokeWidth="2" />
          <text x="40" y="44" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">CPU</text>
        </svg>
      );
    case 'motherboard':
      return (
        <svg viewBox="0 0 88 80" fill="none" className={className} aria-hidden="true">
          <rect x="8" y="8" width="72" height="64" rx="4" fill="#0F2337" stroke="#2563EB" strokeWidth="2.5" />
          <rect x="16" y="18" width="24" height="24" rx="2" fill="#102A43" stroke="#22D3EE" strokeWidth="2" />
          <rect x="48" y="16" width="5" height="28" rx="1" fill="#F59E0B" />
          <rect x="57" y="16" width="5" height="28" rx="1" fill="#F59E0B" />
          <rect x="66" y="16" width="5" height="28" rx="1" fill="#0D9488" />
          <rect x="16" y="52" width="44" height="5" rx="1" fill="#2563EB" />
          <rect x="16" y="61" width="32" height="5" rx="1" fill="#0D9488" />
          <circle cx="68" cy="59" r="6" fill="#1E3A5F" stroke="#22D3EE" strokeWidth="1.5" />
        </svg>
      );
    case 'gpu':
      return (
        <svg viewBox="0 0 96 64" fill="none" className={className} aria-hidden="true">
          <rect x="10" y="16" width="76" height="32" rx="4" fill="#0F2337" stroke="#2563EB" strokeWidth="2.5" />
          <circle cx="34" cy="32" r="11" fill="#102A43" stroke="#22D3EE" strokeWidth="2" />
          <circle cx="62" cy="32" r="11" fill="#102A43" stroke="#22D3EE" strokeWidth="2" />
          <path d="M34 21V43M23 32H45M62 21V43M51 32H73" stroke="#38BDF8" strokeWidth="1.5" />
          <rect x="20" y="48" width="46" height="5" rx="1" fill="#F59E0B" />
          <path d="M10 12V54" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'ram':
      return (
        <svg viewBox="0 0 96 56" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="14" width="84" height="24" rx="3" fill="#0F2337" stroke="#F59E0B" strokeWidth="2.5" />
          {[14, 28, 42, 56, 70].map((x) => (
            <rect key={x} x={x} y="19" width="10" height="14" rx="1.5" fill="#102A43" stroke="#22D3EE" strokeWidth="1.2" />
          ))}
          <rect x="10" y="38" width="32" height="5" rx="1" fill="#F59E0B" />
          <rect x="48" y="38" width="38" height="5" rx="1" fill="#F59E0B" />
        </svg>
      );
    case 'ssd':
      return (
        <svg viewBox="0 0 96 52" fill="none" className={className} aria-hidden="true">
          <rect x="8" y="12" width="80" height="28" rx="4" fill="#0F2337" stroke="#F59E0B" strokeWidth="2.5" />
          <rect x="16" y="17" width="18" height="18" rx="2" fill="#1E3A5F" stroke="#22D3EE" strokeWidth="1.5" />
          <rect x="40" y="17" width="18" height="18" rx="2" fill="#1E3A5F" stroke="#22D3EE" strokeWidth="1.5" />
          <rect x="64" y="17" width="14" height="18" rx="2" fill="#0D9488" />
          <rect x="88" y="18" width="4" height="16" rx="1" fill="#F59E0B" />
        </svg>
      );
    case 'hdd':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <rect x="14" y="8" width="52" height="64" rx="5" fill="#0F2337" stroke="#F59E0B" strokeWidth="2.5" />
          <circle cx="40" cy="36" r="18" fill="#102A43" stroke="#22D3EE" strokeWidth="2" />
          <circle cx="40" cy="36" r="5" fill="#F59E0B" />
          <path d="M56 58L44 40" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" />
          <circle cx="56" cy="58" r="4" fill="#0D9488" />
        </svg>
      );
    case 'psu':
      return (
        <svg viewBox="0 0 88 72" fill="none" className={className} aria-hidden="true">
          <rect x="8" y="14" width="60" height="44" rx="5" fill="#0F2337" stroke="#0D9488" strokeWidth="2.5" />
          <circle cx="32" cy="36" r="14" fill="#102A43" stroke="#22D3EE" strokeWidth="2" />
          <path d="M32 22V50M18 36H46M22 26L42 46M42 26L22 46" stroke="#38BDF8" strokeWidth="1.4" />
          <path d="M56 26L50 37H56L52 46" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M68 28H80M68 36H82M68 44H78" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'cooling':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <rect x="12" y="12" width="56" height="56" rx="8" fill="#0F2337" stroke="#0D9488" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="22" fill="#102A43" stroke="#22D3EE" strokeWidth="2" />
          <path d="M40 40C40 28 50 24 54 32C46 34 44 38 40 40Z" fill="#22D3EE" />
          <path d="M40 40C52 40 56 50 48 54C46 46 42 44 40 40Z" fill="#22D3EE" />
          <path d="M40 40C40 52 30 56 26 48C34 46 36 42 40 40Z" fill="#22D3EE" />
          <path d="M40 40C28 40 24 30 32 26C34 34 38 36 40 40Z" fill="#22D3EE" />
          <circle cx="40" cy="40" r="5" fill="#F8FAFC" />
        </svg>
      );
    case 'case':
      return (
        <svg viewBox="0 0 68 88" fill="none" className={className} aria-hidden="true">
          <rect x="14" y="8" width="40" height="72" rx="5" fill="#0F2337" stroke="#94A3B8" strokeWidth="2.5" />
          <rect x="20" y="16" width="28" height="36" rx="2" fill="#102A43" stroke="#22D3EE" strokeWidth="1.5" />
          <rect x="25" y="24" width="12" height="12" rx="2" fill="#2563EB" opacity="0.65" />
          <rect x="25" y="42" width="18" height="4" rx="1" fill="#0D9488" />
          <circle cx="34" cy="64" r="4" fill="#F59E0B" />
          <rect x="22" y="72" width="24" height="3" rx="1" fill="#64748B" />
        </svg>
      );
    case 'software':
      return (
        <svg viewBox="0 0 80 68" fill="none" className={className} aria-hidden="true">
          <rect x="8" y="10" width="64" height="48" rx="5" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" strokeDasharray="4 3" />
          <rect x="8" y="10" width="64" height="12" rx="5" fill="#334155" />
          <circle cx="17" cy="16" r="2" fill="#F59E0B" />
          <circle cx="24" cy="16" r="2" fill="#22D3EE" />
          <path d="M22 34L30 41L22 48" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36 48H56" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="10" y="10" width="44" height="44" rx="8" fill="#102A43" stroke="#22D3EE" strokeWidth="2" />
          <circle cx="32" cy="32" r="10" stroke="#0D9488" strokeWidth="2" />
        </svg>
      );
  }
};
