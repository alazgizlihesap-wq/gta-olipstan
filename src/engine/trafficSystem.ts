import type { VehicleType, WeatherType } from '../types/game';

export type TrafficSignalPhase =
  | 'ns_green'
  | 'ns_yellow'
  | 'ns_all_red'
  | 'ns_turn'
  | 'ew_green'
  | 'ew_yellow'
  | 'ew_all_red'
  | 'ew_turn';

export interface SignalSnapshot {
  phase: TrafficSignalPhase;
  nsGreen: boolean;
  nsYellow: boolean;
  nsTurn: boolean;
  ewGreen: boolean;
  ewYellow: boolean;
  ewTurn: boolean;
  pedNsWalk: boolean;
  pedEwWalk: boolean;
  pedFlash: boolean;
}

export class TrafficSignalController {
  private phase: TrafficSignalPhase = 'ns_green';
  private timer = 0;
  private densityFactor = 0.5;
  private pedRequestNs = false;
  private pedRequestEw = false;

  public requestCrosswalk(axis: 'x' | 'z') {
    if (axis === 'z') {
      this.pedRequestNs = true;
    } else {
      this.pedRequestEw = true;
    }
  }

  public update(dt: number, trafficDensity: number, hasPedActiveRequest = false): SignalSnapshot {
    this.densityFactor = trafficDensity;
    this.timer += dt;

    const greenBase = 10 + Math.round(trafficDensity * 6); // 10s..16s adaptive green
    const pedShortcut = (this.pedRequestNs && this.phase === 'ew_green') || (this.pedRequestEw && this.phase === 'ns_green');
    const effGreen = pedShortcut || hasPedActiveRequest ? Math.max(6.5, greenBase * 0.65) : greenBase;
    const turnDur = 3.2;
    const yellowDur = 2.6;
    const allRedDur = 1.1;

    switch (this.phase) {
      case 'ns_green':
        if (this.timer >= effGreen) {
          this.timer = 0;
          this.phase = 'ns_turn';
        }
        break;
      case 'ns_turn':
        if (this.timer >= turnDur) {
          this.timer = 0;
          this.phase = 'ns_yellow';
        }
        break;
      case 'ns_yellow':
        if (this.timer >= yellowDur) {
          this.timer = 0;
          this.phase = 'ns_all_red';
        }
        break;
      case 'ns_all_red':
        if (this.timer >= allRedDur) {
          this.timer = 0;
          this.phase = 'ew_green';
          this.pedRequestEw = false;
        }
        break;
      case 'ew_green':
        if (this.timer >= effGreen) {
          this.timer = 0;
          this.phase = 'ew_turn';
        }
        break;
      case 'ew_turn':
        if (this.timer >= turnDur) {
          this.timer = 0;
          this.phase = 'ew_yellow';
        }
        break;
      case 'ew_yellow':
        if (this.timer >= yellowDur) {
          this.timer = 0;
          this.phase = 'ew_all_red';
        }
        break;
      case 'ew_all_red':
        if (this.timer >= allRedDur) {
          this.timer = 0;
          this.phase = 'ns_green';
          this.pedRequestNs = false;
        }
        break;
    }

    const pedFlash =
      (this.phase === 'ns_turn' || this.phase === 'ew_turn') && Math.sin(this.timer * 10) > 0;

    return {
      phase: this.phase,
      nsGreen: this.phase === 'ns_green',
      nsYellow: this.phase === 'ns_yellow',
      nsTurn: this.phase === 'ns_turn',
      ewGreen: this.phase === 'ew_green',
      ewYellow: this.phase === 'ew_yellow',
      ewTurn: this.phase === 'ew_turn',
      pedNsWalk: this.phase === 'ns_green',
      pedEwWalk: this.phase === 'ew_green',
      pedFlash,
    };
  }
}

export interface ZoneTrafficInfo {
  speedLimitKmh: 30 | 50 | 70 | 90 | 110 | 120;
  zoneLabel: string;
  isHighway: boolean;
  isOneWayRoad: boolean;
  oneWayWarning: boolean;
}

const ROAD_GRID = [-360, -240, -120, 0, 120, 240, 360];

export function getZoneTrafficInfo(
  x: number,
  z: number,
  heading: number,
  currentCityId: string
): ZoneTrafficInfo {
  if (currentCityId !== 'olipli') {
    const inTown = x < 1095 && Math.abs(z) < 160;
    const speedLimitKmh = inTown ? 50 : 120;
    const zoneLabel = inTown ? 'Bölgesel Şehir Merkezi (50)' : 'Şehirler Arası Otoban (120)';
    return {
      speedLimitKmh,
      zoneLabel,
      isHighway: !inTown,
      isOneWayRoad: false,
      oneWayWarning: false,
    };
  }

  // Exemptions for racing / stunt arenas stay visible as special zones
  if (x > -232 && x < -128 && z > 252 && z < 350) {
    return {
      speedLimitKmh: 120,
      zoneLabel: 'OlipRaceway Pisti (Serbest)',
      isHighway: true,
      isOneWayRoad: false,
      oneWayWarning: false,
    };
  }

  // School / Hospital / Center 30 km/h calm zones
  const nearSchool = Math.hypot(x - 180, z - -300) < 55 || Math.hypot(x - -180, z - -180) < 42;
  const nearHospital = Math.hypot(x - 180, z - -60) < 46;
  const nearPlazaCore = Math.hypot(x - -60, z - -60) < 48;
  if (nearSchool) {
    return {
      speedLimitKmh: 30,
      zoneLabel: 'Okul Bölgesi (30 km/s)',
      isHighway: false,
      isOneWayRoad: false,
      oneWayWarning: false,
    };
  }
  if (nearHospital || nearPlazaCore) {
    return {
      speedLimitKmh: 30,
      zoneLabel: nearHospital ? 'Hastane Çevresi (30 km/s)' : 'Meydan Yaya Bölgesi (30 km/s)',
      isHighway: false,
      isOneWayRoad: false,
      oneWayWarning: false,
    };
  }

  // East Expressway / Northern Outer Highway / Western Border Highway
  const onEastExpress = x > 375 && Math.abs(z + 240) < 28;
  const onNorthHighway = z < -375 && Math.abs(x) < 28;
  const onWestHighway = x < -375 && Math.abs(z) < 28;
  if (onEastExpress || onNorthHighway || onWestHighway) {
    return {
      speedLimitKmh: x > 440 || z < -410 || x < -410 ? 120 : 110,
      zoneLabel: x > 440 || z < -410 || x < -410 ? 'Otoban Hızlı Koridor (120)' : 'Şehir Çevre Otobanı (110)',
      isHighway: true,
      isOneWayRoad: false,
      oneWayWarning: false,
    };
  }

  // Outer ring roads (±360) -> 90 km/h
  if (Math.abs(x) > 315 || Math.abs(z) > 315) {
    return {
      speedLimitKmh: 90,
      zoneLabel: 'Dış Çevre Yolu (90 km/s)',
      isHighway: true,
      isOneWayRoad: false,
      oneWayWarning: false,
    };
  }

  // Inner divided boulevards (x=0 Tramway / z=0 Main Ave / ±240) -> 70 km/h
  const onMainBoulevard = Math.abs(x) < 12 || Math.abs(z) < 12 || Math.abs(Math.abs(x) - 240) < 11 || Math.abs(Math.abs(z) - 240) < 11;

  // Check if driving on wrong side of divided road (right-hand rule warning!)
  let oneWayWarning = false;
  const fx = -Math.sin(heading);
  const fz = -Math.cos(heading);
  for (const rc of ROAD_GRID) {
    const dx = x - rc;
    const dz = z - rc;
    // On N-S road (within lane strip 1.4..8.4m from road center)
    if (Math.abs(dx) > 1.4 && Math.abs(dx) < 8.4) {
      // Right-hand driving: x > rc goes North (-z, fz < -0.4); x < rc goes South (+z, fz > 0.4)
      if ((dx > 1.8 && fz > 0.55) || (dx < -1.8 && fz < -0.55)) {
        oneWayWarning = true;
      }
      break;
    }
    // On E-W road
    if (Math.abs(dz) > 1.4 && Math.abs(dz) < 8.4) {
      // Right-hand driving: z > rc goes East (+x, fx > 0.4); z < rc goes West (-x, fx < -0.4)
      if ((dz > 1.8 && fx < -0.55) || (dz < -1.8 && fx > 0.55)) {
        oneWayWarning = true;
      }
      break;
    }
  }

  return {
    speedLimitKmh: onMainBoulevard ? 70 : 50,
    zoneLabel: onMainBoulevard ? 'Ana Bulvar (70 km/s)' : 'Şehir İçi Cadde (50 km/s)',
    isHighway: false,
    isOneWayRoad: onMainBoulevard,
    oneWayWarning,
  };
}

export type DashboardTheme = 'sport' | 'commercial' | 'emergency' | 'moto' | 'standard';

export function selectVehicleDashboardTheme(type: VehicleType): DashboardTheme {
  if (type === 'motorcycle') return 'moto';
  if (type === 'olip_police' || type === 'olip_ambulance' || type === 'olip_fire' || type === 'armored_bank_truck') {
    return 'emergency';
  }
  if (type === 'aloto_bus' || type === 'school_bus' || type === 'staff_shuttle' || type === 'cargo_truck' || type === 'pickup') {
    return 'commercial';
  }
  if (
    type === 'luxury' ||
    type === 'mossernam_suvella' ||
    type === 'docman_sarjor_missile' ||
    type === 'docman_meydan_missile' ||
    type === 'docman_trx_missile'
  ) {
    return 'sport';
  }
  return 'standard';
}

export function computeWeatherTrafficMod(weather: WeatherType) {
  if (weather === 'rainy') {
    return {
      speedFactor: 0.78,
      headwayFactor: 1.4,
      densityFactor: 0.88,
      wiperNeeded: true,
      headlightNeeded: true,
    };
  }
  if (weather === 'foggy') {
    return {
      speedFactor: 0.68,
      headwayFactor: 1.55,
      densityFactor: 0.82,
      wiperNeeded: false,
      headlightNeeded: true,
    };
  }
  return {
    speedFactor: 1.0,
    headwayFactor: 1.0,
    densityFactor: 1.0,
    wiperNeeded: false,
    headlightNeeded: false,
  };
}

interface DirectionTarget {
  label: string;
  x: number;
  z: number;
  virtualKmScale?: number;
}

const DIRECTION_TARGETS: DirectionTarget[] = [
  { label: 'KUZEY ALAZKENT', x: 0, z: -450 },
  { label: 'OLİ MALL', x: -60, z: 60 },
  { label: 'SAHİL', x: 180, z: 382 },
  { label: 'ALAZKADİR ÜNİVERSİTESİ', x: 284, z: -372 },
  { label: 'MUBBUS TERMİNALİ', x: 240, z: 120 },
  { label: 'GÜNEY ALAZKENT', x: 60, z: 360 },
  { label: 'OLİPSTAN MERKEZ', x: 0, z: 0 },
  { label: 'SANKSUNK', x: 420, z: 180 },
  { label: 'HAVALİMANI', x: 345, z: 0 },
];

export function computeDirectionHint(px: number, pz: number, currentCityId: string): string {
  if (currentCityId !== 'olipli') {
    const dist = Math.round(Math.hypot(944 - px, 0 - pz));
    return `OLİPLİ MERKEZ <- ${dist} m · HAVALİMANI -> ${Math.max(50, Math.round(Math.hypot(1120 - px, 0 - pz)))} m`;
  }
  let closest = DIRECTION_TARGETS[0];
  let bestD = Infinity;
  let airportDist = 0;
  for (const t of DIRECTION_TARGETS) {
    const d = Math.hypot(t.x - px, t.z - pz);
    if (t.label === 'HAVALİMANI') airportDist = d;
    if (d > 45 && d < bestD) {
      bestD = d;
      closest = t;
    }
  }
  const formatDist = (d: number) => (d >= 1000 ? `${(d / 1000).toFixed(1)} km` : `${Math.round(d / 10) * 10} m`);
  const arrow = closest.x > px + 20 ? '→' : closest.x < px - 20 ? '←' : closest.z < pz ? '↑' : '↓';
  return `${closest.label} ${arrow} ${formatDist(bestD)} · HAVALİMANI → ${formatDist(airportDist)}`;
}
