import {
  advanceShootingStar,
  computeStarAlpha,
  computeStarCountForViewport,
  createShootingStar,
  generateStarfield,
} from '../utils/spaceStars.js';

const DARK_TINTS = {
  white: '248, 250, 252',
  blue: '147, 197, 253',
  violet: '196, 181, 253',
};

const LIGHT_TINTS = {
  white: '100, 116, 139',
  blue: '59, 130, 246',
  violet: '99, 102, 241',
};

export function initStarfield(canvas, initialTheme = 'dark') {
  if (!canvas) return { setTheme() {} };
  const ctx = canvas.getContext('2d');
  if (!ctx) return { setTheme() {} };

  const backdropCanvas = document.createElement('canvas');
  const backdropCtx = backdropCanvas.getContext('2d');

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let currentTheme = initialTheme;
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let stars = [];
  let shootingStar = null;
  let nextShootAt = 5.5;
  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;
  let pointerX = 0;
  let pointerY = 0;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let cachedBackdropTheme = null;

  const buildBackdrop = (isDark) => {
    if (!backdropCtx) return;
    backdropCanvas.width = Math.max(1, width);
    backdropCanvas.height = Math.max(1, height);

    if (isDark) {
      const sky = backdropCtx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#04060D');
      sky.addColorStop(0.55, '#070B16');
      sky.addColorStop(1, '#050811');
      backdropCtx.fillStyle = sky;
      backdropCtx.fillRect(0, 0, width, height);

      const nebulaA = backdropCtx.createRadialGradient(
        width * 0.74,
        height * 0.34,
        20,
        width * 0.74,
        height * 0.34,
        Math.max(width, height) * 0.48
      );
      nebulaA.addColorStop(0, 'rgba(98, 128, 255, 0.16)');
      nebulaA.addColorStop(0.45, 'rgba(72, 86, 175, 0.07)');
      nebulaA.addColorStop(1, 'rgba(0, 0, 0, 0)');
      backdropCtx.fillStyle = nebulaA;
      backdropCtx.fillRect(0, 0, width, height);

      const nebulaB = backdropCtx.createRadialGradient(
        width * 0.2,
        height * 0.76,
        20,
        width * 0.2,
        height * 0.76,
        Math.max(width, height) * 0.42
      );
      nebulaB.addColorStop(0, 'rgba(130, 110, 245, 0.10)');
      nebulaB.addColorStop(0.5, 'rgba(56, 102, 180, 0.04)');
      nebulaB.addColorStop(1, 'rgba(0, 0, 0, 0)');
      backdropCtx.fillStyle = nebulaB;
      backdropCtx.fillRect(0, 0, width, height);
    } else {
      const sky = backdropCtx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#F6F8FD');
      sky.addColorStop(0.5, '#F1F5FC');
      sky.addColorStop(1, '#EEF2FA');
      backdropCtx.fillStyle = sky;
      backdropCtx.fillRect(0, 0, width, height);

      const mist = backdropCtx.createRadialGradient(
        width * 0.74,
        height * 0.34,
        20,
        width * 0.74,
        height * 0.34,
        Math.max(width, height) * 0.46
      );
      mist.addColorStop(0, 'rgba(79, 70, 229, 0.07)');
      mist.addColorStop(1, 'rgba(255, 255, 255, 0)');
      backdropCtx.fillStyle = mist;
      backdropCtx.fillRect(0, 0, width, height);
    }

    cachedBackdropTheme = isDark ? 'dark' : 'light';
  };

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = generateStarfield(computeStarCountForViewport(width, height), 2027);
    buildBackdrop(currentTheme === 'dark');
  };

  const renderFrame = (timeSeconds) => {
    const isDark = currentTheme === 'dark';
    if (cachedBackdropTheme !== currentTheme) {
      buildBackdrop(isDark);
    }

    ctx.drawImage(backdropCanvas, 0, 0, width, height);

    const tints = isDark ? DARK_TINTS : LIGHT_TINTS;

    for (const star of stars) {
      const parallaxX = pointerX * star.depth * 18;
      const parallaxY = pointerY * star.depth * 14;
      const sx = (star.x * width + parallaxX + width) % width;
      const sy = (star.y * height + parallaxY + height) % height;
      const alpha = computeStarAlpha(star, timeSeconds) * (isDark ? 1 : 0.25);
      const rgb = tints[star.tint];

      if (isDark && star.radius > 1.45) {
        ctx.fillStyle = `rgba(${rgb}, ${alpha * 0.16})`;
        ctx.beginPath();
        ctx.arc(sx, sy, star.radius * 3.1, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(sx, sy, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (isDark && shootingStar) {
      const lifeRatio = shootingStar.life / shootingStar.maxLife;
      const fade = Math.sin(lifeRatio * Math.PI);
      const norm = Math.hypot(shootingStar.vx, shootingStar.vy) || 1;
      const tailX = shootingStar.x - (shootingStar.vx / norm) * shootingStar.length;
      const tailY = shootingStar.y - (shootingStar.vy / norm) * shootingStar.length;

      const grad = ctx.createLinearGradient(
        shootingStar.x,
        shootingStar.y,
        tailX,
        tailY
      );
      grad.addColorStop(0, `rgba(224, 242, 254, ${0.88 * fade})`);
      grad.addColorStop(0.35, `rgba(147, 197, 253, ${0.42 * fade})`);
      grad.addColorStop(1, 'rgba(147, 197, 253, 0)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(shootingStar.x, shootingStar.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
    }
  };

  const tick = (now) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    elapsed += dt;

    pointerX += (targetPointerX - pointerX) * 0.05;
    pointerY += (targetPointerY - pointerY) * 0.05;

    if (currentTheme === 'dark') {
      if (shootingStar) {
        shootingStar = advanceShootingStar(shootingStar, dt);
      } else if (elapsed >= nextShootAt) {
        shootingStar = createShootingStar(width, height);
        nextShootAt = elapsed + 7.5 + Math.random() * 5;
      }
    } else {
      shootingStar = null;
    }

    renderFrame(elapsed);
    rafId = window.requestAnimationFrame(tick);
  };

  const handleMouseMove = (event) => {
    targetPointerX = (event.clientX / Math.max(1, width) - 0.5) * 2;
    targetPointerY = (event.clientY / Math.max(1, height) - 0.5) * 2;
  };

  const handleVisibilityChange = () => {
    if (document.hidden) {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else if (!prefersReducedMotion && !rafId) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  };

  resize();
  renderFrame(0);

  if (!prefersReducedMotion) {
    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  window.addEventListener('resize', resize);

  return {
    setTheme(nextTheme) {
      currentTheme = nextTheme === 'light' ? 'light' : 'dark';
      buildBackdrop(currentTheme === 'dark');
      renderFrame(elapsed);
    },
    destroy() {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    },
  };
}
