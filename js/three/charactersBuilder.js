import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createFabricTextures, createGlowSpriteTexture, createTartanTexture } from './textures.js';

/**
 * Builds the living, cozy heart of the 3D cabin:
 * - A cute couple sitting snugly together on the couch under one shared warm blanket,
 *   both holding & periodically sipping steaming hot cocoa mugs, with a ginger cat curled on their lap
 * - 6 additional cats scattered happily around the cabin (window sill, sofa backrest, rug, gifts, tree skirt, stone hearth)
 * - A golden retriever dog sleeping peacefully on a quilted cozy mat on the opposite (fireplace) side of the room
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
  // 1. CUTE COUPLE ON THE COUCH + SHARED WARM BLANKET + LAP CAT + HOT BEVERAGES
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

  function buildPerson({ xPos, leanZ, skinMat, sweaterMat, hairMat, mugMat, isLongHair, sipOffset }) {
    const person = new THREE.Group();
    person.position.set(xPos, 0.62, -0.05);
    person.rotation.z = leanZ;

    // Cozy knit torso
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.165, 0.26, 8, 16), sweaterMat);
    torso.position.set(0, 0.24, 0);
    torso.scale.set(1.12, 1, 0.78);
    torso.castShadow = true;
    torso.receiveShadow = true;
    person.add(torso);

    // Rounded sweater shoulders
    const shoulders = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.14, 0.24, 4, 0.06), sweaterMat);
    shoulders.position.set(0, 0.38, -0.01);
    shoulders.castShadow = true;
    person.add(shoulders);

    // Neck + Head group (subtly animates while sipping & leaning warmly)
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.48, 0.02);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.1, 12), skinMat);
    neck.position.y = 0.02;
    headPivot.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 22, 20), skinMat);
    head.position.y = 0.14;
    head.scale.set(0.96, 1.04, 0.98);
    head.castShadow = true;
    headPivot.add(head);

    // Rosy winter cheeks
    for (const cx of [-0.078, 0.078]) {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), cheekMat);
      cheek.position.set(cx, 0.115, 0.118);
      cheek.scale.set(1.2, 0.75, 0.5);
      headPivot.add(cheek);
    }

    // Sweet happy eyes & tiny nose & gentle smile
    for (const ex of [-0.048, 0.048]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 10), eyeMat);
      eye.position.set(ex, 0.15, 0.132);
      headPivot.add(eye);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), skinMat);
    nose.position.set(0, 0.13, 0.145);
    headPivot.add(nose);

    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.005, 8, 12, Math.PI), eyeMat);
    smile.position.set(0, 0.105, 0.134);
    smile.rotation.x = Math.PI;
    headPivot.add(smile);

    // Sculpted cozy hair
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.154, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62),
      hairMat
    );
    hairCap.position.set(0, 0.155, -0.01);
    hairCap.rotation.x = -0.22;
    hairCap.castShadow = true;
    headPivot.add(hairCap);

    if (isLongHair) {
      // Soft shoulder-length waves + cute top bun
      const backHair = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.24, 0.12, 4, 0.05), hairMat);
      backHair.position.set(0, 0.08, -0.11);
      backHair.castShadow = true;
      headPivot.add(backHair);

      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), hairMat);
      bun.position.set(0, 0.29, -0.09);
      bun.castShadow = true;
      headPivot.add(bun);
    } else {
      // Soft tousled bangs tuft
      const tuft = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.06, 0.12, 3, 0.025), hairMat);
      tuft.position.set(0.01, 0.27, 0.065);
      tuft.rotation.x = 0.28;
      headPivot.add(tuft);
    }

    person.add(headPivot);

    // Outer arm resting warmly around/beside partner + inner arm holding steaming mug
    const outerArmSide = xPos < 0 ? -1 : 1;
    const backArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.24, 6, 12), sweaterMat);
    backArm.position.set(outerArmSide * 0.2, 0.24, 0.05);
    backArm.rotation.set(0.45, 0, outerArmSide * 0.28);
    backArm.castShadow = true;
    person.add(backArm);

    // Sipping Arm + Hot Beverage Mug Pivot (lifts smoothly toward lips!)
    const sipArmPivot = new THREE.Group();
    sipArmPivot.position.set(-outerArmSide * 0.17, 0.34, 0.04);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.18, 6, 12), sweaterMat);
    upperArm.position.set(0, -0.08, 0.08);
    upperArm.rotation.x = 0.72;
    upperArm.castShadow = true;
    sipArmPivot.add(upperArm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), skinMat);
    hand.position.set(0, -0.11, 0.22);
    sipArmPivot.add(hand);

    // Ceramic Mug with hot cocoa & marshmallow + rising steam
    const mugGroup = new THREE.Group();
    mugGroup.position.set(0, -0.08, 0.26);

    const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.09, 16), mugMat);
    mugBody.castShadow = true;
    mugGroup.add(mugBody);

    const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 8, 14, Math.PI), mugMat);
    mugHandle.position.set(0.042, 0, 0);
    mugHandle.rotation.z = -Math.PI / 2;
    mugGroup.add(mugHandle);

    const cocoaTop = new THREE.Mesh(new THREE.CircleGeometry(0.038, 14), cocoaMat);
    cocoaTop.rotation.x = -Math.PI / 2;
    cocoaTop.position.y = 0.044;
    mugGroup.add(cocoaTop);

    const marsh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, 0.012, 10),
      new THREE.MeshStandardMaterial({ color: '#fffaf0' })
    );
    marsh.position.set(0.006, 0.048, -0.004);
    mugGroup.add(marsh);

    const mugSteam = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0.36 })
    );
    mugSteam.position.set(0, 0.11, 0);
    mugSteam.scale.set(0.11, 0.14, 1);
    mugGroup.add(mugSteam);

    sipArmPivot.add(mugGroup);
    person.add(sipArmPivot);

    couchAnchor.add(person);

    updaters.push((elapsed) => {
      // Gentle periodic sip cycle (~every 6.5s, staggered between the two partners)
      const cycle = ((elapsed + sipOffset) % 6.8) / 6.8;
      let sipAmount = 0;
      if (cycle < 0.28) {
        sipAmount = Math.sin((cycle / 0.28) * Math.PI);
      }
      sipArmPivot.rotation.x = -sipAmount * 0.42;
      sipArmPivot.position.y = 0.34 + sipAmount * 0.06;
      headPivot.rotation.x = sipAmount * 0.18;
      headPivot.rotation.z = Math.sin(elapsed * 0.9 + sipOffset) * 0.03;

      const steamCycle = (elapsed * 0.55 + sipOffset) % 1;
      mugSteam.position.y = 0.07 + steamCycle * 0.16;
      mugSteam.material.opacity = Math.sin(steamCycle * Math.PI) * 0.38;
    });
  }

  // Partner A (left) & Partner B (right) leaning snugly together
  buildPerson({
    xPos: -0.31,
    leanZ: -0.08,
    skinMat: skinMatA,
    sweaterMat: sweaterAMat,
    hairMat: hairBrownMat,
    mugMat: mugGreenMat,
    isLongHair: false,
    sipOffset: 0.4
  });

  buildPerson({
    xPos: 0.31,
    leanZ: 0.08,
    skinMat: skinMatB,
    sweaterMat: sweaterBMat,
    hairMat: hairDarkMat,
    mugMat: mugCreamMat,
    isLongHair: true,
    sipOffset: 3.7
  });

  // SHARED WARM BLANKET covering both of their laps & legs together
  const sharedBlanketMat = new THREE.MeshStandardMaterial({
    map: knitBlanketTex.map,
    bumpMap: knitBlanketTex.bumpMap,
    bumpScale: 0.024,
    roughness: 0.92
  });
  const blanketTrimMat = new THREE.MeshStandardMaterial({
    map: tartanMatTex,
    roughness: 0.88
  });

  // Main blanket blanket mound draped cleanly over both people's legs on the seat
  const lapBlanket = new THREE.Mesh(new RoundedBoxGeometry(1.38, 0.24, 0.62, 5, 0.095), sharedBlanketMat);
  lapBlanket.position.set(0, 0.65, 0.18);
  lapBlanket.rotation.x = 0.12;
  lapBlanket.castShadow = true;
  lapBlanket.receiveShadow = true;
  couchAnchor.add(lapBlanket);

  // Tartan-trimmed folded upper cuff tucked comfortably against their waists
  const blanketCuff = new THREE.Mesh(new RoundedBoxGeometry(1.34, 0.09, 0.18, 4, 0.04), blanketTrimMat);
  blanketCuff.position.set(0, 0.77, 0.01);
  blanketCuff.rotation.x = -0.15;
  blanketCuff.castShadow = true;
  couchAnchor.add(blanketCuff);

  // Front cascading waterfall drape hanging gently down over the front sofa edge
  const blanketDrop = new THREE.Mesh(new RoundedBoxGeometry(1.32, 0.38, 0.14, 4, 0.055), sharedBlanketMat);
  blanketDrop.position.set(0, 0.45, 0.43);
  blanketDrop.rotation.x = -0.12;
  blanketDrop.castShadow = true;
  blanketDrop.receiveShadow = true;
  couchAnchor.add(blanketDrop);

  // Cozy boots/slipper tips peeking slightly beneath the blanket hem
  const slipperMat = new THREE.MeshStandardMaterial({ color: '#5b3320', roughness: 0.85 });
  for (const sx of [-0.42, -0.22, 0.22, 0.42]) {
    const slipper = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.08, 0.16, 3, 0.03), slipperMat);
    slipper.position.set(sx, 0.25, 0.48);
    slipper.castShadow = true;
    couchAnchor.add(slipper);
  }

  // ---------------------------------------------------------------------------
  // 2. ADORABLE 3D CAT BUILDER + LAP CAT + 6 MORE CATS ALL AROUND THE ROOM
  // ---------------------------------------------------------------------------
  function buildCat3D({
    coatColor = '#d98842',
    bellyColor = '#f7ebd8',
    earInner = '#e8a8a8',
    pose = 'sitting', // 'curled' | 'sitting' | 'loaf'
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
      // Curled warm sleeping donut on lap or rug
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
      // Cozy tucked cat loaf on backrest / rug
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
      // Alert sitting kitty gazing around the cabin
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

      // Cute front paws sitting neatly together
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

      // Graceful curved upright tail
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

    // Cat Head (ears, muzzle, eyes, cute pink nose)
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
        // Peaceful closed sleeping eye arcs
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
      // Gentle cat breathing & tail swish & head curiosity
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

  // Cat #1: Ginger Marmalade Lap Cat curled warmly on the couple's shared blanket!
  const lapCat = buildCat3D({ coatColor: '#d9843b', bellyColor: '#faebd5', pose: 'curled', scale: 0.94, phase: 0.2 });
  lapCat.position.set(0, 0.77, 0.17);
  lapCat.rotation.y = 0.2;
  couchAnchor.add(lapCat);

  // Cat #2: Soft Grey Tabby loafing atop the left couch backrest
  const sofaBackCat = buildCat3D({ coatColor: '#7b848e', bellyColor: '#dfe4ea', pose: 'loaf', scale: 0.9, phase: 1.5 });
  sofaBackCat.position.set(-0.92, 1.04, -0.36);
  sofaBackCat.rotation.y = 0.35;
  couchAnchor.add(sofaBackCat);

  charGroup.add(couchAnchor);

  // Cat #3: Tuxedo Cat perched on the left cabin window sill watching snowfall
  const windowCat = buildCat3D({ coatColor: '#222429', bellyColor: '#f5f6f8', pose: 'sitting', scale: 0.92, phase: 2.3 });
  windowCat.position.set(-2.72, 1.47, -4.08);
  windowCat.rotation.y = Math.PI - 0.3;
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

  // Plush Quilted Cozy Dog Mat with raised soft bolster rim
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

  // Sleeping Golden Retriever Pup curled peacefully on the mat
  const dogGroup = new THREE.Group();
  dogGroup.position.set(0, 0.11, 0);

  const goldenFurMat = new THREE.MeshStandardMaterial({ color: '#c98e46', roughness: 0.86 });
  const goldenLightMat = new THREE.MeshStandardMaterial({ color: '#ecd5b0', roughness: 0.88 });
  const dogNoseMat = new THREE.MeshStandardMaterial({ color: '#241814', roughness: 0.25 });

  // Sleeping curled body + breathing ribcage
  const dogTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.36, 10, 18), goldenFurMat);
  dogTorso.rotation.z = Math.PI / 2;
  dogTorso.rotation.y = 0.18;
  dogTorso.position.set(-0.04, 0.14, -0.02);
  dogTorso.scale.set(0.88, 1.05, 1.12);
  dogTorso.castShadow = true;
  dogTorso.receiveShadow = true;
  dogGroup.add(dogTorso);

  // Curled hind hip & sleeping tucked paws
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

  // Sleeping Head resting gently over front paws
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

  // Floppy golden ears resting softly down the sides of its head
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

  // Closed peaceful sleeping eye curves
  const sleepEye = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 10, Math.PI), dogNoseMat);
  sleepEye.position.set(0.055, 0.025, 0.112);
  sleepEye.rotation.x = Math.PI;
  sleepEye.rotation.y = 0.45;
  dogHeadGroup.add(sleepEye);

  dogGroup.add(dogHeadGroup);

  // Fluffy golden tail curled softly beside the mat edge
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
    // Slow rhythmic sleeping breathing + subtle dream tail/ear twitch
    const breath = 1 + Math.sin(elapsed * 1.45) * 0.035;
    dogTorso.scale.set(0.88, 1.05 * breath, 1.12 * breath);
    dogTail.rotation.y = Math.sin(elapsed * 0.9) * 0.06;
  });

  scene.add(charGroup);

  return {
    charGroup,
    update(elapsed) {
      for (const fn of updaters) fn(elapsed);
    }
  };
}
