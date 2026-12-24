/**
 * Bespoke SVG builders for:
 * 1) Wrapped gift boxes nestled under the Christmas tree (with closed & unwrapped visual states)
 * 2) The 12 revealed gift treasures shown inside the opening gift modal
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
 * Builds an interactive wrapped Christmas gift box centered on (0, 0) bottom-center-ish.
 * Includes a lid group (`gift-lid-group`) so opened gifts visually pop ajar with a warm glow.
 */
export function buildWrappedGiftArt(gift, idPrefix = 'cabin') {
  const uid = `${idPrefix}-${gift.id}`;
  const g = svgEl('g', { class: 'gift-art' });
  const defs = svgEl('defs');
  g.appendChild(defs);

  const w = gift.w;
  const h = gift.h;
  const halfW = w / 2;
  const lidH = Math.max(9, Math.round(h * 0.24));
  const bodyTop = -h + lidH;
  const bodyH = h - lidH;

  // Clip path for wrapping paper pattern inside box body
  const bodyClip = svgEl('clipPath', { id: `${uid}-bclip` }, [
    svgEl('rect', { x: -halfW, y: bodyTop, width: w, height: bodyH, rx: 3 })
  ]);
  defs.appendChild(bodyClip);

  // Soft floor contact shadow on the rug
  g.appendChild(
    svgEl('ellipse', {
      cx: 0,
      cy: 3,
      rx: halfW * 1.06,
      ry: 6.5,
      fill: 'rgba(12, 6, 4, 0.45)'
    })
  );

  // Box base body
  g.appendChild(
    svgEl('rect', {
      x: -halfW,
      y: bodyTop,
      width: w,
      height: bodyH,
      rx: 3,
      fill: gift.boxColor,
      stroke: gift.boxDark,
      'stroke-width': 1.2
    })
  );

  // Subtle right-side shading for 3D depth
  g.appendChild(
    svgEl('rect', {
      x: halfW * 0.34,
      y: bodyTop,
      width: halfW * 0.66,
      height: bodyH,
      rx: 2,
      fill: 'rgba(0, 0, 0, 0.16)'
    })
  );

  // Wrapping paper decorative motif
  const patternGroup = svgEl('g', { 'clip-path': `url(#${uid}-bclip)` });
  if (gift.wrapStyle === 'stripes') {
    for (let sx = -halfW - 12; sx < halfW + 12; sx += 11) {
      patternGroup.appendChild(
        svgEl('line', {
          x1: sx,
          y1: bodyTop - 2,
          x2: sx + 10,
          y2: 4,
          stroke: 'rgba(255, 245, 220, 0.22)',
          'stroke-width': 3
        })
      );
    }
  } else if (gift.wrapStyle === 'candy') {
    for (let sx = -halfW - 16; sx < halfW + 16; sx += 11) {
      patternGroup.appendChild(
        svgEl('line', {
          x1: sx,
          y1: bodyTop - 2,
          x2: sx + 14,
          y2: 4,
          stroke: 'rgba(196, 44, 58, 0.52)',
          'stroke-width': 4.5
        })
      );
    }
  } else if (gift.wrapStyle === 'dots') {
    for (let dy = bodyTop + 7; dy < -3; dy += 10) {
      for (let dx = -halfW + 7; dx < halfW - 4; dx += 11) {
        patternGroup.appendChild(
          svgEl('circle', {
            cx: dx + ((dy % 20) > 10 ? 3 : 0),
            cy: dy,
            r: 1.8,
            fill: 'rgba(255, 246, 224, 0.35)'
          })
        );
      }
    }
  } else if (gift.wrapStyle === 'stars') {
    for (const [sx, sy] of [
      [-halfW * 0.52, bodyTop + bodyH * 0.36],
      [halfW * 0.48, bodyTop + bodyH * 0.32],
      [-halfW * 0.42, bodyTop + bodyH * 0.74],
      [halfW * 0.52, bodyTop + bodyH * 0.72]
    ]) {
      patternGroup.appendChild(
        svgEl('polygon', {
          points: '0,-3.5 1,-1 3.5,0 1,1 0,3.5 -1,1 -3.5,0 -1,-1',
          fill: 'rgba(255, 235, 175, 0.52)',
          transform: `translate(${sx.toFixed(1)}, ${sy.toFixed(1)})`
        })
      );
    }
  } else if (gift.wrapStyle === 'twine') {
    patternGroup.appendChild(
      svgEl('rect', {
        x: -halfW,
        y: bodyTop + bodyH * 0.44,
        width: w,
        height: 3.5,
        fill: 'rgba(242, 228, 204, 0.45)'
      })
    );
  }
  g.appendChild(patternGroup);

  // Vertical satin ribbon on box body
  const ribbonW = Math.max(6, Math.round(w * 0.16));
  g.appendChild(
    svgEl('rect', {
      x: -ribbonW / 2,
      y: bodyTop,
      width: ribbonW,
      height: bodyH,
      fill: gift.ribbonColor
    })
  );

  // Horizontal ribbon band on box body (except twine already styled)
  g.appendChild(
    svgEl('rect', {
      x: -halfW,
      y: bodyTop + bodyH * 0.44,
      width: w,
      height: Math.max(4.5, ribbonW * 0.68),
      fill: gift.ribbonColor,
      opacity: 0.92
    })
  );

  // Warm interior glow visible only once unwrapped (`is-opened` CSS triggers lid lift)
  g.appendChild(
    svgEl('ellipse', {
      class: 'gift-inner-glow',
      cx: 0,
      cy: bodyTop,
      rx: halfW * 0.78,
      ry: 5.5,
      fill: '#ffe9a6',
      opacity: 0
    })
  );

  // Box Lid + Bow group (lifts & tilts softly when opened)
  const lidGroup = svgEl('g', { class: 'gift-lid-group' });
  const lidOverhang = 2.5;
  lidGroup.appendChild(
    svgEl('rect', {
      x: -halfW - lidOverhang,
      y: -h,
      width: w + lidOverhang * 2,
      height: lidH,
      rx: 2.8,
      fill: gift.boxColor,
      stroke: gift.boxDark,
      'stroke-width': 1.1
    })
  );
  // Subtle lid bottom rim shadow
  lidGroup.appendChild(
    svgEl('rect', {
      x: -halfW,
      y: bodyTop,
      width: w,
      height: 2.4,
      fill: 'rgba(0, 0, 0, 0.25)'
    })
  );
  // Lid ribbon band
  lidGroup.appendChild(
    svgEl('rect', {
      x: -ribbonW / 2,
      y: -h,
      width: ribbonW,
      height: lidH,
      fill: gift.ribbonColor
    })
  );

  // Lush double-loop ribbon bow on top of lid
  const bowY = -h;
  lidGroup.appendChild(
    svgEl('path', {
      d: `M 0 ${bowY} C -10 ${bowY - 12}, -18 ${bowY - 5}, -7 ${bowY + 0.5} Z M 0 ${bowY} C 10 ${bowY - 12}, 18 ${bowY - 5}, 7 ${bowY + 0.5} Z`,
      fill: gift.ribbonColor,
      stroke: 'rgba(0,0,0,0.18)',
      'stroke-width': 0.8
    })
  );
  lidGroup.appendChild(
    svgEl('circle', {
      cx: 0,
      cy: bowY - 1.5,
      r: 3.1,
      fill: gift.ribbonColor,
      stroke: 'rgba(0,0,0,0.2)',
      'stroke-width': 0.7
    })
  );

  // Little hanging cream paper gift tag
  lidGroup.appendChild(
    svgEl('polygon', {
      points: `${ribbonW * 0.4},${bowY + 1} ${ribbonW * 0.4 + 9},${bowY + 5} ${ribbonW * 0.4 + 7},${bowY + 13} ${ribbonW * 0.4 - 1},${bowY + 9}`,
      fill: '#fbf3e2',
      stroke: '#c69e56',
      'stroke-width': 0.8
    })
  );

  g.appendChild(lidGroup);
  return g;
}

/**
 * Builds crisp bespoke SVG artwork for each of the 12 revealed gift treasures
 * displayed inside the gift reveal modal (viewBox="-48 -48 96 96").
 */
export function buildGiftTreasureArt(gift, idPrefix = 'modal-gift') {
  const uid = `${idPrefix}-${gift.id}`;
  const g = svgEl('g', { class: 'gift-treasure-art' });
  const defs = svgEl('defs');
  g.appendChild(defs);

  switch (gift.giftType) {
    case 'snowglobe': {
      const glass = svgEl('radialGradient', { id: `${uid}-gl`, cx: '35%', cy: '30%', r: '70%' }, [
        svgEl('stop', { offset: '0%', 'stop-color': '#b8e3ff' }),
        svgEl('stop', { offset: '55%', 'stop-color': '#275987' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#0b1e36' })
      ]);
      const clip = svgEl('clipPath', { id: `${uid}-gc` }, [svgEl('circle', { cx: 0, cy: -5, r: 23 })]);
      defs.append(glass, clip);

      // Wooden carved base
      g.appendChild(svgEl('path', { d: 'M -18 15 L 18 15 L 22 28 L -22 28 Z', fill: '#5b3421', stroke: '#d6a452', 'stroke-width': 1.4 }));
      g.appendChild(svgEl('rect', { x: -13, y: 19, width: 26, height: 4.5, rx: 1.5, fill: '#d6a452' }));
      // Glass dome
      g.appendChild(svgEl('circle', { cx: 0, cy: -5, r: 23, fill: `url(#${uid}-gl)`, stroke: '#d5edff', 'stroke-width': 1.3 }));
      const scene = svgEl('g', { 'clip-path': `url(#${uid}-gc)` });
      scene.appendChild(svgEl('ellipse', { cx: 0, cy: 14, rx: 24, ry: 9, fill: '#eef7ff' }));
      // Tiny glowing cabin inside snowglobe
      scene.appendChild(svgEl('rect', { x: -8, y: -1, width: 16, height: 11, fill: '#633c26' }));
      scene.appendChild(svgEl('polygon', { points: '-11,-1 0,-10 11,-1', fill: '#e8f4ff' }));
      scene.appendChild(svgEl('rect', { x: -2.5, y: 2, width: 5, height: 5, fill: '#ffd87a' }));
      for (const [sx, sy] of [[-12, -14], [10, -16], [-14, 0], [13, -4], [0, -19]]) {
        scene.appendChild(svgEl('circle', { cx: sx, cy: sy, r: 1.5, fill: '#ffffff' }));
      }
      g.appendChild(scene);
      g.appendChild(svgEl('path', { d: 'M -14 -14 A 15 15 0 0 1 -3 -22', fill: 'none', stroke: 'rgba(255,255,255,0.75)', 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
      break;
    }

    case 'cocoa-blanket': {
      // Folded cozy tartan blanket
      g.appendChild(svgEl('rect', { x: -28, y: 6, width: 56, height: 19, rx: 5, fill: '#9f2334', stroke: '#6c121e', 'stroke-width': 1.2 }));
      g.appendChild(svgEl('line', { x1: -28, y1: 14, x2: 28, y2: 14, stroke: '#e8bc66', 'stroke-width': 2, opacity: 0.7 }));
      g.appendChild(svgEl('line', { x1: -10, y1: 6, x2: -10, y2: 25, stroke: '#19573f', 'stroke-width': 4, opacity: 0.65 }));
      g.appendChild(svgEl('line', { x1: 12, y1: 6, x2: 12, y2: 25, stroke: '#19573f', 'stroke-width': 4, opacity: 0.65 }));
      // Steaming mug resting atop
      g.appendChild(svgEl('path', { d: 'M 13 -12 C 22 -12 22 2 13 2', fill: 'none', stroke: '#fbf4e6', 'stroke-width': 3.5 }));
      g.appendChild(svgEl('rect', { x: -13, y: -16, width: 26, height: 24, rx: 5, fill: '#fbf4e6', stroke: '#d6c8b2', 'stroke-width': 1.2 }));
      g.appendChild(svgEl('ellipse', { cx: 0, cy: -16, rx: 12, ry: 3.5, fill: '#5b301c' }));
      // Marshmallows & steam
      g.appendChild(svgEl('rect', { x: -7, y: -19, width: 6, height: 5, rx: 1.5, fill: '#ffffff' }));
      g.appendChild(svgEl('rect', { x: 1, y: -18.5, width: 6, height: 5, rx: 1.5, fill: '#fff8ec' }));
      g.appendChild(svgEl('path', { d: 'M -5 -23 Q -8 -28 -4 -33 M 4 -24 Q 7 -29 3 -34', fill: 'none', stroke: 'rgba(255,248,232,0.72)', 'stroke-width': 1.8, 'stroke-linecap': 'round' }));
      break;
    }

    case 'journal': {
      g.appendChild(svgEl('rect', { x: -20, y: -24, width: 34, height: 48, rx: 4, fill: '#175940', stroke: '#e6be6c', 'stroke-width': 1.5 }));
      g.appendChild(svgEl('rect', { x: -20, y: -24, width: 7, height: 48, rx: 2, fill: '#0e3c2b' }));
      g.appendChild(svgEl('rect', { x: -7, y: -14, width: 15, height: 9, rx: 1.5, fill: '#f8edd7', stroke: '#d4a64a', 'stroke-width': 0.9 }));
      // Ribbon bookmark
      g.appendChild(svgEl('path', { d: 'M 4 24 L 4 32 L 7.5 29 L 11 32 L 11 24 Z', fill: '#c83444' }));
      // Brass fountain pen angled beside
      g.appendChild(svgEl('path', { d: 'M 19 -18 L 24 -16 L 20 18 L 16 24 L 15 17 Z', fill: '#e8c068', stroke: '#9f6d24', 'stroke-width': 1 }));
      break;
    }

    case 'musicbox': {
      g.appendChild(svgEl('rect', { x: -24, y: -4, width: 48, height: 26, rx: 4, fill: '#754225', stroke: '#e5b864', 'stroke-width': 1.5 }));
      // Open hinged lid
      g.appendChild(svgEl('path', { d: 'M -24 -4 L -18 -24 L 22 -24 L 24 -4 Z', fill: '#8e5432', stroke: '#e5b864', 'stroke-width': 1.2 }));
      // Golden musical notes floating out
      g.appendChild(svgEl('path', { d: 'M -6 -10 L -6 -22 L 4 -24 L 4 -12', fill: 'none', stroke: '#ffe18c', 'stroke-width': 2 }));
      g.appendChild(svgEl('circle', { cx: -8, cy: -10, r: 2.8, fill: '#ffe18c' }));
      g.appendChild(svgEl('circle', { cx: 2, cy: -12, r: 2.8, fill: '#ffe18c' }));
      // Winding key on side
      g.appendChild(svgEl('line', { x1: 24, y1: 9, x2: 31, y2: 9, stroke: '#f0c465', 'stroke-width': 2.5 }));
      g.appendChild(svgEl('circle', { cx: 33, cy: 6.5, r: 3, fill: 'none', stroke: '#f0c465', 'stroke-width': 1.8 }));
      g.appendChild(svgEl('circle', { cx: 33, cy: 11.5, r: 3, fill: 'none', stroke: '#f0c465', 'stroke-width': 1.8 }));
      break;
    }

    case 'socks': {
      const drawSock = (tx, ty, rot) => {
        const s = svgEl('g', { transform: `translate(${tx}, ${ty}) rotate(${rot})` });
        s.appendChild(svgEl('path', { d: 'M -9 -18 L 6 -18 L 7 4 C 16 6 18 14 11 18 C 3 21 -7 17 -10 10 Z', fill: '#c83444', stroke: '#7c1824', 'stroke-width': 1.1 }));
        s.appendChild(svgEl('rect', { x: -10.5, y: -22, width: 18, height: 7, rx: 3, fill: '#faf2e4' }));
        s.appendChild(svgEl('circle', { cx: 11.5, cy: 12, r: 4.5, fill: '#faf2e4' }));
        return s;
      };
      g.appendChild(drawSock(-11, 2, -8));
      g.appendChild(drawSock(11, 4, 9));
      break;
    }

    case 'cookies': {
      // Round festive tin base
      g.appendChild(svgEl('ellipse', { cx: 0, cy: 15, rx: 27, ry: 11, fill: '#a62637', stroke: '#f0c465', 'stroke-width': 1.5 }));
      g.appendChild(svgEl('ellipse', { cx: 0, cy: 4, rx: 27, ry: 12, fill: '#d64151', stroke: '#f0c465', 'stroke-width': 1.5 }));
      g.appendChild(svgEl('ellipse', { cx: 0, cy: 4, rx: 23, ry: 9, fill: '#572a18' }));
      // Star cookie & gingerbread heart peeking out
      g.appendChild(svgEl('polygon', { points: '-8,-14 -5,-7 2,-6 -3,-1 -1,6 -8,2 -15,6 -13,-1 -18,-6 -11,-7', fill: '#dda15e', stroke: '#fff7e8', 'stroke-width': 1.3 }));
      g.appendChild(svgEl('path', { d: 'M 10 3 C -2 -4 -3 -14 5 -17 C 9 -18 10 -13 10 -13 C 10 -13 11 -18 15 -17 C 23 -14 22 -4 10 3 Z', fill: '#b96f39', stroke: '#fff6e6', 'stroke-width': 1.5 }));
      break;
    }

    case 'candle': {
      const aura = svgEl('radialGradient', { id: `${uid}-ca`, cx: '50%', cy: '32%', r: '50%' }, [
        svgEl('stop', { offset: '0%', 'stop-color': '#fff3b8', 'stop-opacity': '0.9' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#ff9d2e', 'stop-opacity': '0' })
      ]);
      defs.appendChild(aura);
      g.appendChild(svgEl('circle', { cx: 0, cy: -14, r: 26, fill: `url(#${uid}-ca)` }));
      // Amber glass jar
      g.appendChild(svgEl('rect', { x: -16, y: -4, width: 32, height: 30, rx: 4, fill: '#9f4f22', stroke: '#eab664', 'stroke-width': 1.4 }));
      g.appendChild(svgEl('rect', { x: -10, y: 5, width: 20, height: 12, rx: 2, fill: '#fcf2de' }));
      g.appendChild(svgEl('ellipse', { cx: 0, cy: -4, rx: 16, ry: 4.2, fill: '#f7d8a3' }));
      // Flame
      g.appendChild(svgEl('path', { d: 'M 0 -22 C 5 -15 5 -8 0 -6 C -5 -8 -5 -15 0 -22 Z', fill: '#ffe585' }));
      g.appendChild(svgEl('path', { d: 'M 0 -17 C 2.5 -13 2.5 -9 0 -8 C -2.5 -9 -2.5 -13 0 -17 Z', fill: '#ffffff' }));
      break;
    }

    case 'telescope': {
      // Tripod legs
      g.appendChild(svgEl('line', { x1: 0, y1: 4, x2: -17, y2: 28, stroke: '#6c4228', 'stroke-width': 3.2, 'stroke-linecap': 'round' }));
      g.appendChild(svgEl('line', { x1: 0, y1: 4, x2: 17, y2: 28, stroke: '#6c4228', 'stroke-width': 3.2, 'stroke-linecap': 'round' }));
      g.appendChild(svgEl('line', { x1: 0, y1: 4, x2: 0, y2: 29, stroke: '#4c2c19', 'stroke-width': 3, 'stroke-linecap': 'round' }));
      // Angled brass barrel
      const scope = svgEl('g', { transform: 'rotate(-26)' });
      scope.appendChild(svgEl('rect', { x: -24, y: -4, width: 16, height: 8, rx: 2, fill: '#d49d44', stroke: '#8c5d19', 'stroke-width': 1 }));
      scope.appendChild(svgEl('rect', { x: -10, y: -6, width: 32, height: 12, rx: 2.5, fill: '#f0c465', stroke: '#9b6b1d', 'stroke-width': 1.1 }));
      scope.appendChild(svgEl('ellipse', { cx: 22, cy: 0, rx: 3.5, ry: 6.5, fill: '#9fd7ff', stroke: '#d49d44', 'stroke-width': 1.3 }));
      g.appendChild(scope);
      // Twinkling star above lens
      g.appendChild(svgEl('polygon', { points: '22,-22 23.8,-17 29,-16 24.5,-13 26,-8 22,-11 18,-8 19.5,-13 15,-16 20.2,-17', fill: '#ffe89e' }));
      break;
    }

    case 'camera': {
      // Polaroid print sticking out at bottom
      g.appendChild(svgEl('rect', { x: -14, y: 12, width: 28, height: 18, rx: 1.5, fill: '#ffffff', stroke: '#d2c9bc', 'stroke-width': 1 }));
      g.appendChild(svgEl('rect', { x: -11, y: 14, width: 22, height: 11, fill: '#1b533e' }));
      // Camera body
      g.appendChild(svgEl('rect', { x: -24, y: -16, width: 48, height: 32, rx: 6, fill: '#f5ece0', stroke: '#b99c7b', 'stroke-width': 1.5 }));
      g.appendChild(svgEl('rect', { x: -24, y: -4, width: 48, height: 6, fill: '#c83c4c' }));
      // Lens
      g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 10.5, fill: '#2a3441', stroke: '#d6a452', 'stroke-width': 2 }));
      g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 5.5, fill: '#141b24' }));
      g.appendChild(svgEl('circle', { cx: -2.5, cy: -2.5, r: 2, fill: 'rgba(255,255,255,0.65)' }));
      // Flash
      g.appendChild(svgEl('rect', { x: 11, y: -13, width: 8, height: 5.5, rx: 1.5, fill: '#ffe9a6', stroke: '#9f8769', 'stroke-width': 0.9 }));
      break;
    }

    case 'compass': {
      g.appendChild(svgEl('circle', { cx: 0, cy: -26, r: 4, fill: 'none', stroke: '#f0c465', 'stroke-width': 2.2 }));
      g.appendChild(svgEl('circle', { cx: 0, cy: 2, r: 23, fill: '#e8bc66', stroke: '#9d6c1e', 'stroke-width': 2 }));
      g.appendChild(svgEl('circle', { cx: 0, cy: 2, r: 18, fill: '#fbf4e2', stroke: '#b58336', 'stroke-width': 1.2 }));
      // Compass needle
      g.appendChild(svgEl('polygon', { points: '0,-13 4,2 0,0 -4,2', fill: '#c83444' }));
      g.appendChild(svgEl('polygon', { points: '0,17 4,2 0,0 -4,2', fill: '#273b4f' }));
      g.appendChild(svgEl('circle', { cx: 0, cy: 2, r: 2.8, fill: '#d6a452' }));
      break;
    }

    case 'evergreen': {
      // Terracotta pot
      g.appendChild(svgEl('path', { d: 'M -14 10 L 14 10 L 11 28 L -11 28 Z', fill: '#b85b3a', stroke: '#7c371e', 'stroke-width': 1.2 }));
      g.appendChild(svgEl('rect', { x: -16, y: 6, width: 32, height: 5.5, rx: 2, fill: '#c96a46' }));
      // Baby evergreen sapling
      g.appendChild(svgEl('polygon', { points: '0,-12 -15,6 15,6', fill: '#1a684a' }));
      g.appendChild(svgEl('polygon', { points: '0,-24 -11,-4 11,-4', fill: '#26845e' }));
      // Tiny robin perched on pot rim
      g.appendChild(svgEl('ellipse', { cx: 14, cy: 1, rx: 5.5, ry: 4.2, fill: '#754e38' }));
      g.appendChild(svgEl('circle', { cx: 12.5, cy: 2.2, r: 2.6, fill: '#df553e' }));
      g.appendChild(svgEl('polygon', { points: '19,0 22,1 19,2', fill: '#eab654' }));
      break;
    }

    case 'locket':
    default: {
      const gold = svgEl('radialGradient', { id: `${uid}-lk`, cx: '35%', cy: '32%', r: '70%' }, [
        svgEl('stop', { offset: '0%', 'stop-color': '#fff6d1' }),
        svgEl('stop', { offset: '45%', 'stop-color': '#f0c465' }),
        svgEl('stop', { offset: '100%', 'stop-color': '#9f6c1e' })
      ]);
      defs.appendChild(gold);
      // Delicate chain arc
      g.appendChild(svgEl('path', { d: 'M -18 -26 Q 0 -10 18 -26', fill: 'none', stroke: '#e8bc66', 'stroke-width': 1.8, 'stroke-dasharray': '2.5 1.5' }));
      // Sculpted golden heart locket
      g.appendChild(
        svgEl('path', {
          d: 'M 0 24 C -24 8 -27 -14 -12 -20 C -3 -23 0 -13 0 -13 C 0 -13 3 -23 12 -20 C 27 -14 24 8 0 24 Z',
          fill: `url(#${uid}-lk)`,
          stroke: '#8a5916',
          'stroke-width': 1.3
        })
      );
      // Ruby star center inset
      g.appendChild(
        svgEl('path', {
          d: 'M 0 9 C -8 3 -9 -5 -4 -7 C -1 -8 0 -4 0 -4 C 0 -4 1 -8 4 -7 C 9 -5 8 3 0 9 Z',
          fill: '#9e2135',
          stroke: '#fff2cc',
          'stroke-width': 1
        })
      );
      break;
    }
  }

  return g;
}
