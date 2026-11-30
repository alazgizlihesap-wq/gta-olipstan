import React, { useEffect, useState } from 'react';
import { AppLanguage } from '../types/game';
import { UI_TRANSLATIONS } from '../i18n/translations';
import artCemTower from '../assets/images/gta_cem_tower_1795529953956.jpg';
import artDivaGordion from '../assets/images/gta_diva_gordion_1795529953368.jpg';
import artKekoCrew from '../assets/images/gta_keko_crew_1795529953817.jpg';
import artCemPort from '../assets/images/gta_cem_port_1795529953934.jpg';

interface Props {
  language: AppLanguage;
  onComplete: () => void;
  durationMs?: number;
}

type LoadingSlide =
  | {
      kind: 'image';
      src: string;
      caption: Record<AppLanguage, string>;
    }
  | {
      kind: 'scene';
      sceneId: 'everton' | 'fiji' | 'trio_border';
      caption: Record<AppLanguage, string>;
    };

const SLIDES: LoadingSlide[] = [
  {
    kind: 'image',
    src: artCemTower,
    caption: {
      tr: 'CEM · OLİP TOWER',
      en: 'CEM · OLIP TOWER',
      ar: 'جيم · برج أوليب',
      de: 'CEM · OLIP TOWER',
      fr: 'CEM · OLIP TOWER',
    },
  },
  {
    kind: 'scene',
    sceneId: 'everton',
    caption: {
      tr: 'EVERTON · OLİPSTAN SPACE ROKETİ',
      en: 'EVERTON · OLIPSTAN SPACE ROCKET',
      ar: 'إيفرتون · صاروخ أوليبستان الفضائي',
      de: 'EVERTON · OLIPSTAN-WELTRAUMRAKETE',
      fr: 'EVERTON · FUSÉE OLIPSTAN SPACE',
    },
  },
  {
    kind: 'image',
    src: artDivaGordion,
    caption: {
      tr: 'DİVALAR · GORDİON AVM',
      en: 'DIVAS · GORDION MALL',
      ar: 'الديفاز · غورديون مول',
      de: 'DIVAS · GORDION MALL',
      fr: 'DIVAS · GORDION MALL',
    },
  },
  {
    kind: 'scene',
    sceneId: 'fiji',
    caption: {
      tr: 'FİJİ ADALARI · TROPIKAL LAGÜN',
      en: 'FIJI ISLANDS · TROPICAL LAGOON',
      ar: 'جزر فيجي · البحيرة الاستوائية',
      de: 'FIDSCHI-INSELN · LAGUNE',
      fr: 'ÎLES FIDJI · LAGON TROPICAL',
    },
  },
  {
    kind: 'image',
    src: artKekoCrew,
    caption: {
      tr: 'KEKO GRUBU · OLİPLİ BULVARI',
      en: 'KEKO CREW · OLIPLI BOULEVARD',
      ar: 'مجموعة الكيكو · شارع أوليبلي',
      de: 'KEKO CREW · OLIPLI BOULEVARD',
      fr: 'BANDE KEKO · BOULEVARD D’OLIPLI',
    },
  },
  {
    kind: 'scene',
    sceneId: 'trio_border',
    caption: {
      tr: 'CEM, LEYLA & SERDAR · ŞEHİR SINIRI',
      en: 'CEM, LEYLA & SERDAR · CITY BORDER',
      ar: 'جيم وليلى وسردار · حدود المدينة',
      de: 'CEM, LEYLA & SERDAR · STADTGRENZE',
      fr: 'CEM, LEYLA & SERDAR · FRONTIÈRE',
    },
  },
  {
    kind: 'image',
    src: artCemPort,
    caption: {
      tr: 'CEM · OLİP LİMANI',
      en: 'CEM · OLIP PORT',
      ar: 'جيم · ميناء أوليب',
      de: 'CEM · HAFEN OLIP',
      fr: 'CEM · PORT D’OLIP',
    },
  },
];

function renderScenicSlide(sceneId: 'everton' | 'fiji' | 'trio_border') {
  if (sceneId === 'everton') {
    return (
      <svg viewBox="0 0 1200 675" className="w-full h-full object-cover animate-ken-burns">
        <defs>
          <linearGradient id="evertonSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#081329" />
            <stop offset="55%" stopColor="#1e3a5f" />
            <stop offset="100%" stopColor="#7c2d12" />
          </linearGradient>
          <radialGradient id="exhaustGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="1" />
            <stop offset="45%" stopColor="#f97316" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="675" fill="url(#evertonSky)" />
        {/* Stars */}
        <circle cx="150" cy="110" r="2.5" fill="#e0f2fe" />
        <circle cx="320" cy="70" r="2" fill="#fde68a" />
        <circle cx="880" cy="95" r="2.5" fill="#ffffff" />
        <circle cx="1040" cy="160" r="2" fill="#bae6fd" />
        {/* Distant Olip Tower Skyline */}
        <rect x="60" y="380" width="55" height="220" fill="#1c1917" />
        <rect x="130" y="310" width="70" height="290" fill="#292524" />
        <rect x="215" y="420" width="60" height="180" fill="#1c1917" />
        {/* Launch Ground */}
        <rect x="0" y="555" width="1200" height="120" fill="#18181b" />
        {/* Gantry Tower */}
        <rect x="670" y="180" width="38" height="380" fill="#3f3f46" stroke="#71717a" strokeWidth="3" />
        <line x1="600" y1="240" x2="670" y2="240" stroke="#f59e0b" strokeWidth="6" />
        <line x1="600" y1="330" x2="670" y2="330" stroke="#f59e0b" strokeWidth="6" />
        {/* Rocket Exhaust */}
        <circle cx="595" cy="495" r="140" fill="url(#exhaustGlow)" />
        <ellipse cx="595" cy="545" rx="185" ry="42" fill="#fed7aa" opacity="0.55" />
        {/* Olipstan Space Rocket */}
        <polygon points="595,88 632,165 558,165" fill="#f8fafc" />
        <rect x="558" y="165" width="74" height="250" fill="#f1f5f9" stroke="#334155" strokeWidth="3" />
        <rect x="558" y="240" width="74" height="36" fill="#0284c7" />
        <polygon points="558,365 520,425 558,415" fill="#dc2626" />
        <polygon points="632,365 670,425 632,415" fill="#dc2626" />
        <text x="595" y="218" textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="900">
          OLİPSTAN
        </text>
        <text x="595" y="315" textAnchor="middle" fill="#0284c7" fontSize="13" fontWeight="900">
          SPACE
        </text>
      </svg>
    );
  }

  if (sceneId === 'fiji') {
    return (
      <svg viewBox="0 0 1200 675" className="w-full h-full object-cover animate-ken-burns">
        <defs>
          <linearGradient id="fijiSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="45%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#facc15" />
          </linearGradient>
          <linearGradient id="fijiSea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0891b2" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>
        <rect width="1200" height="410" fill="url(#fijiSky)" />
        <circle cx="880" cy="240" r="88" fill="#fef08a" opacity="0.9" />
        <rect y="410" width="1200" height="265" fill="url(#fijiSea)" />
        {/* Island Silhouette */}
        <path d="M 180 445 Q 420 330 660 445 Z" fill="#14532d" />
        <ellipse cx="420" cy="450" rx="280" ry="30" fill="#eab308" opacity="0.85" />
        {/* Palm Trees */}
        <path d="M 330 435 Q 315 350 290 295" stroke="#292524" strokeWidth="14" fill="none" />
        <path d="M 290 295 Q 230 270 195 310 M 290 295 Q 280 235 325 225 M 290 295 Q 350 265 375 305" stroke="#166534" strokeWidth="12" fill="none" strokeLinecap="round" />
        <path d="M 520 438 Q 540 365 560 318" stroke="#292524" strokeWidth="11" fill="none" />
        <path d="M 560 318 Q 505 290 480 325 M 560 318 Q 610 295 635 335" stroke="#15803d" strokeWidth="10" fill="none" strokeLinecap="round" />
        {/* Wooden Jetty & Speedboat */}
        <rect x="650" y="458" width="230" height="16" fill="#78350f" />
        <polygon points="880,492 1030,492 1065,468 900,468" fill="#f8fafc" stroke="#0284c7" strokeWidth="4" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 1200 675" className="w-full h-full object-cover animate-ken-burns">
      <defs>
        <linearGradient id="borderSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1c1917" />
          <stop offset="60%" stopColor="#9a3412" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect width="1200" height="450" fill="url(#borderSky)" />
      <rect y="450" width="1200" height="225" fill="#27272a" />
      <polygon points="480,450 720,450 960,675 240,675" fill="#18181b" />
      <line x1="600" y1="455" x2="600" y2="670" stroke="#facc15" strokeWidth="8" strokeDasharray="26 22" />
      {/* Highway Gantry Sign */}
      <rect x="340" y="210" width="20" height="245" fill="#52525b" />
      <rect x="840" y="210" width="20" height="245" fill="#52525b" />
      <rect x="310" y="165" width="580" height="105" rx="8" fill="#14532d" stroke="#f8fafc" strokeWidth="5" />
      <text x="600" y="205" textAnchor="middle" fill="#fde047" fontSize="22" fontWeight="900">
        OLİPLİ ŞEHİR SINIRI · OTOYOL
      </text>
      <text x="600" y="242" textAnchor="middle" fill="#ffffff" fontSize="19" fontWeight="800">
        GORDİON VADİ ◄ · ► ALAZKENT · ZEYTİNKENT
      </text>
      {/* Trio Silhouettes: Cem, Leyla, Serdar */}
      <g transform="translate(470, 355)">
        <circle cx="45" cy="36" r="24" fill="#111827" />
        <path d="M 10 155 C 12 72, 78 72, 80 155 Z" fill="#4d7c0f" stroke="#111827" strokeWidth="4" />
        <circle cx="130" cy="40" r="22" fill="#451a03" />
        <path d="M 98 155 C 100 76, 160 76, 162 155 Z" fill="#be123c" stroke="#111827" strokeWidth="4" />
        <circle cx="215" cy="34" r="24" fill="#334155" />
        <path d="M 180 155 C 182 70, 248 70, 250 155 Z" fill="#0284c7" stroke="#111827" strokeWidth="4" />
      </g>
    </svg>
  );
}

export const GtaLoadingScreen: React.FC<Props> = ({
  language,
  onComplete,
  durationMs = 4200,
}) => {
  const t = UI_TRANSLATIONS[language];
  const isRtl = language === 'ar';
  const [progress, setProgress] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [tipIdx, setTipIdx] = useState(0);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(100, ((now - start) / durationMs) * 100);
      setProgress(p);
      if (p < 100) {
        raf = requestAnimationFrame(step);
      } else {
        onComplete();
      }
    };
    raf = requestAnimationFrame(step);

    const slideTimer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SLIDES.length);
      setTipIdx((prev) => (prev + 1) % t.loadingTips.length);
    }, Math.max(850, Math.floor(durationMs / 4)));

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(slideTimer);
    };
  }, [durationMs, onComplete, t.loadingTips.length]);

  const currentSlide = SLIDES[slideIdx % SLIDES.length];
  const currentTip = t.loadingTips[tipIdx % t.loadingTips.length];

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 bg-[#0d0907] flex items-center justify-center p-4 md:p-8 select-none"
    >
      {/* Wide 16:9 GTA IV Inspired Frame */}
      <div className="relative w-full max-w-6xl aspect-video border-2 border-stone-700/80 bg-[#1a130e] shadow-2xl overflow-hidden">
        {/* Animated Scenic Visuals */}
        {currentSlide.kind === 'image' ? (
          <img
            key={currentSlide.src}
            src={currentSlide.src}
            alt={currentSlide.caption[language]}
            className="w-full h-full object-cover animate-ken-burns transition-opacity duration-500"
          />
        ) : (
          <div key={currentSlide.sceneId} className="w-full h-full transition-opacity duration-500">
            {renderScenicSlide(currentSlide.sceneId)}
          </div>
        )}

        {/* Warm GTA IV urban sepia / burnt-orange vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#120b07] via-transparent to-[#120b07]/75" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#2c1508]/60 via-transparent to-[#1c1917]/65" />

        {/* Subtle Cinema Letterbox Strips */}
        <div className="absolute top-0 inset-x-0 h-3.5 bg-black/85 pointer-events-none" />
        <div className="absolute bottom-0 inset-x-0 h-3.5 bg-black/85 pointer-events-none" />

        {/* Top Left Title & Slide Tag */}
        <div className="absolute top-6 left-6 right-6 flex items-center justify-between gap-4">
          <div className="bg-[#120d0a]/90 border-l-4 border-orange-500 px-4 py-2 transition-transform duration-500">
            <div className="text-[11px] font-bold tracking-[0.28em] text-orange-400 uppercase">
              OLİPSTAN · OLİPLİ ŞEHRİ
            </div>
            <div className="text-lg md:text-2xl font-black tracking-tight text-white">
              GRAND THEFT AUTO: OLİPSTAN
            </div>
          </div>
          <div className="bg-[#1c140e]/90 border border-amber-500/40 px-3.5 py-1.5 text-xs font-extrabold tracking-widest text-amber-300 uppercase">
            {currentSlide.caption[language]}
          </div>
        </div>

        {/* Bottom Overlay: Left Tips, Right Progress */}
        <div className="absolute bottom-4 inset-x-0 p-5 md:p-7 flex flex-col md:flex-row md:items-end justify-between gap-4">
          {/* Bottom-left gameplay tip */}
          <div className="max-w-xl bg-[#120d0a]/90 border border-stone-700/80 px-4 py-3 space-y-2">
            <p className="text-xs md:text-sm text-amber-100/95 font-medium leading-relaxed">
              {currentTip}
            </p>
            <div className="flex items-center gap-1.5">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.caption.tr}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={s.caption[language]}
                  className={`h-1.5 transition-all duration-300 cursor-pointer ${
                    idx === slideIdx ? 'w-7 bg-orange-400' : 'w-2.5 bg-stone-700 hover:bg-stone-500'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Bottom-right loading label + bar */}
          <div className="w-full md:w-72 bg-[#120d0a]/90 border border-stone-700/80 px-4 py-3">
            <div className="flex items-center justify-between text-xs font-bold tracking-wider text-orange-300 uppercase mb-2">
              <span>{t.loadingLabel}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-2.5 w-full bg-stone-800 overflow-hidden border border-stone-700 relative">
              <div
                className="h-full bg-gradient-to-r from-orange-600 via-amber-500 to-yellow-400 transition-all duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

