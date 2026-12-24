import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  createBraidedRugTexture,
  createFabricTextures,
  createFloorboardTextures,
  createGlowSpriteTexture,
  createLogWallTextures,
  createStoneTexture,
  createTartanTexture
} from './textures.js';

/**
 * Builds the full-scale 3D wooden winter cabin interior:
 * - Enclosing cedar log walls, ceiling rafters, and varnished oak floorboards
 * - Recessed frost-rimmed cabin window looking onto 3D snowy hills, pines, stars, and falling 3D snow
 * - Plush upholstered 3D cabin sofa with throw pillows, knitted blanket, side table, warm lamp & cocoa
 * - Stacked river-stone 3D fireplace with oak mantel, garlands, candles, stockings, burning logs & flickering flames
 */
export function buildCabinEnvironment(scene) {
  const cabinGroup = new THREE.Group();
  const updaters = [];

  const logTex = createLogWallTextures(3.2, 2.2);
  const logTexSide = createLogWallTextures(3.8, 2.2);
  const floorTex = createFloorboardTextures(5.2, 4.4);
  const rugTex = createBraidedRugTexture();
  const sofaTex = createFabricTextures('#2d5240', 6);
  const throwTex = createFabricTextures('#932231', 5);
  const pillowKnitTex = createFabricTextures('#efe3cf', 5);
  const tartanTex = createTartanTexture(2);
  const stoneTex = createStoneTexture('#5d534d');

  const logWallMat = new THREE.MeshStandardMaterial({
    map: logTex.map,
    bumpMap: logTex.bumpMap,
    bumpScale: 0.055,
    roughness: 0.78,
    metalness: 0.02
  });

  const sideWallMat = new THREE.MeshStandardMaterial({
    map: logTexSide.map,
    bumpMap: logTexSide.bumpMap,
    bumpScale: 0.055,
    roughness: 0.8,
    metalness: 0.02
  });

  const timberBeamMat = new THREE.MeshStandardMaterial({
    color: '#2c170d',
    bumpMap: logTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.82
  });

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex.map,
    roughnessMap: floorTex.roughnessMap,
    bumpMap: floorTex.bumpMap,
    bumpScale: 0.02,
    roughness: 0.62,
    metalness: 0.04
  });

  // 1. Oak Floor & Ceiling + Side/Back Log Walls (Full enclosing room, z = -4.2 to +9.5)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 15), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  cabinGroup.add(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(16, 15), timberBeamMat);
  ceiling.position.y = 5.65;
  ceiling.rotation.x = Math.PI / 2;
  cabinGroup.add(ceiling);

  // Heavy exposed wooden ceiling rafters
  for (const bz of [-3.4, -1.3, 0.8, 2.9, 5.0]) {
    const beam = new THREE.Mesh(new RoundedBoxGeometry(15.2, 0.28, 0.32, 2, 0.03), timberBeamMat);
    beam.position.set(0, 5.52, bz);
    beam.castShadow = true;
    cabinGroup.add(beam);
  }

  // Side walls (x = -7.2 and x = +7.2) + behind-camera wall (z = +9.5)
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 5.7), sideWallMat);
  leftWall.position.set(-7.2, 2.85, 2.6);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.receiveShadow = true;
  cabinGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 5.7), sideWallMat);
  rightWall.position.set(7.2, 2.85, 2.6);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.receiveShadow = true;
  cabinGroup.add(rightWall);

  const rearWall = new THREE.Mesh(new THREE.PlaneGeometry(15, 5.7), logWallMat);
  rearWall.position.set(0, 2.85, 9.5);
  rearWall.rotation.y = Math.PI;
  cabinGroup.add(rearWall);

  // Back wall (z = -4.2) built cleanly around the recessed 3D window opening:
  // Window opening spans x = -4.85 to -2.15 (width 2.70), y = 1.45 to 3.70 (height 2.25)
  const addBackWallPanel = (x0, x1, y0, y1) => {
    const w = x1 - x0;
    const h = y1 - y0;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.28), logWallMat);
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, -4.28);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    cabinGroup.add(mesh);
  };
  addBackWallPanel(-7.4, -4.85, 0, 5.7); // far left
  addBackWallPanel(-2.15, 7.4, 0, 5.7); // center & right
  addBackWallPanel(-4.85, -2.15, 0, 1.45); // below sill
  addBackWallPanel(-4.85, -2.15, 3.7, 5.7); // above header

  // Vertical corner logs & baseboard trim
  for (const cx of [-7.1, 7.1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 5.7, 14), timberBeamMat);
    post.position.set(cx, 2.85, -4.15);
    cabinGroup.add(post);
  }
  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.16, 0.08), timberBeamMat);
  baseboard.position.set(0, 0.08, -4.12);
  cabinGroup.add(baseboard);

  // 2. Braided Woven Hearth Rug beneath the Tree & Gifts
  const rugGeo = new THREE.CylinderGeometry(2.65, 2.68, 0.028, 48);
  const rugMat = new THREE.MeshStandardMaterial({
    map: rugTex.map,
    bumpMap: rugTex.bumpMap,
    bumpScale: 0.025,
    roughness: 0.92
  });
  const rug = new THREE.Mesh(rugGeo, rugMat);
  rug.position.set(0, 0.015, -1.25);
  rug.scale.set(1.08, 1, 0.84);
  rug.receiveShadow = true;
  cabinGroup.add(rug);

  // 3. Recessed 3D Cabin Window + Snowy Winter Landscape & Falling 3D Snow Outside
  const windowLights = buildCabinWindowAndExterior(cabinGroup, updaters, timberBeamMat);

  // 4. Plush 3D Upholstered Cabin Couch + Side Table + Lamp + Cocoa
  buildPlushCouchArea(cabinGroup, updaters, {
    sofaTex,
    throwTex,
    pillowKnitTex,
    tartanTex,
    timberBeamMat
  });

  // 5. Realistic Stacked River-Stone 3D Fireplace + Crackling Flames + Mantel Stockings
  const fireplaceControls = buildStoneFireplace(cabinGroup, updaters, {
    stoneTex,
    timberBeamMat,
    throwTex
  });

  scene.add(cabinGroup);

  return {
    cabinGroup,
    windowLights,
    fireplaceControls,
    update(elapsed, delta) {
      for (const fn of updaters) fn(elapsed, delta);
    }
  };
}

function buildCabinWindowAndExterior(cabinGroup, updaters, frameMat) {
  const wx = -3.5;
  const wy = 2.575;
  const ww = 2.7;
  const wh = 2.25;
  const wz = -4.22;

  // Timber frame & deep window sill
  const sill = new THREE.Mesh(new RoundedBoxGeometry(ww + 0.36, 0.1, 0.42, 2, 0.02), frameMat);
  sill.position.set(wx, wy - wh / 2 - 0.03, wz + 0.04);
  sill.castShadow = true;
  sill.receiveShadow = true;
  cabinGroup.add(sill);

  const header = new THREE.Mesh(new RoundedBoxGeometry(ww + 0.32, 0.12, 0.36, 2, 0.02), frameMat);
  header.position.set(wx, wy + wh / 2 + 0.04, wz);
  header.castShadow = true;
  cabinGroup.add(header);

  for (const sx of [wx - ww / 2 - 0.05, wx + ww / 2 + 0.05]) {
    const jamb = new THREE.Mesh(new RoundedBoxGeometry(0.11, wh + 0.1, 0.34, 2, 0.02), frameMat);
    jamb.position.set(sx, wy, wz);
    jamb.castShadow = true;
    cabinGroup.add(jamb);
  }

  // Wooden cross mullions
  const vMullion = new THREE.Mesh(new THREE.BoxGeometry(0.075, wh, 0.09), frameMat);
  vMullion.position.set(wx, wy, wz - 0.02);
  vMullion.castShadow = true;
  cabinGroup.add(vMullion);

  const hMullion = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.075, 0.09), frameMat);
  hMullion.position.set(wx, wy, wz - 0.02);
  hMullion.castShadow = true;
  cabinGroup.add(hMullion);

  // Subtle translucent frosted glass panes
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#d8edff',
    transparent: true,
    opacity: 0.16,
    roughness: 0.16,
    metalness: 0.05,
    reflectivity: 0.65,
    depthWrite: false
  });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), glassMat);
  glass.position.set(wx, wy, wz - 0.04);
  cabinGroup.add(glass);

  // Draped pine garland & twinkling bulbs above window
  const pineMat = new THREE.MeshStandardMaterial({ color: '#144c34', roughness: 0.86 });
  const garlandCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(wx - ww / 2 - 0.12, wy + wh / 2 + 0.04, wz + 0.18),
    new THREE.Vector3(wx - 0.55, wy + wh / 2 - 0.12, wz + 0.22),
    new THREE.Vector3(wx, wy + wh / 2 - 0.16, wz + 0.23),
    new THREE.Vector3(wx + 0.55, wy + wh / 2 - 0.12, wz + 0.22),
    new THREE.Vector3(wx + ww / 2 + 0.12, wy + wh / 2 + 0.04, wz + 0.18)
  ]);
  const garlandMesh = new THREE.Mesh(new THREE.TubeGeometry(garlandCurve, 28, 0.085, 8, false), pineMat);
  cabinGroup.add(garlandMesh);

  const glowTex = createGlowSpriteTexture('#fff9dc', 'rgba(248, 198, 92, 0.55)');
  const windowLights = [];
  for (let i = 1; i < 8; i++) {
    const pt = garlandCurve.getPoint(i / 8);
    const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff3c4' });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), bulbMat);
    bulb.position.copy(pt).add(new THREE.Vector3(0, -0.02, 0.07));
    cabinGroup.add(bulb);

    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.7
      })
    );
    sprite.position.copy(bulb.position);
    sprite.scale.set(0.28, 0.28, 1);
    cabinGroup.add(sprite);
    windowLights.push({ bulb, bulbMat, sprite, phase: i * 0.9 });
  }

  // Outdoor 3D Winter Night World visible outside the window (z = -4.7 to -14)
  const outsideGroup = new THREE.Group();
  const skyMat = new THREE.MeshBasicMaterial({ color: '#071424' });
  const skyBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(28, 14), skyMat);
  skyBackdrop.position.set(wx - 2.5, 3.6, -13.5);
  outsideGroup.add(skyBackdrop);

  // Moonlight glow moon in window sky
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 20, 20),
    new THREE.MeshBasicMaterial({ color: '#edf6ff' })
  );
  moonMesh.position.set(wx + 0.75, 3.65, -12.6);
  outsideGroup.add(moonMesh);

  // Snowy outdoor rolling hill (strictly outside the cabin back wall z <= -5.0)
  const snowHillGeo = new THREE.PlaneGeometry(26, 7.6, 32, 16);
  const pos = snowHillGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const zLift = Math.sin(px * 0.45) * 0.28 + Math.cos(py * 0.5) * 0.2;
    pos.setZ(i, zLift);
  }
  snowHillGeo.computeVertexNormals();
  const snowHillMat = new THREE.MeshStandardMaterial({ color: '#dcebf7', roughness: 0.88 });
  const snowHill = new THREE.Mesh(snowHillGeo, snowHillMat);
  snowHill.rotation.x = -Math.PI / 2;
  snowHill.position.set(wx - 2.0, 1.24, -8.8);
  outsideGroup.add(snowHill);

  // Outdoor snow-laden 3D pine trees
  const outPineMat = new THREE.MeshStandardMaterial({ color: '#0c2924', roughness: 0.9 });
  const snowCapMat = new THREE.MeshStandardMaterial({ color: '#e6f2fc', roughness: 0.85 });
  const outTreeSpecs = [
    [-4.55, 1.3, -6.2, 1.05],
    [-3.9, 1.35, -7.8, 1.3],
    [-2.85, 1.3, -6.6, 1.15],
    [-2.15, 1.38, -8.6, 1.4],
    [-5.1, 1.36, -8.4, 1.35],
    [-3.35, 1.42, -9.8, 1.55]
  ];
  for (const [tx, ty, tz, s] of outTreeSpecs) {
    const tGrp = new THREE.Group();
    for (let layer = 0; layer < 3; layer++) {
      const r = (0.58 - layer * 0.14) * s;
      const h = 0.85 * s;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), outPineMat);
      cone.position.y = layer * 0.48 * s + 0.45 * s;
      tGrp.add(cone);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.72, h * 0.45, 8), snowCapMat);
      cap.position.y = cone.position.y + h * 0.28;
      tGrp.add(cap);
    }
    tGrp.position.set(tx, ty, tz);
    outsideGroup.add(tGrp);
  }

  // Twinkling outdoor stars
  const starGeo = new THREE.BufferGeometry();
  const starPos = [];
  for (let i = 0; i < 110; i++) {
    starPos.push(wx - 2.0 + (Math.random() - 0.5) * 20, 2.2 + Math.random() * 5.2, -13.1);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const starPoints = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: '#fff8e2', size: 0.065, transparent: true, opacity: 0.85 })
  );
  outsideGroup.add(starPoints);

  // Live 3D Falling Snowflakes outside the window
  const snowCount = 320;
  const snowGeo = new THREE.BufferGeometry();
  const snowPositions = new Float32Array(snowCount * 3);
  const snowSpeeds = new Float32Array(snowCount);
  const snowPhases = new Float32Array(snowCount);

  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = wx - 1.5 + (Math.random() - 0.5) * 11.5;
    snowPositions[i * 3 + 1] = 1.2 + Math.random() * 3.8;
    snowPositions[i * 3 + 2] = -4.65 - Math.random() * 6.4;
    snowSpeeds[i] = 0.45 + Math.random() * 0.7;
    snowPhases[i] = Math.random() * Math.PI * 2;
  }
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));

  const flakeTex = createGlowSpriteTexture('#ffffff', 'rgba(220, 240, 255, 0.45)');
  const snowPoints = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({
      map: flakeTex,
      size: 0.11,
      transparent: true,
      opacity: 0.88,
      depthWrite: false
    })
  );
  outsideGroup.add(snowPoints);
  cabinGroup.add(outsideGroup);

  updaters.push((elapsed, delta) => {
    const posAttr = snowGeo.attributes.position;
    for (let i = 0; i < snowCount; i++) {
      let y = posAttr.getY(i) - snowSpeeds[i] * delta;
      let x = posAttr.getX(i) + Math.sin(elapsed * 1.4 + snowPhases[i]) * 0.18 * delta;
      if (y < 1.25) {
        y = 4.95;
        x = wx - 1.5 + (Math.random() - 0.5) * 11.5;
      }
      posAttr.setXY(i, x, y);
    }
    posAttr.needsUpdate = true;

    for (const wl of windowLights) {
      const pulse = 0.62 + 0.38 * Math.sin(elapsed * 2.4 + wl.phase);
      wl.sprite.material.opacity = 0.5 * pulse;
    }
  });

  return windowLights;
}

function buildPlushCouchArea(cabinGroup, updaters, { sofaTex, throwTex, pillowKnitTex, tartanTex, timberBeamMat }) {
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(-3.45, 0, -1.65);
  sofaGroup.rotation.y = 0.38;

  const fabricMat = new THREE.MeshStandardMaterial({
    map: sofaTex.map,
    bumpMap: sofaTex.bumpMap,
    bumpScale: 0.018,
    roughness: 0.9
  });

  const walnutMat = new THREE.MeshStandardMaterial({
    color: '#3a2013',
    roughness: 0.55
  });

  // 4 tapered walnut legs
  for (const [lx, lz] of [
    [-1.12, -0.38],
    [1.12, -0.38],
    [-1.12, 0.38],
    [1.12, 0.38]
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.025, 0.18, 12), walnutMat);
    leg.position.set(lx, 0.09, lz);
    leg.castShadow = true;
    sofaGroup.add(leg);
  }

  // Lower wooden trim & upholstered base deck
  const plinth = new THREE.Mesh(new RoundedBoxGeometry(2.44, 0.08, 0.94, 3, 0.02), walnutMat);
  plinth.position.set(0, 0.2, 0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  sofaGroup.add(plinth);

  const deck = new THREE.Mesh(new RoundedBoxGeometry(2.42, 0.22, 0.92, 4, 0.06), fabricMat);
  deck.position.set(0, 0.34, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  sofaGroup.add(deck);

  // Two deep plump seat cushions
  for (const cx of [-0.52, 0.52]) {
    const cushion = new THREE.Mesh(new RoundedBoxGeometry(1.01, 0.2, 0.84, 5, 0.075), fabricMat);
    cushion.position.set(cx, 0.52, 0.05);
    cushion.castShadow = true;
    cushion.receiveShadow = true;
    sofaGroup.add(cushion);
  }

  // Supportive padded backrest frame + 2 plump back cushions
  const backFrame = new THREE.Mesh(new RoundedBoxGeometry(2.44, 0.68, 0.24, 4, 0.07), fabricMat);
  backFrame.position.set(0, 0.69, -0.36);
  backFrame.rotation.x = -0.1;
  backFrame.castShadow = true;
  backFrame.receiveShadow = true;
  sofaGroup.add(backFrame);

  for (const [bx, rotY] of [
    [-0.51, 0.04],
    [0.51, -0.04]
  ]) {
    const backCush = new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.48, 0.22, 5, 0.08), fabricMat);
    backCush.position.set(bx, 0.78, -0.21);
    backCush.rotation.x = -0.16;
    backCush.rotation.y = rotY;
    backCush.castShadow = true;
    backCush.receiveShadow = true;
    sofaGroup.add(backCush);
  }

  // Rolled curved armrests on left and right
  for (const ax of [-1.14, 1.14]) {
    const armBase = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.44, 0.94, 4, 0.06), fabricMat);
    armBase.position.set(ax, 0.56, 0);
    armBase.castShadow = true;
    armBase.receiveShadow = true;
    sofaGroup.add(armBase);

    const armRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.94, 18), fabricMat);
    armRoll.rotation.x = Math.PI / 2;
    armRoll.position.set(ax, 0.75, 0);
    armRoll.castShadow = true;
    armRoll.receiveShadow = true;
    sofaGroup.add(armRoll);
  }

  // Plump tartan & knitted throw pillows tucked cleanly onto cushions
  const tartanMat = new THREE.MeshStandardMaterial({
    map: tartanTex,
    bumpMap: pillowKnitTex.bumpMap,
    bumpScale: 0.015,
    roughness: 0.88
  });
  const creamPillowMat = new THREE.MeshStandardMaterial({
    map: pillowKnitTex.map,
    bumpMap: pillowKnitTex.bumpMap,
    bumpScale: 0.02,
    roughness: 0.9
  });

  const makePillow = (mat, x, y, z, rx, ry, rz) => {
    const p = new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.36, 0.15, 5, 0.065), mat);
    p.position.set(x, y, z);
    p.rotation.set(rx, ry, rz);
    p.castShadow = true;
    p.receiveShadow = true;
    sofaGroup.add(p);
  };
  makePillow(tartanMat, -0.92, 0.76, -0.05, -0.25, 0.42, 0.18);
  makePillow(creamPillowMat, -0.84, 0.73, 0.12, -0.22, 0.56, 0.12);
  makePillow(tartanMat, 0.9, 0.76, -0.05, -0.24, -0.42, -0.18);

  // Draped knitted cranberry throw blanket flowing neatly over the right armrest
  const throwMat = new THREE.MeshStandardMaterial({
    map: throwTex.map,
    bumpMap: throwTex.bumpMap,
    bumpScale: 0.022,
    roughness: 0.92
  });
  const blanketTop = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.08, 0.68, 4, 0.03), throwMat);
  blanketTop.position.set(1.14, 0.88, 0.06);
  blanketTop.castShadow = true;
  sofaGroup.add(blanketTop);

  const blanketSide = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.56, 0.64, 4, 0.03), throwMat);
  blanketSide.position.set(1.27, 0.61, 0.06);
  blanketSide.rotation.z = 0.06;
  blanketSide.castShadow = true;
  sofaGroup.add(blanketSide);

  const blanketSeat = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.06, 0.6, 4, 0.025), throwMat);
  blanketSeat.position.set(1.0, 0.66, 0.1);
  blanketSeat.rotation.z = -0.24;
  blanketSeat.castShadow = true;
  sofaGroup.add(blanketSeat);

  cabinGroup.add(sofaGroup);

  // Turned Round Timber Side Table + Brass Lamp + Steaming Mug of Hot Cocoa
  const tableGroup = new THREE.Group();
  tableGroup.position.set(-1.95, 0, -0.82);

  const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.06, 20), walnutMat);
  tableBase.position.y = 0.03;
  tableBase.castShadow = true;
  tableBase.receiveShadow = true;
  tableGroup.add(tableBase);

  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.065, 0.56, 16), walnutMat);
  tableLeg.position.y = 0.34;
  tableLeg.castShadow = true;
  tableGroup.add(tableLeg);

  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.045, 28), timberBeamMat);
  tableTop.position.y = 0.64;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  tableGroup.add(tableTop);

  // Warm Brass & Fabric-Shaded Table Lamp
  const brassMat = new THREE.MeshStandardMaterial({ color: '#cfa04c', metalness: 0.72, roughness: 0.32 });
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 0.04, 18), brassMat);
  lampBase.position.set(-0.07, 0.68, -0.05);
  tableGroup.add(lampBase);

  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.28, 12), brassMat);
  lampStem.position.set(-0.07, 0.82, -0.05);
  tableGroup.add(lampStem);

  const shadeMat = new THREE.MeshStandardMaterial({
    color: '#faebd0',
    emissive: '#ffcf7a',
    emissiveIntensity: 0.62,
    roughness: 0.82,
    side: THREE.DoubleSide
  });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.19, 0.22, 24, 1, true), shadeMat);
  shade.position.set(-0.07, 1.03, -0.05);
  tableGroup.add(shade);

  const lampLight = new THREE.PointLight('#ffdca0', 2.4, 5.5, 1.6);
  lampLight.position.set(-0.07, 0.98, -0.05);
  tableGroup.add(lampLight);

  // Steaming Ceramic Hot Cocoa Mug with Marshmallows
  const mugMat = new THREE.MeshStandardMaterial({ color: '#f6efe2', roughness: 0.35 });
  const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.11, 18), mugMat);
  mugBody.position.set(0.13, 0.72, 0.08);
  mugBody.castShadow = true;
  tableGroup.add(mugBody);

  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.009, 10, 18, Math.PI), mugMat);
  mugHandle.position.set(0.18, 0.72, 0.08);
  mugHandle.rotation.z = -Math.PI / 2;
  tableGroup.add(mugHandle);

  const cocoaSurface = new THREE.Mesh(
    new THREE.CircleGeometry(0.046, 16),
    new THREE.MeshStandardMaterial({ color: '#4a2414', roughness: 0.25 })
  );
  cocoaSurface.rotation.x = -Math.PI / 2;
  cocoaSurface.position.set(0.13, 0.773, 0.08);
  tableGroup.add(cocoaSurface);

  // Mini marshmallows floating in cocoa
  const marshMat = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.75 });
  for (const [mx, mz] of [
    [0.115, 0.07],
    [0.145, 0.09],
    [0.13, 0.06]
  ]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.014, 10), marshMat);
    m.position.set(mx, 0.776, mz);
    tableGroup.add(m);
  }

  // Rising soft steam sprites from hot cocoa
  const steamTex = createGlowSpriteTexture('rgba(255, 250, 240, 0.35)', 'rgba(255, 250, 240, 0)');
  const steamSprites = [];
  for (let i = 0; i < 3; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0.35 })
    );
    sp.position.set(0.13, 0.84 + i * 0.08, 0.08);
    sp.scale.set(0.12, 0.14, 1);
    tableGroup.add(sp);
    steamSprites.push({ sp, phase: i * 2.1 });
  }

  updaters.push((elapsed) => {
    for (const s of steamSprites) {
      const cycle = ((elapsed * 0.45 + s.phase) % 1);
      s.sp.position.y = 0.8 + cycle * 0.28;
      s.sp.position.x = 0.13 + Math.sin(elapsed * 2 + s.phase) * 0.015;
      s.sp.material.opacity = Math.sin(cycle * Math.PI) * 0.32;
    }
  });

  cabinGroup.add(tableGroup);
}

function buildStoneFireplace(cabinGroup, updaters, { stoneTex, timberBeamMat, throwTex }) {
  const fpGroup = new THREE.Group();
  fpGroup.position.set(3.95, 0, -1.75);
  fpGroup.rotation.y = -0.44;

  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex.map,
    bumpMap: stoneTex.bumpMap,
    bumpScale: 0.04,
    roughness: 0.92
  });

  const darkMasonryMat = new THREE.MeshStandardMaterial({
    color: '#2b2421',
    bumpMap: stoneTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.95
  });

  // Raised stone hearth slab on the floor
  const hearthSlab = new THREE.Mesh(new RoundedBoxGeometry(2.76, 0.16, 1.38, 3, 0.03), stoneMat);
  hearthSlab.position.set(0, 0.08, 0.22);
  hearthSlab.castShadow = true;
  hearthSlab.receiveShadow = true;
  fpGroup.add(hearthSlab);

  // Inner dark firebox walls & soot backing
  const fireBack = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.55, 0.16), darkMasonryMat);
  fireBack.position.set(0, 0.9, -0.42);
  fpGroup.add(fireBack);

  for (const sx of [-0.66, 0.66]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.55, 0.72), darkMasonryMat);
    sideWall.position.set(sx, 0.9, -0.1);
    fpGroup.add(sideWall);
  }

  // Tapered chimney core behind individual sculpted river stones
  const chimneyCore = new THREE.Mesh(new THREE.BoxGeometry(2.38, 2.0, 0.92), darkMasonryMat);
  chimneyCore.position.set(0, 1.0, -0.12);
  fpGroup.add(chimneyCore);

  // Actually hollow out center firebox visually by composing left pier, right pier, and upper chimney:
  fpGroup.remove(chimneyCore);
  for (const px of [-0.94, 0.94]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.62, 0.94), darkMasonryMat);
    pier.position.set(px, 0.88, -0.04);
    pier.castShadow = true;
    pier.receiveShadow = true;
    fpGroup.add(pier);
  }
  const upperChimney = new THREE.Mesh(new THREE.BoxGeometry(2.18, 4.0, 0.86), darkMasonryMat);
  upperChimney.position.set(0, 3.65, -0.08);
  upperChimney.castShadow = true;
  upperChimney.receiveShadow = true;
  fpGroup.add(upperChimney);

  // Sculpted 3D River Stones across piers and chimney breast
  const stonePalette = ['#63574f', '#524741', '#6e6056', '#4a403b', '#5b5049'];
  const stoneMats = stonePalette.map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: c,
        bumpMap: stoneTex.bumpMap,
        bumpScale: 0.04,
        roughness: 0.9
      })
  );
  const rockGeo = new THREE.DodecahedronGeometry(0.18, 1);

  const addStoneRow = (y, xs, zFront, scaleX = 1.25, scaleY = 0.72) => {
    xs.forEach((x, idx) => {
      const mat = stoneMats[(Math.round((x + 3) * 7 + y * 5 + idx)) % stoneMats.length];
      const rock = new THREE.Mesh(rockGeo, mat);
      rock.position.set(x, y, zFront + Math.sin(x * 3.1 + y) * 0.025);
      rock.scale.set(
        scaleX * (0.86 + ((idx * 37) % 10) * 0.03),
        scaleY * (0.88 + ((idx * 19) % 10) * 0.025),
        0.65
      );
      rock.rotation.set(Math.sin(y) * 0.14, Math.cos(x) * 0.15, (idx % 2 === 0 ? 1 : -1) * 0.08);
      rock.castShadow = true;
      rock.receiveShadow = true;
      fpGroup.add(rock);
    });
  };

  // Left and right pier river stones
  for (let y = 0.28; y <= 1.52; y += 0.25) {
    addStoneRow(y, [-1.05, -0.78, 0.78, 1.05], 0.41, 1.1, 0.74);
  }
  // Arch lintel stones across top of firebox
  addStoneRow(1.52, [-0.5, -0.25, 0.0, 0.25, 0.5], 0.41, 0.95, 0.76);
  // Chimney breast stones up to ceiling
  for (let y = 1.98; y <= 5.45; y += 0.28) {
    const xs = Math.round(y * 3) % 2 === 0
      ? [-0.9, -0.54, -0.18, 0.18, 0.54, 0.9]
      : [-0.74, -0.36, 0.0, 0.36, 0.74];
    addStoneRow(y, xs, 0.34, 1.18, 0.8);
  }

  // Heavy rustic oak mantelpiece shelf
  const mantel = new THREE.Mesh(new RoundedBoxGeometry(2.68, 0.16, 0.64, 3, 0.03), timberBeamMat);
  mantel.position.set(0, 1.72, 0.22);
  mantel.castShadow = true;
  mantel.receiveShadow = true;
  fpGroup.add(mantel);

  // Mantel evergreen pine garland + pillar candles + framed art + 3D stockings
  const pineMat = new THREE.MeshStandardMaterial({ color: '#144e35', roughness: 0.86 });
  const mCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.18, 1.82, 0.45),
    new THREE.Vector3(-0.55, 1.77, 0.48),
    new THREE.Vector3(0, 1.81, 0.46),
    new THREE.Vector3(0.55, 1.77, 0.48),
    new THREE.Vector3(1.18, 1.82, 0.45)
  ]);
  fpGroup.add(new THREE.Mesh(new THREE.TubeGeometry(mCurve, 26, 0.065, 8, false), pineMat));

  // Framed winter landscape resting on mantel
  const frameBox = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.5, 0.05, 2, 0.01), timberBeamMat);
  frameBox.position.set(0, 2.06, 0.12);
  frameBox.castShadow = true;
  fpGroup.add(frameBox);

  const canvasArt = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 0.38),
    new THREE.MeshStandardMaterial({ color: '#173652', roughness: 0.7 })
  );
  canvasArt.position.set(0, 2.06, 0.148);
  fpGroup.add(canvasArt);

  // Pillar candles on mantel
  const waxMat = new THREE.MeshStandardMaterial({ color: '#f7ebd2', roughness: 0.6 });
  const glowTex = createGlowSpriteTexture('#fff9dc', 'rgba(255, 178, 62, 0.6)');
  const candleFlames = [];
  for (const [cx, ch, cz] of [
    [-0.92, 0.28, 0.28],
    [-0.74, 0.2, 0.34],
    [0.88, 0.26, 0.3]
  ]) {
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.05, ch, 14), waxMat);
    candle.position.set(cx, 1.8 + ch / 2, cz);
    candle.castShadow = true;
    fpGroup.add(candle);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.018, 0.06, 8),
      new THREE.MeshBasicMaterial({ color: '#ffea98' })
    );
    flame.position.set(cx, 1.8 + ch + 0.035, cz);
    fpGroup.add(flame);

    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.75
      })
    );
    sprite.position.copy(flame.position);
    sprite.scale.set(0.26, 0.26, 1);
    fpGroup.add(sprite);
    candleFlames.push({ flame, sprite, phase: cx * 4 });
  }

  // 3 Knit Christmas Stockings hanging from mantel
  const cuffMat = new THREE.MeshStandardMaterial({ color: '#f6ede0', roughness: 0.9 });
  const sockGreenMat = new THREE.MeshStandardMaterial({ color: '#1b6144', roughness: 0.88 });
  const sockRedMat = new THREE.MeshStandardMaterial({
    map: throwTex.map,
    bumpMap: throwTex.bumpMap,
    bumpScale: 0.02,
    roughness: 0.9
  });
  for (const [sx, sMat] of [
    [-0.86, sockRedMat],
    [0.0, sockGreenMat],
    [0.86, sockRedMat]
  ]) {
    const st = new THREE.Group();
    const cuff = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.08, 0.09, 3, 0.02), cuffMat);
    cuff.position.set(0, -0.04, 0);
    st.add(cuff);
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.22, 0.075, 3, 0.02), sMat);
    leg.position.set(0, -0.17, 0);
    st.add(leg);
    const foot = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.1, 0.08, 3, 0.03), sMat);
    foot.position.set(0.04, -0.26, 0);
    st.add(foot);
    st.position.set(sx, 1.65, 0.54);
    st.rotation.z = Math.sin(sx * 2) * 0.05;
    fpGroup.add(st);
  }

  // Burning Split Firewood Logs inside firebox
  const charredMat = new THREE.MeshStandardMaterial({
    color: '#2d160b',
    emissive: '#ff5214',
    emissiveIntensity: 0.42,
    roughness: 0.95
  });
  for (const [lx, ly, lz, ry, rz] of [
    [-0.08, 0.26, 0.02, 0.2, 0.1],
    [0.1, 0.27, -0.08, -0.35, -0.08],
    [0, 0.38, -0.03, 0.08, 0.18]
  ]) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.78, 12), charredMat);
    log.rotation.set(0, ry, Math.PI / 2 + rz);
    log.position.set(lx, ly, lz);
    fpGroup.add(log);
  }

  // Glowing coal ember bed
  const coalBed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.52, 0.08, 16),
    new THREE.MeshBasicMaterial({ color: '#ff6c1a' })
  );
  coalBed.position.set(0, 0.19, -0.03);
  fpGroup.add(coalBed);

  // Multi-layered animated 3D Flames + Rising Sparks
  const flameGroup = new THREE.Group();
  flameGroup.position.set(0, 0.36, -0.02);
  const flameCones = [];
  const flameSpecs = [
    [0, 0.24, 0, 0.22, 0.68, '#ff5c1a'],
    [-0.14, 0.18, 0.04, 0.14, 0.5, '#ff8822'],
    [0.15, 0.18, -0.03, 0.14, 0.48, '#ff7d1e'],
    [0, 0.17, 0.04, 0.13, 0.44, '#ffd978']
  ];
  for (const [fx, fy, fz, r, h, color] of flameSpecs) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(r, h, 10),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    cone.position.set(fx, fy, fz);
    flameGroup.add(cone);
    flameCones.push({ cone, baseY: fy, phase: fx * 10 + h });
  }

  const fireGlowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowSpriteTexture('#ffe699', 'rgba(255, 110, 30, 0.55)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.82
    })
  );
  fireGlowSprite.position.set(0, 0.24, 0.08);
  fireGlowSprite.scale.set(1.45, 1.35, 1);
  flameGroup.add(fireGlowSprite);

  // Rising fire sparks inside hearth
  const sparkCount = 24;
  const sparkGeo = new THREE.BufferGeometry();
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkSpeed = new Float32Array(sparkCount);
  for (let i = 0; i < sparkCount; i++) {
    sparkPos[i * 3] = (Math.random() - 0.5) * 0.65;
    sparkPos[i * 3 + 1] = Math.random() * 0.9;
    sparkPos[i * 3 + 2] = (Math.random() - 0.5) * 0.25;
    sparkSpeed[i] = 0.4 + Math.random() * 0.7;
  }
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparks = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({
      color: '#ffce6e',
      size: 0.042,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  flameGroup.add(sparks);
  fpGroup.add(flameGroup);

  // Dynamic Flickering Fireplace PointLight casting warm shadows across the cabin
  const fireLight = new THREE.PointLight('#ff8a34', 12, 13, 1.45);
  fireLight.position.set(0, 0.78, 0.68);
  fireLight.castShadow = true;
  fireLight.shadow.mapSize.set(1024, 1024);
  fireLight.shadow.bias = -0.002;
  fpGroup.add(fireLight);

  // Wicker firewood basket beside hearth
  const basketMat = new THREE.MeshStandardMaterial({ color: '#7a5230', roughness: 0.88 });
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.36, 16, 1, true), basketMat);
  basket.position.set(1.48, 0.18, 0.55);
  basket.castShadow = true;
  fpGroup.add(basket);
  const birchMat = new THREE.MeshStandardMaterial({ color: '#ccb8a2', roughness: 0.85 });
  for (const [bx, bz, ry] of [
    [1.42, 0.52, 0.2],
    [1.54, 0.58, -0.3],
    [1.48, 0.55, 0.55]
  ]) {
    const bLog = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.44, 10), birchMat);
    bLog.position.set(bx, 0.31, bz);
    bLog.rotation.set(0.28, ry, 0.18);
    bLog.castShadow = true;
    fpGroup.add(bLog);
  }

  let flareBoost = 0;

  updaters.push((elapsed, delta) => {
    flareBoost = Math.max(0, flareBoost - delta * 2.2);
    const flicker =
      Math.sin(elapsed * 7.2) * 0.12 + Math.sin(elapsed * 13.7) * 0.07 + Math.cos(elapsed * 4.5) * 0.08;
    fireLight.intensity = 11.5 + flicker * 4.5 + flareBoost * 7;

    for (const fc of flameCones) {
      const f = 1 + Math.sin(elapsed * 11 + fc.phase) * 0.14 + flareBoost * 0.28;
      fc.cone.scale.set(1 + Math.sin(elapsed * 8 + fc.phase) * 0.08, f, 1);
      fc.cone.position.y = fc.baseY * f;
      fc.cone.rotation.z = Math.sin(elapsed * 6.5 + fc.phase) * 0.08;
    }

    fireGlowSprite.scale.setScalar(1.42 + flicker * 0.32 + flareBoost * 0.45);

    const spAttr = sparkGeo.attributes.position;
    for (let i = 0; i < sparkCount; i++) {
      let y = spAttr.getY(i) + sparkSpeed[i] * delta * (1 + flareBoost);
      let x = spAttr.getX(i) + Math.sin(elapsed * 5 + i) * 0.16 * delta;
      if (y > 1.05) {
        y = 0.05;
        x = (Math.random() - 0.5) * 0.55;
      }
      spAttr.setXY(i, x, y);
    }
    spAttr.needsUpdate = true;

    for (const cf of candleFlames) {
      const s = 0.92 + Math.sin(elapsed * 9 + cf.phase) * 0.12;
      cf.flame.scale.set(1, s, 1);
      cf.sprite.material.opacity = 0.65 + Math.sin(elapsed * 7 + cf.phase) * 0.18;
    }
  });

  cabinGroup.add(fpGroup);

  return {
    fireTarget: coalBed,
    triggerFlare() {
      flareBoost = 1;
    }
  };
}
