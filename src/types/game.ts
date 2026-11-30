export type CurrencyCode = 'OLI' | 'USD' | 'EUR' | 'TRY' | 'GBP' | 'SAR' | 'JPY' | 'CHF';

export type WeatherType = 'sunny' | 'rainy' | 'foggy' | 'sunset';

export type TrafficPeriodId = 'morning_rush' | 'day_normal' | 'evening_rush' | 'night_calm';

export type AppLanguage = 'tr' | 'en' | 'ar' | 'de' | 'fr';

export type ScreenStage = 'intro' | 'language' | 'loading' | 'menu' | 'playing';

export type PlayableCharacterId = 'cem' | 'leyla' | 'serdar';

export type RingtoneId = 'classic_olip' | 'midnight_chime' | 'retro_gta' | 'urgent_911' | 'turkish_melody';

export type StorySceneId =
  | 'welcome_olipli'
  | 'trio_reunion'
  | 'everton_launch'
  | 'fiji_escape'
  | 'prison_hearing';

export interface PlayableCharacterProfile {
  id: PlayableCharacterId;
  name: string;
  title: Record<AppLanguage, string>;
  bio: Record<AppLanguage, string>;
  homeLandmarkId: string;
  shirtColor: number;
  pantsColor: number;
  hairColor: number;
  skinColor: number;
  shoeColor: number;
  hasSunglasses?: boolean;
  hasHandbag?: boolean;
  voicePitch: number;
}

export type CemOutfitId =
  | 'olive_street'
  | 'formal_suit'
  | 'keko_tracksuit'
  | 'beach_casual'
  | 'tactical_night';

export interface CemOutfitPreset {
  id: CemOutfitId;
  name: Record<AppLanguage, string>;
  description: Record<AppLanguage, string>;
  priceOli: number;
  shirtColor: number;
  pantsColor: number;
  shoeColor: number;
  hairColor: number;
  skinColor: number;
  capColor?: number;
  hasChain?: boolean;
  hasSunglasses?: boolean;
  stripeColor?: number;
}

export type WeaponCategory = 'melee' | 'pistol' | 'smg' | 'shotgun' | 'rifle';

export type WeaponId =
  | 'fists'
  | 'olip_baton'
  | 'olip_p9'
  | 'olip_smg'
  | 'olip_shotgun'
  | 'olip_rifle';

export interface WeaponSpec {
  id: WeaponId;
  category: WeaponCategory;
  name: Record<AppLanguage, string>;
  description: Record<AppLanguage, string>;
  priceOli: number;
  ammoPackSize: number;
  ammoPackPriceOli: number;
  maxAmmo: number;
  fireRateSec: number;
  range: number;
  damage: number;
  pellets: number;
  accentHex: string;
}

export interface WeaponSlotState {
  owned: boolean;
  ammo: number;
}

export type RadioStation =
  | 'Kapalı'
  | 'OlipJazz'
  | 'OLI-Pop'
  | 'Haber'
  | 'Klasik'
  | 'Yerel Türküler';

export interface TrilingualText {
  ar: string;
  tr: string;
  en: string;
}

export type VehicleType =
  | 'mossernam_suvella'
  | 'aloto_bus'
  | 'school_bus'
  | 'staff_shuttle'
  | 'taxi'
  | 'sedan'
  | 'suv'
  | 'luxury'
  | 'pickup'
  | 'cargo_truck'
  | 'olip_police'
  | 'olip_ambulance'
  | 'olip_fire'
  | 'armored_bank_truck'
  | 'motorcycle'
  | 'helicopter'
  | 'airplane'
  | 'olip_speedboat'
  | 'olip_yacht'
  | 'space_rocket'
  | 'olip_rover'
  | 'docman_sarjor_missile'
  | 'docman_meydan_missile'
  | 'docman_trx_missile';

export type OliDenom = 500 | 200 | 100 | 50 | 20 | 10 | 5 | 1;

export type BuildingCategory =
  | 'government'
  | 'embassy'
  | 'airport'
  | 'commerce'
  | 'bank'
  | 'education'
  | 'university'
  | 'beach'
  | 'market'
  | 'historic'
  | 'sports'
  | 'hospitality'
  | 'park'
  | 'property'
  | 'secret'
  | 'pet_store'
  | 'showroom'
  | 'restaurant'
  | 'barber'
  | 'toy_store'
  | 'family_home'
  | 'friend_home'
  | 'clinic'
  | 'concert'
  | 'aquapark'
  | 'water_market'
  | 'metro'
  | 'lunapark'
  | 'garage'
  | 'raceway'
  | 'media_hq'
  | 'gas_station'
  | 'bus_stop'
  | 'parking'
  | 'museum'
  | 'cld_restaurant'
  | 'cld_prayer'
  | 'port'
  | 'transit'
  | 'culture'
  | 'monument'
  | 'island'
  | 'weapon_shop'
  | 'congress'
  | 'spaceport'
  | 'mint'
  | 'mosque'
  | 'military_academy'
  | 'apartment_site'
  | 'office_tower'
  | 'alazbull'
  | 'shoe_shop'
  | 'car_mechanic'
  | 'expo_live'
  | 'mountain'
  | 'cable_car'
  | 'jelly_factory'
  | 'electronics_mega';

export type MetroLineId = 'M1' | 'M2';

export interface MetroStationMeta {
  stationId: string;
  code: string;
  lines: MetroLineId[];
  nearbyHighlights: string;
}

export interface BuildingLandmark {
  id: string;
  name: string;
  nameAr?: string;
  nameEn?: string;
  subtitle: string;
  district: string;
  category: BuildingCategory;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  entranceX: number;
  entranceZ: number;
  description: string;
  brand?: string;
  countryCode?: 'OL' | 'SY' | 'JP' | 'TR' | 'US' | 'GB' | 'DE' | 'FR' | 'SA';
  services: string[];
  buyPriceOli?: number;
}

export interface GreenRibbonSpot {
  id: string;
  locationName: string;
  hint: string;
  message: string;
  x: number;
  y: number;
  z: number;
  insideBuildingId?: string;
}

export interface MunicipalEventInfo {
  id: string;
  dayIndex: number;
  title: string;
  category: 'Konser' | 'Festival' | 'Açık Hava' | 'Spor' | 'Kutlama';
  venueId: string;
  venueName: string;
  x: number;
  z: number;
  description: string;
  accentHex: string;
}

export interface AtmSpot {
  id: string;
  label: string;
  x: number;
  z: number;
}

export interface PetCatalogItem {
  id: string;
  name: string;
  species: string;
  priceOli: number;
  color: number;
  description: string;
}

export interface CurrencyInfo {
  code: CurrencyCode;
  name: string;
  symbol: string;
  perOli: number; // 1 OLI = perOli units (e.g. 1 OLI = 12 USD)
}

export interface BrandProduct {
  id: string;
  name: string;
  brand: string;
  category: 'food' | 'tech' | 'fashion' | 'fuel' | 'ticket' | 'home' | 'water' | 'toy' | 'health';
  priceOli: number;
  energyGain: number;
  description: string;
  storeIds: string[];
}

export interface MuseumExhibit {
  id: string;
  index: number;
  era: string;
  title: TrilingualText;
  summary: TrilingualText;
  artifactColor: number;
  localX: number;
  localZ: number;
}

export interface StreetVendorSpot {
  id: string;
  kind:
    | 'newspaper'
    | 'simit'
    | 'bakery'
    | 'fruit'
    | 'corn'
    | 'ice_cream'
    | 'florist'
    | 'lemonade'
    | 'alazbull';
  title: TrilingualText;
  itemName: TrilingualText;
  priceOli: number;
  energyGain: number;
  x: number;
  z: number;
  color: number;
}

export interface NewspaperEdition {
  id: string;
  issueNumber: string;
  dateLabel: string;
  priceOli: number;
  headline: TrilingualText;
  leadStory: TrilingualText;
  sideStory: TrilingualText;
}

export interface VehicleShopItem {
  id: string;
  type: VehicleType;
  name: TrilingualText;
  priceOli: number;
  color: number;
  topSpeedKmh: number;
  description: string;
}

export interface HudState {
  playerX: number;
  playerY: number;
  playerZ: number;
  playerHeading: number;
  speedKmh: number;
  inVehicle: boolean;
  vehicleName: string | null;
  vehicleType: VehicleType | null;
  isHelicopter: boolean;
  isAirplane: boolean;
  isAircraftCrashing: boolean;
  isParachuting: boolean;
  terrainWarning: boolean;
  crashAlarmActive: boolean;
  fuelPercent: number;
  nearFuelStation: boolean;
  headlightsOn: boolean;
  playerSirenOn: boolean;
  protestActive: boolean;
  concertActive: boolean;
  hasTurbo: boolean;
  turboActive: boolean;
  radioStation: RadioStation;
  masterVolume: number;
  radioVolume: number;
  cameraMode: 'third' | 'first';
  district: string;
  nearestBuilding: BuildingLandmark | null;
  nearestAtm: AtmSpot | null;
  nearestVehicleName: string | null;
  nearestNpcName: string | null;
  nearestVendor: StreetVendorSpot | null;
  nearestExhibit: MuseumExhibit | null;
  inInterior: boolean;
  interiorBuilding: BuildingLandmark | null;
  nearInteriorService: boolean;
  nearInteriorExit: boolean;
  timeOfDay: number; // 0..24
  weather: WeatherType;
  autoTime: boolean;
  realTimeClockSync: boolean;
  trafficPeriod: TrafficPeriodId;
  trafficDensityLabel: 'Sakin' | 'Normal' | 'Yoğun Saat';
  activeTrafficCount: number;
  currentCityId: string;
  isFlying: boolean;
  flightDestination: string | null;
  wantedLevel: number; // 0..5
  wantedReason: string | null;
  policePursuing: number;
  escapeProgress: number; // 0..100
  raceActive: boolean;
  raceCheckpointIndex: number;
  raceTotalCheckpoints: number;
  raceElapsedSec: number;
  raceBestSec: number | null;
  raceTargetX: number | null;
  raceTargetZ: number | null;
  taxiActive: boolean;
  taxiStage: 'pickup' | 'dropoff' | null;
  taxiTargetName: string | null;
  taxiTargetX: number | null;
  taxiTargetZ: number | null;
  taxiRewardOli: number;
  busJobActive: boolean;
  busStopIndex: number;
  busTotalStops: number;
  busTargetName: string | null;
  busTargetX: number | null;
  busTargetZ: number | null;
  cargoJobActive: boolean;
  cargoTargetName: string | null;
  cargoTargetX: number | null;
  cargoTargetZ: number | null;
  cargoRewardOli: number;
  totalGameHours: number;
  parkedVehicles: ParkedVehicleRecord[];
  nearbyParkableVehicleName: string | null;
  memorialEnabled: boolean;
  memorialActive: boolean;
  memorialSecondsLeft: number;
  republicDayActive: boolean;
  isWatercraft: boolean;
  isSwimming: boolean;
  marineJobActive: boolean;
  marineTargetName: string | null;
  marineTargetX: number | null;
  marineTargetZ: number | null;
  marineRewardOli: number;
  tornadoActive: boolean;
  tornadoSirenOn: boolean;
  tornadoX: number | null;
  tornadoZ: number | null;
  equippedWeaponId: WeaponId;
  equippedWeaponAmmo: number;
  activeSubtitle: string | null;
  hp: number;
  isHiding: boolean;
  wantedDecayProgress: number;
  fighterJetsActive: boolean;
  sleepTransitionActive: boolean;
  activeCharacterId: PlayableCharacterId;
  inPrison: boolean;
  prisonSecondsLeft: number;
  prisonReason: string | null;
  prisonBailOli: number;
  isRocket: boolean;
  rocketCountdown: number;
  rocketLaunched: boolean;
  rocketAltitude: number;
  rocketMissionDone: boolean;
  orbitalTargetDist: number | null;
  ringtoneId: RingtoneId;
  goldenCoinsCollected: number;
  goldenCoinsTotal: number;
  deathWantedActive: boolean;
  deathReason: string | null;
  covertMissionActive: boolean;
  covertTargetsRemaining: number;
  covertStealthIntact: boolean;
  covertExtractionReady: boolean;
  oxygenPercent: number;
  isUnderwater: boolean;
  underwaterDepthM: number;
  underwaterTreasuresCollected: number;
  underwaterTreasuresTotal: number;
  alazbullBoostSeconds: number;
  isMissileVehicle: boolean;
  vehicleMissiles: number;
  photoMode: boolean;
  vehicleCluster: VehicleClusterState | null;
  nearestCrosswalkLabel: string | null;
  nearestDirectionSign: string | null;
  speedCameraFlashMsg: string | null;
  onCableCar: boolean;
  cableCarLineLabel: string | null;
  cableCarStationLabel: string | null;
  cableCarAltitudeM: number;
  cableCarNearExitStation: string | null;
  mountainWeatherLabel: string | null;
  activeMunicipalEventTitle: string | null;
  activeExpoEventTitle: string | null;
  discoveredRibbonsCount: number;
  totalRibbonsCount: number;
}

export interface VehicleClusterState {
  vehicleType: VehicleType;
  plateNumber: string;
  gear: 'P' | 'R' | 'N' | 'D';
  rpm: number;
  speedLimitKmh: number;
  zoneLabel: string;
  oneWayWarning: boolean;
  leftSignal: boolean;
  rightSignal: boolean;
  hazardOn: boolean;
  lowBeam: boolean;
  highBeam: boolean;
  fogLights: boolean;
  wipersOn: boolean;
  seatbeltOn: boolean;
  doorOpen: boolean;
  bulbCheckActive: boolean;
  absWarn: boolean;
  checkEngineWarn: boolean;
  batteryWarn: boolean;
  oilWarn: boolean;
  tempWarn: boolean;
  tpmsWarn: boolean;
  airbagWarn: boolean;
  espWarn: boolean;
  lowFuelWarn: boolean;
  brakeWarn: boolean;
  damageLevel: number;
}

export type PhotoFilterId =
  | 'natural'
  | 'golden'
  | 'cinema_teal'
  | 'noir'
  | 'retro95'
  | 'olipstan';

export interface PhotoModeSettings {
  focusDist: number;
  aperture: number;
  maxBlur: number;
  fov: number;
  rollDeg: number;
  exposure: number;
  vignette: number;
  grain: number;
  filter: PhotoFilterId;
  ruleOfThirds: boolean;
  showWatermark: boolean;
  hideControls: boolean;
}

export interface SavedPhotoItem {
  id: string;
  dataUrl: string;
  district: string;
  timeLabel: string;
  filter: PhotoFilterId;
  fov: number;
  createdAt: string;
}

export interface DailyFinanceRecord {
  day: number;
  spending: number;
  incomeMission: number;
  incomeBusiness: number;
  incomeMintStunt: number;
  loanDebt: number;
}

export interface GoldenCoinSpawn {
  id: string;
  label: string;
  district: string;
  x: number;
  y: number;
  z: number;
}

export interface StuntRampSpawn {
  id: string;
  label: string;
  x: number;
  z: number;
  rotY: number;
  length: number;
  width: number;
  height: number;
}

export interface ParkedVehicleRecord {
  vehicleId: string;
  vehicleName: string;
  vehicleType: VehicleType;
  garageId: string;
  garageName: string;
  slotCode: string;
  parkedAtGameHour: number;
  hourlyRateOli: number;
}

export interface OlipstanCity {
  id: string;
  name: string;
  region: string;
  flightMinutes: number;
  description: string;
  skyColor: string;
  groundColor: string;
}

export interface PlayerAccountState {
  walletOli: number;
  bankOli: number;
  olipKartBalance: number;
  olipKartUnlimited: boolean;
  turboUnlocked: boolean;
  currencies: Record<CurrencyCode, number>;
  energy: number;
  ownedPropertyIds: string[];
  ownedVehicleTypes: VehicleType[];
  pets: string[];
  inventory: Record<string, number>;
  purchasedNewspaperIds: string[];
  discoveredExhibitIds: string[];
  visitedBuildingIds: string[];
  embassyStamps: string[];
  roundTripReturnCityId: string | null;
  olipPhoneTier: 'OlipPhone 14' | 'OlipPhone 15 Pro';
  completedMissionsCount: number;
  loanDebtOli: number;
  loanPrincipalOli: number;
  loanInterestRatePct: number;
  totalLoansRepaid: number;
  outfitId: CemOutfitId;
  unlockedOutfits: CemOutfitId[];
  weapons: Record<WeaponId, WeaponSlotState>;
  equippedWeaponId: WeaponId;
  hp: number;
  activeCharacterId: PlayableCharacterId;
  financialHistory?: DailyFinanceRecord[];
  lastSavedAt?: string;
  discoveredRibbonIds?: string[];
  cableCarTickets?: number;
  cableCarPass?: boolean;
}

export interface NewsItem {
  id: string;
  headline: string;
  summary: string;
  category: 'Son Dakika' | 'Asayiş' | 'Ekonomi' | 'Ulaşım' | 'Şehir';
  timestamp: string;
  isBreaking?: boolean;
}

export interface PhoneMessage {
  id: string;
  sender: string;
  role: string;
  text: string;
  time: string;
  unread: boolean;
  quickReplies?: string[];
  repliedText?: string;
}

export interface SakaapMessage {
  id: string;
  contactId: 'leyla' | 'serdar' | 'batu_keko' | 'madasco' | 'olipnews' | 'olippolice';
  sender: string;
  role: string;
  fromMe: boolean;
  text: string;
  time: string;
  unread?: boolean;
  quickReplies?: string[];
  missionOffer?: CityMission;
}

export interface IncomingCall {
  id: string;
  callerName: string;
  callerRole: string;
  line: string;
  options: Array<{
    label: string;
    responseToast: string;
    newsHeadline?: string;
    missionOffer?: CityMission;
  }>;
}

export interface NpcProfile {
  id: string;
  name: string;
  role: string;
  greeting: string;
  rumor: string;
  buildingId?: string;
  archetype?: 'citizen' | 'diva' | 'keko' | 'child' | 'police' | 'leyla' | 'serdar';
  demandOli?: number;
  demandLine?: string;
  characterSwitchId?: PlayableCharacterId;
}

export interface CityMission {
  id: string;
  title: string;
  description: string;
  targetBuildingId: string;
  targetBuildingName: string;
  rewardOli: number;
}

export interface LandmarkLoreEntry {
  landmarkId: string;
  accessionCode: string;
  foundedYear: string;
  eraLabel: string;
  architectOrFounder: string;
  historicalFact: string;
  trivia: string;
  localLegend?: string;
}

export interface OlipstanTimelineEra {
  id: string;
  year: string;
  title: string;
  landmarkId?: string;
  summary: string;
  significance: string;
}

export interface LoreTriviaQuestion {
  id: string;
  landmarkId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  rewardOli: number;
}

