export class VerletPoint {
  x = 0;
  y = 0;
  oldX = 0;
  oldY = 0;

  constructor(x = 0, y = 0) {
    this.setPos(x, y);
  }

  setPos(x: number, y: number): void {
    this.x = this.oldX = x;
    this.y = this.oldY = y;
  }

  update(): void {
    const tempX = this.x;
    const tempY = this.y;
    this.x += this.x - this.oldX;
    this.y += this.y - this.oldY;
    this.oldX = tempX;
    this.oldY = tempY;
  }

  applyGravity(dt: number, gx = 0, gy = 9.8): void {
    this.x -= gx * dt;
    this.y -= gy * dt;
  }
}
