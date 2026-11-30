import React from 'react';
import { X, Newspaper } from 'lucide-react';
import { NewspaperEdition } from '../types/game';
import { TrilingualHeader } from './TrilingualHeader';

interface NewspaperModalProps {
  edition: NewspaperEdition;
  onClose: () => void;
}

export const NewspaperModal: React.FC<NewspaperModalProps> = ({ edition, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 p-4">
      <div className="w-full max-w-2xl bg-stone-100 text-zinc-900 border-4 border-zinc-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Classic Trilingual Masthead */}
        <div className="px-6 py-4 bg-zinc-900 text-white border-b-4 border-amber-500 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[11px] font-mono-num text-zinc-300">
              <Newspaper className="w-4 h-4 text-amber-400" />
              <span>{edition.issueNumber} · {edition.dateLabel} · {edition.priceOli} OLI</span>
            </div>
            <TrilingualHeader
              text={{
                ar: 'صحيفة أوليبستان الرسمية',
                tr: 'OLİPSTAN RESMİ GAZETESİ',
                en: 'OFFICIAL OLIPSTAN GAZETTE',
              }}
              size="md"
            />
          </div>
          <button
            onClick={onClose}
            aria-label="Gazeteyi kapat"
            className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Broadsheet Trilingual Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Headline Block */}
          <div className="pb-4 border-b-2 border-zinc-300 text-center space-y-1.5">
            <div dir="rtl" lang="ar" className="text-xl font-bold text-amber-900">
              {edition.headline.ar}
            </div>
            <h2 className="font-display text-2xl font-extrabold text-zinc-950 tracking-tight">
              {edition.headline.tr}
            </h2>
            <div className="text-sm font-semibold uppercase tracking-wider text-zinc-700">
              {edition.headline.en}
            </div>
          </div>

          {/* Lead Story in 3 Languages */}
          <div className="space-y-3 bg-white p-4 rounded-lg border border-zinc-300 shadow-sm">
            <div dir="rtl" lang="ar" className="text-base font-medium text-zinc-900 leading-relaxed border-b border-zinc-200 pb-2.5">
              {edition.leadStory.ar}
            </div>
            <p className="text-sm text-zinc-900 leading-relaxed border-b border-zinc-200 pb-2.5">
              {edition.leadStory.tr}
            </p>
            <p className="text-xs text-zinc-700 leading-relaxed font-medium">
              {edition.leadStory.en}
            </p>
          </div>

          {/* Side Column in 3 Languages */}
          <div className="space-y-2.5 bg-stone-200/80 p-4 rounded-lg border border-zinc-300">
            <div className="text-xs font-bold uppercase tracking-wider text-zinc-600">
              أخبار المدينة · Şehir Bülteni · City Bulletin
            </div>
            <div dir="rtl" lang="ar" className="text-sm font-medium text-zinc-900 leading-relaxed">
              {edition.sideStory.ar}
            </div>
            <p className="text-xs text-zinc-900 leading-relaxed">{edition.sideStory.tr}</p>
            <p className="text-xs text-zinc-700 leading-relaxed">{edition.sideStory.en}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
