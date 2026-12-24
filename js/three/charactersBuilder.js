import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createFabricTextures, createGlowSpriteTexture, createTartanTexture } from './textures.js';

/**
 * Evaluates a point on the seamless 360° enveloping blanket that wraps behind
 * the couple's backs & shoulders, dips gently across their front chests, swells
 * over their thighs & knees, and ends at mid-shin so their lower legs & slippers show.
 */
function evalBlanketPoint(u, v) {
  const angle = u * Math.PI * 2; // 0 = front center, PI/2 = left, PI = back center, 3PI/2 = right
  const sinA = Math.sin(angle);
  const cosA = Math.cos(angle);
  const isFront = cosA >= 0;

  // Elliptical width enclosing both cuddling partners side by side
  const rx = 0.56 + Math.sin(v * Math.PI * 0.75) * 0.05;
  const x = -sinA * rx;

  // Depth swells forward over thighs/knees (v ~ 0.65) in front while hugging backs behind
  const backZ = -0.27 - v * 0.02;
  const frontKneeCurve = Math.sin(Math.min(1, v * 1.15) * Math.PI * 0.55);
  const frontZ = 0.18 + frontKneeCurve * 0.42;
  const z = isFront ? cosA * frontZ - 0.02 : cosA * Math.abs(backZ) - 0.02;

  // Top edge is higher behind their backs/shoulders and dips smoothly in front for mugs/chests
  const backFactor = Math.max(0, -cosA);
  const frontFactor = Math.max(0, cosA);
  const yTop = 1.03 + Math.pow(backFactor, 0.75) * 0.12 - Math.pow(frontFactor, 1.3) * 0.15;

  // Bottom hem drapes partway down their knees/shins in front (y ~ 0.32) so lower legs & slippers clearly show
  const yBot = isFront ? 0.32 + (1 - frontFactor) * 0.26 : 0.62;

  // Smooth knee shelf contour in front so the blanket visibly rests over real knees before dropping
  const vShaped = isFront ? Math.pow(v, 1.25) : v;
  const fold = Math.sin(u * Math.PI * 12 + v * 2.5) * 0.01 * (0.25 + v * 0.75);
  const y = THREE.MathUtils.lerp(yTop, yBot, vShaped) + fold;

  return { x, y, z: z + (isFront ? fold * 0.5 : -fold * 0.4) };
}

function createCuddleBlanketGeometry(uSegs = 48, vSegs = 20) {
  const geo = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const pt = evalBlanketPoint(u, v);
      positions.push(pt.x, pt.y, pt.z);
      uvs.push(u * 3.0, v * 1.4);
    }
  }

  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * (uSegs + 1) + iu;
      const b = a + 1;
      const c = a + (uSegs + 1);
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the living, cozy heart of the 3D cabin:
 * - A cute couple cuddling on the couch (taller guy + petite partner) with real 3D legs,
 *   trousers, socks & slippers on the floor, wrapped in an over-the-back shared blanket,
 *   with a ginger cat curled on their lap and both sipping steaming hot cocoa
 * - 6 additional cats scattered around the cabin
 * - A golden retriever dog sleeping peacefully on a quilted cozy mat on the opposite side of the room
 */
export function buildCabinCharacters3D(scene, { sofaOrigin, sofaRotY, fireplaceOrigin, fireplaceRotY }) {
  const charGroup = new THREE.Group();
  const updaters = [];

  const knitBlanketTex = createFabricTextures('#9f2435', 6);
  const sweaterCreamTex = createFabricTextures('#ede0cb', 5);
  const sweaterBurgundyTex = createFabricTextures('#7d1d2d', 5);
  const tartanMatTex = createTartanTexture(2);
  const steamTex = createGlowSpriteTexture('rgba(255, 248, 236, 0.42)', 'rgba(255, 248, 236, 0)');

  // ---------------------------------------------------------------------------
  // 1. CUDDLING COUPLE ON COUCH + LEGS + OVER-THE-BACK BLANKET + LAP CAT
  // ---------------------------------------------------------------------------
  const couchAnchor = new THREE.Group();
  couchAnchor.position.copy(sofaOrigin);
  couchAnchor.rotation.y = sofaRotY;

  const skinMatA = new THREE.MeshStandardMaterial({ color: '#eec4a8', roughness: 0.68 });
  const skinMatB = new THREE.MeshStandardMaterial({ color: '#e6b89a', roughness: 0.68 });
  const cheekMat = new THREE.MeshStandardMaterial({ color: '#e68c82', roughness: 0.75 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#241814', roughness: 0.3 });
  const hairBrownMat = new THREE.MeshStandardMaterial({ color: '#45281a', roughness: 0.78 });
  const hairDarkMat = new THREE.MeshStandardMaterial({ color: '#221714', roughness: 0.76 });

  const pantsGuyMat = new THREE.MeshStandardMaterial({ color: '#263649', roughness: 0.86 });
  const pantsGirlMat = new THREE.MeshStandardMaterial({ color: '#39333c', roughness: 0.86 });
  const sockMat = new THREE.MeshStandardMaterial({ color: '#f3ead8', roughness: 0.9 });
  const slipperMat = new THREE.MeshStandardMaterial({ color: '#6b3b23', roughness: 0.84 });

  const sweaterAMat = new THREE.MeshStandardMaterial({
    map: sweaterCreamTex.map,
    bumpMap: sweaterCreamTex.bumpMap,
    bumpScale: 0.015,
    roughness: 0.88
  });
  const sweaterBMat = new THREE.MeshStandardMaterial({
    map: sweaterBurgundyTex.map,
    bumpMap: sweaterBurgundyTex.bumpMap,
    bumpScale: 0.015,
    roughness: 0.88
  });

  const mugCreamMat = new THREE.MeshStandardMaterial({ color: '#faf2e6', roughness: 0.32 });
  const mugGreenMat = new THREE.MeshStandardMaterial({ color: '#1b5a42', roughness: 0.32 });
  const cocoaMat = new THREE.MeshStandardMaterial({ color: '#4a2312', roughness: 0.25 });

  function buildPerson({
    xPos,
    leanZ,
    turnY,
    torsoScaleY = 1,
    shoulderWidth = 0.4,
    headScale = 1,
    legScale = 1,
    skinMat,
    sweaterMat,
    pantsMat,
    hairMat,
    mugMat,
    isLongHair,
    sipOffset
  }) {
    const person = new THREE.Group();
    person.position.set(xPos, 0.62, -0.07);

    // Upper body group (leans warmly inward while legs stay seated squarely on cushion & floor)
    const upperBody = new THREE.Group();
    upperBody.rotation.z = leanZ;
    upperBody.rotation.y = turnY;
    person.add(upperBody);

    const torsoH = 0.27 * torsoScaleY;
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, torsoH, 8, 16), sweaterMat);
    torso.position.set(0, 0.14 + torsoH * 0.5, 0);
    torso.scale.set(shoulderWidth / 0.36, 1, 0.76);
    torso.castShadow = true;
    torso.receiveShadow = true;
    upperBody.add(torso);

    const shoulderY = 0.28 + torsoH;
    const shoulders = new THREE.Mesh(new RoundedBoxGeometry(shoulderWidth, 0.13, 0.22, 4, 0.055), sweaterMat);
    shoulders.position.set(0, shoulderY - 0.04, -0.01);
    shoulders.castShadow = true;
    upperBody.add(shoulders);

    // Seated Legs (Thighs along cushion -> Knees -> Shins dropping to floor -> Socks & Slippers)
    const legRadius = 0.07 * legScale;
    const shinRadius = 0.056 * legScale;
    for (const side of [-1, 1]) {
      const lx = side * (0.095 * legScale);
      const legGroup = new THREE.Group();
      legGroup.position.set(lx, 0, 0);

      // Thigh resting along the sofa seat cushion
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(legRadius, 0.38, 6, 12), pantsMat);
      thigh.rotation.x = Math.PI / 2;
      thigh.position.set(0, 0.06, 0.24);
      thigh.castShadow = true;
      thigh.receiveShadow = true;
      legGroup.add(thigh);

      // Knee bend at front edge of sofa cushion
      const knee = new THREE.Mesh(new THREE.SphereGeometry(legRadius * 0.96, 12, 12), pantsMat);
      knee.position.set(0, 0.055, 0.49);
      knee.castShadow = true;
      legGroup.add(knee);

      // Lower leg / shin descending in front of the couch (from y = +0.04 down to ankle y = -0.52 in person local, i.e. world y = 0.10)
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(shinRadius, 0.42, 6, 12), pantsMat);
      shin.position.set(0, -0.21, 0.53);
      shin.rotation.x = -0.08;
      shin.castShadow = true;
      shin.receiveShadow = true;
      legGroup.add(shin);

      // Cozy cream wool sock ankle peeking into slipper
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(shinRadius * 0.85, shinRadius * 0.82, 0.1, 12), sockMat);
      sock.position.set(0, -0.49, 0.55);
      sock.castShadow = true;
      legGroup.add(sock);

      // Warm shearling slipper planted firmly on the oak floor (person y = 0.62 -> -0.57 = world y 0.05)
      const slipper = new THREE.Mesh(new RoundedBoxGeometry(0.115 * legScale, 0.085, 0.19, 4, 0.035), slipperMat);
      slipper.position.set(0, -0.575, 0.59);
      slipper.castShadow = true;
      slipper.receiveShadow = true;
      legGroup.add(slipper);

      person.add(legGroup);
    }

    // Neck + Head with clear smiling eyes & lifted hairstyle
    const headPivot = new THREE.Group();
    headPivot.position.set(0, shoulderY + 0.045, 0.02);
    headPivot.scale.setScalar(headScale);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.11, 12), skinMat);
    neck.position.y = 0.02;
    headPivot.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.142, 22, 20), skinMat);
    head.position.y = 0.148;
    head.scale.set(0.96, 1.03, 0.98);
    head.castShadow = true;
    headPivot.add(head);

    for (const cx of [-0.076, 0.076]) {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.027, 10, 10), cheekMat);
      cheek.position.set(cx, 0.118, 0.118);
      cheek.scale.set(1.2, 0.75, 0.5);
      headPivot.add(cheek);
    }

    for (const ex of [-0.046, 0.046]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), eyeMat);
      eye.position.set(ex, 0.152, 0.134);
      headPivot.add(eye);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), skinMat);
    nose.position.set(0, 0.132, 0.145);
    headPivot.add(nose);

    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.005, 8, 12, Math.PI), eyeMat);
    smile.position.set(0, 0.105, 0.134);
    smile.rotation.x = Math.PI;
    headPivot.add(smile);

    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.152, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat
    );
    hairCap.position.set(0, 0.172, -0.022);
    hairCap.rotation.x = -0.44;
    hairCap.castShadow = true;
    headPivot.add(hairCap);

    if (isLongHair) {
      const backHair = new THREE.Mesh(new RoundedBoxGeometry(0.27, 0.24, 0.12, 4, 0.05), hairMat);
      backHair.position.set(0, 0.09, -0.115);
      backHair.castShadow = true;
      headPivot.add(backHair);

      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.066, 14, 14), hairMat);
      bun.position.set(0, 0.305, -0.095);
      bun.castShadow = true;
      headPivot.add(bun);

      for (const side of [-1, 1]) {
        const bang = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.045, 0.07, 3, 0.02), hairMat);
        bang.position.set(side * 0.055, 0.255, 0.088);
        bang.rotation.set(0.2, 0, -side * 0.24);
        headPivot.add(bang);
      }
    } else {
      const tuft = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.055, 0.11, 3, 0.025), hairMat);
      tuft.position.set(0.015, 0.282, 0.045);
      tuft.rotation.x = 0.14;
      headPivot.add(tuft);
    }

    upperBody.add(headPivot);

    // Sipping Arm + Steaming Hot Beverage Mug held comfortably above the blanket
    const armSide = xPos < 0 ? -0.06 : 0.06;
    const sipArmPivot = new THREE.Group();
    sipArmPivot.position.set(armSide, shoulderY - 0.1, 0.06);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.17, 6, 12), sweaterMat);
    upperArm.position.set(0, -0.04, 0.1);
    upperArm.rotation.x = 0.96;
    upperArm.castShadow = true;
    sipArmPivot.add(upperArm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), skinMat);
    hand.position.set(0, -0.02, 0.23);
    sipArmPivot.add(hand);

    const mugGroup = new THREE.Group();
    mugGroup.position.set(0, 0.02, 0.265);

    const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.086, 16), mugMat);
    mugBody.castShadow = true;
    mugGroup.add(mugBody);

    const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.007, 8, 14, Math.PI), mugMat);
    mugHandle.position.set(0.04, 0, 0);
    mugHandle.rotation.z = -Math.PI / 2;
    mugGroup.add(mugHandle);

    const cocoaTop = new THREE.Mesh(new THREE.CircleGeometry(0.036, 14), cocoaMat);
    cocoaTop.rotation.x = -Math.PI / 2;
    cocoaTop.position.y = 0.042;
    mugGroup.add(cocoaTop);

    const marsh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.011, 10),
      new THREE.MeshStandardMaterial({ color: '#fffaf0' })
    );
    marsh.position.set(0.005, 0.046, -0.004);
    mugGroup.add(marsh);

    const mugSteam = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0.36 })
    );
    mugSteam.position.set(0, 0.1, 0);
    mugSteam.scale.set(0.11, 0.14, 1);
    mugGroup.add(mugSteam);

    sipArmPivot.add(mugGroup);
    upperBody.add(sipArmPivot);

    couchAnchor.add(person);

    const baseSipY = sipArmPivot.position.y;
    updaters.push((elapsed) => {
      const cycle = ((elapsed + sipOffset) % 6.2) / 6.2;
      let sipAmount = 0;
      if (cycle < 0.32) {
        sipAmount = Math.sin((cycle / 0.32) * Math.PI);
      }
      sipArmPivot.rotation.x = -sipAmount * 0.45;
      sipArmPivot.position.y = baseSipY + sipAmount * 0.075;
      headPivot.rotation.x = sipAmount * 0.16;
      headPivot.rotation.z = Math.sin(elapsed * 0.9 + sipOffset) * 0.025;

      const steamCycle = (elapsed * 0.55 + sipOffset) % 1;
      mugSteam.position.y = 0.07 + steamCycle * 0.16;
      mugSteam.material.opacity = Math.sin(steamCycle * Math.PI) * 0.42;
    });
  }

  // Guy (left): taller with broader shoulders & legs
  buildPerson({
    xPos: -0.24,
    leanZ: -0.06,
    turnY: 0.15,
    torsoScaleY: 1.32,
    shoulderWidth: 0.44,
    headScale: 1.05,
    legScale: 1.04,
    skinMat: skinMatA,
    sweaterMat: sweaterAMat,
    pantsMat: pantsGuyMat,
    hairMat: hairBrownMat,
    mugMat: mugGreenMat,
    isLongHair: false,
    sipOffset: 0.4
  });

  // Partner (right): petite, cuddling warmly against his shoulder
  buildPerson({
    xPos: 0.24,
    leanZ: 0.12,
    turnY: -0.17,
    torsoScaleY: 0.9,
    shoulderWidth: 0.37,
    headScale: 0.95,
    legScale: 0.94,
    skinMat: skinMatB,
    sweaterMat: sweaterBMat,
    pantsMat: pantsGirlMat,
    hairMat: hairDarkMat,
    mugMat: mugCreamMat,
    isLongHair: true,
    sipOffset: 3.4
  });

  // SEAMLESS 360° SHARED BLANKET wrapping around their backs, shoulders, and draped over their knees
  // (ending partway down their shins so both partners' lower legs, socks & slippers visibly stick out!)
  const sharedBlanketMat = new THREE.MeshStandardMaterial({
    map: knitBlanketTex.map,
    bumpMap: knitBlanketTex.bumpMap,
    bumpScale: 0.028,
    roughness: 0.92,
    side: THREE.DoubleSide
  });
  const blanketTrimMat = new THREE.MeshStandardMaterial({
    map: tartanMatTex,
    roughness: 0.88
  });

  const cuddleBlanket = new THREE.Mesh(createCuddleBlanketGeometry(), sharedBlanketMat);
  cuddleBlanket.castShadow = true;
  cuddleBlanket.receiveShadow = true;
  couchAnchor.add(cuddleBlanket);

  // Tartan collar trim tracing the exact top rim of the seamless 360° blanket
  const collarPoints = [];
  for (let i = 0; i < 40; i++) {
    const pt = evalBlanketPoint(i / 40, 0);
    collarPoints.push(new THREE.Vector3(pt.x, pt.y, pt.z));
  }
  const collarCurve = new THREE.CatmullRomCurve3(collarPoints, true);
  const collarMesh = new THREE.Mesh(new THREE.TubeGeometry(collarCurve, 64, 0.044, 10, true), blanketTrimMat);
  collarMesh.castShadow = true;
  couchAnchor.add(collarMesh);

  // ---------------------------------------------------------------------------
  // 2. ADORABLE 3D CAT BUILDER + LAP CAT + 6 MORE CATS ALL AROUND THE ROOM
  // ---------------------------------------------------------------------------
  function buildCat3D({
    coatColor = '#d98842',
    bellyColor = '#f7ebd8',
    earInner = '#e8a8a8',
    pose = 'sitting',
    scale = 1,
    phase = 0
  }) {
    const cat = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.85 });
    const lightMat = new THREE.MeshStandardMaterial({ color: bellyColor, roughness: 0.88 });
    const earMat = new THREE.MeshStandardMaterial({ color: earInner, roughness: 0.8 });

    const bodyRoot = new THREE.Group();
    cat.add(bodyRoot);

    const headGroup = new THREE.Group();
    const tailPivot = new THREE.Group();

    if (pose === 'curled') {
      const curledBody = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), furMat);
      curledBody.scale.set(1.22, 0.65, 1.05);
      curledBody.position.y = 0.085;
      curledBody.castShadow = true;
      curledBody.receiveShadow = true;
      bodyRoot.add(curledBody);

      headGroup.position.set(0.1, 0.12, 0.08);
      headGroup.rotation.y = -0.7;

      const tailArc = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.028, 8, 20, Math.PI * 1.15), furMat);
      tailArc.rotation.x = Math.PI / 2;
      tailArc.position.y = 0.05;
      tailPivot.add(tailArc);
      bodyRoot.add(tailPivot);
    } else if (pose === 'loaf') {
      const loaf = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.16, 0.34, 5, 0.075), furMat);
      loaf.position.y = 0.08;
      loaf.castShadow = true;
      loaf.receiveShadow = true;
      bodyRoot.add(loaf);

      const chest = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), lightMat);
      chest.position.set(0, 0.08, 0.14);
      bodyRoot.add(chest);

      headGroup.position.set(0, 0.17, 0.13);

      const tailWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.24, 10), furMat);
      tailWrap.rotation.z = Math.PI / 2;
      tailWrap.rotation.y = 0.45;
      tailWrap.position.set(0.08, 0.03, -0.13);
      tailPivot.add(tailWrap);
      bodyRoot.add(tailPivot);
    } else {
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.15, 8, 14), furMat);
      torso.position.set(0, 0.15, -0.02);
      torso.rotation.x = 0.26;
      torso.castShadow = true;
      torso.receiveShadow = true;
      bodyRoot.add(torso);

      const chestPatch = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 12), lightMat);
      chestPatch.position.set(0, 0.16, 0.05);
      chestPatch.scale.set(0.9, 1.15, 0.7);
      bodyRoot.add(chestPatch);

      for (const px of [-0.042, 0.042]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.14, 10), lightMat);
        leg.position.set(px, 0.07, 0.07);
        leg.castShadow = true;
        bodyRoot.add(leg);
        const paw = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), lightMat);
        paw.position.set(px, 0.022, 0.09);
        paw.scale.set(1, 0.65, 1.25);
        bodyRoot.add(paw);
      }

      headGroup.position.set(0, 0.28, 0.05);

      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.04, -0.1),
        new THREE.Vector3(0.04, 0.1, -0.22),
        new THREE.Vector3(0.08, 0.22, -0.24),
        new THREE.Vector3(0.05, 0.3, -0.19)
      ]);
      const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 14, 0.022, 8, false), furMat);
      tailMesh.castShadow = true;
      tailPivot.add(tailMesh);
      bodyRoot.add(tailPivot);
    }

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.092, 16, 14), furMat);
    skull.scale.set(1.06, 0.96, 1.0);
    skull.castShadow = true;
    headGroup.add(skull);

    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), lightMat);
    muzzle.position.set(0, -0.022, 0.076);
    muzzle.scale.set(1.18, 0.85, 0.8);
    headGroup.add(muzzle);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), earMat);
    nose.position.set(0, -0.008, 0.108);
    headGroup.add(nose);

    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.072, 4), furMat);
      ear.position.set(side * 0.06, 0.088, 0.01);
      ear.rotation.z = -side * 0.28;
      ear.rotation.y = side * 0.35;
      ear.castShadow = true;
      headGroup.add(ear);

      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.046, 4), earMat);
      inner.position.set(side * 0.06, 0.085, 0.018);
      inner.rotation.z = -side * 0.28;
      inner.rotation.y = side * 0.35;
      headGroup.add(inner);

      if (pose === 'curled') {
        const lid = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.003, 6, 10, Math.PI), eyeMat);
        lid.position.set(side * 0.036, 0.01, 0.085);
        lid.rotation.x = Math.PI;
        headGroup.add(lid);
      } else {
        const eye = new THREE.Mesh(
          new THREE.SphereGeometry(0.013, 10, 10),
          new THREE.MeshStandardMaterial({ color: '#1b2b18', roughness: 0.15 })
        );
        eye.position.set(side * 0.038, 0.014, 0.084);
        headGroup.add(eye);
      }
    }

    bodyRoot.add(headGroup);
    cat.scale.setScalar(scale);

    updaters.push((elapsed) => {
      const breath = 1 + Math.sin(elapsed * 2.2 + phase) * 0.028;
      bodyRoot.scale.set(1, breath, 1);

      if (pose === 'sitting') {
        tailPivot.rotation.y = Math.sin(elapsed * 2.6 + phase) * 0.26;
        headGroup.rotation.y = Math.sin(elapsed * 0.8 + phase) * 0.22;
        headGroup.rotation.z = Math.sin(elapsed * 1.1 + phase) * 0.08;
      } else {
        tailPivot.rotation.y = Math.sin(elapsed * 1.5 + phase) * 0.08;
      }
    });

    return cat;
  }

  // Cat #1: Ginger Marmalade Lap Cat resting cozily on top of the blanket-covered lap!
  const lapCat = buildCat3D({ coatColor: '#d9843b', bellyColor: '#faebd5', pose: 'curled', scale: 0.88, phase: 0.2 });
  lapCat.position.set(0, 0.8, 0.31);
  lapCat.rotation.x = 0.28;
  lapCat.rotation.y = 0.2;
  couchAnchor.add(lapCat);

  // Cat #2: Soft Grey Tabby loafing atop the left couch backrest
  const sofaBackCat = buildCat3D({ coatColor: '#7b848e', bellyColor: '#dfe4ea', pose: 'loaf', scale: 0.9, phase: 1.5 });
  sofaBackCat.position.set(-0.92, 1.04, -0.36);
  sofaBackCat.rotation.y = 0.35;
  couchAnchor.add(sofaBackCat);

  charGroup.add(couchAnchor);

  // Cat #3: Sleek Black Cat perched on the left cabin window sill (delivers the 7th gift!)
  const windowCat = buildCat3D({
    coatColor: '#16161b',
    bellyColor: '#25252e',
    earInner: '#6b4952',
    pose: 'sitting',
    scale: 0.96,
    phase: 2.3
  });
  // Bright expressive golden-green eyes on the black cat
  windowCat.traverse((obj) => {
    if (obj.isMesh && obj.material?.color?.getHexString?.() === '1b2b18') {
      obj.material = new THREE.MeshStandardMaterial({
        color: '#b8e468',
        emissive: '#6a9630',
        emissiveIntensity: 0.35,
        roughness: 0.15
      });
    }
  });
  windowCat.position.set(-2.72, 1.47, -4.08);
  windowCat.rotation.y = Math.PI - 0.3;

  // Mount point on the black cat's back for carrying the 7th gift box
  const carryMount = new THREE.Group();
  carryMount.position.set(0, 0.24, -0.17);
  carryMount.rotation.x = -0.12;
  windowCat.add(carryMount);

  charGroup.add(windowCat);

  // Cat #4: Curious Calico sitting on the front-left rug gazing at the wrapped presents
  const giftCat = buildCat3D({ coatColor: '#e29448', bellyColor: '#fcf8f0', pose: 'sitting', scale: 0.96, phase: 3.1 });
  giftCat.position.set(-1.74, 0.03, -0.18);
  giftCat.rotation.y = 0.92;
  charGroup.add(giftCat);

  // Cat #5: Snowy White Kitten sitting near the right rear of the tree admiring fairy lights
  const treeCat = buildCat3D({ coatColor: '#f2efe9', bellyColor: '#ffffff', pose: 'sitting', scale: 0.85, phase: 4.0 });
  treeCat.position.set(1.56, 0.03, -1.78);
  treeCat.rotation.y = -0.85;
  charGroup.add(treeCat);

  // Cat #6: Warm Cream/Chocolate Siamese basking on the left corner of the stone fireplace hearth
  const hearthCat = buildCat3D({ coatColor: '#e6d3b8', bellyColor: '#fff6e8', pose: 'loaf', scale: 0.95, phase: 5.1 });
  const fpAnchor = new THREE.Group();
  fpAnchor.position.copy(fireplaceOrigin);
  fpAnchor.rotation.y = fireplaceRotY;
  hearthCat.position.set(-0.98, 0.16, 0.62);
  hearthCat.rotation.y = 0.65;
  fpAnchor.add(hearthCat);
  charGroup.add(fpAnchor);

  // Cat #7: Cinnamon Tabby curled peacefully on the front-left floor near the couch & rug
  const rugCat = buildCat3D({ coatColor: '#b56338', bellyColor: '#f6e4cd', pose: 'curled', scale: 0.98, phase: 6.2 });
  rugCat.position.set(-1.92, 0.02, 0.42);
  rugCat.rotation.y = -0.45;
  charGroup.add(rugCat);

  // ---------------------------------------------------------------------------
  // 3. SLEEPING GOLDEN RETRIEVER DOG ON A COZY MAT (OPPOSITE SIDE OF ROOM)
  // ---------------------------------------------------------------------------
  const dogCorner = new THREE.Group();
  dogCorner.position.set(2.92, 0, 0.22);
  dogCorner.rotation.y = -0.52;

  const matBaseMat = new THREE.MeshStandardMaterial({
    map: tartanMatTex,
    roughness: 0.9
  });
  const matCushionMat = new THREE.MeshStandardMaterial({
    color: '#e9dcc6',
    bumpMap: sweaterCreamTex.bumpMap,
    bumpScale: 0.02,
    roughness: 0.92
  });

  const dogMatOuter = new THREE.Mesh(new RoundedBoxGeometry(1.16, 0.09, 0.88, 5, 0.045), matBaseMat);
  dogMatOuter.position.y = 0.045;
  dogMatOuter.castShadow = true;
  dogMatOuter.receiveShadow = true;
  dogCorner.add(dogMatOuter);

  const dogMatInner = new THREE.Mesh(new RoundedBoxGeometry(0.96, 0.06, 0.7, 5, 0.03), matCushionMat);
  dogMatInner.position.y = 0.085;
  dogMatInner.receiveShadow = true;
  dogCorner.add(dogMatInner);

  const dogGroup = new THREE.Group();
  dogGroup.position.set(0, 0.11, 0);

  const goldenFurMat = new THREE.MeshStandardMaterial({ color: '#c98e46', roughness: 0.86 });
  const goldenLightMat = new THREE.MeshStandardMaterial({ color: '#ecd5b0', roughness: 0.88 });
  const dogNoseMat = new THREE.MeshStandardMaterial({ color: '#241814', roughness: 0.25 });

  const dogTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.36, 10, 18), goldenFurMat);
  dogTorso.rotation.z = Math.PI / 2;
  dogTorso.rotation.y = 0.18;
  dogTorso.position.set(-0.04, 0.14, -0.02);
  dogTorso.scale.set(0.88, 1.05, 1.12);
  dogTorso.castShadow = true;
  dogTorso.receiveShadow = true;
  dogGroup.add(dogTorso);

  const hip = new THREE.Mesh(new THREE.SphereGeometry(0.175, 16, 14), goldenFurMat);
  hip.position.set(-0.24, 0.13, 0.04);
  hip.scale.set(1.05, 0.82, 1.05);
  hip.castShadow = true;
  dogGroup.add(hip);

  for (const [px, pz, ry] of [
    [0.24, 0.14, 0.25],
    [0.32, 0.04, -0.15]
  ]) {
    const paw = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.16, 6, 10), goldenLightMat);
    paw.rotation.z = Math.PI / 2;
    paw.rotation.y = ry;
    paw.position.set(px, 0.045, pz);
    paw.castShadow = true;
    dogGroup.add(paw);
  }

  const dogHeadGroup = new THREE.Group();
  dogHeadGroup.position.set(0.24, 0.15, 0.05);
  dogHeadGroup.rotation.y = -0.35;

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 16), goldenFurMat);
  skull.scale.set(1.08, 0.9, 1.02);
  skull.castShadow = true;
  dogHeadGroup.add(skull);

  const snout = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.075, 0.13, 4, 0.03), goldenLightMat);
  snout.position.set(0.08, -0.025, 0.06);
  snout.rotation.y = 0.72;
  snout.castShadow = true;
  dogHeadGroup.add(snout);

  const dogNose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), dogNoseMat);
  dogNose.position.set(0.13, -0.015, 0.1);
  dogHeadGroup.add(dogNose);

  for (const [ex, ez, rz] of [
    [-0.03, 0.11, 0.35],
    [0.06, -0.1, -0.35]
  ]) {
    const ear = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.13, 0.035, 3, 0.015), goldenFurMat);
    ear.position.set(ex, -0.01, ez);
    ear.rotation.set(0.18, 0.3, rz);
    ear.castShadow = true;
    dogHeadGroup.add(ear);
  }

  const sleepEye = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 10, Math.PI), dogNoseMat);
  sleepEye.position.set(0.055, 0.025, 0.112);
  sleepEye.rotation.x = Math.PI;
  sleepEye.rotation.y = 0.45;
  dogHeadGroup.add(sleepEye);

  dogGroup.add(dogHeadGroup);

  const dogTailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.36, 0.11, 0.02),
    new THREE.Vector3(-0.44, 0.08, 0.14),
    new THREE.Vector3(-0.32, 0.06, 0.24)
  ]);
  const dogTail = new THREE.Mesh(new THREE.TubeGeometry(dogTailCurve, 14, 0.038, 8, false), goldenFurMat);
  dogTail.castShadow = true;
  dogGroup.add(dogTail);

  dogCorner.add(dogGroup);
  charGroup.add(dogCorner);

  updaters.push((elapsed) => {
    const breath = 1 + Math.sin(elapsed * 1.45) * 0.035;
    dogTorso.scale.set(0.88, 1.05 * breath, 1.12 * breath);
    dogTail.rotation.y = Math.sin(elapsed * 0.9) * 0.06;
  });

  // Black Cat Delivery State Machine (hops from window -> picks up Gift #7 -> carries to front screen)
  let deliveryState = null;

  function moveCatAlong(from, to, t, trotAmp = 0.045) {
    windowCat.position.lerpVectors(from, to, t);
    windowCat.position.y += Math.abs(Math.sin(t * Math.PI * 6)) * trotAmp;
    const dx = to.x - from.x;
    const dz = to.z - from.z;
    if (Math.hypot(dx, dz) > 0.01) {
      windowCat.rotation.y = Math.atan2(dx, dz);
    }
  }

  function startBlackCatDelivery(giftGroup, giftWorldPos, onArrived) {
    if (deliveryState) return;
    deliveryState = {
      phase: 'hop-down',
      elapsed: 0,
      giftGroup,
      giftPos: giftWorldPos.clone().setY(0.02),
      onArrived,
      arrivedFired: false,
      pStart: new THREE.Vector3(-2.72, 1.47, -4.08),
      pLand: new THREE.Vector3(-2.32, 0.02, -3.52),
      pMid1: new THREE.Vector3(-1.62, 0.02, -2.05),
      pMid2: new THREE.Vector3(-1.18, 0.02, -0.95),
      pFront: new THREE.Vector3(0, 0.02, 2.35)
    };
  }

  updaters.push((elapsed, delta = 0.016) => {
    if (!deliveryState) return;
    const d = deliveryState;
    d.elapsed += delta;

    if (d.phase === 'hop-down') {
      const t = Math.min(1, d.elapsed / 0.65);
      windowCat.position.lerpVectors(d.pStart, d.pLand, t);
      windowCat.position.y += Math.sin(t * Math.PI) * 0.42;
      windowCat.rotation.y = THREE.MathUtils.lerp(Math.PI - 0.3, 0.55, t);
      if (t >= 1) {
        d.phase = 'to-mid1';
        d.elapsed = 0;
      }
    } else if (d.phase === 'to-mid1') {
      const t = Math.min(1, d.elapsed / 0.75);
      moveCatAlong(d.pLand, d.pMid1, t);
      if (t >= 1) {
        d.phase = 'to-mid2';
        d.elapsed = 0;
      }
    } else if (d.phase === 'to-mid2') {
      const t = Math.min(1, d.elapsed / 0.6);
      moveCatAlong(d.pMid1, d.pMid2, t);
      if (t >= 1) {
        d.phase = 'to-gift';
        d.elapsed = 0;
      }
    } else if (d.phase === 'to-gift') {
      const t = Math.min(1, d.elapsed / 0.65);
      moveCatAlong(d.pMid2, d.giftPos, t);
      if (t >= 1) {
        d.phase = 'pickup';
        d.elapsed = 0;
      }
    } else if (d.phase === 'pickup') {
      const t = Math.min(1, d.elapsed / 0.38);
      windowCat.position.y = 0.02 + Math.sin(t * Math.PI) * 0.08;
      if (t >= 1) {
        if (d.giftGroup) {
          carryMount.add(d.giftGroup);
          d.giftGroup.position.set(0, 0, 0);
          d.giftGroup.rotation.set(0, 0, 0);
          d.giftGroup.scale.setScalar(0.68);
        }
        d.phase = 'to-front';
        d.elapsed = 0;
      }
    } else if (d.phase === 'to-front') {
      const t = Math.min(1, d.elapsed / 1.55);
      moveCatAlong(d.giftPos, d.pFront, t, 0.055);
      if (t >= 1) {
        d.phase = 'arrived';
        d.elapsed = 0;
        windowCat.position.copy(d.pFront);
        windowCat.rotation.y = 0;
        if (!d.arrivedFired) {
          d.arrivedFired = true;
          d.onArrived?.();
        }
      }
    } else if (d.phase === 'arrived') {
      // Gentle happy sit & tail wiggle facing the user
      windowCat.rotation.y = Math.sin(elapsed * 1.1) * 0.08;
    }
  });

  scene.add(charGroup);

  return {
    charGroup,
    startBlackCatDelivery,
    getBlackCatGiftWorldPos() {
      const v = new THREE.Vector3();
      carryMount.getWorldPosition(v);
      v.y += 0.2;
      return v;
    },
    update(elapsed, delta) {
      for (const fn of updaters) fn(elapsed, delta);
    }
  };
}
