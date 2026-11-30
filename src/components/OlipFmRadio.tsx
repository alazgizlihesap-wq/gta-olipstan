import React from 'react';
import {
  AudioWaveform,
  Disc3,
  Music,
  Newspaper,
  Power,
  Radio,
  Siren,
  SlidersHorizontal,
  Sparkles,
  Tornado,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { RADIO_STATIONS_META } from '../data/olipstanLore';
import { HudState, RadioStation } from '../types/game';
import { TrilingualHeader } from './TrilingualHeader';

interface OlipFmRadioProps {
  hud: HudState;
  muted: boolean;
  onClose: () => void;
  onSelectStation: (station: RadioStation) => void;
  onSetMasterVolume: (vol: number) => void;
  onSetRadioVolume: (vol: number) => void;
  onToggleMute: () => void;
  onToggleTornado: () => void;
  onToggleTornadoSiren: () => void;
}

export function getRadioStationIcon(station: RadioStation): React.ComponentType<{ className?: string }> {
  switch (station) {
    case 'OlipJazz':
      return Disc3;
    case 'OLI-Pop':
      return Sparkles;
    case 'Haber':
      return Newspaper;
    case 'Klasik':
      return AudioWaveform;
    case 'Yerel Türküler':
      return Music;
    default:
      return Radio;
  }
}

export const OlipFmRadio: React.FC<OlipFmRadioProps> = ({
  hud,
  muted,
  onClose,
  onSelectStation,
  onSetMasterVolume,
  onSetRadioVolume,
  onToggleMute,
  onToggleTornado,
  onToggleTornadoSiren,
}) => {
  const activeMeta = RADIO_STATIONS_META.find((m) => m.id === hud.radioStation) || null;
  const ActiveIcon = getRadioStationIcon(hud.radioStation);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header (Strict 3-Language Format) */}
        <div className="px-5 py-4 bg-zinc-950 border-b border-zinc-800 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 mt-0.5"
              style={{
                backgroundColor: activeMeta ? `${activeMeta.accentHex}22` : '#18181b',
                borderColor: activeMeta ? `${activeMeta.accentHex}88` : '#3f3f46',
              }}
            >
              <ActiveIcon
                className={`w-5 h-5 ${hud.radioStation === 'Kapalı' ? 'text-zinc-400' : 'text-white'}`}
              />
            </div>
            <TrilingualHeader
              text={{
                ar: 'راديو أوليب إف إم وإدارة الصوت',
                tr: 'OLİPFM RADYO & SES YÖNETİMİ',
                en: 'OLIPFM RADIO & AUDIO PANEL',
              }}
              size="md"
            />
          </div>
          <button
            onClick={onClose}
            aria-label="Kapat"
            className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto">
          {/* Now Playing Banner */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center border shrink-0"
                style={{
                  backgroundColor: activeMeta ? `${activeMeta.accentHex}25` : '#27272a',
                  borderColor: activeMeta ? activeMeta.accentHex : '#52525b',
                }}
              >
                <ActiveIcon className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    {activeMeta ? activeMeta.freq : '00.0 MHz'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      activeMeta && !muted
                        ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {activeMeta ? (muted ? 'SESSİZDE' : 'YAYINDA') : 'KAPALI'}
                  </span>
                </div>
                <div className="font-display text-base font-bold text-white truncate mt-0.5">
                  {activeMeta ? activeMeta.title.tr : 'OlipFM Radyo Kapalı'}
                </div>
                <div className="text-xs text-zinc-400 truncate">
                  {activeMeta
                    ? `${activeMeta.genre} · Kısayol: [N]`
                    : 'Aşağıdan 5 Olipstan radyo kanalından birini seçin'}
                </div>
              </div>
            </div>

            <button
              onClick={() => onSelectStation('Kapalı')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 ${
                hud.radioStation === 'Kapalı'
                  ? 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                  : 'bg-red-600/20 hover:bg-red-600/35 border border-red-500/50 text-red-300'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>Radyoyu Kapat</span>
            </button>
          </div>

          {/* 5 Visual Radio Channel Cards ("Radyo Seçim") */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-lime-400" />
                <span>Radyo Seçim · 5 Resmi Olipstan Kanalı</span>
              </div>
              <span className="text-[11px] text-zinc-500">Hızlı geçiş: [N]</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {RADIO_STATIONS_META.map((station) => {
                const Icon = getRadioStationIcon(station.id);
                const selected = hud.radioStation === station.id;
                return (
                  <button
                    key={station.id}
                    onClick={() => onSelectStation(station.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer flex items-start gap-3 ${
                      selected
                        ? 'bg-zinc-950 border-lime-400 shadow-lg'
                        : 'bg-zinc-950/75 border-zinc-800 hover:border-zinc-600'
                    }`}
                  >
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border"
                      style={{
                        backgroundColor: `${station.accentHex}24`,
                        borderColor: selected ? station.accentHex : `${station.accentHex}66`,
                      }}
                    >
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-num text-[11px] font-bold" style={{ color: station.accentHex }}>
                          {station.freq}
                        </span>
                        {selected && (
                          <span className="px-1.5 py-0.5 rounded bg-lime-500 text-zinc-950 text-[10px] font-extrabold">
                            YAYINDA
                          </span>
                        )}
                      </div>
                      <div dir="rtl" lang="ar" className="text-[11px] font-semibold text-amber-300 leading-tight mt-0.5">
                        {station.title.ar}
                      </div>
                      <div className="text-sm font-bold text-white leading-tight">{station.title.tr}</div>
                      <div className="text-[10px] font-medium text-sky-300/80 uppercase tracking-wider">
                        {station.title.en}
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-1">{station.genre}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Audio Management Panel ("Ses Yönetim Paneli") */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <SlidersHorizontal className="w-4 h-4 text-sky-400" />
                <span>Ses Yönetim Paneli · Audio Mixer</span>
              </div>
              <button
                onClick={onToggleMute}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  muted
                    ? 'bg-red-600 hover:bg-red-500 text-white'
                    : 'bg-lime-600 hover:bg-lime-500 text-zinc-950'
                }`}
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{muted ? 'Sesi Aç (Sessizde)' : 'Tüm Ses Açık'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Master Volume */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300 font-medium">Ana Ses Düzeyi (Master)</span>
                  <span className="font-mono-num font-bold text-lime-400">
                    {Math.round(hud.masterVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(hud.masterVolume * 100)}
                  onChange={(e) => onSetMasterVolume(Number(e.target.value) / 100)}
                  className="w-full accent-lime-500 cursor-pointer"
                />
              </div>

              {/* Radio Volume */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300 font-medium">OlipFM Radyo Sesi</span>
                  <span className="font-mono-num font-bold text-sky-400">
                    {Math.round(hud.radioVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(hud.radioVolume * 100)}
                  onChange={(e) => onSetRadioVolume(Number(e.target.value) / 100)}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>
            </div>

            {/* Tornado & Civil-Defense Siren Quick Control */}
            <div className="pt-3 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-2.5">
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Siren className="w-3.5 h-3.5 text-red-400" />
                  <span>Kasırga &amp; Acil Durum Alarmı (Siren)</span>
                </div>
                <div className="text-[11px] text-zinc-400">
                  Olipli’de 3D kasırga hortumunu veya acil durum sirenini buradan yönetin.
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={onToggleTornadoSiren}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    hud.tornadoSirenOn
                      ? 'bg-red-600 hover:bg-red-500 text-white'
                      : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                  }`}
                >
                  <Siren className="w-3.5 h-3.5" />
                  <span>{hud.tornadoSirenOn ? 'Alarmı Sustur' : 'Kasırga Alarmı'}</span>
                </button>
                <button
                  onClick={onToggleTornado}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    hud.tornadoActive
                      ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                      : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                  }`}
                >
                  <Tornado className="w-3.5 h-3.5" />
                  <span>{hud.tornadoActive ? 'Kasırgayı Durdur' : 'Kasırga Başlat'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
