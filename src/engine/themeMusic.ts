export const MIDNIGHT_CITY_DRIVE_SUNO_URL = 'https://suno.com/s/teS6DZQdU40H5m6b';

const DB_NAME = 'olipstan_theme_db';
const STORE_NAME = 'audio_files';
const TRACK_KEY = 'midnight_city_drive';
const VOL_STORAGE_KEY = 'gta_olipstan_theme_vol';
const MUTE_STORAGE_KEY = 'gta_olipstan_theme_muted';

export interface ThemeMusicState {
  hasAudioFile: boolean;
  fileName: string | null;
  playing: boolean;
  volume: number;
  muted: boolean;
  needsUpload: boolean;
}

class ThemeMusicController {
  private audio: HTMLAudioElement | null = null;
  private objectUrl: string | null = null;
  private fileName: string | null = null;
  private volume = 0.8;
  private targetFadeMult = 1.0;
  private currentFadeMult = 1.0;
  private fadeFrame = 0;
  private muted = false;
  private playing = false;
  private needsUpload = true;
  private listeners = new Set<(state: ThemeMusicState) => void>();

  constructor() {
    try {
      const savedVol = localStorage.getItem(VOL_STORAGE_KEY);
      if (savedVol !== null) {
        const parsed = parseFloat(savedVol);
        if (!Number.isNaN(parsed)) this.volume = Math.max(0, Math.min(1, parsed));
      }
      const savedMute = localStorage.getItem(MUTE_STORAGE_KEY);
      if (savedMute === '1') this.muted = true;
    } catch {
      // Ignore storage access errors
    }
    this.restoreFromIndexedDb();
  }

  private openDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  private async restoreFromIndexedDb() {
    try {
      const db = await this.openDb();
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(TRACK_KEY);
      req.onsuccess = () => {
        const rec = req.result as { blob: Blob; fileName: string } | undefined;
        if (rec?.blob) {
          this.loadBlob(rec.blob, rec.fileName || 'Midnight City Drive.mp3', false);
        } else {
          this.notify();
        }
      };
    } catch {
      this.notify();
    }
  }

  private async saveToIndexedDb(blob: Blob, fileName: string) {
    try {
      const db = await this.openDb();
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({ blob, fileName }, TRACK_KEY);
    } catch {
      // Ignore persistence errors
    }
  }

  public subscribe(fn: (state: ThemeMusicState) => void): () => void {
    this.listeners.add(fn);
    fn(this.getState());
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify() {
    const snap = this.getState();
    this.listeners.forEach((fn) => fn(snap));
  }

  public getState(): ThemeMusicState {
    return {
      hasAudioFile: Boolean(this.audio),
      fileName: this.fileName,
      playing: this.playing,
      volume: this.volume,
      muted: this.muted,
      needsUpload: this.needsUpload,
    };
  }

  private applyEffectiveVolume() {
    if (!this.audio) return;
    const eff = this.muted ? 0 : Math.max(0, Math.min(1, this.volume * this.currentFadeMult));
    this.audio.volume = eff;
    this.audio.muted = this.muted;
  }

  private loadBlob(blob: Blob, fileName: string, persist: boolean) {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
    if (this.audio) {
      this.audio.pause();
    }
    const url = URL.createObjectURL(blob);
    this.objectUrl = url;
    this.fileName = fileName;
    const el = new Audio(url);
    el.loop = true;
    el.preload = 'auto';
    el.onplay = () => {
      this.playing = true;
      this.notify();
    };
    el.onpause = () => {
      this.playing = false;
      this.notify();
    };
    this.audio = el;
    this.needsUpload = false;
    this.applyEffectiveVolume();
    if (persist) {
      this.saveToIndexedDb(blob, fileName);
    }
    this.notify();
  }

  public async uploadTrackFile(file: File): Promise<boolean> {
    if (!file) return false;
    this.loadBlob(file, file.name, true);
    await this.playMenuTheme();
    return true;
  }

  public async playMenuTheme() {
    if (!this.audio || this.muted) return;
    this.fadeMultiplier(1.0, 450);
    try {
      if (this.audio.paused) {
        await this.audio.play();
      }
    } catch {
      // Autoplay blocked until next user click
    }
  }

  public fadeOutIntoGameplay(durationMs = 2400) {
    if (!this.audio) return;
    this.fadeMultiplier(0.08, durationMs);
  }

  public fadeInForMenu(durationMs = 900) {
    if (!this.audio) return;
    this.fadeMultiplier(1.0, durationMs);
    if (!this.muted && this.audio.paused) {
      this.audio.play().catch(() => {});
    }
  }

  private fadeMultiplier(target: number, durationMs: number) {
    cancelAnimationFrame(this.fadeFrame);
    this.targetFadeMult = target;
    const startMult = this.currentFadeMult;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = durationMs <= 0 ? 1 : Math.min(1, (now - startTime) / durationMs);
      this.currentFadeMult = startMult + (this.targetFadeMult - startMult) * t;
      this.applyEffectiveVolume();
      if (t < 1) {
        this.fadeFrame = requestAnimationFrame(step);
      }
    };
    this.fadeFrame = requestAnimationFrame(step);
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    try {
      localStorage.setItem(VOL_STORAGE_KEY, String(this.volume));
    } catch {
      // Ignore
    }
    this.applyEffectiveVolume();
    this.notify();
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, mute ? '1' : '0');
    } catch {
      // Ignore
    }
    this.applyEffectiveVolume();
    if (this.audio) {
      if (mute) {
        this.audio.pause();
      } else if (this.currentFadeMult > 0.25) {
        this.audio.play().catch(() => {});
      }
    }
    this.notify();
  }

  public toggleMuted() {
    this.setMuted(!this.muted);
  }
}

export const themeMusic = new ThemeMusicController();
