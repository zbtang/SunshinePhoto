import { GameConfig, Vec2Like } from './GameConfig';

export function calcImpulse(
  source: Vec2Like,
  target: Vec2Like,
  magnitude = GameConfig.IMPULSE_MAGNITUDE,
): Vec2Like {
  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len === 0) {
    return { x: 0, y: 0 };
  }
  const scale = magnitude / len;
  return { x: dx * scale, y: dy * scale };
}

export function distance(a: Vec2Like, b: Vec2Like): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function midpoint(a: Vec2Like, b: Vec2Like): Vec2Like {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function angleBetween(a: Vec2Like, b: Vec2Like): number {
  return Math.atan2(a.y - b.y, a.x - b.x);
}
