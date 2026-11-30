import React, { useState } from 'react';
import {
  Aperture,
  Camera,
  Download,
  Eye,
  EyeOff,
  Focus,
  Grid3x3,
  Image as ImageIcon,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { PhotoFilterId, PhotoModeSettings, SavedPhotoItem } from '../types/game';

interface PhotoModeOverlayProps {
  settings: PhotoModeSettings;
  district: string;
  timeLabel: string;
  flashActive: boolean;
  savedPhotos: SavedPhotoItem[];
  onChangeSettings: (patch: Partial<PhotoModeSettings>) => void;
  onRefocusSubject: () => void;
  onResetCamera: () => void;
  onCapturePhoto: () => void;
  onDownloadSavedPhoto: (photo: SavedPhotoItem) => void;
  onDeleteSavedPhoto: (id: string) => void;
  onClose: () => void;
}

const FILTER_OPTIONS: Array<{ id: PhotoFilterId; label: string; swatch: string }> = [
  { id: 'natural', label: 'Doğal', swatch: 'bg-zinc-400' },
  { id: 'golden', label: 'Altın Saat', swatch: 'bg-amber-400' },
  { id: 'cinema_teal', label: 'Sinematik', swatch: 'bg-cyan-500' },
  { id: 'noir', label: 'Noir S/B', swatch: 'bg-zinc-700' },
  { id: 'retro95', label: 'Retro 95', swatch: 'bg-orange-400' },
  { id: 'olipstan', label: 'Olipstan', swatch: 'bg-lime-500' },
];

type DockTab = 'lens' | 'grade' | 'album';

export const PhotoModeOverlay: React.FC<PhotoModeOverlayProps> = ({
  settings,
  district,
  timeLabel,
  flashActive,
  savedPhotos,
  onChangeSettings,
  onRefocusSubject,
  onResetCamera,
  onCapturePhoto,
  onDownloadSavedPhoto,
  onDeleteSavedPhoto,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<DockTab>('lens');
  const approxFStop = (1.4 + ((100 - settings.aperture) / 100) * 14.6).toFixed(1);
  const approxMm = Math.round(24 + ((95 - settings.fov) / (95 - 24)) * 81);

  return (
    <div className="fixed inset-0 z-40 pointer-events-none select-none flex flex-col justify-between">
      {/* Shutter White Flash Feedback */}
      <div
        className={`fixed inset-0 bg-white pointer-events-none transition-opacity duration-200 z-50 ${
          flashActive ? 'opacity-80' : 'opacity-0'
        }`}
      />

      {/* Rule-of-Thirds Composition Grid + Center Optical Reticle */}
      {settings.ruleOfThirds && (
        <div className="fixed inset-0 pointer-events-none z-10">
          <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/22" />
          <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/22" />
          <div className="absolute top-1/3 left-0 right-0 h-px bg-white/22" />
          <div className="absolute top-2/3 left-0 right-0 h-px bg-white/22" />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 border border-white/45 rounded-full" />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-amber-400/80 rounded-full" />
        </div>
      )}

      {/* Optional Postcard Watermark Preview */}
      {settings.showWatermark && (
        <div className="fixed top-14 right-5 z-20 pointer-events-none text-right drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
          <div className="font-display text-xs font-extrabold tracking-[0.2em] text-white/90">
            OLİPSTAN · OLİPLİ
          </div>
          <div className="text-[11px] font-mono tabular-nums text-zinc-200/85">
            {district} · {timeLabel} · {approxMm}mm f/{approxFStop}
          </div>
        </div>
      )}

      {/* Top Bar: Minimal Viewfinder Spec (Left) + Exit & Hide Controls (Right) */}
      <div className="relative z-30 flex items-start justify-between p-4 gap-4">
        {!settings.hideControls ? (
          <div className="bg-zinc-950/88 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-100 shadow-xl">
            <div className="text-xs font-bold tracking-wide text-white flex items-center gap-2">
              <Camera className="w-3.5 h-3.5 text-lime-400" />
              <span>Olipli Fotoğraf Modu</span>
            </div>
            <div className="text-[11px] text-zinc-400 font-mono tabular-nums mt-0.5 flex items-center gap-1.5">
              <span>{district}</span>
              <span aria-hidden="true">·</span>
              <span>{approxMm}mm</span>
              <span aria-hidden="true">·</span>
              <span>f/{approxFStop} DOF</span>
              <span aria-hidden="true">·</span>
              <span>Sahne Donduruldu</span>
            </div>
          </div>
        ) : (
          <div />
        )}

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={() => onChangeSettings({ hideControls: !settings.hideControls })}
            title="Arayüzü Gizle / Göster [H]"
            className="px-3 py-2 rounded-lg bg-zinc-950/90 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer shadow-lg"
          >
            {settings.hideControls ? <Eye className="w-3.5 h-3.5 text-lime-400" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{settings.hideControls ? 'Arayüzü Göster [H]' : 'Gizle [H]'}</span>
          </button>

          {!settings.hideControls && (
            <button
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg bg-zinc-950/90 hover:bg-red-950 border border-zinc-800 hover:border-red-500/60 text-zinc-100 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer shadow-lg"
            >
              <X className="w-3.5 h-3.5 text-red-400" />
              <span>Çıkış [O / Esc]</span>
            </button>
          )}
        </div>
      </div>

      {/* Unified Collapsible Bottom Camera Studio Dock */}
      {!settings.hideControls && (
        <div className="relative z-30 pb-5 px-4 flex justify-center">
          <div className="pointer-events-auto w-full max-w-[920px] bg-zinc-950/94 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
            {/* Dock Header: Mode Tabs + Primary Shutter CTA */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-zinc-800/90 bg-zinc-900/50">
              <div className="flex items-center gap-1 p-1 bg-zinc-900 rounded-lg border border-zinc-800">
                <button
                  onClick={() => setActiveTab('lens')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    activeTab === 'lens'
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Aperture className="w-3.5 h-3.5" />
                  <span>Lens &amp; Odak (DOF)</span>
                </button>
                <button
                  onClick={() => setActiveTab('grade')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    activeTab === 'grade'
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Filtre &amp; Işık</span>
                </button>
                <button
                  onClick={() => setActiveTab('album')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    activeTab === 'album'
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Çerçeve &amp; Albüm ({savedPhotos.length})</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden lg:inline text-[11px] text-zinc-400 font-mono">
                  Sürükle: Bak · WASD/Space/C: Uç · Tekerlek: Zoom
                </span>
                <button
                  onClick={onCapturePhoto}
                  className="px-4 py-2 rounded-lg bg-lime-500 hover:bg-lime-400 text-zinc-950 text-xs font-extrabold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-lg"
                >
                  <Camera className="w-4 h-4" />
                  <span>Fotoğraf Çek &amp; Kaydet [Enter]</span>
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <div className="p-4">
              {activeTab === 'lens' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300 font-medium">Odak Mesafesi</span>
                      <span className="font-mono tabular-nums text-lime-400">{settings.focusDist.toFixed(1)}m</span>
                    </div>
                    <input
                      type="range"
                      min={1.5}
                      max={120}
                      step={0.5}
                      value={settings.focusDist}
                      onChange={(e) => onChangeSettings({ focusDist: Number(e.target.value) })}
                      className="w-full accent-lime-500 cursor-pointer"
                    />
                    <button
                      onClick={onRefocusSubject}
                      className="w-full py-1.5 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Focus className="w-3.5 h-3.5 text-lime-400" />
                      <span>Konuya Odaklan</span>
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300 font-medium">Alan Derinliği (Bokeh)</span>
                      <span className="font-mono tabular-nums text-lime-400">
                        {Math.round(settings.aperture)}% · f/{approxFStop}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={settings.aperture}
                      onChange={(e) => onChangeSettings({ aperture: Number(e.target.value) })}
                      className="w-full accent-lime-500 cursor-pointer"
                    />
                    <div className="text-[11px] text-zinc-500">Arka planı optik olarak bulanıklaştırır</div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300 font-medium">Lens Açısı (FOV)</span>
                      <span className="font-mono tabular-nums text-amber-300">
                        {Math.round(settings.fov)}° · {approxMm}mm
                      </span>
                    </div>
                    <input
                      type="range"
                      min={24}
                      max={95}
                      step={1}
                      value={settings.fov}
                      onChange={(e) => onChangeSettings({ fov: Number(e.target.value) })}
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                    <div className="text-[11px] text-zinc-500">Geniş açı manzara veya telefoto portre</div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300 font-medium">Kamera Eğimi (Roll)</span>
                      <span className="font-mono tabular-nums text-zinc-200">{settings.rollDeg}°</span>
                    </div>
                    <input
                      type="range"
                      min={-35}
                      max={35}
                      step={1}
                      value={settings.rollDeg}
                      onChange={(e) => onChangeSettings({ rollDeg: Number(e.target.value) })}
                      className="w-full accent-sky-400 cursor-pointer"
                    />
                    <button
                      onClick={onResetCamera}
                      className="w-full py-1.5 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-sky-400" />
                      <span>Açıyı Sıfırla</span>
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'grade' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {FILTER_OPTIONS.map((opt) => {
                      const active = settings.filter === opt.id;
                      return (
                        <button
                          key={opt.id}
                          onClick={() => onChangeSettings({ filter: opt.id })}
                          className={`py-2 px-2.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                            active
                              ? 'bg-zinc-100 text-zinc-950 border-white'
                              : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
                          }`}
                        >
                          <span className={`w-2.5 h-2.5 rounded-full ${opt.swatch}`} />
                          <span className="truncate">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-300 font-medium">Pozlama (EV)</span>
                        <span className="font-mono tabular-nums text-lime-400">{settings.exposure.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={0.65}
                        max={1.65}
                        step={0.02}
                        value={settings.exposure}
                        onChange={(e) => onChangeSettings({ exposure: Number(e.target.value) })}
                        className="w-full accent-lime-500 cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-300 font-medium">Vinyet (Kenar Karartma)</span>
                        <span className="font-mono tabular-nums text-amber-300">{Math.round(settings.vignette * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.02}
                        value={settings.vignette}
                        onChange={(e) => onChangeSettings({ vignette: Number(e.target.value) })}
                        className="w-full accent-amber-400 cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-300 font-medium">Film Greni</span>
                        <span className="font-mono tabular-nums text-zinc-200">{Math.round(settings.grain * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.02}
                        value={settings.grain}
                        onChange={(e) => onChangeSettings({ grain: Number(e.target.value) })}
                        className="w-full accent-sky-400 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'album' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => onChangeSettings({ ruleOfThirds: !settings.ruleOfThirds })}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                        settings.ruleOfThirds
                          ? 'bg-lime-500 text-zinc-950 border-lime-400'
                          : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
                      }`}
                    >
                      <Grid3x3 className="w-3.5 h-3.5" />
                      <span>Üçte Bir Izgarası</span>
                    </button>

                    <button
                      onClick={() => onChangeSettings({ showWatermark: !settings.showWatermark })}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                        settings.showWatermark
                          ? 'bg-amber-400 text-zinc-950 border-amber-300'
                          : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Olipstan Kartpostal Damgası</span>
                    </button>
                  </div>

                  {savedPhotos.length === 0 ? (
                    <div className="py-4 text-center text-xs text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
                      Henüz çekilmiş fotoğraf yok. “Fotoğraf Çek &amp; Kaydet” butonuna basarak yerel albüme ve bilgisayarınıza PNG kaydedin.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-36 overflow-y-auto pr-1">
                      {savedPhotos.map((photo) => (
                        <div
                          key={photo.id}
                          className="group relative rounded-lg overflow-hidden border border-zinc-800 bg-zinc-900"
                        >
                          <img
                            src={photo.dataUrl}
                            alt={`${photo.district} - ${photo.timeLabel}`}
                            className="w-full h-20 object-cover"
                          />
                          <div className="px-2 py-1 flex items-center justify-between gap-1 bg-zinc-950/90 text-[10px] text-zinc-300">
                            <span className="truncate">{photo.district}</span>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => onDownloadSavedPhoto(photo)}
                                title="PNG İndir"
                                className="p-1 rounded hover:bg-zinc-800 text-lime-400 cursor-pointer"
                              >
                                <Download className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => onDeleteSavedPhoto(photo.id)}
                                title="Sil"
                                className="p-1 rounded hover:bg-zinc-800 text-red-400 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
