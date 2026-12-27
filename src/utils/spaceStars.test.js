import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceShootingStar,
  computeStarAlpha,
  computeStarCountForViewport,
  createShootingStar,
  generateStarfield,
} from './spaceStars.js';

test('generateStarfield is deterministic for the same seed and respects bounds', () => {
  const a = generateStarfield(50, 123);
  const b = generateStarfield(50, 123);
  assert.equal(a.length, 50);
  assert.deepEqual(a, b);
  for (const star of a) {
    assert.ok(star.x >= 0 && star.x <= 1);
    assert.ok(star.y >= 0 && star.y <= 1);
    assert.ok(star.radius > 0);
    assert.ok(star.baseAlpha >= 0.15 && star.baseAlpha <= 1);
  }
});

test('computeStarAlpha stays clamped within visible bounds across time', () => {
  const [star] = generateStarfield(1, 7);
  for (let t = 0; t < 10; t += 0.5) {
    const alpha = computeStarAlpha(star, t);
    assert.ok(alpha >= 0.05 && alpha <= 1);
  }
});

test('computeStarCountForViewport scales reasonably across mobile and desktop', () => {
  const mobileCount = computeStarCountForViewport(390, 844);
  const desktopCount = computeStarCountForViewport(1440, 900);
  const hugeCount = computeStarCountForViewport(5000, 3000);
  assert.ok(mobileCount >= 90 && mobileCount <= desktopCount);
  assert.equal(hugeCount, 340);
});

test('shooting star advances smoothly and expires cleanly after maxLife', () => {
  const streak = createShootingStar(1440, 900, () => 0.5);
  const stepped = advanceShootingStar(streak, 0.2);
  assert.ok(stepped !== null);
  assert.ok(stepped.x > streak.x);
  assert.ok(stepped.y > streak.y);
  assert.equal(advanceShootingStar(streak, 10), null);
});
