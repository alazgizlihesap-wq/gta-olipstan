import React, { useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  Clock,
  CloudFog,
  CloudRain,
  Globe,
  Mic,
  Music,
  Plane,
  Play,
  Radio,
  Siren,
  Square,
  Sun,
  Sunset,
  Tornado,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ALAZ_KADIR_SPEECHES, RINGTONE_OPTIONS } from '../data/olipstanLore';
import { soundEngine } from '../engine/audio';
import { LANGUAGE_OPTIONS, UI_TRANSLATIONS } from '../i18n/translations';
import { ThemeMusicState, themeMusic } from '../engine/themeMusic';
import { AppLanguage, HudState, RingtoneId, WeatherType } from '../types/game';
import { TrilingualHeader } from './TrilingualHeader';

interface SettingsModalProps {
  hud: HudState;
  muted: boolean;
  language: AppLanguage;
  themeState: ThemeMusicState;
  onChangeLanguage: (lang: AppLanguage) => void;
  onClose: () => void;
  onToggleMemorialEnabled: (enabled: boolean) => void;
  onTriggerMemorialNow: () => void;
  onToggleRepublicDay: (active: boolean) => void;
  onSetTime: (hour: number) => void;
  onSetAutoTime: (auto: boolean) => void;
  onSetRealTimeClock: (enabled: boolean) => void;
  onSetWeather: (weather: WeatherType) => void;
  onToggleMute: () => void;
  onToggleTornado: () => void;
  onToggleTornadoSiren: () => void;
  onToggleFighterJets?: () => void;
  onOpenRadio: () => void;
  onChangeRingtone: (id: RingtoneId) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  hud,
  muted,
  language,
  themeState,
  onChangeLanguage,
  onClose,
  onToggleMemorialEnabled,
  onTriggerMemorialNow,
  onToggleRepublicDay,
  onSetTime,
  onSetAutoTime,
  onSetRealTimeClock,
  onSetWeather,
  onToggleMute,
  onToggleTornado,
  onToggleTornadoSiren,
  onToggleFighterJets,
  onOpenRadio,
  onChangeRingtone,
}) => {
  const t = UI_TRANSLATIONS[language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedSpeechId, setSelectedSpeechId] = useState(ALAZ_KADIR_SPEECHES[0].id);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const activeSpeech =
    ALAZ_KADIR_SPEECHES.find((s) => s.id === selectedSpeechId) || ALAZ_KADIR_SPEECHES[0];

  const handleToggleSpeech = () => {
    soundEngine.init();
    if (speakingId === activeSpeech.id) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setSpeakingId(null);
      return;
    }
    setSpeakingId(activeSpeech.id);
    soundEngine.speakNpcVoice(activeSpeech.text, 'president', true);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await themeMusic.uploadTrackFile(file);
    }
    e.target.value = '';
  };

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header (Strict 3-Language Format) */}
        <div className="px-5 py-4 bg-zinc-950 border-b border-zinc-800 flex items-start justify-between gap-3">
          <TrilingualHeader
            text={{
              ar: 'إعدادات اللعبة والأيام الوطنية',
              tr: 'Oyun Ayarları ve Özel Günler',
              en: 'Game Settings & National Days',
            }}
            size="md"
          />
          <button
            onClick={onClose}
            aria-label="Kapat"
            className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Official Theme Music: Midnight City Drive */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-orange-500/45 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Music className="w-4 h-4 text-orange-400" />
                <span>{t.settings.musicSectionTitle}</span>
              </div>
              <button
                onClick={() => themeMusic.toggleMuted()}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  themeState.muted ? 'bg-red-600 text-white' : 'bg-orange-500 text-zinc-950'
                }`}
              >
                {themeState.muted ? t.menu.unmuteToggle : t.menu.muteToggle}
              </button>
            </div>
            <div className="flex items-center gap-3 text-xs text-zinc-300">
              <span className="whitespace-nowrap">{t.settings.musicVolume}</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(themeState.volume * 100)}
                onChange={(e) => themeMusic.setVolume(Number(e.target.value) / 100)}
                className="flex-1 accent-orange-500 cursor-pointer"
              />
              <span className="w-9 text-right font-mono-num text-amber-300">
                {Math.round(themeState.volume * 100)}%
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-zinc-400 truncate">
                {themeState.fileName || 'Midnight City Drive (Suno)'}
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,.mp3,.wav,.ogg,.m4a"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-amber-300 font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{themeState.hasAudioFile ? t.menu.themeReplaceBtn : t.menu.themeUploadBtn}</span>
              </button>
            </div>
          </div>

          {/* Language Selector */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-zinc-200">
              <Globe className="w-4 h-4 text-amber-400" />
              <span>{t.settings.languageSectionTitle}</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  onClick={() => onChangeLanguage(opt.code)}
                  className={`py-1.5 px-2 rounded-lg border text-xs font-bold cursor-pointer ${
                    language === opt.code
                      ? 'bg-orange-500 border-orange-300 text-zinc-950'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  {opt.nativeName}
                </button>
              ))}
            </div>
          </div>

          {/* 7 Mart Anma Günü Settings Card */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-amber-500/40 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div dir="rtl" lang="ar" className="text-xs font-semibold text-amber-300">
                  ذكرى ٧ مارس الوطنية (الساعة ٢١:١٥ تلقائياً)
                </div>
                <div className="text-sm font-bold text-white flex items-center gap-2 mt-0.5">
                  <Calendar className="w-4 h-4 text-amber-400" />
                  <span>7 Mart Anma Günü (Saat 21.15)</span>
                </div>
                <div className="text-[11px] font-medium text-sky-300/90">
                  March 7 Memorial Day (Auto at 21:15)
                </div>
                <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                  Saat tam 21.15 olduğunda tüm Olipstan şehirlerinde anma alarmları çalar, meydan saatleri 21:15’e kilitlenir, bayraklar yarıya indirilir, ekranlar 7 Mart mesajı gösterir ve trafik ile yayalar saygı duruşuna geçer.
                </p>
              </div>
              <button
                onClick={() => onToggleMemorialEnabled(!hud.memorialEnabled)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
                  hud.memorialEnabled
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                }`}
              >
                {hud.memorialEnabled ? 'Açık' : 'Kapalı'}
              </button>
            </div>

            <button
              onClick={() => {
                onClose();
                onTriggerMemorialNow();
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-bold cursor-pointer"
            >
              Saat 21.15’e Al &amp; 7 Mart Anmasını Şimdi Başlat
            </button>
          </div>

          {/* 22 Mayıs Cumhuriyet Bayramı */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-3">
            <div>
              <div dir="rtl" lang="ar" className="text-xs font-semibold text-lime-300">
                عيد الجمهورية ٢٢ مايو
              </div>
              <div className="text-sm font-bold text-white">22 Mayıs Cumhuriyet Bayramı</div>
              <div className="text-[11px] text-sky-300/90">May 22 Republic Day Celebrations</div>
              <div className="text-xs text-zinc-400 mt-1">
                Meydan kemerleri, şenlik bayrakları ve kutlama ekranları
              </div>
            </div>
            <button
              onClick={() => onToggleRepublicDay(!hud.republicDayActive)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
                hud.republicDayActive
                  ? 'bg-lime-500 hover:bg-lime-400 text-zinc-950'
                  : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
              }`}
            >
              {hud.republicDayActive ? 'Aktif' : 'Başlat'}
            </button>
          </div>

          {/* Zaman & Hava Durumu */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-zinc-200">
                <Clock className="w-4 h-4 text-sky-400" />
                <span>Gün / Gece Saati &amp; Trafik Senkronu</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onSetRealTimeClock(!hud.realTimeClockSync)}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                    hud.realTimeClockSync
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                  }`}
                >
                  Gerçek Saat: {hud.realTimeClockSync ? 'Canlı Açık' : 'Kapalı'}
                </button>
                <button
                  onClick={() => onSetAutoTime(!hud.autoTime)}
                  className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-[11px] font-medium text-zinc-200 cursor-pointer"
                >
                  Döngü: {hud.autoTime ? 'Açık' : 'Duraklatıldı'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[
                { label: '08:00 Sabah', hr: 8 },
                { label: '13:30 Öğle', hr: 13.5 },
                { label: '18:00 Akşam', hr: 18 },
                { label: '21:14 Öncesi', hr: 21.23 },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => onSetTime(item.hr)}
                  className="py-1.5 px-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-zinc-200 font-medium cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  { w: 'sunny' as const, label: 'Açık', Icon: Sun },
                  { w: 'sunset' as const, label: 'Gün Batımı', Icon: Sunset },
                  { w: 'rainy' as const, label: 'Yağmurlu', Icon: CloudRain },
                  { w: 'foggy' as const, label: 'Sisli', Icon: CloudFog },
                ] satisfies Array<{ w: WeatherType; label: string; Icon: React.ComponentType<{ className?: string }> }>
              ).map(({ w, label, Icon }) => (
                <button
                  key={w}
                  onClick={() => onSetWeather(w)}
                  className={`py-1.5 px-2 rounded-lg border text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer ${
                    hud.weather === w
                      ? 'bg-sky-600 border-sky-400 text-white'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Kasırga & Kasırga Alarmı */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-red-500/40 space-y-3">
            <div>
              <div dir="rtl" lang="ar" className="text-xs font-semibold text-amber-300">
                إعصار أوليبستان وصفارة الإنذار
              </div>
              <div className="text-sm font-bold text-white flex items-center gap-2 mt-0.5">
                <Tornado className="w-4 h-4 text-red-400" />
                <span>Kasırga (Tornado) &amp; Kasırga Alarmı</span>
              </div>
              <div className="text-[11px] text-sky-300/90">3D Tornado Vortex &amp; Civil-Defense Wailing Siren</div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={onToggleTornado}
                className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  hud.tornadoActive
                    ? 'bg-red-600 hover:bg-red-500 text-white'
                    : 'bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200'
                }`}
              >
                <Tornado className="w-3.5 h-3.5" />
                <span>{hud.tornadoActive ? 'Kasırgayı Durdur' : 'Kasırga Başlat'}</span>
              </button>
              <button
                onClick={onToggleTornadoSiren}
                className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  hud.tornadoSirenOn
                    ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                    : 'bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200'
                }`}
              >
                <Siren className="w-3.5 h-3.5" />
                <span>{hud.tornadoSirenOn ? 'Kasırga Alarmı: Çalıyor' : 'Kasırga Alarmını Çal'}</span>
              </button>
            </div>
          </div>

          {/* Savaş Uçakları & Hava Alarmı */}
          {onToggleFighterJets && (
            <div className="p-4 rounded-xl bg-zinc-950 border border-orange-500/40 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-white flex items-center gap-2">
                  <Plane className="w-4 h-4 text-orange-400" />
                  <span>Savaş Uçakları &amp; Hava Saldırı Alarmı</span>
                </div>
                <div className="text-xs text-zinc-400 mt-1">
                  Olipli semalarında devriye gezen 3D savaş uçakları ve şehir geneli hava alarmını başlatın.
                </div>
              </div>
              <button
                onClick={onToggleFighterJets}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
                  hud.fighterJetsActive
                    ? 'bg-red-600 hover:bg-red-500 text-white'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                }`}
              >
                {hud.fighterJetsActive ? 'Alarmı Durdur' : 'Uçakları & Alarmı Aç'}
              </button>
            </div>
          )}

          {/* Cumhurbaşkanı Alaz Kadir Öztürk — Konuşmalar */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-amber-500/45 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                <Mic className="w-4 h-4" />
                <span>Cumhurbaşkanı Alaz Kadir Konuşmaları</span>
              </div>
              <span className="text-[10px] font-mono-num text-zinc-400">
                {activeSpeech.durationLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              {ALAZ_KADIR_SPEECHES.map((sp) => (
                <button
                  key={sp.id}
                  onClick={() => {
                    if (speakingId && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                      window.speechSynthesis.cancel();
                    }
                    setSpeakingId(null);
                    setSelectedSpeechId(sp.id);
                  }}
                  className={`px-2.5 py-2 rounded-lg border text-left text-[11px] font-bold cursor-pointer ${
                    selectedSpeechId === sp.id
                      ? 'bg-amber-500 border-amber-300 text-zinc-950'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  <div className="truncate">{sp.title}</div>
                  <div className="text-[9px] opacity-80 truncate">{sp.occasion}</div>
                </button>
              ))}
            </div>

            <p className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 leading-relaxed">
              “{activeSpeech.text}”
            </p>

            <button
              onClick={handleToggleSpeech}
              className={`w-full py-2 px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer ${
                speakingId === activeSpeech.id
                  ? 'bg-red-600 hover:bg-red-500 text-white'
                  : 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
              }`}
            >
              {speakingId === activeSpeech.id ? (
                <>
                  <Square className="w-3.5 h-3.5" />
                  <span>Alaz Kadir Konuşmasını Durdur</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Alaz Kadir Konuşmasını Dinle (Türkçe Seslendirme)</span>
                </>
              )}
            </button>
          </div>

          {/* Telefon Çalma Sesi (Zil Sesi) */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-sky-500/40 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-sky-300">
              <Bell className="w-4 h-4" />
              <span>OlipPhone Telefon Çalma Sesi (Zil Sesi)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {RINGTONE_OPTIONS.map((opt) => {
                const active = hud.ringtoneId === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => {
                      soundEngine.init();
                      onChangeRingtone(opt.id);
                      soundEngine.previewRingtone(opt.id);
                    }}
                    className={`p-2.5 rounded-lg border text-left cursor-pointer ${
                      active
                        ? 'bg-sky-600 border-sky-300 text-white'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    <div className="text-xs font-bold flex items-center justify-between gap-1">
                      <span>{opt.name}</span>
                      {active && <span className="text-[10px] uppercase">Seçili</span>}
                    </div>
                    <div className="text-[10px] opacity-80 mt-0.5">{opt.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ses & OlipFM Radyo Ayarı */}
          <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
              {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-lime-400" />}
              <span>Oyun Sesleri &amp; OlipFM Radyo</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onClose();
                  onOpenRadio();
                }}
                className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>OlipFM &amp; Ses Paneli</span>
              </button>
              <button
                onClick={onToggleMute}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  muted ? 'bg-red-600/80 text-white' : 'bg-lime-600 text-zinc-950'
                }`}
              >
                {muted ? 'Sessizde' : 'Ses Açık'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
