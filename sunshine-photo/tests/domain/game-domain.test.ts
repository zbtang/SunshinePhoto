import { describe, expect, it } from 'vitest';
import { calcImpulse, distance } from '../../assets/scripts/domain/ImpulseCalculator';
import { PhotoStateMachine } from '../../assets/scripts/domain/PhotoStateMachine';
import { PhotoState } from '../../assets/scripts/domain/PhotoState';
import { CountdownTimer, ScoreManager } from '../../assets/scripts/domain/ScoreManager';
import { GameConfig } from '../../assets/scripts/domain/GameConfig';
import { VerletRope } from '../../assets/scripts/domain/verlet/VerletRope';

describe('ImpulseCalculator', () => {
  it('returns zero impulse for identical positions', () => {
    expect(calcImpulse({ x: 1, y: 1 }, { x: 1, y: 1 })).toEqual({ x: 0, y: 0 });
  });

  it('scales impulse by magnitude', () => {
    const impulse = calcImpulse({ x: 0, y: 0 }, { x: 3, y: 4 }, 5);
    expect(impulse.x).toBeCloseTo(3);
    expect(impulse.y).toBeCloseTo(4);
  });
});

describe('PhotoStateMachine', () => {
  it('allows floating to hanging transition', () => {
    const sm = new PhotoStateMachine();
    const photo = sm.create(0);
    expect(sm.hang(photo, 'clip-1')).toBe(true);
    expect(photo.state).toBe(PhotoState.Hanging);
    expect(photo.clipId).toBe('clip-1');
  });

  it('rejects invalid transitions', () => {
    const sm = new PhotoStateMachine();
    const photo = sm.create(0);
    expect(sm.transition(photo, PhotoState.Finished)).toBe(false);
  });
});

describe('ScoreManager', () => {
  it('triggers surprise at threshold', () => {
    const sm = new ScoreManager(GameConfig.SURPRISE_PHOTO_COUNT - 1);
    expect(sm.onPhotoBasked()).toBe(true);
    expect(sm.totalBasked).toBe(GameConfig.SURPRISE_PHOTO_COUNT);
  });
});

describe('CountdownTimer', () => {
  it('expires after countdown', () => {
    const timer = new CountdownTimer(0);
    timer.tick();
    expect(timer.isExpired()).toBe(true);
  });
});

describe('VerletRope', () => {
  it('creates segments between anchors', () => {
    const rope = new VerletRope({ x: 0, y: 100 }, { x: 200, y: 100 });
    expect(rope.segmentCount).toBeGreaterThan(0);
    rope.update({ x: 0, y: 100 }, { x: 200, y: 90 }, 0.016);
    const transforms = rope.getSegmentTransforms();
    expect(transforms.length).toBe(rope.segmentCount);
    expect(transforms[0].position.x).toBeGreaterThan(0);
    expect(transforms[0].position.y).toBeLessThan(100);
  });
});
