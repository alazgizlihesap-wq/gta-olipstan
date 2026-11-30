import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SkipForward } from 'lucide-react';
import { soundEngine } from '../engine/audio';

type IntroPhase = 'rockstar_games' | 'rockstar_north' | 'gta_olipstan';

interface StudioIntroScreenProps {
  onComplete: () => void;
}

const GTA_OLIPSTAN_LOGO_SRC = '/assets/aistudio/Grand_Theft_Auto__Olimpstan_Logo_e4f5f120.png';

/**
 * Strips only the exterior white background connected to the image edges so
 * the white letters inside the black outline stay crisp on a pure black screen.
 */
function stripExteriorWhiteBackground(img: HTMLImageElement): string | null {
  try {
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) return null;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(img, 0, 0, w, h);
    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;
    const total = w * h;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const isNearWhite = (idx: number) => {
      const p = idx * 4;
      return data[p] >= 225 && data[p + 1] >= 225 && data[p + 2] >= 225;
    };

    const enqueue = (idx: number) => {
      if (visited[idx] || !isNearWhite(idx)) return;
      visited[idx] = 1;
      queue[tail++] = idx;
    };

    for (let x = 0; x < w; x++) {
      enqueue(x);
      enqueue((h - 1) * w + x);
    }
    for (let y = 0; y < h; y++) {
      enqueue(y * w);
      enqueue(y * w + (w - 1));
    }

    while (head < tail) {
      const idx = queue[head++];
      const p = idx * 4;
      data[p + 3] = 0;

      const x = idx % w;
      const y = (idx - x) / w;
      if (x > 0) enqueue(idx - 1);
      if (x + 1 < w) enqueue(idx + 1);
      if (y > 0) enqueue(idx - w);
      if (y + 1 < h) enqueue(idx + w);
    }

    // Soften 1px anti-aliased light fringe bordering transparent pixels
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        if (visited[idx]) continue;
        const p = idx * 4;
        const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
        if (lum > 185) {
          const touchesRemoved =
            visited[idx - 1] ||
            visited[idx + 1] ||
            visited[idx - w] ||
            visited[idx + w];
          if (touchesRemoved) {
            data[p + 3] = Math.round(data[p + 3] * Math.max(0, (240 - lum) / 55));
          }
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

export const StudioIntroScreen: React.FC<StudioIntroScreenProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<IntroPhase>('rockstar_games');
  const [exiting, setExiting] = useState(false);
  const [blackGap, setBlackGap] = useState(false);
  const [processedLogoUrl, setProcessedLogoUrl] = useState<string | null>(null);
  const completedRef = useRef(false);
  const phaseRef = useRef<IntroPhase>('rockstar_games');

  // Preload & process the user-supplied GTA OLİPSTAN logo on mount
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!active) return;
      const cleaned = stripExteriorWhiteBackground(img);
      if (cleaned) {
        setProcessedLogoUrl(cleaned);
      }
    };
    img.src = GTA_OLIPSTAN_LOGO_SRC;
    return () => {
      active = false;
    };
  }, []);

  const finishAll = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  const advancePhase = useCallback(() => {
    soundEngine.init();
    setBlackGap(false);
    setExiting(false);
    const current = phaseRef.current;
    if (current === 'rockstar_games') {
      phaseRef.current = 'rockstar_north';
      setPhase('rockstar_north');
      soundEngine.playStudioIntroStinger('north');
    } else if (current === 'rockstar_north') {
      phaseRef.current = 'gta_olipstan';
      setPhase('gta_olipstan');
      soundEngine.playStudioIntroStinger('title');
    } else {
      finishAll();
    }
  }, [finishAll]);

  // Play opening stinger if audio context is already unlocked
  useEffect(() => {
    soundEngine.playStudioIntroStinger('games');
  }, []);

  // Cinematic sequence with pure black pauses between logos
  useEffect(() => {
    phaseRef.current = phase;
    const fadeStartMs = phase === 'rockstar_games' ? 2700 : phase === 'rockstar_north' ? 2900 : 3200;
    const blackStartMs = fadeStartMs + 650;
    const nextStartMs = blackStartMs + (phase === 'gta_olipstan' ? 350 : 480);

    setExiting(false);
    setBlackGap(false);

    const fadeTimer = window.setTimeout(() => setExiting(true), fadeStartMs);
    const blackTimer = window.setTimeout(() => setBlackGap(true), blackStartMs);
    const nextTimer = window.setTimeout(() => {
      setBlackGap(false);
      setExiting(false);
      if (phase === 'rockstar_games') {
        phaseRef.current = 'rockstar_north';
        setPhase('rockstar_north');
        soundEngine.playStudioIntroStinger('north');
      } else if (phase === 'rockstar_north') {
        phaseRef.current = 'gta_olipstan';
        setPhase('gta_olipstan');
        soundEngine.playStudioIntroStinger('title');
      } else {
        finishAll();
      }
    }, nextStartMs);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(blackTimer);
      window.clearTimeout(nextTimer);
    };
  }, [phase, finishAll]);

  // Keyboard skip / advance
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        soundEngine.init();
        finishAll();
      } else if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        advancePhase();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advancePhase, finishAll]);

  return (
    <div
      onClick={advancePhase}
      className="fixed inset-0 z-50 bg-black text-white flex flex-col items-center justify-center select-none overflow-hidden cursor-pointer"
    >
      {/* PHASE 1: ROCKSTAR GAMES (pure black screen) */}
      {phase === 'rockstar_games' && !blackGap && (
        <div
          key="rg_stage"
          className={`relative z-10 flex flex-col items-center justify-center text-center px-6 ${
            exiting ? 'animate-intro-out' : 'animate-intro-in'
          }`}
        >
          <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-3xl bg-gradient-to-br from-amber-400 via-orange-500 to-amber-600 p-[3px] shadow-[0_0_55px_rgba(245,158,11,0.3)]">
            <div className="w-full h-full rounded-[21px] bg-gradient-to-b from-amber-400 via-orange-500 to-orange-600 flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.28)_0%,transparent_48%,rgba(0,0,0,0.18)_100%)]" />
              <svg viewBox="0 0 120 120" className="w-24 h-24 sm:w-28 sm:h-28 relative z-10">
                <path
                  d="M25 22 H68 C83 22 91 31 91 44 C91 55 84 63 72 66 L91 96 H70 L54 68 H44 V96 H25 Z M44 37 V54 H64 C70 54 73 50 73 45 C73 40 70 37 64 37 Z"
                  fill="#09090b"
                  stroke="#ffffff"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />
                <polygon
                  points="86,68 91,81 105,81 94,89 98,103 86,95 74,103 78,89 67,81 81,81"
                  fill="#ffffff"
                  stroke="#09090b"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          <div className="mt-7 font-display text-2xl sm:text-3xl font-black tracking-[0.22em] text-amber-300 uppercase">
            ROCKSTAR GAMES
          </div>
          <div className="mt-3 text-xs sm:text-sm font-bold text-zinc-200 uppercase animate-intro-presents">
            PRESENTS
          </div>
        </div>
      )}

      {/* PHASE 2: ROCKSTAR NORTH (blue R★ logo on pure black screen) */}
      {phase === 'rockstar_north' && !blackGap && (
        <div
          key="rn_stage"
          className={`relative z-10 flex flex-col items-center justify-center text-center px-6 ${
            exiting ? 'animate-intro-out' : 'animate-intro-in'
          }`}
        >
          <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-3xl bg-gradient-to-br from-sky-400 via-blue-600 to-blue-800 p-[3px] shadow-[0_0_55px_rgba(37,99,235,0.38)]">
            <div className="w-full h-full rounded-[21px] bg-gradient-to-b from-sky-500 via-blue-700 to-blue-950 flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.22)_0%,transparent_50%,rgba(0,0,0,0.25)_100%)]" />
              <svg viewBox="0 0 120 120" className="w-24 h-24 sm:w-28 sm:h-28 relative z-10">
                <path
                  d="M25 22 H68 C83 22 91 31 91 44 C91 55 84 63 72 66 L91 96 H70 L54 68 H44 V96 H25 Z M44 37 V54 H64 C70 54 73 50 73 45 C73 40 70 37 64 37 Z"
                  fill="#09090b"
                  stroke="#ffffff"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />
                <polygon
                  points="86,68 91,81 105,81 94,89 98,103 86,95 74,103 78,89 67,81 81,81"
                  fill="#ffffff"
                  stroke="#09090b"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          <div className="mt-7 font-display text-2xl sm:text-3xl font-black tracking-[0.22em] text-sky-300 uppercase">
            ROCKSTAR NORTH
          </div>
          <div className="mt-3 text-xs sm:text-sm font-bold text-zinc-200 uppercase animate-intro-presents">
            PRESENTS
          </div>
        </div>
      )}

      {/* PHASE 3: GRAND THEFT AUTO OLİPSTAN OFFICIAL LOGO ONLY ON PURE BLACK */}
      {phase === 'gta_olipstan' && !blackGap && (
        <div
          key="gta_olipstan_stage"
          className={`relative z-10 flex items-center justify-center px-6 w-full max-w-3xl ${
            exiting ? 'animate-intro-out' : 'animate-intro-in'
          }`}
        >
          {processedLogoUrl ? (
            <img
              src={processedLogoUrl}
              alt="GRAND THEFT AUTO OLİPSTAN"
              className="w-full max-w-xl sm:max-w-2xl h-auto object-contain drop-shadow-[0_12px_36px_rgba(0,0,0,0.95)]"
            />
          ) : (
            <svg
              viewBox="0 0 900 420"
              className="w-full max-w-xl sm:max-w-2xl h-auto"
              role="img"
              aria-label="GRAND THEFT AUTO OLİPSTAN"
            >
              <g textAnchor="middle" fontFamily="'Chakra Petch', 'Impact', sans-serif" fontWeight="900">
                <text
                  x="450"
                  y="148"
                  fontSize="94"
                  letterSpacing="4"
                  fill="#ffffff"
                  stroke="#000000"
                  strokeWidth="18"
                  paintOrder="stroke fill"
                  strokeLinejoin="round"
                >
                  GRAND THEFT AUTO
                </text>
                <text
                  x="450"
                  y="300"
                  fontSize="138"
                  letterSpacing="10"
                  fill="#ffffff"
                  stroke="#000000"
                  strokeWidth="22"
                  paintOrder="stroke fill"
                  strokeLinejoin="round"
                >
                  OLİPSTAN
                </text>
              </g>
            </svg>
          )}
        </div>
      )}

      {/* Subtle Skippable Corner Control */}
      <div className="fixed bottom-6 right-6 z-20 flex items-center gap-3">
        <span className="text-[11px] text-zinc-500 hidden sm:inline">
          İlerlemek için tıkla veya [Space]
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            soundEngine.init();
            finishAll();
          }}
          className="px-3.5 py-1.5 rounded-lg bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <SkipForward className="w-3.5 h-3.5 text-amber-400" />
          <span>İntroyu Atla [ESC]</span>
        </button>
      </div>
    </div>
  );
};
