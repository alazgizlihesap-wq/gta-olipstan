import { WeatherType } from '../types/game';

export const GADULU_PEAK_X = 220;
export const GADULU_PEAK_Z = -820;
export const GADULU_PEAK_Y = 115;

export const KALEON_PEAK_X = -820;
export const KALEON_PEAK_Z = -220;
export const KALEON_PEAK_Y = 96;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Pure deterministic terrain elevation height at any (x, z) world coordinate.
 * Returns 0 across all of Olipli city, Diplomatic Blvd, East Expansion Blvd, beaches,
 * Regional Towns, Covert Sector, and Ocean; returns elevated sculpted terrain for
 * Ğadulu Dağı (North) and Kaleon Dağı (West), with flat summit & foothill plateaus.
 */
export function getTerrainHeightAt(x: number, z: number): number {
  let h = 0;

  // === 1. ĞADULU DAĞI (North Alpine Snowy Peak around x: 220, z: -820) ===
  // Keep city edge & northern road (z >= -492) completely flat
  if (z < -492 && x > -80 && x < 540) {
    const dx = x - GADULU_PEAK_X;
    const dz = z - GADULU_PEAK_Z;
    const dist = Math.hypot(dx, dz);

    // Sculpted ridge profile
    if (dist < 260) {
      const n = 1 - smoothstep(26, 255, dist);
      // Natural ridgeline ripples away from plateaus
      const ripple =
        Math.sin(x * 0.042) * Math.cos(z * 0.042) * 3.8 +
        Math.sin(x * 0.095 + z * 0.07) * 1.6;
      const baseH = Math.pow(n, 1.35) * GADULU_PEAK_Y + ripple * n * smoothstep(30, 80, dist);
      // Soft north boundary fade so z = -492 blends smoothly to 0
      const cityEdgeFade = smoothstep(-492, -528, z);
      h = Math.max(h, baseH * cityEdgeFade);
    }

    // Summit flat plateau (radius 26m at 115m)
    if (dist < 38) {
      const blend = 1 - smoothstep(24, 38, dist);
      h = h * (1 - blend) + GADULU_PEAK_Y * blend;
    }

    // Foothill tourist village plateau around (220, -568) at 4.5m
    const fDist = Math.hypot(x - 220, z + 568);
    if (fDist < 54) {
      const blend = 1 - smoothstep(32, 54, fDist);
      h = h * (1 - blend) + 4.5 * blend;
    }
  }

  // === 2. KALEON DAĞI (West Canyon / Volcanic Forest Peak around x: -820, z: -220) ===
  // Keep West Diplomatic Boulevard (x >= -568) completely flat
  if (x < -568 && z > -510 && z < 80) {
    const dx = x - KALEON_PEAK_X;
    const dz = z - KALEON_PEAK_Z;
    const dist = Math.hypot(dx, dz);

    if (dist < 245) {
      const n = 1 - smoothstep(24, 240, dist);
      const ridge =
        Math.cos(x * 0.048 - z * 0.036) * 4.2 +
        Math.sin(z * 0.09) * 1.8;
      const baseH = Math.pow(n, 1.28) * KALEON_PEAK_Y + ridge * n * smoothstep(28, 75, dist);
      const cityEdgeFade = smoothstep(-568, -600, x);
      h = Math.max(h, baseH * cityEdgeFade);
    }

    // Summit flat plateau (radius 24m at 96m)
    if (dist < 36) {
      const blend = 1 - smoothstep(22, 36, dist);
      h = h * (1 - blend) + KALEON_PEAK_Y * blend;
    }

    // Kaleon Foothill village plateau around (-622, -230) at 4.0m
    const kfDist = Math.hypot(x + 622, z + 230);
    if (kfDist < 50) {
      const blend = 1 - smoothstep(30, 50, kfDist);
      h = h * (1 - blend) + 4.0 * blend;
    }
  }

  return Math.max(0, h);
}

export interface MountainWeatherInfo {
  inMountainZone: boolean;
  mountainName: 'Ğadulu Dağı' | 'Kaleon Dağı' | null;
  condition: 'snowy' | 'blizzard' | 'foggy' | 'rainy' | 'windy' | 'clear';
  label: string;
  windStrength: number;
  windX: number;
  windZ: number;
  snowIntensity: number;
  fogBoost: number;
  tempCelsius: number;
}

/**
 * Computes dynamic mountain micro-weather distinct from Olipli city weather.
 * Ğadulu Dağı features alpine snow, gusts & fog at higher elevations;
 * Kaleon Dağı features misty volcanic winds, rain squalls & summit gusts.
 */
export function getMountainWeatherInfo(
  x: number,
  y: number,
  z: number,
  baseWeather: WeatherType,
  totalGameHours: number
): MountainWeatherInfo {
  const gaduluDist = Math.hypot(x - GADULU_PEAK_X, z - GADULU_PEAK_Z);
  const kaleonDist = Math.hypot(x - KALEON_PEAK_X, z - KALEON_PEAK_Z);

  const cycle = Math.sin(totalGameHours * 0.85) * 0.5 + 0.5;
  const gust = 0.6 + Math.sin(totalGameHours * 2.3) * 0.4;

  if (gaduluDist < 275 && z < -495) {
    const alt = Math.max(y, getTerrainHeightAt(x, z));
    if (alt >= 62) {
      const blizzard = cycle > 0.52 || baseWeather === 'rainy' || baseWeather === 'foggy';
      return {
        inMountainZone: true,
        mountainName: 'Ğadulu Dağı',
        condition: blizzard ? 'blizzard' : 'snowy',
        label: blizzard
          ? `Ğadulu Zirve · Tipi & Kar (${Math.round(-4 - alt * 0.04)}°C · Rüzgar ${Math.round(48 * gust)} km/s)`
          : `Ğadulu Zirve · Kar Yağışı (${Math.round(-2 - alt * 0.03)}°C)`,
        windStrength: blizzard ? 1.0 * gust : 0.45 * gust,
        windX: 0.78,
        windZ: 0.62,
        snowIntensity: blizzard ? 1.0 : 0.72,
        fogBoost: blizzard ? 0.0048 : 0.0022,
        tempCelsius: Math.round(-2 - alt * 0.04),
      };
    }
    if (alt >= 18) {
      return {
        inMountainZone: true,
        mountainName: 'Ğadulu Dağı',
        condition: cycle > 0.6 ? 'foggy' : 'snowy',
        label:
          cycle > 0.6
            ? `Ğadulu Yamacı · Yoğun Dağ Sisi (${Math.round(3 - alt * 0.05)}°C)`
            : `Ğadulu Yamacı · Hafif Kar & Rüzgar (${Math.round(4 - alt * 0.05)}°C)`,
        windStrength: 0.45 * gust,
        windX: 0.65,
        windZ: 0.55,
        snowIntensity: cycle > 0.6 ? 0.35 : 0.55,
        fogBoost: cycle > 0.6 ? 0.0042 : 0.0018,
        tempCelsius: Math.round(3 - alt * 0.05),
      };
    }
    return {
      inMountainZone: true,
      mountainName: 'Ğadulu Dağı',
      condition: baseWeather === 'rainy' ? 'rainy' : 'windy',
      label: `Ğadulu Eteği · Serin Dağ Esintisi (${Math.round(10 + cycle * 3)}°C)`,
      windStrength: 0.25 * gust,
      windX: 0.5,
      windZ: 0.4,
      snowIntensity: 0,
      fogBoost: 0.0008,
      tempCelsius: 11,
    };
  }

  if (kaleonDist < 260 && x < -570) {
    const alt = Math.max(y, getTerrainHeightAt(x, z));
    if (alt >= 50) {
      const misty = cycle > 0.45 || baseWeather === 'foggy';
      return {
        inMountainZone: true,
        mountainName: 'Kaleon Dağı',
        condition: misty ? 'foggy' : 'windy',
        label: misty
          ? `Kaleon Zirvesi · Sis & Kuvvetli Rüzgar (${Math.round(52 * gust)} km/s)`
          : `Kaleon Zirvesi · Sıcak Kanyon Rüzgarı (${Math.round(7 - alt * 0.03)}°C)`,
        windStrength: 0.9 * gust,
        windX: -0.7,
        windZ: 0.71,
        snowIntensity: alt > 80 && cycle > 0.72 ? 0.35 : 0,
        fogBoost: misty ? 0.0046 : 0.0016,
        tempCelsius: Math.round(7 - alt * 0.03),
      };
    }
    return {
      inMountainZone: true,
      mountainName: 'Kaleon Dağı',
      condition: baseWeather === 'rainy' || cycle > 0.68 ? 'rainy' : 'windy',
      label:
        baseWeather === 'rainy' || cycle > 0.68
          ? 'Kaleon Yamacı · Sağanak Dağ Yağmuru (12°C)'
          : 'Kaleon Köyü & Kanyonu · Ilık Esinti (16°C)',
      windStrength: 0.35 * gust,
      windX: -0.5,
      windZ: 0.5,
      snowIntensity: 0,
      fogBoost: 0.0014,
      tempCelsius: 14,
    };
  }

  return {
    inMountainZone: false,
    mountainName: null,
    condition: 'clear',
    label: '',
    windStrength: 0,
    windX: 0,
    windZ: 0,
    snowIntensity: 0,
    fogBoost: 0,
    tempCelsius: 21,
  };
}
