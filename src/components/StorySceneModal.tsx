import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Film, MapPin, UserCheck, Volume2, X } from 'lucide-react';
import { STORY_SCENES, StorySceneBeat } from '../data/olipstanLore';
import { soundEngine } from '../engine/audio';
import { PlayableCharacterId, StorySceneId } from '../types/game';

interface StorySceneModalProps {
  initialSceneId?: StorySceneId;
  onClose: () => void;
  onSwitchCharacter?: (id: PlayableCharacterId) => void;
}

function renderSpeakerFaceSvg(
  speakerId: StorySceneBeat['speakerId'],
  mood: StorySceneBeat['mood']
) {
  const palette: Record<
    StorySceneBeat['speakerId'],
    {
      skin: string;
      hair: string;
      coat: string;
      accent: string;
      glasses?: boolean;
      hat?: 'cap' | 'police' | 'none';
      tie?: boolean;
      beard?: boolean;
    }
  > = {
    cem: {
      skin: '#f1c27d',
      hair: '#1f1916',
      coat: '#4d7c0f',
      accent: '#facc15',
      hat: 'none',
    },
    leyla: {
      skin: '#f5cba7',
      hair: '#451a03',
      coat: '#be123c',
      accent: '#fda4af',
      glasses: true,
      hat: 'none',
    },
    serdar: {
      skin: '#e0ac69',
      hair: '#334155',
      coat: '#0369a1',
      accent: '#38bdf8',
      glasses: true,
      hat: 'cap',
    },
    president: {
      skin: '#f3c694',
      hair: '#475569',
      coat: '#18181b',
      accent: '#f59e0b',
      tie: true,
      beard: true,
      hat: 'none',
    },
    komiser: {
      skin: '#e5b583',
      hair: '#1e293b',
      coat: '#1e3a8a',
      accent: '#60a5fa',
      hat: 'police',
      beard: true,
    },
  };

  const p = palette[speakerId];

  const browLeftY = mood === 'determined' || mood === 'serious' ? 56 : mood === 'alert' ? 50 : 53;
  const browRightY = mood === 'determined' || mood === 'serious' ? 56 : mood === 'alert' ? 50 : 53;
  const browTilt = mood === 'determined' || mood === 'serious' ? 4 : mood === 'alert' ? -3 : 0;

  let mouthPath = 'M 66 94 Q 80 100 94 94';
  if (mood === 'happy' || mood === 'proud') {
    mouthPath = 'M 64 91 Q 80 106 96 91';
  } else if (mood === 'serious' || mood === 'determined') {
    mouthPath = 'M 67 95 L 93 95';
  } else if (mood === 'alert') {
    mouthPath = 'M 71 94 Q 80 103 89 94 Q 80 88 71 94';
  }

  return (
    <svg viewBox="0 0 160 170" className="w-40 h-44 sm:w-48 sm:h-52 drop-shadow-2xl shrink-0">
      <defs>
        <radialGradient id={`faceGlow_${speakerId}`} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={p.accent} stopOpacity="0.28" />
          <stop offset="100%" stopColor={p.accent} stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="80" cy="76" r="68" fill={`url(#faceGlow_${speakerId})`} />

      {/* Shoulders & Jacket */}
      <path d="M 22 168 C 24 128, 46 118, 80 118 C 114 118, 136 128, 138 168 Z" fill={p.coat} stroke="#09090b" strokeWidth="2.5" />
      <path d="M 64 118 L 80 144 L 96 118" fill="#f8fafc" opacity="0.9" />
      {p.tie && <polygon points="76,120 84,120 83,154 80,160 77,154" fill={p.accent} />}

      {/* Neck */}
      <rect x="68" y="102" width="24" height="22" rx="8" fill={p.skin} />

      {/* Ears */}
      <ellipse cx="44" cy="76" rx="6" ry="11" fill={p.skin} stroke="#78350f" strokeOpacity="0.25" />
      <ellipse cx="116" cy="76" rx="6" ry="11" fill={p.skin} stroke="#78350f" strokeOpacity="0.25" />

      {/* Long Hair Back (Leyla) */}
      {speakerId === 'leyla' && (
        <path d="M 38 66 C 36 105, 42 128, 52 134 L 108 134 C 118 128, 124 105, 122 66 Z" fill={p.hair} />
      )}

      {/* Head */}
      <ellipse cx="80" cy="74" rx="35" ry="42" fill={p.skin} stroke="#09090b" strokeWidth="2" />

      {/* Hair / Cap / Police Hat */}
      {p.hat === 'none' && speakerId !== 'leyla' && (
        <path d="M 44 64 C 45 30, 115 30, 116 64 C 102 48, 58 48, 44 64 Z" fill={p.hair} />
      )}
      {speakerId === 'leyla' && (
        <path d="M 43 66 C 44 26, 116 26, 117 66 C 104 42, 72 44, 43 66 Z" fill={p.hair} />
      )}
      {p.hat === 'cap' && (
        <g>
          <path d="M 44 58 C 46 28, 114 28, 116 58 Z" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <path d="M 42 56 L 124 58 C 122 65, 98 65, 42 59 Z" fill="#1e293b" />
        </g>
      )}
      {p.hat === 'police' && (
        <g>
          <path d="M 40 52 L 50 28 L 110 28 L 120 52 Z" fill="#1e3a8a" stroke="#09090b" strokeWidth="2" />
          <rect x="44" y="50" width="72" height="7" fill="#09090b" />
          <polygon points="80,33 84,41 80,45 76,41" fill="#facc15" />
        </g>
      )}

      {/* Eyebrows */}
      <path
        d={`M 55 ${browLeftY} Q 64 ${browLeftY - 3} 73 ${browLeftY + browTilt}`}
        fill="none"
        stroke="#18181b"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d={`M 87 ${browRightY + browTilt} Q 96 ${browRightY - 3} 105 ${browRightY}`}
        fill="none"
        stroke="#18181b"
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Eyes */}
      <ellipse cx="64" cy="71" rx="7.5" ry="5.5" fill="#ffffff" />
      <ellipse cx="96" cy="71" rx="7.5" ry="5.5" fill="#ffffff" />
      <circle cx="64.5" cy="71" r="3.4" fill={speakerId === 'leyla' ? '#047857' : '#1e293b'} />
      <circle cx="96.5" cy="71" r="3.4" fill={speakerId === 'leyla' ? '#047857' : '#1e293b'} />
      <circle cx="66" cy="69.5" r="1.2" fill="#ffffff" />
      <circle cx="98" cy="69.5" r="1.2" fill="#ffffff" />

      {/* Sunglasses */}
      {p.glasses && (
        <g opacity="0.88">
          <rect x="52" y="64" width="24" height="14" rx="4" fill="#09090b" stroke={p.accent} strokeWidth="1.4" />
          <rect x="84" y="64" width="24" height="14" rx="4" fill="#09090b" stroke={p.accent} strokeWidth="1.4" />
          <line x1="76" y1="70" x2="84" y2="70" stroke={p.accent} strokeWidth="1.6" />
        </g>
      )}

      {/* Nose */}
      <path d="M 80 71 L 77 84 L 83 84" fill="none" stroke="#9a6b42" strokeWidth="2" strokeLinecap="round" />

      {/* Facial Hair */}
      {p.beard && (
        <path
          d="M 52 88 C 54 114, 106 114, 108 88 C 100 100, 60 100, 52 88 Z"
          fill={p.hair}
          opacity="0.55"
        />
      )}

      {/* Mouth */}
      <path
        d={mouthPath}
        fill={mood === 'alert' ? '#7f1d1d' : 'none'}
        stroke="#451a03"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export const StorySceneModal: React.FC<StorySceneModalProps> = ({
  initialSceneId,
  onClose,
  onSwitchCharacter,
}) => {
  const [sceneId, setSceneId] = useState<StorySceneId>(initialSceneId || STORY_SCENES[0].id);
  const [beatIndex, setBeatIndex] = useState(0);

  const activeScene = STORY_SCENES.find((s) => s.id === sceneId) || STORY_SCENES[0];
  const currentBeat = activeScene.beats[beatIndex] || activeScene.beats[0];

  useEffect(() => {
    setBeatIndex(0);
  }, [sceneId]);

  const handleSpeak = () => {
    soundEngine.init();
    const roleKey =
      currentBeat.speakerId === 'president'
        ? 'president'
        : currentBeat.speakerId === 'leyla'
        ? 'diva'
        : currentBeat.speakerId === 'komiser'
        ? 'police'
        : 'citizen';
    soundEngine.speakNpcVoice(currentBeat.line, roleKey, true);
  };

  const canSwitchToSpeaker =
    onSwitchCharacter &&
    (currentBeat.speakerId === 'cem' ||
      currentBeat.speakerId === 'leyla' ||
      currentBeat.speakerId === 'serdar');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 select-none">
      <div className="w-full max-w-4xl bg-zinc-950 border border-zinc-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-3.5 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 text-zinc-950 flex items-center justify-center">
              <Film className="w-4 h-4" />
            </div>
            <div>
              <div className="font-display font-extrabold text-sm sm:text-base text-white">
                OLİPSTAN HİKÂYE SAHNELERİ &amp; KARAKTER YÜZLERİ
              </div>
              <div className="text-[11px] text-amber-300">{activeScene.summary}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Sahneyi kapat"
            className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scene Selector Tabs */}
        <div className="px-4 py-2.5 bg-zinc-900/60 border-b border-zinc-800 flex flex-wrap gap-1.5">
          {STORY_SCENES.map((sc) => {
            const active = sc.id === activeScene.id;
            return (
              <button
                key={sc.id}
                onClick={() => setSceneId(sc.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  active
                    ? 'bg-amber-500 text-zinc-950'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                {sc.title}
              </button>
            );
          })}
        </div>

        {/* Cinema Stage */}
        <div className={`relative bg-gradient-to-br ${activeScene.backdropGradient} p-5 sm:p-8 flex-1 overflow-y-auto`}>
          {/* Letterbox Top & Bottom Cinema Strips */}
          <div className="border-2 border-zinc-800 rounded-xl overflow-hidden bg-black/40 shadow-2xl">
            <div className="h-5 bg-black/90 px-4 flex items-center justify-between text-[10px] tracking-widest text-amber-300/90 uppercase font-bold">
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {activeScene.location}
              </span>
              <span>
                SAHNE {beatIndex + 1} / {activeScene.beats.length}
              </span>
            </div>

            <div className="p-5 sm:p-7 flex flex-col sm:flex-row items-center gap-6">
              {/* Expressive Character Portrait */}
              <div className="flex flex-col items-center bg-zinc-950/80 border border-zinc-700/80 rounded-2xl p-4 shrink-0">
                {renderSpeakerFaceSvg(currentBeat.speakerId, currentBeat.mood)}
                <div className="mt-2 text-center">
                  <div className="font-display font-extrabold text-sm text-white">
                    {currentBeat.speakerName}
                  </div>
                  <div className="text-[11px] text-amber-300 font-semibold">{currentBeat.role}</div>
                </div>
              </div>

              {/* Dialogue & Actions */}
              <div className="flex-1 space-y-4">
                <div className="inline-block px-2.5 py-1 rounded bg-zinc-950/90 border border-zinc-700 text-[10px] font-bold uppercase tracking-wider text-sky-300">
                  İfade: {currentBeat.mood.toUpperCase()}
                </div>

                <blockquote className="p-4 rounded-xl bg-zinc-950/85 border-l-4 border-amber-400 text-sm sm:text-base text-zinc-100 leading-relaxed font-medium">
                  “{currentBeat.line}”
                </blockquote>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleSpeak}
                    className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Sesli Dinle</span>
                  </button>

                  {canSwitchToSpeaker && (
                    <button
                      onClick={() => {
                        onSwitchCharacter(currentBeat.speakerId as PlayableCharacterId);
                        onClose();
                      }}
                      className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>{currentBeat.speakerName} Karakterine Geç</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="h-5 bg-black/90 px-4 flex items-center justify-between text-[10px] text-zinc-500">
              <span>GRAND THEFT AUTO: OLİPSTAN · SİNEMATİK SAHNE</span>
              <span>OLİPSTAN HİKÂYE MODU</span>
            </div>
          </div>

          {/* Beat Controls */}
          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              onClick={() => setBeatIndex((i) => Math.max(0, i - 1))}
              disabled={beatIndex === 0}
              className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 border border-zinc-700 text-xs font-bold text-zinc-200 flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Önceki Kare</span>
            </button>

            <div className="flex items-center gap-1.5">
              {activeScene.beats.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setBeatIndex(idx)}
                  aria-label={`Kare ${idx + 1}`}
                  className={`h-2 rounded-sm cursor-pointer transition-all ${
                    idx === beatIndex ? 'w-7 bg-amber-400' : 'w-2.5 bg-zinc-700 hover:bg-zinc-600'
                  }`}
                />
              ))}
            </div>

            {beatIndex < activeScene.beats.length - 1 ? (
              <button
                onClick={() => setBeatIndex((i) => Math.min(activeScene.beats.length - 1, i + 1))}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Sonraki Kare</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-lime-500 hover:bg-lime-400 text-zinc-950 text-xs font-extrabold cursor-pointer"
              >
                Oyuna Dön
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
