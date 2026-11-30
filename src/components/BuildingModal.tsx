import React, { useState } from 'react';
import {
  X,
  Plane,
  Landmark,
  ShoppingCart,
  ShieldCheck,
  Home,
  CheckCircle2,
  Luggage,
  Armchair,
  Ticket,
  PawPrint,
  Tv,
  Building2,
  Banknote,
  Car,
  Utensils,
  Scissors,
  Gamepad2,
  Droplets,
  HeartPulse,
  Music,
  Waves,
  Dumbbell,
  TrainFront,
  CreditCard,
  Sparkles,
  Wrench,
  Zap,
  Flag,
  Newspaper,
  Trophy,
  Fuel,
  Bus,
  ParkingSquare,
  Layers,
  BookOpen,
  GraduationCap,
  Umbrella,
  Store,
  Castle,
  HandCoins,
  Anchor,
  Crosshair,
  Shirt,
  Moon,
  Rocket,
  Lock,
  Mountain,
  Calendar,
  Laptop,
  Smartphone,
  Gift,
  MapPin,
  Globe,
} from 'lucide-react';
import {
  CEM_OUTFITS,
  getBuildingTrilingual,
  MEMORIAL_PROCLAMATION,
  MUSEUM_EXHIBITS,
  VEHICLE_SHOP_CATALOG,
  WEAPON_CATALOG,
} from '../data/olipstanLore';
import {
  BARBER_STYLES,
  BarberStylePreset,
  BRAND_PRODUCTS,
  BUS_RIDE_COST_OLI,
  BUS_STOP_IDS,
  CAR_PAINT_OPTIONS,
  CURRENCIES,
  CURRENCY_LIST,
  getCurrentExpoTheme,
  getCurrentMunicipalEvent,
  LANDMARKS,
  METRO_LINES,
  METRO_PASS_COST_OLI,
  METRO_RIDE_COST_OLI,
  METRO_STATIONS_META,
  MUNICIPAL_EVENTS_CALENDAR,
  OLIPSTAN_CITIES,
  OLIPSTAN_PRESIDENT,
  PET_CATALOG,
  TELEFERIK_PASS_COST_OLI,
  TELEFERIK_TICKET_COST_OLI,
} from '../data/worldData';
import { UI_TRANSLATIONS } from '../i18n/translations';
import {
  AppLanguage,
  BuildingLandmark,
  CemOutfitId,
  CurrencyCode,
  HudState,
  MuseumExhibit,
  ParkedVehicleRecord,
  PlayerAccountState,
  VehicleShopItem,
  WeaponId,
} from '../types/game';
import { OliBanknote } from './OliBanknote';
import { TrilingualHeader } from './TrilingualHeader';

interface BuildingModalProps {
  building: BuildingLandmark;
  account: PlayerAccountState;
  currentCityId: string;
  concertActive: boolean;
  totalGameHours: number;
  parkedVehicles: ParkedVehicleRecord[];
  nearbyParkableVehicleName: string | null;
  onClose: () => void;
  onDeposit: (amountOli: number) => void;
  onWithdraw: (amountOli: number) => void;
  onExchange: (from: CurrencyCode, to: CurrencyCode, amount: number) => void;
  onBuyProduct: (productId: string) => void;
  onAdoptPet: (petId: string) => void;
  onWatchTv: () => void;
  onBookAirportFlight: (cityId: string, roundTrip: boolean) => void;
  onBookHotel: () => void;
  onBuyProperty: (b: BuildingLandmark) => void;
  onRestAtHome: (b: BuildingLandmark) => void;
  onClaimEmbassyStamp: (b: BuildingLandmark) => void;
  onMomVisitAction: (action: 'meal' | 'allowance') => void;
  onFriendHangout: (b: BuildingLandmark) => void;
  onDoctorHeal: () => void;
  onBarberCut: (style: BarberStylePreset) => void;
  onSpawnShowroomCar: (
    type:
      | 'mossernam_suvella'
      | 'luxury'
      | 'motorcycle'
      | 'docman_sarjor_missile'
      | 'docman_meydan_missile'
      | 'docman_trx_missile'
  ) => void;
  onToggleConcert: () => void;
  onAquaparkSlide: () => void;
  onGymWorkout: () => void;
  onMetroTopUp: (amountOli: number) => void;
  onBuyMetroPass: () => void;
  onMetroTravel: (destStation: BuildingLandmark) => void;
  onRideFerrisWheel: () => void;
  onSpinPrizeWheel: () => { label: string; rewardOli: number; energyGain: number } | null;
  onPaintVehicle: (hex: number, label: string) => void;
  onUnlockTurbo: () => void;
  onGarageService: () => void;
  raceBestSec: number | null;
  onStartRaceway: () => void;
  onPublishNewsReport: (headline: string) => void;
  onRefuelAtStation: () => void;
  onCarWash: () => void;
  onBusTravel: (destStop: BuildingLandmark) => void;
  onParkVehicle: (garage: BuildingLandmark, slotCode: string) => void;
  onRetrieveParkedVehicle: (vehicleId: string, garage: BuildingLandmark, valetTransfer: boolean) => void;
  onInspectExhibit: (exhibit: MuseumExhibit) => void;
  onBuyVehicle: (item: VehicleShopItem) => void;
  onCldPrayerRest: () => void;
  onLayMemorialWreath: () => void;
  onTriggerMemorialNow: () => void;
  onStartCashPurchase: (item: {
    itemId: string;
    itemName: string;
    sellerName: string;
    basePriceOli: number;
    allowHaggle: boolean;
    energyGain: number;
  }) => void;
  onDistrictEnergyAction: (label: string, energyGain: number) => void;
  onFerryTransfer: (toIsland: boolean, destIsland?: 'olive' | 'fiji') => void;
  onPlayPs5: () => void;
  language: AppLanguage;
  onBuyWeapon: (weaponId: WeaponId) => void;
  onBuyAmmo: (weaponId: WeaponId) => void;
  onEquipWeapon: (weaponId: WeaponId) => void;
  onBuyOutfit: (outfitId: CemOutfitId) => void;
  onEquipOutfit: (outfitId: CemOutfitId) => void;
  onSleep?: () => void;
  onSpawnAirportAircraft?: (kind: 'airplane' | 'helicopter') => void;
  hud?: HudState;
  onLaunchRocket?: () => void;
  onBoardRocket?: () => void;
  onSpawnSpaceRover?: () => void;
  onSummonTaxi?: () => void;
  onPayPrisonBail?: () => void;
  onPrisonExercise?: () => void;
  onPrisonBreak?: () => void;
  onFastTravelToLandmark?: (b: BuildingLandmark) => void;
  onMintBanknotes?: (denom: 50 | 100 | 200 | 500) => void;
  onMintReserveShift?: () => void;
  onMosquePray?: () => void;
  onMosqueDonate?: (amountOli: number) => void;
  onStartCovertSyria?: () => void;
  onClaimFreeMedkit?: () => void;
  onOfficeWork?: () => void;
  onSaluteFlag?: () => void;
  onDrinkAlazbull?: (productId: 'alazbull_drink' | 'alazbull_gold') => void;
  onShoeCareService?: () => void;
  onMechanicService?: (mode: 'full_repair' | 'engine_tune' | 'tire_brake' | 'oil_service', priceOli: number) => void;
  onBuyCableCarTicket?: (isPass: boolean) => void;
  onBoardCableCar?: (stationId: string) => void;
  onDemoElectronics?: (productName: string) => void;
  onNavigateVenue?: (x: number, z: number, label: string) => void;
}

export const BuildingModal: React.FC<BuildingModalProps> = ({
  building,
  account,
  currentCityId,
  concertActive,
  totalGameHours,
  parkedVehicles,
  nearbyParkableVehicleName,
  onClose,
  onDeposit,
  onWithdraw,
  onExchange,
  onBuyProduct,
  onAdoptPet,
  onWatchTv,
  onBookAirportFlight,
  onBookHotel,
  onBuyProperty,
  onRestAtHome,
  onClaimEmbassyStamp,
  onMomVisitAction,
  onFriendHangout,
  onDoctorHeal,
  onBarberCut,
  onSpawnShowroomCar,
  onToggleConcert,
  onAquaparkSlide,
  onGymWorkout,
  onMetroTopUp,
  onBuyMetroPass,
  onMetroTravel,
  onRideFerrisWheel,
  onSpinPrizeWheel,
  onPaintVehicle,
  onUnlockTurbo,
  onGarageService,
  raceBestSec,
  onStartRaceway,
  onPublishNewsReport,
  onRefuelAtStation,
  onCarWash,
  onBusTravel,
  onParkVehicle,
  onRetrieveParkedVehicle,
  onInspectExhibit,
  onBuyVehicle,
  onCldPrayerRest,
  onLayMemorialWreath,
  onTriggerMemorialNow,
  onStartCashPurchase,
  onDistrictEnergyAction,
  onFerryTransfer,
  onPlayPs5,
  language,
  onBuyWeapon,
  onBuyAmmo,
  onEquipWeapon,
  onBuyOutfit,
  onEquipOutfit,
  onSleep,
  onSpawnAirportAircraft,
  hud,
  onLaunchRocket,
  onBoardRocket,
  onSpawnSpaceRover,
  onSummonTaxi,
  onPayPrisonBail,
  onPrisonExercise,
  onPrisonBreak,
  onFastTravelToLandmark,
  onMintBanknotes,
  onMintReserveShift,
  onMosquePray,
  onMosqueDonate,
  onStartCovertSyria,
  onClaimFreeMedkit,
  onOfficeWork,
  onSaluteFlag,
  onDrinkAlazbull,
  onShoeCareService,
  onMechanicService,
  onBuyCableCarTicket,
  onBoardCableCar,
  onDemoElectronics,
  onNavigateVenue,
}) => {
  const [bankAmount, setBankAmount] = useState('50');
  const [exFrom, setExFrom] = useState<CurrencyCode>('OLI');
  const [exTo, setExTo] = useState<CurrencyCode>('USD');
  const [exAmount, setExAmount] = useState('10');

  const [airportZone, setAirportZone] = useState<'checkin' | 'baggage' | 'lounge'>('checkin');
  const [checkedInBag, setCheckedInBag] = useState(false);
  const [selectedCity, setSelectedCity] = useState('zeytinkent');
  const [alazFloor90, setAlazFloor90] = useState(false);
  const [tappingStationId, setTappingStationId] = useState<string | null>(null);
  const [wheelResult, setWheelResult] = useState<string | null>(null);
  const [newsDraft, setNewsDraft] = useState('');
  const [publishedReport, setPublishedReport] = useState(false);
  const [parkFloor, setParkFloor] = useState(1);
  const [parkSlot, setParkSlot] = useState('K1-P01');
  const [cldFloor, setCldFloor] = useState<1 | 2 | 3 | 4>(
    building.category === 'cld_prayer' ? 2 : 1
  );
  const [electronicsTab, setElectronicsTab] = useState<'all' | 'phone_tablet' | 'pc_console' | 'tv_cam'>('all');
  const [demoPreviewName, setDemoPreviewName] = useState<string | null>(null);
  const [selectedJellyFlavor, setSelectedJellyFlavor] = useState(0);

  const isBank = building.category === 'bank';
  const isAirport = building.category === 'airport';
  const isMetro = building.category === 'metro';
  const isLunapark = building.category === 'lunapark';
  const isGarage = building.category === 'garage';
  const isGasStation = building.category === 'gas_station';
  const isBusStop = building.category === 'bus_stop';
  const isRaceway = building.category === 'raceway';
  const isMediaHq = building.category === 'media_hq';
  const isPetStore = building.category === 'pet_store';
  const isShowroom = building.category === 'showroom';
  const isBarber = building.category === 'barber';
  const isFamilyHome = building.category === 'family_home';
  const isFriendHome = building.category === 'friend_home';
  const isClinic = building.category === 'clinic';
  const isConcert = building.category === 'concert';
  const isAquapark = building.category === 'aquapark';
  const isParking = building.category === 'parking';
  const isMuseum = building.category === 'museum';
  const isCld = building.category === 'cld_restaurant' || building.category === 'cld_prayer';
  const isMonument = building.category === 'monument';
  const isUniversity = building.category === 'university';
  const isBeach = building.category === 'beach';
  const isIsland = building.category === 'island';
  const isMarket = building.category === 'market';
  const isHistoric = building.category === 'historic';
  const isGym = building.id === 'gym_center';
  const isCommerce =
    building.category === 'commerce' ||
    building.category === 'restaurant' ||
    building.category === 'toy_store' ||
    building.category === 'water_market' ||
    building.id === 'olipcinema' ||
    building.id === 'oliphotel';
  const isEmbassy = building.category === 'embassy';
  const isProperty = building.category === 'property';
  const isWeaponShop = building.category === 'weapon_shop';
  const isCongress = building.category === 'congress';
  const isSpaceport = building.category === 'spaceport';
  const isPrison = building.id === 'federal_prison';
  const isTaxiStand = building.id.startsWith('taxi_stand_');
  const isFiji = building.id === 'fiji_islands';
  const isMint = building.category === 'mint';
  const isMosque = building.category === 'mosque';
  const isMilitaryAcademy = building.category === 'military_academy';
  const isApartmentSite = building.category === 'apartment_site';
  const isOfficeTower = building.category === 'office_tower';
  const isTallestFlag = building.id === 'worlds_tallest_flag';
  const isAlazbull = building.category === 'alazbull';
  const isShoeShop = building.category === 'shoe_shop';
  const isCarMechanic = building.category === 'car_mechanic';
  const isExpoLive = building.category === 'expo_live';
  const isMountain = building.category === 'mountain';
  const isCableCar = building.category === 'cable_car';
  const isJellyFactory = building.category === 'jelly_factory';
  const isElectronicsMega = building.category === 'electronics_mega';
  const t = UI_TRANSLATIONS[language];

  const trilingualTitle = getBuildingTrilingual(building);

  const storeProducts =
    building.id === 'gordion_avm'
      ? BRAND_PRODUCTS
      : BRAND_PRODUCTS.filter((p) => p.storeIds.includes(building.id));

  const parsedBank = Math.max(0, Number(bankAmount) || 0);
  const parsedEx = Math.max(0, Number(exAmount) || 0);
  const convertedPreview = (parsedEx / CURRENCIES[exFrom].perOli) * CURRENCIES[exTo].perOli;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/80 p-4">
      <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Mandatory Trilingual Header */}
        <div className="px-6 py-4 bg-zinc-950 border-b border-zinc-800 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-lime-400">
              {building.district} · {building.brand || 'Olipstan Kurumu'}
            </div>
            <TrilingualHeader text={trilingualTitle} size="md" />
            <p className="text-xs text-zinc-400">{building.subtitle}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Kapat"
            className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <p className="text-sm text-zinc-300 leading-relaxed">{building.description}</p>

          {/* === ORANBOĞA HAVALİMANI & OLİPSTAN AIR === */}
          {isAirport && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5 p-1 bg-zinc-950 rounded-lg border border-zinc-800">
                {[
                  { id: 'checkin' as const, label: 'Check-In Masaları & Bilet', icon: Ticket },
                  { id: 'baggage' as const, label: 'Bagaj Alanları', icon: Luggage },
                  { id: 'lounge' as const, label: 'Yolcu Bekleme Salonu', icon: Armchair },
                ].map((z) => {
                  const Icon = z.icon;
                  return (
                    <button
                      key={z.id}
                      onClick={() => setAirportZone(z.id)}
                      className={`flex-1 py-2 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                        airportZone === z.id
                          ? 'bg-sky-600 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{z.label}</span>
                    </button>
                  );
                })}
              </div>

              {onSpawnAirportAircraft && (
                <div className="p-4 rounded-xl bg-gradient-to-r from-sky-950/90 via-zinc-950 to-slate-950 border border-sky-500/40 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-sky-300 uppercase tracking-wider">
                      Oranboğa Uçuş Hangarı · Pilot Kokpiti
                    </div>
                    <div className="text-sm font-bold text-white mt-0.5">
                      Pistten Uçak veya Helikopter Kaldır
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      [F] Kokpite Bin · [W]+[Space] Kalkış · [X] Paraşütle Atla
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => onSpawnAirportAircraft('airplane')}
                      className="px-3.5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plane className="w-3.5 h-3.5" />
                      <span>OlipAir Uçağı Piste Çıkar</span>
                    </button>
                    <button
                      onClick={() => onSpawnAirportAircraft('helicopter')}
                      className="px-3.5 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-sky-500/50 text-sky-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plane className="w-3.5 h-3.5" />
                      <span>OlipHeli Helikopteri Hazırla</span>
                    </button>
                  </div>
                </div>
              )}

              {airportZone === 'checkin' && (
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white text-sm">Olipstan Air Check-In Masası</div>
                      <div className="text-xs text-zinc-400">
                        Tek Yön: 50 OLI · Gidiş-Dönüş: 180 OLI
                      </div>
                    </div>
                    <Plane className="w-5 h-5 text-sky-400" />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs text-zinc-400 block">Varış Şehri Seçin</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {OLIPSTAN_CITIES.filter((c) => c.id !== currentCityId).map((city) => (
                        <button
                          key={city.id}
                          onClick={() => setSelectedCity(city.id)}
                          className={`p-3 rounded-lg border text-left cursor-pointer ${
                            selectedCity === city.id
                              ? 'bg-sky-950/60 border-sky-500 text-white'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                          }`}
                        >
                          <div className="font-semibold text-xs">{city.name}</div>
                          <div className="text-[11px] text-zinc-400 mt-0.5">{city.flightMinutes} dk uçuş</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <button
                      onClick={() => onBookAirportFlight(selectedCity, false)}
                      className="flex-1 py-2.5 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Tek Yön Bilet Al & Uç (50 OLI)
                    </button>
                    <button
                      onClick={() => onBookAirportFlight(selectedCity, true)}
                      className="flex-1 py-2.5 px-4 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer"
                    >
                      Gidiş-Dönüş Bilet Al & Uç (180 OLI)
                    </button>
                  </div>

                  {onSpawnAirportAircraft && (
                    <div className="pt-3 mt-3 border-t border-zinc-800 space-y-2">
                      <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                        Hangar &amp; Pilot Kokpiti (Serbest Uçuş)
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          onClick={() => onSpawnAirportAircraft('airplane')}
                          className="py-2.5 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Plane className="w-4 h-4" />
                          <span>Pistte Uçak Hazırla (OlipAir)</span>
                        </button>
                        <button
                          onClick={() => onSpawnAirportAircraft('helicopter')}
                          className="py-2.5 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-sky-500/50 text-sky-300 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Plane className="w-4 h-4" />
                          <span>Apronda Helikopter Hazırla</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {airportZone === 'baggage' && (
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                  <div className="font-semibold text-sm text-white">Oranboğa Bagaj Teslim & X-Ray Bandı</div>
                  <p className="text-xs text-zinc-400">
                    Bagajlarınız OlipCargo & Olipstan Air güvencesiyle uçağa yüklenmeye hazır.
                  </p>
                  <button
                    onClick={() => setCheckedInBag(true)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      checkedInBag
                        ? 'bg-emerald-600 text-white'
                        : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                    }`}
                  >
                    {checkedInBag ? 'Bagaj Teslim Edildi (Bant #03)' : 'Valizi Bagaj Bandına Ver'}
                  </button>
                </div>
              )}

              {airportZone === 'lounge' && (
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                  <div className="font-semibold text-sm text-white">Olipstan Air Yolcu Bekleme Salonu</div>
                  <p className="text-xs text-zinc-400">
                    Pist manzaralı bekleme salonunda Cocrar Cola ve Ice Tea Şeftali ikramlarıyla uçuşunuzu bekleyebilirsiniz.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {BRAND_PRODUCTS.filter((p) => p.storeIds.includes('oranboga_airport')).map((p) => (
                      <button
                        key={p.id}
                        onClick={() => onBuyProduct(p.id)}
                        className="px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs text-white cursor-pointer"
                      >
                        {p.name} · <span className="font-mono-num text-lime-400">{p.priceOli} OLI</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* === OLİPMETRO TURNİKE & OLİPKART İLE HIZLI SEYAHAT === */}
          {isMetro && (
            <div className="space-y-4">
              {/* OlipKart Transit Pass Card + Biletmatik Top-up */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-slate-900 via-sky-950 to-lime-950 border border-cyan-500/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-8 rounded-md bg-lime-600 border border-lime-300/60 flex items-center justify-center shadow">
                      <CreditCard className="w-5 h-5 text-zinc-950" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white flex items-center gap-2">
                        <span>OLİPKART ULAŞIM KARTI</span>
                        {account.olipKartUnlimited && (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-[10px] font-bold text-emerald-300">
                            SINIRSIZ ABONMAN
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-cyan-200">
                        {tappingStationId
                          ? 'TURNİKE ONAYI: OLİPKART OKUTULDU ✓'
                          : `Tek biniş ${METRO_RIDE_COST_OLI} OLI · Turnikeye kart basarak hızlı seyahat edin`}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-zinc-400">OlipKart Bakiyesi</div>
                    <div className="font-mono-num text-xl font-bold text-lime-400">
                      {account.olipKartBalance.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} OLI
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/10">
                  <button
                    onClick={() => onMetroTopUp(10)}
                    className="px-3 py-1.5 rounded-lg bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-white cursor-pointer"
                  >
                    Biletmatik: +10 OLI Yükle
                  </button>
                  <button
                    onClick={() => onMetroTopUp(25)}
                    className="px-3 py-1.5 rounded-lg bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-white cursor-pointer"
                  >
                    +25 OLI Yükle
                  </button>
                  {!account.olipKartUnlimited && (
                    <button
                      onClick={onBuyMetroPass}
                      className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-bold cursor-pointer ml-auto"
                    >
                      Sınırsız Abonman Al ({METRO_PASS_COST_OLI} OLI)
                    </button>
                  )}
                </div>
              </div>

              {/* M1 & M2 Metro Hatları İstasyon Listesi */}
              <div className="space-y-4">
                {METRO_LINES.map((line) => (
                  <div key={line.id} className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="px-2 py-0.5 rounded text-xs font-bold text-zinc-950"
                        style={{ backgroundColor: line.color }}
                      >
                        {line.id}
                      </span>
                      <span className="text-sm font-bold text-white">{line.name}</span>
                    </div>

                    <div className="space-y-2">
                      {line.stationIds.map((stId) => {
                        const st = LANDMARKS.find((b) => b.id === stId);
                        const meta = METRO_STATIONS_META[stId];
                        if (!st) return null;
                        const isHere = building.id === st.id;
                        const isTapping = tappingStationId === st.id;
                        return (
                          <div
                            key={`${line.id}_${st.id}`}
                            className={`p-3 rounded-lg border flex flex-wrap items-center justify-between gap-2 ${
                              isHere
                                ? 'bg-sky-950/40 border-sky-500/60'
                                : 'bg-zinc-900 border-zinc-800'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono-num text-[11px] font-bold text-cyan-400">
                                  {meta?.code || line.id}
                                </span>
                                <span className="text-sm font-semibold text-white truncate">
                                  {st.name}
                                </span>
                              </div>
                              <div className="text-[11px] text-zinc-400 mt-0.5">
                                {meta?.nearbyHighlights || st.district}
                              </div>
                            </div>

                            {isHere ? (
                              <span className="px-3 py-1.5 rounded-lg bg-sky-600/30 border border-sky-400/50 text-sky-200 text-xs font-bold shrink-0">
                                Buradasınız
                              </span>
                            ) : (
                              <button
                                disabled={Boolean(tappingStationId)}
                                onClick={() => {
                                  setTappingStationId(st.id);
                                  window.setTimeout(() => {
                                    setTappingStationId(null);
                                    onMetroTravel(st);
                                  }, 360);
                                }}
                                className="px-3.5 py-1.5 rounded-lg bg-lime-600 hover:bg-lime-500 disabled:opacity-70 text-zinc-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                              >
                                <TrainFront className="w-3.5 h-3.5" />
                                <span>
                                  {isTapping
                                    ? 'OlipKart Okutuluyor...'
                                    : account.olipKartUnlimited
                                    ? 'Kart Bas & Git (Abonman)'
                                    : `Kart Bas & Git (${METRO_RIDE_COST_OLI} OLI)`}
                                </span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === OLİPBANK & MERKEZ BANKASI (DÖVİZ + PARA YATIRMA) === */}
          {isBank && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800">
                  <div className="text-xs text-zinc-400">Cüzdan (Nakit Kağıt OLI)</div>
                  <div className="font-mono-num text-xl font-bold text-lime-400">
                    {account.walletOli.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} OLI
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800">
                  <div className="text-xs text-zinc-400">OlipBank Hesabı</div>
                  <div className="font-mono-num text-xl font-bold text-amber-400">
                    {account.bankOli.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} OLI
                  </div>
                </div>
              </div>

              {/* Official OLI Paper Banknotes */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
                  <Banknote className="w-4 h-4 text-lime-400" />
                  <span>Resmi Olipstan Kağıt Paraları (OLI Banknotları)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <OliBanknote denom={100} />
                  <OliBanknote denom={50} />
                </div>
              </div>

              {/* Deposit / Withdraw */}
              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Landmark className="w-4 h-4 text-amber-400" />
                  <span>Para Yatırma ve Çekme</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="number"
                    min="1"
                    value={bankAmount}
                    onChange={(e) => setBankAmount(e.target.value)}
                    className="w-32 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-white font-mono-num text-sm"
                  />
                  <button
                    onClick={() => onDeposit(parsedBank)}
                    className="px-4 py-2 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer"
                  >
                    Bankaya Yatır
                  </button>
                  <button
                    onClick={() => onWithdraw(parsedBank)}
                    className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Cüzdana Çek
                  </button>
                </div>
              </div>

              {/* 8-Currency Exchange Desk */}
              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">Döviz Bürosu (8 Para Birimi)</span>
                  <span className="font-mono-num text-xs text-amber-400">1 OLI = 12.00 USD</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="number"
                    min="1"
                    value={exAmount}
                    onChange={(e) => setExAmount(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-white font-mono-num text-sm"
                  />
                  <select
                    value={exFrom}
                    onChange={(e) => setExFrom(e.target.value as CurrencyCode)}
                    className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-white text-xs"
                  >
                    {CURRENCY_LIST.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} — {c.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={exTo}
                    onChange={(e) => setExTo(e.target.value as CurrencyCode)}
                    className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-white text-xs"
                  >
                    {CURRENCY_LIST.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} — {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono-num text-xs text-zinc-400">
                    Tahmini: {convertedPreview.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} {exTo}
                  </span>
                  <button
                    onClick={() => onExchange(exFrom, exTo, parsedEx)}
                    className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold cursor-pointer"
                  >
                    Döviz Bozdur
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-zinc-800">
                  {CURRENCY_LIST.map((c) => (
                    <div key={c.code} className="text-xs">
                      <span className="text-zinc-400">{c.code}: </span>
                      <span className="font-mono-num text-white font-semibold">
                        {(c.code === 'OLI' ? account.walletOli : account.currencies[c.code] || 0).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* === OLİPPET STORE (PET STORE) === */}
          {isPetStore && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <PawPrint className="w-4 h-4" />
                <span>Evcil Hayvan Sahiplenme — Sahiplendiğiniz dostunuz evinizde yaşar!</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PET_CATALOG.map((pet) => {
                  const adopted = account.pets.includes(pet.id);
                  return (
                    <div
                      key={pet.id}
                      className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-white">{pet.name}</span>
                          <span className="text-[11px] text-amber-300 font-medium">{pet.species}</span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-1">{pet.description}</p>
                      </div>
                      {adopted ? (
                        <div className="w-full py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-bold text-center">
                          Evde Sizinle Yaşıyor
                        </div>
                      ) : (
                        <button
                          onClick={() => onAdoptPet(pet.id)}
                          className="w-full py-1.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 font-mono-num text-xs font-bold cursor-pointer"
                        >
                          Sahiplen · {pet.priceOli} OLI
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* === GORDİON AVM / ALAZ TOWER / OLİPMARKET / OLİPPHONE / OLİPCİNEMA / OLİPHOTEL === */}
          {isCommerce && (
            <div className="space-y-4">
              {building.id === 'alaz_tower' && (
                <div className="p-4 rounded-xl bg-zinc-950 border border-amber-500/40 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Building2 className="w-5 h-5 text-amber-400 shrink-0" />
                      <div>
                        <div className="text-sm font-bold text-white">90. Kat Seyir Terası Asansörü (270m)</div>
                        <div className="text-xs text-zinc-400">
                          Başkan {OLIPSTAN_PRESIDENT} anısına inşa edilen 90 katlı kule zirvesi.
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setAlazFloor90((v) => !v)}
                      className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold cursor-pointer shrink-0"
                    >
                      {alazFloor90 ? 'Lobiye İn (Kat 1)' : '90. Kata Çık'}
                    </button>
                  </div>
                  {alazFloor90 && (
                    <div className="p-3 rounded-lg bg-sky-950/50 border border-sky-500/40 text-xs text-sky-200 leading-relaxed">
                      <strong>90. Kat Panoraması (270 Metre):</strong> Güneyde OlipPark ve Başkanlık Sarayı, doğuda Oranboğa Havalimanı pistleri, batıda Diplomatik Bölge ve tüm Olipli ayaklarının altında!
                    </div>
                  )}
                </div>
              )}

              {building.id === 'oliphotel' && (
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">Grand Süit Oda Konaklaması</div>
                    <div className="text-xs text-zinc-400">Enerjinizi %100 yeniler, odada OlipTV izleyebilirsiniz.</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={onWatchTv}
                      className="px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Tv className="w-3.5 h-3.5" />
                      <span>TV İzle</span>
                    </button>
                    {onSleep && (
                      <button
                        onClick={() => {
                          onClose();
                          onSleep();
                        }}
                        className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Moon className="w-3.5 h-3.5" />
                        <span>Uyu (+8 Saat)</span>
                      </button>
                    )}
                    <button
                      onClick={onBookHotel}
                      className="px-4 py-2 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer shrink-0"
                    >
                      Oda Tut (15 OLI)
                    </button>
                  </div>
                </div>
              )}

              {building.id === 'madasco_rest' && (
                <div className="p-4 rounded-xl bg-gradient-to-br from-red-950/75 via-zinc-950 to-amber-950/50 border border-amber-500/50 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                      <Utensils className="w-4 h-4 text-red-400" />
                      <span>MADASCO Gurme Mutfağı &amp; Sakaap Sipariş</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-red-600/30 border border-red-400/50 text-[10px] font-bold text-red-200">
                      ODUN ATEŞİ
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Ticaret Meydanı’ndaki MADASCO şubesinde taze trüflü smash burger, odun ateşinde bonfile ve fit bowl yiyebilir veya OlipPhone Sakaap / Express üzerinden bulunduğun konuma sıcak kurye çağırabilirsin!
                  </p>
                </div>
              )}

              {building.id === 'gordion_avm' && (
                <div className="p-4 rounded-xl bg-zinc-950 border border-orange-500/40 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-orange-300">
                    <Shirt className="w-4 h-4" />
                    <span>Gordion Moda · {t.character.wardrobeTitle}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {CEM_OUTFITS.map((outfit) => {
                      const unlocked = account.unlockedOutfits.includes(outfit.id);
                      const equipped = account.outfitId === outfit.id;
                      return (
                        <div
                          key={outfit.id}
                          className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">
                              {outfit.name[language]}
                            </div>
                            <div className="text-[11px] text-zinc-400">
                              {outfit.priceOli === 0 ? 'FREE' : `${outfit.priceOli} OLI`}
                            </div>
                          </div>
                          {equipped ? (
                            <span className="text-[11px] font-bold text-lime-400 shrink-0">
                              {t.character.equipped}
                            </span>
                          ) : unlocked ? (
                            <button
                              onClick={() => onEquipOutfit(outfit.id)}
                              className="px-2.5 py-1 rounded bg-orange-500 hover:bg-orange-400 text-zinc-950 text-[11px] font-bold cursor-pointer shrink-0"
                            >
                              {t.character.wearBtn}
                            </button>
                          ) : (
                            <button
                              onClick={() => onBuyOutfit(outfit.id)}
                              className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-zinc-950 text-[11px] font-bold cursor-pointer shrink-0"
                            >
                              {t.character.buyAndWear}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {storeProducts.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
                    {building.category === 'water_market' ? (
                      <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                    ) : building.category === 'toy_store' ? (
                      <Gamepad2 className="w-3.5 h-3.5 text-pink-400" />
                    ) : building.category === 'restaurant' ? (
                      <Utensils className="w-3.5 h-3.5 text-amber-400" />
                    ) : (
                      <ShoppingCart className="w-3.5 h-3.5 text-lime-400" />
                    )}
                    <span>
                      {building.category === 'water_market'
                        ? 'Su Marketi Reyonu (Şişe & Damacana)'
                        : building.category === 'toy_store'
                        ? 'OlipToyz Oyuncak Reyonu'
                        : building.category === 'restaurant'
                        ? 'Restoran & Kafe Menüsü'
                        : 'Mağaza Ürünleri'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {storeProducts.map((p) => (
                      <div key={p.id} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold text-white">{p.name}</div>
                          <div className="text-[11px] text-lime-400">
                            {p.brand}{p.energyGain > 0 ? ` · +${p.energyGain} Enerji` : ''}
                          </div>
                          <p className="text-xs text-zinc-400 mt-1">{p.description}</p>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => onBuyProduct(p.id)}
                            className="flex-1 py-1.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 font-mono-num text-xs font-bold cursor-pointer"
                          >
                            Satın Al · {p.priceOli} OLI
                          </button>
                          <button
                            onClick={() =>
                              onStartCashPurchase({
                                itemId: p.id,
                                itemName: p.name,
                                sellerName: `${building.name} Kasiyeri`,
                                basePriceOli: p.priceOli,
                                allowHaggle: false,
                                energyGain: p.energyGain,
                              })
                            }
                            title="Fiziksel Banknotla Elden Öde"
                            className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <HandCoins className="w-3.5 h-3.5" />
                            <span>Nakit</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* === MOSSERNAM DÜKKANI & ARAÇ SATIN ALMA GALERİSİ === */}
          {isShowroom && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Car className="w-4 h-4 text-lime-400" />
                  <span>Ücretsiz Test Sürüşü &amp; Galeri Çıkışı</span>
                </div>
                <p className="text-xs text-zinc-400">
                  Test etmek istediğiniz araç anında galeri çıkışına hazırlanır; kapının önünde [F] ile binebilirsiniz.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    onClick={() => onSpawnShowroomCar('mossernam_suvella')}
                    className="p-3 rounded-xl bg-zinc-900 hover:bg-lime-600 hover:text-zinc-950 border border-zinc-700 text-white text-xs font-bold cursor-pointer text-left"
                  >
                    <div>Mossernam Suvella 1</div>
                    <div className="text-[11px] opacity-80 mt-0.5">Yerli SUV · Test</div>
                  </button>
                  <button
                    onClick={() => onSpawnShowroomCar('luxury')}
                    className="p-3 rounded-xl bg-zinc-900 hover:bg-amber-500 hover:text-zinc-950 border border-zinc-700 text-white text-xs font-bold cursor-pointer text-left"
                  >
                    <div>Mossernam GT Lüks</div>
                    <div className="text-[11px] opacity-80 mt-0.5">Süper Spor · Test</div>
                  </button>
                  <button
                    onClick={() => onSpawnShowroomCar('motorcycle')}
                    className="p-3 rounded-xl bg-zinc-900 hover:bg-sky-500 hover:text-zinc-950 border border-zinc-700 text-white text-xs font-bold cursor-pointer text-left"
                  >
                    <div>OlipMoto R1 Motor</div>
                    <div className="text-[11px] opacity-80 mt-0.5">Hızlı Motosiklet · Test</div>
                  </button>
                  <button
                    onClick={() => onSpawnShowroomCar('docman_sarjor_missile')}
                    className="p-3 rounded-xl bg-zinc-900 hover:bg-red-600 hover:text-white border border-red-500/40 text-red-200 text-xs font-bold cursor-pointer text-left"
                  >
                    <div>Doçman Şarjör V8 Füze</div>
                    <div className="text-[11px] opacity-85 mt-0.5">Füze Sedan · Test</div>
                  </button>
                  <button
                    onClick={() => onSpawnShowroomCar('docman_meydan_missile')}
                    className="p-3 rounded-xl bg-zinc-900 hover:bg-purple-600 hover:text-white border border-purple-500/40 text-purple-200 text-xs font-bold cursor-pointer text-left"
                  >
                    <div>Doçman Meydan 707 Füze</div>
                    <div className="text-[11px] opacity-85 mt-0.5">Füze Coupe · Test</div>
                  </button>
                  <button
                    onClick={() => onSpawnShowroomCar('docman_trx_missile')}
                    className="p-3 rounded-xl bg-zinc-900 hover:bg-orange-600 hover:text-white border border-orange-500/40 text-orange-200 text-xs font-bold cursor-pointer text-left"
                  >
                    <div>Doçman KocaBoğa 4x4</div>
                    <div className="text-[11px] opacity-85 mt-0.5">Füze Kamyoneti · Test</div>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-zinc-950 border border-amber-500/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-bold text-white">
                    Araç &amp; Helikopter Satın Alma (شراء المركبات)
                  </div>
                  <span className="font-mono-num text-xs text-lime-400">
                    Cüzdan: {account.walletOli.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} OLI
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {VEHICLE_SHOP_CATALOG.map((item) => {
                    const owned = account.ownedVehicleTypes.includes(item.type);
                    return (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex flex-col justify-between gap-2"
                      >
                        <div>
                          <div dir="rtl" lang="ar" className="text-[11px] text-amber-300 font-semibold">
                            {item.name.ar}
                          </div>
                          <div className="text-xs font-bold text-white">{item.name.tr}</div>
                          <div className="text-[10px] text-sky-300 uppercase">{item.name.en}</div>
                          <p className="text-[11px] text-zinc-400 mt-1">{item.description}</p>
                        </div>
                        <button
                          onClick={() => onBuyVehicle(item)}
                          className="w-full py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-mono-num text-xs font-bold cursor-pointer"
                        >
                          {owned ? `Ek Araç Teslim Al (${item.priceOli} OLI)` : `Satın Al (${item.priceOli} OLI)`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* === OLİPBERBER (BARBER) === */}
          {isBarber && (
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Scissors className="w-4 h-4 text-sky-400" />
                <span>Berber Kemal Usta — Saç & Tarz Seçimi</span>
              </div>
              <p className="text-xs text-zinc-400">
                Seçtiğiniz saç rengi ve ceket tarzı 3D karakterinize anında uygulanır.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {BARBER_STYLES.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => onBarberCut(st)}
                    className="p-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-left flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-4 h-4 rounded-full border border-white/40 shrink-0"
                        style={{ backgroundColor: `#${st.hairColor.toString(16).padStart(6, '0')}` }}
                      />
                      <span className="text-xs font-semibold text-white">{st.label}</span>
                    </div>
                    <span className="font-mono-num text-xs font-bold text-lime-400 shrink-0">{st.priceOli} OLI</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* === ANNENİN EVİ === */}
          {isFamilyHome && (
            <div className="p-4 rounded-xl bg-zinc-950 border border-amber-500/40 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Home className="w-4 h-4 text-amber-400" />
                <span>Anne Fatma Hanım’ın Evi</span>
              </div>
              <p className="text-xs text-zinc-300">
                Sıcacık ev yemekleriyle enerjini %100 tazele, annenden harçlık al veya salonda televizyon izle.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => onMomVisitAction('meal')}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold cursor-pointer"
                >
                  Anne Yemeği Ye (%100 Enerji)
                </button>
                <button
                  onClick={() => onMomVisitAction('allowance')}
                  className="px-4 py-2 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer"
                >
                  Harçlık Al (+25 OLI)
                </button>
                <button
                  onClick={onWatchTv}
                  className="px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Tv className="w-3.5 h-3.5" />
                  <span>TV İzle</span>
                </button>
                {(account.inventory['ps5_olipstan_edition'] || 0) > 0 && (
                  <button
                    onClick={onPlayPs5}
                    className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>PS5 Olipstan Edition Oyna (+40 Enerji)</span>
                  </button>
                )}
                {onSleep && (
                  <button
                    onClick={() => {
                      onClose();
                      onSleep();
                    }}
                    className="px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>Uyu &amp; Dinlen (+8 Saat)</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* === ARKADAŞLARININ EVİ === */}
          {isFriendHome && (
            <div className="p-4 rounded-xl bg-zinc-950 border border-sky-500/40 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Gamepad2 className="w-4 h-4 text-sky-400" />
                <span>{building.name}</span>
              </div>
              <p className="text-xs text-zinc-300">
                Arkadaşınla PS5 Olipstan Edition oyun konsolu oynayıp kahve içebilir veya OlipTV izleyebilirsin.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => onFriendHangout(building)}
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
                >
                  Konsol Oyna & Kahve İç (+45 Enerji)
                </button>
                {(building.id === 'house_friend_kaan' || (account.inventory['ps5_olipstan_edition'] || 0) > 0) && (
                  <button
                    onClick={onPlayPs5}
                    className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>PS5 Olipstan Edition (+40 Enerji)</span>
                  </button>
                )}
                <button
                  onClick={onWatchTv}
                  className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Tv className="w-3.5 h-3.5" />
                  <span>Birlikte TV İzle</span>
                </button>
              </div>
            </div>
          )}

          {/* === DOKTOR & OLİPTIP KLİNİĞİ === */}
          {isClinic && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-rose-500/40 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <HeartPulse className="w-5 h-5 text-rose-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-white">Doktor Arda Bey Muayenesi</div>
                    <div className="text-xs text-zinc-400">Hızlı sağlık kontrolü ve vitamin serumu ile %100 Enerji.</div>
                  </div>
                </div>
                <button
                  onClick={onDoctorHeal}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer shrink-0"
                >
                  Muayene Ol (10 OLI · %100 Enerji)
                </button>
              </div>

              {storeProducts.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {storeProducts.map((p) => (
                    <div key={p.id} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-white">{p.name}</div>
                        <p className="text-xs text-zinc-400 mt-1">{p.description}</p>
                      </div>
                      <button
                        onClick={() => onBuyProduct(p.id)}
                        className="w-full py-1.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 font-mono-num text-xs font-bold cursor-pointer"
                      >
                        Reçete Al · {p.priceOli} OLI
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* === MANIFEST KONSER ARENASI === */}
          {isConcert && (
            <div className="p-4 rounded-xl bg-zinc-950 border border-fuchsia-500/50 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Music className="w-5 h-5 text-fuchsia-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-white">Manifest — Olipli Canlı Konseri</div>
                    <div className="text-xs text-zinc-400">
                      Sahne ışıklarını ve canlı pop konser ritmini başlatın! Kalabalık sahne önünde dans eder.
                    </div>
                  </div>
                </div>
                <button
                  onClick={onToggleConcert}
                  className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
                    concertActive
                      ? 'bg-red-600 hover:bg-red-500 text-white'
                      : 'bg-fuchsia-600 hover:bg-fuchsia-500 text-white'
                  }`}
                >
                  {concertActive ? 'Konseri Durdur' : 'Konseri Başlat'}
                </button>
              </div>
              <div className="text-xs text-fuchsia-200 bg-fuchsia-950/40 border border-fuchsia-500/30 rounded-lg p-2.5">
                Sahne Programı: 1. Olipli Gecesi · 2. Yıldızlara Doğru · 3. Manifest Final Şovu
              </div>
            </div>
          )}

          {/* === OLİPLİ AQUAPARK === */}
          {isAquapark && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-zinc-950 border border-cyan-500/40 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Waves className="w-5 h-5 text-cyan-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-white">Dev Su Kaydırağı & Dalga Havuzu</div>
                    <div className="text-xs text-zinc-400">Renkli kaydıraklardan kayıp serinleyerek +45 Enerji kazanın!</div>
                  </div>
                </div>
                <button
                  onClick={onAquaparkSlide}
                  className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-bold cursor-pointer shrink-0"
                >
                  Kaydıraktan Kay & Yüz (5 OLI)
                </button>
              </div>

              {storeProducts.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {storeProducts.map((p) => (
                    <div key={p.id} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-white">{p.name}</div>
                        <div className="text-[11px] text-cyan-400">+{p.energyGain} Enerji</div>
                      </div>
                      <button
                        onClick={() => onBuyProduct(p.id)}
                        className="px-3 py-1.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 font-mono-num text-xs font-bold cursor-pointer"
                      >
                        {p.priceOli} OLI
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* === OLİPSPOR SALONU === */}
          {isGym && (
            <div className="p-4 rounded-xl bg-zinc-950 border border-sky-500/40 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Dumbbell className="w-5 h-5 text-sky-400 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-white">Fitness & Antrenman Merkezi</div>
                  <div className="text-xs text-zinc-400">Koşu bandı ve ağırlık antrenmanı ile zinde kalın (+35 Enerji).</div>
                </div>
              </div>
              <button
                onClick={onGymWorkout}
                className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer shrink-0"
              >
                Antrenman Yap (3 OLI)
              </button>
            </div>
          )}

          {/* === OLİPLİ LUNAPARK & DÖNME DOLAP === */}
          {isLunapark && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-pink-500/40 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-white">34m Dev Dönme Dolap Turu</div>
                    <div className="text-xs text-zinc-400">
                      12 renkli gondoldan Olipli manzarasını izleyin (+50 Enerji).
                    </div>
                  </div>
                </div>
                <button
                  onClick={onRideFerrisWheel}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold cursor-pointer shrink-0"
                >
                  Dönme Dolaba Bin (5 OLI)
                </button>
              </div>

              <div className="p-4 rounded-xl bg-gradient-to-br from-fuchsia-950/60 to-zinc-950 border border-fuchsia-500/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-white">Olipli Şans Çarkı</div>
                    <div className="text-xs text-zinc-300">
                      Çarkı çevirin: 10 OLI, 25 OLI, 50 OLI Büyük Ödül veya +40 Enerji kazanın!
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const res = onSpinPrizeWheel();
                      if (res) setWheelResult(res.label);
                    }}
                    className="px-4 py-2 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-bold cursor-pointer shrink-0"
                  >
                    Şans Çarkını Çevir (5 OLI)
                  </button>
                </div>
                {wheelResult && (
                  <div className="p-2.5 rounded-lg bg-zinc-900 border border-amber-400/50 text-xs font-bold text-amber-300 text-center">
                    Sonuç: {wheelResult}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* === OLİPENERGY İSTASYONU & MODİFİYE GARAJI === */}
          {isGarage && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-orange-500/40 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Wrench className="w-4 h-4 text-orange-400" />
                  <span>Canlı 3D Araç Boyama (5 OLI)</span>
                </div>
                <p className="text-xs text-zinc-400">
                  Son sürdüğünüz (veya dışarıdaki) aracın 3D gövde rengini anında değiştirin.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CAR_PAINT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => onPaintVehicle(opt.hex, opt.label)}
                      className="p-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 flex items-center gap-2.5 text-left cursor-pointer"
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-white/40 shrink-0"
                        style={{ backgroundColor: opt.css }}
                      />
                      <span className="text-xs font-semibold text-white">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-zinc-950 border border-lime-500/40 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Zap className="w-5 h-5 text-lime-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-white">OlipEnergy Turbo Paketi ([Shift])</div>
                    <div className="text-xs text-zinc-400">
                      Tüm sürdüğünüz araçlarda [Shift] ile +28% hız ve yüksek ivme açar!
                    </div>
                  </div>
                </div>
                {account.turboUnlocked ? (
                  <span className="px-3 py-1.5 rounded-lg bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 text-xs font-bold shrink-0">
                    Turbo Yüklü ✓
                  </span>
                ) : (
                  <button
                    onClick={onUnlockTurbo}
                    className="px-4 py-2 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer shrink-0"
                  >
                    Turbo Yükle (20 OLI)
                  </button>
                )}
              </div>

              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">OlipEnergy 98 Yakıt & Tam Bakım</div>
                  <div className="text-xs text-zinc-400">Aracınızı ve enerjinizi %100 tazeleyin.</div>
                </div>
                <button
                  onClick={onGarageService}
                  className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold cursor-pointer shrink-0"
                >
                  Bakım & Yakıt (4 OLI)
                </button>
              </div>
            </div>
          )}

          {/* === OLİPRACEWAY HIZ & DRİFT PİSTİ === */}
          {isRaceway && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-red-500/40 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Flag className="w-6 h-6 text-red-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-white">Zaman Karşı Tur Yarışı (Ücretsiz)</div>
                    <div className="text-xs text-zinc-400">
                      Hız radarı olmadan tam gaz! 4 kontrol noktasını tamamlayana +55 OLI, 22 sn altında bitirene +100 OLI Altın Kupa!
                    </div>
                  </div>
                </div>
                <button
                  onClick={onStartRaceway}
                  className="px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer shrink-0"
                >
                  Pist Yarışını Başlat
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center gap-2.5">
                  <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <div className="text-[11px] text-zinc-400">En İyi Tur Rekorunuz</div>
                    <div className="font-mono-num text-sm font-bold text-white">
                      {raceBestSec !== null ? `${raceBestSec.toFixed(2)} sn` : 'Henüz tur yok'}
                    </div>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                  <div className="text-[11px] text-zinc-400">Pit Alanı Araçları</div>
                  <div className="text-xs font-semibold text-lime-400 mt-0.5">
                    Mossernam GT Lüks &amp; OlipMoto R1 hazır!
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* === OLİPSTANNEWS MEDYA KULESİ & CANLI STÜDYO === */}
          {isMediaHq && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-red-500/40 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Newspaper className="w-5 h-5 text-red-400 shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-white">Canlı Haber Bülteni Yayınla (+35 OLI)</div>
                      <div className="text-xs text-zinc-400">
                        OlipstanNews TV ve OlipPhone akışında kendi haber başlığınızı yayınlayın.
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={onWatchTv}
                    className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Tv className="w-3.5 h-3.5" />
                    <span>OlipTV İzle</span>
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newsDraft}
                    onChange={(e) => setNewsDraft(e.target.value)}
                    placeholder="Örn: Olipli caddelerinde festival coşkusu..."
                    maxLength={80}
                    className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  />
                  <button
                    disabled={publishedReport}
                    onClick={() => {
                      const text = newsDraft.trim() || 'Olipli Vatandaşından Canlı Şehir Raporu!';
                      onPublishNewsReport(text);
                      setPublishedReport(true);
                      setNewsDraft('');
                    }}
                    className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
                      publishedReport
                        ? 'bg-emerald-700 text-white opacity-75 cursor-not-allowed'
                        : 'bg-red-600 hover:bg-red-500 text-white'
                    }`}
                  >
                    {publishedReport ? 'Yayınlandı ✓' : 'Yayınla (+35 OLI)'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Alaz Tower’da muhteşem gün batımı manzarası',
                    'OlipRaceway’de yeni hız rekorları kırılıyor',
                    'OlipMetro ve Aloto seferleri tam saatinde',
                  ].map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setNewsDraft(preset)}
                      className="px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[11px] text-zinc-300 cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* === BÜYÜKELÇİLİKLER (8 RESMİ BÜYÜKELÇİLİK) === */}
          {isEmbassy && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-zinc-950 border border-amber-500/40 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Globe className="w-4 h-4 text-amber-400" />
                    <span>Diplomatik Ziyaret &amp; Pasaport Damgası</span>
                  </div>
                  <div className="text-xs text-zinc-400 mt-0.5">
                    Resmi elçilik ziyaretinizi kaydedin ve Olipstan pasaportunuza damga ekleyin.
                  </div>
                  <div className="text-[11px] font-bold text-lime-400 mt-1">
                    Pasaport Damgaları: {account.embassyStamps.length} / 8 (+10 OLI / Damga)
                  </div>
                </div>
                {account.embassyStamps.includes(building.name) ? (
                  <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    Damga Alındı
                  </span>
                ) : (
                  <button
                    onClick={() => onClaimEmbassyStamp(building)}
                    className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold cursor-pointer shrink-0"
                  >
                    Damga Al (+10 OLI)
                  </button>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                <div className="text-xs font-bold text-zinc-300">Olipstan’daki 8 Resmi Büyükelçilik</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {LANDMARKS.filter((lm) => lm.category === 'embassy').map((emb) => {
                    const stamped = account.embassyStamps.includes(emb.name);
                    const isHere = emb.id === building.id;
                    return (
                      <div
                        key={emb.id}
                        className={`p-2 rounded-lg border text-[11px] ${
                          isHere
                            ? 'bg-amber-950/50 border-amber-400/70 text-amber-200 font-bold'
                            : stamped
                            ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                        }`}
                      >
                        <div className="truncate">{emb.name.replace(' Büyükelçiliği', '')}</div>
                        <div className="text-[10px] opacity-80">{stamped ? '✓ Damgalı' : 'Bekliyor'}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* === EVLER & VİLLALAR === */}
          {isProperty && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Home className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {account.ownedPropertyIds.includes(building.id)
                        ? 'Bu Konut Sizin Mülkünüz'
                        : `Satılık Konut (${building.buyPriceOli} OLI)`}
                    </div>
                    <div className="text-xs text-zinc-400">
                      Dinlenebilir, sahiplendiğiniz evcil hayvanlarınızla vakit geçirebilir ve televizyon izleyebilirsiniz.
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={onWatchTv}
                    className="px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Tv className="w-3.5 h-3.5" />
                    <span>Televizyon İzle</span>
                  </button>
                  {account.ownedPropertyIds.includes(building.id) ? (
                    <>
                      <button
                        onClick={() => onRestAtHome(building)}
                        className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                      >
                        Dinlen (%100 Enerji)
                      </button>
                      {onSleep && (
                        <button
                          onClick={() => {
                            onClose();
                            onSleep();
                          }}
                          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Moon className="w-3.5 h-3.5" />
                          <span>Yatağa Yat &amp; Uyu (+8 Saat)</span>
                        </button>
                      )}
                    </>
                  ) : (
                    <button
                      onClick={() => onBuyProperty(building)}
                      className="px-4 py-2 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer"
                    >
                      Satın Al ({building.buyPriceOli} OLI)
                    </button>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-zinc-950 border border-indigo-500/40 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Gamepad2 className="w-5 h-5 text-indigo-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-white">PS5 Olipstan Edition Oyun Köşesi</div>
                    <div className="text-xs text-zinc-400">
                      {(account.inventory['ps5_olipstan_edition'] || 0) > 0
                        ? 'TV ünitesinde PS5 Olipstan Edition kurulu! Sınırsız oynayıp +40 Enerji kazanın.'
                        : 'Gordion AVM, OlipPhone Mağazası veya Teknoloji Üssü’nden 35 OLI’ye satın alabilirsiniz.'}
                    </div>
                  </div>
                </div>
                {(account.inventory['ps5_olipstan_edition'] || 0) > 0 && (
                  <button
                    onClick={onPlayPs5}
                    className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer shrink-0"
                  >
                    PS5 Olipstan Edition Oyna (+40)
                  </button>
                )}
              </div>
            </div>
          )}

          {/* === OLİPOİL BENZİNCİ & OLİPWASH OTO YIKAMA === */}
          {isGasStation && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-zinc-950 border border-orange-500/40 flex flex-col justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <Fuel className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-bold text-white">Full Depo Yakıt Doldur</div>
                      <div className="text-xs text-zinc-400">
                        Aracınızın yakıt deposunu %100 doldurun (Pompa başında [R] ile de yapılabilir).
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={onRefuelAtStation}
                    className="w-full py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-zinc-950 text-xs font-bold cursor-pointer"
                  >
                    Depoyu Full’le (3 OLI)
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-zinc-950 border border-cyan-500/40 flex flex-col justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <Sparkles className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-bold text-white">OlipWash Otomatik Oto Yıkama</div>
                      <div className="text-xs text-zinc-400">
                        Aracınıza köpüklü yıkama & cila ve sürücüye kahve molası (+25 Enerji).
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={onCarWash}
                    className="w-full py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-bold cursor-pointer"
                  >
                    Oto Yıkama & Cila (5 OLI)
                  </button>
                </div>
              </div>

              {storeProducts.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
                    <ShoppingCart className="w-3.5 h-3.5 text-orange-400" />
                    <span>OlipOil İstasyon Marketi (Atıştırmalık & İçecek)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {storeProducts.map((p) => (
                      <div key={p.id} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-semibold text-white">{p.name}</div>
                          <div className="text-[11px] text-lime-400">
                            {p.brand}{p.energyGain > 0 ? ` · +${p.energyGain} Enerji` : ''}
                          </div>
                        </div>
                        <button
                          onClick={() => onBuyProduct(p.id)}
                          className="px-3 py-1.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 font-mono-num text-xs font-bold cursor-pointer shrink-0"
                        >
                          {p.priceOli} OLI
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* === ALOTO OTOBÜS DURAĞI & YOLCULUK === */}
          {isBusStop && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-950/60 via-zinc-950 to-zinc-950 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Bus className="w-6 h-6 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-white">Aloto Şehir İçi Otobüs Seferleri</div>
                    <div className="text-xs text-zinc-300">
                      {account.olipKartUnlimited
                        ? 'OlipKart Sınırsız Abonmanınız otobüslerde de ücretsiz geçerli!'
                        : `Tek biniş bileti ${BUS_RIDE_COST_OLI} OLI · Gitmek istediğiniz durağı seçin.`}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-zinc-400">OlipKart</div>
                  <div className="font-mono-num text-base font-bold text-lime-400">
                    {account.olipKartUnlimited
                      ? 'SINIRSIZ'
                      : `${account.olipKartBalance.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} OLI`}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {BUS_STOP_IDS.map((stopId) => {
                  const stop = LANDMARKS.find((b) => b.id === stopId);
                  if (!stop) return null;
                  const isHere = building.id === stop.id;
                  const dist = Math.round(
                    Math.hypot(stop.entranceX - building.entranceX, stop.entranceZ - building.entranceZ)
                  );
                  return (
                    <div
                      key={stop.id}
                      className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 ${
                        isHere
                          ? 'bg-emerald-950/40 border-emerald-500/60'
                          : 'bg-zinc-950 border-zinc-800'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white truncate">{stop.name}</div>
                        <div className="text-[11px] text-zinc-400 truncate">
                          {stop.district} {!isHere && `· ${dist}m`}
                        </div>
                      </div>
                      {isHere ? (
                        <span className="px-3 py-1.5 rounded-lg bg-emerald-600/30 border border-emerald-400/50 text-emerald-200 text-xs font-bold shrink-0">
                          Bu Duraktasınız
                        </span>
                      ) : (
                        <button
                          onClick={() => onBusTravel(stop)}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                        >
                          <Bus className="w-3.5 h-3.5" />
                          <span>
                            {account.olipKartUnlimited
                              ? 'Otobüsle Git (Abonman)'
                              : `Bilet Al & Git (${BUS_RIDE_COST_OLI} OLI)`}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* === KATLI OTOPARK SİSTEMİ & PARK ÜCRETİ === */}
          {isParking && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-gradient-to-br from-blue-950/60 to-zinc-950 border border-blue-500/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <ParkingSquare className="w-6 h-6 text-blue-400 shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-white">5 Katlı Akıllı Otopark</div>
                      <div className="text-xs text-blue-200">
                        Tarife: Saatlik {building.id === 'parking_havalimani' ? '6' : '4'} OLI · Kat ve park yeri seçin.
                      </div>
                    </div>
                  </div>
                  <div className="font-mono-num text-xs text-lime-400 font-bold">
                    Cüzdan: {account.walletOli.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} OLI
                  </div>
                </div>

                {/* Floor selector 1..5 */}
                <div className="flex flex-wrap gap-1.5">
                  {[1, 2, 3, 4, 5].map((fl) => (
                    <button
                      key={fl}
                      onClick={() => {
                        setParkFloor(fl);
                        setParkSlot(`K${fl}-P01`);
                      }}
                      className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold cursor-pointer ${
                        parkFloor === fl
                          ? 'bg-blue-600 text-white'
                          : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                      }`}
                    >
                      {fl}. Kat
                    </button>
                  ))}
                </div>

                {/* Slot grid P01..P08 */}
                <div className="grid grid-cols-4 gap-2">
                  {['P01', 'P02', 'P03', 'P04', 'P05', 'P06', 'P07', 'P08'].map((bay) => {
                    const code = `K${parkFloor}-${bay}`;
                    const occupiedByMe = parkedVehicles.find(
                      (p) => p.garageId === building.id && p.slotCode === code
                    );
                    const selected = parkSlot === code;
                    return (
                      <button
                        key={code}
                        disabled={Boolean(occupiedByMe)}
                        onClick={() => setParkSlot(code)}
                        className={`p-2 rounded-lg border text-center cursor-pointer ${
                          occupiedByMe
                            ? 'bg-amber-950/60 border-amber-500/60 text-amber-200 cursor-not-allowed'
                            : selected
                            ? 'bg-lime-600 text-zinc-950 border-lime-400 font-bold'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-600'
                        }`}
                      >
                        <div className="font-mono-num text-xs font-bold">{code}</div>
                        <div className="text-[10px]">
                          {occupiedByMe ? 'Dolu (Sizin)' : 'Boş'}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {nearbyParkableVehicleName ? (
                  <button
                    onClick={() => onParkVehicle(building, parkSlot)}
                    className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
                  >
                    {nearbyParkableVehicleName} Aracını [{parkSlot}] Slota Park Et
                  </button>
                ) : (
                  <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 text-center">
                    Yakında park edilecek araç yok. Aracınızı otopark girişine sürüp buraya girin.
                  </div>
                )}
              </div>

              {/* Active Parked Tickets & Fee Settlement */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-zinc-300">
                  Aktif Park Fişleri &amp; Ücret Ödeme ({parkedVehicles.length})
                </div>
                {parkedVehicles.length === 0 ? (
                  <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-500 text-center">
                    Şu anda hiçbir katlı otoparkta park halinde aracınız bulunmuyor.
                  </div>
                ) : (
                  parkedVehicles.map((rec) => {
                    const elapsedHours = Math.max(
                      1,
                      Math.ceil(Math.max(0.2, totalGameHours - rec.parkedAtGameHour))
                    );
                    const isHere = rec.garageId === building.id;
                    const baseFee = elapsedHours * rec.hourlyRateOli;
                    const valetExtra = isHere ? 0 : 2;
                    const totalFee = baseFee + valetExtra;
                    return (
                      <div
                        key={rec.vehicleId}
                        className="p-3.5 rounded-xl bg-zinc-950 border border-amber-500/40 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <div className="text-sm font-bold text-white">
                            {rec.vehicleName}{' '}
                            <span className="font-mono-num text-xs text-blue-400">
                              [{rec.slotCode}]
                            </span>
                          </div>
                          <div className="text-xs text-zinc-400">
                            {rec.garageName} · {elapsedHours} oyun saati × {rec.hourlyRateOli} OLI
                            {!isHere && ' + 2 OLI Vale Transferi'}
                          </div>
                        </div>
                        <button
                          onClick={() => onRetrieveParkedVehicle(rec.vehicleId, building, !isHere)}
                          className="px-4 py-2 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 font-mono-num text-xs font-bold cursor-pointer shrink-0"
                        >
                          {isHere
                            ? `Park Ücreti Öde & Çıkar (${totalFee} OLI)`
                            : `Valeyle Getir & Öde (${totalFee} OLI)`}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* === OLİPSTAN MÜZESİ 3D GEZİNTİ & TARİH ESERLERİ === */}
          {isMuseum && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-gradient-to-br from-amber-950/50 to-zinc-950 border border-amber-500/40 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-white">
                      3D Sergi Salonu &amp; Üç Dilli Tarih Rehberi
                    </div>
                    <div className="text-xs text-amber-200/90">
                      Salondaki 5 eserin yanına yürüyüp [E] tuşuna basabilir veya buradan üç dilde okuyabilirsiniz.
                    </div>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-bold text-lime-400">
                  {account.discoveredExhibitIds.length}/{MUSEUM_EXHIBITS.length} Keşfedildi
                </span>
              </div>

              <div className="space-y-2.5">
                {MUSEUM_EXHIBITS.map((ex) => {
                  const seen = account.discoveredExhibitIds.includes(ex.id);
                  return (
                    <div
                      key={ex.id}
                      className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[11px] text-amber-400 font-bold">
                          <span>ESER #{ex.index} · {ex.era}</span>
                          {seen && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                        </div>
                        <div dir="rtl" lang="ar" className="text-xs text-amber-200 font-semibold mt-0.5">
                          {ex.title.ar}
                        </div>
                        <div className="text-sm font-bold text-white">{ex.title.tr}</div>
                        <div className="text-[11px] text-sky-300 uppercase">{ex.title.en}</div>
                      </div>
                      <button
                        onClick={() => onInspectExhibit(ex)}
                        className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold cursor-pointer shrink-0"
                      >
                        3 Dilli Oku
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* === CLD – CUMHURİYET LEZZET DÜNYASI (4 KATLI BİNA) === */}
          {isCld && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-950/60 to-zinc-950 border border-emerald-500/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Layers className="w-5 h-5 text-emerald-400" />
                    <div>
                      <div className="text-sm font-bold text-white">
                        CLD 4 Katlı Bina — Asansör &amp; Merdiven Erişimi
                      </div>
                      <div className="text-[11px] text-zinc-300">
                        Restoran (Batı Kapısı) ve Namaz Meclisi (Güney Kapısı) ayrı girişlere sahiptir.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { f: 1 as const, label: '1. Kat: Restoran' },
                    { f: 2 as const, label: '2. Kat: Namaz Meclisi' },
                    { f: 3 as const, label: '3. Kat: Namaz Meclisi' },
                    { f: 4 as const, label: '4. Kat: Namaz Meclisi' },
                  ].map((item) => (
                    <button
                      key={item.f}
                      onClick={() => setCldFloor(item.f)}
                      className={`py-2 px-2 rounded-lg text-xs font-bold cursor-pointer ${
                        cldFloor === item.f
                          ? 'bg-emerald-500 text-zinc-950'
                          : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-800'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {cldFloor === 1 ? (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300">
                    <strong>1. Kat — Cumhuriyet Restoranı:</strong> Açık şef mutfağı, hızlı sipariş kasaları ve aile yemek masaları.
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {BRAND_PRODUCTS.filter((p) => p.category === 'food' || p.category === 'water').slice(0, 6).map((p) => (
                      <div key={p.id} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-white">{p.name}</div>
                          <div className="text-[11px] text-lime-400">+{p.energyGain} Enerji</div>
                        </div>
                        <button
                          onClick={() => onBuyProduct(p.id)}
                          className="px-3 py-1.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 font-mono-num text-xs font-bold cursor-pointer"
                        >
                          {p.priceOli} OLI
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-zinc-950 border border-emerald-500/40 space-y-3">
                  <div className="text-sm font-bold text-emerald-300">
                    {cldFloor}. Kat — Namaz Meclisi Bölümü (مجلس الصلاة)
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Asansör ve geniş merdivenlerle çıkılan {cldFloor}. katta halı kaplı saf düzeni, abdesthane, sessiz dinlenme ve dua alanları bulunur.
                  </p>
                  <button
                    onClick={onCldPrayerRest}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Namaz Meclisi’nde Huzur &amp; Dinlenme (+30 Enerji)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* === ANITLAR & HEYKELLER (PEPSİ ROBOTU HEYKELİ VE 7 MART ANITI) === */}
          {isMonument && building.id === 'pepsi_robot_statue' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-sky-500/45 space-y-2.5 text-center">
                <div dir="rtl" lang="ar" className="text-sm font-bold text-amber-300">
                  تمثال روبوت بيبسي — مطار أوران بوغا
                </div>
                <div className="font-display text-lg font-extrabold text-white tracking-wide">
                  PEPSİ ROBOTU HEYKELİ
                </div>
                <div className="text-xs font-semibold uppercase tracking-widest text-sky-300">
                  PEPSI ROBOT STATUE · ORANBOGA AIRPORT PLAZA
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed pt-2 border-t border-zinc-800 text-left">
                  Oranboğa Havalimanı meydanında sergilenen bu anıt; pirinç dişli çarklı hasır şapkası, mavi gözlüklü parlak cyan gözleri, sarı cepli mor ceketi, boynundaki PEPSI AD yaka kartı, yamalı postacı çantası ve 4 eklemli pirinç örümcek bacağıyla şehrin sevilen simgesidir.
                </p>
              </div>
              <button
                onClick={() => onDistrictEnergyAction('Pepsi Robotu Heykeli önünde hatıra fotoğrafı çekildi', 15)}
                className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
              >
                Pepsi Robotu Heykeli Önünde Fotoğraf Çek (+15 Enerji)
              </button>
            </div>
          )}

          {isMonument && building.id !== 'pepsi_robot_statue' && !isTallestFlag && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-amber-500/45 space-y-3">
                <div dir="rtl" lang="ar" className="text-sm font-bold text-amber-300">
                  {MEMORIAL_PROCLAMATION.title.ar}
                </div>
                <div className="text-sm font-bold text-white">{MEMORIAL_PROCLAMATION.title.tr}</div>
                <div className="text-xs font-semibold text-sky-300">{MEMORIAL_PROCLAMATION.title.en}</div>

                <div className="pt-2 border-t border-zinc-800 space-y-2">
                  <p dir="rtl" lang="ar" className="text-xs text-amber-100/90 leading-relaxed">
                    {MEMORIAL_PROCLAMATION.pledge.ar}
                  </p>
                  <p className="text-xs text-zinc-200 leading-relaxed">
                    {MEMORIAL_PROCLAMATION.pledge.tr}
                  </p>
                  <p className="text-xs text-sky-200/80 leading-relaxed">
                    {MEMORIAL_PROCLAMATION.pledge.en}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={onLayMemorialWreath}
                  className="flex-1 min-w-[200px] py-2.5 px-4 rounded-xl bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer"
                >
                  Zeytin Dalı Çelengi Bırak &amp; Anıta Saygı (+10 Enerji)
                </button>
                <button
                  onClick={() => {
                    onClose();
                    onTriggerMemorialNow();
                  }}
                  className="flex-1 min-w-[200px] py-2.5 px-4 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-bold cursor-pointer"
                >
                  Saat 21.15’e Al &amp; Şehir Anmasını Başlat
                </button>
              </div>
            </div>
          )}

          {/* === 1. ALAZ KADİR ÜNİVERSİTESİ === */}
          {isUniversity && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-lime-500/40 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-lime-300">
                  <GraduationCap className="w-5 h-5" />
                  <span>Alaz Kadir Üniversitesi Kampüs Birimleri</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200">
                    <strong>Fakülteler &amp; Derslikler:</strong> Mühendislik, Ekonomi ve Hukuk amfileri
                  </div>
                  <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200">
                    <strong>Üniversite Kütüphanesi:</strong> Kubbeli okuma salonu ve üç dilli arşiv
                  </div>
                  <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200">
                    <strong>Öğrenci Yurtları:</strong> Doğu kampüste 2 modern yurt bloğu
                  </div>
                  <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200">
                    <strong>Spor Alanları &amp; Konferans Salonu:</strong> Açık basketbol sahası ve seminer kubbesi
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    onClick={() => onDistrictEnergyAction('Üniversite Kütüphanesinde çalışıldı', 25)}
                    className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Kütüphanede Ders Çalış (+25 Enerji)
                  </button>
                  <button
                    onClick={() => onDistrictEnergyAction('Kampüs spor sahasında antrenman yapıldı', 35)}
                    className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Spor Alanında Basketbol Oyna (+35 Enerji)
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-zinc-300">
                  Kampüs Kantin &amp; Kafeteryası (Fiziksel OLI Nakit Ödeme):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {BRAND_PRODUCTS.filter((p) => p.storeIds.includes('alaz_kadir_universitesi')).map((p) => (
                    <div key={p.id} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-white">{p.name}</div>
                        <div className="text-[11px] text-lime-400">
                          {p.brand} · +{p.energyGain} Enerji
                        </div>
                        <p className="text-xs text-zinc-400 mt-1">{p.description}</p>
                      </div>
                      <button
                        onClick={() =>
                          onStartCashPurchase({
                            itemId: p.id,
                            itemName: p.name,
                            sellerName: 'Kampüs Kantin Kasiyeri',
                            basePriceOli: p.priceOli,
                            allowHaggle: false,
                            energyGain: p.energyGain,
                          })
                        }
                        className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <HandCoins className="w-3.5 h-3.5" />
                        <span>Nakit Banknotla Öde · {p.priceOli} OLI</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* === 2. OLİPSTAN SAHİLİ === */}
          {isBeach && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-sky-500/40 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-sky-300">
                  <Umbrella className="w-5 h-5" />
                  <span>Olipstan Sahili · Kumsal, İskeleler, Şezlonglar &amp; Parklar</span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Güney kıyısı boyunca uzanan altın plajlar, ahşap yürüyüş yolu, denize açılan 3 ahşap iskele ve renkli şemsiyeli şezlonglarda yürüyüş yapıp dinlenebilirsiniz.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => onDistrictEnergyAction('Sahil şezlongunda güneşlenildi', 45)}
                    className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Şezlongda Güneşlen &amp; Denizi İzle (+45 Enerji)
                  </button>
                  <button
                    onClick={() => onFerryTransfer(true, 'olive')}
                    className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Anchor className="w-3.5 h-3.5" />
                    <span>Zeytin Adası Feribotu (5 OLI)</span>
                  </button>
                  <button
                    onClick={() => onFerryTransfer(true, 'fiji')}
                    className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Anchor className="w-3.5 h-3.5" />
                    <span>Fiji Adaları Feribotu (8 OLI)</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-zinc-300">
                  Deniz Manzaralı Restoran &amp; Sahil Kafesi Menüsü (Nakit OLI &amp; Para Üstü):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {BRAND_PRODUCTS.filter((p) => p.storeIds.includes('olipstan_sahili')).map((p) => (
                    <div key={p.id} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-white">{p.name}</div>
                        <div className="text-[11px] text-sky-400">+{p.energyGain} Enerji</div>
                        <p className="text-xs text-zinc-400 mt-1">{p.description}</p>
                      </div>
                      <button
                        onClick={() =>
                          onStartCashPurchase({
                            itemId: p.id,
                            itemName: p.name,
                            sellerName: 'Sahil Restoran Garsonu',
                            basePriceOli: p.priceOli,
                            allowHaggle: false,
                            energyGain: p.energyGain,
                          })
                        }
                        className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <HandCoins className="w-3.5 h-3.5" />
                        <span>Fiziksel Banknotla Öde · {p.priceOli} OLI</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* === ZEYTİN ADASI & FİJİ ADALARI === */}
          {isIsland && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-cyan-500/45 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-cyan-300">
                  <Anchor className="w-5 h-5" />
                  <span>
                    {isFiji
                      ? 'Fiji Adaları · Tropikal Takımada, Lagün & Tiki Kulübeleri'
                      : 'Zeytin Adası · Deniz Feneri, Ada Kafe & Zeytin Anıtı'}
                  </span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {isFiji
                    ? 'Palmiye ağaçları, beyaz mercan kumsalı ve turkuaz lagünüyle Fiji Adaları’ndasınız. Sürat teknesiyle açılabilir veya feribotla Olipstan Sahili’ne dönebilirsiniz.'
                    : 'Olipstan Denizi ortasında kurulu Zeytin Adası’na sürat teknesi, lüks yat veya yüzerek ulaşabilirsiniz. Kuzey iskelesinden Olipstan Sahili’ne ya da Fiji Adaları’na feribotla geçebilirsiniz.'}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() =>
                      onDistrictEnergyAction(
                        isFiji
                          ? 'Fiji Adaları lagününde tropikal dinlenme tamamlandı'
                          : 'Zeytin Adası Deniz Feneri’nden Olipstan izlendi',
                        isFiji ? 45 : 35
                      )
                    }
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                  >
                    {isFiji ? 'Fiji Sahilinde Dinlen (+45 Enerji)' : 'Fener Seyir Kulesi’ne Çık (+35 Enerji)'}
                  </button>
                  <button
                    onClick={() =>
                      onStartCashPurchase({
                        itemId: isFiji ? 'fiji_kokteyl' : 'zeytin_adası_kahvalti',
                        itemName: isFiji ? 'Fiji Hindistan Cevizi & Tropikal Meyve' : 'Ada Zeytin Tabağı & Taze Limonata',
                        sellerName: isFiji ? 'Fiji Tiki Bar' : 'Kaptan Tarık · Ada Kafe',
                        basePriceOli: 4,
                        allowHaggle: false,
                        energyGain: 45,
                      })
                    }
                    className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <HandCoins className="w-3.5 h-3.5" />
                    <span>{isFiji ? 'Tropikal İkram · 4 OLI (+45 Enerji)' : 'Ada Kafe İkramı · 4 OLI (+45 Enerji)'}</span>
                  </button>
                  {!isFiji && (
                    <button
                      onClick={() => onFerryTransfer(true, 'fiji')}
                      className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Anchor className="w-3.5 h-3.5" />
                      <span>Fiji Adaları’na Geç (8 OLI)</span>
                    </button>
                  )}
                  <button
                    onClick={() => onFerryTransfer(false)}
                    className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Anchor className="w-3.5 h-3.5" />
                    <span>Olipstan Sahili 2. İskele’ye Dön (Ücretsiz)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* === 3. OLİPSTAN PAZARI === */}
          {isMarket && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-orange-500/45 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-bold text-orange-300">
                  <Store className="w-5 h-5" />
                  <span>Olipstan Pazarı Tezgâhları (Pazarlık &amp; Elden Nakit Ödeme)</span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Meyve ve sebze tezgâhları, kıyafet dükkânları, elektronik satıcıları ve baharatçılarda fiziksel OLI banknotlarıyla pazarlık yapabilir, kasiyerden para üstünüzü tek tek banknot olarak alabilirsiniz!
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {BRAND_PRODUCTS.filter((p) => p.storeIds.includes('olipstan_pazari')).map((p) => (
                  <div key={p.id} className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="text-sm font-bold text-white">{p.name}</div>
                      <div className="text-[11px] text-amber-300">{p.brand}</div>
                      <p className="text-xs text-zinc-400 mt-1">{p.description}</p>
                    </div>
                    <button
                      onClick={() =>
                        onStartCashPurchase({
                          itemId: p.id,
                          itemName: p.name,
                          sellerName: `${p.brand} Esnafı`,
                          basePriceOli: p.priceOli,
                          allowHaggle: true,
                          energyGain: p.energyGain,
                        })
                      }
                      className="w-full py-2 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <HandCoins className="w-3.5 h-3.5" />
                      <span>Pazarlık Yap &amp; Nakit Öde · {p.priceOli} OLI</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === 4. SAKSUNk – ESKİ ŞEHİR === */}
          {isHistoric && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-amber-500/45 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                  <Castle className="w-5 h-5" />
                  <span>Saksunk – Eski Şehir (Taş Sokaklar, Surlar &amp; Eski Çarşı)</span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Tarihî surlar, 4 köşe gözetleme kulesi, cumbalı taş evler, merkez meydan çeşmesi ve Eski Çarşı ustalarının geleneksel dükkânları sizleri bekliyor.
                </p>
                <button
                  onClick={() => onDistrictEnergyAction('Saksunk Tarihî Meydan çeşmesinde dinlenildi', 25)}
                  className="px-4 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-bold cursor-pointer"
                >
                  Tarihî Çeşme Başında Soluklan (+25 Enerji)
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {BRAND_PRODUCTS.filter((p) => p.storeIds.includes('saksunk_eski_sehir')).map((p) => (
                  <div key={p.id} className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="text-sm font-bold text-white">{p.name}</div>
                      <div className="text-[11px] text-amber-300">{p.brand}</div>
                      <p className="text-xs text-zinc-400 mt-1">{p.description}</p>
                    </div>
                    <button
                      onClick={() =>
                        onStartCashPurchase({
                          itemId: p.id,
                          itemName: p.name,
                          sellerName: 'Saksunk Eski Çarşı Ustası',
                          basePriceOli: p.priceOli,
                          allowHaggle: true,
                          energyGain: p.energyGain,
                        })
                      }
                      className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <HandCoins className="w-3.5 h-3.5" />
                      <span>Pazarlık Yap &amp; Banknotla Al · {p.priceOli} OLI</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === OLİPSAVUNMA SİLAH & POLİGON DÜKKÂNI === */}
          {isWeaponShop && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-amber-500/45 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-amber-300 flex items-center gap-2">
                    <Crosshair className="w-4 h-4" />
                    <span>{t.weapons.shopTitle}</span>
                  </div>
                  <div className="text-xs text-zinc-400 mt-0.5">{t.weapons.fireHint}</div>
                </div>
                <button
                  onClick={() =>
                    onDistrictEnergyAction('OlipSavunma kapalı poligonunda hedef talimi tamamlandı', 20)
                  }
                  className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold cursor-pointer"
                >
                  Atış Poligonu Talimi (+20 Enerji)
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {WEAPON_CATALOG.filter((w) => w.id !== 'fists').map((spec) => {
                  const slot = account.weapons[spec.id] ?? { owned: false, ammo: 0 };
                  const equipped = account.equippedWeaponId === spec.id;
                  const isMelee = spec.category === 'melee';
                  return (
                    <div
                      key={spec.id}
                      className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-[10px] font-black uppercase px-2 py-0.5 rounded text-zinc-950"
                            style={{ backgroundColor: spec.accentHex }}
                          >
                            {t.weapons.categories[spec.category]}
                          </span>
                          <span className="text-xs font-mono-num text-amber-300">
                            {isMelee ? t.weapons.unlimited : `${t.weapons.ammoLabel}: ${slot.ammo}/${spec.maxAmmo}`}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-white mt-2">{spec.name[language]}</div>
                        <p className="text-xs text-zinc-400 mt-0.5">{spec.description[language]}</p>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-800">
                        {!slot.owned ? (
                          <button
                            onClick={() => onBuyWeapon(spec.id)}
                            className="flex-1 py-1.5 px-3 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer"
                          >
                            {t.weapons.buyWeapon} · {spec.priceOli} OLI
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() => onEquipWeapon(spec.id)}
                              disabled={equipped}
                              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold ${
                                equipped
                                  ? 'bg-emerald-950 border border-emerald-500/40 text-emerald-300'
                                  : 'bg-amber-500 hover:bg-amber-400 text-zinc-950 cursor-pointer'
                              }`}
                            >
                              {equipped ? t.weapons.equipped : t.weapons.equipBtn}
                            </button>
                            {!isMelee && (
                              <button
                                onClick={() => onBuyAmmo(spec.id)}
                                className="py-1.5 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold cursor-pointer"
                              >
                                +{spec.ammoPackSize} ({spec.ammoPackPriceOli} OLI)
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* === OLİPSTAN KONGRE MERKEZİ === */}
          {isCongress && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-sky-500/40 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-sky-300">
                  <Landmark className="w-5 h-5" />
                  <span>Olipstan Kongre Merkezi · Genel Kurul &amp; Uluslararası Zirve</span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Olipli Şehri’nin diplomatik, kültürel ve ekonomik kongrelerine ev sahipliği yapan mermer kubbeli büyük konferans kompleksi.
                </p>
                <button
                  onClick={() =>
                    onDistrictEnergyAction('Olipstan Kongre Merkezi Genel Kurul oturumuna katılındı', 25)
                  }
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
                >
                  Zirve Oturumuna Katıl (+25 Enerji)
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {building.services.map((srv) => (
                  <div key={srv} className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-200">
                    {srv}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === EVERTON OLİPSTAN SPACE UZAY ALANI === */}
          {isSpaceport && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-sky-500/55 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-sky-300">
                    <Rocket className="w-5 h-5" />
                    <span>EVERTON Uzay Alanı · Olipstan Space Fırlatma Üssü</span>
                  </div>
                  <span className="font-mono-num text-xs text-amber-300 font-bold">
                    {hud?.isRocket
                      ? `PİLOT MODU · ${hud.playerY}m`
                      : hud?.rocketCountdown
                      ? `T-${hud.rocketCountdown} sn`
                      : hud?.rocketLaunched
                      ? `İrtifa: ${hud.rocketAltitude}m`
                      : 'RAMPA HAZIR'}
                  </span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  32 metrelik Olipstan Space Roketine binip bizzat uzaya sürebilir ([Space] itici · [W/A/S/D] yön · [C] dikey iniş), 245m irtifadaki <strong className="text-sky-300">OlipSat-1 Yörünge İstasyonu</strong>na ulaşarak +60 OLI ödül kazanabilir veya 6 tekerlekli EVERTON Ay Keşif Aracı sürebilirsiniz.
                </p>
                <div className="text-[11px] font-semibold text-lime-300">
                  {hud?.rocketMissionDone
                    ? '✓ OlipSat-1 Yörünge Görevi Tamamlandı (+60 OLI)'
                    : 'Aktif Uzay Görevi: Roketle 245m yüksekteki OlipSat-1 uydusuna uç (+60 OLI)'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {onBoardRocket && (
                    <button
                      onClick={onBoardRocket}
                      className="px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Rocket className="w-4 h-4" />
                      <span>Rokete Bin ve Sür [F]</span>
                    </button>
                  )}
                  {onSpawnSpaceRover && (
                    <button
                      onClick={onSpawnSpaceRover}
                      className="px-4 py-2.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>EVERTON Ay Aracı Çağır</span>
                    </button>
                  )}
                  {onLaunchRocket && (
                    <button
                      onClick={onLaunchRocket}
                      disabled={Boolean(hud && (hud.rocketCountdown > 0 || hud.rocketLaunched))}
                      className="px-4 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-zinc-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Rocket className="w-4 h-4" />
                      <span>
                        {hud?.rocketCountdown
                          ? `Geri Sayım Sürüyor (T-${hud.rocketCountdown})`
                          : hud?.rocketLaunched
                          ? 'Roket Yörüngede!'
                          : 'Otomatik Fırlat (5s)'}
                      </span>
                    </button>
                  )}
                  <button
                    onClick={() => onDistrictEnergyAction('EVERTON Görev Kontrol simülasyonu tamamlandı', 25)}
                    className="px-4 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold cursor-pointer"
                  >
                    Görev Kontrol Simülasyonu (+25 Enerji)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* === OLİPSTAN FEDERAL CEZAEVİ === */}
          {isPrison && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-red-500/50 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-red-400">
                    <Lock className="w-5 h-5" />
                    <span>Olipstan Federal Cezaevi</span>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-amber-300">
                    {hud?.inPrison ? `Kalan Süre: ${hud.prisonSecondsLeft} sn` : 'Ziyaretçi Modu'}
                  </span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {hud?.inPrison
                    ? `Cezaevi avlusundasınız (${hud.prisonReason || 'Asayiş İhlali'}). Kefalet ödeyebilir, avluda spor yaparak süreyi kısaltabilir ya da tünelden kaçmayı deneyebilirsiniz.`
                    : 'Güneybatıdaki yüksek güvenlikli Olipstan Federal Cezaevi. OlipPolice tarafından yakalanan şüpheliler buradaki avluya sevk edilir.'}
                </p>
                {hud?.inPrison && (
                  <div className="flex flex-wrap gap-2">
                    {onPayPrisonBail && (
                      <button
                        onClick={onPayPrisonBail}
                        className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold cursor-pointer"
                      >
                        Kefalet Öde ({hud.prisonBailOli} OLI)
                      </button>
                    )}
                    {onPrisonExercise && (
                      <button
                        onClick={onPrisonExercise}
                        className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                      >
                        Avluda Spor Yap (-6 sn)
                      </button>
                    )}
                    {onPrisonBreak && (
                      <button
                        onClick={onPrisonBreak}
                        className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
                      >
                        Tünelden Kaç (+4★ Aranma)
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* === OLİPTAKSİ DURAKLARI === */}
          {isTaxiStand && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-yellow-500/50 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-yellow-400">
                  <Car className="w-5 h-5" />
                  <span>{building.name} · 7/24 Taksi Sevk Noktası</span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Duraktan hemen önünüze lisanslı sarı OlipTaksi çağırabilir veya şehrin ana duraklarına hızlı taksi yolculuğu başlatabilirsiniz.
                </p>
                {onSummonTaxi && (
                  <button
                    onClick={onSummonTaxi}
                    className="w-full py-2.5 px-4 rounded-lg bg-yellow-500 hover:bg-yellow-400 text-zinc-950 text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Car className="w-4 h-4" />
                    <span>Durak Önüne Sarı OlipTaksi Çağır (Ücretsiz)</span>
                  </button>
                )}
              </div>
              {onFastTravelToLandmark && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-zinc-300">Popüler Taksi Rotaları:</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {LANDMARKS.filter((lm) =>
                      ['olippark', 'gordion_avm', 'oranboga_airport', 'olipstan_sahili', 'everton_space', 'alaz_kadir_universitesi'].includes(lm.id)
                    ).map((dest) => (
                      <button
                        key={dest.id}
                        onClick={() => onFastTravelToLandmark(dest)}
                        className="p-2.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-left flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="text-xs font-bold text-white truncate">{dest.name}</span>
                        <span className="text-[10px] font-bold text-yellow-400 shrink-0">Git</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* === DÜNYANIN EN UZUN OLİPSTAN BAYRAĞI (320m) === */}
          {isTallestFlag && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-amber-400/50 space-y-3">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <img
                    src="/assets/aistudio/flag_78b64afe.png"
                    alt="Olipstan Bayrağı"
                    className="h-28 w-auto rounded-lg border border-amber-400/50 shadow-lg shrink-0"
                  />
                  <div className="space-y-1.5 text-left">
                    <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                      <Flag className="w-4 h-4" />
                      <span>Dünyanın En Uzun Olipstan Bayrağı · 320 Metre</span>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      270m Alaz Tower’dan tam +50 metre daha yüksek olan 320 metrelik titanyum gönder üzerinde dalgalanan dev milli bayrak, Olipli’nin her noktasından görülebilir.
                    </p>
                    <div className="flex flex-wrap gap-2 text-[11px] font-mono-num text-lime-300 pt-1">
                      <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700">Direk: 320m</span>
                      <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700">Bayrak: 48m × 30m</span>
                      <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700">Dünya Rekoru #1</span>
                    </div>
                  </div>
                </div>
              </div>
              {onSaluteFlag && (
                <button
                  onClick={onSaluteFlag}
                  className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Flag className="w-4 h-4" />
                  <span>Bayrağa Saygı Selamı Ver (+15 Enerji)</span>
                </button>
              )}
            </div>
          )}

          {/* === OLİPDARPHANE — OLİ BANKNOT BASIM MERKEZİ === */}
          {isMint && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-yellow-500/45 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-yellow-300">
                    <Banknote className="w-5 h-5" />
                    <span>Oli Darphanesi — Seri Numaralı Banknot Basım Hattı</span>
                  </div>
                  <span className="text-[11px] font-mono-num text-lime-400">
                    Cüzdan: {account.walletOli.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} OLI
                  </span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Olipstan Merkez Bankası gözetiminde yeni seri numaralı 50, 100, 200 ve 500 OLI banknotları basabilir veya rezerv kalite kontrol vardiyası yaparak ek kazanç sağlayabilirsiniz.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {([50, 100, 200, 500] as const).map((denom) => (
                    <div key={denom} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2">
                      <OliBanknote denom={denom} compact serialSuffix={String(7100 + denom).slice(-4)} />
                      {onMintBanknotes && (
                        <button
                          onClick={() => onMintBanknotes(denom)}
                          className="w-full py-2 px-3 rounded-lg bg-yellow-500 hover:bg-yellow-400 text-zinc-950 text-xs font-extrabold cursor-pointer"
                        >
                          Yeni {denom} OLI Banknot Bas (+{denom} OLI)
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              {onMintReserveShift && (
                <button
                  onClick={onMintReserveShift}
                  className="w-full py-2.5 px-4 rounded-xl bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Darphane Rezerv Denetim Vardiyası (+30 OLI)</span>
                </button>
              )}
            </div>
          )}

          {/* === OLİPSTAN ULU CAMİİ === */}
          {isMosque && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-emerald-500/45 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                  <Sparkles className="w-5 h-5" />
                  <span>Olipstan Ulu Camii — İbadet, Sadaka &amp; Misafirhane</span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Çift minareli, altın alemli ve ferah şadırvanlı Olipstan Ulu Camii’nde ibadet edip huzur bulabilir, ihtiyaç sahipleri için sadaka bırakabilir veya misafirhanede dinlenebilirsiniz.
                </p>
                <div className="flex flex-wrap gap-2">
                  {onMosquePray && (
                    <button
                      onClick={onMosquePray}
                      className="flex-1 min-w-[180px] py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                    >
                      İbadet Et &amp; Dinlen (+40 Enerji, +20 Can)
                    </button>
                  )}
                  {onSleep && (
                    <button
                      onClick={() => {
                        onClose();
                        onSleep();
                      }}
                      className="flex-1 min-w-[180px] py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Moon className="w-3.5 h-3.5" />
                      <span>Cami Misafirhanesinde Uyu (+8 Saat)</span>
                    </button>
                  )}
                </div>
              </div>
              {onMosqueDonate && (
                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                  <div className="text-xs font-semibold text-zinc-300">Yardım &amp; Sadaka Kutusu:</div>
                  <div className="grid grid-cols-3 gap-2">
                    {[5, 15, 30].map((amt) => (
                      <button
                        key={amt}
                        onClick={() => onMosqueDonate(amt)}
                        className="py-2 px-3 rounded-lg bg-zinc-900 hover:bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-xs font-bold cursor-pointer"
                      >
                        {amt} OLI Sadaka Ver
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* === OLİPSTAN ASKERLİK OKULU & GİZLİ SURİYE OPERASYONU === */}
          {isMilitaryAcademy && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-red-500/50 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-red-400">
                    <Crosshair className="w-5 h-5" />
                    <span>Olipstan Askerlik Okulu · GİZLİ OPERASYON KOMUTANLIĞI</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-red-500/20 border border-red-500/40 text-[10px] font-bold text-red-300">
                    ÇOK GİZLİ
                  </span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Sınır ötesi Suriye Taktik Bölgesi’ne gizli uçuş helikopteriyle intikal edin. 4 düşman hedefini radara yakalanmadan temizleyin ve helipad pistinden sessizce çıkış yapın. Gizlilik korunursa olay basına sızmaz ve +120 OLI gizli operasyon ödülü verilir.
                </p>
                {onStartCovertSyria && (
                  <button
                    onClick={() => {
                      onClose();
                      onStartCovertSyria();
                    }}
                    className="w-full py-3 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Plane className="w-4 h-4" />
                    <span>GİZLİ SURİYE UÇUŞU VE OPERASYONUNU BAŞLAT (+120 OLI)</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {onClaimFreeMedkit && (
                  <button
                    onClick={onClaimFreeMedkit}
                    className="p-3 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-rose-500/45 text-left space-y-1 cursor-pointer"
                  >
                    <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                      <HeartPulse className="w-4 h-4" />
                      <span>Saha Yardım Kiti Al (Ücretsiz)</span>
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      Envanterine +1 Yardım Kiti ekler ([U] ile +65 Can).
                    </div>
                  </button>
                )}
                {onSleep && (
                  <button
                    onClick={() => {
                      onClose();
                      onSleep();
                    }}
                    className="p-3 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-indigo-500/45 text-left space-y-1 cursor-pointer"
                  >
                    <div className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                      <Moon className="w-4 h-4" />
                      <span>Kışla Yatakhanesinde Uyu (+8 Saat)</span>
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      Can ve enerjiyi %100 yeniler, saati ilerletir.
                    </div>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* === SİTELER (APARTMAN KOMPLEKSLERİ & UYKU) === */}
          {isApartmentSite && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-zinc-950 border border-emerald-500/45 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Building2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {account.ownedPropertyIds.includes(building.id)
                        ? `${building.name} — Daireniz Hazır`
                        : `Satılık Site Dairesi (${building.buyPriceOli || 180} OLI)`}
                    </div>
                    <div className="text-xs text-zinc-400">
                      Çok bloklu güvenli apartman sitesinde dinlenebilir, televizyon izleyebilir ve uyuyabilirsiniz.
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={onWatchTv}
                    className="px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Tv className="w-3.5 h-3.5" />
                    <span>TV İzle</span>
                  </button>
                  {account.ownedPropertyIds.includes(building.id) ? (
                    <button
                      onClick={() => onRestAtHome(building)}
                      className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Dairede Dinlen (%100 Enerji)
                    </button>
                  ) : (
                    <button
                      onClick={() => onBuyProperty(building)}
                      className="px-4 py-2 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer"
                    >
                      Daire Satın Al ({building.buyPriceOli || 180} OLI)
                    </button>
                  )}
                  {onSleep && (
                    <button
                      onClick={() => {
                        onClose();
                        onSleep();
                      }}
                      className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Moon className="w-3.5 h-3.5" />
                      <span>Yatağa Yat &amp; Uyu (+8 Saat)</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* === OFİSLER (OLİPPLAZA İKİZ KULELERİ & UYKU) === */}
          {isOfficeTower && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-zinc-950 border border-sky-500/45 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-sky-300">
                    <Building2 className="w-5 h-5" />
                    <span>{building.name} — Kurumsal Ofis &amp; Yönetici Süiti</span>
                  </div>
                  <span className="text-[11px] font-mono-num text-lime-400">
                    {account.ownedPropertyIds.includes(building.id) ? 'MÜLK SAHİBİ' : 'KİRALIK / SATILIK'}
                  </span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  İkiz cam kulelerde finans ve proje mesaisi yaparak anında gelir elde edebilir, ofis katını satın alabilir veya yönetici dinlenme odasında uyuyabilirsiniz.
                </p>
                <div className="flex flex-wrap gap-2">
                  {onOfficeWork && (
                    <button
                      onClick={onOfficeWork}
                      className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Ofis Mesaisi Yap (+35 OLI)
                    </button>
                  )}
                  {!account.ownedPropertyIds.includes(building.id) ? (
                    <button
                      onClick={() => onBuyProperty(building)}
                      className="px-4 py-2 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer"
                    >
                      Ofis Katı Satın Al ({building.buyPriceOli || 260} OLI)
                    </button>
                  ) : (
                    <button
                      onClick={() => onRestAtHome(building)}
                      className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Yönetici Lounge Dinlen (%100 Enerji)
                    </button>
                  )}
                  {onSleep && (
                    <button
                      onClick={() => {
                        onClose();
                        onSleep();
                      }}
                      className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Moon className="w-3.5 h-3.5" />
                      <span>Yönetici Dinlenme Odasında Uyu (+8 Saat)</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* === ALAZBULL STUNT PARKI & ENERJİ İÇECEĞİ ARENASI === */}
          {isAlazbull && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-gradient-to-br from-red-950/75 via-zinc-950 to-amber-950/50 border border-red-500/50 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-amber-300">
                    <Zap className="w-5 h-5 text-red-400" />
                    <span>ALAZBULL Stunt Parkı &amp; Enerji İçeceği Barı</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-red-500/20 border border-red-500/40 text-[10px] font-bold text-red-300">
                    TEK RESMİ ATLAYIŞ ALANI
                  </span>
                </div>
                <p className="text-xs text-zinc-200 leading-relaxed">
                  Olipli’deki bütün akrobasi atlayış rampaları yalnızca ALAZBULL Arenası’ndadır (4 Mega Rampa + Hız Kemeri). Hız radarı burada devre dışıdır! ALAZBULL Enerji İçeceği içerek +%28 koşu hızı, +%18 araç ivmelenmesi, +%12 son hız ve rampalarda +10 OLI sponsor primi kazanın.
                </p>
                {hud && hud.alazbullBoostSeconds > 0 && (
                  <div className="px-3 py-2 rounded-lg bg-amber-500/15 border border-amber-400/40 text-xs font-bold text-amber-300">
                    ALAZBULL BOOST AKTİF — Kalan Süre: {hud.alazbullBoostSeconds} sn
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-zinc-950 border border-red-500/40 space-y-2.5">
                  <div>
                    <div className="text-sm font-bold text-white">ALAZBULL Enerji İçeceği</div>
                    <div className="text-[11px] text-amber-300">2 OLI · +55 Enerji · +15 Can · 40sn Boost</div>
                    <p className="text-xs text-zinc-400 mt-1">
                      Buz gibi orijinal ALAZBULL formülü. Hem büfede anında içilebilir hem çantaya atılabilir.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {onDrinkAlazbull && (
                      <button
                        onClick={() => onDrinkAlazbull('alazbull_drink')}
                        className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
                      >
                        Soğuk ALAZBULL İç (2 OLI)
                      </button>
                    )}
                    <button
                      onClick={() => onBuyProduct('alazbull_drink')}
                      className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold cursor-pointer"
                    >
                      Çantaya Al
                    </button>
                    <button
                      onClick={() =>
                        onStartCashPurchase({
                          itemId: 'alazbull_drink',
                          itemName: 'ALAZBULL Enerji İçeceği',
                          sellerName: 'ALAZBULL Kaptan Barış',
                          basePriceOli: 2,
                          allowHaggle: true,
                          energyGain: 55,
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-zinc-950 text-xs font-bold cursor-pointer"
                    >
                      Nakit
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-950 border border-amber-500/45 space-y-2.5">
                  <div>
                    <div className="text-sm font-bold text-amber-300">ALAZBULL Nitro Gold</div>
                    <div className="text-[11px] text-lime-400">4 OLI · +100 Enerji · +35 Can · 60sn Boost</div>
                    <p className="text-xs text-zinc-400 mt-1">
                      Çift taurinli altın kutu ALAZBULL. Mega rampa atlayışları için tam tamına 60 saniye nitro etki!
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {onDrinkAlazbull && (
                      <button
                        onClick={() => onDrinkAlazbull('alazbull_gold')}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold cursor-pointer"
                      >
                        Nitro Gold İç (4 OLI)
                      </button>
                    )}
                    <button
                      onClick={() => onBuyProduct('alazbull_gold')}
                      className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold cursor-pointer"
                    >
                      Çantaya Al
                    </button>
                    <button
                      onClick={() =>
                        onStartCashPurchase({
                          itemId: 'alazbull_gold',
                          itemName: 'ALAZBULL Nitro Gold',
                          sellerName: 'ALAZBULL Kaptan Barış',
                          basePriceOli: 4,
                          allowHaggle: true,
                          energyGain: 100,
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer"
                    >
                      Nakit
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                <div className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                  <Car className="w-4 h-4 text-red-400" />
                  <span>ALAZBULL Atlayış Garajı — Hemen Rampaya Çık</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => onSpawnShowroomCar('motorcycle')}
                    className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Stunt Motoru Çıkar (Ücretsiz)
                  </button>
                  <button
                    onClick={() => onSpawnShowroomCar('luxury')}
                    className="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-zinc-950 text-xs font-bold cursor-pointer"
                  >
                    ALAZBULL Spor Araç Çıkar
                  </button>
                  <button
                    onClick={() => onSpawnShowroomCar('docman_meydan_missile')}
                    className="px-3.5 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Doçman Meydan Füze Çıkar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* === ALAZ KUNDURA & AYAKKABICI === */}
          {isShoeShop && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-amber-500/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Kerim Usta · Alaz Kundura &amp; Lostra Salonu</span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">
                    Koşu ayakkabısı aldığınızda yaya yürüme/koşu hızınız kalıcı olarak +20% artar! Lostra boyama &amp; taban tamiri enerjinizi +24 yükseltir.
                  </p>
                </div>
                <button
                  onClick={() => onShoeCareService?.()}
                  className="px-4 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-zinc-950 text-xs font-bold shrink-0 cursor-pointer"
                >
                  Ayakkabı Boya &amp; Tamir (4 OLI · +24 Enerji)
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {storeProducts.map((p) => {
                  const ownedCount = account.inventory[p.id] || 0;
                  return (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-white">{p.name}</span>
                          {ownedCount > 0 && (
                            <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-[10px] font-bold text-emerald-300">
                              Dolapta: {ownedCount}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 mt-1">{p.description}</p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="font-mono-num text-xs font-bold text-lime-400">
                          {p.priceOli} OLI · +{p.energyGain} Enerji
                        </span>
                        <button
                          onClick={() => onBuyProduct(p.id)}
                          className="px-3 py-1.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer"
                        >
                          Satın Al &amp; Giy
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* === USTA HASAN OTO TAMİRCİSİ === */}
          {isCarMechanic && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-orange-500/45 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-sm font-bold text-orange-300">
                    <Wrench className="w-4 h-4 text-orange-400" />
                    <span>Baş Oto Tamirci Hasan Usta · 2 Kanallı Servis</span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">
                    Son sürdüğünüz veya yakındaki aracın motor, şasi, lastik ve yakıt bakımını anında yapın. Performans tuningi +22% hız sağlar!
                  </p>
                </div>
                <div className="text-xs font-mono-num px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200 shrink-0">
                  {hud?.vehicleName ? `Servis Aracı: ${hud.vehicleName}` : 'Yakındaki Son Araç Hazır'}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => onMechanicService?.('full_repair', 8)}
                  className="p-4 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-emerald-500/40 text-left space-y-1.5 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-emerald-300 flex items-center gap-2">
                      <Wrench className="w-4 h-4" />
                      Tam Motor &amp; Kaza Onarımı
                    </span>
                    <span className="font-mono-num text-xs font-bold text-lime-400">8 OLI</span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Kaza hasarını ve kaportayı tamamen düzeltir, motoru sıfırlar ve yakıtı %100 doldurur.
                  </p>
                </button>

                <button
                  onClick={() => onMechanicService?.('engine_tune', 18)}
                  className="p-4 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-orange-500/45 text-left space-y-1.5 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-orange-300 flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      Performans Motor Tuning (+%22 Hız)
                    </span>
                    <span className="font-mono-num text-xs font-bold text-lime-400">18 OLI</span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Supap, ECU chip ve egzoz ayarı ile araca kalıcı +%22 hız &amp; tork artışı kazandırır.
                  </p>
                </button>

                <button
                  onClick={() => onMechanicService?.('tire_brake', 6)}
                  className="p-4 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-sky-500/40 text-left space-y-1.5 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-sky-300 flex items-center gap-2">
                      <Car className="w-4 h-4" />
                      Lastik, Rot-Balans &amp; Fren Ayarı
                    </span>
                    <span className="font-mono-num text-xs font-bold text-lime-400">6 OLI</span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    4 yeni performans lastiği, disk fren bakımı ve tam direksiyon balans ayarı.
                  </p>
                </button>

                <button
                  onClick={() => onMechanicService?.('oil_service', 5)}
                  className="p-4 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-amber-500/40 text-left space-y-1.5 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-amber-300 flex items-center gap-2">
                      <Fuel className="w-4 h-4" />
                      Motor Yağı, Akü &amp; Full Yakıt
                    </span>
                    <span className="font-mono-num text-xs font-bold text-lime-400">5 OLI</span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Sentetik motor yağı değişimi, akü şarjı ve %100 yakıt ikmali.
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* === OLİPSTAN TELEFERİK SİSTEMİ === */}
          {isCableCar && (() => {
            const isGaduluLine = building.id.includes('gadulu');
            const ticketCount = account.cableCarTickets ?? 0;
            const hasPass = Boolean(account.cableCarPass);
            return (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-gradient-to-br from-sky-950/80 via-zinc-950 to-amber-950/40 border border-sky-500/45 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-sky-300">
                      <Mountain className="w-5 h-5 text-amber-300" />
                      <span>
                        {isGaduluLine
                          ? 'Ğadulu Dağı Teleferik Hattı (Şehir ↔ Etek ↔ 115m Karlı Zirve)'
                          : 'Kaleon Dağı Teleferik Hattı (Batı Şehir ↔ Köy ↔ 96m Kanyon Zirvesi)'}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded text-[11px] font-bold ${
                        hasPass
                          ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                          : 'bg-zinc-900 border border-zinc-700 text-amber-300'
                      }`}
                    >
                      {hasPass ? 'SINIRSIZ KART AKTİF' : `Bilet: ${ticketCount} Adet`}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Cam duvarlı panoramik kabinlere binip Olipstan’ı ve dağ manzaralarını havadan seyrederek şehir, dağ eteği ve zirve istasyonları arasında kesintisiz yolculuk yapabilirsiniz.
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {onBuyCableCarTicket && (
                      <>
                        <button
                          onClick={() => onBuyCableCarTicket(false)}
                          className="px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white text-xs font-bold cursor-pointer"
                        >
                          Tek Biniş Bilet Al ({TELEFERIK_TICKET_COST_OLI} OLI)
                        </button>
                        {!hasPass && (
                          <button
                            onClick={() => onBuyCableCarTicket(true)}
                            className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold cursor-pointer"
                          >
                            Sınırsız Teleferik Kartı ({TELEFERIK_PASS_COST_OLI} OLI)
                          </button>
                        )}
                      </>
                    )}
                    {onBoardCableCar && (
                      <button
                        onClick={() => onBoardCableCar(building.id)}
                        className="px-4 py-2 rounded-lg bg-lime-500 hover:bg-lime-400 text-zinc-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ml-auto"
                      >
                        <TrainFront className="w-4 h-4" />
                        <span>
                          Teleferik Kabinine Bin (Canlı Yolculuk)
                          {!hasPass && ticketCount <= 0 ? ` · ${TELEFERIK_TICKET_COST_OLI} OLI` : ''}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                  <div className="text-xs font-bold text-zinc-300">Hat İstasyonları</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {LANDMARKS.filter((lm) =>
                      lm.category === 'cable_car' &&
                      (isGaduluLine ? lm.id.includes('gadulu') : lm.id.includes('kaleon'))
                    ).map((st) => (
                      <div
                        key={st.id}
                        className={`p-2.5 rounded-lg border text-xs ${
                          st.id === building.id
                            ? 'bg-sky-950/60 border-sky-400 text-white font-bold'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-300'
                        }`}
                      >
                        <div className="truncate">{st.name.replace(/^(Ğadulu|Kaleon) Teleferik · /, '')}</div>
                        <div className="text-[10px] text-zinc-400 mt-0.5">{st.district}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* === OLİPSTAN JELİBON FABRİKASI === */}
          {isJellyFactory && (() => {
            const batches = [
              { name: 'Çilekli Ayıcık Hattı #1', aroma: 'Çilek & Frambuaz', color: 'text-rose-300 border-rose-500/40 bg-rose-950/30' },
              { name: 'Ekşi Elma Yıldızı Hattı #2', aroma: 'Yeşil Elma & Limon', color: 'text-lime-300 border-lime-500/40 bg-lime-950/30' },
              { name: 'Tropik Mango Kalp Hattı #3', aroma: 'Mango & Şeftali', color: 'text-amber-300 border-amber-500/40 bg-amber-950/30' },
              { name: 'Yaban Mersini Küp Hattı #4', aroma: 'Yaban Mersini & Böğürtlen', color: 'text-sky-300 border-sky-500/40 bg-sky-950/30' },
            ];
            const activeBatch = batches[selectedJellyFlavor] || batches[0];
            return (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-gradient-to-br from-pink-950/60 via-zinc-950 to-amber-950/40 border border-pink-500/45 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-pink-300">
                      <Gift className="w-5 h-5" />
                      <span>OlipJelibon Canlı Üretim Bantları &amp; Fabrika Turu</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-pink-500/20 border border-pink-400/40 text-[10px] font-bold text-pink-200">
                      4 AROMA AKTİF
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {batches.map((b, idx) => (
                      <button
                        key={b.name}
                        onClick={() => setSelectedJellyFlavor(idx)}
                        className={`p-2 rounded-lg border text-left cursor-pointer ${
                          selectedJellyFlavor === idx
                            ? b.color
                            : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        <div className="text-[11px] font-bold truncate">{b.name.split(' Hattı')[0]}</div>
                        <div className="text-[10px] opacity-80 truncate">{b.aroma}</div>
                      </button>
                    ))}
                  </div>

                  <div className="p-3 rounded-lg bg-zinc-900/90 border border-zinc-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs text-zinc-200">
                      Seçili Hat: <strong className="text-pink-300">{activeBatch.name}</strong> · Şeker Siloları &amp; Paketleme %100 Aktif
                    </div>
                    <button
                      onClick={() => onDistrictEnergyAction('Jelibon Fabrikası üretim bandı turu ve taze tadım tamamlandı', 20)}
                      className="px-3.5 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Fabrika Turu &amp; Tadım (+20 Enerji)
                    </button>
                  </div>
                </div>

                {storeProducts.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {storeProducts.map((p) => (
                      <div key={p.id} className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-white">{p.name}</div>
                          <div className="text-[11px] text-lime-400">+{p.energyGain} Enerji</div>
                          <p className="text-xs text-zinc-400 mt-1">{p.description}</p>
                        </div>
                        <button
                          onClick={() => onBuyProduct(p.id)}
                          className="w-full py-2 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 font-mono-num text-xs font-bold cursor-pointer"
                        >
                          Fabrika Satış · {p.priceOli} OLI
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* === DEVASA ELEKTRONİK MAĞAZASI === */}
          {isElectronicsMega && (() => {
            const megaProducts = BRAND_PRODUCTS.filter((p) => p.storeIds.includes('mega_elektronik') || p.id === 'olipphone_15');
            const filteredMega = megaProducts.filter((p) => {
              if (electronicsTab === 'all') return true;
              if (electronicsTab === 'phone_tablet') return p.id.includes('phone') || p.id.includes('tab') || p.id.includes('pods');
              if (electronicsTab === 'pc_console') return p.id.includes('book') || p.id.includes('station');
              return p.id.includes('tv') || p.id.includes('cam');
            });
            return (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-gradient-to-br from-sky-950/75 via-zinc-950 to-indigo-950/60 border border-sky-500/45 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-sky-300">
                      <Laptop className="w-5 h-5" />
                      <span>OlipTech Mega Elektronik · Çok Katlı Showroom &amp; Demo Alanı</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-[10px] font-bold text-sky-200">
                      3 KATLI MAĞAZA
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'all' as const, label: 'Tümü' },
                      { id: 'phone_tablet' as const, label: 'Telefon & Tablet' },
                      { id: 'pc_console' as const, label: 'Bilgisayar & Konsol' },
                      { id: 'tv_cam' as const, label: '4K TV & Kamera' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setElectronicsTab(tab.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          electronicsTab === tab.id
                            ? 'bg-sky-500 text-zinc-950'
                            : 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {demoPreviewName && (
                    <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-400/50 text-xs text-emerald-200 flex items-center justify-between gap-2">
                      <span>
                        <strong>Demo Testi Aktif:</strong> {demoPreviewName} performans, ekran ve ses testi başarıyla çalıştırıldı!
                      </span>
                      <Smartphone className="w-4 h-4 text-emerald-300 shrink-0" />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredMega.map((p) => (
                    <div key={p.id} className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between gap-2.5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-white">{p.name}</span>
                          <span className="font-mono-num text-xs font-bold text-lime-400 shrink-0">{p.priceOli} OLI</span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-1">{p.description}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setDemoPreviewName(p.name);
                            onDemoElectronics?.(p.name);
                          }}
                          className="flex-1 py-1.5 px-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sky-300 text-xs font-bold cursor-pointer"
                        >
                          Demo Alanında Test Et
                        </button>
                        <button
                          onClick={() => onBuyProduct(p.id)}
                          className="flex-1 py-1.5 px-2.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-extrabold cursor-pointer"
                        >
                          Satın Al ({p.priceOli} OLI)
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* === OLİPSTAN EXPO LIVE === */}
          {isExpoLive && (() => {
            const expoTheme = getCurrentExpoTheme(totalGameHours);
            return (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-gradient-to-br from-fuchsia-950/70 via-zinc-950 to-sky-950/60 border border-fuchsia-500/45 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-fuchsia-300">
                      <Sparkles className="w-5 h-5" />
                      <span>Günün EXPO Live Programı</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-fuchsia-500/20 border border-fuchsia-400/40 text-[10px] font-bold text-fuchsia-200">
                      CANLI ETKİNLİK
                    </span>
                  </div>
                  <div className="text-base font-bold text-white">{expoTheme.title}</div>
                  <div className="text-xs text-zinc-300">
                    Öne Çıkan Gösteri: <strong className="text-sky-300">{expoTheme.featuredShow}</strong> · Marka: <strong className="text-lime-400">{expoTheme.spotlightBrand}</strong>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      onClick={() => onDistrictEnergyAction('EXPO Live robot ve otomobil pavyonları gezildi', 25)}
                      className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Robot &amp; Otomobil Pavyonunu Gez (+25 Enerji)
                    </button>
                    <button
                      onClick={() => onDistrictEnergyAction('EXPO Live açık hava konser sahnesi izlendi', 30)}
                      className="px-3.5 py-2 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Açık Hava Konser Sahnesine Katıl (+30 Enerji)
                    </button>
                  </div>
                </div>

                {storeProducts.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {storeProducts.map((p) => (
                      <div key={p.id} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-white">{p.name}</div>
                          <div className="text-[11px] text-lime-400">+{p.energyGain} Enerji</div>
                        </div>
                        <button
                          onClick={() => onBuyProduct(p.id)}
                          className="px-3 py-1.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 font-mono-num text-xs font-bold cursor-pointer shrink-0"
                        >
                          {p.priceOli} OLI
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* === ĞADULU DAĞI & KALEON DAĞI === */}
          {isMountain && (() => {
            const isGadulu = building.id === 'gadulu_dagi';
            const summitLandmarkId = isGadulu ? 'teleferik_gadulu_zirve' : 'teleferik_kaleon_zirve';
            const summitLm = LANDMARKS.find((l) => l.id === summitLandmarkId);
            return (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-gradient-to-br from-slate-900 via-zinc-950 to-amber-950/35 border border-sky-500/45 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-sky-300">
                      <Mountain className="w-5 h-5" />
                      <span>{isGadulu ? 'Ğadulu Dağı (115m Alp Zirvesi)' : 'Kaleon Dağı (96m Kızıl Kanyon)'}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-[10px] font-bold text-sky-200">
                      {isGadulu ? 'KARLI & SİSLİ İKLİM' : 'KANYON RÜZGARI'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {isGadulu
                      ? 'Dağ eteğinde sıcak dağ evleri, restoranlar ve çam ormanları; yukarısında ise kar yağışı, dağ sisi ve 115m panoramik seyir terası bulunur.'
                      : 'Kızıl kaya kanyonları, sonbahar ormanları, köy gözleme evleri ve yürüyüş rotalarıyla Olipstan’ın batısındaki eşsiz turizm dağı.'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => onDistrictEnergyAction(`${building.name} seyir terasında temiz dağ havası alındı`, 30)}
                      className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Manzara Terasında Dinlen (+30 Enerji)
                    </button>
                    {summitLm && onFastTravelToLandmark && (
                      <button
                        onClick={() => {
                          onClose();
                          onFastTravelToLandmark(summitLm);
                        }}
                        className="px-3.5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-zinc-950 text-xs font-extrabold cursor-pointer"
                      >
                        Zirve İstasyonuna Çık ({isGadulu ? '115m' : '96m'})
                      </button>
                    )}
                  </div>
                </div>

                {storeProducts.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {storeProducts.map((p) => (
                      <div key={p.id} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-white">{p.name}</div>
                          <div className="text-[11px] text-lime-400">+{p.energyGain} Enerji</div>
                        </div>
                        <button
                          onClick={() => onBuyProduct(p.id)}
                          className="px-3 py-1.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 font-mono-num text-xs font-bold cursor-pointer shrink-0"
                        >
                          {p.priceOli} OLI
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* === DEVLET KURUMLARI, BÜYÜKELÇİLİKLER, LİMAN, DİĞER MEKÂNLAR === */}
          {!isBank &&
            !isAirport &&
            !isMetro &&
            !isLunapark &&
            !isGarage &&
            !isGasStation &&
            !isBusStop &&
            !isRaceway &&
            !isMediaHq &&
            !isCommerce &&
            !isEmbassy &&
            !isProperty &&
            !isPetStore &&
            !isShowroom &&
            !isBarber &&
            !isFamilyHome &&
            !isFriendHome &&
            !isClinic &&
            !isConcert &&
            !isAquapark &&
            !isParking &&
            !isMuseum &&
            !isCld &&
            !isMonument &&
            !isUniversity &&
            !isBeach &&
            !isIsland &&
            !isMarket &&
            !isHistoric &&
            !isGym &&
            !isWeaponShop &&
            !isCongress &&
            !isSpaceport &&
            !isPrison &&
            !isTaxiStand &&
            !isMint &&
            !isMosque &&
            !isMilitaryAcademy &&
            !isApartmentSite &&
            !isOfficeTower &&
            !isTallestFlag &&
            !isAlazbull &&
            !isShoeShop &&
            !isCarMechanic &&
            !isExpoLive &&
            !isMountain &&
            !isCableCar &&
            !isJellyFactory &&
            !isElectronicsMega && (
            <div className="space-y-4">
              {building.id === 'city_hall' && (() => {
                const activeEvent = getCurrentMunicipalEvent(totalGameHours);
                return (
                  <div className="p-4 rounded-xl bg-gradient-to-br from-lime-950/60 via-zinc-950 to-sky-950/50 border border-lime-500/45 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-lime-300">
                        <Calendar className="w-5 h-5" />
                        <span>Olipstan Belediye Etkinlik Takvimi</span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-lime-500/20 border border-lime-400/40 text-[10px] font-bold text-lime-200">
                        BUGÜN AKTİF
                      </span>
                    </div>

                    <div className="space-y-2">
                      {MUNICIPAL_EVENTS_CALENDAR.map((ev) => {
                        const isToday = ev.id === activeEvent.id;
                        return (
                          <div
                            key={ev.id}
                            className={`p-3 rounded-lg border flex flex-wrap items-center justify-between gap-2 ${
                              isToday
                                ? 'bg-lime-950/50 border-lime-400/70'
                                : 'bg-zinc-900/80 border-zinc-800'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 text-xs font-bold text-white">
                                <span>{ev.title}</span>
                                <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-[10px] text-amber-300">
                                  {ev.category}
                                </span>
                                {isToday && (
                                  <span className="px-1.5 py-0.5 rounded bg-lime-500 text-zinc-950 text-[10px] font-black">
                                    CANLI
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-zinc-400 mt-0.5">
                                {ev.venueName} · {ev.description}
                              </div>
                            </div>
                            {onNavigateVenue && (
                              <button
                                onClick={() => {
                                  onNavigateVenue(ev.x, ev.z, ev.venueName);
                                  onClose();
                                }}
                                className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                              >
                                <MapPin className="w-3.5 h-3.5" />
                                <span>Etkinlik Alanına Git</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <ShieldCheck className="w-4 h-4 text-lime-400" />
                    <span>Kurum Bölümleri ve Keşif</span>
                  </div>
                  {building.id === 'presidential_palace' && (
                    <button
                      onClick={onWatchTv}
                      className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Tv className="w-3.5 h-3.5" />
                      <span>Başkanlık TV İzle</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {building.services.map((srv) => (
                    <div key={srv} className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-200">
                      {srv}
                    </div>
                  ))}
                </div>
                {building.id === 'solla_facility' && (
                  <div className="text-xs text-red-400 pt-1">
                    Uyarı: SOLLA stratejik devlet tesisine yalnızca yetkili devlet personeli erişebilir. Radar ve yeraltı sığınağı aktif.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
