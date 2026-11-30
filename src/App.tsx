import { useCallback, useEffect, useRef, useState } from 'react';
import { AtmModal } from './components/AtmModal';
import { BuildingModal } from './components/BuildingModal';
import { CashTransactionModal, PendingCashPurchase } from './components/CashTransactionModal';
import { CharacterInfoModal } from './components/CharacterInfoModal';
import { GameHUD } from './components/GameHUD';
import { GtaLoadingScreen } from './components/GtaLoadingScreen';
import { LanguageSelectScreen } from './components/LanguageSelectScreen';
import { MainMenuScreen } from './components/MainMenuScreen';
import { MuseumExhibitModal } from './components/MuseumExhibitModal';
import { NewspaperModal } from './components/NewspaperModal';
import { NpcChatModal } from './components/NpcChatModal';
import { OlipFmRadio } from './components/OlipFmRadio';
import { OlipliMapModal } from './components/OlipliMapModal';
import { OlipPhoneModal } from './components/OlipPhoneModal';
import { OlipstanLoreModal } from './components/OlipstanLoreModal';
import { BreakingBroadcastInfo, OlipTvModal } from './components/OlipTvModal';
import { PhotoModeOverlay } from './components/PhotoModeOverlay';
import { SettingsModal } from './components/SettingsModal';
import { StorySceneModal } from './components/StorySceneModal';
import { StudioIntroScreen } from './components/StudioIntroScreen';
import { WalletModal } from './components/WalletModal';
import { WeaponWheelModal } from './components/WeaponWheelModal';
import { CEM_OUTFITS, NEWSPAPER_EDITIONS, PLAYABLE_CHARACTERS, WEAPON_CATALOG } from './data/olipstanLore';
import {
  BarberStylePreset,
  BRAND_PRODUCTS,
  BUS_RIDE_COST_OLI,
  CITY_MISSIONS,
  CURRENCIES,
  INITIAL_NEWS_ITEMS,
  INITIAL_PHONE_MESSAGES,
  INITIAL_SAKAAP_MESSAGES,
  LANDMARKS,
  METRO_PASS_COST_OLI,
  METRO_RIDE_COST_OLI,
  OLIPSTAN_CITIES,
  PET_CATALOG,
  TELEFERIK_PASS_COST_OLI,
  TELEFERIK_TICKET_COST_OLI,
} from './data/worldData';
import { soundEngine } from './engine/audio';
import { GameEngine } from './engine/GameEngine';
import { themeMusic, ThemeMusicState } from './engine/themeMusic';
import { UI_TRANSLATIONS } from './i18n/translations';
import {
  AppLanguage,
  AtmSpot,
  BuildingLandmark,
  CemOutfitId,
  CityMission,
  CurrencyCode,
  DailyFinanceRecord,
  GreenRibbonSpot,
  HudState,
  IncomingCall,
  MuseumExhibit,
  NewsItem,
  NewspaperEdition,
  NpcProfile,
  OliDenom,
  PhoneMessage,
  PhotoModeSettings,
  PlayableCharacterId,
  PlayerAccountState,
  RingtoneId,
  SakaapMessage,
  SavedPhotoItem,
  ScreenStage,
  StreetVendorSpot,
  VehicleShopItem,
  WeaponId,
  WeatherType,
} from './types/game';
import { computeCreditProfile } from './utils/oliMoney';
import {
  GameSaveData,
  loadGameSave,
  loadSavedLanguage,
  persistLanguage,
  writeGameSave,
} from './utils/saveSystem';

const INITIAL_HUD: HudState = {
  playerX: -8,
  playerY: 0,
  playerZ: -26,
  playerHeading: Math.PI,
  speedKmh: 0,
  inVehicle: false,
  vehicleName: null,
  vehicleType: null,
  isHelicopter: false,
  isAirplane: false,
  isAircraftCrashing: false,
  isParachuting: false,
  terrainWarning: false,
  crashAlarmActive: false,
  fuelPercent: 100,
  nearFuelStation: false,
  hasTurbo: false,
  turboActive: false,
  headlightsOn: false,
  playerSirenOn: false,
  protestActive: false,
  concertActive: false,
  radioStation: 'Kapalı',
  masterVolume: 0.75,
  radioVolume: 0.8,
  tornadoActive: false,
  tornadoSirenOn: false,
  tornadoX: null,
  tornadoZ: null,
  cameraMode: 'third',
  district: 'OlipPark Meydanı',
  nearestBuilding: null,
  nearestAtm: null,
  nearestVehicleName: null,
  nearestNpcName: null,
  nearestVendor: null,
  nearestExhibit: null,
  inInterior: false,
  interiorBuilding: null,
  nearInteriorService: false,
  nearInteriorExit: false,
  timeOfDay: 13.5,
  weather: 'sunny',
  autoTime: true,
  realTimeClockSync: true,
  trafficPeriod: 'day_normal',
  trafficDensityLabel: 'Normal',
  activeTrafficCount: 34,
  currentCityId: 'olipli',
  isFlying: false,
  flightDestination: null,
  wantedLevel: 0,
  wantedReason: null,
  policePursuing: 0,
  escapeProgress: 0,
  raceActive: false,
  raceCheckpointIndex: 0,
  raceTotalCheckpoints: 4,
  raceElapsedSec: 0,
  raceBestSec: null,
  raceTargetX: null,
  raceTargetZ: null,
  taxiActive: false,
  taxiStage: null,
  taxiTargetName: null,
  taxiTargetX: null,
  taxiTargetZ: null,
  taxiRewardOli: 0,
  busJobActive: false,
  busStopIndex: 0,
  busTotalStops: 4,
  busTargetName: null,
  busTargetX: null,
  busTargetZ: null,
  cargoJobActive: false,
  cargoTargetName: null,
  cargoTargetX: null,
  cargoTargetZ: null,
  cargoRewardOli: 0,
  totalGameHours: 13.5,
  parkedVehicles: [],
  nearbyParkableVehicleName: null,
  memorialEnabled: true,
  memorialActive: false,
  memorialSecondsLeft: 0,
  republicDayActive: false,
  isWatercraft: false,
  isSwimming: false,
  marineJobActive: false,
  marineTargetName: null,
  marineTargetX: null,
  marineTargetZ: null,
  marineRewardOli: 0,
  equippedWeaponId: 'fists',
  equippedWeaponAmmo: 0,
  activeSubtitle: null,
  hp: 100,
  isHiding: false,
  wantedDecayProgress: 0,
  fighterJetsActive: false,
  sleepTransitionActive: false,
  activeCharacterId: 'cem',
  inPrison: false,
  prisonSecondsLeft: 0,
  prisonReason: null,
  prisonBailOli: 0,
  isRocket: false,
  rocketCountdown: 0,
  rocketLaunched: false,
  rocketAltitude: 0,
  rocketMissionDone: false,
  orbitalTargetDist: null,
  ringtoneId: 'classic_olip',
  goldenCoinsCollected: 0,
  goldenCoinsTotal: 12,
  deathWantedActive: false,
  deathReason: null,
  covertMissionActive: false,
  covertTargetsRemaining: 0,
  covertStealthIntact: true,
  covertExtractionReady: false,
  oxygenPercent: 100,
  isUnderwater: false,
  underwaterDepthM: 0,
  underwaterTreasuresCollected: 0,
  underwaterTreasuresTotal: 6,
  alazbullBoostSeconds: 0,
  isMissileVehicle: false,
  vehicleMissiles: 0,
  photoMode: false,
  vehicleCluster: null,
  nearestCrosswalkLabel: null,
  nearestDirectionSign: null,
  speedCameraFlashMsg: null,
  onCableCar: false,
  cableCarLineLabel: null,
  cableCarStationLabel: null,
  cableCarAltitudeM: 0,
  cableCarNearExitStation: null,
  mountainWeatherLabel: null,
  activeMunicipalEventTitle: null,
  activeExpoEventTitle: null,
  discoveredRibbonsCount: 0,
  totalRibbonsCount: 24,
};

const INITIAL_PHOTO_SETTINGS: PhotoModeSettings = {
  focusDist: 9.5,
  aperture: 55,
  maxBlur: 0.014,
  fov: 50,
  rollDeg: 0,
  exposure: 1.08,
  vignette: 0.25,
  grain: 0.08,
  filter: 'natural',
  ruleOfThirds: true,
  showWatermark: true,
  hideControls: false,
};

function buildDefaultFinancialHistory(currentDay: number): DailyFinanceRecord[] {
  const rows: DailyFinanceRecord[] = [];
  for (let i = 6; i >= 0; i--) {
    const day = currentDay - i;
    const isToday = i === 0;
    const seed = Math.abs(day) + 1;
    rows.push({
      day,
      spending: isToday ? 0 : ((seed * 17) % 45) + 12,
      incomeMission: isToday ? 0 : ((seed * 25) % 80) + 20,
      incomeBusiness: isToday ? 0 : ((seed * 15) % 45) + 10,
      incomeMintStunt: isToday ? 0 : ((seed * 11) % 35) + 5,
      loanDebt: 0,
    });
  }
  return rows;
}

function recordFinance(
  prev: PlayerAccountState,
  delta: {
    spending?: number;
    incomeMission?: number;
    incomeBusiness?: number;
    incomeMintStunt?: number;
    loanDebt?: number;
  },
  currentDay: number
): DailyFinanceRecord[] {
  const base = prev.financialHistory?.length
    ? [...prev.financialHistory]
    : buildDefaultFinancialHistory(currentDay);
  const idx = base.findIndex((r) => r.day === currentDay);
  const nextDebt = delta.loanDebt !== undefined ? delta.loanDebt : prev.loanDebtOli;
  if (idx >= 0) {
    const existing = base[idx];
    base[idx] = {
      ...existing,
      spending: Math.round((existing.spending + (delta.spending || 0)) * 100) / 100,
      incomeMission: Math.round((existing.incomeMission + (delta.incomeMission || 0)) * 100) / 100,
      incomeBusiness: Math.round((existing.incomeBusiness + (delta.incomeBusiness || 0)) * 100) / 100,
      incomeMintStunt: Math.round((existing.incomeMintStunt + (delta.incomeMintStunt || 0)) * 100) / 100,
      loanDebt: Math.round(nextDebt * 100) / 100,
    };
  } else {
    base.push({
      day: currentDay,
      spending: Math.round((delta.spending || 0) * 100) / 100,
      incomeMission: Math.round((delta.incomeMission || 0) * 100) / 100,
      incomeBusiness: Math.round((delta.incomeBusiness || 0) * 100) / 100,
      incomeMintStunt: Math.round((delta.incomeMintStunt || 0) * 100) / 100,
      loanDebt: Math.round(nextDebt * 100) / 100,
    });
  }
  return base.sort((a, b) => a.day - b.day).slice(-14);
}

const INITIAL_ACCOUNT: PlayerAccountState = {
  walletOli: 600,
  bankOli: 400,
  olipKartBalance: 20,
  olipKartUnlimited: false,
  currencies: {
    OLI: 600,
    USD: 240,
    EUR: 100,
    TRY: 4000,
    GBP: 50,
    SAR: 200,
    JPY: 10000,
    CHF: 50,
  },
  energy: 100,
  hp: 100,
  activeCharacterId: 'cem',
  ownedPropertyIds: ['house_bahceli'],
  ownedVehicleTypes: [],
  pets: [],
  inventory: {},
  purchasedNewspaperIds: [],
  discoveredExhibitIds: [],
  visitedBuildingIds: [],
  embassyStamps: [],
  discoveredRibbonIds: [],
  cableCarTickets: 0,
  cableCarPass: false,
  roundTripReturnCityId: null,
  olipPhoneTier: 'OlipPhone 14',
  turboUnlocked: false,
  completedMissionsCount: 0,
  loanDebtOli: 0,
  loanPrincipalOli: 0,
  loanInterestRatePct: 0,
  totalLoansRepaid: 0,
  outfitId: 'olive_street',
  unlockedOutfits: ['olive_street'],
  equippedWeaponId: 'fists',
  weapons: {
    fists: { owned: true, ammo: 0 },
    olip_baton: { owned: false, ammo: 0 },
    olip_p9: { owned: false, ammo: 0 },
    olip_smg: { owned: false, ammo: 0 },
    olip_shotgun: { owned: false, ammo: 0 },
    olip_rifle: { owned: false, ammo: 0 },
  },
  financialHistory: buildDefaultFinancialHistory(1),
};

function getFormattedTime(hour: number): string {
  const h = Math.floor(hour) % 24;
  const m = Math.floor((hour - Math.floor(hour)) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [language, setLanguage] = useState<AppLanguage>(() => loadSavedLanguage() ?? 'tr');
  const [screenStage, setScreenStage] = useState<ScreenStage>('intro');
  const [loadingTarget, setLoadingTarget] = useState<'menu' | 'playing'>('menu');
  const [savedGame, setSavedGame] = useState<GameSaveData | null>(() => loadGameSave());
  const [themeState, setThemeState] = useState<ThemeMusicState>(() => themeMusic.getState());
  const started = screenStage === 'playing';

  const [hud, setHud] = useState<HudState>(INITIAL_HUD);
  const [account, setAccount] = useState<PlayerAccountState>(INITIAL_ACCOUNT);
  const [activeBuilding, setActiveBuilding] = useState<BuildingLandmark | null>(null);
  const [activeAtm, setActiveAtm] = useState<AtmSpot | null>(null);
  const [tvOpen, setTvOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [gpsTarget, setGpsTarget] = useState<BuildingLandmark | null>(null);
  const [muted, setMuted] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [breakingBroadcast, setBreakingBroadcast] = useState<BreakingBroadcastInfo | null>(null);
  const broadcastTimerRef = useRef<number | null>(null);
  const [discoveredRibbonSpot, setDiscoveredRibbonSpot] = useState<GreenRibbonSpot | null>(null);
  const ribbonTimerRef = useRef<number | null>(null);

  const [newsItems, setNewsItems] = useState<NewsItem[]>(INITIAL_NEWS_ITEMS);
  const [messages, setMessages] = useState<PhoneMessage[]>(INITIAL_PHONE_MESSAGES);
  const [sakaapMessages, setSakaapMessages] = useState<SakaapMessage[]>(INITIAL_SAKAAP_MESSAGES);
  const [incomingCall, setIncomingCall] = useState<IncomingCall | null>(null);
  const [callAnswered, setCallAnswered] = useState(false);
  const [activeNpc, setActiveNpc] = useState<NpcProfile | null>(null);
  const [activeMission, setActiveMission] = useState<CityMission | null>(null);
  const [inspectedExhibit, setInspectedExhibit] = useState<MuseumExhibit | null>(null);
  const [activeNewspaper, setActiveNewspaper] = useState<NewspaperEdition | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [radioOpen, setRadioOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const [characterOpen, setCharacterOpen] = useState(false);
  const [weaponWheelOpen, setWeaponWheelOpen] = useState(false);
  const [sceneOpen, setSceneOpen] = useState(false);
  const [loreOpen, setLoreOpen] = useState(false);
  const [photoModeOpen, setPhotoModeOpen] = useState(false);
  const [photoSettings, setPhotoSettings] = useState<PhotoModeSettings>(INITIAL_PHOTO_SETTINGS);
  const [photoFlash, setPhotoFlash] = useState(false);
  const [savedPhotos, setSavedPhotos] = useState<SavedPhotoItem[]>(() => {
    try {
      const raw = localStorage.getItem('olipstan_photos_v1');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, 8) : [];
    } catch {
      return [];
    }
  });
  const [solvedLoreTriviaIds, setSolvedLoreTriviaIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('olipstan_solved_lore_trivia_v1');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
    } catch {
      return [];
    }
  });
  const [collectedCoinIds, setCollectedCoinIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('olipstan_golden_coins_v1');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
    } catch {
      return [];
    }
  });
  const [pendingCashPurchase, setPendingCashPurchase] = useState<PendingCashPurchase | null>(null);
  const activeMissionRef = useRef<CityMission | null>(null);
  const accountRef = useRef<PlayerAccountState>(INITIAL_ACCOUNT);
  const timeRef = useRef(13.5);
  const totalGameHoursRef = useRef(13.5);
  const callCooldownRef = useRef(0);
  const mintCooldownRef = useRef(0);

  const getCurrentGameDay = useCallback(() => {
    return Math.max(1, Math.floor(totalGameHoursRef.current / 24) + 1);
  }, []);

  useEffect(() => {
    return themeMusic.subscribe(setThemeState);
  }, []);

  // Continuous ringtone loop while phone is ringing and unanswered
  useEffect(() => {
    if (!incomingCall || callAnswered) return;
    const timer = window.setInterval(() => {
      soundEngine.playRingtone();
    }, 2200);
    return () => window.clearInterval(timer);
  }, [incomingCall, callAnswered]);

  useEffect(() => {
    engineRef.current?.setMenuPreview(screenStage !== 'playing');
  }, [screenStage]);

  useEffect(() => {
    const blocked =
      screenStage !== 'playing' ||
      Boolean(
        activeBuilding ||
          activeAtm ||
          tvOpen ||
          phoneOpen ||
          activeNpc ||
          inspectedExhibit ||
          activeNewspaper ||
          settingsOpen ||
          radioOpen ||
          mapOpen ||
          walletOpen ||
          characterOpen ||
          weaponWheelOpen ||
          sceneOpen ||
          loreOpen ||
          pendingCashPurchase
      );
    engineRef.current?.setUiBlocked(blocked);
  }, [
    screenStage,
    activeBuilding,
    activeAtm,
    tvOpen,
    phoneOpen,
    activeNpc,
    inspectedExhibit,
    activeNewspaper,
    settingsOpen,
    radioOpen,
    mapOpen,
    walletOpen,
    characterOpen,
    weaponWheelOpen,
    sceneOpen,
    loreOpen,
    pendingCashPurchase,
  ]);

  useEffect(() => {
    if (screenStage !== 'playing' && photoModeOpen) {
      engineRef.current?.exitPhotoMode();
      setPhotoModeOpen(false);
    }
  }, [screenStage, photoModeOpen]);

  useEffect(() => {
    activeMissionRef.current = activeMission;
  }, [activeMission]);

  useEffect(() => {
    accountRef.current = account;
  }, [account]);

  useEffect(() => {
    const outfit = CEM_OUTFITS.find((o) => o.id === account.outfitId) || CEM_OUTFITS[0];
    engineRef.current?.setPlayerOutfit(outfit);
  }, [account.outfitId]);

  useEffect(() => {
    const ammo = account.weapons[account.equippedWeaponId]?.ammo ?? 0;
    engineRef.current?.setEquippedWeapon(account.equippedWeaponId, ammo);
  }, [account.equippedWeaponId]);

  useEffect(() => {
    const ammo = account.weapons[account.equippedWeaponId]?.ammo ?? 0;
    engineRef.current?.setWeaponAmmo(ammo);
  }, [account.equippedWeaponId, account.weapons]);

  useEffect(() => {
    engineRef.current?.setOwnedPets(account.pets);
  }, [account.pets]);

  useEffect(() => {
    const owned = Object.keys(account.inventory).filter((k) => account.inventory[k] > 0);
    engineRef.current?.setOwnedItems(owned);
  }, [account.inventory]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  const enterPhotoMode = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || hud.isFlying || hud.deathWantedActive) {
      showToast('Fotoğraf Modu şu anda açılamıyor.');
      return;
    }
    setPhoneOpen(false);
    setActiveBuilding(null);
    setActiveAtm(null);
    setTvOpen(false);
    setActiveNpc(null);
    setInspectedExhibit(null);
    setActiveNewspaper(null);
    setSettingsOpen(false);
    setRadioOpen(false);
    setMapOpen(false);
    setWalletOpen(false);
    setCharacterOpen(false);
    setWeaponWheelOpen(false);
    setSceneOpen(false);
    setLoreOpen(false);
    const synced = engine.enterPhotoMode(photoSettings);
    setPhotoSettings(synced);
    setPhotoModeOpen(true);
    showToast('Olipli Fotoğraf Modu açıldı — Sahne donduruldu!');
  }, [hud.deathWantedActive, hud.isFlying, photoSettings, showToast]);

  const exitPhotoMode = useCallback(() => {
    engineRef.current?.exitPhotoMode();
    setPhotoModeOpen(false);
  }, []);

  const handleChangePhotoSettings = useCallback((patch: Partial<PhotoModeSettings>) => {
    setPhotoSettings((prev) => {
      const merged = { ...prev, ...patch };
      if (engineRef.current) {
        return engineRef.current.updatePhotoSettings(patch);
      }
      return merged;
    });
  }, []);

  const downloadPhotoDataUrl = useCallback((dataUrl: string, filename: string) => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, []);

  const handleCapturePhoto = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    soundEngine.playCameraShutter();
    setPhotoFlash(true);
    window.setTimeout(() => setPhotoFlash(false), 180);

    const timeLabel = getFormattedTime(timeRef.current);
    const districtLabel = hud.district || 'Olipli';
    const dataUrl = engine.capturePhotoDataUrl(districtLabel, timeLabel);
    const id = `${Date.now()}`;
    downloadPhotoDataUrl(dataUrl, `olipstan_${id}.png`);

    const item: SavedPhotoItem = {
      id,
      dataUrl,
      district: districtLabel,
      timeLabel,
      filter: photoSettings.filter,
      fov: Math.round(photoSettings.fov),
      createdAt: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    };

    setSavedPhotos((prev) => {
      const next = [item, ...prev].slice(0, 8);
      try {
        localStorage.setItem('olipstan_photos_v1', JSON.stringify(next));
      } catch {
        try {
          localStorage.setItem('olipstan_photos_v1', JSON.stringify(next.slice(0, 3)));
        } catch {
          // ignore storage quota overflow
        }
      }
      return next;
    });

    showToast('Fotoğraf PNG olarak indirildi ve Olipli Albümüne kaydedildi!');
  }, [downloadPhotoDataUrl, hud.district, photoSettings.filter, photoSettings.fov, showToast]);

  const handleDeleteSavedPhoto = useCallback((id: string) => {
    setSavedPhotos((prev) => {
      const next = prev.filter((p) => p.id !== id);
      try {
        localStorage.setItem('olipstan_photos_v1', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    showToast('Fotoğraf albümden silindi.');
  }, [showToast]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (screenStage !== 'playing') return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (photoModeOpen) {
        if (e.code === 'Escape' || e.code === 'KeyO' || e.code === 'F8') {
          e.preventDefault();
          exitPhotoMode();
        } else if (e.code === 'KeyH') {
          e.preventDefault();
          handleChangePhotoSettings({ hideControls: !photoSettings.hideControls });
        } else if (e.code === 'Enter') {
          e.preventDefault();
          handleCapturePhoto();
        }
        return;
      }
      if (e.code === 'KeyO' || e.code === 'F8') {
        const modalOpen = Boolean(
          activeBuilding ||
            activeAtm ||
            tvOpen ||
            phoneOpen ||
            activeNpc ||
            inspectedExhibit ||
            activeNewspaper ||
            settingsOpen ||
            radioOpen ||
            mapOpen ||
            walletOpen ||
            characterOpen ||
            weaponWheelOpen ||
            sceneOpen ||
            loreOpen ||
            pendingCashPurchase
        );
        if (!modalOpen) {
          e.preventDefault();
          enterPhotoMode();
        }
        return;
      }
      if (e.code === 'KeyZ') {
        setMapOpen((v) => !v);
        return;
      }
      if (e.code === 'KeyM') {
        setWalletOpen((v) => !v);
        return;
      }
      if (e.code === 'Tab') {
        e.preventDefault();
        setWeaponWheelOpen((v) => !v);
        return;
      }
      if (e.code.startsWith('Digit')) {
        const idx = Number(e.code.replace('Digit', '')) - 1;
        if (idx >= 0 && idx < WEAPON_CATALOG.length) {
          const spec = WEAPON_CATALOG[idx];
          const slot = accountRef.current.weapons[spec.id];
          if (slot?.owned) {
            soundEngine.playWeaponSwitch();
            setAccount((prev) => ({ ...prev, equippedWeaponId: spec.id }));
          }
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    activeAtm,
    activeBuilding,
    activeNewspaper,
    activeNpc,
    characterOpen,
    enterPhotoMode,
    exitPhotoMode,
    handleCapturePhoto,
    handleChangePhotoSettings,
    inspectedExhibit,
    loreOpen,
    mapOpen,
    pendingCashPurchase,
    phoneOpen,
    photoModeOpen,
    photoSettings.hideControls,
    radioOpen,
    sceneOpen,
    screenStage,
    settingsOpen,
    tvOpen,
    walletOpen,
    weaponWheelOpen,
  ]);

  const pushNews = useCallback(
    (headline: string, summary: string, category: NewsItem['category'], isBreaking = false) => {
      setNewsItems((prev) => [
        {
          id: `news_${Date.now()}_${Math.random()}`,
          headline,
          summary,
          category,
          timestamp: getFormattedTime(timeRef.current),
          isBreaking,
        },
        ...prev.slice(0, 14),
      ]);
    },
    []
  );

  const pushMessage = useCallback(
    (sender: string, role: string, text: string, quickReplies?: string[]) => {
      soundEngine.playMessageBeep();
      setMessages((prev) => [
        {
          id: `msg_${Date.now()}_${Math.random()}`,
          sender,
          role,
          text,
          time: getFormattedTime(timeRef.current),
          unread: true,
          quickReplies,
        },
        ...prev.slice(0, 19),
      ]);
    },
    []
  );

  const triggerCall = useCallback((call: IncomingCall) => {
    const now = Date.now();
    if (now - callCooldownRef.current < 16000) return;
    callCooldownRef.current = now;
    setCallAnswered(false);
    setIncomingCall(call);
    soundEngine.playRingtone();
  }, []);

  const handleOpenBuilding = useCallback((b: BuildingLandmark) => {
    setActiveBuilding(b);
    setPhoneOpen(false);
    setAccount((prev) =>
      prev.visitedBuildingIds.includes(b.id)
        ? prev
        : { ...prev, visitedBuildingIds: [...prev.visitedBuildingIds, b.id] }
    );
  }, []);

  const handleInspectExhibit = useCallback(
    (exhibit: MuseumExhibit) => {
      setPhoneOpen(false);
      setActiveNpc(null);
      setActiveAtm(null);
      setTvOpen(false);
      setInspectedExhibit(exhibit);
      setAccount((prev) => {
        if (prev.discoveredExhibitIds.includes(exhibit.id)) return prev;
        const nextIds = [...prev.discoveredExhibitIds, exhibit.id];
        if (nextIds.length === 5) {
          showToast('Tebrikler! Olipstan Müzesi’ndeki 5 eserin tamamını incelediniz (+25 OLI Kültür Ödülü)!');
          soundEngine.playCash();
          return {
            ...prev,
            walletOli: prev.walletOli + 25,
            discoveredExhibitIds: nextIds,
          };
        }
        return { ...prev, discoveredExhibitIds: nextIds };
      });
    },
    [showToast]
  );

  const handleInteractVendor = useCallback(
    (vendor: StreetVendorSpot) => {
      if (vendor.kind === 'newspaper') {
        const owned = accountRef.current.purchasedNewspaperIds;
        const nextEdition = NEWSPAPER_EDITIONS.find((e) => !owned.includes(e.id));
        if (!nextEdition) {
          const latest = NEWSPAPER_EDITIONS[NEWSPAPER_EDITIONS.length - 1];
          setActiveNewspaper(latest);
          showToast('Tüm güncel sayılar çantanızda — Olipstan Gazetesi açıldı.');
          return;
        }
        if (accountRef.current.walletOli < nextEdition.priceOli) {
          showToast(`Gazete için ${nextEdition.priceOli} OLI gerekiyor`);
          return;
        }
        soundEngine.playCash();
        setAccount((prev) => ({
          ...prev,
          walletOli: prev.walletOli - nextEdition.priceOli,
          purchasedNewspaperIds: [...prev.purchasedNewspaperIds, nextEdition.id],
        }));
        setActiveNewspaper(nextEdition);
        showToast(`${nextEdition.issueNumber} satın alındı (-${nextEdition.priceOli} OLI) — İyi okumalar!`);
        return;
      }

      if (accountRef.current.walletOli < vendor.priceOli) {
        showToast(`${vendor.itemName.tr} için ${vendor.priceOli} OLI gerekiyor`);
        return;
      }
      soundEngine.playCash();
      if (vendor.kind === 'alazbull') {
        const curHp = engineRef.current?.getPlayerHp() ?? accountRef.current.hp ?? 100;
        const nextHp = Math.min(100, curHp + 15);
        engineRef.current?.setPlayerHp(nextHp);
        engineRef.current?.activateAlazbullBoost(40);
        setAccount((prev) => ({
          ...prev,
          hp: nextHp,
          walletOli: prev.walletOli - vendor.priceOli,
          energy: Math.min(100, prev.energy + vendor.energyGain),
          financialHistory: recordFinance(prev, { spending: vendor.priceOli }, getCurrentGameDay()),
        }));
        showToast(
          `ALAZBULL Energy içildi! (-${vendor.priceOli} OLI · +${vendor.energyGain} Enerji · +15 Can · 40sn Boost)`
        );
        return;
      }
      setAccount((prev) => ({
        ...prev,
        walletOli: prev.walletOli - vendor.priceOli,
        energy: Math.min(100, prev.energy + vendor.energyGain),
        financialHistory: recordFinance(prev, { spending: vendor.priceOli }, getCurrentGameDay()),
      }));
      showToast(
        `${vendor.title.tr}: ${vendor.itemName.tr} alındı (-${vendor.priceOli} OLI, +${vendor.energyGain} Enerji)`
      );
    },
    [getCurrentGameDay, showToast]
  );

  const handleUseMedkit = useCallback(() => {
    const count = accountRef.current.inventory['yardim_kiti'] || 0;
    if (count <= 0) {
      showToast('Çantanızda Yardım Kiti yok! OlipMarket, OlipTıp veya Askerlik Okulundan alabilirsiniz.');
      return;
    }
    const curHp = engineRef.current?.getPlayerHp() ?? accountRef.current.hp ?? 100;
    if (curHp >= 100) {
      showToast('Canınız zaten %100 dolu!');
      return;
    }
    const nextHp = Math.min(100, curHp + 65);
    engineRef.current?.setPlayerHp(nextHp);
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      hp: nextHp,
      inventory: {
        ...prev.inventory,
        yardim_kiti: Math.max(0, (prev.inventory['yardim_kiti'] || 1) - 1),
      },
    }));
    showToast(`Yardım Kiti kullanıldı (+65 Can · ${nextHp}/100)!`);
  }, [showToast]);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new GameEngine(mount, {
      onHudUpdate: (nextHud) => {
        timeRef.current = nextHud.timeOfDay;
        totalGameHoursRef.current = nextHud.totalGameHours;
        setHud(nextHud);

        const mission = activeMissionRef.current;
        if (mission) {
          const target = LANDMARKS.find((b) => b.id === mission.targetBuildingId);
          const reached =
            (nextHud.inInterior && nextHud.interiorBuilding?.id === mission.targetBuildingId) ||
            (target && Math.hypot(target.entranceX - nextHud.playerX, target.entranceZ - nextHud.playerZ) < 16);
          if (reached) {
            activeMissionRef.current = null;
            setActiveMission(null);
            setGpsTarget(null);
            soundEngine.playCash();
            setAccount((prev) => ({
              ...prev,
              walletOli: prev.walletOli + mission.rewardOli,
              completedMissionsCount: prev.completedMissionsCount + 1,
              financialHistory: recordFinance(prev, { incomeMission: mission.rewardOli }, getCurrentGameDay()),
            }));
            showToast(`Görev Tamamlandı: ${mission.title} (+${mission.rewardOli} OLI) · Kredi Puanı Yükseldi!`);
            pushNews(
              `${mission.targetBuildingName} Teslimatı Başarılı`,
              `Olipli’de "${mission.title}" görevini tamamlayan vatandaş ${mission.rewardOli} OLI ödül kazandı.`,
              'Şehir'
            );
          }
        }
      },
      onInteractBuilding: (b) => handleOpenBuilding(b),
      onOpenAtm: (atm) => {
        setPhoneOpen(false);
        setActiveBuilding(null);
        setActiveNpc(null);
        setTvOpen(false);
        setActiveAtm(atm);
      },
      onOpenTv: () => {
        setPhoneOpen(false);
        setActiveBuilding(null);
        setActiveNpc(null);
        setActiveAtm(null);
        setTvOpen((v) => !v);
      },
      onTalkToNpc: (npc) => {
        setPhoneOpen(false);
        setActiveBuilding(null);
        setActiveAtm(null);
        setTvOpen(false);
        setActiveNpc(npc);
      },
      onTogglePhone: () => {
        setActiveBuilding(null);
        setActiveNpc(null);
        setActiveAtm(null);
        setTvOpen(false);
        setPhoneOpen((p) => !p);
      },
      onToggleHudDock: () => setDockOpen((d) => !d),
      onToggleProtest: () => {
        const active = engineRef.current?.toggleProtest() ?? false;
        if (active) {
          pushNews(
            'Olipli’de Halk Protestosu Başladı!',
            'Pankartlarla meydanlarda toplanan vatandaşlar barışçıl yürüyüş ve sloganlarla seslerini duyuruyor.',
            'Son Dakika',
            true
          );
          pushMessage(
            'OlipstanNews',
            'Sokak Muhabiri',
            'Şu anda şehir meydanında canlı protesto yayını yapıyoruz! Taleplerinizi iletmek ister misiniz?',
            ['Daha fazla OLI ve refah!', 'Barışçıl yürüyüş yapıyoruz']
          );
        }
      },
      onToast: (msg) => showToast(msg),
      onCrimeCommitted: (wantedLevel, reason) => {
        showToast(`OLİPPOLICE (${wantedLevel}★): ${reason}`);
        pushNews(
          `Son Dakika: Olipli’de ${reason}!`,
          `Şehir merkezinde tespit edilen ihlal sonrası OlipPolice devriye birimleri ${wantedLevel}. derece takip başlattı.`,
          'Asayiş',
          true
        );
        pushMessage(
          'OlipPolice',
          'Acil Takip Merkezi',
          `${reason} nedeniyle ${wantedLevel} yıldız aranma kaydı açıldı. Teslim olun veya OlipPay üzerinden cezanızı ödeyin.`,
          ['Teslim olmuyorum!', 'Cezayı inceleyeceğim']
        );
        if (wantedLevel >= 2) {
          triggerCall({
            id: `call_news_${Date.now()}`,
            callerName: 'Selin Kaya · OlipstanNews',
            callerRole: 'Canlı Yayın Muhabiri',
            line: `Olipli’deki OlipPolice kovalamacasını canlı yayınlıyoruz! Hız ve kaza iddiaları hakkında ne söylemek istersiniz?`,
            options: [
              {
                label: '“Yalnızca acil bir işim vardı, yorum yok.”',
                responseToast: 'OlipstanNews demecinizi canlı yayına verdi.',
                newsHeadline: 'Kovalamaca Şüphelisi OlipstanNews’e Konuştu: “Yorum Yok”',
              },
              {
                label: '“Hız sınırına dikkat edeceğim, halktan özür dilerim.”',
                responseToast: 'Demeciniz OlipstanNews son dakika bandında!',
                newsHeadline: 'Sürücüden OlipstanNews Canlı Yayınında Özür Mesajı',
              },
            ],
          });
        }
      },
      onBusted: (level, reason) => {
        const fine = Math.min(accountRef.current.walletOli, level * 15);
        setAccount((prev) => ({
          ...prev,
          walletOli: Math.max(0, prev.walletOli - fine),
          financialHistory: recordFinance(prev, { spending: fine }, getCurrentGameDay()),
        }));
        soundEngine.playCash();
        showToast(`Tutuklandınız! Olipstan Federal Cezaevi avlusuna sevk edildiniz.`);
        pushNews(
          `OlipPolice Operasyonu: Şüpheli Federal Cezaevi’ne Sevk Edildi`,
          `${reason} gerekçesiyle yakalanan zanlı Olipstan Federal Cezaevi avlusuna yerleştirildi.`,
          'Asayiş',
          true
        );
        pushMessage(
          'OlipPolice',
          'Federal Cezaevi Kaydı',
          `Federal Cezaevi’ne sevk edildiniz (${fine} OLI işlem ücreti). Süreniz dolana dek bekleyebilir, kefalet ödeyebilir veya avluda spor yapabilirsiniz.`
        );
      },
      onWantedCleared: () => {
        showToast('OlipPolice takibinden kurtuldunuz!');
        pushMessage(
          'OlipstanNews',
          'Haber Merkezi',
          'Olipli’deki polis takibi iz kaybettirme sonucu sona erdi. Gelişmeleri bildirmek ister misiniz?',
          ['Her şey yolunda', 'Röportaj istemiyorum']
        );
      },
      onRaceComplete: (timeSec, isGold, isRecord, rewardOli) => {
        setAccount((prev) => ({
          ...prev,
          walletOli: prev.walletOli + rewardOli,
          financialHistory: recordFinance(prev, { incomeMintStunt: rewardOli }, getCurrentGameDay()),
        }));
        showToast(
          `OlipRaceway Tur Bitti: ${timeSec.toFixed(2)} sn! ${isGold ? 'ALTIN KUPA! ' : ''}+${rewardOli} OLI${isRecord ? ' (Yeni Rekor!)' : ''}`
        );
        if (isGold || isRecord) {
          pushNews(
            `OlipRaceway Pist Rekoru: ${timeSec.toFixed(2)} sn!`,
            `Olipli yarış pistinde ${timeSec.toFixed(2)} saniyelik hızlı tur atan sürücü ${rewardOli} OLI ödül kazandı.`,
            'Şehir'
          );
        }
      },
      onTaxiFareComplete: (destName, fareOli) => {
        setAccount((prev) => ({
          ...prev,
          walletOli: prev.walletOli + fareOli,
          financialHistory: recordFinance(prev, { incomeBusiness: fareOli }, getCurrentGameDay()),
        }));
        showToast(`OlipTaksi Yolculuğu Tamamlandı: ${destName} (+${fareOli} OLI)`);
      },
      onBusStopComplete: (_stopName, rewardOli) => {
        setAccount((prev) => ({
          ...prev,
          walletOli: prev.walletOli + rewardOli,
          financialHistory: recordFinance(prev, { incomeBusiness: rewardOli }, getCurrentGameDay()),
        }));
      },
      onBusRouteComplete: (rewardOli) => {
        setAccount((prev) => ({
          ...prev,
          walletOli: prev.walletOli + rewardOli,
          financialHistory: recordFinance(prev, { incomeBusiness: rewardOli }, getCurrentGameDay()),
        }));
        showToast(`Aloto Otobüs Seferi Tamamlandı! (+${rewardOli} OLI Rota Bonusu)`);
        pushNews(
          'Aloto Şehir İçi Otobüs Seferi Tamamlandı',
          `Olipli şoförü 4 durağı zamanında tamamlayarak ${rewardOli} OLI prim kazandı.`,
          'Ulaşım'
        );
      },
      onCargoComplete: (destName, rewardOli) => {
        setAccount((prev) => ({
          ...prev,
          walletOli: prev.walletOli + rewardOli,
          financialHistory: recordFinance(prev, { incomeBusiness: rewardOli }, getCurrentGameDay()),
        }));
        showToast(`OlipCargo Teslimatı Tamamlandı: ${destName} (+${rewardOli} OLI)`);
      },
      onMarineComplete: (destName, rewardOli) => {
        setAccount((prev) => ({
          ...prev,
          walletOli: prev.walletOli + rewardOli,
          financialHistory: recordFinance(prev, { incomeBusiness: rewardOli }, getCurrentGameDay()),
        }));
        showToast(`OlipMarin Deniz Seferi Tamamlandı: ${destName} (+${rewardOli} OLI)`);
        pushNews(
          `OlipMarin Deniz Seferi: ${destName}`,
          `Olipstan Denizi üzerinden ${destName} noktasına yolcu ve ikmal ulaştıran kaptan ${rewardOli} OLI kazandı.`,
          'Ulaşım'
        );
      },
      onRequestRefuel: (vehicleName) => {
        if (accountRef.current.walletOli < 3) {
          showToast('Tam depo yakıt için 3 OLI gerekiyor');
          return;
        }
        setAccount((prev) => ({
          ...prev,
          walletOli: prev.walletOli - 3,
          financialHistory: recordFinance(prev, { spending: 3 }, getCurrentGameDay()),
        }));
        engineRef.current?.fillActiveVehicleFuel();
        showToast(`${vehicleName} deposu %100 dolduruldu (-3 OLI)!`);
      },
      onInteractVendor: (vendor) => handleInteractVendor(vendor),
      onInspectMuseumExhibit: (exhibit) => handleInspectExhibit(exhibit),
      onMemorialStart: () => {
        pushNews(
          '7 Mart Anma Günü (21:15) — Olipstan Sessiz Saygı Duruşunda',
          'Saat tam 21:15 itibarıyla Olipstan genelinde anma alarmları çaldı, bayraklar yarıya indirildi ve şehir trafiği saygı duruşu için durdu.',
          'Son Dakika',
          true
        );
      },
      onMemorialEnd: () => {},
      onWeaponFired: (weaponId) => {
        const spec = WEAPON_CATALOG.find((w) => w.id === weaponId);
        if (!spec) return false;
        if (spec.category === 'melee') return true;
        const slot = accountRef.current.weapons[weaponId];
        if (!slot?.owned || slot.ammo <= 0) {
          showToast('Mermi tükendi! OlipSavunma mağazasından cephane alın.');
          return false;
        }
        setAccount((prev) => {
          const cur = prev.weapons[weaponId] ?? { owned: true, ammo: 0 };
          return {
            ...prev,
            weapons: {
              ...prev.weapons,
              [weaponId]: { ...cur, ammo: Math.max(0, cur.ammo - 1) },
            },
          };
        });
        return true;
      },
      onNpcDefeated: (npc, wasHostile) => {
        if (wasHostile) {
          soundEngine.playCash();
          setAccount((prev) => ({ ...prev, walletOli: prev.walletOli + 20 }));
          showToast(`${npc.name} etkisiz hale getirildi (+20 OLI)!`);
        } else {
          showToast(`${npc.name} vuruldu!`);
        }
      },
      onPlayerDamaged: (amount, reason) => {
        const curHp = engineRef.current?.getPlayerHp() ?? 100;
        const nextHp = Math.max(0, curHp - amount);
        engineRef.current?.setPlayerHp(nextHp);
        if (nextHp <= 0) {
          setAccount((prev) => ({ ...prev, hp: 0 }));
          engineRef.current?.triggerPlayerDeath(reason);
        } else {
          setAccount((prev) => ({ ...prev, hp: nextHp }));
          showToast(`${reason} (-${amount} Can)`);
        }
      },
      onPlayerRespawnAfterDeath: () => {
        setAccount((prev) => {
          const fee = Math.min(prev.walletOli, 15);
          return {
            ...prev,
            hp: 100,
            energy: 100,
            walletOli: Math.max(0, prev.walletOli - fee),
            financialHistory: recordFinance(prev, { spending: fee }, getCurrentGameDay()),
          };
        });
        showToast('Ağır yaralandın! OlipAmbulans seni OlipTıp Kliniğine getirdi (-15 OLI).');
      },
      onMedkitPickedUp: (label) => {
        soundEngine.playCash();
        setAccount((prev) => ({
          ...prev,
          hp: Math.min(100, (prev.hp ?? 100) + 65),
        }));
        showToast(`${label} alındı (+65 Can)!`);
      },
      onUseMedkit: () => {
        handleUseMedkit();
      },
      onCovertSyriaComplete: (stealthIntact, rewardOli) => {
        if (rewardOli > 0) {
          soundEngine.playCash();
          setAccount((prev) => ({
            ...prev,
            walletOli: prev.walletOli + rewardOli,
            completedMissionsCount: prev.completedMissionsCount + 1,
            financialHistory: recordFinance(prev, { incomeMission: rewardOli }, getCurrentGameDay()),
          }));
        }
        if (stealthIntact && rewardOli > 0) {
          showToast(`GİZLİ SURİYE OPERASYONU TAMAMLANDI! (+${rewardOli} OLI) · Gizlilik %100 Korundu — Basına Sızmadı.`);
        } else if (rewardOli > 0) {
          showToast(`Suriye Operasyonu Tamamlandı (+${rewardOli} OLI) · Alarm çaldı ama gizli dosyalar korundu.`);
        } else {
          showToast('Gizli Suriye operasyonundan Olipstan Askerlik Okuluna geri dönüldü.');
        }
      },
      onUnderwaterTreasureCollected: (_id, label, rewardOli, collectedCount, totalCount, allDoneBonus) => {
        soundEngine.playCash();
        setAccount((prev) => ({
          ...prev,
          walletOli: prev.walletOli + rewardOli,
          financialHistory: recordFinance(prev, { incomeMintStunt: rewardOli }, getCurrentGameDay()),
        }));
        if (allDoneBonus) {
          showToast(
            `TÜM BATIK HAZİNELER BULUNDU (${collectedCount}/${totalCount})! ${label} (+${rewardOli} OLI Bonus)!`
          );
          pushNews(
            'Olipstan Denizi Batık Hazinesi Keşfedildi!',
            `${label} dahil olmak üzere ${totalCount} batık sandığın tamamı dalgıç tarafından çıkarıldı (+${rewardOli} OLI).`,
            'Şehir',
            false
          );
        } else {
          showToast(`Batık Hazine Bulundu: ${label} (+${rewardOli} OLI · ${collectedCount}/${totalCount})`);
        }
      },
      onWakeUp: (hoursSlept) => {
        setAccount((prev) => ({ ...prev, energy: 100, hp: 100 }));
        showToast(`+${hoursSlept} saat uyudun! Can & Enerji %100 yenilendi.`);
      },
      onAircraftCrash: (info) => {
        const nowStr = getFormattedTime(timeRef.current);
        const code = info.stage === 'falling' ? '911 ACİL · DÜŞÜŞ' : '911 SON DAKİKA';
        const targetLabel = info.impactTarget ? `${info.impactTarget} noktasına` : `${info.district} bölgesine`;
        const title =
          info.stage === 'falling'
            ? `911 ACİL: ${info.vehicleName} Hasar Aldı — İrtifa Kaybediyor!`
            : `911 SON DAKİKA: ${info.vehicleName} ${targetLabel} Çakıldı!`;
        const subtitle =
          info.stage === 'falling'
            ? `${info.district} semalarında hava aracı kontrolünü kaybetti! Paraşüt acil çıkışı [X] devrede, 911 alarmları çalıyor.`
            : `${info.district} bölgesinde şiddetli çarpışma ve yangın! Olipİtfaiye 110, OlipAmbulans 112 ve OlipPolice ekipleri acil müdahalede.`;

        setBreakingBroadcast({
          id: `bc_${Date.now()}`,
          code,
          title,
          subtitle,
          district: info.district,
          vehicleName: info.vehicleName,
          timestamp: nowStr,
        });
        if (broadcastTimerRef.current) {
          window.clearTimeout(broadcastTimerRef.current);
        }
        broadcastTimerRef.current = window.setTimeout(() => {
          setBreakingBroadcast(null);
        }, 16000);

        pushNews(title, subtitle, 'Son Dakika', true);
        pushMessage(
          '911 Acil · OlipstanNews',
          'Acil Yayın Masası',
          `${title} (${info.district} · ${nowStr}). Olipİtfaiye ve OlipAmbulans sirenlerle olay yerine sevk edildi!`,
          ['Durum kontrol altında', 'Canlı yayını aç']
        );
        setSakaapMessages((prev) => [
          ...prev,
          {
            id: `sk_crash_${Date.now()}`,
            contactId: 'leyla',
            sender: 'Spiker Leyla · OlipstanNews',
            role: '911 Son Dakika Muhabiri',
            fromMe: false,
            text: `${title} Tüm şehir alarmda, canlı yayına bağlandık!`,
            time: nowStr,
            unread: true,
          },
        ]);

        soundEngine.speakNpcVoice(
          info.stage === 'falling'
            ? 'Acil durum! Hava aracı hasar aldı ve düşüyor! Paraşüt ile atlayın!'
            : `911 Son Dakika! ${info.district} bölgesinde hava aracı kazası! İtfaiye ve ambulans ekipleri sevk edildi!`,
          'spiker',
          true
        );

        if (info.stage === 'impact') {
          triggerCall({
            id: `call_911_${Date.now()}`,
            callerName: 'Spiker Leyla · 911 Haber Merkezi',
            callerRole: 'OlipstanNews Canlı Yayın',
            line: `${info.district} bölgesindeki ${info.vehicleName} kazası tüm kanallarda canlı yayınlanıyor! Ekipler yolda, durumunuz nedir?`,
            options: [
              {
                label: '“Kontrolü kaybettim, itfaiye ve ambulans hemen gelsin!”',
                responseToast: '911 Acil müdahale ekipleri bölgeyi güvenlik çemberine aldı.',
                newsHeadline: `911 Flaş: ${info.district} Kazasında Acil Kurtarma Operasyonu`,
              },
              {
                label: '“Paraşütle atladım, güvendeyim.”',
                responseToast: 'OlipstanNews son dakika alt yazısı güncellendi.',
                newsHeadline: `Olipli Semalarında Mucize Kurtuluş: Pilot Paraşütle Atlama Başarılı`,
              },
            ],
          });
        }
      },
      onRocketLaunched: () => {
        pushNews(
          'EVERTON Uzay Alanı: Olipstan Space Roketi Başarıyla Fırlatıldı!',
          'Doğu Yakası EVERTON üssünden yükselen milli Olipstan Space roketi gökyüzüne tırmanıyor.',
          'Son Dakika',
          true
        );
      },
      onOrbitalMissionComplete: (rewardOli) => {
        soundEngine.playCash();
        setAccount((prev) => ({
          ...prev,
          walletOli: prev.walletOli + rewardOli,
          completedMissionsCount: prev.completedMissionsCount + 1,
          financialHistory: recordFinance(prev, { incomeMission: rewardOli }, getCurrentGameDay()),
        }));
        showToast(`OlipSat-1 Yörünge Kenetlenmesi Tamamlandı! +${rewardOli} OLI Uzay Ödülü!`);
        pushNews(
          'TARİHİ UZAY GÖREVİ: OlipSat-1 İstasyonuna Kenetlenildi!',
          `Olipstan Space pilotu 245m yörüngedeki OlipSat-1 istasyonuna ulaşarak +${rewardOli} OLI devlet uzay ikramiyesi kazandı.`,
          'Son Dakika',
          true
        );
      },
      onBorderCrossed: (_cityId, cityName) => {
        pushNews(
          `Şehir Sınırı Geçişi: ${cityName}`,
          `Otoyol sınır kapısından araçla geçilerek ${cityName} bölgesine giriş yapıldı.`,
          'Ulaşım'
        );
      },
      onGoldenCoinCollected: (coinId, label, collectedCount, totalCount, allDoneBonus) => {
        setCollectedCoinIds((prev) => {
          if (prev.includes(coinId)) return prev;
          const next = [...prev, coinId];
          try {
            localStorage.setItem('olipstan_golden_coins_v1', JSON.stringify(next));
          } catch {
            // ignore storage errors
          }
          return next;
        });
        const reward = allDoneBonus ? 115 : 15;
        setAccount((prev) => ({
          ...prev,
          walletOli: prev.walletOli + reward,
          financialHistory: recordFinance(prev, { incomeMintStunt: reward }, getCurrentGameDay()),
        }));
        if (allDoneBonus) {
          showToast(`TÜM ALTIN OLI SİKKELERİ TOPLANDI (${collectedCount}/${totalCount})! +15 OLI & +100 OLI Büyük Koleksiyon Bonusu!`);
          pushNews(
            'OLİPLİ KOLEKSİYON REKORU: Tüm 12 Altın OLI Sikkesi Bulundu!',
            `Şehir ve adalardaki 12 gizli Altın OLI sikkesinin tamamını toplayan kaşif +100 OLI büyük ödüle hak kazandı.`,
            'Şehir',
            true
          );
        } else {
          showToast(`Altın OLI Sikkesi Bulundu: ${label} (+15 OLI · ${collectedCount}/${totalCount})`);
        }
      },
      onStuntBonus: (kind, label, rewardOli) => {
        setAccount((prev) => ({
          ...prev,
          walletOli: prev.walletOli + rewardOli,
          financialHistory: recordFinance(prev, { incomeMintStunt: rewardOli }, getCurrentGameDay()),
        }));
        showToast(
          kind === 'jump'
            ? `DELİCE ATLAMA! ${label} (+${rewardOli} OLI)`
            : `SÜPER DRİFT! ${label} (+${rewardOli} OLI)`
        );
      },
      onPhotoSettingsChange: (nextSettings) => {
        setPhotoSettings(nextSettings);
      },
      onTrafficPeriodChanged: ({ period, label, hour, realTimeSynced, activeTrafficCount, targetCount }) => {
        const clockStr = getFormattedTime(hour);
        const modeTag = realTimeSynced ? 'Gerçek Zamanlı Saat' : 'Oyun Saati';
        let title = '';
        let detail = '';
        let newsCat: NewsItem['category'] = 'Ulaşım';

        if (period === 'morning_rush') {
          title = `Sabah Trafiği Başladı (${clockStr})`;
          detail = `${modeTag}: Sabah iş & okul servisi yoğunluğu nedeniyle araç sayısı ${targetCount} bandına çıkarıldı (aktif ${activeTrafficCount} araç).`;
        } else if (period === 'evening_rush') {
          title = `Akşam Trafiği Yoğunlaştı (${clockStr})`;
          detail = `${modeTag}: İş çıkışı saatleri nedeniyle bulvarlarda yoğun saat trafiği başladı (${targetCount} araç hedefi, yavaş akış).`;
        } else if (period === 'night_calm') {
          title = `Gece Sakin Trafik (${clockStr})`;
          detail = `${modeTag}: Şehir caddeleri sakinleşti, trafik yoğunluğu ${targetCount} araç seviyesine düşürüldü.`;
        } else {
          title = `Gündüz Normal Trafik Akışı (${clockStr})`;
          detail = `${modeTag}: Sabah/akşam yoğunluğu dışında normal trafik akışı (${label} · ${targetCount} araç hedefi).`;
        }

        showToast(`${title} — ${label}`);
        pushMessage('OlipTrafik', `${modeTag} · ${clockStr}`, `${title}: ${detail}`, [
          'Alternatif rota kullanacağım',
          'Bildirim için teşekkürler',
        ]);
        pushNews(title, detail, newsCat, period === 'morning_rush' || period === 'evening_rush');
      },
      onDiscoverGreenRibbon: (spot) => {
        setDiscoveredRibbonSpot(spot);
        if (ribbonTimerRef.current) {
          window.clearTimeout(ribbonTimerRef.current);
        }
        ribbonTimerRef.current = window.setTimeout(() => {
          setDiscoveredRibbonSpot(null);
        }, 8500);
        setAccount((prev) => {
          const cur = prev.discoveredRibbonIds || [];
          if (cur.includes(spot.id)) return prev;
          const next = [...cur, spot.id];
          try {
            localStorage.setItem('olipstan_green_ribbons_v1', JSON.stringify(next));
          } catch {
            // ignore storage errors
          }
          return {
            ...prev,
            discoveredRibbonIds: next,
          };
        });
        showToast(`Gizli Yeşil Kurdele Bulundu: ${spot.locationName}`);
      },
      onCableCarBoard: (lineLabel) => {
        showToast(`${lineLabel} kabinine binildi — Manzarayı izleyin!`);
      },
      onCableCarExit: (stationName) => {
        showToast(`${stationName} istasyonunda inildi.`);
      },
    });
    engineRef.current = engine;
    try {
      const rawCoins = localStorage.getItem('olipstan_golden_coins_v1');
      if (rawCoins) {
        const parsed = JSON.parse(rawCoins);
        if (Array.isArray(parsed)) {
          engine.setCollectedGoldenCoins(parsed.filter((id): id is string => typeof id === 'string'));
        }
      }
      const rawRibbons = localStorage.getItem('olipstan_green_ribbons_v1');
      if (rawRibbons) {
        const parsedRibbons = JSON.parse(rawRibbons);
        if (Array.isArray(parsedRibbons)) {
          const validRibbons = parsedRibbons.filter((id): id is string => typeof id === 'string');
          engine.setDiscoveredRibbons(validRibbons);
          setAccount((prev) => ({
            ...prev,
            discoveredRibbonIds: Array.from(new Set([...(prev.discoveredRibbonIds || []), ...validRibbons])),
          }));
        }
      }
    } catch {
      // ignore storage errors
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [getCurrentGameDay, handleInspectExhibit, handleInteractVendor, handleOpenBuilding, handleUseMedkit, pushMessage, pushNews, showToast, triggerCall]);

  const handleToggleProtest = useCallback(() => {
    const active = engineRef.current?.toggleProtest() ?? false;
    if (active) {
      pushNews(
        'Olipli’de Halk Protestosu Başladı!',
        'Pankartlarla meydanlarda toplanan vatandaşlar barışçıl yürüyüş ve sloganlarla seslerini duyuruyor.',
        'Son Dakika',
        true
      );
      pushMessage(
        'OlipstanNews',
        'Sokak Muhabiri',
        'Şu anda şehir meydanında canlı protesto yayını yapıyoruz! Taleplerinizi iletmek ister misiniz?',
        ['Daha fazla OLI ve refah!', 'Barışçıl yürüyüş yapıyoruz']
      );
    }
  }, [pushMessage, pushNews]);

  // Ambient incoming calls & messages from OlipstanNews / City Contacts
  useEffect(() => {
    if (!started) return;
    const timer = window.setInterval(() => {
      if (incomingCall || activeBuilding || phoneOpen) return;
      const roll = Math.random();
      if (roll < 0.45) {
        triggerCall({
          id: `call_ambient_${Date.now()}`,
          callerName: 'OlipstanNews Stüdyosu',
          callerRole: 'Şehir Gündemi',
          line: 'Merhaba! Olipli’de halkın nabzını tutuyoruz. Bugün şehirdeki ulaşım ve ekonomi hakkında görüşünüz nedir?',
          options: [
            {
              label: '“Mossernam ve Aloto ulaşımı harika çalışıyor.”',
              responseToast: 'Görüşünüz OlipstanNews bültenine eklendi!',
              newsHeadline: 'Olipli Halkından Aloto ve Mossernam’a Tam Not',
            },
            {
              label: '“OlipBank ve OLI kuru ekonomiyi güçlü tutuyor.”',
              responseToast: 'Ekonomi yorumunuz OlipstanNews’te yayınlandı!',
              newsHeadline: 'Vatandaşlar 1 OLI = 12 USD İstikrarından Memnun',
            },
          ],
        });
      } else {
        pushMessage(
          'OlipstanNews',
          'Son Dakika SMS',
          'Gordion AVM ve OlipMarket şubelerinde Cocrar Cola, Ice Tea Şeftali ve Chips Olip stokları yenilendi!',
          ['Bilgi için teşekkürler', 'Harika haber']
        );
      }
    }, 52000);
    return () => window.clearInterval(timer);
  }, [started, incomingCall, activeBuilding, phoneOpen, triggerCall, pushMessage]);

  const handleSelectLanguage = (lang: AppLanguage) => {
    setLanguage(lang);
    persistLanguage(lang);
  };

  const handleLanguageContinue = () => {
    soundEngine.init();
    themeMusic.playMenuTheme();
    setLoadingTarget('menu');
    setScreenStage('loading');
  };

  const handleLoadingComplete = useCallback(() => {
    if (loadingTarget === 'menu') {
      setScreenStage('menu');
      themeMusic.playMenuTheme();
    } else {
      setScreenStage('playing');
      themeMusic.fadeOutIntoGameplay();
      showToast('Cem ile Olipli Şehri’ne hoş geldin! [Tab] Silahlar · [E] Binalar · [N] OlipFM');
    }
  }, [loadingTarget, showToast]);

  const handleStartNewGame = () => {
    soundEngine.init();
    setAccount(INITIAL_ACCOUNT);
    setActiveMission(null);
    setGpsTarget(null);
    setActiveBuilding(null);
    setActiveAtm(null);
    setActiveNpc(null);
    setPhoneOpen(false);
    setTvOpen(false);
    setSettingsOpen(false);
    setRadioOpen(false);
    setWalletOpen(false);
    setCharacterOpen(false);
    setWeaponWheelOpen(false);
    setSceneOpen(false);
    setLoreOpen(false);
    engineRef.current?.applySaveSnapshot({
      playerX: -8,
      playerY: 0.08,
      playerZ: -26,
      playerHeading: Math.PI,
      currentCityId: 'olipli',
      timeOfDay: 13.5,
      totalGameHours: 13.5,
      weather: 'sunny',
      autoTime: true,
      realTimeClockSync: true,
      outfitId: 'olive_street',
      radioStation: 'Kapalı',
    });
    engineRef.current?.setShoeSprintBoost(1.0);
    engineRef.current?.setActiveCharacter(PLAYABLE_CHARACTERS[0]);
    engineRef.current?.setPlayerHp(100);
    setCollectedCoinIds([]);
    setDiscoveredRibbonSpot(null);
    try {
      localStorage.removeItem('olipstan_golden_coins_v1');
      localStorage.removeItem('olipstan_green_ribbons_v1');
    } catch {
      // ignore storage errors
    }
    engineRef.current?.setCollectedGoldenCoins([]);
    engineRef.current?.setDiscoveredRibbons([]);
    setLoadingTarget('playing');
    setScreenStage('loading');
  };

  const handleContinueGame = () => {
    const save = loadGameSave();
    if (!save) return;
    soundEngine.init();
    const mergedWeapons: PlayerAccountState['weapons'] = {
      ...INITIAL_ACCOUNT.weapons,
      ...(save.account.weapons || {}),
    };
    const activeCharId: PlayableCharacterId = save.account.activeCharacterId || 'cem';
    const mergedAccount: PlayerAccountState = {
      ...INITIAL_ACCOUNT,
      ...save.account,
      hp: save.account.hp ?? 100,
      activeCharacterId: activeCharId,
      currencies: { ...INITIAL_ACCOUNT.currencies, ...(save.account.currencies || {}) },
      weapons: mergedWeapons,
      unlockedOutfits: save.account.unlockedOutfits?.length
        ? save.account.unlockedOutfits
        : INITIAL_ACCOUNT.unlockedOutfits,
      outfitId: save.account.outfitId || 'olive_street',
      equippedWeaponId: save.account.equippedWeaponId || 'fists',
      discoveredRibbonIds: save.account.discoveredRibbonIds || [],
      cableCarTickets: save.account.cableCarTickets ?? 0,
      cableCarPass: save.account.cableCarPass ?? false,
      financialHistory: save.account.financialHistory?.length
        ? save.account.financialHistory
        : buildDefaultFinancialHistory(1),
    };
    setAccount(mergedAccount);
    if (save.language) {
      setLanguage(save.language);
      persistLanguage(save.language);
    }
    engineRef.current?.applySaveSnapshot({
      ...save.engine,
      realTimeClockSync: save.engine.realTimeClockSync ?? true,
    });
    engineRef.current?.setShoeSprintBoost((mergedAccount.inventory['olip_sprint_sneaker'] || 0) > 0 ? 1.22 : 1.0);
    engineRef.current?.setPlayerHp(mergedAccount.hp);
    engineRef.current?.setDiscoveredRibbons(mergedAccount.discoveredRibbonIds || []);
    const charProf = PLAYABLE_CHARACTERS.find((c) => c.id === activeCharId) || PLAYABLE_CHARACTERS[0];
    engineRef.current?.setActiveCharacter(charProf);
    setLoadingTarget('playing');
    setScreenStage('loading');
  };

  const handleSaveGame = () => {
    const snap = engineRef.current?.getSaveSnapshot();
    if (!snap) return;
    const nowIso = new Date().toISOString();
    const saveData: GameSaveData = {
      version: 1,
      savedAt: nowIso,
      language,
      account: { ...accountRef.current, lastSavedAt: nowIso },
      engine: { ...snap, outfitId: accountRef.current.outfitId },
    };
    if (writeGameSave(saveData)) {
      setSavedGame(saveData);
      showToast(UI_TRANSLATIONS[language].hud.savedToast);
    }
  };

  const handleExitToMenu = () => {
    setActiveBuilding(null);
    setActiveAtm(null);
    setActiveNpc(null);
    setPhoneOpen(false);
    setTvOpen(false);
    setSettingsOpen(false);
    setRadioOpen(false);
    setMapOpen(false);
    setWalletOpen(false);
    setCharacterOpen(false);
    setWeaponWheelOpen(false);
    setSceneOpen(false);
    setLoreOpen(false);
    setScreenStage('menu');
    themeMusic.fadeInForMenu();
  };

  const handleQuitToTitle = () => {
    setSettingsOpen(false);
    setCharacterOpen(false);
    setScreenStage('language');
  };

  const handleBuyOutfit = (outfitId: CemOutfitId) => {
    const outfit = CEM_OUTFITS.find((o) => o.id === outfitId);
    if (!outfit) return;
    if (account.unlockedOutfits.includes(outfitId)) {
      setAccount((prev) => ({ ...prev, outfitId }));
      showToast(`${outfit.name[language]} giyildi!`);
      return;
    }
    if (account.walletOli < outfit.priceOli) {
      showToast(`${outfit.name[language]} için ${outfit.priceOli} OLI gerekiyor`);
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - outfit.priceOli,
      unlockedOutfits: [...prev.unlockedOutfits, outfitId],
      outfitId,
      financialHistory: recordFinance(prev, { spending: outfit.priceOli }, getCurrentGameDay()),
    }));
    showToast(`${outfit.name[language]} satın alındı ve giyildi (-${outfit.priceOli} OLI)!`);
  };

  const handleEquipOutfit = (outfitId: CemOutfitId) => {
    if (!account.unlockedOutfits.includes(outfitId)) return;
    const outfit = CEM_OUTFITS.find((o) => o.id === outfitId);
    setAccount((prev) => ({ ...prev, outfitId }));
    if (outfit) showToast(`${outfit.name[language]} giyildi!`);
  };

  const handleBuyWeapon = (weaponId: WeaponId) => {
    const spec = WEAPON_CATALOG.find((w) => w.id === weaponId);
    if (!spec) return;
    const existing = account.weapons[weaponId];
    if (existing?.owned) {
      handleEquipWeapon(weaponId);
      return;
    }
    if (account.walletOli < spec.priceOli) {
      showToast(`${spec.name[language]} için ${spec.priceOli} OLI gerekiyor`);
      return;
    }
    soundEngine.playCash();
    soundEngine.playWeaponSwitch();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - spec.priceOli,
      equippedWeaponId: weaponId,
      weapons: {
        ...prev.weapons,
        [weaponId]: {
          owned: true,
          ammo: spec.category === 'melee' ? 0 : spec.ammoPackSize,
        },
      },
      financialHistory: recordFinance(prev, { spending: spec.priceOli }, getCurrentGameDay()),
    }));
    showToast(`${spec.name[language]} envantere eklendi (-${spec.priceOli} OLI)!`);
  };

  const handleBuyAmmo = (weaponId: WeaponId) => {
    const spec = WEAPON_CATALOG.find((w) => w.id === weaponId);
    if (!spec || spec.category === 'melee') return;
    const slot = account.weapons[weaponId];
    if (!slot?.owned) {
      showToast('Önce silahı satın almalısınız.');
      return;
    }
    if (account.walletOli < spec.ammoPackPriceOli) {
      showToast(`Mühimmat için ${spec.ammoPackPriceOli} OLI gerekiyor`);
      return;
    }
    soundEngine.playCash();
    soundEngine.playWeaponSwitch();
    setAccount((prev) => {
      const cur = prev.weapons[weaponId] ?? { owned: true, ammo: 0 };
      return {
        ...prev,
        walletOli: prev.walletOli - spec.ammoPackPriceOli,
        weapons: {
          ...prev.weapons,
          [weaponId]: {
            ...cur,
            ammo: Math.min(spec.maxAmmo, cur.ammo + spec.ammoPackSize),
          },
        },
        financialHistory: recordFinance(prev, { spending: spec.ammoPackPriceOli }, getCurrentGameDay()),
      };
    });
    showToast(`${spec.name[language]} +${spec.ammoPackSize} mühimmat alındı (-${spec.ammoPackPriceOli} OLI)`);
  };

  const handleEquipWeapon = (weaponId: WeaponId) => {
    const slot = account.weapons[weaponId];
    if (!slot?.owned) return;
    soundEngine.playWeaponSwitch();
    setAccount((prev) => ({ ...prev, equippedWeaponId: weaponId }));
  };

  // === ECONOMY HANDLERS ===
  const handleDeposit = (amount: number) => {
    if (amount <= 0) return;
    if (account.walletOli < amount) {
      showToast('Cüzdanda yeterli OLI yok');
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - amount,
      bankOli: prev.bankOli + amount,
    }));
    showToast(`${amount} OLI OlipBank hesabına yatırıldı`);
  };

  const handleWithdraw = (amount: number) => {
    if (amount <= 0) return;
    if (account.bankOli < amount) {
      showToast('Banka hesabında yeterli OLI yok');
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli + amount,
      bankOli: prev.bankOli - amount,
    }));
    const noteDenom: OliDenom =
      amount >= 500 ? 500 : amount >= 200 ? 200 : amount >= 100 ? 100 : amount >= 50 ? 50 : amount >= 20 ? 20 : amount >= 10 ? 10 : amount >= 5 ? 5 : 1;
    engineRef.current?.triggerCashHandoff(noteDenom);
    showToast(`${amount} OLI kağıt banknot olarak cüzdana çekildi`);
  };

  const handleBorrowLoan = (amountOli: number) => {
    const clean = Math.max(0, Math.round(amountOli));
    const credit = computeCreditProfile(account);
    if (clean < 10 || clean > credit.remainingLimitOli) {
      showToast(`Kredi limiti aşılıyor (Kalan limit: ${credit.remainingLimitOli} OLI)`);
      return;
    }
    const interestOli = Math.round(clean * (credit.interestRatePct / 100) * 100) / 100;
    const totalAddedDebt = Math.round((clean + interestOli) * 100) / 100;
    soundEngine.playCash();
    setAccount((prev) => {
      const nextDebt = Math.round((prev.loanDebtOli + totalAddedDebt) * 100) / 100;
      return {
        ...prev,
        walletOli: prev.walletOli + clean,
        loanPrincipalOli: prev.loanPrincipalOli + clean,
        loanDebtOli: nextDebt,
        loanInterestRatePct: credit.interestRatePct,
        financialHistory: recordFinance(prev, { loanDebt: nextDebt }, getCurrentGameDay()),
      };
    });
    engineRef.current?.triggerCashHandoff(clean >= 500 ? 500 : clean >= 200 ? 200 : clean >= 100 ? 100 : 50);
    pushNews(
      `OlipBank Kredi Onayı: ${clean} OLI`,
      `Kredi puanı ${credit.score} olan vatandaş %${credit.interestRatePct} faizle ${clean} OLI kredi kullandı.`,
      'Ekonomi'
    );
    showToast(`${clean} OLI kredi cüzdana aktarıldı (Faiz %${credit.interestRatePct} · Toplam Borç: +${totalAddedDebt} OLI)`);
  };

  const handleRepayLoan = (amountOli: number, source: 'wallet' | 'bank') => {
    if (account.loanDebtOli <= 0) return;
    const payAmount = Math.min(account.loanDebtOli, Math.max(0, Math.round(amountOli * 100) / 100));
    if (payAmount <= 0) return;
    if (source === 'wallet' && account.walletOli < payAmount) {
      showToast('Cüzdanda yeterli nakit OLI yok');
      return;
    }
    if (source === 'bank' && account.bankOli < payAmount) {
      showToast('OlipBank hesabında yeterli bakiye yok');
      return;
    }
    soundEngine.playCash();
    const nextDebt = Math.max(0, Math.round((account.loanDebtOli - payAmount) * 100) / 100);
    const fullyPaid = nextDebt <= 0.05;
    const finalDebt = fullyPaid ? 0 : nextDebt;
    setAccount((prev) => ({
      ...prev,
      walletOli: source === 'wallet' ? prev.walletOli - payAmount : prev.walletOli,
      bankOli: source === 'bank' ? prev.bankOli - payAmount : prev.bankOli,
      loanDebtOli: finalDebt,
      loanPrincipalOli: fullyPaid ? 0 : prev.loanPrincipalOli,
      totalLoansRepaid: fullyPaid ? prev.totalLoansRepaid + 1 : prev.totalLoansRepaid,
      financialHistory: recordFinance(prev, { spending: payAmount, loanDebt: finalDebt }, getCurrentGameDay()),
    }));
    if (source === 'wallet') {
      engineRef.current?.triggerCashHandoff(payAmount >= 200 ? 200 : payAmount >= 100 ? 100 : 50);
    }
    showToast(
      fullyPaid
        ? 'Tüm kredi borcunuz kapatıldı! Kredi puanınız yükseldi!'
        : `${payAmount.toFixed(1)} OLI kredi taksiti ödendi (Kalan: ${nextDebt.toFixed(1)} OLI)`
    );
  };

  const handleExchange = (from: CurrencyCode, to: CurrencyCode, amount: number) => {
    if (amount <= 0 || from === to) return;
    const available = from === 'OLI' ? account.walletOli : account.currencies[from] || 0;
    if (available < amount) {
      showToast(`Yetersiz ${from} bakiyesi`);
      return;
    }
    const oliValue = amount / CURRENCIES[from].perOli;
    const targetAmount = oliValue * CURRENCIES[to].perOli;

    soundEngine.playCash();
    setAccount((prev) => {
      const nextCurrencies = { ...prev.currencies };
      let nextWallet = prev.walletOli;
      if (from === 'OLI') nextWallet -= amount;
      else nextCurrencies[from] = (nextCurrencies[from] || 0) - amount;

      if (to === 'OLI') nextWallet += targetAmount;
      else nextCurrencies[to] = (nextCurrencies[to] || 0) + targetAmount;

      return { ...prev, walletOli: nextWallet, currencies: nextCurrencies };
    });
    showToast(`${amount} ${from} → ${targetAmount.toFixed(2)} ${to} çevrildi`);
  };

  const handleBuyProduct = (productId: string) => {
    const prod = BRAND_PRODUCTS.find((p) => p.id === productId);
    if (!prod) return;
    if (account.walletOli < prod.priceOli) {
      showToast('Yeterli OLI bakiyeniz yok');
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - prod.priceOli,
      olipPhoneTier: prod.id === 'olipphone_15' ? 'OlipPhone 15 Pro' : prev.olipPhoneTier,
      energy: prod.category === 'ticket' ? Math.min(100, prev.energy + prod.energyGain) : prev.energy,
      inventory: {
        ...prev.inventory,
        [prod.id]: (prev.inventory[prod.id] || 0) + 1,
      },
      financialHistory: recordFinance(prev, { spending: prod.priceOli }, getCurrentGameDay()),
    }));
    if (prod.id === 'olip_sprint_sneaker') {
      engineRef.current?.setShoeSprintBoost(1.22);
      showToast(`${prod.name} giyildi! Yaya yürüme & koşu hızı kalıcı +22% arttı!`);
    } else {
      showToast(`${prod.name} satın alındı (${prod.priceOli} OLI)`);
    }
  };

  const handleOrderExpress = (productId: string) => {
    const prod = BRAND_PRODUCTS.find((p) => p.id === productId);
    if (!prod) return;
    if (account.walletOli < prod.priceOli) {
      showToast('OlipPay bakiyesi yetersiz');
      return;
    }
    soundEngine.playCash();
    if (productId === 'alazbull_drink' || productId === 'alazbull_gold') {
      const isGold = productId === 'alazbull_gold';
      const hpGain = isGold ? 35 : 15;
      const boostSec = isGold ? 60 : 40;
      const curHp = engineRef.current?.getPlayerHp() ?? accountRef.current.hp ?? 100;
      const nextHp = Math.min(100, curHp + hpGain);
      engineRef.current?.setPlayerHp(nextHp);
      engineRef.current?.activateAlazbullBoost(boostSec);
      setAccount((prev) => ({
        ...prev,
        hp: nextHp,
        walletOli: prev.walletOli - prod.priceOli,
        energy: Math.min(100, prev.energy + prod.energyGain),
        financialHistory: recordFinance(prev, { spending: prod.priceOli }, getCurrentGameDay()),
      }));
      showToast(`OlipExpress: ${prod.name} içildi (+${prod.energyGain} Enerji, +${hpGain} Can, ${boostSec}sn Boost)`);
      return;
    }
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - prod.priceOli,
      energy: Math.min(100, prev.energy + prod.energyGain),
      financialHistory: recordFinance(prev, { spending: prod.priceOli }, getCurrentGameDay()),
    }));
    showToast(`OlipExpress teslimatı: ${prod.name} tüketildi (+${prod.energyGain} Enerji)`);
  };

  const handleDrinkAlazbullNow = (productId: 'alazbull_drink' | 'alazbull_gold') => {
    const prod = BRAND_PRODUCTS.find((p) => p.id === productId);
    if (!prod) return;
    if (account.walletOli < prod.priceOli) {
      showToast(`${prod.name} için ${prod.priceOli} OLI gerekiyor`);
      return;
    }
    soundEngine.playCash();
    const isGold = productId === 'alazbull_gold';
    const hpGain = isGold ? 35 : 15;
    const boostSec = isGold ? 60 : 40;
    const curHp = engineRef.current?.getPlayerHp() ?? accountRef.current.hp ?? 100;
    const nextHp = Math.min(100, curHp + hpGain);
    engineRef.current?.setPlayerHp(nextHp);
    engineRef.current?.activateAlazbullBoost(boostSec);
    setAccount((prev) => ({
      ...prev,
      hp: nextHp,
      walletOli: prev.walletOli - prod.priceOli,
      energy: Math.min(100, prev.energy + prod.energyGain),
      financialHistory: recordFinance(prev, { spending: prod.priceOli }, getCurrentGameDay()),
    }));
    showToast(`${prod.name} içildi! (-${prod.priceOli} OLI · +${prod.energyGain} Enerji · +${hpGain} Can · ${boostSec}sn ALAZBULL Boost)`);
  };

  const handleUseItem = (productId: string) => {
    const prod = BRAND_PRODUCTS.find((p) => p.id === productId);
    if (!prod || (account.inventory[productId] || 0) <= 0) return;
    if (productId === 'yardim_kiti') {
      handleUseMedkit();
      return;
    }
    if (productId === 'ps5_olipstan_edition') {
      setAccount((prev) => ({
        ...prev,
        energy: Math.min(100, prev.energy + prod.energyGain),
      }));
      showToast(`PS5 Olipstan Edition ile oyun oynandı! (+${prod.energyGain} Enerji)`);
      return;
    }
    if (productId === 'alazbull_drink' || productId === 'alazbull_gold') {
      const isGold = productId === 'alazbull_gold';
      const hpGain = isGold ? 35 : 15;
      const boostSec = isGold ? 60 : 40;
      const curHp = engineRef.current?.getPlayerHp() ?? accountRef.current.hp ?? 100;
      const nextHp = Math.min(100, curHp + hpGain);
      engineRef.current?.setPlayerHp(nextHp);
      engineRef.current?.activateAlazbullBoost(boostSec);
      setAccount((prev) => ({
        ...prev,
        hp: nextHp,
        energy: Math.min(100, prev.energy + prod.energyGain),
        inventory: {
          ...prev.inventory,
          [productId]: prev.inventory[productId] - 1,
        },
      }));
      showToast(`${prod.name} içildi (+${prod.energyGain} Enerji, +${hpGain} Can, ${boostSec}sn ALAZBULL Boost)!`);
      return;
    }
    setAccount((prev) => ({
      ...prev,
      energy: Math.min(100, prev.energy + prod.energyGain),
      inventory: {
        ...prev.inventory,
        [productId]: prev.inventory[productId] - 1,
      },
    }));
    showToast(`${prod.name} kullanıldı (+${prod.energyGain} Enerji)`);
  };

  const handlePlayPs5 = () => {
    setAccount((prev) => ({
      ...prev,
      energy: Math.min(100, prev.energy + 40),
    }));
    showToast('PS5 Olipstan Edition oynandı! (+40 Enerji)');
  };

  const handleBookAirportFlight = (cityId: string, roundTrip: boolean) => {
    const price = roundTrip ? 180 : 50;
    if (account.walletOli < price) {
      showToast(`Bilet için ${price} OLI gerekiyor`);
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - price,
      roundTripReturnCityId: roundTrip ? 'olipli' : null,
      financialHistory: recordFinance(prev, { spending: price }, getCurrentGameDay()),
    }));
    const cityName = OLIPSTAN_CITIES.find((c) => c.id === cityId)?.name || cityId;
    pushNews(
      `Olipstan Air Oranboğa Seferi: ${cityName}`,
      `Oranboğa Havalimanı’ndan ${cityName} istikametine ${roundTrip ? 'gidiş-dönüş (180 OLI)' : 'tek yön (50 OLI)'} sefer başarıyla kalktı.`,
      'Ulaşım'
    );
    setActiveBuilding(null);
    engineRef.current?.startFlight(cityId);
  };

  const handleReturnFlight = () => {
    if (account.roundTripReturnCityId === 'olipli') {
      setAccount((prev) => ({ ...prev, roundTripReturnCityId: null }));
      engineRef.current?.startFlight('olipli');
      return;
    }
    if (account.walletOli < 50) {
      showToast('Dönüş tek yön bileti için 50 OLI gerekiyor');
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - 50,
      financialHistory: recordFinance(prev, { spending: 50 }, getCurrentGameDay()),
    }));
    engineRef.current?.startFlight('olipli');
  };

  const handleBookHotel = () => {
    if (account.walletOli < 15) {
      showToast('OlipHotel odası için 15 OLI gerekiyor');
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - 15,
      energy: 100,
      financialHistory: recordFinance(prev, { spending: 15 }, getCurrentGameDay()),
    }));
    showToast('OlipHotel süit odasında dinlenildi (Enerji %100)');
  };

  const handleBuyProperty = (b: BuildingLandmark) => {
    const price = b.buyPriceOli || 150;
    if (account.ownedPropertyIds.includes(b.id)) return;
    if (account.walletOli < price) {
      showToast(`Bu mülk için ${price} OLI gerekiyor`);
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - price,
      ownedPropertyIds: [...prev.ownedPropertyIds, b.id],
      financialHistory: recordFinance(prev, { spending: price }, getCurrentGameDay()),
    }));
    pushNews(
      `Olipli Emlak: ${b.name} Satıldı`,
      `${b.district} bölgesindeki ${b.name} ${price} OLI bedelle yeni sahibine geçti.`,
      'Ekonomi'
    );
    showToast(`Tebrikler! ${b.name} artık sizin mülkünüz!`);
  };

  const handleRestAtHome = (b: BuildingLandmark) => {
    setAccount((prev) => ({ ...prev, energy: 100 }));
    setPhoneOpen(false);
    setActiveBuilding(null);
    engineRef.current?.teleportTo(b.entranceX, b.entranceZ, b.name);
    showToast(`${b.name} evinizde dinlendiniz (Enerji %100)`);
  };

  const handleClaimEmbassyStamp = (b: BuildingLandmark) => {
    if (account.embassyStamps.includes(b.name)) return;
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      embassyStamps: [...prev.embassyStamps, b.name],
      walletOli: prev.walletOli + 10,
      financialHistory: recordFinance(prev, { incomeMission: 10 }, getCurrentGameDay()),
    }));
    pushNews(
      `Diplomatik Ziyaret: ${b.name}`,
      `Olipstan Diplomatik Bölgesi’ndeki ${b.name} resmi konuk ağırladı.`,
      'Şehir'
    );
    showToast(`${b.name} damgası alındı (+10 OLI diplomatik ödül)`);
  };

  const handleFastTravel = (b: BuildingLandmark) => {
    setPhoneOpen(false);
    engineRef.current?.teleportTo(b.entranceX, b.entranceZ, b.name);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const handlePayPoliceFine = () => {
    if (hud.wantedLevel <= 0) return;
    const cost = hud.wantedLevel * 25;
    if (account.walletOli < cost) {
      showToast(`Ceza ödemesi için ${cost} OLI gerekiyor`);
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - cost,
      financialHistory: recordFinance(prev, { spending: cost }, getCurrentGameDay()),
    }));
    engineRef.current?.clearWanted();
    pushMessage('OlipPolice', 'Ödeme Onayı', `${cost} OLI trafik cezası ödendi. Aranma kaydınız temizlendi.`);
    showToast(`OlipPolice cezası ödendi (${cost} OLI) — Aranma temizlendi`);
  };

  const handleReplyMessage = (msgId: string, reply: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, repliedText: reply, unread: false } : m))
    );
    showToast('Yanıt gönderildi');
  };

  const handleMarkMessagesRead = () => {
    setMessages((prev) => prev.map((m) => ({ ...m, unread: false })));
  };

  const handleCallNewsDesk = () => {
    pushNews(
      `Vatandaş İhbarı · ${hud.district}`,
      `${hud.district} bölgesinden OlipstanNews ihbar hattına canlı şehir raporu ulaştı.`,
      'Son Dakika',
      true
    );
    pushMessage(
      'OlipstanNews',
      'Editör Masası',
      'İhbarınız için teşekkürler! Muhabir ekibimiz haberi yayına aldı.',
      ['Rica ederim']
    );
    showToast('OlipstanNews ihbar hattı arandı — Haber yayınlandı!');
  };

  const handleSelectCallOption = (idx: number) => {
    if (!incomingCall) return;
    const opt = incomingCall.options[idx];
    if (opt) {
      showToast(opt.responseToast);
      if (opt.newsHeadline) {
        pushNews(opt.newsHeadline, 'OlipstanNews özel telefon bağlantısı üzerinden derlendi.', 'Son Dakika', true);
      }
      if (opt.missionOffer) {
        handleAcceptMission(opt.missionOffer);
      }
      if (opt.label.includes('Smash Burger')) {
        handleOrderExpress('madasco_burger');
      }
    }
    setIncomingCall(null);
    setCallAnswered(false);
  };

  const handleAcceptMission = (mission: CityMission) => {
    setActiveMission(mission);
    const target = LANDMARKS.find((b) => b.id === mission.targetBuildingId) || null;
    setGpsTarget(target);
    showToast(`Görev kabul edildi: ${mission.title} → ${mission.targetBuildingName}`);
  };

  const handleSwitchCharacter = (charId: PlayableCharacterId) => {
    const char = PLAYABLE_CHARACTERS.find((c) => c.id === charId);
    if (!char) return;
    soundEngine.init();
    setAccount((prev) => ({ ...prev, activeCharacterId: charId }));
    engineRef.current?.setActiveCharacter(char);
    setActiveNpc(null);
  };

  const handleSleep = () => {
    soundEngine.init();
    engineRef.current?.triggerSleep(8);
  };

  const handleAcceptKekoDemand = (npc: NpcProfile) => {
    const cost = npc.demandOli || 10;
    if (account.walletOli < cost) {
      showToast(`Cüzdanında ${cost} OLI yok — Kekolar saldırıya geçti!`);
      setActiveNpc(null);
      engineRef.current?.provokeKekoGroup(npc.id);
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({ ...prev, walletOli: prev.walletOli - cost }));
    setActiveNpc(null);
    showToast(`${npc.name} ile anlaşıldı (-${cost} OLI).`);
  };

  const handleRefuseKeko = (npc: NpcProfile) => {
    setActiveNpc(null);
    engineRef.current?.provokeKekoGroup(npc.id);
  };

  const handleSendSakaapMessage = (contactId: SakaapMessage['contactId'], text: string) => {
    soundEngine.init();
    soundEngine.playMessageBeep();
    const nowTime = getFormattedTime(timeRef.current);
    const myMsg: SakaapMessage = {
      id: `sk_me_${Date.now()}_${Math.random()}`,
      contactId,
      sender: 'Sen',
      role: 'Oyuncu',
      fromMe: true,
      text,
      time: nowTime,
      unread: false,
    };
    setSakaapMessages((prev) => [
      ...prev.map((m) => (m.contactId === contactId ? { ...m, unread: false } : m)),
      myMsg,
    ]);

    window.setTimeout(() => {
      let replyText = 'Mesajın ulaştı, en kısa sürede dönüş yapıyorum!';
      let replySender = 'Leyla';
      let replyRole = 'Gazeteci & Yakın Arkadaş';
      let missionOffer: CityMission | undefined;
      let quickReplies: string[] | undefined;
      const lower = text.toLowerCase();

      if (contactId === 'leyla') {
        replySender = 'Leyla';
        replyRole = 'Gazeteci & Yakın Arkadaş';
        const leylaMission = CITY_MISSIONS.find((m) => m.id === 'm_leyla_scoop') || CITY_MISSIONS[0];
        replyText = 'Harika! Fotoğraf arşivini OlipstanNews Medya Kulesine ulaştırabilirsen +55 OLI hazır.';
        missionOffer = leylaMission;
      } else if (contactId === 'serdar') {
        replySender = 'Serdar';
        replyRole = 'Pist Pilotu & Ortak';
        const serdarMission = CITY_MISSIONS.find((m) => m.id === 'm_serdar_escort') || CITY_MISSIONS[1];
        replyText = 'Süpersin! OlipRaceway pistinde test ekipmanını bekliyorum, +60 OLI payın garanti.';
        missionOffer = serdarMission;
      } else if (contactId === 'madasco') {
        replySender = 'MADASCO Sipariş';
        replyRole = 'Restoran & Kurye Hattı';
        replyText =
          'Siparişin için aşağıdaki menü butonlarından anında kurye çağırabilir veya Ticaret Meydanı şubemize uğrayabilirsin!';
        quickReplies = ['Teşekkürler, geliyorum!'];
      } else if (contactId === 'batu_keko') {
        replySender = 'Batu "Turbo" (Keko)';
        replyRole = 'Semt Tayfası';
        if (lower.includes('işinize') || lower.includes('hayır') || lower.includes('defol')) {
          replyText = 'Böyle konuşursan mahallede karşına çıkarız, ayağını denk al!';
          soundEngine.speakNpcVoice('Bize ters yaptın ha, sokakta görüşürüz!', 'keko', true);
        } else {
          replyText = 'Eyvallah, semtte bir şeye ihtiyacın olursa haber et.';
        }
      }

      soundEngine.playMessageBeep();
      setSakaapMessages((prev) => [
        ...prev,
        {
          id: `sk_re_${Date.now()}_${Math.random()}`,
          contactId,
          sender: replySender,
          role: replyRole,
          fromMe: false,
          text: replyText,
          time: getFormattedTime(timeRef.current),
          unread: false,
          quickReplies,
          missionOffer,
        },
      ]);
    }, 500);
  };

  const handlePlacePhoneCall = (contactId: 'leyla' | 'serdar' | 'madasco' | 'olipnews' | 'olippolice') => {
    soundEngine.init();
    soundEngine.playRingtone();
    if (contactId === 'olipnews') {
      handleCallNewsDesk();
      return;
    }

    const leylaMission = CITY_MISSIONS.find((m) => m.id === 'm_leyla_scoop') || CITY_MISSIONS[0];
    const serdarMission = CITY_MISSIONS.find((m) => m.id === 'm_serdar_escort') || CITY_MISSIONS[1];
    const madascoMission = CITY_MISSIONS.find((m) => m.id === 'm_madasco') || CITY_MISSIONS[2];

    let call: IncomingCall;
    if (contactId === 'leyla') {
      call = {
        id: `out_leyla_${Date.now()}`,
        callerName: 'Leyla',
        callerRole: 'Gazeteci · Özel Hat',
        line: 'Alo! Tam zamanında aradın, OlipstanNews Kulesine acil bir dosya gidecek. Görevi alıyor musun?',
        options: [
          {
            label: `Görevi Kabul Et (+${leylaMission.rewardOli} OLI)`,
            responseToast: 'Leyla’nın görevi aktif edildi!',
            missionOffer: leylaMission,
          },
          {
            label: 'Şimdilik sadece selam verdim',
            responseToast: 'Leyla: "Görüşürüz, dikkatli ol!"',
          },
        ],
      };
    } else if (contactId === 'serdar') {
      call = {
        id: `out_serdar_${Date.now()}`,
        callerName: 'Serdar',
        callerRole: 'Pist Pilotu · Özel Hat',
        line: 'Alo dostum! OlipRaceway pistinde test sürüşü için ekipman lazım, getirir misin?',
        options: [
          {
            label: `Pist Görevini Al (+${serdarMission.rewardOli} OLI)`,
            responseToast: 'Serdar’ın pist görevi başlatıldı!',
            missionOffer: serdarMission,
          },
          {
            label: 'Sonra ararım kardeşim',
            responseToast: 'Serdar: "Pistteyim, haberleşiriz!"',
          },
        ],
      };
    } else if (contactId === 'olippolice') {
      engineRef.current?.spawnEmergencyVehicle('olip_police');
      call = {
        id: `out_police_${Date.now()}`,
        callerName: 'Komiser Demir · OlipPolice 155',
        callerRole: 'Polis Acil Harekat Merkezi',
        line: '155 OlipPolice hattına bağlandınız. Bölgenize en yakın polis devriye aracını hemen yönlendirdim!',
        options: [
          {
            label: '“Teşekkürler Komiserim, ekip geldiğinde hazırız.”',
            responseToast: 'OlipPolice devriyesi sirenlerle bölgeye ulaşıyor.',
            newsHeadline: '155 OlipPolice Acil Çağrı Üzerine Hızla Devriye Sevk Etti',
          },
          {
            label: '“Asayiş durumu kontrol altında.”',
            responseToast: 'OlipPolice merkezine durum raporu iletildi.',
          },
        ],
      };
    } else {
      call = {
        id: `out_madasco_${Date.now()}`,
        callerName: 'MADASCO Restoran',
        callerRole: 'Sipariş & Kurye Hattı',
        line: 'MADASCO’ya hoş geldiniz! Sıcak Smash Burger (6 OLI) veya kurye teslimat görevi ister misiniz?',
        options: [
          {
            label: 'Konumuma Smash Burger Gönder (6 OLI)',
            responseToast: 'MADASCO kuryesi yola çıktı!',
          },
          {
            label: `MADASCO Teslimat Görevi Al (+${madascoMission.rewardOli} OLI)`,
            responseToast: 'MADASCO restoran görevi başlatıldı!',
            missionOffer: madascoMission,
          },
        ],
      };
    }

    setCallAnswered(true);
    setIncomingCall(call);
    soundEngine.speakNpcVoice(call.line, call.callerRole, true);
  };

  const handleAdoptPet = (petId: string) => {
    const pet = PET_CATALOG.find((p) => p.id === petId);
    if (!pet || account.pets.includes(petId)) return;
    if (account.walletOli < pet.priceOli) {
      showToast(`${pet.name} için ${pet.priceOli} OLI gerekiyor`);
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - pet.priceOli,
      pets: [...prev.pets, petId],
      financialHistory: recordFinance(prev, { spending: pet.priceOli }, getCurrentGameDay()),
    }));
    pushNews(
      `OlipPet Mutlu Sahiplenme: ${pet.name}`,
      `Olipli’deki bir vatandaş ${pet.name} sahiplendi ve yeni dostunu evine götürdü.`,
      'Şehir'
    );
    showToast(`${pet.name} sahiplenildi! Evinizin içinde sizi bekliyor.`);
  };

  const handleCallEmergency = (type: 'olip_ambulance' | 'olip_fire' | 'olip_police') => {
    setPhoneOpen(false);
    engineRef.current?.spawnEmergencyVehicle(type);
    const label =
      type === 'olip_ambulance'
        ? 'OlipAmbulans 112'
        : type === 'olip_fire'
        ? 'Olipİtfaiye 110'
        : 'OlipPolice 155';
    pushNews(
      `${label} Acil Sevk Edildi`,
      `${hud.district} bölgesine acil çağrı üzerine ${label} ekibi sirenlerle yönlendirildi.`,
      'Son Dakika',
      true
    );
  };

  const handleGoHome = () => {
    const homeId = account.ownedPropertyIds[0] || 'house_bahceli';
    const home = LANDMARKS.find((b) => b.id === homeId) || LANDMARKS.find((b) => b.id === 'house_bahceli');
    if (home) {
      setPhoneOpen(false);
      setActiveBuilding(null);
      setActiveNpc(null);
      setActiveAtm(null);
      setTvOpen(false);
      engineRef.current?.teleportTo(home.entranceX, home.entranceZ, home.name);
    }
  };

  const handleMomVisitAction = (action: 'meal' | 'allowance') => {
    if (action === 'meal') {
      setAccount((prev) => ({ ...prev, energy: 100 }));
      showToast('Anne Fatma Hanım’ın sıcacık yemeği yenildi (Enerji %100)!');
    } else {
      soundEngine.playCash();
      setAccount((prev) => ({ ...prev, walletOli: prev.walletOli + 25 }));
      showToast('Annen harçlık verdi (+25 OLI)!');
    }
  };

  const handleFriendHangout = (b: BuildingLandmark) => {
    setAccount((prev) => ({ ...prev, energy: Math.min(100, prev.energy + 45) }));
    showToast(`${b.name} içinde oyun konsolu oynandı ve kahve içildi (+45 Enerji)!`);
  };

  const handleDoctorHeal = () => {
    if (account.walletOli < 10) {
      showToast('Muayene ücreti için 10 OLI gerekiyor');
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - 10,
      energy: 100,
      financialHistory: recordFinance(prev, { spending: 10 }, getCurrentGameDay()),
    }));
    showToast('Doktor Arda Bey muayeneyi tamamladı (Enerji %100)!');
  };

  const handleBarberCut = (style: BarberStylePreset) => {
    if (account.walletOli < style.priceOli) {
      showToast(`Saç kesimi için ${style.priceOli} OLI gerekiyor`);
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - style.priceOli,
      financialHistory: recordFinance(prev, { spending: style.priceOli }, getCurrentGameDay()),
    }));
    engineRef.current?.setPlayerAppearance(style.hairColor, style.shirtColor);
    showToast(`OlipBerber: "${style.label}" uygulandı!`);
  };

  const handleSpawnShowroomCar = (
    type:
      | 'mossernam_suvella'
      | 'luxury'
      | 'motorcycle'
      | 'docman_sarjor_missile'
      | 'docman_meydan_missile'
      | 'docman_trx_missile'
  ) => {
    setActiveBuilding(null);
    engineRef.current?.spawnShowroomVehicle(type);
  };

  const handleToggleConcert = () => {
    const active = engineRef.current?.toggleConcert() ?? false;
    if (active) {
      pushNews(
        'Manifest Canlı Konseri Başladı!',
        'Manifest Konser Arenası’nda dev sahne ışıkları yandı, binlerce hayran şarkılara eşlik ediyor.',
        'Şehir',
        true
      );
      pushMessage(
        'Manifest Fan Club',
        'Konser Bildirimi',
        'Sahne ışıkları açıldı! Manifest canlı performansı şu an arenada devam ediyor.',
        ['Harika konser!', 'VIP alandayım']
      );
    }
  };

  const handleAquaparkSlide = () => {
    if (account.walletOli < 5) {
      showToast('Aquapark kaydırağı için 5 OLI gerekiyor');
      return;
    }
    soundEngine.init();
    soundEngine.playSplash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - 5,
      energy: Math.min(100, prev.energy + 45),
      financialHistory: recordFinance(prev, { spending: 5 }, getCurrentGameDay()),
    }));
    showToast('Olipli Aquapark dev su kaydırağından kayıldı (+45 Enerji)!');
  };

  const handleGymWorkout = () => {
    if (account.walletOli < 3) {
      showToast('Salon girişi için 3 OLI gerekiyor');
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - 3,
      energy: Math.min(100, prev.energy + 35),
      financialHistory: recordFinance(prev, { spending: 3 }, getCurrentGameDay()),
    }));
    showToast('OlipSpor Salonu’nda antrenman tamamlandı (+35 Enerji)!');
  };

  const handleMetroTopUp = (amountOli: number) => {
    if (amountOli <= 0) return;
    if (account.walletOli < amountOli) {
      showToast(`OlipKart yüklemesi için ${amountOli} OLI gerekiyor`);
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - amountOli,
      olipKartBalance: prev.olipKartBalance + amountOli,
      financialHistory: recordFinance(prev, { spending: amountOli }, getCurrentGameDay()),
    }));
    showToast(`OlipKart’a +${amountOli} OLI yüklendi`);
  };

  const handleBuyMetroPass = () => {
    if (account.olipKartUnlimited) return;
    if (account.walletOli < METRO_PASS_COST_OLI) {
      showToast(`Sınırsız abonman için ${METRO_PASS_COST_OLI} OLI gerekiyor`);
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - METRO_PASS_COST_OLI,
      olipKartUnlimited: true,
      financialHistory: recordFinance(prev, { spending: METRO_PASS_COST_OLI }, getCurrentGameDay()),
    }));
    pushNews(
      'OlipMetro Sınırsız Abonman Aktif',
      'Olipli vatandaşı OlipKart Sınırsız Günlük Abonman paketine geçti.',
      'Ulaşım'
    );
    showToast('OlipKart Sınırsız Metro Abonmanı aktif edildi!');
  };

  const handleMetroTravel = (destStation: BuildingLandmark) => {
    if (!account.olipKartUnlimited) {
      if (account.olipKartBalance >= METRO_RIDE_COST_OLI) {
        setAccount((prev) => ({
          ...prev,
          olipKartBalance: prev.olipKartBalance - METRO_RIDE_COST_OLI,
          visitedBuildingIds: prev.visitedBuildingIds.includes(destStation.id)
            ? prev.visitedBuildingIds
            : [...prev.visitedBuildingIds, destStation.id],
        }));
      } else if (account.walletOli >= METRO_RIDE_COST_OLI) {
        setAccount((prev) => ({
          ...prev,
          walletOli: prev.walletOli - METRO_RIDE_COST_OLI,
          visitedBuildingIds: prev.visitedBuildingIds.includes(destStation.id)
            ? prev.visitedBuildingIds
            : [...prev.visitedBuildingIds, destStation.id],
        }));
      } else {
        showToast(`OlipKart bakiyesi yetersiz (${METRO_RIDE_COST_OLI} OLI gerekiyor) — Biletmatik’ten yükleyin`);
        return;
      }
    } else {
      setAccount((prev) => ({
        ...prev,
        visitedBuildingIds: prev.visitedBuildingIds.includes(destStation.id)
          ? prev.visitedBuildingIds
          : [...prev.visitedBuildingIds, destStation.id],
      }));
    }
    setActiveBuilding(null);
    engineRef.current?.rideMetroTo(destStation);
  };

  const handleRideFerrisWheel = () => {
    if (account.walletOli < 5) {
      showToast('Dönme Dolap bileti için 5 OLI gerekiyor');
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - 5,
      energy: Math.min(100, prev.energy + 50),
      financialHistory: recordFinance(prev, { spending: 5 }, getCurrentGameDay()),
    }));
    showToast('Olipli Lunapark 34m Dönme Dolap turu tamamlandı (+50 Enerji)!');
  };

  const handleSpinPrizeWheel = (): { label: string; rewardOli: number; energyGain: number } | null => {
    if (account.walletOli < 5) {
      showToast('Şans Çarkı için 5 OLI gerekiyor');
      return null;
    }
    const outcomes = [
      { label: 'Büyük Ödül: +50 OLI!', rewardOli: 50, energyGain: 15 },
      { label: 'Süper Ödül: +25 OLI!', rewardOli: 25, energyGain: 10 },
      { label: 'Şanslı Çeviriş: +10 OLI!', rewardOli: 10, energyGain: 10 },
      { label: 'Lunapark İkramı: +40 Enerji & 5 OLI İade!', rewardOli: 5, energyGain: 40 },
    ];
    const roll = Math.random();
    const picked = roll < 0.12 ? outcomes[0] : roll < 0.36 ? outcomes[1] : roll < 0.68 ? outcomes[2] : outcomes[3];
    soundEngine.init();
    soundEngine.playWheelWin();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - 5 + picked.rewardOli,
      energy: Math.min(100, prev.energy + picked.energyGain),
      financialHistory: recordFinance(prev, { spending: 5, incomeMintStunt: picked.rewardOli }, getCurrentGameDay()),
    }));
    if (picked.rewardOli >= 25) {
      pushNews(
        `Olipli Lunapark Şanslısı: ${picked.rewardOli} OLI Kazandı!`,
        'Kuzeydoğu Lunapark Şans Çarkı’nda bir ziyaretçi büyük ödülü yakaladı.',
        'Şehir'
      );
    }
    showToast(`Olipli Şans Çarkı: ${picked.label}`);
    return picked;
  };

  const handlePaintVehicle = (hex: number, label: string) => {
    if (account.walletOli < 5) {
      showToast('3D Araç Boyama için 5 OLI gerekiyor');
      return;
    }
    const paintedName = engineRef.current?.repaintVehicle(hex);
    if (!paintedName) {
      showToast('Yakında veya son sürülen bir araç bulunamadı — dışarıdaki garaj aracına binip tekrar deneyin');
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - 5,
      financialHistory: recordFinance(prev, { spending: 5 }, getCurrentGameDay()),
    }));
    showToast(`${paintedName} canlı 3D olarak "${label}" rengine boyandı!`);
  };

  const handleUnlockTurbo = () => {
    if (account.turboUnlocked) return;
    if (account.walletOli < 20) {
      showToast('OlipEnergy Turbo Paketi için 20 OLI gerekiyor');
      return;
    }
    soundEngine.init();
    soundEngine.playWheelWin();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - 20,
      turboUnlocked: true,
      financialHistory: recordFinance(prev, { spending: 20 }, getCurrentGameDay()),
    }));
    engineRef.current?.setTurboUnlocked(true);
    pushNews(
      'OlipEnergy Turbo Modifiyesi Hizmette!',
      'Modifiye Garajı’nda Turbo Paketi yükleyen sürücüler [Shift] ile ekstra güç elde ediyor.',
      'Ulaşım'
    );
    showToast('OlipEnergy Turbo Paketi yüklendi! Sürüşte [Shift] basılı tutun!');
  };

  const handleGarageService = () => {
    if (account.walletOli < 4) {
      showToast('Yakıt & Bakım için 4 OLI gerekiyor');
      return;
    }
    soundEngine.playCash();
    engineRef.current?.fillActiveVehicleFuel();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - 4,
      energy: 100,
      financialHistory: recordFinance(prev, { spending: 4 }, getCurrentGameDay()),
    }));
    showToast('OlipEnergy 98 yakıt dolduruldu & tam bakım yapıldı (Enerji %100)!');
  };

  const handleShoeCareService = () => {
    if (account.walletOli < 4) {
      showToast('Lostra boyama & tamir için 4 OLI gerekiyor');
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - 4,
      energy: Math.min(100, prev.energy + 24),
      financialHistory: recordFinance(prev, { spending: 4 }, getCurrentGameDay()),
    }));
    showToast('Kerim Usta ayakkabılarınızı boyayıp tabanını yeniledi (+24 Enerji)!');
  };

  const handleMechanicService = (
    mode: 'full_repair' | 'engine_tune' | 'tire_brake' | 'oil_service',
    priceOli: number
  ) => {
    if (account.walletOli < priceOli) {
      showToast(`Bu tamir işlemi için ${priceOli} OLI gerekiyor`);
      return;
    }
    const res = engineRef.current?.repairVehicleAtMechanic(mode);
    if (!res) {
      showToast('Tamir için yakında veya son sürdüğünüz bir araç bulunamadı! Dışarıda bir araca binin.');
      return;
    }
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - priceOli,
      financialHistory: recordFinance(prev, { spending: priceOli }, getCurrentGameDay()),
    }));
    showToast(`${res.vehicleName}: ${res.details}`);
  };

  const handleRefuelAtStation = () => {
    if (account.walletOli < 3) {
      showToast('Full depo yakıt için 3 OLI gerekiyor');
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - 3,
      financialHistory: recordFinance(prev, { spending: 3 }, getCurrentGameDay()),
    }));
    const filledName = engineRef.current?.fillActiveVehicleFuel();
    showToast(
      filledName
        ? `OlipOil Benzinci: ${filledName} deposu %100 dolduruldu (-3 OLI)!`
        : 'OlipOil Benzinci: Yakıt fişi alındı (-3 OLI)!'
    );
  };

  const handleCarWash = () => {
    if (account.walletOli < 5) {
      showToast('OlipWash Oto Yıkama için 5 OLI gerekiyor');
      return;
    }
    soundEngine.init();
    soundEngine.playSplash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - 5,
      energy: Math.min(100, prev.energy + 25),
      financialHistory: recordFinance(prev, { spending: 5 }, getCurrentGameDay()),
    }));
    showToast('OlipWash Otomatik Oto Yıkama tamamlandı & kahve ikramı (+25 Enerji)!');
  };

  const handleBusTravel = (destStop: BuildingLandmark) => {
    if (!account.olipKartUnlimited) {
      if (account.olipKartBalance >= BUS_RIDE_COST_OLI) {
        setAccount((prev) => ({
          ...prev,
          olipKartBalance: prev.olipKartBalance - BUS_RIDE_COST_OLI,
          visitedBuildingIds: prev.visitedBuildingIds.includes(destStop.id)
            ? prev.visitedBuildingIds
            : [...prev.visitedBuildingIds, destStop.id],
        }));
      } else if (account.walletOli >= BUS_RIDE_COST_OLI) {
        setAccount((prev) => ({
          ...prev,
          walletOli: prev.walletOli - BUS_RIDE_COST_OLI,
          visitedBuildingIds: prev.visitedBuildingIds.includes(destStop.id)
            ? prev.visitedBuildingIds
            : [...prev.visitedBuildingIds, destStop.id],
        }));
      } else {
        showToast(`Otobüs bileti için ${BUS_RIDE_COST_OLI} OLI gerekiyor`);
        return;
      }
    } else {
      setAccount((prev) => ({
        ...prev,
        visitedBuildingIds: prev.visitedBuildingIds.includes(destStop.id)
          ? prev.visitedBuildingIds
          : [...prev.visitedBuildingIds, destStop.id],
      }));
    }
    setActiveBuilding(null);
    engineRef.current?.rideBusTo(destStop);
  };

  const handleStartRaceway = () => {
    setActiveBuilding(null);
    engineRef.current?.startRacewayChallenge();
  };

  const handlePublishNewsReport = (headline: string) => {
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli + 35,
      financialHistory: recordFinance(prev, { incomeBusiness: 35 }, getCurrentGameDay()),
    }));
    pushNews(
      headline,
      'OlipstanNews Canlı Yayın Stüdyosu’ndan vatandaş muhabiri bağlantısıyla yayınlandı.',
      'Son Dakika',
      true
    );
    showToast('Haber bülteniniz OlipstanNews’te yayınlandı (+35 OLI telif)!');
  };

  const handleParkVehicle = (garage: BuildingLandmark, slotCode: string) => {
    const rec = engineRef.current?.parkVehicleInGarage(garage, slotCode);
    if (!rec) {
      showToast('Yakında park edilecek uygun bir araç bulunamadı.');
      return;
    }
    showToast(`${rec.vehicleName}, ${garage.name} [${slotCode}] alanına park edildi.`);
  };

  const handleRetrieveParkedVehicle = (
    vehicleId: string,
    garage: BuildingLandmark,
    valetTransfer: boolean
  ) => {
    const rec = hud.parkedVehicles.find((p) => p.vehicleId === vehicleId);
    if (!rec) return;
    const elapsedHours = Math.max(
      1,
      Math.ceil(Math.max(0.2, hud.totalGameHours - rec.parkedAtGameHour))
    );
    const totalFee = elapsedHours * rec.hourlyRateOli + (valetTransfer ? 2 : 0);
    if (account.walletOli < totalFee) {
      showToast(`Otopark ücreti için ${totalFee} OLI gerekiyor`);
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - totalFee,
      financialHistory: recordFinance(prev, { spending: totalFee }, getCurrentGameDay()),
    }));
    const v = engineRef.current?.retrieveParkedVehicle(vehicleId, garage);
    setActiveBuilding(null);
    if (v) {
      engineRef.current?.exitBuildingInterior(true);
      showToast(`${v.name} teslim alındı (-${totalFee} OLI park ücreti).`);
    }
  };

  const handleBuyVehicle = (item: VehicleShopItem) => {
    if (account.walletOli < item.priceOli) {
      showToast(`${item.name.tr} için ${item.priceOli} OLI gerekiyor`);
      return;
    }
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - item.priceOli,
      ownedVehicleTypes: prev.ownedVehicleTypes.includes(item.type)
        ? prev.ownedVehicleTypes
        : [...prev.ownedVehicleTypes, item.type],
      financialHistory: recordFinance(prev, { spending: item.priceOli }, getCurrentGameDay()),
    }));
    setActiveBuilding(null);
    engineRef.current?.spawnPurchasedVehicle(item);
    pushNews(
      `Yeni Araç Satışı: ${item.name.tr}`,
      `Mossernam Galeri’den ${item.priceOli} OLI bedelle ${item.name.tr} teslim alındı.`,
      'Ekonomi'
    );
  };

  const handleCldPrayerRest = () => {
    setAccount((prev) => ({ ...prev, energy: Math.min(100, prev.energy + 30) }));
    showToast('CLD Namaz Meclisi’nde huzurla dinlenildi (+30 Enerji).');
  };

  const handleFerryTransfer = (toIsland: boolean, destIsland: 'olive' | 'fiji' = 'olive') => {
    if (toIsland) {
      const price = destIsland === 'fiji' ? 8 : 5;
      const islandLabel = destIsland === 'fiji' ? 'Fiji Adaları' : 'Zeytin Adası';
      if (account.walletOli < price) {
        showToast(`${islandLabel} feribot bileti için ${price} OLI gerekiyor`);
        return;
      }
      soundEngine.playCash();
      setAccount((prev) => ({
        ...prev,
        walletOli: prev.walletOli - price,
        financialHistory: recordFinance(prev, { spending: price }, getCurrentGameDay()),
      }));
    }
    setActiveBuilding(null);
    engineRef.current?.teleportToIslandFerry(toIsland, destIsland);
  };

  const handleLaunchRocket = () => {
    setActiveBuilding(null);
    engineRef.current?.launchSpaceRocket();
  };

  const handleBoardRocket = () => {
    setActiveBuilding(null);
    engineRef.current?.boardSpaceRocket();
  };

  const handleSpawnSpaceRover = () => {
    setActiveBuilding(null);
    engineRef.current?.spawnSpaceRover();
  };

  const handleSummonTaxi = () => {
    setActiveBuilding(null);
    engineRef.current?.summonTaxiToMe();
  };

  const handlePayPrisonBail = () => {
    const bail = hud.prisonBailOli || 35;
    if (account.walletOli < bail) {
      showToast(`Kefalet için ${bail} OLI gerekiyor`);
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - bail,
      financialHistory: recordFinance(prev, { spending: bail }, getCurrentGameDay()),
    }));
    setActiveBuilding(null);
    engineRef.current?.payPrisonBail();
  };

  const handlePrisonExercise = () => {
    setActiveBuilding(null);
    engineRef.current?.exerciseInPrison();
  };

  const handlePrisonBreak = () => {
    setActiveBuilding(null);
    engineRef.current?.attemptPrisonBreak();
  };

  const handleChangeRingtone = (id: RingtoneId) => {
    engineRef.current?.setRingtone(id);
    showToast('OlipPhone zil sesi güncellendi!');
  };

  const handleMintBanknotes = (denom: 50 | 100 | 200 | 500) => {
    const now = Date.now();
    if (now - mintCooldownRef.current < 12000) {
      const left = Math.ceil((12000 - (now - mintCooldownRef.current)) / 1000);
      showToast(`Darphane basım hattı soğuyor (${left} sn bekleyin)...`);
      return;
    }
    mintCooldownRef.current = now;
    soundEngine.playCash();
    engineRef.current?.triggerCashHandoff(denom);
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli + denom,
      financialHistory: recordFinance(prev, { incomeMintStunt: denom }, getCurrentGameDay()),
    }));
    showToast(`OlipDarphane: Yeni seri numaralı ${denom} OLI banknot basıldı ve cüzdana aktarıldı!`);
  };

  const handleMintReserveShift = () => {
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli + 30,
      energy: Math.max(10, prev.energy - 10),
      financialHistory: recordFinance(prev, { incomeMintStunt: 30 }, getCurrentGameDay()),
    }));
    showToast('OlipDarphane rezerv kalite kontrol vardiyası tamamlandı (+30 OLI)!');
  };

  const handleMosquePray = () => {
    const curHp = engineRef.current?.getPlayerHp() ?? account.hp ?? 100;
    const nextHp = Math.min(100, curHp + 20);
    engineRef.current?.setPlayerHp(nextHp);
    setAccount((prev) => ({
      ...prev,
      energy: Math.min(100, prev.energy + 40),
      hp: nextHp,
    }));
    showToast('Olipstan Ulu Camii’nde huzurla ibadet edildi (+40 Enerji, +20 Can).');
  };

  const handleMosqueDonate = (amountOli: number) => {
    if (account.walletOli < amountOli) {
      showToast(`Sadaka için ${amountOli} OLI gerekiyor`);
      return;
    }
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli - amountOli,
      energy: Math.min(100, prev.energy + 15),
      financialHistory: recordFinance(prev, { spending: amountOli }, getCurrentGameDay()),
    }));
    showToast(`Olipstan Ulu Camii yardım kutusuna ${amountOli} OLI sadaka bırakıldı (+15 Enerji).`);
  };

  const handleStartCovertSyria = () => {
    soundEngine.init();
    engineRef.current?.startCovertSyriaMission();
    showToast('Gizli Suriye Taktik Bölgesine helikopterle intikal edildi! Sessiz kal!');
  };

  const handleClaimFreeMedkit = () => {
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        yardim_kiti: (prev.inventory['yardim_kiti'] || 0) + 1,
      },
    }));
    showToast('Saha Yardım Kiti çantana eklendi! Kullanmak için [U] tuşuna bas.');
  };

  const handleOfficeWork = () => {
    soundEngine.playCash();
    setAccount((prev) => ({
      ...prev,
      walletOli: prev.walletOli + 35,
      energy: Math.max(10, prev.energy - 10),
      financialHistory: recordFinance(prev, { incomeBusiness: 35 }, getCurrentGameDay()),
    }));
    showToast('OlipPlaza ofis mesaisi tamamlandı (+35 OLI)!');
  };

  const handleSaluteFlag = () => {
    setAccount((prev) => ({
      ...prev,
      energy: Math.min(100, prev.energy + 15),
    }));
    showToast('320m Dünyanın En Uzun Olipstan Bayrağına saygı selamı verildi (+15 Enerji)!');
  };

  const handleLayMemorialWreath = () => {
    soundEngine.playDoor();
    setAccount((prev) => ({ ...prev, energy: Math.min(100, prev.energy + 10) }));
    showToast('7 Mart Anma Anıtı’na Zeytin Dalı çelengi bırakıldı ve saygı duruşunda bulunuldu.');
    pushNews(
      '7 Mart Anma Anıtı’na Vatandaş Çelengi Bırakıldı',
      'Devlet Meydanı’ndaki 7 Mart Anıtı’nda saygı duruşu ve anma ziyareti gerçekleştirildi.',
      'Şehir'
    );
  };

  const handleStandInTribute = () => {
    showToast('Saat 21.15 — Olipstan halkıyla birlikte saygı duruşunda duruyorsunuz.');
  };

  const handleStartCashPurchase = (item: PendingCashPurchase) => {
    setPendingCashPurchase(item);
  };

  const handleCompleteCashPurchase = (finalPriceOli: number, tenderedNote: OliDenom) => {
    if (!pendingCashPurchase) return;
    if (account.walletOli < finalPriceOli) {
      showToast('Cüzdanda yeterli fiziksel OLI yok');
      setPendingCashPurchase(null);
      return;
    }
    soundEngine.playCash();
    engineRef.current?.triggerCashHandoff(tenderedNote);
    const prod = BRAND_PRODUCTS.find((p) => p.id === pendingCashPurchase.itemId);
    const isAlazDrink =
      pendingCashPurchase.itemId === 'alazbull_drink' || pendingCashPurchase.itemId === 'alazbull_gold';
    let nextHpAfterDrink: number | undefined;
    if (isAlazDrink) {
      const isGold = pendingCashPurchase.itemId === 'alazbull_gold';
      const curHp = engineRef.current?.getPlayerHp() ?? accountRef.current.hp ?? 100;
      nextHpAfterDrink = Math.min(100, curHp + (isGold ? 35 : 15));
      engineRef.current?.setPlayerHp(nextHpAfterDrink);
      engineRef.current?.activateAlazbullBoost(isGold ? 60 : 40);
    }
    setAccount((prev) => ({
      ...prev,
      ...(nextHpAfterDrink !== undefined ? { hp: nextHpAfterDrink } : {}),
      walletOli: Math.max(0, Math.round((prev.walletOli - finalPriceOli) * 100) / 100),
      energy:
        pendingCashPurchase.energyGain > 0
          ? Math.min(100, prev.energy + pendingCashPurchase.energyGain)
          : prev.energy,
      olipPhoneTier: pendingCashPurchase.itemId === 'olipphone_15' ? 'OlipPhone 15 Pro' : prev.olipPhoneTier,
      inventory:
        prod && !isAlazDrink
          ? {
              ...prev.inventory,
              [prod.id]: (prev.inventory[prod.id] || 0) + 1,
            }
          : prev.inventory,
      financialHistory: recordFinance(prev, { spending: finalPriceOli }, getCurrentGameDay()),
    }));
    showToast(
      isAlazDrink
        ? `${pendingCashPurchase.itemName} nakit ${tenderedNote} OLI ile alındı ve içildi! (ALAZBULL Boost aktif)`
        : `${pendingCashPurchase.itemName} nakit ${tenderedNote} OLI banknotla alındı (-${finalPriceOli} OLI${
            pendingCashPurchase.energyGain > 0 ? `, +${pendingCashPurchase.energyGain} Enerji` : ''
          })`
    );
    setPendingCashPurchase(null);
  };

  const handleDistrictEnergyAction = (label: string, energyGain: number) => {
    setAccount((prev) => ({ ...prev, energy: Math.min(100, prev.energy + energyGain) }));
    showToast(`${label} (+${energyGain} Enerji)`);
  };

  const handleBuyCableCarTicket = (isPass: boolean) => {
    if (isPass) {
      if (account.cableCarPass) return;
      if (account.walletOli < TELEFERIK_PASS_COST_OLI) {
        showToast(`Sınırsız Teleferik Paso için ${TELEFERIK_PASS_COST_OLI} OLI gerekiyor`);
        return;
      }
      soundEngine.playCash();
      setAccount((prev) => ({
        ...prev,
        walletOli: prev.walletOli - TELEFERIK_PASS_COST_OLI,
        cableCarPass: true,
        financialHistory: recordFinance(prev, { spending: TELEFERIK_PASS_COST_OLI }, getCurrentGameDay()),
      }));
      showToast(`Sınırsız Olipstan Teleferik Paso aktif edildi (-${TELEFERIK_PASS_COST_OLI} OLI)!`);
    } else {
      if (account.walletOli < TELEFERIK_TICKET_COST_OLI) {
        showToast(`Tek biniş teleferik bileti için ${TELEFERIK_TICKET_COST_OLI} OLI gerekiyor`);
        return;
      }
      soundEngine.playCash();
      setAccount((prev) => ({
        ...prev,
        walletOli: prev.walletOli - TELEFERIK_TICKET_COST_OLI,
        cableCarTickets: (prev.cableCarTickets || 0) + 1,
        financialHistory: recordFinance(prev, { spending: TELEFERIK_TICKET_COST_OLI }, getCurrentGameDay()),
      }));
      showToast(`1 adet Teleferik Bileti alındı (-${TELEFERIK_TICKET_COST_OLI} OLI).`);
    }
  };

  const handleBoardCableCar = (stationId: string) => {
    if (!accountRef.current.cableCarPass) {
      const tickets = accountRef.current.cableCarTickets || 0;
      if (tickets > 0) {
        soundEngine.playDoor();
        setAccount((prev) => ({
          ...prev,
          cableCarTickets: Math.max(0, (prev.cableCarTickets || 1) - 1),
        }));
      } else if (accountRef.current.walletOli >= TELEFERIK_TICKET_COST_OLI) {
        soundEngine.playCash();
        setAccount((prev) => ({
          ...prev,
          walletOli: prev.walletOli - TELEFERIK_TICKET_COST_OLI,
          financialHistory: recordFinance(prev, { spending: TELEFERIK_TICKET_COST_OLI }, getCurrentGameDay()),
        }));
        showToast(`Gişeden teleferik bileti alındı (-${TELEFERIK_TICKET_COST_OLI} OLI).`);
      } else {
        showToast(`Teleferik bileti için ${TELEFERIK_TICKET_COST_OLI} OLI gerekiyor`);
        return;
      }
    }
    setActiveBuilding(null);
    engineRef.current?.boardCableCar(stationId);
  };

  const handleDemoElectronics = (productName: string) => {
    setAccount((prev) => ({ ...prev, energy: Math.min(100, prev.energy + 10) }));
    showToast(`${productName} mağaza demo alanında test edildi! (+10 Enerji)`);
  };

  const handleNavigateVenue = (x: number, z: number, label: string) => {
    const landmarkMatch = LANDMARKS.find(
      (b) => b.name === label || (Math.abs(b.entranceX - x) < 12 && Math.abs(b.entranceZ - z) < 12)
    );
    if (landmarkMatch) {
      setGpsTarget(landmarkMatch);
    }
    setActiveBuilding(null);
    engineRef.current?.teleportTo(x, z, label);
    showToast(`Belediye etkinlik alanına gidildi: ${label}`);
  };

  const unreadMessages =
    messages.filter((m) => m.unread).length +
    sakaapMessages.filter((m) => m.unread && !m.fromMe).length;

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="relative w-screen h-screen overflow-hidden bg-zinc-950">
      {/* Dedicated WebGL Mount Container */}
      <div ref={canvasMountRef} className="fixed inset-0 w-full h-full" />

      {/* Game HUD (hidden during Photo Mode) */}
      {started && !photoModeOpen && (
        <GameHUD
          language={language}
          hud={hud}
          account={account}
          gpsTarget={gpsTarget}
          activeMission={activeMission}
          dockOpen={dockOpen}
          muted={muted}
          toast={toast}
          unreadMessages={unreadMessages}
          incomingCall={incomingCall}
          callAnswered={callAnswered}
          onToggleDock={() => setDockOpen((d) => !d)}
          onEnterExitVehicle={() => engineRef.current?.enterOrExitVehicle()}
          onInteract={() => engineRef.current?.interactNearest()}
          onExitInterior={() => engineRef.current?.exitBuildingInterior(true)}
          onTalkToNpc={() => engineRef.current?.talkToNearestNpc()}
          onToggleSiren={() => engineRef.current?.togglePlayerSiren()}
          onToggleProtest={handleToggleProtest}
          onCycleRadio={() => engineRef.current?.cycleRadio()}
          onOpenRadio={() => {
            setPhoneOpen(false);
            setActiveBuilding(null);
            setActiveNpc(null);
            setActiveAtm(null);
            setTvOpen(false);
            setSettingsOpen(false);
            setRadioOpen(true);
          }}
          onOpenTv={() => {
            setPhoneOpen(false);
            setActiveBuilding(null);
            setActiveNpc(null);
            setActiveAtm(null);
            setRadioOpen(false);
            setTvOpen(true);
          }}
          onGoHome={handleGoHome}
          onTogglePhone={() => {
            setActiveBuilding(null);
            setActiveNpc(null);
            setActiveAtm(null);
            setTvOpen(false);
            setRadioOpen(false);
            setPhoneOpen((p) => !p);
          }}
          onToggleCamera={() => engineRef.current?.toggleCamera()}
          onToggleHeadlights={() => engineRef.current?.toggleHeadlights()}
          onHonk={() => engineRef.current?.honk()}
          onToggleMute={handleToggleMute}
          onReturnFlight={handleReturnFlight}
          onAnswerCall={() => {
            setCallAnswered(true);
            soundEngine.init();
            if (incomingCall) {
              soundEngine.speakNpcVoice(incomingCall.line, incomingCall.callerRole, true);
            }
          }}
          onDeclineCall={() => {
            setIncomingCall(null);
            setCallAnswered(false);
          }}
          onSelectCallOption={handleSelectCallOption}
          onStartRace={() => engineRef.current?.startRacewayChallenge()}
          onStopRace={() => engineRef.current?.stopRacewayChallenge()}
          onToggleTaxiJob={() => engineRef.current?.toggleTaxiJob()}
          onToggleBusJob={() => engineRef.current?.toggleBusJob()}
          onToggleCargoJob={() => engineRef.current?.toggleCargoJob()}
          onToggleMarineJob={() => engineRef.current?.toggleMarineJob()}
          onRefuelVehicle={() => engineRef.current?.requestRefuelActiveVehicle()}
          onOpenSettings={() => {
            setPhoneOpen(false);
            setActiveBuilding(null);
            setTvOpen(false);
            setRadioOpen(false);
            setWalletOpen(false);
            setSettingsOpen(true);
          }}
          onStandInTribute={handleStandInTribute}
          onOpenWallet={() => {
            setPhoneOpen(false);
            setActiveBuilding(null);
            setActiveAtm(null);
            setTvOpen(false);
            setRadioOpen(false);
            setWalletOpen((v) => !v);
          }}
          onOpenWeapons={() => setWeaponWheelOpen((v) => !v)}
          onOpenCharacter={() => setCharacterOpen(true)}
          onSaveGame={handleSaveGame}
          onExitToMenu={handleExitToMenu}
          breakingBroadcast={breakingBroadcast}
          onDismissBreakingBroadcast={() => setBreakingBroadcast(null)}
          onEmergencyEject={() => engineRef.current?.triggerAircraftEmergencyEject()}
          onOpenMap={() => {
            setPhoneOpen(false);
            setActiveBuilding(null);
            setActiveNpc(null);
            setActiveAtm(null);
            setTvOpen(false);
            setRadioOpen(false);
            setSettingsOpen(false);
            setMapOpen(true);
          }}
          onSwitchCharacter={handleSwitchCharacter}
          onOpenScenes={() => {
            setPhoneOpen(false);
            setActiveBuilding(null);
            setActiveNpc(null);
            setActiveAtm(null);
            setTvOpen(false);
            setRadioOpen(false);
            setSettingsOpen(false);
            setSceneOpen(true);
          }}
          onPayPrisonBail={handlePayPrisonBail}
          onPrisonExercise={handlePrisonExercise}
          onPrisonBreak={handlePrisonBreak}
          onUseMedkit={handleUseMedkit}
          onAbortCovertMission={() => engineRef.current?.extractCovertSyriaMission(true)}
          onFireMissile={() => engineRef.current?.fireVehicleMissile()}
          onOpenPhotoMode={enterPhotoMode}
          onToggleRealTimeClock={(enabled) => engineRef.current?.setRealTimeClockSync(enabled)}
          onToggleLeftSignal={() => engineRef.current?.toggleLeftSignal()}
          onToggleRightSignal={() => engineRef.current?.toggleRightSignal()}
          onToggleHazard={() => engineRef.current?.toggleHazardLights()}
          onCycleBeam={() => engineRef.current?.cycleBeamMode()}
          onToggleFogLights={() => engineRef.current?.toggleFogLights()}
          onToggleWipers={() => engineRef.current?.toggleWipers()}
          onToggleSeatbelt={() => engineRef.current?.toggleSeatbelt()}
          discoveredRibbonSpot={discoveredRibbonSpot}
          onDismissRibbonSpot={() => setDiscoveredRibbonSpot(null)}
          onExitCableCar={() => engineRef.current?.exitCableCar()}
        />
      )}

      {/* Photo Mode Studio Overlay */}
      {started && photoModeOpen && (
        <PhotoModeOverlay
          settings={photoSettings}
          district={hud.district}
          timeLabel={getFormattedTime(hud.timeOfDay)}
          flashActive={photoFlash}
          savedPhotos={savedPhotos}
          onChangeSettings={handleChangePhotoSettings}
          onRefocusSubject={() => {
            const next = engineRef.current?.refocusPhotoOnSubject();
            if (next) setPhotoSettings(next);
            showToast(`Odak konuya kilitlendi (${next?.focusDist.toFixed(1) ?? photoSettings.focusDist.toFixed(1)}m)`);
          }}
          onResetCamera={() => {
            const next = engineRef.current?.resetPhotoCamera();
            if (next) setPhotoSettings(next);
            showToast('Kamera açısı ve lens sıfırlandı');
          }}
          onCapturePhoto={handleCapturePhoto}
          onDownloadSavedPhoto={(photo) => {
            downloadPhotoDataUrl(photo.dataUrl, `olipstan_${photo.id}.png`);
            showToast('Fotoğraf PNG olarak indirildi!');
          }}
          onDeleteSavedPhoto={handleDeleteSavedPhoto}
          onClose={exitPhotoMode}
        />
      )}

      {/* OlipPhone Modal */}
      {phoneOpen && (
        <OlipPhoneModal
          hud={hud}
          account={account}
          gpsTarget={gpsTarget}
          activeMission={activeMission}
          newsItems={newsItems}
          messages={messages}
          onClose={() => setPhoneOpen(false)}
          onSetGps={(b) => {
            setGpsTarget(b);
            if (b) showToast(`GPS rotası ayarlandı: ${b.name}`);
          }}
          onFastTravel={handleFastTravel}
          onOrderProduct={handleOrderExpress}
          onUseItem={handleUseItem}
          onBuyProperty={handleBuyProperty}
          onRestAtHome={handleRestAtHome}
          onSetWeather={(w: WeatherType) => engineRef.current?.setWeather(w)}
          onSetTime={(hr: number) => engineRef.current?.setTimeOfDay(hr)}
          onSetAutoTime={(auto: boolean) => engineRef.current?.setAutoTime(auto)}
          onSetRealTimeClock={(enabled: boolean) => engineRef.current?.setRealTimeClockSync(enabled)}
          onReplyMessage={handleReplyMessage}
          onMarkMessagesRead={handleMarkMessagesRead}
          onPayPoliceFine={handlePayPoliceFine}
          onCallNewsDesk={handleCallNewsDesk}
          onCallEmergency={handleCallEmergency}
          onAcceptMission={handleAcceptMission}
          onToggleMemorialEnabled={(enabled) => engineRef.current?.setMemorialEnabled(enabled)}
          onTriggerMemorialNow={() => {
            setPhoneOpen(false);
            engineRef.current?.triggerMarch7MemorialNow();
          }}
          onToggleRepublicDay={(active) => engineRef.current?.setRepublicDayActive(active)}
          onReadNewspaper={(edition) => {
            setPhoneOpen(false);
            setActiveNewspaper(edition);
          }}
          onToggleTornado={() => engineRef.current?.toggleTornado()}
          onToggleTornadoSiren={() => engineRef.current?.toggleTornadoSiren()}
          onOpenRadio={() => setRadioOpen(true)}
          sakaapMessages={sakaapMessages}
          onSendSakaapMessage={handleSendSakaapMessage}
          onPlacePhoneCall={handlePlacePhoneCall}
          onToggleFighterJets={() => engineRef.current?.toggleFighterJets()}
          onChangeRingtone={handleChangeRingtone}
          onOpenLore={() => {
            setPhoneOpen(false);
            setLoreOpen(true);
          }}
          onOpenPhotoMode={() => {
            setPhoneOpen(false);
            enterPhotoMode();
          }}
        />
      )}

      {/* NPC Conversation Modal */}
      {activeNpc && (
        <NpcChatModal
          npc={activeNpc}
          activeMission={activeMission}
          onClose={() => setActiveNpc(null)}
          onAcceptMission={handleAcceptMission}
          onAcceptKekoDemand={handleAcceptKekoDemand}
          onRefuseKeko={handleRefuseKeko}
          onSwitchCharacter={handleSwitchCharacter}
        />
      )}

      {/* Building Interior / Interaction Modal */}
      {activeBuilding && (
        <BuildingModal
          building={activeBuilding}
          account={account}
          currentCityId={hud.currentCityId}
          concertActive={hud.concertActive}
          totalGameHours={hud.totalGameHours}
          parkedVehicles={hud.parkedVehicles}
          nearbyParkableVehicleName={hud.nearbyParkableVehicleName}
          onClose={() => setActiveBuilding(null)}
          onDeposit={handleDeposit}
          onWithdraw={handleWithdraw}
          onExchange={handleExchange}
          onBuyProduct={handleBuyProduct}
          onAdoptPet={handleAdoptPet}
          onWatchTv={() => {
            setActiveBuilding(null);
            setTvOpen(true);
          }}
          onBookAirportFlight={handleBookAirportFlight}
          onBookHotel={handleBookHotel}
          onBuyProperty={handleBuyProperty}
          onRestAtHome={handleRestAtHome}
          onClaimEmbassyStamp={handleClaimEmbassyStamp}
          onMomVisitAction={handleMomVisitAction}
          onFriendHangout={handleFriendHangout}
          onDoctorHeal={handleDoctorHeal}
          onBarberCut={handleBarberCut}
          onSpawnShowroomCar={handleSpawnShowroomCar}
          onToggleConcert={handleToggleConcert}
          onAquaparkSlide={handleAquaparkSlide}
          onGymWorkout={handleGymWorkout}
          onMetroTopUp={handleMetroTopUp}
          onBuyMetroPass={handleBuyMetroPass}
          onMetroTravel={handleMetroTravel}
          onRideFerrisWheel={handleRideFerrisWheel}
          onSpinPrizeWheel={handleSpinPrizeWheel}
          onPaintVehicle={handlePaintVehicle}
          onUnlockTurbo={handleUnlockTurbo}
          onGarageService={handleGarageService}
          raceBestSec={hud.raceBestSec}
          onStartRaceway={handleStartRaceway}
          onPublishNewsReport={handlePublishNewsReport}
          onRefuelAtStation={handleRefuelAtStation}
          onCarWash={handleCarWash}
          onBusTravel={handleBusTravel}
          onParkVehicle={handleParkVehicle}
          onRetrieveParkedVehicle={handleRetrieveParkedVehicle}
          onInspectExhibit={(ex) => {
            setActiveBuilding(null);
            handleInspectExhibit(ex);
          }}
          onBuyVehicle={handleBuyVehicle}
          onCldPrayerRest={handleCldPrayerRest}
          onLayMemorialWreath={handleLayMemorialWreath}
          onTriggerMemorialNow={() => {
            setScreenStage('playing');
            engineRef.current?.triggerMarch7MemorialNow();
          }}
          onStartCashPurchase={handleStartCashPurchase}
          onDistrictEnergyAction={handleDistrictEnergyAction}
          onFerryTransfer={handleFerryTransfer}
          onPlayPs5={handlePlayPs5}
          language={language}
          onBuyWeapon={handleBuyWeapon}
          onBuyAmmo={handleBuyAmmo}
          onEquipWeapon={handleEquipWeapon}
          onBuyOutfit={handleBuyOutfit}
          onEquipOutfit={handleEquipOutfit}
          onSleep={handleSleep}
          onSpawnAirportAircraft={(kind) => {
            setActiveBuilding(null);
            engineRef.current?.spawnAirportAircraft(kind);
          }}
          hud={hud}
          onLaunchRocket={handleLaunchRocket}
          onBoardRocket={handleBoardRocket}
          onSpawnSpaceRover={handleSpawnSpaceRover}
          onSummonTaxi={handleSummonTaxi}
          onPayPrisonBail={handlePayPrisonBail}
          onPrisonExercise={handlePrisonExercise}
          onPrisonBreak={handlePrisonBreak}
          onFastTravelToLandmark={(b) => {
            setActiveBuilding(null);
            handleFastTravel(b);
          }}
          onMintBanknotes={handleMintBanknotes}
          onMintReserveShift={handleMintReserveShift}
          onMosquePray={handleMosquePray}
          onMosqueDonate={handleMosqueDonate}
          onStartCovertSyria={handleStartCovertSyria}
          onClaimFreeMedkit={handleClaimFreeMedkit}
          onOfficeWork={handleOfficeWork}
          onSaluteFlag={handleSaluteFlag}
          onDrinkAlazbull={handleDrinkAlazbullNow}
          onShoeCareService={handleShoeCareService}
          onMechanicService={handleMechanicService}
          onBuyCableCarTicket={handleBuyCableCarTicket}
          onBoardCableCar={handleBoardCableCar}
          onDemoElectronics={handleDemoElectronics}
          onNavigateVenue={handleNavigateVenue}
        />
      )}

      {/* Olipstan Museum 3D Exhibit Reader Modal */}
      {inspectedExhibit && (
        <MuseumExhibitModal
          exhibit={inspectedExhibit}
          discoveredIds={account.discoveredExhibitIds}
          onClose={() => setInspectedExhibit(null)}
          onSelectExhibit={(ex) => handleInspectExhibit(ex)}
        />
      )}

      {/* Physical Olipstan Newspaper Reader Modal */}
      {activeNewspaper && (
        <NewspaperModal
          edition={activeNewspaper}
          onClose={() => setActiveNewspaper(null)}
        />
      )}

      {/* OlipBank ATM Modal */}
      {activeAtm && (
        <AtmModal
          atm={activeAtm}
          account={account}
          onClose={() => setActiveAtm(null)}
          onDeposit={handleDeposit}
          onWithdraw={handleWithdraw}
          onBorrowLoan={handleBorrowLoan}
          onRepayLoan={handleRepayLoan}
        />
      )}

      {/* Physical Oli Currency Wallet Modal */}
      {walletOpen && (
        <WalletModal
          account={account}
          totalGameHours={hud.totalGameHours}
          onClose={() => setWalletOpen(false)}
        />
      )}

      {/* Weapon Selection Wheel & Inventory Modal */}
      {weaponWheelOpen && (
        <WeaponWheelModal
          language={language}
          account={account}
          onEquipWeapon={handleEquipWeapon}
          onClose={() => setWeaponWheelOpen(false)}
        />
      )}

      {/* Character Profile, Switcher & Wardrobe Modal */}
      {characterOpen && (
        <CharacterInfoModal
          language={language}
          account={account}
          playerHp={hud.hp}
          onEquipOutfit={handleEquipOutfit}
          onBuyOutfit={handleBuyOutfit}
          onSwitchCharacter={handleSwitchCharacter}
          onSleep={() => {
            setCharacterOpen(false);
            handleSleep();
          }}
          onClose={() => setCharacterOpen(false)}
        />
      )}

      {/* Physical Banknote Handoff, Haggling & Change Checkout Modal */}
      {pendingCashPurchase && (
        <CashTransactionModal
          purchase={pendingCashPurchase}
          walletOli={account.walletOli}
          onClose={() => setPendingCashPurchase(null)}
          onComplete={handleCompleteCashPurchase}
        />
      )}

      {/* Olipstan TV Modal */}
      {tvOpen && <OlipTvModal onClose={() => setTvOpen(false)} breakingBroadcast={breakingBroadcast} />}

      {/* OlipFM Radyo & Ses Yönetim Paneli Modal */}
      {radioOpen && (
        <OlipFmRadio
          hud={hud}
          muted={muted}
          onClose={() => setRadioOpen(false)}
          onSelectStation={(st) => engineRef.current?.setRadioStation(st)}
          onSetMasterVolume={(v) => engineRef.current?.setMasterVolume(v)}
          onSetRadioVolume={(v) => engineRef.current?.setRadioVolume(v)}
          onToggleMute={handleToggleMute}
          onToggleTornado={() => engineRef.current?.toggleTornado()}
          onToggleTornadoSiren={() => engineRef.current?.toggleTornadoSiren()}
        />
      )}

      {/* Olipli Şehri İnteraktif Harita Modal */}
      {mapOpen && (
        <OlipliMapModal
          hud={hud}
          account={account}
          gpsTarget={gpsTarget}
          collectedCoinIds={collectedCoinIds}
          onClose={() => setMapOpen(false)}
          onSetGps={(b) => {
            setGpsTarget(b);
            if (b) showToast(`GPS rotası ayarlandı: ${b.name}`);
            else showToast('GPS rotası temizlendi.');
          }}
          onTeleport={(x, z, label) => {
            engineRef.current?.teleportTo(x, z, label);
            showToast(`Hızlı seyahat tamamlandı: ${label}`);
          }}
        />
      )}

      {/* Game Settings Modal (7 Mart 21:15 & 22 Mayıs) */}
      {settingsOpen && (
        <SettingsModal
          hud={hud}
          muted={muted}
          language={language}
          themeState={themeState}
          onChangeLanguage={handleSelectLanguage}
          onClose={() => setSettingsOpen(false)}
          onToggleMemorialEnabled={(enabled) => engineRef.current?.setMemorialEnabled(enabled)}
          onTriggerMemorialNow={() => {
            setScreenStage('playing');
            engineRef.current?.triggerMarch7MemorialNow();
          }}
          onToggleRepublicDay={(active) => engineRef.current?.setRepublicDayActive(active)}
          onSetTime={(hr) => engineRef.current?.setTimeOfDay(hr)}
          onSetAutoTime={(auto) => engineRef.current?.setAutoTime(auto)}
          onSetRealTimeClock={(enabled) => engineRef.current?.setRealTimeClockSync(enabled)}
          onSetWeather={(w) => engineRef.current?.setWeather(w)}
          onToggleMute={handleToggleMute}
          onToggleTornado={() => engineRef.current?.toggleTornado()}
          onToggleTornadoSiren={() => engineRef.current?.toggleTornadoSiren()}
          onToggleFighterJets={() => engineRef.current?.toggleFighterJets()}
          onOpenRadio={() => setRadioOpen(true)}
          onChangeRingtone={handleChangeRingtone}
        />
      )}

      {/* Story Scenes & Expressive Character Faces Modal */}
      {sceneOpen && (
        <StorySceneModal
          onClose={() => setSceneOpen(false)}
          onSwitchCharacter={handleSwitchCharacter}
        />
      )}

      {/* Olipstan Lore Landmark Encyclopedia, Chronology & Trivia Quiz Modal */}
      {loreOpen && (
        <OlipstanLoreModal
          hud={hud}
          account={account}
          language={language}
          gpsTarget={gpsTarget}
          solvedTriviaIds={solvedLoreTriviaIds}
          onClose={() => setLoreOpen(false)}
          onBackToPhone={() => {
            setLoreOpen(false);
            setPhoneOpen(true);
          }}
          onSetGps={(b) => {
            setGpsTarget(b);
            if (b) showToast(`GPS rotası ayarlandı: ${b.name}`);
            else showToast('GPS rotası temizlendi.');
          }}
          onFastTravel={handleFastTravel}
          onClaimTriviaReward={(questionId, rewardOli) => {
            if (solvedLoreTriviaIds.includes(questionId)) return;
            const nextIds = [...solvedLoreTriviaIds, questionId];
            setSolvedLoreTriviaIds(nextIds);
            try {
              localStorage.setItem('olipstan_solved_lore_trivia_v1', JSON.stringify(nextIds));
            } catch {
              // ignore storage errors
            }
            setAccount((prev) => ({
              ...prev,
              walletOli: prev.walletOli + rewardOli,
            }));
            showToast(`Olipstan Lore Bilgisi Doğru! +${rewardOli} OLI Tarih Ödülü!`);
          }}
        />
      )}

      {/* Screen 0: Rockstar Games & Rockstar North Cinematic Studio Intros + GTA OLİPSTAN Title */}
      {screenStage === 'intro' && (
        <StudioIntroScreen onComplete={() => setScreenStage('language')} />
      )}

      {/* Screen 1: Language Selection */}
      {screenStage === 'language' && (
        <LanguageSelectScreen
          language={language}
          onSelectLanguage={handleSelectLanguage}
          onContinue={handleLanguageContinue}
        />
      )}

      {/* Screen 2: GTA IV Inspired Wide Loading Screen */}
      {screenStage === 'loading' && (
        <GtaLoadingScreen
          language={language}
          onComplete={handleLoadingComplete}
        />
      )}

      {/* Screen 3: Main Menu over Live Olipli 3D Cinematic Camera */}
      {screenStage === 'menu' && (
        <MainMenuScreen
          language={language}
          hasSave={Boolean(savedGame)}
          saveTimestamp={savedGame?.savedAt}
          themeState={themeState}
          onStartNewGame={handleStartNewGame}
          onContinueGame={handleContinueGame}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenLanguageSelect={() => setScreenStage('language')}
          onOpenCharacterInfo={() => setCharacterOpen(true)}
          onQuitToTitle={handleQuitToTitle}
        />
      )}
    </div>
  );
}

