import React from 'react';
import { X, Landmark, CheckCircle2 } from 'lucide-react';
import { MUSEUM_EXHIBITS } from '../data/olipstanLore';
import { MuseumExhibit } from '../types/game';
import { TrilingualHeader } from './TrilingualHeader';

interface MuseumExhibitModalProps {
  exhibit: MuseumExhibit;
  discoveredIds: string[];
  onClose: () => void;
  onSelectExhibit: (exhibit: MuseumExhibit) => void;
}

export const MuseumExhibitModal: React.FC<MuseumExhibitModalProps> = ({
  exhibit,
  discoveredIds,
  onClose,
  onSelectExhibit,
}) => {
  const discoveredCount = discoveredIds.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 p-4">
      <div className="w-full max-w-2xl bg-zinc-900 border border-amber-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="px-6 py-4 bg-zinc-950 border-b border-zinc-800 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              <Landmark className="w-4 h-4" />
              <span>OLİPSTAN MÜZESİ 3D SERGİ · {exhibit.era}</span>
              <span className="font-mono-num text-lime-400">
                ({discoveredCount}/{MUSEUM_EXHIBITS.length} Keşfedildi)
              </span>
            </div>
            <TrilingualHeader text={exhibit.title} size="md" />
          </div>
          <button
            onClick={onClose}
            aria-label="Kapat"
            className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Mandatory 3-Language Plaque Stack */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-amber-500/30">
            <div className="text-[11px] font-bold text-amber-400 mb-1.5">
              1. OLİPSTANCA (RESMİ DİL · ARAP ALFABESİ)
            </div>
            <p dir="rtl" lang="ar" className="text-base text-amber-100 leading-relaxed font-medium">
              {exhibit.summary.ar}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-zinc-950 border border-lime-500/30">
            <div className="text-[11px] font-bold text-lime-400 mb-1.5">
              2. TÜRKÇE
            </div>
            <p className="text-sm text-zinc-100 leading-relaxed">
              {exhibit.summary.tr}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-zinc-950 border border-sky-500/30">
            <div className="text-[11px] font-bold text-sky-400 mb-1.5">
              3. ENGLISH
            </div>
            <p className="text-sm text-zinc-200 leading-relaxed">
              {exhibit.summary.en}
            </p>
          </div>

          {/* Exhibit Switcher Strip */}
          <div className="pt-2 border-t border-zinc-800">
            <div className="text-xs font-semibold text-zinc-400 mb-2">
              Müze 3D Gezinti Eserleri (1–5)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              {MUSEUM_EXHIBITS.map((item) => {
                const active = item.id === exhibit.id;
                const seen = discoveredIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectExhibit(item)}
                    className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500/20 border-amber-400 text-white'
                        : 'bg-zinc-950 border-zinc-800 hover:border-zinc-600 text-zinc-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span>#{item.index}</span>
                      {seen && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                    </div>
                    <div className="text-[11px] truncate mt-0.5">{item.title.tr}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
