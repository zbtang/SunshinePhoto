import { VerletPoint } from './VerletPoint';

export class VerletStick {
  private readonly length: number;

  constructor(
    private readonly pointA: VerletPoint,
    private readonly pointB: VerletPoint,
  ) {
    const dx = pointB.x - pointA.x;
    const dy = pointB.y - pointA.y;
    this.length = Math.sqrt(dx * dx + dy * dy);
  }

  contract(): void {
    const dx = this.pointB.x - this.pointA.x;
    const dy = this.pointB.y - this.pointA.y;
    const h = Math.sqrt(dx * dx + dy * dy);
    if (h === 0) return;

    const diff = this.length - h;
    const offX = (diff * dx / h) * 0.5;
    const offY = (diff * dy / h) * 0.5;
    this.pointA.x -= offX;
    this.pointA.y -= offY;
    this.pointB.x += offX;
    this.pointB.y += offY;
  }

  getPointA(): VerletPoint {
    return this.pointA;
  }

  getPointB(): VerletPoint {
    return this.pointB;
  }
}
