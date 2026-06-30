import { Button, Color, Label, Node, ParticleSystem2D, Sprite, UITransform, resources, SpriteFrame } from 'cc';
import { SceneRouter } from '../../application/SceneRouter';
import { createLabel } from './components/UiHelpers';

export class SurpriseScreen {
  readonly root = new Node('SurpriseScreen');
  private tickCallback: (() => void) | null = null;

  constructor(private readonly router: SceneRouter) {}

  mount(parent: Node, schedule: (cb: () => void, interval: number) => void): void {
    parent.addChild(this.root);
    createLabel(
      this.root,
      '恭喜你\n不知不觉间\n你已晒好了521张照片\n在这个特别的数字里\n送你漫天的浪漫烟花\n如果喜欢\n可以多看一会\n因为只有一次',
      400,
      300,
      15,
      Color.WHITE,
    );

    const back = new Node('Back');
    const label = back.addComponent(Label);
    label.string = 'BACK';
    label.fontSize = 24;
    back.addComponent(Button);
    back.setPosition(300, -170);
    back.on(Button.EventType.CLICK, () => this.router.goToGame(), this);
    this.root.addChild(back);

    this.tickCallback = () => this.spawnFirework();
    schedule(this.tickCallback, 1);
  }

  unmount(): void {
    this.root.removeFromParent();
    this.root.destroy();
    this.tickCallback = null;
  }

  private spawnFirework(): void {
    const node = new Node('Firework');
    const particle = node.addComponent(ParticleSystem2D);
    particle.duration = 1;
    particle.autoRemoveOnFinish = true;
    node.setPosition((Math.random() - 0.5) * 800, (Math.random() - 0.5) * 480);
    this.root.addChild(node);
    resources.load('textures/stars/spriteFrame', SpriteFrame, (err, frame) => {
      if (!err && frame) {
        const sprite = node.addComponent(Sprite);
        sprite.spriteFrame = frame;
      }
    });
  }
}
