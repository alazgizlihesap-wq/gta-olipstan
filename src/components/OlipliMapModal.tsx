import React, { useMemo, useRef, useState } from 'react';
import {
  X,
  Search,
  Navigation,
  Crosshair,
  ZoomIn,
  ZoomOut,
  Maximize2,
  MapPin,
  TrainFront,
  Bus,
  CreditCard,
  Store,
  Plane,
  Tornado,
  Compass,
  Layers,
  Zap,
  Trash2,
} from 'lucide-react';
import { STREET_VENDORS } from '../data/olipstanLore';
import {
  ATM_SPOTS,
  BUS_STOP_IDS,
  getDistrictName,
  LANDMARKS,
  METRO_LINES,
  ROAD_COORDS,
} from '../data/worldData';
import { GOLDEN_COIN_SPAWNS, STUNT_RAMP_SPAWNS } from '../engine/cityWorld';
import { BuildingCategory, BuildingLandmark, HudState, PlayerAccountState } from '../types/game';

interface OlipliMapModalProps {
  hud: HudState;
  account: PlayerAccountState;
  gpsTarget: BuildingLandmark | null;
  collectedCoinIds: string[];
  onClose: () => void;
  onSetGps: (target: BuildingLandmark | null) => void;
  onTeleport: (x: number, z: number, label: string) => void;
}

type MapTheme = 'atlas' | 'tactical' | 'transit';
type FilterGroup = 'all' | 'highlights' | 'transit' | 'commerce' | 'civic' | 'leisure' | 'owned';

const MAP_MIN_X = -940;
const MAP_MAX_X = 900;
const MAP_MIN_Z = -940;
const MAP_MAX_Z = 820;
const SVG_W = MAP_MAX_X - MAP_MIN_X; // 1840
const SVG_H = MAP_MAX_Z - MAP_MIN_Z; // 1760

function toMapX(worldX: number): number {
  return worldX - MAP_MIN_X;
}

function toMapY(worldZ: number): number {
  return worldZ - MAP_MIN_Z;
}

const DISTRICT_ZONES: Array<{ name: string; x: number; z: number }> = [
  { name: 'SOLLA GÜVENLİK', x: -310, z: -310 },
  { name: 'KUZEY YARGI & ÜNİVERSİTE', x: 60, z: -430 },
  { name: 'DEVLET MEYDANI', x: 0, z: -185 },
  { name: 'OLİPLİ LUNAPARK', x: 310, z: -310 },
  { name: 'CLD & PAZAR AKSI', x: 430, z: -260 },
  { name: 'DİPLOMATİK BÖLGE', x: -180, z: -60 },
  { name: 'OLİPPARK MEYDANI', x: -60, z: -60 },
  { name: 'DOWNTOWN · OLİP TOWER', x: 60, z: -60 },
  { name: 'GORDİON & KÜLTÜR', x: 185, z: 0 },
  { name: 'ORANBOĞA HAVALİMANI', x: 470, z: 70 },
  { name: 'MOSSERNAM BULVARI', x: -310, z: -180 },
  { name: 'AQUAPARK & SAĞLIK', x: -310, z: 40 },
  { name: 'OLİP STADIUM', x: -60, z: 180 },
  { name: 'OLİPRACEWAY PİSTİ', x: -180, z: 300 },
  { name: 'SAKSUNK ESKİ ŞEHİR', x: 330, z: 185 },
  { name: 'OLİPSTAN LİMANI', x: 80, z: 410 },
  { name: 'OLİPSTAN SAHİLİ', x: -180, z: 448 },
  { name: 'ZEYTİN ADASI', x: -140, z: 680 },
  { name: 'FİJİ ADALARI', x: 320, z: 720 },
  { name: 'EVERTON UZAY ALANI', x: 565, z: -150 },
  { name: 'FEDERAL CEZAEVİ', x: -300, z: 300 },
  { name: 'DOĞU SİTELER & CAMİ', x: 535, z: 180 },
  { name: 'ASKERLİK OKULU', x: 535, z: -410 },
  { name: 'OLİPDARPHANE', x: -416, z: -410 },
  { name: 'ALAZBULL STUNT PARKI', x: 575, z: 35 },
  { name: 'ĞADULU DAĞI (115m)', x: 220, z: -865 },
  { name: 'KALEON DAĞI (96m)', x: -835, z: -285 },
  { name: 'BATI DİPLOMATİK BULVARI', x: -545, z: 0 },
  { name: 'EXPO LIVE & JELİBON', x: 765, z: 80 },
  { name: 'MEGA ELEKTRONİK', x: 755, z: 390 },
];

const FEATURED_HIGHLIGHT_IDS = new Set([
  'presidential_palace',
  'olip_tower',
  'alaz_tower',
  'gordion_mall',
  'oranboga_airport',
  'madasco_rest',
  'olip_port',
  'olip_raceway',
  'manifest_arena',
  'alaz_kadir_school',
  'alaz_kadir_univ',
  'hospital_olipli',
  'mossernam_showroom',
  'olip_police_hq',
  'house_bahceli',
  'island_beacon',
  'everton_space',
  'fiji_islands',
  'federal_prison',
  'olip_darphane',
  'olip_cami',
  'olip_askerlik_okulu',
  'ofis_olip_plaza',
  'site_olipkent',
  'worlds_tallest_flag',
  'alazbull_park',
  'expo_live',
  'jelibon_fabrikasi',
  'mega_elektronik',
  'gadulu_dagi',
  'kaleon_dagi',
  'teleferik_gadulu_sehir',
  'teleferik_kaleon_sehir',
  'embassy_tr',
  'embassy_us',
]);

function getCategoryColor(cat: BuildingCategory, id?: string): string {
  if (id === 'madasco_rest') return '#ef4444';
  switch (cat) {
    case 'government':
    case 'congress':
      return '#84cc16';
    case 'airport':
    case 'spaceport':
      return '#38bdf8';
    case 'metro':
      return '#06b6d4';
    case 'bus_stop':
      return '#10b981';
    case 'bank':
    case 'mint':
      return '#facc15';
    case 'embassy':
      return '#fb923c';
    case 'secret':
    case 'weapon_shop':
    case 'military_academy':
      return '#ef4444';
    case 'concert':
    case 'lunapark':
      return '#e879f9';
    case 'garage':
    case 'gas_station':
    case 'showroom':
    case 'car_mechanic':
      return '#f97316';
    case 'raceway':
    case 'media_hq':
    case 'alazbull':
      return '#f43f5e';
    case 'parking':
    case 'office_tower':
      return '#60a5fa';
    case 'museum':
    case 'historic':
    case 'monument':
      return '#f59e0b';
    case 'cld_restaurant':
    case 'restaurant':
    case 'market':
    case 'commerce':
    case 'shoe_shop':
      return '#fb923c';
    case 'port':
    case 'transit':
    case 'island':
    case 'aquapark':
    case 'water_market':
    case 'beach':
      return '#22d3ee';
    case 'university':
    case 'education':
    case 'culture':
      return '#a3e635';
    case 'mosque':
      return '#10b981';
    case 'family_home':
    case 'friend_home':
    case 'property':
    case 'hospitality':
    case 'apartment_site':
      return '#34d399';
    case 'clinic':
      return '#fb7185';
    case 'expo_live':
      return '#e879f9';
    case 'mountain':
      return '#a8a29e';
    case 'cable_car':
      return '#c084fc';
    case 'jelly_factory':
      return '#f472b6';
    case 'electronics_mega':
      return '#38bdf8';
    default:
      return '#e4e4e7';
  }
}

function matchesFilter(b: BuildingLandmark, filter: FilterGroup, ownedIds: string[]): boolean {
  if (filter === 'all') return true;
  if (filter === 'highlights') return FEATURED_HIGHLIGHT_IDS.has(b.id);
  if (filter === 'owned') {
    return (
      ownedIds.includes(b.id) ||
      b.category === 'family_home' ||
      b.category === 'friend_home' ||
      b.category === 'apartment_site' ||
      b.category === 'office_tower'
    );
  }
  if (filter === 'transit') {
    return (
      b.category === 'airport' ||
      b.category === 'metro' ||
      b.category === 'bus_stop' ||
      b.category === 'parking' ||
      b.category === 'port' ||
      b.category === 'transit' ||
      b.category === 'gas_station' ||
      b.category === 'garage' ||
      b.category === 'car_mechanic' ||
      b.category === 'cable_car'
    );
  }
  if (filter === 'commerce') {
    return (
      b.category === 'commerce' ||
      b.category === 'bank' ||
      b.category === 'mint' ||
      b.category === 'office_tower' ||
      b.category === 'market' ||
      b.category === 'restaurant' ||
      b.category === 'cld_restaurant' ||
      b.category === 'showroom' ||
      b.category === 'toy_store' ||
      b.category === 'pet_store' ||
      b.category === 'barber' ||
      b.category === 'shoe_shop' ||
      b.category === 'water_market' ||
      b.category === 'weapon_shop' ||
      b.category === 'jelly_factory' ||
      b.category === 'electronics_mega'
    );
  }
  if (filter === 'civic') {
    return (
      b.category === 'government' ||
      b.category === 'congress' ||
      b.category === 'embassy' ||
      b.category === 'clinic' ||
      b.category === 'education' ||
      b.category === 'university' ||
      b.category === 'secret' ||
      b.category === 'media_hq' ||
      b.category === 'spaceport' ||
      b.category === 'mosque' ||
      b.category === 'military_academy'
    );
  }
  if (filter === 'leisure') {
    return (
      b.category === 'park' ||
      b.category === 'beach' ||
      b.category === 'concert' ||
      b.category === 'aquapark' ||
      b.category === 'lunapark' ||
      b.category === 'raceway' ||
      b.category === 'museum' ||
      b.category === 'historic' ||
      b.category === 'culture' ||
      b.category === 'sports' ||
      b.category === 'monument' ||
      b.category === 'island' ||
      b.category === 'hospitality' ||
      b.category === 'alazbull' ||
      b.category === 'expo_live' ||
      b.category === 'mountain' ||
      b.category === 'cable_car'
    );
  }
  return true;
}

export const OlipliMapModal: React.FC<OlipliMapModalProps> = ({
  hud,
  account,
  gpsTarget,
  collectedCoinIds,
  onClose,
  onSetGps,
  onTeleport,
}) => {
  const [theme, setTheme] = useState<MapTheme>('atlas');
  const [filter, setFilter] = useState<FilterGroup>('all');
  const [search, setSearch] = useState('');
  const [zoom, setZoom] = useState(1.25);
  const [pan, setPan] = useState<{ x: number; y: number }>(() => ({
    x: -Math.max(-650, Math.min(650, hud.playerX * 0.45)),
    y: -Math.max(-650, Math.min(650, hud.playerZ * 0.45)),
  }));
  const [selected, setSelected] = useState<BuildingLandmark | null>(gpsTarget);
  const [pinMode, setPinMode] = useState(false);

  const [showTransit, setShowTransit] = useState(true);
  const [showAtms, setShowAtms] = useState(true);
  const [showVendors, setShowVendors] = useState(false);
  const [showDistricts, setShowDistricts] = useState(true);
  const [showLabels, setShowLabels] = useState(true);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
    moved: number;
  }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
    moved: 0,
  });

  const filteredLandmarks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LANDMARKS.filter((b) => {
      if (!matchesFilter(b, filter, account.ownedPropertyIds)) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.district.toLowerCase().includes(q) ||
        b.subtitle.toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      const da = Math.hypot(a.entranceX - hud.playerX, a.entranceZ - hud.playerZ);
      const db = Math.hypot(b.entranceX - hud.playerX, b.entranceZ - hud.playerZ);
      return da - db;
    });
  }, [filter, search, account.ownedPropertyIds, hud.playerX, hud.playerZ]);

  const metroPolylines = useMemo(() => {
    return METRO_LINES.map((line) => {
      const pts = line.stationIds
        .map((id) => LANDMARKS.find((l) => l.id === id))
        .filter((l): l is BuildingLandmark => Boolean(l))
        .map((l) => `${toMapX(l.x)},${toMapY(l.z)}`)
        .join(' ');
      return { ...line, points: pts };
    });
  }, []);

  const busPolyline = useMemo(() => {
    const pts = BUS_STOP_IDS.map((id) => LANDMARKS.find((l) => l.id === id))
      .filter((l): l is BuildingLandmark => Boolean(l))
      .map((l) => `${toMapX(l.x)},${toMapY(l.z)}`);
    if (pts.length > 2) pts.push(pts[0]);
    return pts.join(' ');
  }, []);

  const centerOnPlayer = () => {
    setZoom(1.65);
    setPan({
      x: -Math.max(-650, Math.min(650, hud.playerX * 0.7)),
      y: -Math.max(-650, Math.min(650, hud.playerZ * 0.7)),
    });
  };

  const resetFullView = () => {
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.18 : -0.18;
    setZoom((z) => Math.max(0.65, Math.min(4.2, Number((z + delta).toFixed(2)))));
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
      moved: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    dragRef.current.moved = Math.hypot(dx, dy);
    setPan({
      x: dragRef.current.origPanX + dx,
      y: dragRef.current.origPanY + dy,
    });
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    dragRef.current.dragging = false;
    if (dragRef.current.moved > 6) return;

    const svg = e.currentTarget;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const transformed = pt.matrixTransform(ctm.inverse());
    const worldX = Math.round(transformed.x + MAP_MIN_X);
    const worldZ = Math.round(transformed.y + MAP_MIN_Z);

    // If not strictly in pinMode, check nearest landmark within 26m first
    if (!pinMode) {
      let nearest: BuildingLandmark | null = null;
      let minDist = 26;
      for (const lm of LANDMARKS) {
        const d = Math.hypot(lm.x - worldX, lm.z - worldZ);
        if (d < minDist) {
          minDist = d;
          nearest = lm;
        }
      }
      if (nearest) {
        setSelected(nearest);
        return;
      }
    }

    const distName = getDistrictName(worldX, worldZ);
    const customPin: BuildingLandmark = {
      id: `custom_pin_${worldX}_${worldZ}`,
      name: `Özel İşaretçi (${worldX}, ${worldZ})`,
      subtitle: 'Haritadan seçilen özel GPS noktası',
      district: distName,
      category: 'monument',
      x: worldX,
      z: worldZ,
      width: 6,
      depth: 6,
      height: 1,
      entranceX: worldX,
      entranceZ: worldZ,
      description: `${distName} bölgesinde (${worldX}, ${worldZ}) koordinatına yerleştirilen özel harita pini.`,
      services: ['GPS Rotası', 'Anında Hızlı Seyahat'],
    };
    setSelected(customPin);
    onSetGps(customPin);
  };

  const themeBg =
    theme === 'tactical'
      ? '#070b12'
      : theme === 'transit'
      ? '#111827'
      : '#283324';
  const roadStroke =
    theme === 'tactical'
      ? '#1e293b'
      : theme === 'transit'
      ? '#374151'
      : '#27272a';
  const seaFill =
    theme === 'tactical'
      ? '#0a192f'
      : theme === 'transit'
      ? '#0c4a6e'
      : '#0e4f78';

  const selectedDist = selected
    ? Math.round(Math.hypot(selected.entranceX - hud.playerX, selected.entranceZ - hud.playerZ))
    : 0;

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950/94 flex items-center justify-center p-2 sm:p-4 select-none">
      <div className="w-full h-full max-w-[1440px] max-h-[92vh] bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Top Map Header */}
        <div className="px-4 py-3 bg-zinc-950 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-500 text-zinc-950 flex items-center justify-center font-black">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display font-extrabold text-base sm:text-lg text-white tracking-wide">
                OLİPLİ ŞEHRİ İNTERAKTİF HARİTASI
              </div>
              <div className="text-[11px] text-zinc-400 flex flex-wrap items-center gap-2">
                <span>Konum: <strong className="text-lime-400">{hud.district}</strong></span>
                <span className="font-mono-num text-zinc-500">
                  ({hud.playerX}, {hud.playerZ} · {hud.playerY}m)
                </span>
                {gpsTarget && (
                  <span className="text-cyan-300 font-semibold">
                    · GPS: {gpsTarget.name} ({Math.round(Math.hypot(gpsTarget.entranceX - hud.playerX, gpsTarget.entranceZ - hud.playerZ))}m)
                  </span>
                )}
                <span className="px-1.5 py-0.5 rounded bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 font-semibold">
                  Yeşil Kurdele: {hud.discoveredRibbonsCount}/{hud.totalRibbonsCount || 24}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Map Style Switcher */}
            <div className="flex items-center rounded-lg bg-zinc-900 border border-zinc-800 p-0.5 text-[11px] font-semibold">
              {(
                [
                  { id: 'atlas', label: 'Atlas' },
                  { id: 'tactical', label: 'Gece Taktik' },
                  { id: 'transit', label: 'Metro & Hat' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => setTheme(m.id)}
                  className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                    theme === m.id ? 'bg-amber-500 text-zinc-950 font-bold' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setPinMode((p) => !p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer border ${
                pinMode
                  ? 'bg-cyan-500 text-zinc-950 border-cyan-300'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-cyan-300 border-zinc-700'
              }`}
              title="Haritada herhangi bir yere tıklayarak özel GPS pini bırak"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{pinMode ? 'Pin Modu Açık' : 'Özel Pin Koy'}</span>
            </button>

            <button
              onClick={onClose}
              aria-label="Haritayı kapat"
              className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Kapat [Z]</span>
            </button>
          </div>
        </div>

        {/* Main Split Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[340px_1fr]">
          {/* Left Directory + Layer Controls */}
          <div className="bg-zinc-950/90 border-b lg:border-b-0 lg:border-r border-zinc-800 flex flex-col min-h-0 max-h-[38vh] lg:max-h-none">
            {/* Search & Quick Categories */}
            <div className="p-3 border-b border-zinc-800 space-y-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Bina, semt, metro veya restoran ara..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { id: 'all', label: 'Tümü' },
                    { id: 'highlights', label: 'Önemli' },
                    { id: 'transit', label: 'Ulaşım' },
                    { id: 'commerce', label: 'AVM & Yemek' },
                    { id: 'civic', label: 'Devlet & Okul' },
                    { id: 'leisure', label: 'Sahil & Eğlence' },
                    { id: 'owned', label: 'Evlerim' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setFilter(tab.id)}
                    className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                      filter === tab.id
                        ? 'bg-lime-500 text-zinc-950 font-bold'
                        : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Map Layers */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-zinc-900 text-[10px]">
                <span className="text-zinc-500 font-bold flex items-center gap-1 mr-1">
                  <Layers className="w-3 h-3" /> Katman:
                </span>
                <button
                  onClick={() => setShowTransit((v) => !v)}
                  className={`px-1.5 py-0.5 rounded border cursor-pointer flex items-center gap-1 ${
                    showTransit ? 'bg-cyan-950 border-cyan-500/60 text-cyan-300' : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                  }`}
                >
                  <TrainFront className="w-3 h-3" /> Metro/Otobüs
                </button>
                <button
                  onClick={() => setShowAtms((v) => !v)}
                  className={`px-1.5 py-0.5 rounded border cursor-pointer flex items-center gap-1 ${
                    showAtms ? 'bg-yellow-950 border-yellow-500/60 text-yellow-300' : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                  }`}
                >
                  <CreditCard className="w-3 h-3" /> ATM
                </button>
                <button
                  onClick={() => setShowVendors((v) => !v)}
                  className={`px-1.5 py-0.5 rounded border cursor-pointer flex items-center gap-1 ${
                    showVendors ? 'bg-amber-950 border-amber-500/60 text-amber-300' : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                  }`}
                >
                  <Store className="w-3 h-3" /> Satıcılar
                </button>
                <button
                  onClick={() => setShowDistricts((v) => !v)}
                  className={`px-1.5 py-0.5 rounded border cursor-pointer ${
                    showDistricts ? 'bg-zinc-800 border-zinc-600 text-zinc-200' : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                  }`}
                >
                  Semtler
                </button>
                <button
                  onClick={() => setShowLabels((v) => !v)}
                  className={`px-1.5 py-0.5 rounded border cursor-pointer ${
                    showLabels ? 'bg-zinc-800 border-zinc-600 text-zinc-200' : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                  }`}
                >
                  Etiketler
                </button>
              </div>
            </div>

            {/* Landmark Directory List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {/* Quick Regional Airport Warp Entry */}
              <button
                onClick={() => onTeleport(1165, 92, 'Bölge Havalimanı')}
                className="w-full text-left px-3 py-2 rounded-lg bg-sky-950/50 hover:bg-sky-900/60 border border-sky-500/40 flex items-center justify-between gap-2 cursor-pointer mb-1.5"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Plane className="w-4 h-4 text-sky-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-sky-200 truncate">Bölge Havalimanı (Doğu Pisti)</div>
                    <div className="text-[10px] text-sky-400/80">X: 1165 · Uçak Kalkış Pisti</div>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-sky-300 shrink-0">Işınlan</span>
              </button>

              {filteredLandmarks.map((b) => {
                const dist = Math.round(Math.hypot(b.entranceX - hud.playerX, b.entranceZ - hud.playerZ));
                const isSel = selected?.id === b.id;
                const isGps = gpsTarget?.id === b.id;
                const dotColor = getCategoryColor(b.category, b.id);
                return (
                  <button
                    key={b.id}
                    onClick={() => {
                      setSelected(b);
                      setZoom((z) => Math.max(z, 1.5));
                      setPan({
                        x: -Math.max(-650, Math.min(650, b.x * 0.7)),
                        y: -Math.max(-650, Math.min(650, b.z * 0.7)),
                      });
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-lg border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      isSel
                        ? 'bg-zinc-800 border-amber-400 text-white'
                        : 'bg-zinc-900/70 hover:bg-zinc-800/80 border-zinc-800/80 text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/40"
                        style={{ backgroundColor: dotColor }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate flex items-center gap-1.5">
                          <span className="truncate">{b.name}</span>
                          {isGps && (
                            <span className="px-1 py-0.2 rounded bg-cyan-500 text-zinc-950 text-[9px] font-black">
                              GPS
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-zinc-400 truncate">{b.district}</div>
                      </div>
                    </div>
                    <span className="font-mono-num text-[11px] text-zinc-400 shrink-0">{dist}m</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Interactive Cartographic Canvas */}
          <div
            ref={containerRef}
            onWheel={handleWheel}
            className="relative overflow-hidden flex items-center justify-center"
            style={{ backgroundColor: themeBg }}
          >
            <div
              className="w-full h-full flex items-center justify-center"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: 'center center',
              }}
            >
              <svg
                viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerLeave={() => {
                  dragRef.current.dragging = false;
                }}
                onClick={handleSvgClick}
                className="w-full h-full max-w-full max-h-full cursor-grab active:cursor-grabbing"
              >
                {/* Landmass Base */}
                <rect x={0} y={0} width={SVG_W} height={SVG_H} fill={themeBg} />

                {/* Green Parks & Nature Zones */}
                <rect
                  x={toMapX(-110)}
                  y={toMapY(-110)}
                  width={100}
                  height={100}
                  rx={12}
                  fill={theme === 'tactical' ? '#0b2218' : '#2f5229'}
                  opacity="0.7"
                />
                <rect
                  x={toMapX(245)}
                  y={toMapY(-355)}
                  width={110}
                  height={110}
                  rx={10}
                  fill={theme === 'tactical' ? '#0c231a' : '#31542a'}
                  opacity="0.6"
                />
                <rect
                  x={toMapX(370)}
                  y={toMapY(245)}
                  width={110}
                  height={110}
                  rx={12}
                  fill={theme === 'tactical' ? '#0d251b' : '#2d572c'}
                  opacity="0.68"
                />

                {/* Sandy Coastline & Olipstan Sea */}
                <rect
                  x={0}
                  y={toMapY(426)}
                  width={SVG_W}
                  height={32}
                  fill={theme === 'tactical' ? '#2c2517' : '#bfa065'}
                  opacity="0.82"
                />
                <rect x={0} y={toMapY(452)} width={SVG_W} height={SVG_H - toMapY(452)} fill={seaFill} />

                {/* Zeytin Adası (Alaz Adası) */}
                <circle
                  cx={toMapX(-140)}
                  cy={toMapY(680)}
                  r={58}
                  fill={theme === 'tactical' ? '#143222' : '#4d7c0f'}
                  stroke="#fde68a"
                  strokeWidth="4"
                />

                {/* Fiji Adaları Tropical Archipelago */}
                <circle
                  cx={toMapX(320)}
                  cy={toMapY(720)}
                  r={76}
                  fill="#06b6d4"
                  fillOpacity="0.22"
                  stroke="#22d3ee"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                />
                <circle
                  cx={toMapX(320)}
                  cy={toMapY(720)}
                  r={54}
                  fill={theme === 'tactical' ? '#0f3828' : '#16a34a'}
                  stroke="#fde68a"
                  strokeWidth="4"
                />
                <circle
                  cx={toMapX(412)}
                  cy={toMapY(762)}
                  r={25}
                  fill={theme === 'tactical' ? '#0f3828' : '#22c55e'}
                  stroke="#fde68a"
                  strokeWidth="3"
                />

                {/* EVERTON Spaceport Launch Pad */}
                <rect
                  x={toMapX(535)}
                  y={toMapY(-180)}
                  width={60}
                  height={60}
                  rx={6}
                  fill="#0f172a"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                />
                <circle
                  cx={toMapX(565)}
                  cy={toMapY(-150)}
                  r={18}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="2"
                  strokeDasharray="5 3"
                />
                <text
                  x={toMapX(565)}
                  y={toMapY(-108)}
                  textAnchor="middle"
                  fill="#38bdf8"
                  fontSize="9.5"
                  fontWeight="900"
                >
                  EVERTON SPACE
                </text>

                {/* Highway Intercity Border Gates */}
                {[
                  { x: -460, z: 0, label: 'BATI SINIR · GORDİON VADİ' },
                  { x: 0, z: -460, label: 'KUZEY SINIR · ALAZKENT' },
                  { x: 525, z: -240, label: 'DOĞU SINIR · ZEYTİNKENT' },
                ].map((bg) => (
                  <g key={bg.label}>
                    <rect
                      x={toMapX(bg.x) - 18}
                      y={toMapY(bg.z) - 8}
                      width={36}
                      height={16}
                      rx={3}
                      fill="#f59e0b"
                      stroke="#09090b"
                      strokeWidth="1.5"
                    />
                    <text
                      x={toMapX(bg.x)}
                      y={toMapY(bg.z) + 3.5}
                      textAnchor="middle"
                      fill="#09090b"
                      fontSize="8.5"
                      fontWeight="900"
                    >
                      SINIR
                    </text>
                  </g>
                ))}

                {/* Oranboğa Havalimanı Runway & Tarmac */}
                <rect
                  x={toMapX(440)}
                  y={toMapY(-85)}
                  width={82}
                  height={335}
                  rx={6}
                  fill="#18181b"
                  stroke="#52525b"
                  strokeWidth="2.5"
                />
                <line
                  x1={toMapX(481)}
                  y1={toMapY(-70)}
                  x2={toMapX(481)}
                  y2={toMapY(235)}
                  stroke="#e4e4e7"
                  strokeWidth="2.5"
                  strokeDasharray="12 10"
                />
                <text
                  x={toMapX(481)}
                  y={toMapY(232)}
                  textAnchor="middle"
                  fill="#facc15"
                  fontSize="12"
                  fontWeight="900"
                >
                  RWY 09/27
                </text>

                {/* OlipRaceway Oval Track */}
                <ellipse
                  cx={toMapX(-180)}
                  cy={toMapY(300)}
                  rx={46}
                  ry={44}
                  fill="none"
                  stroke="#dc2626"
                  strokeWidth="8"
                  opacity="0.72"
                />
                <ellipse
                  cx={toMapX(-180)}
                  cy={toMapY(300)}
                  rx={46}
                  ry={44}
                  fill="none"
                  stroke="#f8fafc"
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                />

                {/* 7x7 Road Grid */}
                {ROAD_COORDS.map((rc) => (
                  <g key={rc}>
                    <line
                      x1={toMapX(rc)}
                      y1={toMapY(-460)}
                      x2={toMapX(rc)}
                      y2={toMapY(430)}
                      stroke={roadStroke}
                      strokeWidth="14"
                    />
                    <line
                      x1={toMapX(rc)}
                      y1={toMapY(-460)}
                      x2={toMapX(rc)}
                      y2={toMapY(430)}
                      stroke="#71717a"
                      strokeWidth="1"
                      strokeDasharray="8 8"
                      opacity="0.5"
                    />
                    <line
                      x1={toMapX(-460)}
                      y1={toMapY(rc)}
                      x2={toMapX(445)}
                      y2={toMapY(rc)}
                      stroke={roadStroke}
                      strokeWidth="14"
                    />
                    <line
                      x1={toMapX(-460)}
                      y1={toMapY(rc)}
                      x2={toMapX(445)}
                      y2={toMapY(rc)}
                      stroke="#71717a"
                      strokeWidth="1"
                      strokeDasharray="8 8"
                      opacity="0.5"
                    />
                  </g>
                ))}

                {/* West Diplomatic Blvd & East Expansion Blvd */}
                <g>
                  {/* West Diplomatic Boulevard (x = -492) */}
                  <line
                    x1={toMapX(-492)}
                    y1={toMapY(-360)}
                    x2={toMapX(-492)}
                    y2={toMapY(360)}
                    stroke={roadStroke}
                    strokeWidth="12"
                  />
                  {[-360, -240, -120, 0, 120, 240, 360].map((cz) => (
                    <line
                      key={`wblvd_${cz}`}
                      x1={toMapX(-492)}
                      y1={toMapY(cz)}
                      x2={toMapX(-460)}
                      y2={toMapY(cz)}
                      stroke={roadStroke}
                      strokeWidth="10"
                    />
                  ))}
                  {/* East Expansion Boulevard (x = 665) */}
                  <line
                    x1={toMapX(665)}
                    y1={toMapY(-360)}
                    x2={toMapX(665)}
                    y2={toMapY(360)}
                    stroke={roadStroke}
                    strokeWidth="12"
                  />
                  {[-360, 120, 240, 360].map((cz) => (
                    <line
                      key={`eblvd_${cz}`}
                      x1={toMapX(445)}
                      y1={toMapY(cz)}
                      x2={toMapX(665)}
                      y2={toMapY(cz)}
                      stroke={roadStroke}
                      strokeWidth="11"
                    />
                  ))}
                </g>

                {/* Ğadulu Dağı (North Alpine Peak) & Kaleon Dağı (West Canyon Mountain) Topographic Rings */}
                <g>
                  {/* Ğadulu Dağı (220, -820) */}
                  {[165, 128, 92, 56, 26].map((r, idx) => (
                    <circle
                      key={`gad_${r}`}
                      cx={toMapX(220)}
                      cy={toMapY(-820)}
                      r={r}
                      fill={idx >= 3 ? '#e2e8f0' : idx >= 1 ? '#475569' : '#334155'}
                      fillOpacity={idx >= 3 ? 0.42 : 0.36}
                      stroke="#cbd5e1"
                      strokeWidth="1.2"
                      strokeDasharray={idx % 2 === 0 ? '5 4' : undefined}
                    />
                  ))}
                  <text
                    x={toMapX(220)}
                    y={toMapY(-820) - 8}
                    textAnchor="middle"
                    fill="#f8fafc"
                    stroke="#09090b"
                    strokeWidth="3"
                    paintOrder="stroke fill"
                    fontSize="11"
                    fontWeight="900"
                  >
                    ĞADULU DAĞI · 115m
                  </text>

                  {/* Kaleon Dağı (-820, -220) */}
                  {[150, 114, 78, 44, 20].map((r, idx) => (
                    <circle
                      key={`kal_${r}`}
                      cx={toMapX(-820)}
                      cy={toMapY(-220)}
                      r={r}
                      fill={idx >= 3 ? '#d97706' : '#7c2d12'}
                      fillOpacity={0.34}
                      stroke="#fdba74"
                      strokeWidth="1.2"
                      strokeDasharray={idx % 2 === 0 ? '5 4' : undefined}
                    />
                  ))}
                  <text
                    x={toMapX(-820)}
                    y={toMapY(-220) - 8}
                    textAnchor="middle"
                    fill="#fed7aa"
                    stroke="#09090b"
                    strokeWidth="3"
                    paintOrder="stroke fill"
                    fontSize="11"
                    fontWeight="900"
                  >
                    KALEON DAĞI · 96m
                  </text>
                </g>

                {/* Teleferik Cable Car Lines */}
                <g>
                  <polyline
                    points={`${toMapX(220)},${toMapY(-476)} ${toMapX(220)},${toMapY(-585)} ${toMapX(220)},${toMapY(-804)}`}
                    fill="none"
                    stroke="#c084fc"
                    strokeWidth="3.5"
                    strokeDasharray="8 5"
                  />
                  <polyline
                    points={`${toMapX(-468)},${toMapY(-240)} ${toMapX(-618)},${toMapY(-240)} ${toMapX(-804)},${toMapY(-220)}`}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="3.5"
                    strokeDasharray="8 5"
                  />
                </g>

                {/* Metro M1 & M2 + Aloto Bus Routes */}
                {showTransit && (
                  <g>
                    <polyline
                      points={busPolyline}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="3"
                      strokeDasharray="7 5"
                      opacity="0.7"
                    />
                    {metroPolylines.map((line) => (
                      <polyline
                        key={line.id}
                        points={line.points}
                        fill="none"
                        stroke={line.color}
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.88"
                      />
                    ))}
                  </g>
                )}

                {/* Landmark Building Footprints */}
                {LANDMARKS.map((lm) => {
                  const rx = toMapX(lm.x - lm.width / 2);
                  const ry = toMapY(lm.z - lm.depth / 2);
                  const isSel = selected?.id === lm.id;
                  const isGps = gpsTarget?.id === lm.id;
                  const inFilter = matchesFilter(lm, filter, account.ownedPropertyIds);
                  const color = getCategoryColor(lm.category, lm.id);
                  const isOwned = account.ownedPropertyIds.includes(lm.id);

                  return (
                    <g key={lm.id} opacity={inFilter ? 1 : 0.28}>
                      {/* 3D Drop Shadow Footprint */}
                      <rect
                        x={rx + 2.5}
                        y={ry + 2.5}
                        width={Math.max(8, lm.width)}
                        height={Math.max(8, lm.depth)}
                        rx={2}
                        fill="#000000"
                        opacity="0.45"
                      />
                      <rect
                        x={rx}
                        y={ry}
                        width={Math.max(8, lm.width)}
                        height={Math.max(8, lm.depth)}
                        rx={2}
                        fill={theme === 'tactical' ? '#1e293b' : '#3f3f46'}
                        stroke={isSel ? '#facc15' : isGps ? '#22d3ee' : isOwned ? '#34d399' : color}
                        strokeWidth={isSel || isGps ? 3 : 1.5}
                      />

                      {/* Category Marker Dot */}
                      {lm.category === 'metro' ? (
                        <rect
                          x={toMapX(lm.x) - 5}
                          y={toMapY(lm.z) - 5}
                          width={10}
                          height={10}
                          rx={2}
                          fill="#06b6d4"
                          stroke="#ffffff"
                          strokeWidth="1.4"
                        />
                      ) : (
                        <circle
                          cx={toMapX(lm.x)}
                          cy={toMapY(lm.z)}
                          r={FEATURED_HIGHLIGHT_IDS.has(lm.id) ? 5.5 : 3.6}
                          fill={color}
                          stroke="#09090b"
                          strokeWidth="1.2"
                        />
                      )}

                      {showLabels && (FEATURED_HIGHLIGHT_IDS.has(lm.id) || isSel || zoom >= 1.8) && (
                        <text
                          x={toMapX(lm.x)}
                          y={toMapY(lm.z) - Math.max(8, lm.depth / 2 + 4)}
                          textAnchor="middle"
                          fill={isSel ? '#fde047' : '#f4f4f5'}
                          stroke="#09090b"
                          strokeWidth="2.8"
                          paintOrder="stroke fill"
                          fontSize={FEATURED_HIGHLIGHT_IDS.has(lm.id) ? '10.5' : '8.5'}
                          fontWeight="800"
                        >
                          {lm.name}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Pepsi Robotu Heykeli Special Landmark */}
                <g>
                  <circle
                    cx={toMapX(424)}
                    cy={toMapY(-48)}
                    r={6.5}
                    fill="#2563eb"
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  {showLabels && (
                    <text
                      x={toMapX(424)}
                      y={toMapY(-48) - 10}
                      textAnchor="middle"
                      fill="#93c5fd"
                      stroke="#09090b"
                      strokeWidth="2.6"
                      paintOrder="stroke fill"
                      fontSize="8.5"
                      fontWeight="800"
                    >
                      Pepsi Robotu Heykeli
                    </text>
                  )}
                </g>

                {/* ATM Spots Layer */}
                {showAtms &&
                  ATM_SPOTS.map((atm) => (
                    <g key={atm.id}>
                      <rect
                        x={toMapX(atm.x) - 3.5}
                        y={toMapY(atm.z) - 3.5}
                        width={7}
                        height={7}
                        rx={1.5}
                        fill="#facc15"
                        stroke="#09090b"
                        strokeWidth="1"
                      />
                    </g>
                  ))}

                {/* Street Vendors Layer */}
                {showVendors &&
                  STREET_VENDORS.map((sv) => (
                    <circle
                      key={sv.id}
                      cx={toMapX(sv.x)}
                      cy={toMapY(sv.z)}
                      r={3.5}
                      fill="#fb923c"
                      stroke="#ffffff"
                      strokeWidth="1"
                    />
                  ))}

                {/* Stunt Jump Ramps Layer */}
                {STUNT_RAMP_SPAWNS.map((ramp) => (
                  <g
                    key={ramp.id}
                    transform={`translate(${toMapX(ramp.x)}, ${toMapY(ramp.z)}) rotate(${(-ramp.rotY * 180) / Math.PI})`}
                  >
                    <rect
                      x={-4.5}
                      y={-7}
                      width={9}
                      height={14}
                      rx={1.5}
                      fill="#0284c7"
                      stroke="#fde047"
                      strokeWidth="1.2"
                    />
                    <polygon points="0,-5 -3,2 3,2" fill="#fde047" />
                  </g>
                ))}

                {/* Uncollected Golden OLI Coins Layer */}
                {GOLDEN_COIN_SPAWNS.filter((c) => !collectedCoinIds.includes(c.id)).map((coin) => (
                  <g key={coin.id}>
                    <circle
                      cx={toMapX(coin.x)}
                      cy={toMapY(coin.z)}
                      r={5.5}
                      fill="#facc15"
                      stroke="#713f12"
                      strokeWidth="1.5"
                    />
                    <circle cx={toMapX(coin.x)} cy={toMapY(coin.z)} r={2.2} fill="#3f6212" />
                  </g>
                ))}

                {/* District Labels */}
                {showDistricts &&
                  DISTRICT_ZONES.map((d) => (
                    <text
                      key={d.name}
                      x={toMapX(d.x)}
                      y={toMapY(d.z)}
                      textAnchor="middle"
                      fill="#e4e4e7"
                      opacity="0.38"
                      fontSize="12"
                      fontWeight="900"
                      letterSpacing="1.6"
                    >
                      {d.name}
                    </text>
                  ))}

                {/* Active Tornado Radar Circle */}
                {hud.tornadoActive && hud.tornadoX !== null && hud.tornadoZ !== null && (
                  <g>
                    <circle
                      cx={toMapX(hud.tornadoX)}
                      cy={toMapY(hud.tornadoZ)}
                      r={44}
                      fill="#ef4444"
                      fillOpacity="0.18"
                      stroke="#ef4444"
                      strokeWidth="3"
                      strokeDasharray="6 4"
                    />
                    <circle
                      cx={toMapX(hud.tornadoX)}
                      cy={toMapY(hud.tornadoZ)}
                      r={14}
                      fill="#facc15"
                      fillOpacity="0.45"
                      stroke="#ef4444"
                      strokeWidth="2"
                    />
                    <text
                      x={toMapX(hud.tornadoX)}
                      y={toMapY(hud.tornadoZ) - 50}
                      textAnchor="middle"
                      fill="#fca5a5"
                      stroke="#09090b"
                      strokeWidth="3"
                      paintOrder="stroke fill"
                      fontSize="11"
                      fontWeight="900"
                    >
                      KASIRGA TEHLİKESİ!
                    </text>
                  </g>
                )}

                {/* Active GPS Route Line */}
                {gpsTarget && (
                  <g>
                    <line
                      x1={toMapX(hud.playerX)}
                      y1={toMapY(hud.playerZ)}
                      x2={toMapX(gpsTarget.entranceX)}
                      y2={toMapY(gpsTarget.entranceZ)}
                      stroke="#22d3ee"
                      strokeWidth="3.5"
                      strokeDasharray="10 6"
                    />
                    <circle
                      cx={toMapX(gpsTarget.entranceX)}
                      cy={toMapY(gpsTarget.entranceZ)}
                      r={12}
                      fill="none"
                      stroke="#22d3ee"
                      strokeWidth="3"
                    />
                    <circle
                      cx={toMapX(gpsTarget.entranceX)}
                      cy={toMapY(gpsTarget.entranceZ)}
                      r={4.5}
                      fill="#22d3ee"
                    />
                  </g>
                )}

                {/* Selected Highlight Ring */}
                {selected && (
                  <circle
                    cx={toMapX(selected.entranceX)}
                    cy={toMapY(selected.entranceZ)}
                    r={16}
                    fill="none"
                    stroke="#facc15"
                    strokeWidth="2.8"
                  />
                )}

                {/* Live Player Marker & View Cone */}
                <g
                  transform={`translate(${toMapX(hud.playerX)}, ${toMapY(hud.playerZ)}) rotate(${
                    (-hud.playerHeading * 180) / Math.PI
                  })`}
                >
                  <polygon points="0,-10 18,-36 -18,-36" fill="#a3e635" opacity="0.22" />
                  <circle r={11} fill="#84cc16" fillOpacity="0.22" stroke="#a3e635" strokeWidth="1.5" />
                  <polygon points="0,-11 8,8 0,3.5 -8,8" fill="#a3e635" stroke="#09090b" strokeWidth="1.8" />
                </g>
              </svg>
            </div>

            {/* Map Top-Right Zoom & Camera Tools */}
            <div className="absolute top-3 right-3 flex flex-col gap-1.5">
              <button
                onClick={() => setZoom((z) => Math.min(4.2, Number((z + 0.35).toFixed(2))))}
                className="p-2 rounded-lg bg-zinc-950/92 hover:bg-zinc-800 border border-zinc-700 text-white shadow-lg cursor-pointer"
                title="Yakınlaştır"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.35).toFixed(2))))}
                className="p-2 rounded-lg bg-zinc-950/92 hover:bg-zinc-800 border border-zinc-700 text-white shadow-lg cursor-pointer"
                title="Uzaklaştır"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={centerOnPlayer}
                className="p-2 rounded-lg bg-zinc-950/92 hover:bg-zinc-800 border border-lime-500/60 text-lime-400 shadow-lg cursor-pointer"
                title="Konumuma Odaklan"
              >
                <Crosshair className="w-4 h-4" />
              </button>
              <button
                onClick={resetFullView}
                className="p-2 rounded-lg bg-zinc-950/92 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 shadow-lg cursor-pointer"
                title="Tüm Olipli Şehri"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            {/* Bottom-Left Compact Legend */}
            <div className="absolute bottom-3 left-3 bg-zinc-950/92 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] text-zinc-300 flex flex-wrap items-center gap-x-3 gap-y-1 max-w-md shadow-xl">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-lime-400 inline-block" /> Sen
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400 inline-block" /> M1/M2 Metro
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" /> Aloto / Ev
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" /> Havalimanı / Deniz
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 inline-block" /> ATM / Altın OLI ({GOLDEN_COIN_SPAWNS.length - collectedCoinIds.length} kaldı)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-sky-500 border border-yellow-300 inline-block" /> Akrobasi Rampası
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-400 inline-block" /> Teleferik &amp; Dağlar
              </span>
              {hud.tornadoActive && (
                <span className="flex items-center gap-1 text-red-400 font-bold">
                  <Tornado className="w-3 h-3" /> Kasırga
                </span>
              )}
              <span className="text-zinc-500">· Sürükle: Gez · Tekerlek: Zoom · Tıkla: Pin/Seç</span>
            </div>

            {/* Bottom-Right Selected Location Floating Card */}
            {selected && (
              <div className="absolute bottom-3 right-3 w-72 sm:w-80 bg-zinc-950/96 border border-zinc-700 rounded-xl p-3.5 shadow-2xl space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm text-white truncate">{selected.name}</div>
                    <div className="text-[11px] text-amber-300 font-medium truncate">
                      {selected.district} · {selectedDist}m uzakta
                    </div>
                  </div>
                  <button
                    onClick={() => setSelected(null)}
                    className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-[11px] text-zinc-400 leading-snug line-clamp-2">{selected.description}</p>

                {selected.services.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {selected.services.slice(0, 3).map((srv) => (
                      <span
                        key={srv}
                        className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-300"
                      >
                        {srv}
                      </span>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {gpsTarget?.id === selected.id ? (
                    <button
                      onClick={() => onSetGps(null)}
                      className="py-2 px-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-red-300 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>GPS Temizle</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => onSetGps(selected)}
                      className="py-2 px-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>GPS Rota Çiz</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      onTeleport(selected.entranceX, selected.entranceZ, selected.name);
                      onClose();
                    }}
                    className="py-2 px-2.5 rounded-lg bg-lime-500 hover:bg-lime-400 text-zinc-950 text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Hızlı Seyahat</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
