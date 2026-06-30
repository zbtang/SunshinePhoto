import { Button, Color, Label, Node } from 'cc';
import { SceneRouter } from '../../application/SceneRouter';
import { createLabel } from './components/UiHelpers';

export class GameOverScreen {
  readonly root = new Node('GameOverScreen');

  constructor(private readonly router: SceneRouter) {}

  mount(parent: Node, sessionBasked: number): void {
    parent.addChild(this.root);
    createLabel(
      this.root,
      `你个笨蛋\n这么久才晒了 ${sessionBasked} 张\n得加油才行啊`,
      400,
      300,
      28,
      Color.WHITE,
    );

    const restart = new Node('Restart');
    const restartLabel = restart.addComponent(Label);
    restartLabel.string = '哼，就是不服气';
    restartLabel.fontSize = 24;
    restart.addComponent(Button);
    restart.setPosition(-100, -140);
    restart.on(Button.EventType.CLICK, () => this.router.goToGame(), this);
    this.root.addChild(restart);

    const quit = new Node('Quit');
    const quitLabel = quit.addComponent(Label);
    quitLabel.string = '算了，我认输好吧';
    quitLabel.fontSize = 24;
    quit.addComponent(Button);
    quit.setPosition(120, -140);
    quit.on(Button.EventType.CLICK, () => this.router.goToStart(), this);
    this.root.addChild(quit);
  }

  unmount(): void {
    this.root.removeFromParent();
    this.root.destroy();
  }
}
