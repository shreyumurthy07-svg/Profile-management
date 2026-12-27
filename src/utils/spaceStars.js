/** Deterministic Mulberry32 PRNG so starfields stay consistent and unit-testable. */
function createSeededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateStarfield(count, seed = 42) {
  const safeCount = Math.max(0, Math.floor(count));
  const rand = createSeededRandom(seed);
  const stars = [];

  for (let i = 0; i < safeCount; i++) {
    const roll = rand();
    const isBright = roll > 0.94;
    const isMid = roll > 0.72 && !isBright;

    const depth = isBright
      ? 0.8 + rand() * 0.2
      : isMid
        ? 0.45 + rand() * 0.35
        : 0.15 + rand() * 0.3;
    const radius = isBright
      ? 1.5 + rand() * 1.0
      : isMid
        ? 0.9 + rand() * 0.6
        : 0.45 + rand() * 0.45;
    const baseAlpha = isBright
      ? 0.72 + rand() * 0.25
      : isMid
        ? 0.42 + rand() * 0.32
        : 0.18 + rand() * 0.26;
    const tintRoll = rand();
    const tint = tintRoll > 0.68 ? 'blue' : tintRoll > 0.48 ? 'violet' : 'white';

    stars.push({
      x: rand(),
      y: rand(),
      radius,
      depth,
      baseAlpha,
      twinkleSpeed: 0.45 + rand() * 1.15,
      twinklePhase: rand() * Math.PI * 2,
      tint,
    });
  }

  return stars;
}

export function computeStarAlpha(star, elapsedSeconds) {
  const wave = 0.5 + 0.5 * Math.sin(elapsedSeconds * star.twinkleSpeed + star.twinklePhase);
  const factor = 0.62 + 0.38 * wave;
  return Math.min(1, Math.max(0.05, star.baseAlpha * factor));
}

export function computeStarCountForViewport(width, height) {
  const area = Math.max(1, width * height);
  // Roughly 1 star per 5,800 sq px, clamped for crisp density & low CPU overhead
  return Math.min(340, Math.max(90, Math.round(area / 5800)));
}

export function createShootingStar(width, height, rand = Math.random) {
  const startX = width * (0.15 + rand() * 0.7);
  const startY = height * (0.04 + rand() * 0.32);
  const speed = 380 + rand() * 200;
  const angle = (22 + rand() * 14) * (Math.PI / 180);
  return {
    x: startX,
    y: startY,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    length: 85 + rand() * 55,
    life: 0,
    maxLife: 0.9 + rand() * 0.45,
  };
}

export function advanceShootingStar(streak, dtSeconds) {
  const nextLife = streak.life + Math.max(0, dtSeconds);
  if (nextLife >= streak.maxLife) {
    return null;
  }
  return {
    ...streak,
    x: streak.x + streak.vx * dtSeconds,
    y: streak.y + streak.vy * dtSeconds,
    life: nextLife,
  };
}
