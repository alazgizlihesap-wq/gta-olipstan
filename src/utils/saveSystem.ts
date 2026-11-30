import {
  AppLanguage,
  CemOutfitId,
  PlayerAccountState,
  RadioStation,
  WeatherType,
} from '../types/game';

const SAVE_KEY = 'gta_olipstan_save_v1';
const LANG_KEY = 'gta_olipstan_lang';

export interface EngineSaveSnapshot {
  playerX: number;
  playerY: number;
  playerZ: number;
  playerHeading: number;
  currentCityId: string;
  timeOfDay: number;
  totalGameHours: number;
  weather: WeatherType;
  autoTime: boolean;
  realTimeClockSync?: boolean;
  outfitId?: CemOutfitId;
  radioStation?: RadioStation;
}

export interface GameSaveData {
  version: number;
  savedAt: string;
  language: AppLanguage;
  account: PlayerAccountState;
  engine: EngineSaveSnapshot;
}

export function loadSavedLanguage(): AppLanguage | null {
  try {
    const raw = localStorage.getItem(LANG_KEY);
    if (raw === 'tr' || raw === 'en' || raw === 'ar' || raw === 'de' || raw === 'fr') {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

export function persistLanguage(lang: AppLanguage) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Ignore
  }
}

export function loadGameSave(): GameSaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameSaveData;
    if (!parsed || !parsed.account || !parsed.engine) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeGameSave(data: GameSaveData): boolean {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
