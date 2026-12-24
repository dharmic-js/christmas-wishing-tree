import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createGlowSpriteTexture } from './textures.js';

/**
 * Procedurally creates a warm walnut wood grain CanvasTexture.
 */
function createWalnutTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#4e2e1d';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 2) {
    const wave = Math.sin(y * 0.14) * 8 + Math.cos(y * 0.05) * 6;
    const tone = 68 + Math.floor(Math.sin(y * 0.18 + 0.5) * 14);
    ctx.strokeStyle = `rgba(${tone}, ${Math.floor(tone * 0.56)}, ${Math.floor(tone * 0.34)}, 0.45)`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + wave * 0.5, 170, y - wave * 0.5, 256, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Creates a grooved 12-inch vinyl record CanvasTexture with crimson & gold center label
 * so rotation on the platter is unmistakably visible.
 */
function createVinylDiscTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#111216';
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.49, 0, Math.PI * 2);
  ctx.fill();

  // Outer glossy dead-wax edge
  ctx.strokeStyle = '#25272d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.475, 0, Math.PI * 2);
  ctx.stroke();

  // Microgrooves with subtle anisotropic sheen streaks
  for (let r = size * 0.21; r < size * 0.465; r += 3.2) {
    const shade = Math.sin(r * 0.55) > 0 ? 'rgba(65, 68, 78, 0.32)' : 'rgba(20, 22, 26, 0.55)';
    ctx.strokeStyle = shade;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Asymmetric specular sheen wedges so spinning is immediately noticeable
  const grad1 = ctx.createLinearGradient(0, 0, size, size);
  grad1.addColorStop(0, 'rgba(255, 255, 255, 0.0)');
  grad1.addColorStop(0.45, 'rgba(220, 225, 240, 0.14)');
  grad1.addColorStop(0.55, 'rgba(255, 255, 255, 0.02)');
  grad1.addColorStop(1, 'rgba(220, 225, 240, 0.10)');
  ctx.fillStyle = grad1;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.46, 0, Math.PI * 2);
  ctx.fill();

  // Crimson & gold record center label
  const labelGrad = ctx.createRadialGradient(cx - 12, cy - 12, 8, cx, cy, size * 0.185);
  labelGrad.addColorStop(0, '#c63d3d');
  labelGrad.addColorStop(0.72, '#8b1e24');
  labelGrad.addColorStop(1, '#581116');
  ctx.fillStyle = labelGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.185, 0, Math.PI * 2);
  ctx.fill();

  // Gold foil border ring + off-center side marker stripe
  ctx.strokeStyle = '#f2cc7e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.168, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#fae1a5';
  ctx.fillRect(cx + 16, cy - 4, 46, 8);

  // Title typography on label
  ctx.fillStyle = '#fff5df';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ALWAYS', cx, cy - 26);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#f4d38a';
  ctx.fillText('33 1/3 RPM', cx, cy + 40);

  // Center spindle hole
  ctx.fillStyle = '#181818';
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.022, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Draws a crisp glowing musical note sprite texture on a transparent canvas.
 */
function createMusicNoteTexture(glyph, fillHex, glowHex) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);

  // Soft circular halo behind the symbol
  const halo = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size * 0.44);
  halo.addColorStop(0, glowHex);
  halo.addColorStop(0.55, glowHex.replace('0.85', '0.28'));
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.shadowColor = fillHex;
  ctx.shadowBlur = 14;
  ctx.fillStyle = fillHex;
  ctx.font = 'bold 74px "Segoe UI Symbol", "Apple Symbols", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(glyph, size / 2, size / 2 + 4);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the realistic 3D walnut vinyl console, spinning turntable, tonearm,
 * floating illuminated musical tune symbols, and interactive hit target.
 */
export function buildVinylPlayer3D() {
  const root = new THREE.Group();
  root.name = 'VinylPlayerGroup';
  // Positioned right beside the left armrest of the plush couch, angled gently toward the room
  root.position.set(-5.06, 0, -0.94);
  root.rotation.y = 0.42;

  const walnutTex = createWalnutTexture();
  const vinylTex = createVinylDiscTexture();

  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.52,
    metalness: 0.06,
  });

  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x351e13,
    roughness: 0.62,
    metalness: 0.05,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd9ad5b,
    roughness: 0.28,
    metalness: 0.85,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdce2ea,
    roughness: 0.2,
    metalness: 0.9,
  });

  const gunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x22252b,
    roughness: 0.42,
    metalness: 0.55,
  });

  // ── 1. Mid-Century Walnut Record Stand ──────────────────────────────────────
  const standW = 0.82;
  const standD = 0.50;
  const topY = 0.64;

  // 4 tapered splayed legs
  const legGeom = new THREE.CylinderGeometry(0.022, 0.013, 0.28, 12);
  const footGeom = new THREE.CylinderGeometry(0.014, 0.012, 0.04, 12);
  const legOffsets = [
    [-standW * 0.42, -standD * 0.38, -0.07, 0.07],
    [standW * 0.42, -standD * 0.38, 0.07, 0.07],
    [-standW * 0.42, standD * 0.38, -0.07, -0.07],
    [standW * 0.42, standD * 0.38, 0.07, -0.07],
  ];
  legOffsets.forEach(([lx, lz, rz, rx]) => {
    const leg = new THREE.Mesh(legGeom, darkWoodMat);
    leg.position.set(lx, 0.14, lz);
    leg.rotation.set(rx, 0, rz);
    leg.castShadow = true;
    leg.receiveShadow = true;
    root.add(leg);

    const brassTip = new THREE.Mesh(footGeom, brassMat);
    brassTip.position.set(lx * 1.03, 0.02, lz * 1.03);
    root.add(brassTip);
  });

  // Lower shelf, cabinet sides, back, and top surface
  const lowerShelf = new THREE.Mesh(
    new RoundedBoxGeometry(standW, 0.028, standD, 3, 0.008),
    walnutMat
  );
  lowerShelf.position.set(0, 0.27, 0);
  lowerShelf.castShadow = true;
  lowerShelf.receiveShadow = true;
  root.add(lowerShelf);

  const topBoard = new THREE.Mesh(
    new RoundedBoxGeometry(standW, 0.032, standD, 3, 0.009),
    walnutMat
  );
  topBoard.position.set(0, topY - 0.016, 0);
  topBoard.castShadow = true;
  topBoard.receiveShadow = true;
  root.add(topBoard);

  const sidePanelGeom = new RoundedBoxGeometry(0.028, 0.36, standD - 0.02, 2, 0.006);
  [-standW / 2 + 0.02, standW / 2 - 0.02].forEach((sx) => {
    const side = new THREE.Mesh(sidePanelGeom, walnutMat);
    side.position.set(sx, 0.455, 0);
    side.castShadow = true;
    side.receiveShadow = true;
    root.add(side);
  });

  const backPanel = new THREE.Mesh(
    new THREE.BoxGeometry(standW - 0.04, 0.36, 0.02),
    darkWoodMat
  );
  backPanel.position.set(0, 0.455, -standD / 2 + 0.015);
  root.add(backPanel);

  // Brass wire divider inside record cubby
  const divider = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.32, standD - 0.08), brassMat);
  divider.position.set(-0.08, 0.45, 0.01);
  root.add(divider);

  // Row of vinyl album sleeves tucked in lower stand
  const sleeveColors = [
    0x8b2e2e, 0xd8b473, 0x26483e, 0x3b4d70, 0xc76d3b, 0x5c2e48, 0xdfd3bf, 0x734b30, 0x2e4a44,
  ];
  const sleeveGeom = new THREE.BoxGeometry(0.018, 0.31, 0.32);
  sleeveColors.forEach((col, idx) => {
    const sleeve = new THREE.Mesh(
      sleeveGeom,
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.72 })
    );
    const xPos = -0.34 + idx * 0.026 + (idx > 4 ? 0.05 : 0);
    sleeve.position.set(xPos, 0.44, 0.02);
    sleeve.rotation.z = idx % 3 === 0 ? -0.045 : 0.02;
    sleeve.castShadow = true;
    root.add(sleeve);
  });

  // ── 2. Turntable Plinth, Platter & Spinning Vinyl ──────────────────────────
  const turntableGroup = new THREE.Group();
  turntableGroup.position.set(0, topY, 0.01);
  root.add(turntableGroup);

  // 4 isolation feet under plinth
  const isoFootGeom = new THREE.CylinderGeometry(0.018, 0.02, 0.018, 16);
  [
    [-0.23, -0.17],
    [0.23, -0.17],
    [-0.23, 0.17],
    [0.23, 0.17],
  ].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(isoFootGeom, brassMat);
    foot.position.set(fx, 0.009, fz);
    turntableGroup.add(foot);
  });

  // Walnut plinth
  const plinth = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.068, 0.44, 4, 0.012),
    walnutMat
  );
  plinth.position.set(0, 0.052, 0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  turntableGroup.add(plinth);

  // Dark metallic top deck inset
  const deckInset = new THREE.Mesh(
    new RoundedBoxGeometry(0.51, 0.01, 0.39, 2, 0.004),
    gunmetalMat
  );
  deckInset.position.set(0, 0.088, 0);
  deckInset.receiveShadow = true;
  turntableGroup.add(deckInset);

  // Aluminum platter + vinyl record group (spins!)
  const platterSpinGroup = new THREE.Group();
  platterSpinGroup.position.set(-0.055, 0.095, 0.01);
  turntableGroup.add(platterSpinGroup);

  const aluminumPlatter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.186, 0.02, 64),
    chromeMat
  );
  aluminumPlatter.position.y = 0.01;
  aluminumPlatter.castShadow = true;
  aluminumPlatter.receiveShadow = true;
  platterSpinGroup.add(aluminumPlatter);

  // Vinyl disc (mapped with microgroove & crimson/gold label on top face)
  const vinylSideMat = new THREE.MeshStandardMaterial({
    color: 0x0f1014,
    roughness: 0.25,
    metalness: 0.18,
  });
  const vinylTopMat = new THREE.MeshStandardMaterial({
    map: vinylTex,
    roughness: 0.22,
    metalness: 0.28,
  });
  const vinylDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.172, 0.172, 0.006, 64),
    [vinylSideMat, vinylTopMat, vinylSideMat]
  );
  vinylDisc.position.y = 0.023;
  vinylDisc.castShadow = true;
  vinylDisc.receiveShadow = true;
  platterSpinGroup.add(vinylDisc);

  // Brushed chrome center spindle
  const spindle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0055, 0.0055, 0.022, 16),
    chromeMat
  );
  spindle.position.y = 0.032;
  platterSpinGroup.add(spindle);

  // ── 3. Articulated S-Shaped Chrome Tonearm ──────────────────────────────────
  const tonearmBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.038, 0.028, 24),
    gunmetalMat
  );
  tonearmBase.position.set(0.19, 0.104, -0.115);
  turntableGroup.add(tonearmBase);

  const tonearmPivot = new THREE.Group();
  tonearmPivot.position.set(0.19, 0.132, -0.115);
  turntableGroup.add(tonearmPivot);

  const gimbal = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.032, 16), chromeMat);
  tonearmPivot.add(gimbal);

  // Counterweight behind pivot
  const counterweight = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.034, 20),
    brassMat
  );
  counterweight.rotation.x = Math.PI / 2;
  counterweight.position.set(0, 0.008, -0.045);
  tonearmPivot.add(counterweight);

  // Graceful curved tonearm tube reaching over the spinning grooves
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.008, -0.048),
    new THREE.Vector3(0, 0.011, 0.035),
    new THREE.Vector3(-0.022, 0.009, 0.135),
    new THREE.Vector3(-0.068, 0.002, 0.218),
  ]);
  const armTube = new THREE.Mesh(
    new THREE.TubeGeometry(armCurve, 24, 0.0042, 10, false),
    chromeMat
  );
  tonearmPivot.add(armTube);

  // Headshell + cartridge + stylus needle
  const headshell = new THREE.Mesh(
    new RoundedBoxGeometry(0.018, 0.009, 0.036, 2, 0.002),
    gunmetalMat
  );
  headshell.position.set(-0.075, -0.001, 0.228);
  headshell.rotation.y = 0.34;
  tonearmPivot.add(headshell);

  const cartridge = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.009, 0.016), brassMat);
  cartridge.position.set(-0.078, -0.007, 0.232);
  cartridge.rotation.y = 0.34;
  tonearmPivot.add(cartridge);

  // Default playing angle resting cleanly over the outer grooves
  tonearmPivot.rotation.y = -0.26;

  // Front controls: brushed brass volume knob, cue toggle, amber status LED
  const volumeKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.024, 0.018, 24),
    brassMat
  );
  volumeKnob.position.set(0.195, 0.10, 0.145);
  turntableGroup.add(volumeKnob);

  const cueSwitch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.012, 0.014, 16),
    chromeMat
  );
  cueSwitch.position.set(0.195, 0.098, 0.088);
  turntableGroup.add(cueSwitch);

  const ledMat = new THREE.MeshBasicMaterial({ color: 0xffc864 });
  const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 12, 12), ledMat);
  statusLed.position.set(0.155, 0.096, 0.165);
  turntableGroup.add(statusLed);

  // ── 4. Open Hinged Acrylic Dust Cover ───────────────────────────────────────
  const dustCoverPivot = new THREE.Group();
  dustCoverPivot.position.set(0, 0.092, -0.21);
  dustCoverPivot.rotation.x = -0.82; // Tilted warmly open ~47 deg
  turntableGroup.add(dustCoverPivot);

  const acrylicMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8eff8,
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0.05,
    transmission: 0.35,
    depthWrite: false,
  });
  const coverBox = new THREE.Mesh(
    new RoundedBoxGeometry(0.55, 0.055, 0.43, 2, 0.006),
    acrylicMat
  );
  coverBox.position.set(0, 0.028, 0.215);
  dustCoverPivot.add(coverBox);

  // Local warm ambient glow over spinning record
  const vinylGlowLight = new THREE.PointLight(0xffbe72, 0.55, 2.5, 2);
  vinylGlowLight.position.set(0, 0.36, 0.06);
  turntableGroup.add(vinylGlowLight);

  // ── 5. Floating Animated Song Tune Symbols (♪ ♫ ♩ ♬) ──────────────────────
  const notesGroup = new THREE.Group();
  notesGroup.position.set(-0.04, topY + 0.16, 0.02);
  root.add(notesGroup);

  const noteSpecs = [
    { glyph: '♪', color: '#ffd984', glow: 'rgba(255, 204, 102, 0.85)' },
    { glyph: '♫', color: '#ffbfa3', glow: 'rgba(255, 148, 120, 0.85)' },
    { glyph: '♩', color: '#fff1c9', glow: 'rgba(255, 224, 145, 0.85)' },
    { glyph: '♬', color: '#ffc98b', glow: 'rgba(255, 178, 92, 0.85)' },
  ];
  const noteTextures = noteSpecs.map((spec) =>
    createMusicNoteTexture(spec.glyph, spec.color, spec.glow)
  );
  const sparkleTex = createGlowSpriteTexture('#fff2cc', '#e8a24a');

  const noteParticles = [];
  const NOTE_COUNT = 16;

  for (let i = 0; i < NOTE_COUNT; i++) {
    const tex = noteTextures[i % noteTextures.length];
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sprite = new THREE.Sprite(mat);
    const scaleBase = 0.21 + (i % 4) * 0.034;
    sprite.scale.set(scaleBase, scaleBase, 1);
    notesGroup.add(sprite);

    noteParticles.push({
      sprite,
      mat,
      phase: i / NOTE_COUNT,
      duration: 3.4 + (i % 5) * 0.35,
      scaleBase,
      radiusX: 0.11 + (i % 3) * 0.045,
      radiusZ: 0.09 + ((i + 1) % 3) * 0.04,
      spiralSpeed: (i % 2 === 0 ? 1 : -1) * (1.5 + (i % 3) * 0.45),
      spiralOffset: (i / NOTE_COUNT) * Math.PI * 2,
      maxRise: 1.25 + (i % 4) * 0.16,
      tiltAmp: 0.18 + (i % 3) * 0.06,
    });
  }

  // Soft rising golden dust sparkles mixed into the musical stream
  const noteSparkles = [];
  for (let i = 0; i < 8; i++) {
    const mat = new THREE.SpriteMaterial({
      map: sparkleTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(0.065, 0.065, 1);
    notesGroup.add(sprite);
    noteSparkles.push({
      sprite,
      mat,
      phase: (i + 0.5) / 8,
      duration: 2.8 + (i % 3) * 0.4,
      angleOffset: i * 0.95,
    });
  }

  // ── 6. Raycast Hit Mesh for Click-to-Toggle ─────────────────────────────────
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.85, 0.56),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.set(0, 0.43, 0);
  hitMesh.userData = { isVinylPlayer: true };
  root.add(hitMesh);

  let isPlayingState = true;
  let hoveredState = false;
  let spinVelocity = 1; // 1 = full 33⅓ RPM, 0 = paused
  let activeNotesGain = 1;

  function setPlaying(playing) {
    isPlayingState = Boolean(playing);
    ledMat.color.setHex(isPlayingState ? 0xffc864 : 0x6b3a2e);
  }

  function setHovered(hovered) {
    hoveredState = Boolean(hovered);
  }

  function update(elapsed, delta) {
    const dt = Math.min(delta, 0.05);

    // Smooth platter motor spin-up / coast-down at ~33⅓ RPM (3.49 rad/s)
    const targetVel = isPlayingState ? 1 : 0;
    spinVelocity += (targetVel - spinVelocity) * Math.min(1, dt * 3.8);
    platterSpinGroup.rotation.y -= spinVelocity * 3.49 * dt;

    // Gentle tonearm tracking sway when playing, lifted outward when paused
    const targetArmAngle = isPlayingState
      ? -0.26 - Math.sin(elapsed * 0.45) * 0.012
      : -0.58;
    tonearmPivot.rotation.y += (targetArmAngle - tonearmPivot.rotation.y) * Math.min(1, dt * 4.2);

    // Amber light pulse gently matching ~68 BPM heartbeat + hover accent
    const beatPulse = isPlayingState ? 0.5 + 0.14 * Math.sin(elapsed * 7.12) : 0.14;
    vinylGlowLight.intensity = beatPulse + (hoveredState ? 0.35 : 0);

    // Smooth fade factor for floating song tune symbols
    const targetGain = isPlayingState ? 1 : 0;
    activeNotesGain += (targetGain - activeNotesGain) * Math.min(1, dt * 2.5);

    // Animate rising & swaying musical tune symbols (♪ ♫ ♩ ♬)
    for (let i = 0; i < noteParticles.length; i++) {
      const p = noteParticles[i];
      p.phase = (p.phase + (dt / p.duration) * (0.25 + 0.75 * spinVelocity)) % 1;
      const t = p.phase;

      // Bell-curve fade in & out
      let alpha = 1;
      if (t < 0.16) {
        alpha = t / 0.16;
      } else if (t > 0.68) {
        alpha = (1 - t) / 0.32;
      }
      alpha = Math.max(0, Math.min(1, alpha)) * activeNotesGain;

      const angle = elapsed * p.spiralSpeed + p.spiralOffset + t * 2.4;
      const spread = 0.35 + t * 0.95;
      p.sprite.position.set(
        Math.cos(angle) * p.radiusX * spread,
        0.04 + Math.pow(t, 0.92) * p.maxRise,
        Math.sin(angle) * p.radiusZ * spread
      );

      const scale = p.scaleBase * (0.55 + Math.sin(Math.min(Math.PI, t * Math.PI)) * 0.68);
      p.sprite.scale.set(scale, scale, 1);
      p.mat.opacity = alpha * 0.94;
      p.mat.rotation = Math.sin(elapsed * 2.1 + p.spiralOffset) * p.tiltAmp;
      p.sprite.visible = p.mat.opacity > 0.01;
    }

    for (let i = 0; i < noteSparkles.length; i++) {
      const s = noteSparkles[i];
      s.phase = (s.phase + (dt / s.duration) * (0.2 + 0.8 * spinVelocity)) % 1;
      const t = s.phase;
      const fade = Math.sin(t * Math.PI) * activeNotesGain;
      const ang = t * 5.2 + s.angleOffset;
      s.sprite.position.set(
        Math.cos(ang) * (0.06 + t * 0.16),
        0.02 + t * 1.15,
        Math.sin(ang) * (0.06 + t * 0.16)
      );
      s.mat.opacity = fade * 0.72;
      s.sprite.visible = s.mat.opacity > 0.01;
    }
  }

  return {
    vinylGroup: root,
    hitMeshes: [hitMesh],
    setPlaying,
    setHovered,
    isPlaying: () => isPlayingState,
    update,
  };
}
