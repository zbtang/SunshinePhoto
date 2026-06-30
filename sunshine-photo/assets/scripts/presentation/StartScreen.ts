import {
  Button,
  Color,
  Node,
  Sprite,
  UITransform,
  UIOpacity,
  tween,
} from 'cc';
import { AudioService } from '../../application/AudioService';
import { SceneRouter } from '../../application/SceneRouter';
import { createSpriteNode, designToWorld } from '../../infrastructure/ResourceLoader';
import { createLabel, runPulseScale, runShakeAnimation, runWindmillRotate } from './components/UiHelpers';

export class StartScreen {
  readonly root = new Node('StartScreen');

  constructor(
    private readonly router: SceneRouter,
    private readonly audio: AudioService,
  ) {}

  async mount(parent: Node): Promise<void> {
    parent.addChild(this.root);
    const bg = await createSpriteNode('Bg', 'textures/bg_start_scene', this.root);
    bg.setPosition(0, 0);

    const tree = await createSpriteNode('Tree', 'textures/tree', this.root);
    const treePos = designToWorld(75, 125);
    tree.setPosition(treePos.x, treePos.y);
    tree.setScale(1, 1);
    runShakeAnimation(tree);

    await this.createButton('BtnStart', 'textures/btn_start', 530, 225, () => this.router.goToGame());
    await this.createButton('BtnAbout', 'textures/btn_about', 519, 340, () => this.router.goToAbout(), 1.4);
    await this.createMusicButton();

    this.audio.preloadAndPlay();
  }

  unmount(): void {
    this.root.removeFromParent();
    this.root.destroy();
  }

  private async createButton(
    name: string,
    texture: string,
    x: number,
    y: number,
    handler: () => void,
    scale = 1,
  ): Promise<void> {
    const node = await createSpriteNode(name, texture, this.root);
    const pos = designToWorld(x, y);
    node.setPosition(pos.x, pos.y);
    node.setScale(scale, scale);
    const btn = node.addComponent(Button);
    node.on(Button.EventType.CLICK, handler, this);
    if (name === 'BtnStart') runPulseScale(node);
    if (name === 'BtnAbout') {
      tween(node)
        .by(1, { position: { y: 10, x: 0, z: 0 } })
        .by(1, { position: { y: -10, x: 0, z: 0 } })
        .union()
        .repeatForever()
        .start();
    }
    return;
  }

  private async createMusicButton(): Promise<void> {
    const node = await createSpriteNode('BtnMusic', 'textures/music', this.root);
    const pos = designToWorld(370, 106);
    node.setPosition(pos.x, pos.y);
    node.addComponent(Button);
    tween(node)
      .by(1, { eulerAngles: { z: -360 } })
      .repeatForever()
      .start();
    node.on(Button.EventType.CLICK, () => {
      const playing = this.audio.toggleMusic();
      if (!playing) tween(node).stop();
      else {
        tween(node).by(1, { eulerAngles: { z: -360 } }).repeatForever().start();
      }
    }, this);
  }
}
