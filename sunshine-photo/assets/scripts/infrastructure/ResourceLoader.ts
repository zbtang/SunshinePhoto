import { Node, resources, Sprite, SpriteFrame, UITransform } from 'cc';
import { GameConfig } from '../domain/GameConfig';

export function loadSpriteFrame(path: string): Promise<SpriteFrame> {
  return new Promise((resolve, reject) => {
    resources.load(`${path}/spriteFrame`, SpriteFrame, (err, frame) => {
      if (err || !frame) reject(err ?? new Error(`Missing sprite: ${path}`));
      else resolve(frame);
    });
  });
}

export async function createSpriteNode(name: string, texturePath: string, parent: Node): Promise<Node> {
  const frame = await loadSpriteFrame(texturePath);
  const node = new Node(name);
  const transform = node.addComponent(UITransform);
  const sprite = node.addComponent(Sprite);
  sprite.spriteFrame = frame;
  const w = (frame as unknown as { width: number }).width ?? 100;
  const h = (frame as unknown as { height: number }).height ?? 100;
  transform.setContentSize(w, h);
  parent.addChild(node);
  return node;
}

export function setNodePosition(node: Node, x: number, y: number): void {
  node.setPosition(x - GameConfig.DESIGN_WIDTH / 2, y - GameConfig.DESIGN_HEIGHT / 2);
}

export function designToWorld(x: number, y: number): { x: number; y: number } {
  return {
    x: x - GameConfig.DESIGN_WIDTH / 2,
    y: y - GameConfig.DESIGN_HEIGHT / 2,
  };
}
