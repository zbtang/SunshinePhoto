import { Button, Color, Label, Node } from 'cc';
import { SceneRouter } from '../../application/SceneRouter';
import { createSpriteNode } from '../../infrastructure/ResourceLoader';

export class AboutScreen {
  readonly root = new Node('AboutScreen');

  constructor(private readonly router: SceneRouter) {}

  async mount(parent: Node): Promise<void> {
    parent.addChild(this.root);
    const bg = await createSpriteNode('Bg', 'textures/bg_about', this.root);
    bg.setPosition(0, 0);

    const back = await createSpriteNode('Back', 'textures/btn_back1', this.root);
    back.setPosition(-320, 180);
    back.addComponent(Button);
    back.on(Button.EventType.CLICK, () => this.router.goToStart(), this);
  }

  unmount(): void {
    this.root.removeFromParent();
    this.root.destroy();
  }
}
