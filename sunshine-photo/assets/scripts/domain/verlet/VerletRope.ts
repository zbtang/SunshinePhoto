import { Vec2Like } from '../GameConfig';
import { angleBetween, midpoint } from '../ImpulseCalculator';
import { VerletPoint } from './VerletPoint';
import { VerletStick } from './VerletStick';

export interface RopeSegmentTransform {
  position: Vec2Like;
  rotation: number;
  length: number;
}

export class VerletRope {
  private readonly points: VerletPoint[] = [];
  private readonly sticks: VerletStick[] = [];
  private readonly segmentFactor: number;
  private readonly antiSagHack: number;
  private readonly constraintIterations: number;

  constructor(
    anchorA: Vec2Like,
    anchorB: Vec2Like,
    options?: {
      segmentFactor?: number;
      antiSagHack?: number;
      constraintIterations?: number;
      maxLength?: number;
    },
  ) {
    this.segmentFactor = options?.segmentFactor ?? 20;
    this.antiSagHack = options?.antiSagHack ?? 0.1;
    this.constraintIterations = options?.constraintIterations ?? 4;
    const dist = options?.maxLength ?? this.distance(anchorA, anchorB);
    this.build(anchorA, anchorB, dist);
  }

  update(anchorA: Vec2Like, anchorB: Vec2Like, dt: number): void {
    if (this.points.length === 0) return;

    this.points[0].setPos(anchorA.x, anchorA.y);
    this.points[this.points.length - 1].setPos(anchorB.x, anchorB.y);

    for (let i = 1; i < this.points.length - 1; i++) {
      this.points[i].applyGravity(dt);
      this.points[i].update();
    }

    for (let j = 0; j < this.constraintIterations; j++) {
      for (const stick of this.sticks) {
        stick.contract();
      }
    }
  }

  getSegmentTransforms(): RopeSegmentTransform[] {
    const transforms: RopeSegmentTransform[] = [];
    for (const stick of this.sticks) {
      const a = stick.getPointA();
      const b = stick.getPointB();
      const posA = { x: a.x, y: a.y };
      const posB = { x: b.x, y: b.y };
      transforms.push({
        position: midpoint(posA, posB),
        rotation: angleBetween(posA, posB) * (180 / Math.PI),
        length: this.distance(posA, posB),
      });
    }
    return transforms;
  }

  get segmentCount(): number {
    return this.sticks.length;
  }

  private build(anchorA: Vec2Like, anchorB: Vec2Like, distance: number): void {
    const numPoints = Math.max(2, Math.floor(distance / this.segmentFactor));
    const dx = anchorB.x - anchorA.x;
    const dy = anchorB.y - anchorA.y;
    const multiplier = distance / (numPoints - 1);

    for (let i = 0; i < numPoints; i++) {
      const t = multiplier * i * (1 - this.antiSagHack);
      const norm = distance === 0 ? 0 : 1 / distance;
      const point = new VerletPoint(anchorA.x + dx * norm * t, anchorA.y + dy * norm * t);
      this.points.push(point);
    }

    for (let i = 0; i < numPoints - 1; i++) {
      this.sticks.push(new VerletStick(this.points[i], this.points[i + 1]));
    }
  }

  private distance(a: Vec2Like, b: Vec2Like): number {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    return Math.sqrt(dx * dx + dy * dy);
  }
}
