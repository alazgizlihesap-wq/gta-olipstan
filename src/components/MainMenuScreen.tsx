import React, { useRef } from 'react';
import {
  Play,
  RotateCcw,
  Settings,
  Globe,
  User,
  LogOut,
  Music,
  Volume2,
  VolumeX,
  Upload,
  ExternalLink,
} from 'lucide-react';
import { AppLanguage } from '../types/game';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { MIDNIGHT_CITY_DRIVE_SUNO_URL, ThemeMusicState, themeMusic } from '../engine/themeMusic';

interface Props {
  language: AppLanguage;
  hasSave: boolean;
  saveTimestamp?: string | null;
  themeState: ThemeMusicState;
  onStartNewGame: () => void;
  onContinueGame: () => void;
  onOpenSettings: () => void;
  onOpenLanguageSelect: () => void;
  onOpenCharacterInfo: () => void;
  onQuitToTitle: () => void;
}

export const MainMenuScreen: React.FC<Props> = ({
  language,
  hasSave,
  saveTimestamp,
  themeState,
  onStartNewGame,
  onContinueGame,
  onOpenSettings,
  onOpenLanguageSelect,
  onOpenCharacterInfo,
  onQuitToTitle,
}) => {
  const t = UI_TRANSLATIONS[language];
  const isRtl = language === 'ar';
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await themeMusic.uploadTrackFile(file);
    }
    e.target.value = '';
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 pointer-events-auto flex flex-col justify-between p-6 md:p-10 bg-gradient-to-r from-[#0c0907]/92 via-[#120d0a]/55 to-transparent select-none"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-orange-600 text-stone-950 text-[11px] font-black tracking-[0.22em] uppercase mb-2">
            <span>{t.menu.liveCityBadge}</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white drop-shadow-lg">
            GRAND THEFT AUTO:
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-yellow-400">
              OLİPSTAN
            </span>
          </h1>
          <p className="text-xs md:text-sm text-stone-300 mt-1 font-medium">
            Olipli Şehri · Cem · Olip Tower · Gordion AVM · Olip Limanı
          </p>
        </div>
      </div>

      {/* Middle Menu Buttons + Midnight City Drive Player */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 my-auto pt-4">
        {/* Left Navigation Column (6 Required Buttons) */}
        <div className="w-full max-w-sm flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onStartNewGame}
            className="w-full flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-stone-950 font-black tracking-wide text-sm uppercase cursor-pointer shadow-lg transition-colors"
          >
            <span className="flex items-center gap-3">
              <Play className="w-4 h-4 fill-current" />
              {t.menu.startNew}
            </span>
            <span className="text-xs opacity-75">NEW</span>
          </button>

          <button
            type="button"
            disabled={!hasSave}
            onClick={onContinueGame}
            className={`w-full flex items-center justify-between px-5 py-3.5 border font-bold tracking-wide text-sm uppercase transition-colors ${
              hasSave
                ? 'bg-[#17120e]/95 border-amber-500/50 text-white hover:bg-stone-800 cursor-pointer'
                : 'bg-stone-950/75 border-stone-800 text-stone-500 cursor-not-allowed'
            }`}
          >
            <span className="flex items-center gap-3">
              <RotateCcw className="w-4 h-4" />
              {t.menu.continueGame}
            </span>
            <span className="text-[11px] font-medium normal-case text-stone-400">
              {hasSave ? (saveTimestamp ? saveTimestamp.slice(0, 10) : 'SAVE') : t.menu.noSaveHint}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full flex items-center gap-3 px-5 py-3 bg-[#15110e]/92 border border-stone-700/80 hover:border-orange-400/70 hover:bg-stone-900 text-stone-100 font-bold tracking-wide text-sm uppercase cursor-pointer transition-colors"
          >
            <Settings className="w-4 h-4 text-orange-400" />
            <span>{t.menu.settings}</span>
          </button>

          <button
            type="button"
            onClick={onOpenLanguageSelect}
            className="w-full flex items-center gap-3 px-5 py-3 bg-[#15110e]/92 border border-stone-700/80 hover:border-orange-400/70 hover:bg-stone-900 text-stone-100 font-bold tracking-wide text-sm uppercase cursor-pointer transition-colors"
          >
            <Globe className="w-4 h-4 text-amber-400" />
            <span>{t.menu.languageSelect}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCharacterInfo}
            className="w-full flex items-center gap-3 px-5 py-3 bg-[#15110e]/92 border border-stone-700/80 hover:border-orange-400/70 hover:bg-stone-900 text-stone-100 font-bold tracking-wide text-sm uppercase cursor-pointer transition-colors"
          >
            <User className="w-4 h-4 text-lime-400" />
            <span>{t.menu.characterInfo}</span>
          </button>

          <button
            type="button"
            onClick={onQuitToTitle}
            className="w-full flex items-center gap-3 px-5 py-3 bg-[#140e0d]/92 border border-red-900/60 hover:border-red-500/80 hover:bg-red-950/60 text-red-200 font-bold tracking-wide text-sm uppercase cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4 text-red-400" />
            <span>{t.menu.exitGame}</span>
          </button>
        </div>

        {/* Bottom-Right Official Theme Music Panel: Midnight City Drive */}
        <div className="w-full max-w-md bg-[#120d0a]/95 border border-orange-500/45 p-4 text-stone-100 shadow-2xl">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-orange-600/20 border border-orange-500/50 flex items-center justify-center shrink-0">
                <Music className="w-4 h-4 text-orange-400" />
              </div>
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-orange-400">
                  {t.menu.themeTitle}
                </div>
                <div className="text-xs text-stone-300 font-medium">
                  {themeState.muted
                    ? t.menu.themeMuted
                    : themeState.hasAudioFile
                    ? `${themeState.fileName || 'Midnight City Drive'} · ${t.menu.themePlaying}`
                    : 'Suno: teS6DZQdU40H5m6b'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => themeMusic.toggleMuted()}
              title={themeState.muted ? t.menu.unmuteToggle : t.menu.muteToggle}
              className="p-2 border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-200 cursor-pointer"
            >
              {themeState.muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
            </button>
          </div>

          {!themeState.hasAudioFile && (
            <p className="text-[11px] text-amber-200/90 leading-relaxed mb-3 bg-orange-950/40 border border-orange-700/40 p-2.5">
              {t.menu.themeNeedsUpload}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*,.mp3,.wav,.ogg,.m4a"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 min-w-[165px] px-3 py-2 bg-orange-600 hover:bg-orange-500 text-stone-950 font-black text-xs uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{themeState.hasAudioFile ? t.menu.themeReplaceBtn : t.menu.themeUploadBtn}</span>
            </button>

            <a
              href={MIDNIGHT_CITY_DRIVE_SUNO_URL}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs font-bold flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.menu.themeSunoOpen}</span>
            </a>
          </div>

          {/* Volume Slider */}
          <div className="flex items-center gap-3 text-xs text-stone-300">
            <span className="whitespace-nowrap font-semibold">{t.menu.volumeLabel}</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(themeState.volume * 100)}
              onChange={(e) => themeMusic.setVolume(Number(e.target.value) / 100)}
              className="flex-1 accent-orange-500 cursor-pointer"
            />
            <span className="w-9 text-right font-mono text-amber-300">
              {Math.round(themeState.volume * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Legal/Lore Strip */}
      <div className="text-[11px] text-stone-400 flex items-center justify-between border-t border-stone-800/80 pt-3">
        <span>OLİPSTAN CUMHURİYETİ · 1 OLI = 12 USD · OLİPLİ ŞEHRİ</span>
        <span>WASD · SHIFT · [F] ARAÇ · [TAB] SİLAHLAR · [N] OLİPFM</span>
      </div>
    </div>
  );
};
