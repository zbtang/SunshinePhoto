import { _decorator, AudioSource, Component, Node, UIOpacity, game, sys, tween } from 'cc';
import { AudioService } from '../application/AudioService';
import { GameSessionService } from '../application/GameSessionService';
import { SceneRouter, ScreenName, ScreenNavigator } from '../application/SceneRouter';
import { LocalSaveRepository } from '../infrastructure/LocalSaveRepository';
import { GameConfig } from '../domain/GameConfig';
import { AboutScreen } from '../presentation/AboutScreen';
import { GameOverScreen } from '../presentation/GameOverScreen';
import { GameScreen } from '../presentation/GameScreen';
import { StartScreen } from '../presentation/StartScreen';
import { SurpriseScreen } from '../presentation/SurpriseScreen';

const { ccclass } = _decorator;

type ActiveScreen = {
  unmount: () => void;
  update?: (dt: number) => void;
};

@ccclass('GameBootstrap')
export class GameBootstrap extends Component implements ScreenNavigator {
  private readonly audioService = new AudioService();
  private readonly saveRepo = new LocalSaveRepository(sys.localStorage);
  private readonly router = new SceneRouter(this, this.saveRepo);

  private container!: Node;
  private fadeOverlay!: Node;
  private active: ActiveScreen | null = null;
  private session: GameSessionService | null = null;
  private transitioning = false;

  protected onLoad(): void {
    this.container = new Node('ScreenContainer');
    this.node.addChild(this.container);

    this.fadeOverlay = new Node('FadeOverlay');
    const opacity = this.fadeOverlay.addComponent(UIOpacity);
    opacity.opacity = 0;
    this.node.addChild(this.fadeOverlay);

    const audioNode = new Node('Audio');
    this.node.addChild(audioNode);
    this.audioService.bindSource(audioNode.addComponent(AudioSource));

    game.on(game.EVENT_HIDE, () => this.audioService.pause(), this);
    game.on(game.EVENT_SHOW, () => this.audioService.resume(), this);

    void this.showScreen('start');
  }

  protected update(dt: number): void {
    this.active?.update?.(dt);
  }

  showScreen(name: ScreenName, data?: Record<string, unknown>): void {
    if (this.transitioning) return;
    this.transitioning = true;

    void this.transitionTo(name, data).finally(() => {
      this.transitioning = false;
    });
  }

  private async transitionTo(name: ScreenName, data?: Record<string, unknown>): Promise<void> {
    const overlay = this.fadeOverlay.getComponent(UIOpacity)!;
    await this.fade(overlay, 0, 255, GameConfig.FADE_DURATION / 2);

    this.active?.unmount();
    this.active = null;

    switch (name) {
      case 'start':
        this.session = null;
        this.active = await this.mountStart();
        break;
      case 'game':
        this.session = new GameSessionService(this.saveRepo);
        this.active = await this.mountGame();
        break;
      case 'about':
        this.active = await this.mountAbout();
        break;
      case 'gameover':
        this.active = this.mountGameOver((data?.sessionBasked as number) ?? this.saveRepo.getSessionBasked());
        break;
      case 'surprise':
        this.active = this.mountSurprise();
        break;
    }

    await this.fade(overlay, 255, 0, GameConfig.FADE_DURATION / 2);
  }

  private async mountStart(): Promise<ActiveScreen> {
    const screen = new StartScreen(this.router, this.audioService);
    await screen.mount(this.container);
    return { unmount: () => screen.unmount() };
  }

  private async mountGame(): Promise<ActiveScreen> {
    const screen = new GameScreen(
      this.session!,
      this.router,
      (cb, interval) => this.schedule(cb, interval),
      (cb) => this.unschedule(cb),
    );
    await screen.mount(this.container);
    return {
      unmount: () => screen.unmount(),
      update: (dt) => screen.update(dt),
    };
  }

  private async mountAbout(): Promise<ActiveScreen> {
    const screen = new AboutScreen(this.router);
    await screen.mount(this.container);
    return { unmount: () => screen.unmount() };
  }

  private mountGameOver(sessionBasked: number): ActiveScreen {
    const screen = new GameOverScreen(this.router);
    screen.mount(this.container, sessionBasked);
    return { unmount: () => screen.unmount() };
  }

  private mountSurprise(): ActiveScreen {
    const screen = new SurpriseScreen(this.router);
    screen.mount(
      this.container,
      (cb, interval) => this.schedule(cb, interval),
    );
    return { unmount: () => screen.unmount() };
  }

  private fade(opacity: UIOpacity, from: number, to: number, duration: number): Promise<void> {
    opacity.opacity = from;
    return new Promise((resolve) => {
      tween(opacity)
        .to(duration, { opacity: to })
        .call(resolve)
        .start();
    });
  }
}
