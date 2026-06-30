import { LocalSaveRepository, SAVE_KEYS } from '../infrastructure/LocalSaveRepository';

export type ScreenName = 'start' | 'game' | 'gameover' | 'about' | 'surprise';

export interface ScreenNavigator {
  showScreen(name: ScreenName, data?: Record<string, unknown>): void;
}

export class SceneRouter {
  constructor(
    private readonly navigator: ScreenNavigator,
    private readonly saveRepo: LocalSaveRepository,
  ) {}

  goToStart(): void {
    this.navigator.showScreen('start');
  }

  goToGame(): void {
    this.navigator.showScreen('game');
  }

  goToAbout(): void {
    this.navigator.showScreen('about');
  }

  goToGameOver(sessionBasked: number): void {
    this.saveRepo.setSessionBasked(sessionBasked);
    this.navigator.showScreen('gameover', { sessionBasked });
  }

  goToSurprise(): void {
    this.navigator.showScreen('surprise');
  }
}

export { SAVE_KEYS };
