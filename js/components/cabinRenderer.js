import { createDecoratedTreeGroup } from './treeRenderer.js';
import { buildWrappedGiftArt } from './giftArt.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}, children = []) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (val !== undefined && val !== null) {
      el.setAttribute(key, String(val));
    }
  }
  for (const child of children) {
    if (child) el.appendChild(child);
  }
  return el;
}

function createCabinDefs() {
  const defs = svgEl('defs');

  // Mask cutting out the snowy window transparently so the live snow canvas shines through
  const windowMask = svgEl('mask', { id: 'cabin-window-mask' }, [
    svgEl('rect', { x: 0, y: 0, width: 1100, height: 540, fill: '#ffffff' }),
    svgEl('rect', { x: 74, y: 104, width: 224, height: 216, rx: 4, fill: '#000000' })
  ]);

  const wallGrad = svgEl('linearGradient', { id: 'cabin-wall-grad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#2b1911' }),
    svgEl('stop', { offset: '55%', 'stop-color': '#3e2316' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#4d2b1a' })
  ]);

  const floorGrad = svgEl('linearGradient', { id: 'cabin-floor-grad', x1: '50%', y1: '0%', x2: '50%', y2: '100%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#3b2115' }),
    svgEl('stop', { offset: '55%', 'stop-color': '#29150c' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#180c07' })
  ]);

  const hearthGlowGrad = svgEl('radialGradient', { id: 'hearth-floor-glow', cx: '50%', cy: '45%', r: '52%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#ffae42', 'stop-opacity': '0.46' }),
    svgEl('stop', { offset: '50%', 'stop-color': '#e06c1f', 'stop-opacity': '0.18' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#e06c1f', 'stop-opacity': '0' })
  ]);

  const lampGlowGrad = svgEl('radialGradient', { id: 'lamp-warm-glow', cx: '50%', cy: '45%', r: '52%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#ffe7a6', 'stop-opacity': '0.52' }),
    svgEl('stop', { offset: '55%', 'stop-color': '#f0aa48', 'stop-opacity': '0.16' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#f0aa48', 'stop-opacity': '0' })
  ]);

  const rugGrad = svgEl('radialGradient', { id: 'hearth-rug-grad', cx: '50%', cy: '48%', r: '55%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#7e222e' }),
    svgEl('stop', { offset: '62%', 'stop-color': '#5d1720' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#3a0e14' })
  ]);

  const couchGrad = svgEl('linearGradient', { id: 'couch-fabric-grad', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#3d6352' }),
    svgEl('stop', { offset: '58%', 'stop-color': '#2b493b' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#1d3228' })
  ]);

  const giftHoverHalo = svgEl('radialGradient', { id: 'gift-hover-halo-grad', cx: '50%', cy: '50%', r: '50%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#ffe8a8', 'stop-opacity': '0.68' }),
    svgEl('stop', { offset: '60%', 'stop-color': '#f5bc54', 'stop-opacity': '0.2' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#f5bc54', 'stop-opacity': '0' })
  ]);

  const fireBoxGlow = svgEl('radialGradient', { id: 'firebox-glow', cx: '50%', cy: '65%', r: '60%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#ffbe55', 'stop-opacity': '0.92' }),
    svgEl('stop', { offset: '55%', 'stop-color': '#d94e1f', 'stop-opacity': '0.52' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#1a0b07', 'stop-opacity': '0' })
  ]);

  defs.append(
    windowMask,
    wallGrad,
    floorGrad,
    hearthGlowGrad,
    lampGlowGrad,
    rugGrad,
    couchGrad,
    giftHoverHalo,
    fireBoxGlow
  );

  return defs;
}

/**
 * Renders the timber walls, log seams, ceiling rafters, and oak floorboards.
 */
function createRoomShell() {
  const g = svgEl('g', { class: 'cabin-shell' });

  // Masked timber wall so the window opening reveals the live snow canvas behind
  const wallGroup = svgEl('g', { mask: 'url(#cabin-window-mask)' });
  wallGroup.appendChild(svgEl('rect', { x: 0, y: 0, width: 1100, height: 540, fill: 'url(#cabin-wall-grad)' }));

  // Horizontal cedar log planks
  for (let y = 52; y < 540; y += 38) {
    wallGroup.appendChild(
      svgEl('line', {
        x1: 0,
        y1: y,
        x2: 1100,
        y2: y,
        stroke: 'rgba(18, 8, 4, 0.48)',
        'stroke-width': 2
      })
    );
    wallGroup.appendChild(
      svgEl('line', {
        x1: 0,
        y1: y + 2,
        x2: 1100,
        y2: y + 2,
        stroke: 'rgba(148, 92, 56, 0.12)',
        'stroke-width': 1.2
      })
    );
  }

  // Timber vertical corner beams
  wallGroup.appendChild(svgEl('rect', { x: 0, y: 0, width: 22, height: 540, fill: '#22120b' }));
  wallGroup.appendChild(svgEl('rect', { x: 1078, y: 0, width: 22, height: 540, fill: '#22120b' }));

  // Ceiling timber beams / rafters
  wallGroup.appendChild(svgEl('rect', { x: 0, y: 0, width: 1100, height: 34, fill: '#1c0f09' }));
  for (const bx of [170, 420, 680, 930]) {
    wallGroup.appendChild(svgEl('rect', { x: bx, y: 0, width: 26, height: 48, rx: 3, fill: '#26140c', stroke: '#140a06', 'stroke-width': 1 }));
  }

  g.appendChild(wallGroup);

  // Baseboard trim
  g.appendChild(svgEl('rect', { x: 0, y: 526, width: 1100, height: 14, fill: '#24130b', stroke: '#150a05', 'stroke-width': 1 }));

  // Warm oak plank floor
  g.appendChild(svgEl('rect', { x: 0, y: 540, width: 1100, height: 220, fill: 'url(#cabin-floor-grad)' }));

  // Perspective floorboard lines
  for (let i = 0; i <= 12; i++) {
    const topX = 40 + i * 88;
    const botX = topX + (topX - 550) * 0.34;
    g.appendChild(
      svgEl('line', {
        x1: topX,
        y1: 540,
        x2: botX,
        y2: 760,
        stroke: 'rgba(15, 7, 4, 0.45)',
        'stroke-width': 1.6
      })
    );
  }
  for (const fy of [578, 622, 672, 724]) {
    g.appendChild(
      svgEl('line', {
        x1: 0,
        y1: fy,
        x2: 1100,
        y2: fy,
        stroke: 'rgba(15, 7, 4, 0.34)',
        'stroke-width': 1.3
      })
    );
  }

  // Warm ambient firelight glow spilling across floor & rug from the fireplace
  g.appendChild(
    svgEl('ellipse', {
      class: 'hearth-floor-glow-el',
      cx: 860,
      cy: 615,
      rx: 320,
      ry: 135,
      fill: 'url(#hearth-floor-glow)'
    })
  );

  // Braided woven hearth rug centering the Christmas tree and gifts
  g.appendChild(
    svgEl('ellipse', {
      cx: 550,
      cy: 656,
      rx: 274,
      ry: 68,
      fill: 'url(#hearth-rug-grad)',
      stroke: '#c99c52',
      'stroke-width': 3.5,
      'stroke-dasharray': '10 5'
    })
  );
  g.appendChild(
    svgEl('ellipse', {
      cx: 550,
      cy: 656,
      rx: 244,
      ry: 56,
      fill: 'none',
      stroke: 'rgba(232, 198, 134, 0.38)',
      'stroke-width': 1.5
    })
  );

  return g;
}

/**
 * Renders the frosty mullioned window frame, snowy outdoor pine silhouettes,
 * frosted glass corners, and window pine garland.
 */
function createCabinWindow() {
  const g = svgEl('g', { class: 'cabin-window' });
  const wx = 74;
  const wy = 104;
  const ww = 224;
  const wh = 216;

  // Clip silhouettes & frost inside window bounds
  const clip = svgEl('clipPath', { id: 'win-inner-clip' }, [
    svgEl('rect', { x: wx, y: wy, width: ww, height: wh, rx: 3 })
  ]);
  g.appendChild(clip);

  const glassContents = svgEl('g', { 'clip-path': 'url(#win-inner-clip)' });

  // Outdoor distant snowy hill + snow-capped pine silhouettes at bottom of window
  glassContents.appendChild(
    svgEl('path', {
      d: `M ${wx - 6} ${wy + 178} Q ${wx + 70} ${wy + 160} ${wx + 145} ${wy + 174} T ${wx + ww + 10} ${wy + 168} L ${wx + ww + 10} ${wy + wh + 6} L ${wx - 6} ${wy + wh + 6} Z`,
      fill: '#d9ebfa',
      opacity: 0.85
    })
  );

  for (const [px, py, ps] of [
    [wx + 34, wy + 176, 1],
    [wx + 78, wy + 182, 0.78],
    [wx + 168, wy + 178, 0.92],
    [wx + 202, wy + 184, 0.72]
  ]) {
    glassContents.appendChild(
      svgEl('polygon', {
        points: `${px},${py - 56 * ps} ${px - 22 * ps},${py} ${px + 22 * ps},${py}`,
        fill: '#0e283b'
      })
    );
    glassContents.appendChild(
      svgEl('polygon', {
        points: `${px},${py - 56 * ps} ${px - 10 * ps},${py - 28 * ps} ${px + 10 * ps},${py - 28 * ps}`,
        fill: 'rgba(225, 242, 255, 0.72)'
      })
    );
  }

  // Subtle frost crystals clinging to pane corners
  glassContents.appendChild(
    svgEl('path', {
      d: `M ${wx} ${wy} L ${wx + 42} ${wy} Q ${wx + 14} ${wy + 14} ${wx} ${wy + 40} Z`,
      fill: 'rgba(225, 244, 255, 0.16)'
    })
  );
  glassContents.appendChild(
    svgEl('path', {
      d: `M ${wx + ww} ${wy} L ${wx + ww - 42} ${wy} Q ${wx + ww - 14} ${wy + 14} ${wx + ww} ${wy + 40} Z`,
      fill: 'rgba(225, 244, 255, 0.16)'
    })
  );
  // Subtle snow ledge on bottom panes
  glassContents.appendChild(
    svgEl('path', {
      d: `M ${wx} ${wy + wh - 10} Q ${wx + 56} ${wy + wh - 17} ${wx + 112} ${wy + wh - 10} Q ${wx + 168} ${wy + wh - 17} ${wx + ww} ${wy + wh - 10} L ${wx + ww} ${wy + wh} L ${wx} ${wy + wh} Z`,
      fill: 'rgba(235, 246, 255, 0.78)'
    })
  );

  g.appendChild(glassContents);

  // Wooden window cross mullions
  g.appendChild(svgEl('rect', { x: wx + ww / 2 - 4, y: wy, width: 8, height: wh, fill: '#4c2c1c' }));
  g.appendChild(svgEl('rect', { x: wx, y: wy + wh / 2 - 4, width: ww, height: 8, fill: '#4c2c1c' }));

  // Outer timber window casing & sill
  g.appendChild(
    svgEl('rect', {
      x: wx - 8,
      y: wy - 8,
      width: ww + 16,
      height: wh + 16,
      rx: 4,
      fill: 'none',
      stroke: '#3a2013',
      'stroke-width': 16
    })
  );
  g.appendChild(
    svgEl('rect', {
      x: wx - 16,
      y: wy + wh + 2,
      width: ww + 32,
      height: 14,
      rx: 3,
      fill: '#512f1d',
      stroke: '#27140b',
      'stroke-width': 1.2
    })
  );

  // Pine swag garland & tiny lights along upper window frame
  g.appendChild(
    svgEl('path', {
      d: `M ${wx - 10} ${wy - 4} Q ${wx + ww / 2} ${wy + 20} ${wx + ww + 10} ${wy - 4}`,
      fill: 'none',
      stroke: '#165239',
      'stroke-width': 11,
      'stroke-linecap': 'round'
    })
  );
  for (const [lx, ly, idx] of [
    [wx + 24, wy + 5, 0],
    [wx + 66, wy + 10, 1],
    [wx + 112, wy + 12, 2],
    [wx + 158, wy + 10, 3],
    [wx + 198, wy + 5, 4]
  ]) {
    g.appendChild(
      svgEl('circle', {
        class: 'fairy-light-glow',
        cx: lx,
        cy: ly,
        r: 3.4,
        fill: '#fff3be',
        style: `--twinkle-dur: ${(2.5 + idx * 0.4).toFixed(1)}s; --twinkle-delay: -${idx * 0.6}s;`
      })
    );
  }

  return g;
}

/**
 * Renders the cozy plush cabin couch with festive pillows, knit throw,
 * and wooden side table with reading lamp & steaming hot cocoa.
 */
function createCouchAndSideTable() {
  const g = svgEl('g', { class: 'cabin-couch-area' });

  // Lamp warm glow behind couch/side table
  g.appendChild(svgEl('circle', { cx: 344, cy: 422, r: 95, fill: 'url(#lamp-warm-glow)' }));

  // Couch shadow on floor
  g.appendChild(svgEl('ellipse', { cx: 175, cy: 586, rx: 152, ry: 18, fill: 'rgba(10, 5, 3, 0.48)' }));

  // Wooden sofa legs
  for (const lx of [50, 294]) {
    g.appendChild(svgEl('rect', { x: lx, y: 556, width: 12, height: 28, rx: 3, fill: '#331b10' }));
  }

  // Couch backrest & rounded frame
  g.appendChild(
    svgEl('rect', {
      x: 34,
      y: 412,
      width: 284,
      height: 112,
      rx: 26,
      fill: 'url(#couch-fabric-grad)',
      stroke: '#16271f',
      'stroke-width': 1.5
    })
  );

  // Back cushion seam
  g.appendChild(svgEl('line', { x1: 176, y1: 424, x2: 176, y2: 500, stroke: 'rgba(12, 24, 18, 0.42)', 'stroke-width': 2 }));

  // Plush seat cushions
  g.appendChild(svgEl('rect', { x: 52, y: 492, width: 123, height: 42, rx: 12, fill: '#345848', stroke: '#1d342a', 'stroke-width': 1.2 }));
  g.appendChild(svgEl('rect', { x: 177, y: 492, width: 123, height: 42, rx: 12, fill: '#345848', stroke: '#1d342a', 'stroke-width': 1.2 }));

  // Lower sofa apron
  g.appendChild(svgEl('rect', { x: 40, y: 526, width: 272, height: 34, rx: 8, fill: '#223a2f', stroke: '#15261e', 'stroke-width': 1.2 }));

  // Rolled armrests
  g.appendChild(svgEl('rect', { x: 24, y: 454, width: 38, height: 102, rx: 18, fill: '#2d4d3f', stroke: '#162820', 'stroke-width': 1.3 }));
  g.appendChild(svgEl('rect', { x: 290, y: 454, width: 38, height: 102, rx: 18, fill: '#2d4d3f', stroke: '#162820', 'stroke-width': 1.3 }));

  // Cozy crimson tartan throw pillow (left)
  const p1 = svgEl('g', { transform: 'translate(84, 468) rotate(-11)' });
  p1.appendChild(svgEl('rect', { x: -24, y: -22, width: 48, height: 44, rx: 9, fill: '#9f2334', stroke: '#6d1320', 'stroke-width': 1.3 }));
  p1.appendChild(svgEl('line', { x1: -24, y1: 0, x2: 24, y2: 0, stroke: '#e8bc66', 'stroke-width': 1.8, opacity: 0.65 }));
  p1.appendChild(svgEl('line', { x1: 0, y1: -22, x2: 0, y2: 22, stroke: '#1f5e44', 'stroke-width': 3.5, opacity: 0.65 }));
  g.appendChild(p1);

  // Cream snowflake knit pillow (center-right)
  const p2 = svgEl('g', { transform: 'translate(242, 470) rotate(9)' });
  p2.appendChild(svgEl('rect', { x: -22, y: -20, width: 44, height: 40, rx: 9, fill: '#efe3cf', stroke: '#c7b497', 'stroke-width': 1.2 }));
  p2.appendChild(svgEl('path', { d: 'M 0 -9 L 0 9 M -9 0 L 9 0 M -6 -6 L 6 6 M -6 6 L 6 -6', stroke: '#b53a47', 'stroke-width': 1.8, 'stroke-linecap': 'round' }));
  g.appendChild(p2);

  // Chunky knit cranberry throw blanket draped over right armrest
  g.appendChild(
    svgEl('path', {
      d: 'M 278 462 Q 308 452 325 478 L 325 548 Q 302 558 282 544 Z',
      fill: '#972434',
      stroke: '#6c1420',
      'stroke-width': 1.2
    })
  );
  g.appendChild(
    svgEl('path', {
      d: 'M 284 480 Q 304 486 320 480 M 284 504 Q 304 510 320 504 M 284 528 Q 304 534 320 528',
      fill: 'none',
      stroke: 'rgba(248, 224, 186, 0.36)',
      'stroke-width': 2
    })
  );

  // Round wooden side table beside couch
  g.appendChild(svgEl('ellipse', { cx: 356, cy: 582, rx: 24, ry: 7, fill: 'rgba(10, 5, 3, 0.45)' }));
  g.appendChild(svgEl('rect', { x: 352, y: 506, width: 8, height: 74, fill: '#472819' }));
  g.appendChild(svgEl('ellipse', { cx: 356, cy: 579, rx: 18, ry: 6, fill: '#3a2013' }));
  g.appendChild(svgEl('ellipse', { cx: 356, cy: 505, rx: 32, ry: 9.5, fill: '#643a24', stroke: '#331c10', 'stroke-width': 1.4 }));

  // Warm table lamp on side table
  g.appendChild(svgEl('path', { d: 'M 337 498 L 349 498 L 346 472 L 340 472 Z', fill: '#c89646' }));
  g.appendChild(svgEl('polygon', { points: '327,472 359,472 353,444 333,444', fill: '#f6dfb2', stroke: '#c7974a', 'stroke-width': 1.2 }));

  // Steaming hot cocoa mug on side table (interactive subtle steam click easter egg)
  const cocoaGroup = svgEl('g', { class: 'cocoa-mug', transform: 'translate(371, 496)' });
  cocoaGroup.appendChild(svgEl('path', { d: 'M 6 -6 C 11 -6 11 2 6 2', fill: 'none', stroke: '#f5ecdd', 'stroke-width': 2.2 }));
  cocoaGroup.appendChild(svgEl('rect', { x: -6, y: -9, width: 13, height: 13, rx: 2.5, fill: '#f5ecdd', stroke: '#cbbda7', 'stroke-width': 0.9 }));
  cocoaGroup.appendChild(svgEl('ellipse', { cx: 0.5, cy: -9, rx: 5.8, ry: 2, fill: '#572d19' }));
  cocoaGroup.appendChild(
    svgEl('path', {
      class: 'cocoa-steam',
      d: 'M -1.5 -14 Q -4 -19 -1 -24 M 2.5 -14 Q 5 -19 2 -24',
      fill: 'none',
      stroke: 'rgba(255, 245, 228, 0.6)',
      'stroke-width': 1.4,
      'stroke-linecap': 'round'
    })
  );
  g.appendChild(cocoaGroup);

  return g;
}

/**
 * Renders the stacked river-stone fireplace, oak mantel with candles & stockings,
 * crackling animated flames, burning logs, and wicker firewood basket.
 */
function createFireplace() {
  const g = svgEl('g', { class: 'cabin-fireplace' });

  // Chimney breast extending to ceiling
  g.appendChild(
    svgEl('polygon', {
      points: '816,0 1030,0 1044,344 802,344',
      fill: '#473d38',
      stroke: '#26201d',
      'stroke-width': 2
    })
  );

  // Hearth surround base
  g.appendChild(
    svgEl('rect', {
      x: 782,
      y: 344,
      width: 282,
      height: 224,
      rx: 6,
      fill: '#4f453f',
      stroke: '#241e1b',
      'stroke-width': 2
    })
  );

  // Individual sculpted river stones on chimney & surround
  const stones = [
    [828, 32, 46, 28, '#5b504a'],
    [880, 26, 56, 32, '#4c423d'],
    [942, 30, 52, 28, '#62564f'],
    [822, 68, 54, 30, '#4f453f'],
    [882, 66, 48, 32, '#645851'],
    [936, 68, 62, 30, '#544a44'],
    [816, 106, 62, 32, '#5e534c'],
    [884, 106, 56, 32, '#4a413c'],
    [946, 108, 58, 30, '#62564f'],
    [814, 146, 52, 32, '#4c423d'],
    [872, 146, 64, 32, '#5f544d'],
    [942, 146, 64, 32, '#4f453f'],
    [810, 186, 60, 34, '#635750'],
    [876, 186, 54, 34, '#4d433e'],
    [936, 186, 72, 34, '#5a4f49'],
    [808, 228, 58, 34, '#504640'],
    [872, 228, 66, 34, '#62564f'],
    [944, 228, 68, 34, '#4b413c'],
    [804, 272, 66, 34, '#5c514a'],
    [876, 272, 58, 34, '#4d433e'],
    [940, 272, 74, 34, '#61554e'],
    // Left & right hearth piers beside firebox
    [790, 374, 48, 36, '#5f544d'],
    [790, 416, 46, 38, '#4e443e'],
    [790, 460, 48, 38, '#635750'],
    [790, 504, 48, 42, '#4a413c'],
    [1008, 374, 48, 36, '#5b504a'],
    [1010, 416, 46, 38, '#4d433e'],
    [1008, 460, 48, 38, '#62564f'],
    [1008, 504, 48, 42, '#4a413c']
  ];
  for (const [sx, sy, sw, sh, fill] of stones) {
    g.appendChild(
      svgEl('rect', {
        x: sx,
        y: sy,
        width: sw,
        height: sh,
        rx: 9,
        fill,
        stroke: '#2c2521',
        'stroke-width': 1.5
      })
    );
  }

  // Stone hearth slab on floor
  g.appendChild(
    svgEl('rect', {
      x: 764,
      y: 556,
      width: 316,
      height: 26,
      rx: 4,
      fill: '#5b514b',
      stroke: '#251f1c',
      'stroke-width': 1.6
    })
  );

  // Dark arched firebox
  g.appendChild(
    svgEl('path', {
      d: 'M 846 556 L 846 426 Q 923 392 1000 426 L 1000 556 Z',
      fill: '#140906',
      stroke: '#2e2420',
      'stroke-width': 3
    })
  );
  g.appendChild(
    svgEl('ellipse', {
      cx: 923,
      cy: 500,
      rx: 74,
      ry: 58,
      fill: 'url(#firebox-glow)'
    })
  );

  // Glowing split firewood logs inside hearth
  g.appendChild(svgEl('rect', { x: 874, y: 526, width: 92, height: 18, rx: 7, fill: '#4c2817', transform: 'rotate(-6 920 535)' }));
  g.appendChild(svgEl('rect', { x: 882, y: 530, width: 84, height: 16, rx: 6, fill: '#371b0e', transform: 'rotate(7 924 538)' }));
  g.appendChild(svgEl('ellipse', { cx: 924, cy: 544, rx: 46, ry: 7, fill: '#ff7a29', opacity: 0.65 }));

  // Crackling animated flames
  const flames = svgEl('g', { class: 'hearth-flames', role: 'button', tabindex: '0', 'aria-label': 'Crackling fireplace' });
  flames.appendChild(
    svgEl('path', {
      class: 'flame-outer',
      d: 'M 892 536 C 884 496 906 468 923 442 C 940 468 962 496 954 536 Z',
      fill: '#f25c19'
    })
  );
  flames.appendChild(
    svgEl('path', {
      class: 'flame-mid',
      d: 'M 902 536 C 896 504 912 480 924 460 C 936 480 950 504 944 536 Z',
      fill: '#ff9d2e'
    })
  );
  flames.appendChild(
    svgEl('path', {
      class: 'flame-core',
      d: 'M 912 536 C 908 514 916 496 924 484 C 932 496 940 514 934 536 Z',
      fill: '#ffe999'
    })
  );
  // Side tongues
  flames.appendChild(
    svgEl('path', {
      class: 'flame-side',
      d: 'M 880 534 C 875 512 886 496 894 484 C 900 498 906 514 900 534 Z',
      fill: '#ff7c24'
    })
  );
  flames.appendChild(
    svgEl('path', {
      class: 'flame-side',
      d: 'M 946 534 C 942 514 948 498 956 486 C 964 498 972 514 966 534 Z',
      fill: '#ff7c24'
    })
  );
  g.appendChild(flames);

  // Heavy rustic oak mantel shelf
  g.appendChild(
    svgEl('rect', {
      x: 766,
      y: 334,
      width: 314,
      height: 26,
      rx: 4,
      fill: '#5c3621',
      stroke: '#29150b',
      'stroke-width': 1.6
    })
  );

  // Pine mantel garland & pillar candles
  g.appendChild(
    svgEl('path', {
      d: 'M 782 336 Q 852 346 923 336 Q 994 346 1064 336',
      fill: 'none',
      stroke: '#165239',
      'stroke-width': 10,
      'stroke-linecap': 'round'
    })
  );
  for (const [cx, cy, h] of [
    [814, 334, 34],
    [834, 334, 24],
    [1018, 334, 30]
  ]) {
    g.appendChild(svgEl('rect', { x: cx - 6, y: cy - h, width: 12, height: h, rx: 2, fill: '#f6ebd5', stroke: '#cbbda2', 'stroke-width': 0.9 }));
    g.appendChild(
      svgEl('path', {
        class: 'fairy-light-glow',
        d: `M ${cx} ${cy - h - 10} C ${cx + 3} ${cy - h - 5} ${cx + 3} ${cy - h - 1} ${cx} ${cy - h} C ${cx - 3} ${cy - h - 1} ${cx - 3} ${cy - h - 5} ${cx} ${cy - h - 10} Z`,
        fill: '#ffe182',
        style: '--twinkle-dur: 1.8s; --twinkle-delay: -0.4s;'
      })
    );
  }

  // Cute framed winter cabin print resting on mantel
  g.appendChild(svgEl('rect', { x: 896, y: 282, width: 54, height: 48, rx: 3, fill: '#3f2314', stroke: '#c7974a', 'stroke-width': 1.4 }));
  g.appendChild(svgEl('rect', { x: 902, y: 288, width: 42, height: 36, fill: '#173047' }));
  g.appendChild(svgEl('polygon', { points: '923,294 910,318 936,318', fill: '#e6f2fc' }));

  // 3 knit stockings hanging from mantel
  for (const [sx, color] of [
    [820, '#b52838'],
    [924, '#1b6346'],
    [1028, '#b52838']
  ]) {
    const st = svgEl('g', { transform: `translate(${sx}, 360)` });
    st.appendChild(svgEl('path', { d: 'M -8 4 L 7 4 L 8 24 C 17 26 19 35 12 38 C 4 41 -6 37 -9 29 Z', fill: color, stroke: '#1d0d0d', 'stroke-width': 1 }));
    st.appendChild(svgEl('rect', { x: -10, y: 0, width: 19, height: 7.5, rx: 3, fill: '#f7efe0' }));
    g.appendChild(st);
  }

  // Wicker firewood basket beside hearth
  const basket = svgEl('g', { transform: 'translate(1048, 542)' });
  basket.appendChild(svgEl('ellipse', { cx: -8, cy: -12, rx: 7, ry: 6, fill: '#6b4027', stroke: '#3a2113', 'stroke-width': 1 }));
  basket.appendChild(svgEl('ellipse', { cx: 6, cy: -14, rx: 7, ry: 6, fill: '#7c4c2f', stroke: '#3a2113', 'stroke-width': 1 }));
  basket.appendChild(svgEl('ellipse', { cx: 0, cy: -8, rx: 7, ry: 6, fill: '#5b341e', stroke: '#3a2113', 'stroke-width': 1 }));
  basket.appendChild(svgEl('path', { d: 'M -22 -6 L 22 -6 L 17 24 L -17 24 Z', fill: '#825734', stroke: '#4c301a', 'stroke-width': 1.4 }));
  basket.appendChild(svgEl('line', { x1: -20, y1: 4, x2: 20, y2: 4, stroke: '#4c301a', 'stroke-width': 1.4 }));
  basket.appendChild(lineH(-18, 14, 18, 14));
  g.appendChild(basket);

  return g;
}

function lineH(x1, y1, x2, y2) {
  return svgEl('line', { x1, y1, x2, y2, stroke: '#4c301a', 'stroke-width': 1.4 });
}

/**
 * Renders the full cozy wood cabin winter scene, centered Christmas tree,
 * and interactive wrapped gift boxes underneath the tree.
 */
export function renderCabinScene(svgElement, ornaments, gifts, { onSelectGift, onHoverGift, onLeaveGift, onTriggerHearth }) {
  svgElement.innerHTML = '';
  const giftNodes = new Map();

  svgElement.appendChild(createCabinDefs());
  svgElement.appendChild(createRoomShell());
  svgElement.appendChild(createCabinWindow());
  svgElement.appendChild(createCouchAndSideTable());

  const fireplace = createFireplace();
  const flames = fireplace.querySelector('.hearth-flames');
  if (flames && onTriggerHearth) {
    flames.addEventListener('click', () => onTriggerHearth(flames));
    flames.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onTriggerHearth(flames);
      }
    });
  }
  svgElement.appendChild(fireplace);

  // Centerpiece Christmas tree scaled neatly onto the braided rug
  svgElement.appendChild(createDecoratedTreeGroup(ornaments, 'translate(256, 18) scale(0.84)'));

  // Interactive wrapped gifts nestled underneath the tree
  const giftsLayer = svgEl('g', { class: 'gifts-layer' });

  for (const gift of gifts) {
    const node = svgEl('g', {
      class: 'gift-node',
      transform: `translate(${gift.x}, ${gift.y})`,
      tabindex: '0',
      role: 'button',
      'aria-label': `${gift.name} — Click to unwrap gift`,
      'data-gift-id': gift.id
    });

    // Hover / Focus halo
    node.appendChild(
      svgEl('ellipse', {
        class: 'gift-hover-halo',
        cx: 0,
        cy: -gift.h * 0.45,
        rx: gift.w * 0.82,
        ry: gift.h * 0.78,
        fill: 'url(#gift-hover-halo-grad)'
      })
    );

    // Generous invisible click/tap target
    node.appendChild(
      svgEl('rect', {
        x: -gift.w * 0.6,
        y: -gift.h - 14,
        width: gift.w * 1.2,
        height: gift.h + 22,
        fill: 'transparent'
      })
    );

    node.appendChild(buildWrappedGiftArt(gift, 'cabin'));

    node.addEventListener('click', () => onSelectGift(gift, node));
    node.addEventListener('mouseenter', () => onHoverGift(gift, node));
    node.addEventListener('mouseleave', () => onLeaveGift(gift, node));
    node.addEventListener('focus', () => onHoverGift(gift, node));
    node.addEventListener('blur', () => onLeaveGift(gift, node));
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelectGift(gift, node);
      }
    });

    giftsLayer.appendChild(node);
    giftNodes.set(gift.id, node);
  }

  svgElement.appendChild(giftsLayer);
  return giftNodes;
}
