import React from 'react';
import {
  Car,
  DoorOpen,
  Smartphone,
  Eye,
  Lightbulb,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
  Plane,
  Navigation,
  Sun,
  CloudRain,
  CloudFog,
  Sunset,
  Star,
  PhoneIncoming,
  PhoneOff,
  ShieldAlert,
  MessageCircle,
  Siren,
  Home,
  Briefcase,
  LogOut,
  Tv,
  CreditCard,
  Megaphone,
  Music,
  Flag,
  Fuel,
  Bus,
  Package,
  Clock,
  BookOpen,
  Store,
  Settings,
  Wallet,
  Anchor,
  Tornado,
  Crosshair,
  Shirt,
  Save,
  Heart,
  Moon,
  AlertTriangle,
  Flame,
  Wind,
  Map as MapIcon,
  Film,
  Rocket,
  Lock,
  Coins,
  Droplets,
  Zap,
  Camera,
  Mountain,
  Calendar,
  Sparkles,
  X,
} from 'lucide-react';
import {
  FIGHTER_JET_ALERT_TEXT,
  MEMORIAL_TEXT,
  PLAYABLE_CHARACTERS,
  RADIO_STATIONS_META,
  REPUBLIC_DAY_TEXT,
  TORNADO_ALERT_TEXT,
  WEAPON_CATALOG,
} from '../data/olipstanLore';
import { LANDMARKS, ROAD_COORDS } from '../data/worldData';
import { UI_TRANSLATIONS } from '../i18n/translations';
import {
  AppLanguage,
  BuildingLandmark,
  CityMission,
  GreenRibbonSpot,
  HudState,
  IncomingCall,
  PlayableCharacterId,
  PlayerAccountState,
} from '../types/game';
import { getRadioStationIcon } from './OlipFmRadio';
import type { BreakingBroadcastInfo } from './OlipTvModal';
import { VehicleDashboard } from './VehicleDashboard';

interface GameHUDProps {
  language: AppLanguage;
  hud: HudState;
  account: PlayerAccountState;
  gpsTarget: BuildingLandmark | null;
  activeMission: CityMission | null;
  dockOpen: boolean;
  muted: boolean;
  toast: string | null;
  unreadMessages: number;
  incomingCall: IncomingCall | null;
  callAnswered: boolean;
  onToggleDock: () => void;
  onEnterExitVehicle: () => void;
  onInteract: () => void;
  onExitInterior: () => void;
  onTalkToNpc: () => void;
  onToggleSiren: () => void;
  onToggleProtest: () => void;
  onCycleRadio: () => void;
  onOpenRadio: () => void;
  onOpenTv: () => void;
  onGoHome: () => void;
  onTogglePhone: () => void;
  onToggleCamera: () => void;
  onToggleHeadlights: () => void;
  onHonk: () => void;
  onToggleMute: () => void;
  onReturnFlight: () => void;
  onAnswerCall: () => void;
  onDeclineCall: () => void;
  onSelectCallOption: (idx: number) => void;
  onStartRace: () => void;
  onStopRace: () => void;
  onToggleTaxiJob: () => void;
  onToggleBusJob: () => void;
  onToggleCargoJob: () => void;
  onToggleMarineJob: () => void;
  onRefuelVehicle: () => void;
  onOpenSettings: () => void;
  onStandInTribute: () => void;
  onOpenWallet: () => void;
  onOpenWeapons: () => void;
  onOpenCharacter: () => void;
  onSaveGame: () => void;
  onExitToMenu: () => void;
  breakingBroadcast?: BreakingBroadcastInfo | null;
  onDismissBreakingBroadcast?: () => void;
  onEmergencyEject?: () => void;
  onOpenMap?: () => void;
  onSwitchCharacter: (id: PlayableCharacterId) => void;
  onOpenScenes: () => void;
  onPayPrisonBail: () => void;
  onPrisonExercise: () => void;
  onPrisonBreak: () => void;
  onUseMedkit?: () => void;
  onAbortCovertMission?: () => void;
  onFireMissile?: () => void;
  onOpenPhotoMode: () => void;
  onToggleRealTimeClock: (enabled: boolean) => void;
  onToggleLeftSignal: () => void;
  onToggleRightSignal: () => void;
  onToggleHazard: () => void;
  onCycleBeam: () => void;
  onToggleFogLights: () => void;
  onToggleWipers: () => void;
  onToggleSeatbelt: () => void;
  discoveredRibbonSpot?: GreenRibbonSpot | null;
  onDismissRibbonSpot?: () => void;
  onExitCableCar?: () => void;
}

function formatClock(hour: number): string {
  const h = Math.floor(hour) % 24;
  const m = Math.floor((hour - Math.floor(hour)) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  language,
  hud,
  account,
  gpsTarget,
  activeMission,
  dockOpen,
  muted,
  toast,
  unreadMessages,
  incomingCall,
  callAnswered,
  onToggleDock,
  onEnterExitVehicle,
  onInteract,
  onExitInterior,
  onTalkToNpc,
  onToggleSiren,
  onToggleProtest,
  onCycleRadio,
  onOpenRadio,
  onOpenTv,
  onGoHome,
  onTogglePhone,
  onToggleCamera,
  onToggleHeadlights,
  onHonk,
  onToggleMute,
  onReturnFlight,
  onAnswerCall,
  onDeclineCall,
  onSelectCallOption,
  onStartRace,
  onStopRace,
  onToggleTaxiJob,
  onToggleBusJob,
  onToggleCargoJob,
  onToggleMarineJob,
  onRefuelVehicle,
  onOpenSettings,
  onStandInTribute,
  onOpenWallet,
  onOpenWeapons,
  onOpenCharacter,
  onSaveGame,
  onExitToMenu,
  breakingBroadcast,
  onDismissBreakingBroadcast,
  onEmergencyEject,
  onOpenMap,
  onSwitchCharacter,
  onOpenScenes,
  onPayPrisonBail,
  onPrisonExercise,
  onPrisonBreak,
  onUseMedkit,
  onAbortCovertMission,
  onFireMissile,
  onOpenPhotoMode,
  onToggleRealTimeClock,
  onToggleLeftSignal,
  onToggleRightSignal,
  onToggleHazard,
  onCycleBeam,
  onToggleFogLights,
  onToggleWipers,
  onToggleSeatbelt,
  discoveredRibbonSpot,
  onDismissRibbonSpot,
  onExitCableCar,
}) => {
  const t = UI_TRANSLATIONS[language];
  const equippedWeapon = WEAPON_CATALOG.find((w) => w.id === hud.equippedWeaponId) || WEAPON_CATALOG[0];
  const activeChar = PLAYABLE_CHARACTERS.find((c) => c.id === hud.activeCharacterId) || PLAYABLE_CHARACTERS[0];
  const weatherLabel =
    hud.weather === 'sunny'
      ? 'Açık'
      : hud.weather === 'rainy'
      ? 'Yağmurlu'
      : hud.weather === 'foggy'
      ? 'Sisli'
      : 'Gün Batımı';

  const WeatherIcon =
    hud.weather === 'rainy'
      ? CloudRain
      : hud.weather === 'foggy'
      ? CloudFog
      : hud.weather === 'sunset'
      ? Sunset
      : Sun;

  const radarSize = 136;
  const radarRange = 220;
  const toRadar = (wx: number, wz: number) => {
    const dx = wx - hud.playerX;
    const dz = wz - hud.playerZ;
    return {
      x: radarSize / 2 + (dx / radarRange) * (radarSize / 2),
      y: radarSize / 2 + (dz / radarRange) * (radarSize / 2),
    };
  };

  const missionTargetBuilding = activeMission
    ? LANDMARKS.find((b) => b.id === activeMission.targetBuildingId) || null
    : null;

  return (
    <div
      className={`fixed inset-0 pointer-events-none z-20 flex flex-col justify-between p-3 sm:p-4 transition-colors duration-700 ${
        hud.memorialActive ? 'ring-4 ring-inset ring-amber-500/25 bg-slate-950/15' : ''
      }`}
    >
      {hud.isUnderwater && !hud.inVehicle && !hud.inInterior && (
        <div className="fixed inset-0 pointer-events-none z-10 border-[6px] border-cyan-400/25 bg-cyan-950/20" />
      )}
      {/* TOP BAR */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left: Brand, District, Clock, Energy, Active Mission, Incoming Call */}
        <div className="flex flex-col gap-2 max-w-xs sm:max-w-sm">
          <div className="pointer-events-auto bg-zinc-950/90 border border-zinc-800 rounded-lg px-4 py-2.5 shadow-lg">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/69OHHI5892P2HOXN139H_85a966ba.PNG"
                alt="Olipstan"
                referrerPolicy="no-referrer"
                className="w-7 h-5 object-cover rounded-xs border border-zinc-700 shrink-0"
              />
              <div>
                <div dir="rtl" lang="ar" className="text-[11px] font-semibold text-amber-300 leading-none">
                  غتا أوليبستان · مدينة أوليبلي
                </div>
                <div className="font-display font-bold text-base tracking-wide text-white leading-tight">
                  GTA OLİPSTAN
                </div>
                <div className="text-[9px] font-medium tracking-widest text-sky-300/80 leading-none">
                  REPUBLIC OF OLIPSTAN
                </div>
              </div>
            </div>

            <div className="mt-1.5 flex items-center gap-2 text-xs text-zinc-300">
              <span className="truncate font-medium text-lime-400">{hud.district}</span>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              <span className={`font-mono-num shrink-0 ${hud.memorialActive ? 'text-amber-300 font-bold' : ''}`}>
                {hud.memorialActive ? '21:15' : formatClock(hud.timeOfDay)}
              </span>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              <span className="flex items-center gap-1 shrink-0 text-zinc-400">
                <WeatherIcon className="w-3.5 h-3.5" />
                {weatherLabel}
              </span>
            </div>

            {/* Health (HP) & Energy bars */}
            <div className="mt-2 flex items-center gap-2">
              <span className="text-[11px] text-rose-300 w-12 truncate flex items-center gap-1">
                <Heart className="w-3 h-3 text-rose-400 shrink-0" />
                <span>Can</span>
              </span>
              <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-200 ${
                    hud.hp <= 30 ? 'bg-red-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${Math.max(0, Math.min(100, hud.hp))}%` }}
                />
              </div>
              <span className="font-mono-num text-[11px] text-zinc-300 w-8 text-right">
                {Math.round(hud.hp)}%
              </span>
            </div>

            <div className="mt-1 flex items-center gap-2">
              <span className="text-[11px] text-zinc-400 w-12 truncate">{t.hud.energy}</span>
              <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-lime-500 transition-all duration-200"
                  style={{ width: `${Math.max(0, Math.min(100, account.energy))}%` }}
                />
              </div>
              <span className="font-mono-num text-[11px] text-zinc-300 w-8 text-right">
                {Math.round(account.energy)}%
              </span>
            </div>

            {(hud.isSwimming || hud.isUnderwater || hud.oxygenPercent < 100) && (
              <div className="mt-1 flex items-center gap-2">
                <span className="text-[11px] text-cyan-300 w-12 truncate flex items-center gap-1">
                  <Droplets className="w-3 h-3 text-cyan-400 shrink-0" />
                  <span>Nefes</span>
                </span>
                <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${
                      hud.oxygenPercent <= 22
                        ? 'bg-red-500'
                        : hud.oxygenPercent <= 45
                        ? 'bg-amber-400'
                        : 'bg-cyan-400'
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, hud.oxygenPercent))}%` }}
                  />
                </div>
                <span className="font-mono-num text-[11px] text-cyan-200 w-12 text-right">
                  {hud.oxygenPercent}%{hud.isUnderwater ? ` · ${hud.underwaterDepthM}m` : ''}
                </span>
              </div>
            )}

            {hud.alazbullBoostSeconds > 0 && (
              <div className="mt-1.5 px-2.5 py-1 rounded-md bg-gradient-to-r from-red-950/90 to-amber-950/80 border border-amber-500/45 flex items-center justify-between gap-2 text-[11px] font-bold text-amber-300">
                <span className="flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span>ALAZBULL BOOST</span>
                </span>
                <span className="font-mono-num text-white">{hud.alazbullBoostSeconds}sn (+Hız &amp; Stunt)</span>
              </div>
            )}

            <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-zinc-400">
              <div className="flex items-center gap-1.5 min-w-0">
                <span>{t.hud.traffic}</span>
                <button
                  type="button"
                  onClick={() => onToggleRealTimeClock(!hud.realTimeClockSync)}
                  title="Gerçek zamanlı saat senkronunu aç/kapat"
                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold border cursor-pointer ${
                    hud.realTimeClockSync
                      ? 'bg-emerald-950 border-emerald-500/50 text-emerald-300'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-white'
                  }`}
                >
                  {hud.realTimeClockSync ? 'CANLI SAAT' : 'OYUN SAATİ'}
                </button>
              </div>
              <span
                className={`font-mono-num font-semibold truncate ${
                  hud.trafficDensityLabel === 'Yoğun Saat'
                    ? 'text-amber-400'
                    : hud.trafficDensityLabel === 'Sakin'
                    ? 'text-emerald-400'
                    : 'text-sky-400'
                }`}
              >
                {hud.trafficPeriod === 'morning_rush'
                  ? 'Sabah Trafiği'
                  : hud.trafficPeriod === 'evening_rush'
                  ? 'Akşam Trafiği'
                  : hud.trafficPeriod === 'night_calm'
                  ? 'Gece Sakin'
                  : 'Normal Akış'}{' '}
                · {hud.activeTrafficCount}
              </span>
            </div>

            {/* Instant 1-Click Character Switcher (Cem / Leyla / Serdar) */}
            <div className="mt-2 grid grid-cols-3 gap-1">
              {PLAYABLE_CHARACTERS.map((ch) => {
                const active = hud.activeCharacterId === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => onSwitchCharacter(ch.id)}
                    className={`py-1 px-1.5 rounded-md text-[10px] font-bold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500 border-amber-300 text-zinc-950'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    {ch.name}
                  </button>
                );
              })}
            </div>

            {/* Active Character & Equipped Weapon Strip */}
            <button
              onClick={onOpenWeapons}
              className="mt-1.5 w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-500/35 flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Crosshair className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="text-[11px] font-bold text-white truncate">
                  {activeChar.name} · {equippedWeapon.name[language]}
                </span>
              </div>
              <span className="font-mono-num text-[10px] font-bold text-amber-300 shrink-0">
                {equippedWeapon.category === 'melee'
                  ? t.weapons.unlimited
                  : `${hud.equippedWeaponAmmo}`}
              </span>
            </button>

            {(hud.protestActive || hud.concertActive || hud.tornadoActive || hud.tornadoSirenOn || hud.fighterJetsActive) && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {hud.protestActive && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-600/20 border border-red-500/40 text-[10px] font-bold text-red-300">
                    <Megaphone className="w-3 h-3" />
                    PROTESTO AKTİF
                  </span>
                )}
                {hud.concertActive && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-fuchsia-600/20 border border-fuchsia-500/40 text-[10px] font-bold text-fuchsia-300">
                    <Music className="w-3 h-3" />
                    MANİFEST CANLI
                  </span>
                )}
                {(hud.tornadoActive || hud.tornadoSirenOn) && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-600/30 border border-red-400/60 text-[10px] font-bold text-red-200">
                    <Tornado className="w-3 h-3" />
                    {hud.tornadoActive ? 'KASIRGA AKTİF' : 'KASIRGA ALARMI'}
                  </span>
                )}
                {hud.fighterJetsActive && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-600/30 border border-amber-400/60 text-[10px] font-bold text-amber-200">
                    <Plane className="w-3 h-3" />
                    SAVAŞ UÇAKLARI
                  </span>
                )}
              </div>
            )}

            {(hud.mountainWeatherLabel || hud.activeMunicipalEventTitle || hud.activeExpoEventTitle) && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {hud.mountainWeatherLabel && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-900/70 border border-sky-400/50 text-[10px] font-bold text-sky-200">
                    <Mountain className="w-3 h-3 text-sky-300" />
                    {hud.mountainWeatherLabel}
                  </span>
                )}
                {hud.activeMunicipalEventTitle && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-900/70 border border-emerald-400/50 text-[10px] font-bold text-emerald-200">
                    <Calendar className="w-3 h-3 text-emerald-300" />
                    {hud.activeMunicipalEventTitle}
                  </span>
                )}
                {hud.activeExpoEventTitle && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-fuchsia-900/70 border border-fuchsia-400/50 text-[10px] font-bold text-fuchsia-200">
                    <Sparkles className="w-3 h-3 text-fuchsia-300" />
                    {hud.activeExpoEventTitle}
                  </span>
                )}
              </div>
            )}

            {hud.radioStation !== 'Kapalı' && (() => {
              const meta = RADIO_STATIONS_META.find((m) => m.id === hud.radioStation);
              const RadioIcon = getRadioStationIcon(hud.radioStation);
              return (
                <button
                  onClick={onOpenRadio}
                  className="mt-2 w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <RadioIcon className="w-3.5 h-3.5 text-lime-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-white truncate">
                        OlipFM · {hud.radioStation}
                      </div>
                      <div className="text-[10px] text-zinc-400 truncate">
                        {meta ? `${meta.freq} · ${meta.genre}` : 'Yayın Açık'}
                      </div>
                    </div>
                  </div>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[9px] font-bold text-emerald-300 shrink-0">
                    {muted ? 'SESSİZ' : 'YAYINDA'}
                  </span>
                </button>
              );
            })()}
          </div>

          {/* Active City Mission Card */}
          {activeMission && (
            <div className="pointer-events-auto bg-zinc-950/92 border border-amber-500/50 rounded-lg px-3.5 py-2 shadow-lg space-y-0.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-amber-400 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 shrink-0" />
                  <span>{activeMission.title}</span>
                </span>
                <span className="font-mono-num text-lime-400 font-bold">+{activeMission.rewardOli} OLI</span>
              </div>
              <div className="text-[11px] text-zinc-300">
                Hedef: {activeMission.targetBuildingName}
                {missionTargetBuilding && (
                  <span className="font-mono-num text-cyan-400 ml-1.5">
                    ({Math.round(Math.hypot(missionTargetBuilding.entranceX - hud.playerX, missionTargetBuilding.entranceZ - hud.playerZ))}m)
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Covert Syria Tactical Mission Card */}
          {hud.covertMissionActive && (
            <div className="pointer-events-auto bg-zinc-950/95 border border-emerald-500/60 rounded-lg px-3.5 py-2.5 shadow-lg space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                  <span>GİZLİ SURİYE OPERASYONU</span>
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    hud.covertStealthIntact
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-red-500/20 text-red-300 border border-red-500/40'
                  }`}
                >
                  {hud.covertStealthIntact ? 'GİZLİLİK KORUNUYOR' : 'ALARM ÇALDI'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-200">
                <span>
                  {hud.covertExtractionReady
                    ? 'Yeşil Helipad Pistine Dön (X:1625, Z:-620)'
                    : `Kalan Hedef: ${hud.covertTargetsRemaining}/4 — Sessizce Temizle`}
                </span>
                {onAbortCovertMission && (
                  <button
                    onClick={onAbortCovertMission}
                    className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 text-zinc-200 text-[10px] font-semibold cursor-pointer shrink-0"
                  >
                    Üsse Çekil
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Active Raceway Time-Trial Card */}
          {hud.raceActive && (
            <div className="pointer-events-auto bg-zinc-950/92 border border-red-500/70 rounded-lg px-3.5 py-2 shadow-lg space-y-1">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-bold text-red-400 flex items-center gap-1.5">
                  <Flag className="w-3.5 h-3.5 shrink-0" />
                  <span>OLİPRACEWAY TURU</span>
                </span>
                <span className="font-mono-num font-bold text-white">
                  {hud.raceElapsedSec.toFixed(2)} sn
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-300">
                <span>
                  Kontrol: {hud.raceCheckpointIndex + 1}/{hud.raceTotalCheckpoints}
                  {hud.raceBestSec !== null && ` · Rekor: ${hud.raceBestSec.toFixed(2)}s`}
                </span>
                <button
                  onClick={onStopRace}
                  className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] cursor-pointer"
                >
                  Bitir [R]
                </button>
              </div>
            </div>
          )}

          {/* Active OlipTaksi Passenger Job Card */}
          {hud.taxiActive && (
            <div className="pointer-events-auto bg-zinc-950/92 border border-yellow-500/70 rounded-lg px-3.5 py-2 shadow-lg space-y-1">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-bold text-yellow-400 flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5 shrink-0" />
                  <span>{hud.taxiStage === 'pickup' ? 'TAKSİ · YOLCU AL' : 'TAKSİ · YOLCU BIRAK'}</span>
                </span>
                {hud.taxiRewardOli > 0 && (
                  <span className="font-mono-num font-bold text-lime-400">+{hud.taxiRewardOli} OLI</span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-300">
                <span className="truncate">
                  {hud.taxiTargetName}
                  {hud.taxiTargetX !== null && hud.taxiTargetZ !== null && (
                    <span className="font-mono-num text-yellow-300 ml-1">
                      ({Math.round(Math.hypot(hud.taxiTargetX - hud.playerX, hud.taxiTargetZ - hud.playerZ))}m)
                    </span>
                  )}
                </span>
                <button
                  onClick={onToggleTaxiJob}
                  className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] shrink-0 cursor-pointer"
                >
                  İptal [R]
                </button>
              </div>
            </div>
          )}

          {/* Active Aloto Bus Driver Route Card */}
          {hud.busJobActive && (
            <div className="pointer-events-auto bg-zinc-950/92 border border-emerald-500/70 rounded-lg px-3.5 py-2 shadow-lg space-y-1">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                  <Bus className="w-3.5 h-3.5 shrink-0" />
                  <span>ALOTO OTOBÜS SEFERİ ({hud.busStopIndex + 1}/{hud.busTotalStops})</span>
                </span>
                <span className="font-mono-num font-bold text-lime-400">+12 OLI / Durak</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-300">
                <span className="truncate">
                  {hud.busTargetName}
                  {hud.busTargetX !== null && hud.busTargetZ !== null && (
                    <span className="font-mono-num text-emerald-300 ml-1">
                      ({Math.round(Math.hypot(hud.busTargetX - hud.playerX, hud.busTargetZ - hud.playerZ))}m)
                    </span>
                  )}
                </span>
                <button
                  onClick={onToggleBusJob}
                  className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] shrink-0 cursor-pointer"
                >
                  İptal [R]
                </button>
              </div>
            </div>
          )}

          {/* Active OlipCargo Delivery Job Card */}
          {hud.cargoJobActive && (
            <div className="pointer-events-auto bg-zinc-950/92 border border-amber-500/70 rounded-lg px-3.5 py-2 shadow-lg space-y-1">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-bold text-amber-400 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 shrink-0" />
                  <span>OLİPCARGO DAĞITIMI</span>
                </span>
                <span className="font-mono-num font-bold text-lime-400">+{hud.cargoRewardOli} OLI</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-300">
                <span className="truncate">
                  {hud.cargoTargetName}
                  {hud.cargoTargetX !== null && hud.cargoTargetZ !== null && (
                    <span className="font-mono-num text-amber-300 ml-1">
                      ({Math.round(Math.hypot(hud.cargoTargetX - hud.playerX, hud.cargoTargetZ - hud.playerZ))}m)
                    </span>
                  )}
                </span>
                <button
                  onClick={onToggleCargoJob}
                  className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] shrink-0 cursor-pointer"
                >
                  İptal [R]
                </button>
              </div>
            </div>
          )}

          {/* Active OlipMarin Sea Route Card */}
          {hud.marineJobActive && (
            <div className="pointer-events-auto bg-zinc-950/92 border border-cyan-500/70 rounded-lg px-3.5 py-2 shadow-lg space-y-1">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-bold text-cyan-400 flex items-center gap-1.5">
                  <Anchor className="w-3.5 h-3.5 shrink-0" />
                  <span>OLİPMARİN DENİZ SEFERİ</span>
                </span>
                <span className="font-mono-num font-bold text-lime-400">+{hud.marineRewardOli} OLI</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-300">
                <span className="truncate">
                  {hud.marineTargetName}
                  {hud.marineTargetX !== null && hud.marineTargetZ !== null && (
                    <span className="font-mono-num text-cyan-300 ml-1">
                      ({Math.round(Math.hypot(hud.marineTargetX - hud.playerX, hud.marineTargetZ - hud.playerZ))}m)
                    </span>
                  )}
                </span>
                <button
                  onClick={onToggleMarineJob}
                  className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] shrink-0 cursor-pointer"
                >
                  İptal [R]
                </button>
              </div>
            </div>
          )}

          {/* Incoming OlipPhone Call Card */}
          {incomingCall && (
            <div className="pointer-events-auto bg-zinc-950/95 border border-sky-500/60 rounded-xl p-3.5 shadow-2xl space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <PhoneIncoming className="w-4 h-4 text-sky-400 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-white">{incomingCall.callerName}</div>
                    <div className="text-[11px] text-sky-400">{incomingCall.callerRole} · OlipTel 5G</div>
                  </div>
                </div>
                <button
                  onClick={onDeclineCall}
                  aria-label="Aramayı kapat"
                  className="p-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white cursor-pointer"
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                </button>
              </div>

              {!callAnswered ? (
                <div className="flex gap-2">
                  <button
                    onClick={onAnswerCall}
                    className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Yanıtla
                  </button>
                  <button
                    onClick={onDeclineCall}
                    className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs cursor-pointer"
                  >
                    Reddet
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-zinc-200 leading-relaxed bg-zinc-900 p-2.5 rounded-lg border border-zinc-800">
                    “{incomingCall.line}”
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {incomingCall.options.map((opt, idx) => (
                      <button
                        key={idx}
                        onClick={() => onSelectCallOption(idx)}
                        className="w-full text-left px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-lime-600 hover:text-zinc-950 text-zinc-100 text-xs font-medium transition-colors cursor-pointer"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Top-Right: Economy + Wanted Stars + Radar Minimap */}
        <div className="flex items-start gap-3">
          <div className="flex flex-col items-end gap-2">
            <div className="pointer-events-auto bg-zinc-950/90 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-right shadow-lg space-y-1">
              <div className="font-mono-num text-lg font-bold text-lime-400 leading-tight">
                {account.walletOli.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} OLI
              </div>
              <div className="font-mono-num text-xs text-zinc-400">
                Banka: {account.bankOli.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} OLI · ${(account.walletOli * 12).toLocaleString('tr-TR', { maximumFractionDigits: 0 })}
              </div>
              {account.loanDebtOli > 0 && (
                <div className="font-mono-num text-[11px] font-semibold text-red-400">
                  Kredi Borcu: {account.loanDebtOli.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} OLI
                </div>
              )}
              <div className="flex items-center justify-end gap-2 pt-0.5">
                <span
                  title="Olipli ve adalardaki gizli Altın OLI Sikkeleri (+15 OLI)"
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-[10px] font-bold text-amber-300 font-mono-num"
                >
                  <Coins className="w-3 h-3 text-amber-400" />
                  {hud.goldenCoinsCollected}/{hud.goldenCoinsTotal}
                </span>
                <span
                  title="Olipstan genelindeki Gizli Yeşil Kurdeleler"
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/45 text-[10px] font-bold text-emerald-300 font-mono-num"
                >
                  <Sparkles className="w-3 h-3 text-emerald-400" />
                  {hud.discoveredRibbonsCount}/{hud.totalRibbonsCount || 24}
                </span>
                <span className="text-[11px] text-zinc-500">
                  {account.olipPhoneTier}
                </span>
                <button
                  onClick={onOpenWallet}
                  className="px-2.5 py-1 rounded-md bg-lime-600 hover:bg-lime-500 text-zinc-950 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Wallet className="w-3 h-3" />
                  <span>Cüzdan [M]</span>
                </button>
              </div>
            </div>

            {/* OlipPolice Wanted Level Panel */}
            {hud.wantedLevel > 0 && (
              <div className="pointer-events-auto bg-zinc-950/92 border border-red-500/70 rounded-lg px-3.5 py-2 text-right shadow-lg max-w-xs">
                <div className="flex items-center justify-end gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                  <span className="text-xs font-bold text-red-400 mr-1">OLİPPOLICE</span>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= hud.wantedLevel ? 'text-amber-400 fill-amber-400' : 'text-zinc-700'
                      }`}
                    />
                  ))}
                </div>
                <div className="text-[11px] text-zinc-300 mt-1">
                  {hud.wantedReason || 'Asayiş İhlali'} · {hud.policePursuing} ekip takipte
                </div>
                {hud.escapeProgress > 0 && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="text-[10px] text-sky-400">İz kaybettirme</span>
                    <div className="flex-1 h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-sky-400 transition-all duration-200"
                        style={{ width: `${hud.escapeProgress}%` }}
                      />
                    </div>
                  </div>
                )}
                {hud.isHiding && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="text-[10px] text-emerald-300 shrink-0">
                      Saklanılıyor · Azalıyor (%{hud.wantedDecayProgress})
                    </span>
                    <div className="flex-1 h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-400 transition-all duration-200"
                        style={{ width: `${hud.wantedDecayProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Compact Radar Minimap with Stylish Double-Framed Bezel & Corner Brackets */}
          <button
            type="button"
            onClick={onOpenMap}
            title="Tam Olipli Haritasını Aç [Z]"
            className="relative pointer-events-auto hidden sm:flex flex-col items-center bg-zinc-950/95 border-2 border-amber-500/70 hover:border-amber-300 ring-1 ring-amber-400/25 rounded-xl p-2 shadow-2xl cursor-pointer transition-colors"
          >
            {/* Corner Accent Brackets */}
            <span className="pointer-events-none absolute -top-0.5 -left-0.5 w-3 h-3 border-t-2 border-l-2 border-amber-300 rounded-tl-xl" />
            <span className="pointer-events-none absolute -top-0.5 -right-0.5 w-3 h-3 border-t-2 border-r-2 border-amber-300 rounded-tr-xl" />
            <span className="pointer-events-none absolute -bottom-0.5 -left-0.5 w-3 h-3 border-b-2 border-l-2 border-amber-300 rounded-bl-xl" />
            <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 w-3 h-3 border-b-2 border-r-2 border-amber-300 rounded-br-xl" />

            <div className="rounded-lg overflow-hidden border border-zinc-700/90 ring-1 ring-black/60 shadow-inner bg-zinc-900">
              <svg
                width={radarSize}
                height={radarSize}
                viewBox={`0 0 ${radarSize} ${radarSize}`}
                className="block"
              >
                {(() => {
                  const seaTop = toRadar(0, 445).y;
                  const isl = toRadar(-140, 680);
                  const islR = (48 / radarRange) * (radarSize / 2);
                  const fijiMain = toRadar(320, 720);
                  const fijiMainR = (52 / radarRange) * (radarSize / 2);
                  const fijiEast = toRadar(412, 762);
                  const fijiEastR = (24 / radarRange) * (radarSize / 2);
                  return (
                    <>
                      {seaTop < radarSize && (
                        <rect
                          x={0}
                          y={Math.max(0, seaTop)}
                          width={radarSize}
                          height={radarSize}
                          fill="#0c4a6e"
                          opacity="0.72"
                        />
                      )}
                      <circle cx={isl.x} cy={isl.y} r={islR} fill="#4d7c0f" stroke="#fde68a" strokeWidth="1.5" />
                      <circle cx={fijiMain.x} cy={fijiMain.y} r={fijiMainR} fill="#16a34a" stroke="#fde68a" strokeWidth="1.5" />
                      <circle cx={fijiEast.x} cy={fijiEast.y} r={fijiEastR} fill="#22c55e" stroke="#fde68a" strokeWidth="1.2" />
                    </>
                  );
                })()}
                {ROAD_COORDS.map((rc) => {
                  const pX = toRadar(rc, hud.playerZ);
                  const pZ = toRadar(hud.playerX, rc);
                  return (
                    <g key={rc}>
                      <line x1={pX.x} y1={0} x2={pX.x} y2={radarSize} stroke="#3f3f46" strokeWidth="2.5" />
                      <line x1={0} y1={pZ.y} x2={radarSize} y2={pZ.y} stroke="#3f3f46" strokeWidth="2.5" />
                    </g>
                  );
                })}

                {LANDMARKS.map((lm) => {
                  const pt = toRadar(lm.x, lm.z);
                  if (pt.x < -6 || pt.x > radarSize + 6 || pt.y < -6 || pt.y > radarSize + 6) return null;
                  const fill =
                    lm.id === 'madasco_rest'
                      ? '#ef4444'
                      : lm.category === 'government'
                      ? '#84cc16'
                      : lm.category === 'airport' || lm.category === 'spaceport'
                      ? '#38bdf8'
                      : lm.category === 'bank'
                      ? '#facc15'
                      : lm.category === 'embassy'
                      ? '#fb923c'
                    : lm.category === 'secret'
                    ? '#ef4444'
                    : lm.category === 'concert'
                    ? '#e879f9'
                    : lm.category === 'lunapark'
                    ? '#facc15'
                    : lm.category === 'garage' || lm.category === 'gas_station'
                    ? '#f97316'
                    : lm.category === 'bus_stop'
                    ? '#10b981'
                    : lm.category === 'raceway'
                    ? '#ef4444'
                    : lm.category === 'media_hq'
                    ? '#f43f5e'
                    : lm.category === 'metro'
                    ? '#06b6d4'
                    : lm.category === 'parking'
                    ? '#3b82f6'
                    : lm.category === 'museum'
                    ? '#f59e0b'
                    : lm.category === 'cld_restaurant' || lm.category === 'cld_prayer'
                    ? '#10b981'
                    : lm.category === 'port' || lm.category === 'transit'
                    ? '#0ea5e9'
                    : lm.category === 'culture'
                    ? '#a78bfa'
                    : lm.category === 'aquapark' || lm.category === 'water_market'
                    ? '#22d3ee'
                    : lm.category === 'university'
                    ? '#a3e635'
                    : lm.category === 'beach'
                    ? '#38bdf8'
                    : lm.category === 'market'
                    ? '#fb923c'
                    : lm.category === 'historic'
                    ? '#d97706'
                    : lm.category === 'island'
                    ? '#22d3ee'
                    : lm.category === 'family_home' || lm.category === 'friend_home' || lm.category === 'property'
                    ? '#34d399'
                    : '#e4e4e7';
                return lm.category === 'metro' ? (
                  <rect
                    key={lm.id}
                    x={pt.x - 3}
                    y={pt.y - 3}
                    width="6"
                    height="6"
                    rx="1.2"
                    fill="#06b6d4"
                    stroke="#ffffff"
                    strokeWidth="0.9"
                  />
                ) : (
                  <circle key={lm.id} cx={pt.x} cy={pt.y} r="2.7" fill={fill} />
                );
              })}

              {hud.raceActive && hud.raceTargetX !== null && hud.raceTargetZ !== null && (() => {
                const rt = toRadar(hud.raceTargetX, hud.raceTargetZ);
                return (
                  <circle cx={Math.max(6, Math.min(radarSize - 6, rt.x))} cy={Math.max(6, Math.min(radarSize - 6, rt.y))} r="4.5" fill="none" stroke="#ef4444" strokeWidth="2.2" />
                );
              })()}

              {hud.taxiActive && hud.taxiTargetX !== null && hud.taxiTargetZ !== null && (() => {
                const tt = toRadar(hud.taxiTargetX, hud.taxiTargetZ);
                return (
                  <circle cx={Math.max(6, Math.min(radarSize - 6, tt.x))} cy={Math.max(6, Math.min(radarSize - 6, tt.y))} r="4.5" fill="none" stroke="#facc15" strokeWidth="2.2" />
                );
              })()}

              {hud.busJobActive && hud.busTargetX !== null && hud.busTargetZ !== null && (() => {
                const bt = toRadar(hud.busTargetX, hud.busTargetZ);
                return (
                  <circle cx={Math.max(6, Math.min(radarSize - 6, bt.x))} cy={Math.max(6, Math.min(radarSize - 6, bt.y))} r="4.5" fill="none" stroke="#10b981" strokeWidth="2.2" />
                );
              })()}

              {hud.cargoJobActive && hud.cargoTargetX !== null && hud.cargoTargetZ !== null && (() => {
                const ct = toRadar(hud.cargoTargetX, hud.cargoTargetZ);
                return (
                  <circle cx={Math.max(6, Math.min(radarSize - 6, ct.x))} cy={Math.max(6, Math.min(radarSize - 6, ct.y))} r="4.5" fill="none" stroke="#f59e0b" strokeWidth="2.2" />
                );
              })()}

              {hud.marineJobActive && hud.marineTargetX !== null && hud.marineTargetZ !== null && (() => {
                const mt = toRadar(hud.marineTargetX, hud.marineTargetZ);
                return (
                  <circle cx={Math.max(6, Math.min(radarSize - 6, mt.x))} cy={Math.max(6, Math.min(radarSize - 6, mt.y))} r="4.8" fill="none" stroke="#22d3ee" strokeWidth="2.2" />
                );
              })()}

              {hud.tornadoActive && hud.tornadoX !== null && hud.tornadoZ !== null && (() => {
                const tt = toRadar(hud.tornadoX, hud.tornadoZ);
                const cx = Math.max(6, Math.min(radarSize - 6, tt.x));
                const cy = Math.max(6, Math.min(radarSize - 6, tt.y));
                return (
                  <g>
                    <circle cx={cx} cy={cy} r="6.5" fill="#ef4444" fillOpacity="0.25" stroke="#ef4444" strokeWidth="1.6" />
                    <circle cx={cx} cy={cy} r="2.8" fill="none" stroke="#facc15" strokeWidth="1.4" />
                  </g>
                );
              })()}

              {gpsTarget && (() => {
                const gt = toRadar(gpsTarget.entranceX, gpsTarget.entranceZ);
                const clampedX = Math.max(6, Math.min(radarSize - 6, gt.x));
                const clampedY = Math.max(6, Math.min(radarSize - 6, gt.y));
                return (
                  <circle
                    cx={clampedX}
                    cy={clampedY}
                    r="4.5"
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="2"
                  />
                );
              })()}

              <g
                transform={`translate(${radarSize / 2}, ${radarSize / 2}) rotate(${
                  (-hud.playerHeading * 180) / Math.PI
                })`}
              >
                <polygon points="0,-6 4.5,5 0,2.5 -4.5,5" fill="#a3e635" />
              </g>
            </svg>
            </div>
            <span className="mt-1.5 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-[10px] font-bold tracking-wider text-amber-300 uppercase">
              Olipli Harita [Z]
            </span>
          </button>
        </div>
      </div>

      {/* CENTER EVENTS / TOAST / FLIGHT BANNER */}
      <div className="flex flex-col items-center gap-2">
        {/* 7 Mart 21:15 Anma Günü Solemn Trilingual Banner */}
        {hud.memorialActive && (
          <div className="pointer-events-auto bg-zinc-950/95 border border-amber-400/70 rounded-xl px-6 py-3.5 text-center shadow-2xl max-w-xl">
            <div className="flex items-center justify-center gap-2 text-xs font-mono-num font-bold text-amber-300 mb-1.5">
              <Clock className="w-4 h-4" />
              <span>21:15 · {hud.memorialSecondsLeft}s</span>
            </div>
            <div dir="rtl" lang="ar" className="text-sm font-bold text-amber-200">
              {MEMORIAL_TEXT.bannerTitle.ar}
            </div>
            <div className="font-display text-base font-bold text-white mt-0.5">
              {MEMORIAL_TEXT.bannerTitle.tr}
            </div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
              {MEMORIAL_TEXT.bannerTitle.en}
            </div>
            <div className="mt-2 pt-2 border-t border-zinc-800 space-y-0.5 text-[11px]">
              <div dir="rtl" lang="ar" className="text-amber-100/90">{MEMORIAL_TEXT.screenBody.ar}</div>
              <div className="text-zinc-300">{MEMORIAL_TEXT.screenBody.tr}</div>
              <div className="text-sky-300/80">{MEMORIAL_TEXT.screenBody.en}</div>
            </div>
            <button
              onClick={onStandInTribute}
              className="mt-2.5 px-4 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-bold cursor-pointer"
            >
              Saygı Duruşunda Dur / Stand in Tribute
            </button>
          </div>
        )}

        {/* Fighter Jets & Air-Raid Siren Trilingual Alert Banner */}
        {hud.fighterJetsActive && !hud.memorialActive && (
          <div className="bg-zinc-950/95 border border-amber-500/80 rounded-xl px-5 py-2.5 text-center shadow-2xl max-w-lg">
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-amber-300 mb-0.5">
              <Plane className="w-4 h-4 text-red-400" />
              <span>OLİPSTAN HAVA SAVUNMA &amp; SAVAŞ UÇAKLARI</span>
            </div>
            <div dir="rtl" lang="ar" className="text-xs font-bold text-amber-200">
              {FIGHTER_JET_ALERT_TEXT.title.ar}
            </div>
            <div className="text-xs font-extrabold text-white">
              {FIGHTER_JET_ALERT_TEXT.title.tr}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">
              {FIGHTER_JET_ALERT_TEXT.title.en}
            </div>
          </div>
        )}

        {/* Tornado & Civil-Defense Siren Trilingual Alert Banner */}
        {(hud.tornadoActive || hud.tornadoSirenOn) && !hud.memorialActive && (
          <div className="bg-red-950/95 border border-red-500/80 rounded-xl px-5 py-2.5 text-center shadow-2xl max-w-lg">
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-red-300 mb-0.5">
              <Tornado className="w-4 h-4 text-amber-300" />
              <span>OLİPSTAN METEOROLOJİ &amp; ACİL UYARI</span>
            </div>
            <div dir="rtl" lang="ar" className="text-xs font-bold text-amber-200">
              {TORNADO_ALERT_TEXT.title.ar}
            </div>
            <div className="text-xs font-extrabold text-white">
              {TORNADO_ALERT_TEXT.title.tr}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">
              {TORNADO_ALERT_TEXT.title.en}
            </div>
          </div>
        )}

        {/* 22 Mayıs Cumhuriyet Bayramı Celebratory Banner */}
        {hud.republicDayActive && !hud.memorialActive && (
          <div className="bg-lime-950/90 border border-lime-400/70 rounded-xl px-5 py-2 text-center shadow-xl">
            <div dir="rtl" lang="ar" className="text-xs font-bold text-amber-300">
              {REPUBLIC_DAY_TEXT.bannerTitle.ar}
            </div>
            <div className="text-xs font-bold text-white">
              {REPUBLIC_DAY_TEXT.bannerTitle.tr}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">
              {REPUBLIC_DAY_TEXT.bannerTitle.en}
            </div>
          </div>
        )}

        {/* 911 Live Breaking News TV Broadcast Banner */}
        {breakingBroadcast && !hud.memorialActive && (
          <div className="pointer-events-auto bg-zinc-950/96 border-2 border-red-500 rounded-xl px-4 py-3 shadow-2xl max-w-xl w-full">
            <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-red-500/30">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-black tracking-wider uppercase flex items-center gap-1">
                  <Siren className="w-3 h-3" />
                  <span>{breakingBroadcast.code}</span>
                </span>
                <span className="font-display text-xs font-bold text-red-300 uppercase">
                  OLİPSTANNEWS CANLI TV · {breakingBroadcast.district}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono-num text-[11px] text-zinc-400">{breakingBroadcast.timestamp}</span>
                {onDismissBreakingBroadcast && (
                  <button
                    onClick={onDismissBreakingBroadcast}
                    className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] font-bold cursor-pointer"
                  >
                    Kapat
                  </button>
                )}
              </div>
            </div>
            <div className="mt-2">
              <div className="font-display text-sm sm:text-base font-extrabold text-white leading-snug">
                {breakingBroadcast.title}
              </div>
              <div className="text-xs text-zinc-300 mt-0.5 leading-relaxed">{breakingBroadcast.subtitle}</div>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-800">
              <div className="text-[11px] font-semibold text-amber-300">
                Olipİtfaiye 110 • OlipAmbulans 112 • OlipPolice Bölgede
              </div>
              <button
                onClick={onOpenTv}
                className="px-2.5 py-1 rounded-md bg-red-600 hover:bg-red-500 text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Tv className="w-3.5 h-3.5" />
                <span>OlipTV Canlı İzle</span>
              </button>
            </div>
          </div>
        )}

        {/* Aircraft Crashing / Emergency Eject Banner */}
        {hud.isAircraftCrashing && (
          <div className="pointer-events-auto bg-red-950/95 border-2 border-orange-500 rounded-xl px-5 py-2.5 text-center shadow-2xl flex flex-wrap items-center justify-center gap-3">
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-200">
              <Flame className="w-4 h-4 text-orange-400" />
              <span>MOTOR ARIZASI! HAVA ARACI DÜŞÜYOR ({hud.playerY}m)</span>
            </div>
            {onEmergencyEject && (
              <button
                onClick={onEmergencyEject}
                className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black cursor-pointer"
              >
                [X] PARAŞÜTLE ATLA
              </button>
            )}
          </div>
        )}

        {/* Cockpit Terrain / Building Proximity Warning */}
        {hud.terrainWarning && !hud.isAircraftCrashing && (
          <div className="bg-amber-950/95 border border-amber-400 rounded-lg px-4 py-1.5 text-xs font-bold text-amber-200 flex items-center gap-2 shadow-xl">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>ÇARPIŞMA / ALÇAK İRTİFA UYARISI! Tırman [Space]</span>
          </div>
        )}

        {/* Parachute Glide Status */}
        {hud.isParachuting && (
          <div className="bg-sky-950/95 border border-sky-400/70 rounded-lg px-4 py-1.5 text-xs font-bold text-sky-200 flex items-center gap-2 shadow-xl">
            <Wind className="w-4 h-4 text-sky-300" />
            <span>Paraşüt Açık · Güvenli Süzülme ({hud.playerY}m) · [W/A/S/D] Yönlendir</span>
          </div>
        )}

        {/* Federal Prison Courtyard Status & Action Bar */}
        {hud.inPrison && (
          <div className="pointer-events-auto bg-zinc-950/96 border-2 border-red-500/80 rounded-xl px-5 py-3 text-center shadow-2xl max-w-xl space-y-2">
            <div className="flex items-center justify-center gap-2 text-xs font-extrabold text-red-400 uppercase tracking-wider">
              <Lock className="w-4 h-4" />
              <span>OLİPSTAN FEDERAL CEZAEVİ · AVLU</span>
              <span className="font-mono-num text-amber-300">· {hud.prisonSecondsLeft} sn</span>
            </div>
            {hud.prisonReason && (
              <div className="text-[11px] text-zinc-300">Gerekçe: {hud.prisonReason}</div>
            )}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
              <button
                onClick={onPayPrisonBail}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold cursor-pointer"
              >
                Kefalet Öde ({hud.prisonBailOli} OLI)
              </button>
              <button
                onClick={onPrisonExercise}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
              >
                Avluda Spor Yap (-6 sn)
              </button>
              <button
                onClick={onPrisonBreak}
                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
              >
                Tünelden Kaç (+4★)
              </button>
            </div>
          </div>
        )}

        {/* EVERTON Olipstan Space Rocket Countdown / Altitude / Pilot Telemetry Banner */}
        {(hud.rocketCountdown > 0 || hud.rocketLaunched || hud.isRocket) && (
          <div className="bg-sky-950/95 border border-sky-400/75 rounded-xl px-5 py-2 text-center shadow-xl flex flex-wrap items-center justify-center gap-2.5">
            <Rocket className="w-4 h-4 text-sky-300" />
            <span className="text-xs font-extrabold text-white tracking-wide">
              {hud.isRocket
                ? `${
                    hud.playerY >= 190
                      ? 'YÖRÜNGE UZAYI'
                      : hud.playerY >= 80
                      ? 'STRATOSFER'
                      : 'ATMOSFER'
                  } · İRTİFA: ${hud.playerY}m${
                    hud.rocketMissionDone
                      ? ' · ✓ OlipSat-1 Tamam'
                      : hud.orbitalTargetDist !== null
                      ? ` · OlipSat-1 Hedef: ${hud.orbitalTargetDist}m`
                      : ''
                  }`
                : hud.rocketCountdown > 0
                ? `EVERTON OLİPSTAN SPACE ROKETİ · GERİ SAYIM: T-${hud.rocketCountdown} sn`
                : `OLİPSTAN SPACE ROKETİ YÜKSELİYOR · İRTİFA: ${hud.rocketAltitude}m`}
            </span>
          </div>
        )}

        {hud.isFlying && (
          <div className="bg-zinc-950/90 border border-sky-500/50 rounded-lg px-5 py-2.5 text-center shadow-xl">
            <div className="text-xs text-sky-400 font-medium">OLİPSTAN AIR UÇUŞU</div>
            <div className="font-display text-lg font-bold text-white">
              Varış: {hud.flightDestination}
            </div>
          </div>
        )}

        {/* Active Teleferik Cable Car Riding HUD */}
        {hud.onCableCar && !hud.isFlying && (
          <div className="pointer-events-auto bg-zinc-950/95 border border-purple-400/70 rounded-xl px-5 py-2.5 text-center shadow-2xl flex flex-wrap items-center justify-center gap-3 max-w-xl">
            <div className="flex items-center gap-2 text-xs font-extrabold text-purple-300">
              <Mountain className="w-4 h-4 text-purple-300" />
              <span>{hud.cableCarLineLabel || 'OLİPSTAN TELEFERİK'}</span>
            </div>
            <span className="font-mono-num text-xs font-bold text-white">
              İrtifa: {hud.cableCarAltitudeM}m
            </span>
            {hud.cableCarStationLabel && (
              <span className="text-xs text-zinc-300">{hud.cableCarStationLabel}</span>
            )}
            {hud.cableCarNearExitStation && onExitCableCar && (
              <button
                onClick={onExitCableCar}
                className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-extrabold cursor-pointer"
              >
                İstasyonda İn [E]
              </button>
            )}
          </div>
        )}

        {/* Secret Green Ribbon Discovery Thank-You Celebration Card */}
        {discoveredRibbonSpot && !hud.isFlying && (
          <div className="pointer-events-auto bg-zinc-950/96 border-2 border-emerald-400 rounded-xl px-5 py-3.5 shadow-2xl max-w-lg w-full">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>GİZLİ YEŞİL KURDELE · {discoveredRibbonSpot.hint}</span>
              </div>
              {onDismissRibbonSpot && (
                <button
                  onClick={onDismissRibbonSpot}
                  aria-label="Kutlama mesajını kapat"
                  className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="mt-1.5 font-display text-sm sm:text-base font-extrabold text-white">
              {discoveredRibbonSpot.locationName}
            </div>
            <p className="mt-1 text-xs text-emerald-100 leading-relaxed">
              {discoveredRibbonSpot.message}
            </p>
            <div className="mt-2 pt-2 border-t border-emerald-500/25 flex items-center justify-between text-[11px] font-semibold text-emerald-300">
              <span>Olipstan Keşif Koleksiyonu</span>
              <span className="font-mono-num">
                {hud.discoveredRibbonsCount}/{hud.totalRibbonsCount || 24} Yeşil Kurdele
              </span>
            </div>
          </div>
        )}
        {/* EDS Speed Camera Radar Flash Alert */}
        {hud.speedCameraFlashMsg && !hud.isFlying && (
          <div className="bg-amber-950/95 border border-amber-400 rounded-lg px-4 py-1.5 text-xs font-extrabold text-amber-200 flex items-center gap-2 shadow-xl">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>{hud.speedCameraFlashMsg}</span>
          </div>
        )}
        {toast && !hud.isFlying && (
          <div className="bg-zinc-950/90 border border-lime-500/40 rounded-lg px-4 py-1.5 text-xs font-medium text-white shadow-lg">
            {toast}
          </div>
        )}
      </div>

      {/* BOTTOM PROMPTS + SUBTITLE BAR + COLLAPSIBLE CONTROL DOCK */}
      <div className="flex flex-col items-center gap-2">
        {hud.activeSubtitle && !hud.isFlying && (
          <div className="bg-zinc-950/92 border border-amber-500/40 rounded-lg px-4 py-1.5 text-xs font-medium text-amber-100 shadow-lg max-w-xl text-center">
            {hud.activeSubtitle}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-center gap-2 pointer-events-auto">
          {hud.nearestDirectionSign && !hud.inInterior && !hud.isFlying && (
            <div className="bg-emerald-950/90 border border-emerald-500/45 rounded-lg px-3 py-1 text-[11px] font-bold text-emerald-200 tracking-wide">
              {hud.nearestDirectionSign}
            </div>
          )}
          {gpsTarget && !hud.inInterior && (
            <div className="bg-zinc-950/90 border border-cyan-500/40 rounded-lg px-3 py-1.5 text-xs text-cyan-300 flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5" />
              <span>Rota: {gpsTarget.name}</span>
              <span className="font-mono-num text-zinc-400">
                ({Math.round(Math.hypot(gpsTarget.entranceX - hud.playerX, gpsTarget.entranceZ - hud.playerZ))}m)
              </span>
            </div>
          )}

          {hud.inVehicle &&
            hud.vehicleCluster &&
            !hud.isAirplane &&
            !hud.isHelicopter &&
            !hud.isRocket && (
              <VehicleDashboard
                cluster={hud.vehicleCluster}
                vehicleName={hud.vehicleName || 'Olipstan Aracı'}
                speedKmh={hud.speedKmh}
                fuelPercent={hud.fuelPercent}
                hasTurbo={hud.hasTurbo}
                turboActive={hud.turboActive}
                isMissileVehicle={hud.isMissileVehicle}
                vehicleMissiles={hud.vehicleMissiles}
                onToggleLeftSignal={onToggleLeftSignal}
                onToggleRightSignal={onToggleRightSignal}
                onToggleHazard={onToggleHazard}
                onCycleBeam={onCycleBeam}
                onToggleFog={onToggleFogLights}
                onToggleWipers={onToggleWipers}
                onToggleSeatbelt={onToggleSeatbelt}
              />
            )}

          {hud.inVehicle && (hud.isAirplane || hud.isHelicopter || hud.isRocket || !hud.vehicleCluster) && (
            <div
              className={`bg-zinc-950/90 border rounded-lg px-4 py-1.5 flex items-center gap-3 ${
                hud.fuelPercent <= 0
                  ? 'border-orange-500'
                  : hud.isRocket
                  ? 'border-sky-400/80'
                  : hud.turboActive
                  ? 'border-lime-400'
                  : !hud.isWatercraft && !hud.isAirplane && !hud.isHelicopter && hud.speedKmh > 85
                  ? 'border-red-500'
                  : hud.isWatercraft
                  ? 'border-cyan-500/70'
                  : 'border-zinc-700'
              }`}
            >
              <span className="text-xs font-medium text-zinc-300">{hud.vehicleName}</span>
              <span
                className={`font-mono-num text-lg font-bold ${
                  hud.isRocket
                    ? 'text-sky-300'
                    : !hud.isWatercraft && !hud.isAirplane && !hud.isHelicopter && hud.speedKmh > 85
                    ? 'text-red-400'
                    : hud.isWatercraft
                    ? 'text-cyan-400'
                    : 'text-amber-400'
                }`}
              >
                {hud.speedKmh} <span className="text-xs font-normal text-zinc-400">km/s</span>
              </span>
              <div className="flex items-center gap-1.5 pl-1 border-l border-zinc-800">
                <Fuel
                  className={`w-3.5 h-3.5 ${
                    hud.fuelPercent <= 15
                      ? 'text-red-400'
                      : hud.fuelPercent <= 35
                      ? 'text-orange-400'
                      : 'text-emerald-400'
                  }`}
                />
                <div className="w-12 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      hud.fuelPercent <= 15
                        ? 'bg-red-500'
                        : hud.fuelPercent <= 35
                        ? 'bg-orange-400'
                        : 'bg-emerald-400'
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, hud.fuelPercent))}%` }}
                  />
                </div>
                <span className="font-mono-num text-[11px] text-zinc-300">{hud.fuelPercent}%</span>
              </div>
              {hud.hasTurbo && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    hud.turboActive
                      ? 'bg-lime-500 text-zinc-950'
                      : 'bg-zinc-800 text-lime-400'
                  }`}
                >
                  {hud.turboActive ? 'TURBO AKTİF' : '[Shift] Turbo'}
                </span>
              )}
              {hud.isMissileVehicle && (
                <span className="px-2 py-0.5 rounded bg-red-600/25 border border-red-500/60 font-mono-num text-[11px] font-bold text-red-300 flex items-center gap-1">
                  <Rocket className="w-3 h-3 text-red-400" />
                  <span>Füze: {hud.vehicleMissiles}/12</span>
                </span>
              )}
              <span className="text-[11px] text-zinc-500 hidden md:inline">
                {hud.isRocket
                  ? `İrtifa: ${hud.playerY}m · [Space] İtici [W/A/S/D] Uçuş [Shift] İyon Turbo [C] İniş [X] Paraşüt`
                  : hud.isAirplane
                  ? `İrtifa: ${hud.playerY}m · [W]+[Space] Kalkış/Tırman [C] Dalış [X] Paraşüt`
                  : hud.isHelicopter
                  ? `İrtifa: ${hud.playerY}m · [Space] Yüksel [C] Alçal [X] Paraşüt`
                  : hud.isMissileVehicle
                  ? 'DOÇMAN Füze Sistemi · [X / Sol Tık] Füze Ateşle · Sınır: 85'
                  : hud.isWatercraft
                  ? 'OlipMarin Açık Deniz · Hız Sınırı Yok'
                  : 'Sınır: 85'}
              </span>
            </div>
          )}

          {hud.inVehicle && hud.isMissileVehicle && !hud.inInterior && onFireMissile && (
            <button
              onClick={onFireMissile}
              className="bg-red-600 hover:bg-red-500 text-white rounded-lg px-3.5 py-1.5 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-lg"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>[X / Tık] Füze Ateşle ({hud.vehicleMissiles})</span>
            </button>
          )}

          {(hud.isAirplane || hud.isHelicopter || hud.isRocket) && hud.playerY > 4 && !hud.inInterior && onEmergencyEject && (
            <button
              onClick={onEmergencyEject}
              className="bg-orange-600 hover:bg-orange-500 text-white rounded-lg px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg"
            >
              <Wind className="w-3.5 h-3.5" />
              <span>[X] Paraşütle Atla</span>
            </button>
          )}

          {(account.inventory['yardim_kiti'] || 0) > 0 && !hud.inInterior && !hud.isFlying && onUseMedkit && (
            <button
              onClick={onUseMedkit}
              className="bg-rose-600 hover:bg-rose-500 text-white rounded-lg px-3.5 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg"
            >
              <Heart className="w-3.5 h-3.5" />
              <span>[U] Yardım Kiti ({account.inventory['yardim_kiti']}) · +65 Can</span>
            </button>
          )}

          {hud.isSwimming && !hud.inVehicle && !hud.inInterior && (
            <div className="bg-cyan-950/90 border border-cyan-500/60 rounded-lg px-3.5 py-1 text-xs font-semibold text-cyan-200 flex items-center gap-2">
              {hud.isUnderwater ? (
                <Droplets className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              ) : (
                <Anchor className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              )}
              <span>
                {hud.isUnderwater
                  ? `Su Altı (${hud.underwaterDepthM}m) · [Space] Yüzeye Çık · [C] Derine İn · Batık Hazine: ${hud.underwaterTreasuresCollected}/${hud.underwaterTreasuresTotal}`
                  : `Olipstan Denizi’nde Yüzülüyor · [C] Dalış Yap · [Shift] Hızlı Yüz · Tekneye [F] ile çık (${hud.underwaterTreasuresCollected}/${hud.underwaterTreasuresTotal} Batık Hazine)`}
              </span>
            </div>
          )}

          {hud.nearestVehicleName && !hud.inVehicle && !hud.inInterior && (
            <button
              onClick={onEnterExitVehicle}
              className="bg-zinc-950/90 hover:bg-zinc-800 border border-amber-500/60 rounded-lg px-3.5 py-1.5 text-xs font-medium text-amber-300 flex items-center gap-2 cursor-pointer"
            >
              <Car className="w-3.5 h-3.5" />
              <span>[F] {hud.nearestVehicleName} Bin</span>
            </button>
          )}

          {hud.nearestNpcName && !hud.isFlying && (
            <button
              onClick={onTalkToNpc}
              className="bg-sky-600 hover:bg-sky-500 text-white rounded-lg px-3.5 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>[C] Konuş: {hud.nearestNpcName}</span>
            </button>
          )}

          {hud.nearestAtm && !hud.inInterior && !hud.isFlying && (
            <button
              onClick={onInteract}
              className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg px-4 py-1.5 text-xs font-bold flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>[E] ATM Kullan: {hud.nearestAtm.label}</span>
            </button>
          )}

          {hud.nearestCrosswalkLabel && !hud.nearestAtm && !hud.inVehicle && !hud.inInterior && !hud.isFlying && (
            <button
              onClick={onInteract}
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 rounded-lg px-4 py-1.5 text-xs font-extrabold flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>[E] Yaya Butonu · {hud.nearestCrosswalkLabel}</span>
            </button>
          )}

          {hud.nearestVendor && !hud.nearestAtm && !hud.inInterior && !hud.isFlying && (
            <button
              onClick={onInteract}
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 rounded-lg px-4 py-1.5 text-xs font-bold flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <Store className="w-3.5 h-3.5" />
              <span>
                [E] {hud.nearestVendor.title.tr} · {hud.nearestVendor.priceOli} OLI
              </span>
            </button>
          )}

          {hud.nearestBuilding && !hud.nearestAtm && !hud.inInterior && !hud.isFlying && (
            <button
              onClick={onInteract}
              className="bg-lime-600 hover:bg-lime-500 text-zinc-950 rounded-lg px-4 py-1.5 text-xs font-bold flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <DoorOpen className="w-3.5 h-3.5" />
              <span>
                {hud.nearestBuilding.category === 'parking' && hud.nearbyParkableVehicleName
                  ? `[E] Katlı Otopark · ${hud.nearbyParkableVehicleName} Park Et`
                  : `[E] İçeri Gir: ${hud.nearestBuilding.name}`}
              </span>
            </button>
          )}

          {hud.onCableCar && hud.cableCarNearExitStation && onExitCableCar && (
            <button
              onClick={onExitCableCar}
              className="bg-purple-500 hover:bg-purple-400 text-zinc-950 rounded-lg px-4 py-1.5 text-xs font-extrabold flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>[E] Teleferikten İn: {hud.cableCarNearExitStation}</span>
            </button>
          )}

          {hud.inInterior && hud.interiorBuilding && (
            <>
              <button
                onClick={onInteract}
                className="bg-lime-600 hover:bg-lime-500 text-zinc-950 rounded-lg px-4 py-1.5 text-xs font-bold flex items-center gap-2 cursor-pointer shadow-lg"
              >
                {hud.nearestExhibit ? (
                  <>
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>[E] Sergiyi Oku (3 Dilli): {hud.nearestExhibit.title.tr}</span>
                  </>
                ) : (
                  <>
                    <DoorOpen className="w-3.5 h-3.5" />
                    <span>
                      {hud.interiorBuilding.category === 'metro'
                        ? '[E] OlipKart Turnike & Metro'
                        : `[E] ${hud.interiorBuilding.name} İşlem Masası`}
                    </span>
                  </>
                )}
              </button>
              <button
                onClick={onExitInterior}
                className="bg-zinc-800 hover:bg-zinc-700 border border-emerald-500/50 text-emerald-300 rounded-lg px-3.5 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{hud.nearInteriorExit ? '[E] Dışarı Çık' : 'Dışarı Çık'}</span>
              </button>
            </>
          )}

          {hud.inVehicle && hud.nearFuelStation && hud.fuelPercent < 98 && (
            <button
              onClick={onRefuelVehicle}
              className="bg-orange-500 hover:bg-orange-400 text-zinc-950 rounded-lg px-3.5 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg"
            >
              <Fuel className="w-3.5 h-3.5" />
              <span>[R] Yakıt Doldur (3 OLI)</span>
            </button>
          )}

          {hud.vehicleType === 'taxi' && !hud.inInterior && (
            <button
              onClick={onToggleTaxiJob}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg ${
                hud.taxiActive
                  ? 'bg-zinc-800 hover:bg-zinc-700 border border-yellow-500/60 text-yellow-300'
                  : 'bg-yellow-500 hover:bg-yellow-400 text-zinc-950'
              }`}
            >
              <Car className="w-3.5 h-3.5" />
              <span>{hud.taxiActive ? '[R] Taksi Görevini İptal Et' : '[R] Taksi Yolcusu Al (+OLI)'}</span>
            </button>
          )}

          {(hud.vehicleType === 'aloto_bus' ||
            hud.vehicleType === 'school_bus' ||
            hud.vehicleType === 'staff_shuttle') &&
            !hud.inInterior && (
              <button
                onClick={onToggleBusJob}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg ${
                  hud.busJobActive
                    ? 'bg-zinc-800 hover:bg-zinc-700 border border-emerald-500/60 text-emerald-300'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950'
                }`}
              >
                <Bus className="w-3.5 h-3.5" />
                <span>
                  {hud.busJobActive
                    ? '[R] Otobüs Seferini İptal Et'
                    : '[R] Aloto Otobüs Seferine Çık (+OLI)'}
                </span>
              </button>
            )}

          {(hud.vehicleType === 'cargo_truck' || hud.vehicleType === 'pickup') && !hud.inInterior && (
            <button
              onClick={onToggleCargoJob}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg ${
                hud.cargoJobActive
                  ? 'bg-zinc-800 hover:bg-zinc-700 border border-amber-500/60 text-amber-300'
                  : 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>
                {hud.cargoJobActive
                  ? '[R] Kargo Görevini İptal Et'
                  : '[R] OlipCargo Dağıtımı Başlat (+OLI)'}
              </span>
            </button>
          )}

          {hud.isWatercraft && !hud.inInterior && (
            <button
              onClick={onToggleMarineJob}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg ${
                hud.marineJobActive
                  ? 'bg-zinc-800 hover:bg-zinc-700 border border-cyan-500/60 text-cyan-300'
                  : 'bg-cyan-500 hover:bg-cyan-400 text-zinc-950'
              }`}
            >
              <Anchor className="w-3.5 h-3.5" />
              <span>
                {hud.marineJobActive
                  ? '[R] Deniz Seferini İptal Et'
                  : '[R] OlipMarin Deniz Seferi (+OLI)'}
              </span>
            </button>
          )}

          {!hud.raceActive && !hud.inInterior && Math.hypot(hud.playerX - -180, hud.playerZ - 300) < 75 && (
            <button
              onClick={onStartRace}
              className="bg-red-600 hover:bg-red-500 text-white rounded-lg px-3.5 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>[R] Pist Tur Yarışını Başlat</span>
            </button>
          )}

          {hud.currentCityId !== 'olipli' && !hud.isFlying && !hud.inInterior && (
            <button
              onClick={onReturnFlight}
              className="bg-sky-600 hover:bg-sky-500 text-white rounded-lg px-4 py-1.5 text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <Plane className="w-3.5 h-3.5" />
              <span>Olipli Şehri’ne Dönüş Uçuşu</span>
            </button>
          )}
        </div>

        {/* Collapse Toggle Tab + Unified Bottom Dock */}
        <div className="pointer-events-auto flex flex-col items-center">
          <button
            onClick={onToggleDock}
            className="bg-zinc-950/90 hover:bg-zinc-900 border border-b-0 border-zinc-800 rounded-t-md px-3 py-0.5 text-[11px] text-zinc-400 flex items-center gap-1 cursor-pointer"
          >
            {dockOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
            <span>{t.hud.controls}</span>
          </button>

          {dockOpen && (
            <div className="bg-zinc-950/92 border border-zinc-800 rounded-xl px-2.5 py-2 shadow-2xl flex flex-wrap items-center justify-center gap-1.5 max-w-[95vw]">
              <button
                onClick={onTogglePhone}
                className="px-3 py-1.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>
                  OlipPhone [P]{unreadMessages > 0 ? ` (${unreadMessages})` : ''}
                </span>
              </button>

              {onOpenMap && (
                <button
                  onClick={onOpenMap}
                  className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span>Harita [Z]</span>
                </button>
              )}

              <button
                onClick={onOpenScenes}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Film className="w-3.5 h-3.5" />
                <span>Sahneler</span>
              </button>

              <button
                onClick={onOpenPhotoMode}
                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                title="Olipli Fotoğraf Modu [O]"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Fotoğraf [O]</span>
              </button>

              <button
                onClick={onOpenWeapons}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>{t.hud.weaponsBtn}</span>
              </button>

              <button
                onClick={onOpenCharacter}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-orange-300 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Shirt className="w-3.5 h-3.5" />
                <span>{t.hud.wardrobeBtn}</span>
              </button>

              {!hud.inInterior && (
                <button
                  onClick={onEnterExitVehicle}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Car className="w-3.5 h-3.5 text-amber-400" />
                  <span>{hud.inVehicle ? t.hud.exitVehicle : t.hud.enterVehicle}</span>
                </button>
              )}

              <button
                onClick={onGoHome}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Home className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t.hud.home}</span>
              </button>

              <button
                onClick={onToggleSiren}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  hud.playerSirenOn
                    ? 'bg-red-600 hover:bg-red-500 text-white font-bold'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100'
                }`}
              >
                <Siren className="w-3.5 h-3.5" />
                <span>{t.hud.siren}</span>
              </button>

              <button
                onClick={onToggleProtest}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  hud.protestActive
                    ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100'
                }`}
              >
                <Megaphone className="w-3.5 h-3.5" />
                <span>{t.hud.protest}</span>
              </button>

              <div className="flex items-center">
                {(() => {
                  const StationIcon = getRadioStationIcon(hud.radioStation);
                  return (
                    <button
                      onClick={onOpenRadio}
                      className={`px-3 py-1.5 rounded-l-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                        hud.radioStation !== 'Kapalı'
                          ? 'bg-sky-600 hover:bg-sky-500 text-white font-bold'
                          : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100'
                      }`}
                    >
                      <StationIcon className="w-3.5 h-3.5" />
                      <span>OlipFM: {hud.radioStation}</span>
                    </button>
                  );
                })()}
                <button
                  onClick={onCycleRadio}
                  aria-label="Radyo kanalı değiştir"
                  title="Kanal Değiştir [N]"
                  className="px-2 py-1.5 rounded-r-lg border-l border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[11px] font-mono-num cursor-pointer"
                >
                  [N]
                </button>
              </div>

              <button
                onClick={onOpenTv}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Tv className="w-3.5 h-3.5 text-sky-400" />
                <span>TV [K]</span>
              </button>

              <button
                onClick={onToggleCamera}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-sky-400" />
                <span>{t.hud.camera}</span>
              </button>

              {hud.inVehicle && (
                <>
                  <button
                    onClick={onToggleHeadlights}
                    className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Lightbulb className={`w-3.5 h-3.5 ${hud.headlightsOn ? 'text-yellow-300' : 'text-zinc-500'}`} />
                    <span>{t.hud.headlights}</span>
                  </button>
                  <button
                    onClick={onHonk}
                    className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-medium whitespace-nowrap cursor-pointer"
                  >
                    {t.hud.horn}
                  </button>
                </>
              )}

              <button
                onClick={onToggleMute}
                aria-label="Sesi aç veya kapat"
                className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                {muted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-lime-400" />}
                <span>{muted ? t.hud.mute : t.hud.soundOn}</span>
              </button>

              <button
                onClick={onOpenWallet}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-lime-300 text-xs font-medium flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <Wallet className="w-3.5 h-3.5" />
                <span>{t.hud.wallet}</span>
              </button>

              <button
                onClick={onSaveGame}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-emerald-300 text-xs font-medium flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{t.hud.saveBtn}</span>
              </button>

              <button
                onClick={onOpenSettings}
                aria-label="Oyun Ayarları"
                className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-amber-300 text-xs font-medium flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>{t.hud.settings}</span>
              </button>

              <button
                onClick={onExitToMenu}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-red-950 border border-red-900/50 text-red-300 text-xs font-medium flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.hud.exitMenuBtn}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sleep Transition Overlay */}
      {hud.sleepTransitionActive && (
        <div className="fixed inset-0 z-50 bg-zinc-950/95 flex flex-col items-center justify-center text-center p-6 pointer-events-auto">
          <Moon className="w-10 h-10 text-indigo-300 mb-3" />
          <div className="font-display text-2xl font-extrabold text-white">
            Uyuyorsun &amp; Dinleniyorsun...
          </div>
          <div className="text-sm text-indigo-200 mt-1">
            +8 Saat Geçti · Can &amp; Enerji %100 Yenilendi
          </div>
        </div>
      )}

      {/* Red WANTED Death Screen Overlay */}
      {hud.deathWantedActive && (
        <div className="fixed inset-0 z-[70] bg-gradient-to-b from-red-950/95 via-red-900/90 to-zinc-950/95 flex flex-col items-center justify-center text-center p-6 pointer-events-auto">
          <div className="w-full max-w-2xl py-10 px-6 border-y-4 border-red-500/70 bg-zinc-950/70 rounded-2xl shadow-2xl space-y-3">
            <div className="font-display text-6xl sm:text-8xl font-black tracking-[0.22em] text-red-500 drop-shadow-[0_4px_24px_rgba(239,68,68,0.85)]">
              WANTED
            </div>
            <div className="text-base sm:text-lg font-bold text-red-200">
              {hud.deathReason || 'Kritik Yaralanma — Etkisiz Hale Getirildin'}
            </div>
            <div className="text-xs text-zinc-300 pt-1">
              OlipAmbulans Seni OlipTıp Kliniğine Sevk Ediyor...
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


