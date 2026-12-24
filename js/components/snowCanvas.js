/**
 * Renders twinkling night sky stars and a soft multi-depth snowfall
 * mixed with warm golden dust motes on an HTML5 canvas.
 */

export function initSkyAtmosphere(starsContainer, canvas) {
  populateStars(starsContainer);
  return startSnowfall(canvas);
}

function populateStars(container) {
  if (!container) return;
  container.innerHTML = '';

  const starCount = 72;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < starCount; i++) {
    const star = document.createElement('span');
    star.className = 'bg-star';

    const size = (1 + Math.random() * 2.1).toFixed(1);
    const left = (Math.random() * 100).toFixed(2);
    const top = (Math.random() * 68).toFixed(2);
    const dur = (2.8 + Math.random() * 4.2).toFixed(2);
    const delay = (-Math.random() * 6).toFixed(2);
    const minO = (0.14 + Math.random() * 0.2).toFixed(2);
    const maxO = (0.65 + Math.random() * 0.35).toFixed(2);

    star.style.cssText = `
      left: ${left}%;
      top: ${top}%;
      width: ${size}px;
      height: ${size}px;
      --dur: ${dur}s;
      --delay: ${delay}s;
      --min-o: ${minO};
      --max-o: ${maxO};
    `;
    fragment.appendChild(star);
  }

  container.appendChild(fragment);
}

function startSnowfall(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;

  const flakes = [];
  const embers = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createParticles() {
    flakes.length = 0;
    embers.length = 0;

    const flakeCount = Math.min(95, Math.max(45, Math.floor((width * height) / 17000)));
    for (let i = 0; i < flakeCount; i++) {
      const depth = Math.random();
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.1 + depth * 2.6,
        vy: 0.35 + depth * 0.85,
        vx: (Math.random() - 0.5) * 0.25,
        swayAmp: 0.25 + depth * 0.55,
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.25 + depth * 0.52
      });
    }

    // Subtle warm golden magic motes drifting upward near the tree
    for (let i = 0; i < 18; i++) {
      embers.push({
        x: width * (0.28 + Math.random() * 0.44),
        y: height * (0.25 + Math.random() * 0.65),
        r: 1 + Math.random() * 1.8,
        vy: -(0.12 + Math.random() * 0.24),
        phase: Math.random() * Math.PI * 2,
        opacity: 0.15 + Math.random() * 0.35
      });
    }
  }

  let tick = 0;
  function drawFrame() {
    ctx.clearRect(0, 0, width, height);
    tick += 1;

    for (const f of flakes) {
      if (!reducedMotion) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp;

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;
      }

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(236, 245, 255, ${f.opacity.toFixed(2)})`;
      ctx.fill();
    }

    for (const e of embers) {
      if (!reducedMotion) {
        e.y += e.vy;
        e.x += Math.sin(tick * 0.015 + e.phase) * 0.25;
        if (e.y < height * 0.12) {
          e.y = height * 0.86;
          e.x = width * (0.3 + Math.random() * 0.4);
        }
      }

      const pulse = 0.6 + 0.4 * Math.sin(tick * 0.03 + e.phase);
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(248, 216, 138, ${(e.opacity * pulse).toFixed(2)})`;
      ctx.fill();
    }

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  }

  resize();
  createParticles();
  drawFrame();

  const onResize = () => {
    resize();
    createParticles();
    if (reducedMotion) drawFrame();
  };

  window.addEventListener('resize', onResize);

  return () => {
    window.removeEventListener('resize', onResize);
    if (rafId !== null) window.cancelAnimationFrame(rafId);
  };
}
