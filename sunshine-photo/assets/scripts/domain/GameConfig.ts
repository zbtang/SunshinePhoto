export const GameConfig = {
  PTM_RATIO: 32,
  PHOTO_CREATE_INTERVAL: 10,
  MAX_PHOTO_ID: 53,
  TIME_TO_BASK_PHOTO: 15,
  SURPRISE_PHOTO_COUNT: 521,
  COUNT_DOWN_TIME: 300,
  GROUP_INDEX_PHOTO: 1,
  GROUP_INDEX_CLIP: 2,
  DESIGN_WIDTH: 800,
  DESIGN_HEIGHT: 480,
  IMPULSE_MAGNITUDE: 5,
  FLOATING_FORCE: 10,
  PHOTO_DENSITY: 0.2,
  PHOTO_FRICTION: 0.3,
  FADE_DURATION: 1.2,
} as const;

export type Vec2Like = { x: number; y: number };

export function pixToMeter(pix: number): number {
  return pix / GameConfig.PTM_RATIO;
}

export function meterToPix(meter: number): number {
  return meter * GameConfig.PTM_RATIO;
}

export function photoTexturePath(photoId: number, state: 1 | 2): string {
  return `textures/photo_${photoId + 1}_${state}`;
}
