import React from 'react';
import { Globe, Check, ArrowRight } from 'lucide-react';
import { AppLanguage } from '../types/game';
import { LANGUAGE_OPTIONS, UI_TRANSLATIONS } from '../i18n/translations';

interface Props {
  language: AppLanguage;
  onSelectLanguage: (lang: AppLanguage) => void;
  onContinue: () => void;
}

export const LanguageSelectScreen: React.FC<Props> = ({
  language,
  onSelectLanguage,
  onContinue,
}) => {
  const t = UI_TRANSLATIONS[language];
  const isRtl = language === 'ar';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-[#0d0a08] via-[#1c140e] to-[#0a0c10] text-stone-100 p-6 select-none"
    >
      <div className="w-full max-w-4xl border border-amber-500/35 bg-[#120e0b]/95 shadow-2xl overflow-hidden">
        {/* Top urban orange bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-600 via-orange-500 to-yellow-400" />

        <div className="p-8 md:p-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-stone-800 pb-6 mb-7">
            <div>
              <p className="text-xs font-bold tracking-[0.26em] text-amber-400 uppercase mb-1">
                GRAND THEFT AUTO: OLİPSTAN
              </p>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white flex items-center gap-3">
                <Globe className="w-7 h-7 text-orange-400 shrink-0" />
                <span>{t.selectLanguageTitle}</span>
              </h1>
              <p className="text-sm text-stone-400 mt-1.5">{t.selectLanguageSub}</p>
            </div>
            <div className="text-xs uppercase tracking-widest text-stone-500 font-semibold border border-stone-800 px-3 py-1.5 bg-stone-950/70">
              OLİPLİ ŞEHRİ · EDITION
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onSelectLanguage(opt.code)}
                  className={`relative text-left p-4 border transition-colors cursor-pointer ${
                    active
                      ? 'border-orange-400 bg-gradient-to-b from-orange-950/80 to-stone-900 text-white shadow-lg'
                      : 'border-stone-800 bg-stone-950/75 text-stone-300 hover:border-stone-600 hover:bg-stone-900'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`text-xs font-black tracking-wider px-2 py-0.5 border ${
                        active
                          ? 'bg-orange-500 text-stone-950 border-orange-300'
                          : 'bg-stone-900 text-stone-400 border-stone-700'
                      }`}
                    >
                      {opt.flagLabel}
                    </span>
                    {active && <Check className="w-4 h-4 text-orange-400" />}
                  </div>
                  <div className="text-lg font-extrabold tracking-tight">{opt.nativeName}</div>
                  <div className="text-[11px] text-stone-400 mt-1 leading-snug">{opt.tagline}</div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={onContinue}
              className="px-7 py-3.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-stone-950 font-black tracking-wide text-sm uppercase flex items-center gap-2.5 shadow-lg cursor-pointer transition-colors"
            >
              <span>{t.continueBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
