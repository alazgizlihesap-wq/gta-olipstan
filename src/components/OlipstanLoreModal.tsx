import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Car,
  CheckCircle2,
  Compass,
  HelpCircle,
  Landmark,
  Navigation,
  Search,
  Shuffle,
  X,
} from 'lucide-react';
import {
  getBuildingTrilingual,
  getLandmarkLore,
  OLIPSTAN_LORE_TRIVIA_QUIZ,
  OLIPSTAN_TIMELINE_ERAS,
} from '../data/olipstanLore';
import { LANDMARKS } from '../data/worldData';
import { soundEngine } from '../engine/audio';
import { AppLanguage, BuildingCategory, BuildingLandmark, HudState, PlayerAccountState } from '../types/game';

interface OlipstanLoreModalProps {
  hud: HudState;
  account: PlayerAccountState;
  language: AppLanguage;
  gpsTarget: BuildingLandmark | null;
  solvedTriviaIds: string[];
  onClose: () => void;
  onBackToPhone?: () => void;
  onSetGps: (b: BuildingLandmark | null) => void;
  onFastTravel: (b: BuildingLandmark) => void;
  onClaimTriviaReward: (questionId: string, rewardOli: number) => void;
}

type LoreSectionTab = 'landmarks' | 'timeline' | 'quiz';
type LoreCategoryFilter = 'all' | 'state' | 'culture' | 'economy' | 'transit' | 'islands';

const STATE_CATEGORIES: BuildingCategory[] = ['government', 'embassy', 'secret', 'monument', 'congress'];
const CULTURE_CATEGORIES: BuildingCategory[] = ['museum', 'culture', 'education', 'university', 'historic', 'cld_restaurant', 'cld_prayer', 'park'];
const ECONOMY_CATEGORIES: BuildingCategory[] = ['bank', 'commerce', 'showroom', 'restaurant', 'barber', 'shoe_shop', 'toy_store', 'water_market', 'pet_store', 'garage', 'car_mechanic', 'media_hq', 'weapon_shop'];
const TRANSIT_CATEGORIES: BuildingCategory[] = ['airport', 'spaceport', 'port', 'transit', 'metro', 'bus_stop', 'parking', 'gas_station'];
const ISLAND_FUN_CATEGORIES: BuildingCategory[] = ['island', 'beach', 'aquapark', 'lunapark', 'concert', 'sports', 'raceway', 'alazbull', 'hospitality', 'clinic', 'market', 'property', 'family_home', 'friend_home'];

function matchesCategoryFilter(cat: BuildingCategory, filter: LoreCategoryFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'state') return STATE_CATEGORIES.includes(cat);
  if (filter === 'culture') return CULTURE_CATEGORIES.includes(cat);
  if (filter === 'economy') return ECONOMY_CATEGORIES.includes(cat);
  if (filter === 'transit') return TRANSIT_CATEGORIES.includes(cat);
  return ISLAND_FUN_CATEGORIES.includes(cat);
}

const UI_COPY: Record<
  AppLanguage,
  {
    archiveTitle: string;
    archiveSub: string;
    tabLandmarks: string;
    tabTimeline: string;
    tabQuiz: string;
    searchPlaceholder: string;
    discoveredOnly: string;
    allEntries: string;
    randomSpotlight: string;
    backToPhone: string;
    close: string;
    visitedLabel: string;
    unvisitedLabel: string;
    historyHeading: string;
    triviaHeading: string;
    legendHeading: string;
    servicesHeading: string;
    setGps: string;
    clearGps: string;
    fastTravel: string;
    foundedLabel: string;
    eraLabel: string;
    founderLabel: string;
    districtLabel: string;
    distanceLabel: string;
    coordsLabel: string;
  }
> = {
  tr: {
    archiveTitle: 'OLİPSTAN LORE · KENT TARİHİ ARŞİVİ',
    archiveSub: 'Olipli Şehri Anıtları, Tarihsel Kayıtlar ve Şehir Efsaneleri',
    tabLandmarks: 'Mekân Arşivi',
    tabTimeline: 'Cumhuriyet Kronolojisi',
    tabQuiz: 'Tarih Sınavı',
    searchPlaceholder: 'Mekân, semt veya tarihî bilgi ara...',
    discoveredOnly: 'Keşfedilenler',
    allEntries: 'Tümü',
    randomSpotlight: 'Rastgele Mekân',
    backToPhone: 'Telefona Dön',
    close: 'Kapat',
    visitedLabel: 'Yerinde Ziyaret Edildi',
    unvisitedLabel: 'Henüz Ziyaret Edilmedi',
    historyHeading: 'Tarihçe ve Mimari Kayıt',
    triviaHeading: 'Biliyor muydunuz? · Arşiv Notu',
    legendHeading: 'Olipli Şehir Efsanesi',
    servicesHeading: 'Kayıtlı Birimler & Hizmetler',
    setGps: 'GPS Rota Çiz',
    clearGps: 'GPS Rotayı Kaldır',
    fastTravel: 'OlipTaksi ile Git',
    foundedLabel: 'Kuruluş / Dönem',
    eraLabel: 'Tarihsel Kuşak',
    founderLabel: 'Mimar / Kurucu',
    districtLabel: 'Bölge',
    distanceLabel: 'Mevcut Mesafe',
    coordsLabel: 'Harita Konumu',
  },
  en: {
    archiveTitle: 'OLIPSTAN LORE · CITY ARCHIVE',
    archiveSub: 'Historical Facts, Landmarks & Urban Trivia of Olipli City',
    tabLandmarks: 'Landmark Archive',
    tabTimeline: 'Chronology',
    tabQuiz: 'Lore Quiz',
    searchPlaceholder: 'Search landmark, district, or trivia...',
    discoveredOnly: 'Visited',
    allEntries: 'All',
    randomSpotlight: 'Random Entry',
    backToPhone: 'Back to Phone',
    close: 'Close',
    visitedLabel: 'Visited in Person',
    unvisitedLabel: 'Not Yet Visited',
    historyHeading: 'Historical & Architectural Record',
    triviaHeading: 'Did You Know? · Archival Trivia',
    legendHeading: 'Local Urban Legend',
    servicesHeading: 'Registered Services',
    setGps: 'Set GPS Route',
    clearGps: 'Clear GPS Route',
    fastTravel: 'Go by OlipTaxi',
    foundedLabel: 'Founded / Era',
    eraLabel: 'Historical Period',
    founderLabel: 'Architect / Founder',
    districtLabel: 'District',
    distanceLabel: 'Current Distance',
    coordsLabel: 'Coordinates',
  },
  ar: {
    archiveTitle: 'تاريخ أوليبستان · أرشيف معالم أوليبلي',
    archiveSub: 'حقائق تاريخية ومعلومات نادرة عن معالم مدينة أوليبلي',
    tabLandmarks: 'أرشيف المعالم',
    tabTimeline: 'التسلسل الزمني',
    tabQuiz: 'مسابقة التاريخ',
    searchPlaceholder: 'ابحث عن معلم أو حي أو معلومة...',
    discoveredOnly: 'المكتشفة',
    allEntries: 'الكل',
    randomSpotlight: 'معلم عشوائي',
    backToPhone: 'العودة للهاتف',
    close: 'إغلاق',
    visitedLabel: 'تمت زيارته ميدانياً',
    unvisitedLabel: 'لم تتم زيارته بعد',
    historyHeading: 'السجل التاريخي والمعماري',
    triviaHeading: 'هل تعلم؟ · ملاحظة أرشيفية',
    legendHeading: 'أسطورة محلية في أوليبلي',
    servicesHeading: 'الخدمات والمرافق المسجلة',
    setGps: 'تحديد مسار GPS',
    clearGps: 'إلغاء مسار GPS',
    fastTravel: 'الانتقال بالتاكسي',
    foundedLabel: 'تاريخ التأسيس',
    eraLabel: 'الحقبة التاريخية',
    founderLabel: 'المؤسس / المعماري',
    districtLabel: 'المنطقة',
    distanceLabel: 'المسافة الحالية',
    coordsLabel: 'الإحداثيات',
  },
  de: {
    archiveTitle: 'OLIPSTAN LORE · STADTARCHIV',
    archiveSub: 'Historische Fakten & Trivia über die Wahrzeichen von Olipli',
    tabLandmarks: 'Ortsarchiv',
    tabTimeline: 'Chronik',
    tabQuiz: 'Wissensquiz',
    searchPlaceholder: 'Wahrzeichen, Viertel oder Fakt suchen...',
    discoveredOnly: 'Besucht',
    allEntries: 'Alle',
    randomSpotlight: 'Zufallsort',
    backToPhone: 'Zum Telefon',
    close: 'Schließen',
    visitedLabel: 'Vor Ort besucht',
    unvisitedLabel: 'Noch nicht besucht',
    historyHeading: 'Historische & Architektonische Akte',
    triviaHeading: 'Wussten Sie schon? · Archivnotiz',
    legendHeading: 'Lokale Stadtlegende',
    servicesHeading: 'Einrichtungen & Dienste',
    setGps: 'GPS-Route setzen',
    clearGps: 'GPS löschen',
    fastTravel: 'Mit OlipTaxi fahren',
    foundedLabel: 'Gründung / Ära',
    eraLabel: 'Epoche',
    founderLabel: 'Architekt / Gründer',
    districtLabel: 'Viertel',
    distanceLabel: 'Aktuelle Distanz',
    coordsLabel: 'Koordinaten',
  },
  fr: {
    archiveTitle: 'OLIPSTAN LORE · ARCHIVES D’OLIPLI',
    archiveSub: 'Faits historiques et anecdotes sur les monuments d’Olipli',
    tabLandmarks: 'Archives des Lieux',
    tabTimeline: 'Chronologie',
    tabQuiz: 'Quiz Historique',
    searchPlaceholder: 'Rechercher un lieu, quartier ou fait...',
    discoveredOnly: 'Visités',
    allEntries: 'Tous',
    randomSpotlight: 'Lieu aléatoire',
    backToPhone: 'Retour Téléphone',
    close: 'Fermer',
    visitedLabel: 'Visité sur place',
    unvisitedLabel: 'Pas encore visité',
    historyHeading: 'Notice Historique & Architecturale',
    triviaHeading: 'Le saviez-vous ? · Anecdote',
    legendHeading: 'Légende urbaine locale',
    servicesHeading: 'Services enregistrés',
    setGps: 'Itinéraire GPS',
    clearGps: 'Effacer GPS',
    fastTravel: 'Aller en OlipTaxi',
    foundedLabel: 'Fondation',
    eraLabel: 'Époque',
    founderLabel: 'Architecte / Fondateur',
    districtLabel: 'Quartier',
    distanceLabel: 'Distance actuelle',
    coordsLabel: 'Coordonnées',
  },
};

export const OlipstanLoreModal: React.FC<OlipstanLoreModalProps> = ({
  hud,
  account,
  language,
  gpsTarget,
  solvedTriviaIds,
  onClose,
  onBackToPhone,
  onSetGps,
  onFastTravel,
  onClaimTriviaReward,
}) => {
  const copy = UI_COPY[language] || UI_COPY.tr;
  const [sectionTab, setSectionTab] = useState<LoreSectionTab>('landmarks');
  const [categoryFilter, setCategoryFilter] = useState<LoreCategoryFilter>('all');
  const [visitedOnly, setVisitedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(() => {
    return hud.nearestBuilding?.id || LANDMARKS[0]?.id || 'presidential_palace';
  });
  const [quizFeedback, setQuizFeedback] = useState<Record<string, number>>({});

  const enrichedLandmarks = useMemo(() => {
    return LANDMARKS.map((landmark, index) => ({
      landmark,
      lore: getLandmarkLore(landmark, index),
      trilingual: getBuildingTrilingual(landmark),
      visited: account.visitedBuildingIds.includes(landmark.id),
      distance: Math.round(Math.hypot(landmark.entranceX - hud.playerX, landmark.entranceZ - hud.playerZ)),
    }));
  }, [account.visitedBuildingIds, hud.playerX, hud.playerZ]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return enrichedLandmarks.filter((item) => {
      if (!matchesCategoryFilter(item.landmark.category, categoryFilter)) return false;
      if (visitedOnly && !item.visited) return false;
      if (!q) return true;
      return (
        item.landmark.name.toLocaleLowerCase('tr-TR').includes(q) ||
        item.trilingual.en.toLocaleLowerCase('en-US').includes(q) ||
        item.landmark.district.toLocaleLowerCase('tr-TR').includes(q) ||
        item.lore.historicalFact.toLocaleLowerCase('tr-TR').includes(q) ||
        item.lore.trivia.toLocaleLowerCase('tr-TR').includes(q) ||
        item.lore.foundedYear.toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [categoryFilter, enrichedLandmarks, searchQuery, visitedOnly]);

  const activeEntry = useMemo(() => {
    return (
      enrichedLandmarks.find((e) => e.landmark.id === selectedId) ||
      filteredEntries[0] ||
      enrichedLandmarks[0]
    );
  }, [enrichedLandmarks, filteredEntries, selectedId]);

  const handleSelectRandom = () => {
    const pool = filteredEntries.length > 0 ? filteredEntries : enrichedLandmarks;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setSelectedId(pick.landmark.id);
    setSectionTab('landmarks');
    soundEngine.playMessageBeep();
  };

  const handleJumpToLandmark = (landmarkId?: string) => {
    if (!landmarkId) return;
    setSelectedId(landmarkId);
    setCategoryFilter('all');
    setVisitedOnly(false);
    setSearchQuery('');
    setSectionTab('landmarks');
  };

  const isTargetGps = Boolean(activeEntry && gpsTarget?.id === activeEntry.landmark.id);
  const visitedCount = account.visitedBuildingIds.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/85 p-3 sm:p-6">
      <div className="w-full max-w-6xl bg-[#F7F4EE] text-[#1C1917] border border-stone-400 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Institutional Header Strip */}
        <div className="px-5 py-4 bg-[#1C1917] text-[#F7F4EE] border-b border-stone-700 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-stone-400 font-mono-num">
              <BookOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{copy.archiveTitle}</span>
              <span aria-hidden="true">·</span>
              <span>
                {visitedCount}/{LANDMARKS.length}
              </span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white tracking-tight truncate mt-0.5">
              {copy.archiveSub}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onBackToPhone && (
              <button
                onClick={onBackToPhone}
                className="px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{copy.backToPhone}</span>
              </button>
            )}
            <button
              onClick={onClose}
              aria-label={copy.close}
              className="p-2 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Section Tabs & Operational Utility Ribbon */}
        <div className="px-5 py-2.5 bg-[#EBE6DF] border-b border-stone-300 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-stone-300/60 rounded-lg">
            {[
              { id: 'landmarks' as const, label: copy.tabLandmarks, icon: Landmark },
              { id: 'timeline' as const, label: copy.tabTimeline, icon: Compass },
              {
                id: 'quiz' as const,
                label: `${copy.tabQuiz} (${solvedTriviaIds.length}/${OLIPSTAN_LORE_TRIVIA_QUIZ.length})`,
                icon: HelpCircle,
              },
            ].map((t) => {
              const Icon = t.icon;
              const active = sectionTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setSectionTab(t.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1C1917] text-[#F7F4EE]'
                      : 'text-stone-700 hover:text-stone-950 hover:bg-stone-200/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-stone-700">
            <span className="font-mono-num">
              Olipli Arşivi · {LANDMARKS.length} Resmî Kayıt
            </span>
            <span aria-hidden="true">·</span>
            <button
              onClick={handleSelectRandom}
              className="px-3 py-1.5 rounded-lg bg-[#9A3412] hover:bg-[#7C2D12] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>{copy.randomSpotlight}</span>
            </button>
          </div>
        </div>

        {/* Body Content */}
        {sectionTab === 'landmarks' && (
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
            {/* Left Directory Sidebar (35% / 4 cols) */}
            <div className="lg:col-span-5 xl:col-span-4 border-b lg:border-b-0 lg:border-r border-stone-300 bg-[#F2EEE6] flex flex-col min-h-0 max-h-[38vh] lg:max-h-none">
              <div className="p-3.5 border-b border-stone-300 space-y-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={copy.searchPlaceholder}
                    className="w-full pl-8 pr-3 py-2 rounded-lg bg-white border border-stone-300 text-xs text-stone-900 placeholder:text-stone-500 focus:outline-none focus:border-stone-700"
                  />
                </div>

                {/* Category Filter Controls */}
                <div className="flex flex-wrap gap-1">
                  {[
                    { id: 'all' as const, label: 'Tümü' },
                    { id: 'state' as const, label: 'Devlet & Anıt' },
                    { id: 'culture' as const, label: 'Kültür & Eğitim' },
                    { id: 'economy' as const, label: 'Finans & AVM' },
                    { id: 'transit' as const, label: 'Ulaşım & Uzay' },
                    { id: 'islands' as const, label: 'Adalar & Yaşam' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setCategoryFilter(f.id)}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                        categoryFilter === f.id
                          ? 'bg-[#14532D] text-white'
                          : 'bg-[#EBE6DF] text-stone-700 hover:bg-stone-300/80'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between text-[11px] text-stone-600 pt-0.5">
                  <span className="font-mono-num">
                    {filteredEntries.length} / {LANDMARKS.length} kayıt
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setVisitedOnly(false)}
                      className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer ${
                        !visitedOnly ? 'bg-stone-800 text-white' : 'text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      {copy.allEntries}
                    </button>
                    <button
                      onClick={() => setVisitedOnly(true)}
                      className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer ${
                        visitedOnly ? 'bg-stone-800 text-white' : 'text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      {copy.discoveredOnly} ({visitedCount})
                    </button>
                  </div>
                </div>
              </div>

              {/* Scrollable Archive Index */}
              <div className="flex-1 overflow-y-auto divide-y divide-stone-300/80">
                {filteredEntries.length === 0 ? (
                  <div className="p-6 text-center text-xs text-stone-600">
                    Aradığınız kriterlere uygun mekân kaydı bulunamadı.
                  </div>
                ) : (
                  filteredEntries.map((item) => {
                    const selected = activeEntry?.landmark.id === item.landmark.id;
                    return (
                      <button
                        key={item.landmark.id}
                        onClick={() => setSelectedId(item.landmark.id)}
                        className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-white border-r-2 border-r-[#9A3412]'
                            : 'hover:bg-white/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500 font-mono-num">
                          <span>{item.lore.accessionCode} · {item.lore.foundedYear}</span>
                          <span>{item.distance}m</span>
                        </div>
                        <div className="font-semibold text-sm text-stone-900 mt-0.5 truncate">
                          {item.landmark.name}
                        </div>
                        <div className="text-[11px] text-stone-600 truncate mt-0.5">
                          {item.landmark.district}
                          {item.visited ? ' · Ziyaret Edildi' : ''}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Reading Monograph Column */}
            <div className="lg:col-span-7 xl:col-span-8 overflow-y-auto p-5 sm:p-8 bg-[#F7F4EE]">
              {activeEntry && (
                <div className="max-w-2xl mx-auto space-y-6">
                  {/* Header Kicker & Title */}
                  <div className="space-y-2 pb-5 border-b border-stone-300">
                    <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-widest text-stone-500 font-mono-num">
                      <span>{activeEntry.lore.accessionCode}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeEntry.landmark.district}</span>
                      <span aria-hidden="true">·</span>
                      <span className={activeEntry.visited ? 'text-[#14532D] font-semibold' : 'text-stone-500'}>
                        {activeEntry.visited ? copy.visitedLabel : copy.unvisitedLabel}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1917] leading-tight">
                      {activeEntry.landmark.name}
                    </h3>

                    <div className="text-sm text-stone-700 font-medium">
                      {activeEntry.landmark.subtitle}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600 pt-1">
                      <span dir="rtl" lang="ar" className="font-semibold text-stone-800">
                        {activeEntry.trilingual.ar}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="uppercase tracking-wide font-medium">
                        {activeEntry.trilingual.en}
                      </span>
                    </div>
                  </div>

                  {/* Operational Action Strip */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => onSetGps(isTargetGps ? null : activeEntry.landmark)}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                        isTargetGps
                          ? 'bg-sky-700 text-white'
                          : 'bg-[#1C1917] hover:bg-stone-800 text-[#F7F4EE]'
                      }`}
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>{isTargetGps ? copy.clearGps : copy.setGps}</span>
                    </button>

                    <button
                      onClick={() => {
                        onFastTravel(activeEntry.landmark);
                        onClose();
                      }}
                      className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Car className="w-3.5 h-3.5" />
                      <span>{copy.fastTravel} ({activeEntry.distance}m)</span>
                    </button>
                  </div>

                  {/* Archival Definition Metadata Grid */}
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 py-4 border-y border-stone-300 text-xs">
                    <div>
                      <dt className="uppercase tracking-wider text-[10px] text-stone-500 font-semibold">
                        {copy.foundedLabel}
                      </dt>
                      <dd className="mt-0.5 font-mono-num font-semibold text-stone-900">
                        {activeEntry.lore.foundedYear}
                      </dd>
                    </div>
                    <div>
                      <dt className="uppercase tracking-wider text-[10px] text-stone-500 font-semibold">
                        {copy.eraLabel}
                      </dt>
                      <dd className="mt-0.5 font-semibold text-stone-900">
                        {activeEntry.lore.eraLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="uppercase tracking-wider text-[10px] text-stone-500 font-semibold">
                        {copy.founderLabel}
                      </dt>
                      <dd className="mt-0.5 font-medium text-stone-800">
                        {activeEntry.lore.architectOrFounder}
                      </dd>
                    </div>
                    <div>
                      <dt className="uppercase tracking-wider text-[10px] text-stone-500 font-semibold">
                        {copy.coordsLabel} &amp; {copy.distanceLabel}
                      </dt>
                      <dd className="mt-0.5 font-mono-num text-stone-800">
                        X:{activeEntry.landmark.entranceX} Z:{activeEntry.landmark.entranceZ} · {activeEntry.distance}m
                      </dd>
                    </div>
                  </dl>

                  {/* Historical Fact */}
                  <section className="space-y-2">
                    <h4 className="text-xs uppercase tracking-widest font-bold text-[#9A3412]">
                      {copy.historyHeading}
                    </h4>
                    <p className="text-[15px] text-stone-800 leading-relaxed">
                      {activeEntry.lore.historicalFact}
                    </p>
                  </section>

                  {/* Archival Trivia */}
                  <section className="p-4 rounded-lg bg-[#EBE6DF] border border-stone-300 space-y-1.5">
                    <h4 className="text-xs uppercase tracking-widest font-bold text-[#14532D]">
                      {copy.triviaHeading}
                    </h4>
                    <p className="text-sm text-stone-900 leading-relaxed">
                      {activeEntry.lore.trivia}
                    </p>
                  </section>

                  {/* Optional Urban Legend */}
                  {activeEntry.lore.localLegend && (
                    <section className="py-3 border-y border-stone-300 space-y-1">
                      <h4 className="text-xs uppercase tracking-widest font-bold text-stone-600">
                        {copy.legendHeading}
                      </h4>
                      <p className="text-sm italic text-stone-800 leading-relaxed">
                        “{activeEntry.lore.localLegend}”
                      </p>
                    </section>
                  )}

                  {/* Registered Services */}
                  <section className="space-y-1.5">
                    <h4 className="text-xs uppercase tracking-widest font-bold text-stone-500">
                      {copy.servicesHeading}
                    </h4>
                    <p className="text-xs text-stone-700 leading-relaxed">
                      {activeEntry.landmark.services.join(' · ')}
                    </p>
                  </section>
                </div>
              )}
            </div>
          </div>
        )}

        {sectionTab === 'timeline' && (
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-[#F7F4EE]">
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="pb-4 border-b border-stone-300">
                <div className="text-xs uppercase tracking-widest text-stone-500 font-mono-num">
                  M.Ö. 750 — 2026 · OLİPSTAN CUMHURİYETİ ZAMAN ÇİZELGESİ
                </div>
                <h3 className="font-display text-2xl font-bold text-[#1C1917] mt-1">
                  Olipli’yi Şekillendiren Tarihî Dönüm Noktaları
                </h3>
              </div>

              <div className="divide-y divide-stone-300">
                {OLIPSTAN_TIMELINE_ERAS.map((era, idx) => {
                  const linked = era.landmarkId
                    ? LANDMARKS.find((b) => b.id === era.landmarkId) || null
                    : null;
                  return (
                    <div key={era.id} className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start">
                      <div className="sm:col-span-3">
                        <div className="text-[11px] font-mono-num text-stone-500">
                          0{idx + 1}. DÖNEM
                        </div>
                        <div className="font-display text-lg font-bold text-[#9A3412] font-mono-num">
                          {era.year}
                        </div>
                      </div>
                      <div className="sm:col-span-9 space-y-1.5">
                        <h4 className="text-base font-bold text-stone-900">{era.title}</h4>
                        <p className="text-sm text-stone-800 leading-relaxed">{era.summary}</p>
                        <p className="text-xs text-stone-600">{era.significance}</p>
                        {linked && (
                          <div className="pt-1">
                            <button
                              onClick={() => handleJumpToLandmark(linked.id)}
                              className="text-xs font-semibold text-[#14532D] hover:underline cursor-pointer"
                            >
                              Arşiv Kaydını Aç: {linked.name} →
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {sectionTab === 'quiz' && (
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-[#F7F4EE]">
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="pb-4 border-b border-stone-300 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="text-xs uppercase tracking-widest text-stone-500 font-mono-num">
                    ARŞİV BİLGİ TESTİ · +5 OLI ÖDÜLLÜ SORULAR
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#1C1917] mt-1">
                    Olipli Şehir Tarihi Bilgi Yarışması
                  </h3>
                </div>
                <div className="text-xs font-mono-num font-semibold text-[#14532D]">
                  Tamamlanan: {solvedTriviaIds.length} / {OLIPSTAN_LORE_TRIVIA_QUIZ.length}
                </div>
              </div>

              <div className="space-y-5">
                {OLIPSTAN_LORE_TRIVIA_QUIZ.map((q, qIdx) => {
                  const alreadySolved = solvedTriviaIds.includes(q.id);
                  const chosen = quizFeedback[q.id];
                  const answeredCorrect = alreadySolved || chosen === q.correctIndex;
                  const linked = LANDMARKS.find((b) => b.id === q.landmarkId);

                  return (
                    <div
                      key={q.id}
                      className="p-5 rounded-lg bg-white border border-stone-300 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-stone-500 font-mono-num">
                        <span>
                          SORU 0{qIdx + 1} · {linked?.name || 'Olipli Tarihi'}
                        </span>
                        <span className={answeredCorrect ? 'text-[#14532D] font-bold' : 'text-[#9A3412] font-semibold'}>
                          {answeredCorrect ? 'Ödül Alındı (+5 OLI)' : `+${q.rewardOli} OLI Ödül`}
                        </span>
                      </div>

                      <h4 className="text-sm sm:text-base font-bold text-stone-900 leading-snug">
                        {q.question}
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, idx) => {
                          const isSelected = chosen === idx;
                          const isCorrectOption = idx === q.correctIndex;
                          let styleClass =
                            'bg-[#F7F4EE] hover:bg-[#EBE6DF] border-stone-300 text-stone-900';
                          if (answeredCorrect && isCorrectOption) {
                            styleClass = 'bg-[#14532D] border-[#14532D] text-white font-semibold';
                          } else if (isSelected && !isCorrectOption) {
                            styleClass = 'bg-red-800 border-red-800 text-white';
                          }

                          return (
                            <button
                              key={opt}
                              disabled={answeredCorrect}
                              onClick={() => {
                                setQuizFeedback((prev) => ({ ...prev, [q.id]: idx }));
                                if (idx === q.correctIndex) {
                                  soundEngine.playCash();
                                  onClaimTriviaReward(q.id, q.rewardOli);
                                }
                              }}
                              className={`px-3.5 py-2.5 rounded-lg border text-left text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${styleClass}`}
                            >
                              <span>{opt}</span>
                              {answeredCorrect && isCorrectOption && (
                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {chosen !== undefined && chosen !== q.correctIndex && !answeredCorrect && (
                        <p className="text-xs text-red-800 font-medium">
                          Yanlış seçenek — Arşiv sekmesinden ipucuna bakıp tekrar deneyebilirsiniz.
                        </p>
                      )}

                      {answeredCorrect && (
                        <div className="pt-2 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-700">
                          <span>{q.explanation}</span>
                          {linked && (
                            <button
                              onClick={() => handleJumpToLandmark(linked.id)}
                              className="font-semibold text-[#9A3412] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              İlgili Mekâna Bak →
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
