/**
 * Renders twinkling night sky stars and real drifting winter snowfall
 * strictly inside the cabin's frosted window opening.
 */

export function initWindowAtmosphere(starsContainer, canvas) {
  populateWindowStars(starsContainer);
  return startWindowSnowfall(canvas);
}

function populateWindowStars(container) {
  if (!container) return;
  container.innerHTML = '';

  const starCount = 28;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < starCount; i++) {
    const star = document.createElement('span');
    star.className = 'window-star';

    const size = (1.1 + Math.random() * 1.8).toFixed(1);
    const left = (Math.random() * 100).toFixed(2);
    const top = (Math.random() * 68).toFixed(2);
    const dur = (2.6 + Math.random() * 3.8).toFixed(2);
    const delay = (-Math.random() * 5).toFixed(2);
    const minO = (0.2 + Math.random() * 0.25).toFixed(2);
    const maxO = (0.72 + Math.random() * 0.28).toFixed(2);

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

function startWindowSnowfall(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;

  const flakes = [];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(120, rect.width || 240);
    height = Math.max(120, rect.height || 240);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createParticles() {
    flakes.length = 0;
    const flakeCount = 46;
    for (let i = 0; i < flakeCount; i++) {
      const depth = Math.random();
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + depth * 2.2,
        vy: 0.42 + depth * 0.85,
        vx: -0.22 + (Math.random() - 0.5) * 0.25,
        swayAmp: 0.25 + depth * 0.45,
        swayFreq: 0.012 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.35 + depth * 0.55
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

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;
      }

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(238, 247, 255, ${f.opacity.toFixed(2)})`;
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
