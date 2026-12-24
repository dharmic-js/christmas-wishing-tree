import * as THREE from 'three';

/**
 * Generates high-detail procedural CanvasTextures (albedo, bump, roughness, and glow sprites)
 * so every surface in the 3D winter cabin reads as warm wood, woven textile, river stone,
 * or glowing light under physically-based lighting.
 */

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, isColor = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createLogWallTextures(repeatX = 2.5, repeatY = 2) {
  const size = 512;
  const { canvas: mapC, ctx: m } = makeCanvas(size, size);
  const { canvas: bumpC, ctx: b } = makeCanvas(size, size);

  const plankH = size / 4;
  const tones = ['#5a341f', '#663c24', '#4f2c1a', '#5f3721'];

  for (let row = 0; row < 4; row++) {
    const y0 = row * plankH;

    // Cylindrical log shading across each timber log
    const logGrad = m.createLinearGradient(0, y0, 0, y0 + plankH);
    logGrad.addColorStop(0, '#2c170c');
    logGrad.addColorStop(0.18, tones[row % tones.length]);
    logGrad.addColorStop(0.55, '#6f4228');
    logGrad.addColorStop(0.88, tones[(row + 1) % tones.length]);
    logGrad.addColorStop(1, '#241108');
    m.fillStyle = logGrad;
    m.fillRect(0, y0, size, plankH);

    // Bump height: bright rounded middle, dark chinking seam at edges
    const bGrad = b.createLinearGradient(0, y0, 0, y0 + plankH);
    bGrad.addColorStop(0, '#181818');
    bGrad.addColorStop(0.12, '#888888');
    bGrad.addColorStop(0.5, '#e8e8e8');
    bGrad.addColorStop(0.88, '#888888');
    bGrad.addColorStop(1, '#181818');
    b.fillStyle = bGrad;
    b.fillRect(0, y0, size, plankH);

    // Fine wood grain fibers
    for (let i = 0; i < 42; i++) {
      const gy = y0 + 8 + ((i * 29 + row * 17) % (plankH - 16));
      m.strokeStyle = i % 3 === 0 ? 'rgba(34, 16, 8, 0.24)' : 'rgba(155, 98, 56, 0.14)';
      m.lineWidth = 1 + (i % 2);
      m.beginPath();
      m.moveTo(0, gy);
      m.bezierCurveTo(size * 0.3, gy + Math.sin(i) * 4, size * 0.7, gy - Math.cos(i) * 4, size, gy);
      m.stroke();

      b.strokeStyle = 'rgba(0, 0, 0, 0.12)';
      b.lineWidth = 1;
      b.beginPath();
      b.moveTo(0, gy);
      b.lineTo(size, gy);
      b.stroke();
    }

    // Occasional organic timber knot
    const kx = ((row * 167 + 90) % (size - 80)) + 40;
    const ky = y0 + plankH * 0.5;
    m.fillStyle = 'rgba(38, 18, 9, 0.38)';
    m.beginPath();
    m.ellipse(kx, ky, 15, 7, 0.08, 0, Math.PI * 2);
    m.fill();
  }

  return {
    map: finalizeTexture(mapC, { repeatX, repeatY, isColor: true }),
    bumpMap: finalizeTexture(bumpC, { repeatX, repeatY, isColor: false })
  };
}

export function createFloorboardTextures(repeatX = 4, repeatY = 3.5) {
  const size = 512;
  const { canvas: mapC, ctx: m } = makeCanvas(size, size);
  const { canvas: roughC, ctx: r } = makeCanvas(size, size);

  const planks = 6;
  const pw = size / planks;

  m.fillStyle = '#3b2113';
  m.fillRect(0, 0, size, size);
  r.fillStyle = '#8a8a8a';
  r.fillRect(0, 0, size, size);

  const shades = ['#4d2b18', '#422313', '#56311c', '#482716', '#512d1a', '#3f2112'];

  for (let col = 0; col < planks; col++) {
    const x0 = col * pw;
    m.fillStyle = shades[col % shades.length];
    m.fillRect(x0 + 1, 0, pw - 2, size);

    // Subtle varnish sheen difference per board
    const roughVal = 110 + ((col * 23) % 48);
    r.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
    r.fillRect(x0 + 2, 0, pw - 4, size);

    // Longitudinal grain streaks
    for (let i = 0; i < 28; i++) {
      const gx = x0 + 4 + ((i * 19 + col * 11) % (pw - 8));
      m.strokeStyle = i % 2 === 0 ? 'rgba(22, 10, 5, 0.25)' : 'rgba(135, 82, 46, 0.14)';
      m.lineWidth = 1.1;
      m.beginPath();
      m.moveTo(gx, 0);
      m.bezierCurveTo(gx + Math.sin(i) * 3, size * 0.35, gx - Math.cos(i) * 3, size * 0.7, gx, size);
      m.stroke();
    }

    // Cross-board seam staggered per column
    const seamY = (col * 173 + 95) % size;
    m.fillStyle = '#1e0e07';
    m.fillRect(x0, seamY, pw, 2.5);
    r.fillStyle = '#e5e5e5';
    r.fillRect(x0, seamY, pw, 3);
  }

  return {
    map: finalizeTexture(mapC, { repeatX, repeatY, isColor: true }),
    roughnessMap: finalizeTexture(roughC, { repeatX, repeatY, isColor: false }),
    bumpMap: finalizeTexture(roughC, { repeatX, repeatY, isColor: false })
  };
}

export function createFabricTextures(baseHex = '#2e5140', repeat = 5) {
  const size = 256;
  const { canvas: mapC, ctx: m } = makeCanvas(size, size);
  const { canvas: bumpC, ctx: b } = makeCanvas(size, size);

  m.fillStyle = baseHex;
  m.fillRect(0, 0, size, size);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, size, size);

  // Fine woven bouclé / chenille crosshatch
  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const alt = ((x + y) / 4) % 2 === 0;
      m.fillStyle = alt ? 'rgba(255, 255, 255, 0.055)' : 'rgba(0, 0, 0, 0.09)';
      m.fillRect(x, y, 3, 2);

      b.fillStyle = alt ? '#b8b8b8' : '#585858';
      b.fillRect(x, y, 2, 2);
    }
  }

  return {
    map: finalizeTexture(mapC, { repeatX: repeat, repeatY: repeat, isColor: true }),
    bumpMap: finalizeTexture(bumpC, { repeatX: repeat, repeatY: repeat, isColor: false })
  };
}

export function createTartanTexture(repeat = 2) {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);

  ctx.fillStyle = '#8b1f2e';
  ctx.fillRect(0, 0, size, size);

  // Forest green bands
  ctx.fillStyle = 'rgba(20, 74, 51, 0.72)';
  ctx.fillRect(42, 0, 44, size);
  ctx.fillRect(170, 0, 44, size);
  ctx.fillRect(0, 42, size, 44);
  ctx.fillRect(0, 170, size, 44);

  // Dark charcoal crossing lines
  ctx.fillStyle = 'rgba(18, 12, 12, 0.42)';
  for (const pos of [20, 132, 240]) {
    ctx.fillRect(pos, 0, 8, size);
    ctx.fillRect(0, pos, size, 8);
  }

  // Champagne-gold accent pinstripes
  ctx.fillStyle = 'rgba(244, 206, 120, 0.75)';
  for (const pos of [62, 190]) {
    ctx.fillRect(pos, 0, 3, size);
    ctx.fillRect(0, pos, size, 3);
  }

  return finalizeTexture(canvas, { repeatX: repeat, repeatY: repeat, isColor: true });
}

export function createBraidedRugTexture() {
  const size = 512;
  const { canvas: mapC, ctx: m } = makeCanvas(size, size);
  const { canvas: bumpC, ctx: b } = makeCanvas(size, size);

  const cx = size / 2;
  const cy = size / 2;

  m.fillStyle = '#3f0e15';
  m.fillRect(0, 0, size, size);
  b.fillStyle = '#606060';
  b.fillRect(0, 0, size, size);

  const rings = [
    '#6e1a26',
    '#872332',
    '#1c523c',
    '#c79a4e',
    '#6e1a26',
    '#e4d3b3',
    '#205c43',
    '#8b2232',
    '#52131b'
  ];

  const maxR = size * 0.49;
  for (let i = 0; i < rings.length; i++) {
    const r = maxR * (1 - i / rings.length);
    m.fillStyle = rings[i];
    m.beginPath();
    m.arc(cx, cy, r, 0, Math.PI * 2);
    m.fill();

    m.strokeStyle = 'rgba(255, 242, 214, 0.16)';
    m.lineWidth = 2;
    m.setLineDash([7, 5]);
    m.stroke();
    m.setLineDash([]);

    b.strokeStyle = i % 2 === 0 ? '#d8d8d8' : '#707070';
    b.lineWidth = 10;
    b.beginPath();
    b.arc(cx, cy, r - 6, 0, Math.PI * 2);
    b.stroke();
  }

  return {
    map: finalizeTexture(mapC, { repeatX: 1, repeatY: 1, isColor: true }),
    bumpMap: finalizeTexture(bumpC, { repeatX: 1, repeatY: 1, isColor: false })
  };
}

export function createStoneTexture(baseHex = '#5d534c') {
  const size = 256;
  const { canvas: mapC, ctx: m } = makeCanvas(size, size);
  const { canvas: bumpC, ctx: b } = makeCanvas(size, size);

  m.fillStyle = baseHex;
  m.fillRect(0, 0, size, size);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    const x = (i * 73) % size;
    const y = (i * 137) % size;
    const r = 1.5 + (i % 5);
    const light = i % 2 === 0;
    m.fillStyle = light ? 'rgba(235, 224, 210, 0.08)' : 'rgba(18, 14, 12, 0.14)';
    m.beginPath();
    m.arc(x, y, r, 0, Math.PI * 2);
    m.fill();

    b.fillStyle = light ? 'rgba(240, 240, 240, 0.25)' : 'rgba(30, 30, 30, 0.25)';
    b.beginPath();
    b.arc(x, y, r, 0, Math.PI * 2);
    b.fill();
  }

  return {
    map: finalizeTexture(mapC, { repeatX: 1, repeatY: 1, isColor: true }),
    bumpMap: finalizeTexture(bumpC, { repeatX: 1, repeatY: 1, isColor: false })
  };
}

export function createWrappingTexture(wrapStyle, boxColor) {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);

  ctx.fillStyle = boxColor;
  ctx.fillRect(0, 0, size, size);

  if (wrapStyle === 'stripes') {
    ctx.strokeStyle = 'rgba(255, 244, 214, 0.25)';
    ctx.lineWidth = 14;
    for (let x = -size; x < size * 2; x += 42) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + size, size);
      ctx.stroke();
    }
  } else if (wrapStyle === 'candy') {
    ctx.strokeStyle = 'rgba(196, 40, 56, 0.65)';
    ctx.lineWidth = 18;
    for (let x = -size; x < size * 2; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + size, size);
      ctx.stroke();
    }
  } else if (wrapStyle === 'dots') {
    ctx.fillStyle = 'rgba(255, 245, 214, 0.42)';
    for (let y = 20; y < size; y += 38) {
      for (let x = 20; x < size; x += 38) {
        ctx.beginPath();
        ctx.arc(x + ((y / 38) % 2 === 0 ? 0 : 19), y, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (wrapStyle === 'stars') {
    ctx.fillStyle = 'rgba(255, 234, 170, 0.6)';
    for (let y = 28; y < size; y += 54) {
      for (let x = 28; x < size; x += 54) {
        const ox = x + ((y / 54) % 2 === 0 ? 0 : 24);
        ctx.beginPath();
        ctx.moveTo(ox, y - 10);
        ctx.lineTo(ox + 3, y - 3);
        ctx.lineTo(ox + 10, y);
        ctx.lineTo(ox + 3, y + 3);
        ctx.lineTo(ox, y + 10);
        ctx.lineTo(ox - 3, y + 3);
        ctx.lineTo(ox - 10, y);
        ctx.lineTo(ox - 3, y - 3);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else if (wrapStyle === 'twine') {
    // Natural kraft fiber flecks
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(70, 42, 22, 0.14)' : 'rgba(245, 226, 198, 0.12)';
      ctx.fillRect((i * 59) % size, (i * 97) % size, 4, 1.5);
    }
  } else {
    // Subtle satin fabric sheen lines
    for (let y = 0; y < size; y += 6) {
      ctx.fillStyle = y % 12 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(0, y, size, 3);
    }
  }

  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1, isColor: true });
}

export function createGlowSpriteTexture(innerColor = '#fff6d0', outerColor = '#ff9d2e') {
  const size = 128;
  const { canvas, ctx } = makeCanvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.28, outerColor);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
