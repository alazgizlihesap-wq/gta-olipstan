import React from 'react';
import { BANKNOTE_CATALOG } from '../data/olipstanLore';
import { OLIPSTAN_PRESIDENT } from '../data/worldData';
import { OliDenom } from '../types/game';

interface OliBanknoteProps {
  denom: OliDenom;
  compact?: boolean;
  highlighted?: boolean;
  tucked?: boolean;
  serialSuffix?: string;
}

const NOTE_THEMES: Record<OliDenom, { bg: string; accent: string; border: string }> = {
  1: {
    bg: 'from-green-950 via-lime-950 to-emerald-950',
    accent: 'text-lime-300',
    border: 'border-lime-500/50',
  },
  5: {
    bg: 'from-orange-950 via-amber-950 to-stone-950',
    accent: 'text-orange-200',
    border: 'border-orange-400/60',
  },
  10: {
    bg: 'from-emerald-950 via-emerald-900 to-lime-950',
    accent: 'text-emerald-200',
    border: 'border-emerald-400/60',
  },
  20: {
    bg: 'from-indigo-950 via-violet-950 to-slate-950',
    accent: 'text-indigo-200',
    border: 'border-indigo-400/60',
  },
  50: {
    bg: 'from-sky-950 via-cyan-900 to-emerald-950',
    accent: 'text-cyan-200',
    border: 'border-cyan-400/65',
  },
  100: {
    bg: 'from-lime-950 via-emerald-950 to-amber-950',
    accent: 'text-amber-200',
    border: 'border-amber-400/70',
  },
  200: {
    bg: 'from-fuchsia-950 via-purple-950 to-zinc-950',
    accent: 'text-fuchsia-200',
    border: 'border-fuchsia-400/70',
  },
  500: {
    bg: 'from-amber-950 via-yellow-900 to-stone-950',
    accent: 'text-yellow-200',
    border: 'border-yellow-400/80',
  },
};

export const OliBanknote: React.FC<OliBanknoteProps> = ({
  denom,
  compact = false,
  highlighted = false,
  tucked = false,
  serialSuffix = '2026',
}) => {
  const theme = NOTE_THEMES[denom];
  const info = BANKNOTE_CATALOG[denom];

  return (
    <div
      className={`relative overflow-hidden rounded-xl border-2 ${theme.border} bg-gradient-to-br ${theme.bg} ${
        compact ? 'p-2.5' : 'p-3.5'
      } shadow-lg select-none transition-all duration-300 ${
        highlighted ? 'ring-2 ring-lime-300 -translate-y-1 shadow-lime-500/20' : ''
      } ${tucked ? 'translate-y-2 opacity-60 scale-95' : ''}`}
    >
      {/* Guilloche security border pattern */}
      <div className="pointer-events-none absolute inset-1 rounded-lg border border-white/15 border-dashed" />
      <div className="pointer-events-none absolute -right-6 -bottom-6 w-24 h-24 rounded-full border-4 border-white/5" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-0.5">
          {/* Mandatory Trilingual Bank Name: Arabic top -> Turkish middle -> English bottom */}
          <div dir="rtl" lang="ar" className="text-[10px] font-bold text-amber-200 leading-tight text-left">
            مصرف أوليبستان المركزي
          </div>
          <div className="text-[9px] tracking-widest text-zinc-200 font-bold leading-tight">
            OLİPSTAN MERKEZ BANKASI
          </div>
          <div className="text-[8px] tracking-wider text-sky-300/80 font-semibold leading-tight">
            CENTRAL BANK OF OLIPSTAN
          </div>

          <div className={`font-display ${compact ? 'text-xl' : 'text-2xl'} font-extrabold ${theme.accent} leading-tight pt-1`}>
            {denom} OLI
          </div>

          {/* Trilingual Denomination Unit */}
          <div className="space-y-0.5 pt-0.5">
            <div dir="rtl" lang="ar" className="text-[10px] font-semibold text-amber-200/95 leading-none text-left">
              {info.arUnit}
            </div>
            <div className="text-[9px] font-bold text-white/90 leading-none">{info.trUnit}</div>
            <div className="text-[8px] font-semibold text-sky-300/80 leading-none">{info.enUnit}</div>
          </div>
        </div>

        {/* Olipstan Flag Strip + Monument Artwork Card + USD Value */}
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <div className="w-16 h-9 rounded border border-white/30 overflow-hidden flex flex-col shadow">
            <div className="flex-1 bg-[#608400]" />
            <div className="flex-1 bg-white flex items-center justify-center text-black text-[10px] font-bold leading-none">
              ☪★
            </div>
            <div className="flex-1 bg-[#608400]" />
          </div>

          {!compact && (
            <div className="text-right bg-black/30 border border-white/10 rounded px-2 py-1 max-w-[140px]">
              <div dir="rtl" lang="ar" className="text-[9px] text-amber-200 leading-tight truncate">
                {info.monument.ar}
              </div>
              <div className="text-[9px] font-semibold text-zinc-100 leading-tight truncate">
                {info.monument.tr}
              </div>
              <div className="text-[8px] text-sky-300 leading-tight truncate">
                {info.monument.en}
              </div>
            </div>
          )}

          <span className="font-mono-num text-[10px] text-zinc-200 font-semibold">
            ${(denom * 12).toLocaleString('tr-TR')} USD
          </span>
        </div>
      </div>

      <div className="relative mt-2 pt-1.5 border-t border-white/15 flex items-center justify-between text-[10px] text-zinc-300">
        <span>Başkan: {OLIPSTAN_PRESIDENT}</span>
        <span className="font-mono-num opacity-85">
          {info.serialPrefix}-{serialSuffix}
        </span>
      </div>
    </div>
  );
};
