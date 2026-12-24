/**
 * Renders the centerpiece decorated Christmas tree SVG and individual ornaments.
 * Exposes reusable ornament SVG builders so the tree and the keepsake modal
 * share the exact same crisp artwork without gradient ID collisions.
 */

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

/**
 * Generates curved pine bough path for a single tree tier.
 * @param {number} cx Center X
 * @param {number} topY Apex Y of the tier
 * @param {number} bottomY Base Y of the tier
 * @param {number} halfWidth Half-width at the base of the tier
 * @param {number} scallops Number of wavy bough scallops along the bottom edge
 */
function buildTierPath(cx, topY, bottomY, halfWidth, scallops = 6) {
  const leftX = cx - halfWidth;
  const rightX = cx + halfWidth;
  const shoulderY = topY + (bottomY - topY) * 0.42;

  let d = `M ${cx} ${topY} `;
  // Right outer sweeping bough edge
  d += `Q ${cx + halfWidth * 0.56} ${shoulderY}, ${rightX} ${bottomY - 6} `;

  // Scalloped bottom pine fronds from right to left
  const step = (halfWidth * 2) / scallops;
  for (let i = 0; i < scallops; i++) {
    const x1 = rightX - i * step;
    const x2 = x1 - step;
    const midX = (x1 + x2) / 2;
    const dip = i % 2 === 0 ? 11 : 14;
    const lift = i === Math.floor(scallops / 2) ? 3 : 0;
    d += `Q ${midX} ${bottomY + dip - lift}, ${x2} ${bottomY - 4} `;
  }

  // Left outer sweeping bough edge back to apex
  d += `Q ${cx - halfWidth * 0.56} ${shoulderY}, ${cx} ${topY} Z`;
  return d;
}

/**
 * Builds delicate frosted snow-dust accents along the lower scallops of a tier.
 */
function buildSnowDustPath(cx, bottomY, halfWidth, scallops = 6) {
  const leftX = cx - halfWidth;
  const rightX = cx + halfWidth;
  const step = (halfWidth * 2) / scallops;
  let d = '';

  for (let i = 0; i < scallops; i++) {
    const x1 = rightX - i * step - 4;
    const x2 = rightX - (i + 1) * step + 4;
    const midX = (x1 + x2) / 2;
    const dip = i % 2 === 0 ? 9 : 12;
    d += `M ${x1} ${bottomY - 2} Q ${midX} ${bottomY + dip}, ${x2} ${bottomY - 2} `;
  }
  return d.trim();
}

/**
 * Evaluates a quadratic Bezier point at t in [0, 1].
 */
function quadPoint(p0, p1, p2, t) {
  const inv = 1 - t;
  return {
    x: inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
    y: inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y
  };
}

/**
 * Creates shared gradients and filters inside the main tree SVG <defs>.
 */
function createTreeDefs() {
  const defs = svgEl('defs');

  // Ambient aura behind tree
  const auraGrad = svgEl('radialGradient', { id: 'tree-back-aura', cx: '50%', cy: '48%', r: '50%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#f5cb70', 'stop-opacity': '0.18' }),
    svgEl('stop', { offset: '48%', 'stop-color': '#185c43', 'stop-opacity': '0.2' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#050c16', 'stop-opacity': '0' })
  ]);

  // Evergreen pine tier gradient
  const pineGrad = svgEl('linearGradient', { id: 'pine-tier-grad', x1: '0%', y1: '0%', x2: '15%', y2: '100%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#237c59' }),
    svgEl('stop', { offset: '48%', 'stop-color': '#12533b' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#093123' })
  ]);

  // Highlight pine gradient for inner fronds
  const pineLightGrad = svgEl('linearGradient', { id: 'pine-frond-grad', x1: '50%', y1: '0%', x2: '50%', y2: '100%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#2e916a', 'stop-opacity': '0.48' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#0e4430', 'stop-opacity': '0' })
  ]);

  // Trunk bark gradient
  const trunkGrad = svgEl('linearGradient', { id: 'trunk-grad', x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#311d14' }),
    svgEl('stop', { offset: '40%', 'stop-color': '#5c3826' }),
    svgEl('stop', { offset: '75%', 'stop-color': '#45281a' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#27150d' })
  ]);

  // Velvet tree skirt gradient
  const skirtGrad = svgEl('linearGradient', { id: 'skirt-grad', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#9b2232' }),
    svgEl('stop', { offset: '55%', 'stop-color': '#781624' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#4e0c16' })
  ]);

  // Snow mound gradient
  const snowMoundGrad = svgEl('radialGradient', { id: 'snow-mound-grad', cx: '50%', cy: '32%', r: '58%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#e8f1fa', 'stop-opacity': '0.28' }),
    svgEl('stop', { offset: '60%', 'stop-color': '#9dbdd9', 'stop-opacity': '0.12' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#050c16', 'stop-opacity': '0' })
  ]);

  // Gold bead gradient
  const goldBeadGrad = svgEl('radialGradient', { id: 'gold-bead-grad', cx: '35%', cy: '30%', r: '65%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#fff5cf' }),
    svgEl('stop', { offset: '45%', 'stop-color': '#f0c465' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#9f6d24' })
  ]);

  // Soft gold glow filter for lights & opened ornaments
  const lightGlow = svgEl('radialGradient', { id: 'fairy-halo-warm', cx: '50%', cy: '50%', r: '50%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#fff7d4', 'stop-opacity': '0.95' }),
    svgEl('stop', { offset: '45%', 'stop-color': '#f8c55d', 'stop-opacity': '0.45' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#f8c55d', 'stop-opacity': '0' })
  ]);

  const roseHalo = svgEl('radialGradient', { id: 'fairy-halo-rose', cx: '50%', cy: '50%', r: '50%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#ffe7eb', 'stop-opacity': '0.9' }),
    svgEl('stop', { offset: '48%', 'stop-color': '#f48fa0', 'stop-opacity': '0.4' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#f48fa0', 'stop-opacity': '0' })
  ]);

  const hoverHalo = svgEl('radialGradient', { id: 'ornament-hover-halo-grad', cx: '50%', cy: '50%', r: '50%' }, [
    svgEl('stop', { offset: '0%', 'stop-color': '#ffe6a3', 'stop-opacity': '0.62' }),
    svgEl('stop', { offset: '60%', 'stop-color': '#f5be5b', 'stop-opacity': '0.18' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#f5be5b', 'stop-opacity': '0' })
  ]);

  defs.append(
    auraGrad,
    pineGrad,
    pineLightGrad,
    trunkGrad,
    skirtGrad,
    snowMoundGrad,
    goldBeadGrad,
    lightGlow,
    roseHalo,
    hoverHalo
  );

  return defs;
}

/**
 * Builds the snowy ground, velvet crimson tree skirt, and textured wooden trunk.
 */
function createTreeBase() {
  const g = svgEl('g', { class: 'tree-base' });

  // Soft snowy mound shadow & glow
  g.appendChild(
    svgEl('ellipse', {
      cx: 350,
      cy: 804,
      rx: 256,
      ry: 46,
      fill: 'url(#snow-mound-grad)'
    })
  );

  // Scalloped crimson velvet tree skirt
  g.appendChild(
    svgEl('ellipse', {
      cx: 350,
      cy: 786,
      rx: 148,
      ry: 28,
      fill: 'url(#skirt-grad)',
      stroke: '#e8bc66',
      'stroke-width': 2.2,
      'stroke-dasharray': '7 4'
    })
  );

  // Inner golden trim ring on skirt
  g.appendChild(
    svgEl('ellipse', {
      cx: 350,
      cy: 782,
      rx: 112,
      ry: 19,
      fill: 'none',
      stroke: 'rgba(248, 216, 138, 0.35)',
      'stroke-width': 1.2
    })
  );

  // Wooden trunk
  g.appendChild(
    svgEl('path', {
      d: 'M 326 706 L 374 706 L 380 782 Q 350 790 320 782 Z',
      fill: 'url(#trunk-grad)'
    })
  );

  // Bark shadow under bottom bough
  g.appendChild(
    svgEl('path', {
      d: 'M 324 720 Q 350 738 376 720 L 375 734 Q 350 748 325 734 Z',
      fill: 'rgba(4, 15, 11, 0.65)'
    })
  );

  return g;
}

/**
 * Builds 7 overlapping lush pine tiers with shadows, fronds, and soft frost tips.
 */
function createPineTiers() {
  const g = svgEl('g', { class: 'pine-tiers' });

  const tiers = [
    { topY: 604, bottomY: 742, halfWidth: 238, scallops: 8 },
    { topY: 510, bottomY: 644, halfWidth: 202, scallops: 7 },
    { topY: 422, bottomY: 548, halfWidth: 168, scallops: 7 },
    { topY: 342, bottomY: 458, halfWidth: 134, scallops: 6 },
    { topY: 266, bottomY: 374, halfWidth: 102, scallops: 5 },
    { topY: 196, bottomY: 296, halfWidth: 72, scallops: 4 },
    { topY: 122, bottomY: 224, halfWidth: 44, scallops: 3 }
  ];

  for (const tier of tiers) {
    const pathD = buildTierPath(350, tier.topY, tier.bottomY, tier.halfWidth, tier.scallops);
    const innerD = buildTierPath(350, tier.topY + 12, tier.bottomY - 14, tier.halfWidth * 0.78, tier.scallops);
    const snowD = buildSnowDustPath(350, tier.bottomY, tier.halfWidth, tier.scallops);

    // Subtle deep evergreen drop shadow beneath tier
    g.appendChild(
      svgEl('path', {
        d: pathD,
        transform: 'translate(0, 7)',
        fill: 'rgba(3, 16, 12, 0.62)'
      })
    );

    // Main rich evergreen bough body
    g.appendChild(
      svgEl('path', {
        d: pathD,
        fill: 'url(#pine-tier-grad)',
        stroke: '#0a3324',
        'stroke-width': 1.4
      })
    );

    // Lighter inner frond volume highlight
    g.appendChild(
      svgEl('path', {
        d: innerD,
        fill: 'url(#pine-frond-grad)'
      })
    );

    // Delicate snow-kissed tips on lower scallops
    g.appendChild(
      svgEl('path', {
        d: snowD,
        fill: 'none',
        stroke: 'rgba(232, 245, 255, 0.34)',
        'stroke-width': 2.8,
        'stroke-linecap': 'round'
      })
    );
  }

  return g;
}

/**
 * Builds draped golden bead garlands and crimson satin ribbons across the boughs.
 */
function createGarlands() {
  const g = svgEl('g', { class: 'tree-garlands' });

  // Crimson satin ribbon swags behind the bead garlands
  const ribbonCurves = [
    { p0: { x: 298, y: 215 }, p1: { x: 356, y: 248 }, p2: { x: 405, y: 222 } },
    { p0: { x: 256, y: 315 }, p1: { x: 352, y: 365 }, p2: { x: 448, y: 325 } },
    { p0: { x: 204, y: 465 }, p1: { x: 348, y: 525 }, p2: { x: 495, y: 472 } },
    { p0: { x: 148, y: 638 }, p1: { x: 350, y: 710 }, p2: { x: 552, y: 646 } }
  ];

  for (const c of ribbonCurves) {
    const d = `M ${c.p0.x} ${c.p0.y} Q ${c.p1.x} ${c.p1.y} ${c.p2.x} ${c.p2.y}`;
    g.appendChild(
      svgEl('path', {
        d,
        fill: 'none',
        stroke: 'rgba(158, 32, 48, 0.72)',
        'stroke-width': 6.5,
        'stroke-linecap': 'round'
      })
    );
    g.appendChild(
      svgEl('path', {
        d,
        fill: 'none',
        stroke: 'rgba(248, 216, 138, 0.42)',
        'stroke-width': 1.2,
        'stroke-linecap': 'round'
      })
    );
  }

  // Champagne-gold beaded garlands
  const beadSwags = [
    { p0: { x: 288, y: 246 }, p1: { x: 350, y: 282 }, p2: { x: 416, y: 252 }, count: 16 },
    { p0: { x: 242, y: 366 }, p1: { x: 350, y: 418 }, p2: { x: 460, y: 374 }, count: 24 },
    { p0: { x: 184, y: 534 }, p1: { x: 352, y: 602 }, p2: { x: 518, y: 544 }, count: 32 },
    { p0: { x: 132, y: 684 }, p1: { x: 350, y: 752 }, p2: { x: 568, y: 690 }, count: 38 }
  ];

  for (const swag of beadSwags) {
    // Thin golden cord connecting beads
    g.appendChild(
      svgEl('path', {
        d: `M ${swag.p0.x} ${swag.p0.y} Q ${swag.p1.x} ${swag.p1.y} ${swag.p2.x} ${swag.p2.y}`,
        fill: 'none',
        stroke: 'rgba(228, 182, 99, 0.45)',
        'stroke-width': 1.4
      })
    );

    for (let i = 0; i <= swag.count; i++) {
      const t = i / swag.count;
      const pt = quadPoint(swag.p0, swag.p1, swag.p2, t);
      g.appendChild(
        svgEl('circle', {
          cx: pt.x.toFixed(1),
          cy: pt.y.toFixed(1),
          r: i % 4 === 0 ? 4.1 : 3.2,
          fill: 'url(#gold-bead-grad)'
        })
      );
    }
  }

  return g;
}

/**
 * Builds subtle dark wire strands with warm twinkling fairy light bulbs.
 */
function createFairyLights() {
  const g = svgEl('g', { class: 'fairy-lights-group' });

  const lightStrands = [
    { p0: { x: 320, y: 174 }, p1: { x: 354, y: 196 }, p2: { x: 388, y: 184 }, count: 5 },
    { p0: { x: 280, y: 274 }, p1: { x: 348, y: 312 }, p2: { x: 422, y: 284 }, count: 8 },
    { p0: { x: 232, y: 396 }, p1: { x: 348, y: 446 }, p2: { x: 468, y: 406 }, count: 10 },
    { p0: { x: 182, y: 500 }, p1: { x: 350, y: 554 }, p2: { x: 518, y: 508 }, count: 11 },
    { p0: { x: 138, y: 608 }, p1: { x: 352, y: 668 }, p2: { x: 562, y: 616 }, count: 13 },
    { p0: { x: 122, y: 710 }, p1: { x: 350, y: 758 }, p2: { x: 576, y: 714 }, count: 12 }
  ];

  let idx = 0;
  for (const strand of lightStrands) {
    g.appendChild(
      svgEl('path', {
        d: `M ${strand.p0.x} ${strand.p0.y} Q ${strand.p1.x} ${strand.p1.y} ${strand.p2.x} ${strand.p2.y}`,
        fill: 'none',
        stroke: 'rgba(11, 30, 22, 0.72)',
        'stroke-width': 1.2
      })
    );

    for (let i = 1; i < strand.count; i++) {
      const t = i / strand.count;
      const pt = quadPoint(strand.p0, strand.p1, strand.p2, t);
      const isRose = idx % 7 === 3;
      const dur = (2.4 + (idx % 5) * 0.55).toFixed(2);
      const delay = (-(idx * 0.37) % 4).toFixed(2);

      const bulb = svgEl('g', {
        class: 'fairy-light-bulb',
        transform: `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`
      });

      const glow = svgEl('g', {
        class: 'fairy-light-glow',
        style: `--twinkle-dur: ${dur}s; --twinkle-delay: ${delay}s;`
      });

      glow.appendChild(
        svgEl('circle', {
          cx: 0,
          cy: 0,
          r: 11,
          fill: isRose ? 'url(#fairy-halo-rose)' : 'url(#fairy-halo-warm)'
        })
      );

      glow.appendChild(
        svgEl('circle', {
          cx: 0,
          cy: 0,
          r: 3.1,
          fill: isRose ? '#ffdce4' : '#fff6d2'
        })
      );

      bulb.appendChild(glow);
      g.appendChild(bulb);
      idx++;
    }
  }

  return g;
}

/**
 * Generates bespoke SVG artwork for any ornament type.
 * Can be called for both the main tree and the modal showcase medallion.
 */
export function buildOrnamentArt(ornament, idPrefix = 'tree') {
  const uid = `${idPrefix}-${ornament.id}`;
  const g = svgEl('g', { class: 'ornament-art' });
  const defs = svgEl('defs');
  g.appendChild(defs);

  const pColor = ornament.primaryColor;
  const aColor = ornament.accentColor;

  // Standard gold hanging loop + cap helper
  const addHookAndCap = (capY = -17) => {
    g.appendChild(
      svgEl('circle', {
        cx: 0,
        cy: capY - 4.5,
        r: 3.2,
        fill: 'none',
        stroke: '#e8c068',
        'stroke-width': 1.8
      })
    );
    g.appendChild(
      svgEl('rect', {
        x: -5.2,
        y: capY - 2,
        width: 10.4,
        height: 5.5,
        rx: 1.8,
        fill: '#e8c068',
        stroke: '#9f7024',
        'stroke-width': 0.8
      })
    );
  };

  switch (ornament.type) {
    case 'star-topper': {
      const grad = svgEl('radialGradient', { id: `${uid}-star`, cx: '45%', cy: '42%', r: '60%' }, [
        svgEl('stop', { offset: '0%', 'stop-color': '#fffbe6' }),
        svgEl('stop', { offset: '45%', 'stop-color': '#f8d57e' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#c78c28' })
      ]);
      defs.appendChild(grad);

      const glowGrad = svgEl('radialGradient', { id: `${uid}-halo`, cx: '50%', cy: '50%', r: '50%' }, [
        svgEl('stop', { offset: '0%', 'stop-color': '#fff5cc', 'stop-opacity': '0.78' }),
        svgEl('stop', { offset: '55%', 'stop-color': '#f5c45e', 'stop-opacity': '0.24' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#f5c45e', 'stop-opacity': '0' })
      ]);
      defs.appendChild(glowGrad);

      g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 44, fill: `url(#${uid}-halo)` }));

      // Rotating background rays
      const rays = svgEl('g', { class: 'topper-rays' });
      for (let i = 0; i < 8; i++) {
        rays.appendChild(
          svgEl('line', {
            x1: 0,
            y1: -34,
            x2: 0,
            y2: 34,
            stroke: 'rgba(255, 236, 175, 0.42)',
            'stroke-width': i % 2 === 0 ? 1.6 : 1,
            transform: `rotate(${i * 22.5})`
          })
        );
      }
      g.appendChild(rays);

      // 8-point Bethlehem star silhouette
      g.appendChild(
        svgEl('polygon', {
          points:
            '0,-32 6,-9 24,-18 10,-3 30,0 10,3 24,18 6,9 0,32 -6,9 -24,18 -10,3 -30,0 -10,-3 -24,-18 -6,-9',
          fill: `url(#${uid}-star)`,
          stroke: '#fff7dc',
          'stroke-width': 1
        })
      );

      // Inner jewel core
      g.appendChild(
        svgEl('circle', {
          cx: 0,
          cy: 0,
          r: 5.5,
          fill: '#fffdf2',
          stroke: '#d89b32',
          'stroke-width': 1.2
        })
      );
      break;
    }

    case 'bauble-swirl':
    case 'bauble-filigree':
    case 'bauble-star':
    case 'bauble-diamond': {
      const grad = svgEl('radialGradient', { id: `${uid}-orb`, cx: '34%', cy: '30%', r: '70%' }, [
        svgEl('stop', { offset: '0%', 'stop-color': '#ffffff', 'stop-opacity': '0.9' }),
        svgEl('stop', { offset: '18%', 'stop-color': pColor }),
        svgEl('stop', { offset: '100%', 'stop-color': '#180d14' })
      ]);
      defs.appendChild(grad);

      const clip = svgEl('clipPath', { id: `${uid}-clip` }, [
        svgEl('circle', { cx: 0, cy: 3, r: 17.5 })
      ]);
      defs.appendChild(clip);

      addHookAndCap(-16);
      g.appendChild(
        svgEl('circle', {
          cx: 0,
          cy: 3,
          r: 17.5,
          fill: `url(#${uid}-orb)`,
          stroke: 'rgba(255, 240, 200, 0.28)',
          'stroke-width': 0.9
        })
      );

      const deco = svgEl('g', { 'clip-path': `url(#${uid}-clip)` });
      if (ornament.type === 'bauble-swirl') {
        deco.appendChild(
          svgEl('path', {
            d: 'M -20 -4 Q 0 -13 20 -4 M -20 5 Q 0 14 20 5 M -20 13 Q 0 21 20 13',
            fill: 'none',
            stroke: aColor,
            'stroke-width': 2.2,
            'stroke-linecap': 'round',
            opacity: 0.88
          })
        );
      } else if (ornament.type === 'bauble-filigree') {
        deco.appendChild(
          svgEl('path', {
            d: 'M -18 3 Q -9 -6 0 3 T 18 3 M -18 10 Q -9 2 0 10 T 18 10',
            fill: 'none',
            stroke: aColor,
            'stroke-width': 1.8,
            opacity: 0.9
          })
        );
        deco.appendChild(svgEl('circle', { cx: 0, cy: -4, r: 2.2, fill: aColor }));
        deco.appendChild(svgEl('circle', { cx: -9, cy: 1, r: 1.6, fill: aColor }));
        deco.appendChild(svgEl('circle', { cx: 9, cy: 1, r: 1.6, fill: aColor }));
      } else if (ornament.type === 'bauble-star') {
        deco.appendChild(
          svgEl('polygon', {
            points: '0,-7 2,-1 8,0 2,2 0,9 -2,2 -8,0 -2,-1',
            fill: aColor,
            opacity: 0.95
          })
        );
        deco.appendChild(svgEl('circle', { cx: -9, cy: 10, r: 1.6, fill: aColor, opacity: 0.8 }));
        deco.appendChild(svgEl('circle', { cx: 10, cy: -6, r: 1.4, fill: aColor, opacity: 0.8 }));
      } else {
        deco.appendChild(
          svgEl('path', {
            d: 'M -18 3 L 0 -13 L 18 3 L 0 19 Z',
            fill: 'none',
            stroke: aColor,
            'stroke-width': 1.8,
            opacity: 0.9
          })
        );
        deco.appendChild(
          svgEl('polygon', {
            points: '0,-3 4,3 0,9 -4,3',
            fill: aColor
          })
        );
      }
      g.appendChild(deco);

      // Glossy glass specular arc
      g.appendChild(
        svgEl('path', {
          d: 'M -10 -7 A 12 12 0 0 1 -1 -12',
          fill: 'none',
          stroke: 'rgba(255, 255, 255, 0.72)',
          'stroke-width': 2.2,
          'stroke-linecap': 'round'
        })
      );
      break;
    }

    case 'dove': {
      addHookAndCap(-18);
      // Outstretched rear wing
      g.appendChild(
        svgEl('path', {
          d: 'M -2 -2 C -14 -16 -22 -14 -20 -3 C -18 3 -9 5 -2 4 Z',
          fill: '#e8decb',
          stroke: aColor,
          'stroke-width': 0.9
        })
      );
      // Dove body & sweeping front wing
      g.appendChild(
        svgEl('path', {
          d: 'M -16 8 C -8 12 6 12 14 4 C 18 0 21 -5 18 -7 C 15 -9 11 -6 9 -3 C 4 -10 -7 -13 -12 -5 C -8 -1 -4 2 -16 8 Z',
          fill: pColor,
          stroke: aColor,
          'stroke-width': 1.1
        })
      );
      // Wing feather lines
      g.appendChild(
        svgEl('path', {
          d: 'M -10 -5 Q -3 -2 3 2 M -12 -1 Q -5 1 1 5',
          fill: 'none',
          stroke: 'rgba(181, 131, 54, 0.5)',
          'stroke-width': 1,
          'stroke-linecap': 'round'
        })
      );
      // Little gold olive sprig & eye
      g.appendChild(svgEl('circle', { cx: 15, cy: -5, r: 1.1, fill: '#2c231c' }));
      g.appendChild(
        svgEl('path', {
          d: 'M 20 -5 Q 25 -8 27 -4',
          fill: 'none',
          stroke: '#8ab872',
          'stroke-width': 1.5,
          'stroke-linecap': 'round'
        })
      );
      break;
    }

    case 'snowflake': {
      g.appendChild(
        svgEl('circle', {
          cx: 0,
          cy: -21,
          r: 2.8,
          fill: 'none',
          stroke: '#dff4ff',
          'stroke-width': 1.6
        })
      );
      const crystal = svgEl('g', { stroke: pColor, 'stroke-linecap': 'round' });
      for (let i = 0; i < 6; i++) {
        const arm = svgEl('g', { transform: `rotate(${i * 60})` });
        arm.appendChild(svgEl('line', { x1: 0, y1: 0, x2: 0, y2: -18, 'stroke-width': 2.2 }));
        arm.appendChild(svgEl('path', { d: 'M -4 -10 L 0 -14 L 4 -10', fill: 'none', 'stroke-width': 1.6 }));
        arm.appendChild(svgEl('path', { d: 'M -3 -5 L 0 -8 L 3 -5', fill: 'none', 'stroke-width': 1.4 }));
        arm.appendChild(svgEl('circle', { cx: 0, cy: -18.5, r: 1.7, fill: aColor, stroke: 'none' }));
        crystal.appendChild(arm);
      }
      g.appendChild(crystal);
      g.appendChild(
        svgEl('circle', {
          cx: 0,
          cy: 0,
          r: 4,
          fill: aColor,
          stroke: '#9ad3f5',
          'stroke-width': 1.2
        })
      );
      break;
    }

    case 'bell': {
      const bellGrad = svgEl('linearGradient', { id: `${uid}-bell`, x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, [
        svgEl('stop', { offset: '0%', 'stop-color': '#a8701d' }),
        svgEl('stop', { offset: '34%', 'stop-color': '#ffe7a6' }),
        svgEl('stop', { offset: '70%', 'stop-color': '#e2ab46' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#935e15' })
      ]);
      defs.appendChild(bellGrad);

      // Hanging loop
      g.appendChild(svgEl('circle', { cx: 0, cy: -21, r: 3, fill: 'none', stroke: '#f0c465', 'stroke-width': 1.7 }));
      // Clapper
      g.appendChild(svgEl('circle', { cx: 0, cy: 14, r: 3.6, fill: '#b87f24' }));
      // Bell body
      g.appendChild(
        svgEl('path', {
          d: 'M -15 11 C -12 4 -11 -12 0 -14 C 11 -12 12 4 15 11 Q 0 15 -15 11 Z',
          fill: `url(#${uid}-bell)`,
          stroke: '#8a5916',
          'stroke-width': 1
        })
      );
      // Crimson ribbon bow on crown
      g.appendChild(
        svgEl('path', {
          d: 'M 0 -14 C -8 -21 -14 -14 -8 -9 C -4 -7 0 -12 0 -14 C 0 -12 4 -7 8 -9 C 14 -14 8 -21 0 -14 Z',
          fill: aColor,
          stroke: '#7e1824',
          'stroke-width': 0.8
        })
      );
      g.appendChild(svgEl('circle', { cx: 0, cy: -13, r: 2.5, fill: '#e85161' }));
      break;
    }

    case 'lantern': {
      const flameGlow = svgEl('radialGradient', { id: `${uid}-lume`, cx: '50%', cy: '55%', r: '55%' }, [
        svgEl('stop', { offset: '0%', 'stop-color': '#fffbe0' }),
        svgEl('stop', { offset: '45%', 'stop-color': '#ffcf6b', 'stop-opacity': '0.9' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#ff9d2e', 'stop-opacity': '0' })
      ]);
      defs.appendChild(flameGlow);

      g.appendChild(svgEl('circle', { cx: 0, cy: -21, r: 3.2, fill: 'none', stroke: '#e2b154', 'stroke-width': 1.8 }));
      // Inner ambient candlelight
      g.appendChild(svgEl('circle', { cx: 0, cy: 2, r: 22, fill: `url(#${uid}-lume)` }));

      // Glass window pane
      g.appendChild(
        svgEl('polygon', {
          points: '-10,-9 10,-9 8,12 -8,12',
          fill: 'rgba(255, 224, 145, 0.34)',
          stroke: '#d8a64a',
          'stroke-width': 1.8
        })
      );
      // Candle & flame inside
      g.appendChild(svgEl('rect', { x: -2.4, y: 4, width: 4.8, height: 7, rx: 1, fill: '#fff3d6' }));
      g.appendChild(
        svgEl('path', {
          d: 'M 0 -5 C 3 -1 3 3 0 4 C -3 3 -3 -1 0 -5 Z',
          fill: '#ffe999'
        })
      );
      // Roof & base
      g.appendChild(
        svgEl('path', {
          d: 'M -13 -9 L 0 -18 L 13 -9 Z',
          fill: pColor,
          stroke: '#d8a64a',
          'stroke-width': 1.3
        })
      );
      g.appendChild(
        svgEl('rect', {
          x: -10,
          y: 12,
          width: 20,
          height: 4.5,
          rx: 1.5,
          fill: pColor,
          stroke: '#d8a64a',
          'stroke-width': 1.2
        })
      );
      // Center vertical mullion bar
      g.appendChild(svgEl('line', { x1: 0, y1: -9, x2: 0, y2: 12, stroke: '#d8a64a', 'stroke-width': 1.2 }));
      break;
    }

    case 'candy-cane': {
      g.appendChild(
        svgEl('path', {
          d: 'M -8 -5 C -8 -18 9 -18 9 -5 L 9 18',
          fill: 'none',
          stroke: pColor,
          'stroke-width': 8.6,
          'stroke-linecap': 'round'
        })
      );
      g.appendChild(
        svgEl('path', {
          d: 'M -8 -5 C -8 -18 9 -18 9 -5 L 9 18',
          fill: 'none',
          stroke: aColor,
          'stroke-width': 8.6,
          'stroke-dasharray': '5 6.2',
          'stroke-dashoffset': '-3.4',
          'stroke-linecap': 'butt'
        })
      );
      // Subtle gloss outline
      g.appendChild(
        svgEl('path', {
          d: 'M -8 -5 C -8 -18 9 -18 9 -5 L 9 18',
          fill: 'none',
          stroke: 'rgba(255,255,255,0.35)',
          'stroke-width': 2.2,
          'stroke-linecap': 'round'
        })
      );
      // Holly leaf & berry bow at crook
      g.appendChild(
        svgEl('path', {
          d: 'M 9 -4 C 15 -9 19 -5 15 1 C 12 2 9 -1 9 -4 Z',
          fill: '#23754e'
        })
      );
      g.appendChild(svgEl('circle', { cx: 8.5, cy: -3.5, r: 2.3, fill: '#d62f40' }));
      g.appendChild(svgEl('circle', { cx: 11.5, cy: -1, r: 2, fill: '#b82132' }));
      break;
    }

    case 'snowglobe': {
      const glassGrad = svgEl('radialGradient', { id: `${uid}-globe`, cx: '35%', cy: '28%', r: '72%' }, [
        svgEl('stop', { offset: '0%', 'stop-color': '#78b8e6', 'stop-opacity': '0.9' }),
        svgEl('stop', { offset: '55%', 'stop-color': pColor }),
        svgEl('stop', { offset: '100%', 'stop-color': '#0b223b' })
      ]);
      defs.appendChild(glassGrad);
      const clip = svgEl('clipPath', { id: `${uid}-gclip` }, [svgEl('circle', { cx: 0, cy: 3, r: 17.5 })]);
      defs.appendChild(clip);

      addHookAndCap(-16);
      g.appendChild(
        svgEl('circle', {
          cx: 0,
          cy: 3,
          r: 17.5,
          fill: `url(#${uid}-globe)`,
          stroke: '#cde9fc',
          'stroke-width': 1.2
        })
      );

      const inside = svgEl('g', { 'clip-path': `url(#${uid}-gclip)` });
      // Snowy hill
      inside.appendChild(svgEl('ellipse', { cx: 0, cy: 18, rx: 18, ry: 7, fill: '#edf6fc' }));
      // Tiny pine tree inside globe
      inside.appendChild(svgEl('polygon', { points: '0,-6 -7,8 7,8', fill: '#175941' }));
      inside.appendChild(svgEl('polygon', { points: '0,-10 -5,1 5,1', fill: '#227455' }));
      // Snow dots
      for (const [sx, sy, sr] of [
        [-9, -5, 1.3],
        [8, -6, 1.2],
        [-6, 3, 1],
        [9, 4, 1.4],
        [2, -10, 1.1]
      ]) {
        inside.appendChild(svgEl('circle', { cx: sx, cy: sy, r: sr, fill: aColor }));
      }
      g.appendChild(inside);

      // Specular gleam
      g.appendChild(
        svgEl('path', {
          d: 'M -11 -6 A 12 12 0 0 1 -2 -12',
          fill: 'none',
          stroke: 'rgba(255,255,255,0.75)',
          'stroke-width': 2.2,
          'stroke-linecap': 'round'
        })
      );
      break;
    }

    case 'gingerbread': {
      g.appendChild(svgEl('line', { x1: 0, y1: -14, x2: 0, y2: -10, stroke: '#f0c465', 'stroke-width': 1.5 }));
      g.appendChild(svgEl('circle', { cx: 0, cy: -17, r: 2.8, fill: 'none', stroke: '#f0c465', 'stroke-width': 1.7 }));
      // Heart cookie
      g.appendChild(
        svgEl('path', {
          d: 'M 0 17 C -19 5 -21 -12 -9 -17 C -2 -19 0 -11 0 -11 C 0 -11 2 -19 9 -17 C 21 -12 19 5 0 17 Z',
          fill: pColor,
          stroke: '#7e4820',
          'stroke-width': 1.3
        })
      );
      // Royal icing border
      g.appendChild(
        svgEl('path', {
          d: 'M 0 12.5 C -14 3 -16 -9 -8 -13 C -3 -15 0 -8 0 -8 C 0 -8 3 -15 8 -13 C 16 -9 14 3 0 12.5 Z',
          fill: 'none',
          stroke: aColor,
          'stroke-width': 2.1,
          'stroke-dasharray': '2.8 2.4',
          'stroke-linecap': 'round'
        })
      );
      // Sugar heart center
      g.appendChild(
        svgEl('path', {
          d: 'M 0 5 C -5 1 -6 -4 -2.5 -5.5 C -0.6 -6.2 0 -4 0 -4 C 0 -4 0.6 -6.2 2.5 -5.5 C 6 -4 5 1 0 5 Z',
          fill: '#d13b4b'
        })
      );
      break;
    }

    case 'finial': {
      const finGrad = svgEl('radialGradient', { id: `${uid}-fin`, cx: '36%', cy: '32%', r: '70%' }, [
        svgEl('stop', { offset: '0%', 'stop-color': aColor }),
        svgEl('stop', { offset: '45%', 'stop-color': pColor }),
        svgEl('stop', { offset: '100%', 'stop-color': '#7e551c' })
      ]);
      defs.appendChild(finGrad);
      addHookAndCap(-18);
      g.appendChild(
        svgEl('path', {
          d: 'M 0 -16 C 8 -10 13 -1 11 8 C 9 15 3 21 0 28 C -3 21 -9 15 -11 8 C -13 -1 -8 -10 0 -16 Z',
          fill: `url(#${uid}-fin)`,
          stroke: 'rgba(255, 240, 200, 0.35)',
          'stroke-width': 0.9
        })
      );
      g.appendChild(
        svgEl('path', {
          d: 'M -11 3 Q 0 8 11 3 M -10 7 Q 0 12 10 7',
          fill: 'none',
          stroke: '#fff7de',
          'stroke-width': 1.4,
          opacity: 0.78
        })
      );
      break;
    }

    case 'stocking': {
      g.appendChild(svgEl('circle', { cx: -5, cy: -21, r: 2.8, fill: 'none', stroke: '#e8c068', 'stroke-width': 1.7 }));
      // Boot body
      g.appendChild(
        svgEl('path', {
          d: 'M -10 -12 L 6 -12 L 7 4 C 16 6 19 14 12 18 C 5 21 -7 18 -11 12 Z',
          fill: pColor,
          stroke: '#7e1a25',
          'stroke-width': 1.1
        })
      );
      // Heel & toe accent
      g.appendChild(svgEl('circle', { cx: 11.5, cy: 12.5, r: 4.5, fill: '#99202e' }));
      // Fluffy cuff
      g.appendChild(
        svgEl('rect', {
          x: -12,
          y: -17,
          width: 20,
          height: 7.5,
          rx: 3.6,
          fill: aColor,
          stroke: '#d6cbb9',
          'stroke-width': 0.9
        })
      );
      // Tiny stitch star on leg
      g.appendChild(svgEl('path', { d: 'M -3 -4 L -3 4 M -7 0 L 1 0', stroke: aColor, 'stroke-width': 1.4, 'stroke-linecap': 'round' }));
      break;
    }

    case 'wreath': {
      g.appendChild(svgEl('circle', { cx: 0, cy: -20, r: 2.8, fill: 'none', stroke: '#e8c068', 'stroke-width': 1.7 }));
      // Evergreen ring
      g.appendChild(
        svgEl('circle', {
          cx: 0,
          cy: 1,
          r: 13.5,
          fill: 'none',
          stroke: pColor,
          'stroke-width': 8.5
        })
      );
      g.appendChild(
        svgEl('circle', {
          cx: 0,
          cy: 1,
          r: 14,
          fill: 'none',
          stroke: '#2b8a60',
          'stroke-width': 3.5,
          'stroke-dasharray': '4 5'
        })
      );
      // Gold spiral ribbon
      g.appendChild(
        svgEl('circle', {
          cx: 0,
          cy: 1,
          r: 13.5,
          fill: 'none',
          stroke: '#eec46b',
          'stroke-width': 1.6,
          'stroke-dasharray': '3 7'
        })
      );
      // Crimson bow at top
      g.appendChild(
        svgEl('path', {
          d: 'M 0 -13 C -7 -19 -12 -13 -6 -9 C -3 -8 0 -12 0 -13 C 0 -12 3 -8 6 -9 C 12 -13 7 -19 0 -13 Z',
          fill: aColor
        })
      );
      // Holly berries
      for (const [bx, by] of [
        [-12, 6],
        [-9, 9],
        [12, 5],
        [9, 9],
        [0, 15]
      ]) {
        g.appendChild(svgEl('circle', { cx: bx, cy: by, r: 2.2, fill: '#e03344' }));
      }
      break;
    }

    case 'citrus': {
      g.appendChild(svgEl('circle', { cx: 0, cy: -18.5, r: 2.8, fill: 'none', stroke: '#e8c068', 'stroke-width': 1.7 }));
      // Outer orange rind
      g.appendChild(svgEl('circle', { cx: 0, cy: 1, r: 17, fill: '#b8531b', stroke: '#e69346', 'stroke-width': 1.5 }));
      // Pith ring
      g.appendChild(svgEl('circle', { cx: 0, cy: 1, r: 14.5, fill: '#f6d6a2' }));
      // 8 juicy amber wedges
      for (let i = 0; i < 8; i++) {
        const a1 = ((i * 45 + 6) * Math.PI) / 180;
        const a2 = (((i + 1) * 45 - 6) * Math.PI) / 180;
        const x1 = (Math.cos(a1) * 12.5).toFixed(1);
        const y1 = (1 + Math.sin(a1) * 12.5).toFixed(1);
        const x2 = (Math.cos(a2) * 12.5).toFixed(1);
        const y2 = (1 + Math.sin(a2) * 12.5).toFixed(1);
        g.appendChild(
          svgEl('path', {
            d: `M 0 1 L ${x1} ${y1} A 12.5 12.5 0 0 1 ${x2} ${y2} Z`,
            fill: pColor
          })
        );
      }
      // Star anise center
      g.appendChild(
        svgEl('polygon', {
          points: '0,-4 1.5,-1 4.5,0 1.5,1.5 0,4.5 -1.5,1.5 -4.5,0 -1.5,-1',
          fill: '#5c2c12',
          transform: 'translate(0, 1)'
        })
      );
      break;
    }

    case 'mitten': {
      g.appendChild(svgEl('circle', { cx: 0, cy: -18.5, r: 2.8, fill: 'none', stroke: '#e8c068', 'stroke-width': 1.7 }));
      // Thumb
      g.appendChild(
        svgEl('path', {
          d: 'M -9 -2 C -16 -3 -17 4 -10 7 Z',
          fill: pColor,
          stroke: '#1d3c57',
          'stroke-width': 1
        })
      );
      // Mitten palm
      g.appendChild(
        svgEl('path', {
          d: 'M -10 -10 L 10 -10 L 11 5 C 11 15 -10 17 -10 5 Z',
          fill: pColor,
          stroke: '#1d3c57',
          'stroke-width': 1
        })
      );
      // Cozy knit cuff
      g.appendChild(
        svgEl('rect', {
          x: -11.5,
          y: -16,
          width: 23,
          height: 7.5,
          rx: 3.5,
          fill: aColor,
          stroke: '#c8c0b4',
          'stroke-width': 0.9
        })
      );
      // Snowflake detail
      g.appendChild(
        svgEl('path', {
          d: 'M 1 -1 L 1 7 M -3 3 L 5 3',
          stroke: aColor,
          'stroke-width': 1.5,
          'stroke-linecap': 'round'
        })
      );
      break;
    }

    case 'gift': {
      g.appendChild(svgEl('circle', { cx: 0, cy: -18.5, r: 2.8, fill: 'none', stroke: '#e8c068', 'stroke-width': 1.7 }));
      const box = svgEl('g', { transform: 'rotate(-5 0 2)' });
      box.appendChild(
        svgEl('rect', {
          x: -13,
          y: -10,
          width: 26,
          height: 24,
          rx: 3,
          fill: pColor,
          stroke: '#7e1a26',
          'stroke-width': 1
        })
      );
      // Satin cross ribbons
      box.appendChild(svgEl('rect', { x: -2.6, y: -10, width: 5.2, height: 24, fill: aColor }));
      box.appendChild(svgEl('rect', { x: -13, y: -0.6, width: 26, height: 5.2, fill: aColor }));
      // Bow loops
      box.appendChild(
        svgEl('path', {
          d: 'M 0 -10 C -7 -17 -12 -12 -6 -9 Z M 0 -10 C 7 -17 12 -12 6 -9 Z',
          fill: aColor,
          stroke: '#c69738',
          'stroke-width': 0.8
        })
      );
      g.appendChild(box);
      break;
    }

    case 'crescent': {
      const moonGrad = svgEl('linearGradient', { id: `${uid}-moon`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
        svgEl('stop', { offset: '0%', 'stop-color': '#ffffff' }),
        svgEl('stop', { offset: '60%', 'stop-color': pColor }),
        svgEl('stop', { offset: '100%', 'stop-color': '#93a6bd' })
      ]);
      defs.appendChild(moonGrad);

      g.appendChild(svgEl('line', { x1: 3, y1: -16.5, x2: 3, y2: -11, stroke: '#e8c068', 'stroke-width': 1.4 }));
      g.appendChild(svgEl('circle', { cx: 3, cy: -19, r: 2.8, fill: 'none', stroke: '#e8c068', 'stroke-width': 1.7 }));
      g.appendChild(
        svgEl('path', {
          d: 'M 8 -16 A 17 17 0 1 0 8 16 A 12.5 14 0 1 1 8 -16 Z',
          fill: `url(#${uid}-moon)`,
          stroke: '#f4f8fc',
          'stroke-width': 0.9
        })
      );
      // Tiny suspended golden star inside crescent
      g.appendChild(svgEl('line', { x1: 6, y1: -9, x2: 6, y2: -1, stroke: aColor, 'stroke-width': 1 }));
      g.appendChild(
        svgEl('polygon', {
          points: '6,-3 7.8,1 12,1.5 8.5,4 9.5,8 6,5.8 2.5,8 3.5,4 0,1.5 4.2,1',
          fill: aColor
        })
      );
      break;
    }

    case 'pinecone': {
      g.appendChild(svgEl('circle', { cx: 0, cy: -18, r: 2.8, fill: 'none', stroke: '#e8c068', 'stroke-width': 1.7 }));
      // Little pine needle sprig on crown
      g.appendChild(
        svgEl('path', {
          d: 'M -8 -12 Q -3 -16 0 -13 Q 4 -16 8 -12',
          fill: 'none',
          stroke: '#2c825a',
          'stroke-width': 2.5,
          'stroke-linecap': 'round'
        })
      );
      // Overlapping scales from top to bottom
      const rows = [
        { y: -10, xs: [-5, 5], w: 6.2 },
        { y: -4, xs: [-8, 0, 8], w: 6.2 },
        { y: 2, xs: [-7, 0, 7], w: 6 },
        { y: 8, xs: [-4.5, 4.5], w: 5.8 },
        { y: 13.5, xs: [0], w: 5.2 }
      ];
      for (const row of rows) {
        for (const sx of row.xs) {
          g.appendChild(
            svgEl('path', {
              d: `M ${sx - row.w} ${row.y} Q ${sx} ${row.y + 9} ${sx + row.w} ${row.y} Q ${sx} ${row.y - 3} ${sx - row.w} ${row.y} Z`,
              fill: pColor,
              stroke: aColor,
              'stroke-width': 0.9
            })
          );
        }
      }
      break;
    }

    default: {
      addHookAndCap(-16);
      g.appendChild(svgEl('circle', { cx: 0, cy: 3, r: 16, fill: pColor }));
    }
  }

  return g;
}

/**
 * Renders the complete Christmas tree and interactive ornaments into the target SVG.
 * @param {SVGSVGElement} svgElement
 * @param {Array} ornaments
 * @param {object} options
 * @returns {Map<string, SVGGElement>} Map of ornament ID -> SVG group node
 */
export function renderChristmasTree(svgElement, ornaments, { onSelect, onHover, onLeave }) {
  svgElement.innerHTML = '';
  const ornamentNodes = new Map();

  svgElement.appendChild(createTreeDefs());

  // Soft golden-green atmospheric glow behind the tree
  svgElement.appendChild(
    svgEl('ellipse', {
      cx: 350,
      cy: 430,
      rx: 290,
      ry: 350,
      fill: 'url(#tree-back-aura)'
    })
  );

  svgElement.appendChild(createTreeBase());
  svgElement.appendChild(createPineTiers());
  svgElement.appendChild(createGarlands());
  svgElement.appendChild(createFairyLights());

  // Interactive Ornaments Layer
  const ornamentsLayer = svgEl('g', { class: 'ornaments-layer' });

  for (const ornament of ornaments) {
    const isTopper = ornament.type === 'star-topper';
    const node = svgEl('g', {
      class: `ornament-node${isTopper ? ' ornament-node--topper' : ''}`,
      transform: `translate(${ornament.x}, ${ornament.y}) scale(${ornament.scale || 1})`,
      tabindex: '0',
      role: 'button',
      'aria-label': `${ornament.name} — Open loving wish`,
      'data-ornament-id': ornament.id
    });

    // Generous invisible touch/click target
    node.appendChild(
      svgEl('circle', {
        cx: 0,
        cy: 0,
        r: isTopper ? 38 : 26,
        fill: 'transparent'
      })
    );

    // Subtle golden glow ring indicating an already unwrapped wish
    node.appendChild(
      svgEl('circle', {
        class: 'ornament-opened-ring',
        cx: 0,
        cy: isTopper ? 0 : 2,
        r: isTopper ? 35 : 23,
        fill: 'none',
        stroke: 'rgba(248, 216, 138, 0.72)',
        'stroke-width': 1.6,
        'stroke-dasharray': '3.5 3.5'
      })
    );

    // Hover / Focus halo
    node.appendChild(
      svgEl('circle', {
        class: 'ornament-hover-halo',
        cx: 0,
        cy: isTopper ? 0 : 2,
        r: isTopper ? 42 : 28,
        fill: 'url(#ornament-hover-halo-grad)'
      })
    );

    node.appendChild(buildOrnamentArt(ornament, 'tree'));

    node.addEventListener('click', () => onSelect(ornament, node));
    node.addEventListener('mouseenter', () => onHover(ornament, node));
    node.addEventListener('mouseleave', () => onLeave(ornament, node));
    node.addEventListener('focus', () => onHover(ornament, node));
    node.addEventListener('blur', () => onLeave(ornament, node));
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelect(ornament, node);
      }
    });

    ornamentsLayer.appendChild(node);
    ornamentNodes.set(ornament.id, node);
  }

  svgElement.appendChild(ornamentsLayer);
  return ornamentNodes;
}
