import { GameConfig } from '../domain/GameConfig';
import { CountdownTimer, ScoreManager } from '../domain/ScoreManager';
import { PhotoStateMachine } from '../domain/PhotoStateMachine';
import { LocalSaveRepository } from '../infrastructure/LocalSaveRepository';

export class GameSessionService {
  readonly photoStateMachine = new PhotoStateMachine();
  readonly scoreManager: ScoreManager;
  readonly countdown: CountdownTimer;

  constructor(private readonly saveRepo: LocalSaveRepository) {
    this.scoreManager = new ScoreManager(saveRepo.getTotalBasked());
    this.countdown = new CountdownTimer(GameConfig.COUNT_DOWN_TIME);
  }

  onPhotoBasked(): boolean {
    const surprise = this.scoreManager.onPhotoBasked();
    this.saveRepo.setTotalBasked(this.scoreManager.totalBasked);
    return surprise;
  }

  onSessionEnd(): void {
    this.saveRepo.setSessionBasked(this.scoreManager.sessionBasked);
    this.saveRepo.flush();
  }

  persistTotal(): void {
    this.saveRepo.setTotalBasked(this.scoreManager.totalBasked);
    this.saveRepo.flush();
  }
}
