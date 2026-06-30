import { Color, Label, Node, UITransform, tween } from 'cc';
import { GameConfig } from '../../domain/GameConfig';
import { designToWorld } from '../../infrastructure/ResourceLoader';
import { RopeSegmentTransform } from '../../domain/verlet/VerletRope';
import { loadSpriteFrame } from '../../infrastructure/ResourceLoader';
import { Sprite } from 'cc';

export class RopeRenderer {
  private readonly segmentNodes: Node[] = [];
  private readonly parent: Node;
  private ropeFrame: import('cc').SpriteFrame | null = null;

  constructor(parent: Node) {
    this.parent = parent;
  }

  async init(segmentCount: number): Promise<void> {
    this.ropeFrame = await loadSpriteFrame('textures/rope');
    for (let i = 0; i < segmentCount; i++) {
      const node = new Node(`RopeSeg${i}`);
      const sprite = node.addComponent(Sprite);
      sprite.spriteFrame = this.ropeFrame;
      node.addComponent(UITransform);
      this.parent.addChild(node);
      this.segmentNodes.push(node);
    }
  }

  render(segments: RopeSegmentTransform[]): void {
    for (let i = 0; i < this.segmentNodes.length; i++) {
      const node = this.segmentNodes[i];
      const seg = segments[i];
      if (!seg) {
        node.active = false;
        continue;
      }
      node.active = true;
      const pos = designToWorld(seg.position.x, seg.position.y);
      node.setPosition(pos.x, pos.y);
      node.setRotationFromEuler(0, 0, -seg.rotation);
      const transform = node.getComponent(UITransform)!;
      transform.setContentSize(seg.length, 8);
    }
  }

  destroy(): void {
    for (const node of this.segmentNodes) {
      node.destroy();
    }
    this.segmentNodes.length = 0;
  }
}

export function createLabel(
  parent: Node,
  text: string,
  x: number,
  y: number,
  fontSize = 20,
  color = Color.RED,
): Label {
  const node = new Node('Label');
  const label = node.addComponent(Label);
  label.string = text;
  label.fontSize = fontSize;
  label.color = color;
  parent.addChild(node);
  const pos = designToWorld(x, y);
  node.setPosition(pos.x, pos.y);
  return label;
}

export function runShakeAnimation(node: Node): void {
  tween(node)
    .by(0.2, { eulerAngles: { z: -10 } })
    .by(0.2, { eulerAngles: { z: 10 } })
    .by(0.2, { eulerAngles: { z: -5 } })
    .by(0.2, { eulerAngles: { z: 5 } })
    .start();
}

export function runPulseScale(node: Node): void {
  tween(node)
    .to(0.6, { scale: { x: 1.2, y: 1.2, z: 1 } })
    .to(0.6, { scale: { x: 1, y: 1, z: 1 } })
    .union()
    .repeatForever()
    .start();
}

export function runWindmillRotate(node: Node): void {
  tween(node)
    .by(3, { eulerAngles: { z: -360 } })
    .repeatForever()
    .start();
}

export async function fadeNode(node: Node, from: number, to: number, duration: number): Promise<void> {
  const { UIOpacity } = await import('cc');
  let opacity = node.getComponent(UIOpacity);
  if (!opacity) opacity = node.addComponent(UIOpacity);
  opacity.opacity = from;
  return new Promise((resolve) => {
    tween(opacity!)
      .to(duration, { opacity: to })
      .call(resolve)
      .start();
  });
}

export function formatTimeLeft(seconds: number): string {
  return `Time Left:${Math.max(0, seconds)}s`;
}

export { GameConfig };
