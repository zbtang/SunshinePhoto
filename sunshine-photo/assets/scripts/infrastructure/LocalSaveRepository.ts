export const SAVE_KEYS = {
  TOTAL_BASKED: 'totalBaskedPhotos',
  SESSION_BASKED: 'lastSessionBasked',
} as const;

export class LocalSaveRepository {
  private readonly storage: StorageLike;
  private dirty = false;

  constructor(storage?: StorageLike) {
    this.storage = storage ?? new MemoryStorage();
  }

  getTotalBasked(): number {
    return this.getInt(SAVE_KEYS.TOTAL_BASKED, 0);
  }

  setTotalBasked(value: number): void {
    this.setInt(SAVE_KEYS.TOTAL_BASKED, value);
  }

  getSessionBasked(): number {
    return this.getInt(SAVE_KEYS.SESSION_BASKED, 0);
  }

  setSessionBasked(value: number): void {
    this.setInt(SAVE_KEYS.SESSION_BASKED, value);
  }

  flush(): void {
    this.dirty = false;
  }

  private getInt(key: string, defaultValue: number): number {
    const raw = this.storage.getItem(key);
    if (raw === null) return defaultValue;
    const parsed = parseInt(raw, 10);
    return Number.isNaN(parsed) ? defaultValue : parsed;
  }

  private setInt(key: string, value: number): void {
    this.storage.setItem(key, String(value));
    this.dirty = true;
  }
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

class MemoryStorage implements StorageLike {
  private readonly data = new Map<string, string>();

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
}
