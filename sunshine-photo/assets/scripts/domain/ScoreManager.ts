import { GameConfig } from './GameConfig';

export class ScoreManager {
  sessionBasked = 0;
  totalBasked: number;

  constructor(initialTotal = 0) {
    this.totalBasked = initialTotal;
  }

  onPhotoBasked(): boolean {
    this.sessionBasked += 1;
    this.totalBasked += 1;
    return this.totalBasked >= GameConfig.SURPRISE_PHOTO_COUNT;
  }

  resetSession(): void {
    this.sessionBasked = 0;
  }
}

export class CountdownTimer {
  private remaining: number;

  constructor(seconds: number = GameConfig.COUNT_DOWN_TIME) {
    this.remaining = seconds;
  }

  tick(): number {
    this.remaining -= 1;
    return this.remaining;
  }

  get remainingSeconds(): number {
    return this.remaining;
  }

  isExpired(): boolean {
    return this.remaining < 0;
  }
}
