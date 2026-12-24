import * as THREE from 'three';
import { createGlowSpriteTexture } from './textures.js';

/**
 * Builds a lush, multi-bough 3D Christmas tree centered at (0, 0, -1.35)
 * with crimson velvet tree skirt, spiraling gold bead garlands,
 * twinkling 3D fairy light bulbs, 30+ 3D ornaments, and a 3D Bethlehem Star topper.
 */
export function buildChristmasTree3D(scene) {
  const treeGroup = new THREE.Group();
  treeGroup.position.set(0, 0, -1.35);

  // 1. Draped Crimson Velvet Tree Skirt + Gold Trim
  const skirtPoints = [
    new THREE.Vector2(0.18, 0.14),
    new THREE.Vector2(0.55, 0.08),
    new THREE.Vector2(1.15, 0.045),
    new THREE.Vector2(1.52, 0.025)
  ];
  const skirtGeo = new THREE.LatheGeometry(skirtPoints, 48);
  const skirtMat = new THREE.MeshStandardMaterial({
    color: '#881929',
    roughness: 0.86,
    metalness: 0.04
  });
  const skirt = new THREE.Mesh(skirtGeo, skirtMat);
  skirt.receiveShadow = true;
  treeGroup.add(skirt);

  const skirtTrim = new THREE.Mesh(
    new THREE.TorusGeometry(1.51, 0.022, 10, 48),
    new THREE.MeshStandardMaterial({ color: '#e4b65c', metalness: 0.72, roughness: 0.34 })
  );
  skirtTrim.rotation.x = Math.PI / 2;
  skirtTrim.position.y = 0.03;
  treeGroup.add(skirtTrim);

  // 2. Natural Pine Bark Trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.22, 4.1, 14),
    new THREE.MeshStandardMaterial({ color: '#3b2214', roughness: 0.94 })
  );
  trunk.position.y = 2.05;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  treeGroup.add(trunk);

  // 3. Multi-Bough Layered Evergreen Pine Fronds (11 concentric organic tiers)
  const pineDeepMat = new THREE.MeshStandardMaterial({ color: '#0c3b28', roughness: 0.88 });
  const pineRichMat = new THREE.MeshStandardMaterial({ color: '#145539', roughness: 0.84 });
  const pineTipMat = new THREE.MeshStandardMaterial({ color: '#1d6947', roughness: 0.8 });
  const frostTipMat = new THREE.MeshStandardMaterial({ color: '#d8e8f2', roughness: 0.9 });

  const boughGeo = new THREE.ConeGeometry(0.24, 0.78, 7);
  boughGeo.translate(0, 0.39, 0);

  const needleSprayGeo = new THREE.ConeGeometry(0.16, 0.54, 6);
  needleSprayGeo.translate(0, 0.27, 0);

  const ornamentAnchors = [];
  const lightAnchors = [];

  const tierCount = 11;
  for (let t = 0; t < tierCount; t++) {
    const progress = t / (tierCount - 1); // 0 = bottom, 1 = top
    const tierY = 0.88 + progress * 3.45;
    const tierRadius = 1.66 * (1 - progress * 0.84) + 0.14;
    const branchCount = Math.max(6, Math.round(16 - progress * 10));
    const droop = 0.24 - progress * 0.44; // bottom boughs droop gracefully, top boughs reach upward
    const boughLen = tierRadius * 0.92;

    // Inner core foliage cone so there are no gaps into the trunk
    const innerCone = new THREE.Mesh(
      new THREE.ConeGeometry(tierRadius * 0.72, 0.58, 14),
      pineDeepMat
    );
    innerCone.position.y = tierY + 0.08;
    innerCone.castShadow = true;
    innerCone.receiveShadow = true;
    treeGroup.add(innerCone);

    for (let b = 0; b < branchCount; b++) {
      const angle = (b / branchCount) * Math.PI * 2 + t * 0.42;
      const jitter = Math.sin(b * 3.7 + t * 2.1) * 0.07;
      const bScale = (0.72 + (1 - progress) * 0.72) * (0.9 + jitter);
      const localDroop = droop + jitter * 0.45;
      const rz = -(Math.PI / 2 + localDroop);

      const branchPivot = new THREE.Group();
      branchPivot.position.set(0, tierY, 0);
      branchPivot.rotation.y = angle;

      // Primary sweeping pine bough tilted outward
      const mainBough = new THREE.Mesh(boughGeo, t % 2 === 0 ? pineRichMat : pineDeepMat);
      mainBough.rotation.z = rz;
      mainBough.scale.set(bScale * 1.15, boughLen / 0.78, bScale);
      mainBough.castShadow = true;
      mainBough.receiveShadow = true;
      branchPivot.add(mainBough);

      // Left & right forked lateral needle sprays for lush botanical volume
      for (const side of [-1, 1]) {
        const subSpray = new THREE.Mesh(needleSprayGeo, pineTipMat);
        subSpray.position.set(boughLen * 0.42 * Math.cos(localDroop), -boughLen * 0.42 * Math.sin(localDroop), side * 0.12 * bScale);
        subSpray.rotation.z = rz - 0.06;
        subSpray.rotation.y = side * 0.42;
        subSpray.scale.set(bScale * 0.85, (boughLen * 0.62) / 0.54, bScale * 0.85);
        subSpray.castShadow = true;
        branchPivot.add(subSpray);
      }

      // Subtle frosted snow-dusted needle tip on select upper boughs
      if ((b + t) % 3 === 0) {
        const snowTip = new THREE.Mesh(new THREE.ConeGeometry(0.075 * bScale, 0.2, 6), frostTipMat);
        snowTip.position.set(boughLen * 0.76 * Math.cos(localDroop), -boughLen * 0.76 * Math.sin(localDroop) + 0.02, 0);
        snowTip.rotation.z = rz;
        branchPivot.add(snowTip);
      }

      treeGroup.add(branchPivot);

      // Exact tip position in treeGroup coordinates for lights & ornaments
      const radialR = boughLen * Math.cos(localDroop);
      const tipX = Math.cos(angle) * radialR;
      const tipZ = -Math.sin(angle) * radialR;
      const tipY = tierY - boughLen * Math.sin(localDroop);

      if (tipZ > -0.95 || t > 3) {
        lightAnchors.push(new THREE.Vector3(tipX * 0.94, tipY + 0.02, tipZ * 0.94));
      }
      if ((b + t) % 2 === 0 && t < tierCount - 1) {
        ornamentAnchors.push({
          pos: new THREE.Vector3(tipX * 0.9, tipY - 0.02, tipZ * 0.9),
          tier: t,
          idx: b
        });
      }
    }
  }

  // Crown spire foliage
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 10), pineTipMat);
  crown.position.y = 4.38;
  crown.castShadow = true;
  treeGroup.add(crown);

  // 4. Spiraling 3D Champagne-Gold Bead Garland & Ruby Ribbon
  const garlandPoints = [];
  const turns = 4.5;
  const samples = 90;
  for (let i = 0; i <= samples; i++) {
    const p = i / samples;
    const angle = p * Math.PI * 2 * turns;
    const r = (1.68 * (1 - p * 0.85) + 0.12) * 0.86;
    const y = 0.82 + p * 3.45 + Math.sin(angle * 4) * 0.035;
    garlandPoints.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
  }
  const garlandCurve = new THREE.CatmullRomCurve3(garlandPoints);
  const goldMat = new THREE.MeshStandardMaterial({ color: '#f3cb72', metalness: 0.84, roughness: 0.24 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: '#a82234', roughness: 0.48, metalness: 0.12 });

  const ribbonMesh = new THREE.Mesh(new THREE.TubeGeometry(garlandCurve, 120, 0.022, 8, false), ribbonMat);
  treeGroup.add(ribbonMesh);

  const beadGeo = new THREE.SphereGeometry(0.028, 8, 8);
  const beadCount = 110;
  const beads = new THREE.InstancedMesh(beadGeo, goldMat, beadCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < beadCount; i++) {
    const p = i / (beadCount - 1);
    const pt = garlandCurve.getPoint(p);
    dummy.position.set(pt.x * 1.03, pt.y - 0.05, pt.z * 1.03);
    dummy.scale.setScalar(i % 4 === 0 ? 1.25 : 0.92);
    dummy.updateMatrix();
    beads.setMatrixAt(i, dummy.matrix);
  }
  treeGroup.add(beads);

  // 5. Twinkling 3D Fairy Lights
  const glowTex = createGlowSpriteTexture('#fff9db', 'rgba(255, 198, 82, 0.58)');
  const roseGlowTex = createGlowSpriteTexture('#ffe8ee', 'rgba(244, 130, 150, 0.5)');
  const fairyLights = [];

  lightAnchors.forEach((pos, idx) => {
    const isRose = idx % 7 === 3;
    const bulbMat = new THREE.MeshBasicMaterial({ color: isRose ? '#ffd8e4' : '#fff5cc' });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), bulbMat);
    bulb.position.copy(pos);
    treeGroup.add(bulb);

    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: isRose ? roseGlowTex : glowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.72
      })
    );
    sprite.position.copy(pos);
    sprite.scale.set(0.24, 0.24, 1);
    treeGroup.add(sprite);

    fairyLights.push({
      bulbMat,
      sprite,
      isRose,
      phase: idx * 0.73,
      speed: 1.8 + (idx % 5) * 0.45
    });
  });

  // Interior warm Christmas tree lights illuminating pine boughs & gifts beneath
  const treeInnerLight = new THREE.PointLight('#ffd47e', 5.8, 7.2, 1.5);
  treeInnerLight.position.set(0, 2.35, 0.35);
  treeGroup.add(treeInnerLight);

  const treeLowerLight = new THREE.PointLight('#ffdf96', 3.4, 4.8, 1.6);
  treeLowerLight.position.set(0, 0.95, 0.85);
  treeGroup.add(treeLowerLight);

  // 6. Ornate 3D Hanging Decorations (Baubles, Bells, Candy Canes, Lanterns)
  const baubleColors = ['#b82334', '#e5b85b', '#1b6d4e', '#265c8d', '#d37e78', '#9c1f35'];
  const baubleMats = baubleColors.map(
    (c) =>
      new THREE.MeshPhysicalMaterial({
        color: c,
        metalness: 0.32,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08
      })
  );

  ornamentAnchors.slice(0, 36).forEach((anchor, idx) => {
    const oGroup = new THREE.Group();
    oGroup.position.copy(anchor.pos);

    const kind = idx % 6;
    // Small golden hook wire
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 12), goldMat);
    hook.position.y = -0.01;
    oGroup.add(hook);

    if (kind === 3) {
      // Brass Jingle Bell
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.095, 14), goldMat);
      bell.position.y = -0.075;
      bell.castShadow = true;
      oGroup.add(bell);
      const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), goldMat);
      clapper.position.y = -0.125;
      oGroup.add(clapper);
    } else if (kind === 4) {
      // Miniature Glowing Candle Lantern
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.075, 0.1, 0.075),
        new THREE.MeshStandardMaterial({ color: '#2b3640', metalness: 0.6, roughness: 0.4 })
      );
      frame.position.y = -0.085;
      oGroup.add(frame);
      const core = new THREE.Mesh(
        new THREE.BoxGeometry(0.056, 0.07, 0.056),
        new THREE.MeshBasicMaterial({ color: '#ffe188' })
      );
      core.position.y = -0.085;
      oGroup.add(core);
    } else if (kind === 5) {
      // Candy Cane
      const caneCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.026, -0.055, 0),
        new THREE.Vector3(-0.026, -0.02, 0),
        new THREE.Vector3(0.022, -0.02, 0),
        new THREE.Vector3(0.022, -0.145, 0)
      ]);
      const cane = new THREE.Mesh(
        new THREE.TubeGeometry(caneCurve, 16, 0.014, 8, false),
        new THREE.MeshStandardMaterial({ color: '#d63343', roughness: 0.3 })
      );
      oGroup.add(cane);
    } else {
      // Glossy 3D Glass Bauble with Gold Cap
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.024, 10), goldMat);
      cap.position.y = -0.032;
      oGroup.add(cap);

      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.068, 18, 18), baubleMats[idx % baubleMats.length]);
      sphere.position.y = -0.092;
      sphere.castShadow = true;
      oGroup.add(sphere);
    }

    treeGroup.add(oGroup);
  });

  // 7. Sculpted 3D Golden Bethlehem Star Topper
  const starGroup = new THREE.Group();
  starGroup.position.set(0, 4.76, 0);

  const starShape = new THREE.Shape();
  const points = 8;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? 0.25 : 0.095;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const sx = Math.cos(a) * r;
    const sy = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(sx, sy);
    else starShape.lineTo(sx, sy);
  }
  starShape.closePath();

  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 2
  });
  starGeo.center();

  const starMat = new THREE.MeshStandardMaterial({
    color: '#ffe082',
    emissive: '#ffb840',
    emissiveIntensity: 0.55,
    metalness: 0.85,
    roughness: 0.18
  });
  const starMesh = new THREE.Mesh(starGeo, starMat);
  starGroup.add(starMesh);

  const starHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.92
    })
  );
  starHalo.scale.set(0.95, 0.95, 1);
  starGroup.add(starHalo);
  treeGroup.add(starGroup);

  scene.add(treeGroup);

  let lightsEnabled = true;

  return {
    treeGroup,
    setLightsEnabled(enabled) {
      lightsEnabled = enabled;
      treeInnerLight.intensity = enabled ? 5.8 : 1.1;
      treeLowerLight.intensity = enabled ? 3.4 : 0.5;
      starMat.emissiveIntensity = enabled ? 0.58 : 0.18;
      starHalo.visible = enabled;
      for (const fl of fairyLights) {
        fl.sprite.visible = enabled;
        fl.bulbMat.color.set(enabled ? (fl.isRose ? '#ffd8e4' : '#fff5cc') : '#4a4035');
      }
    },
    update(elapsed) {
      starGroup.rotation.y = Math.sin(elapsed * 0.65) * 0.28;
      if (lightsEnabled) {
        starHalo.scale.setScalar(0.9 + Math.sin(elapsed * 2.5) * 0.08);
        for (const fl of fairyLights) {
          const pulse = 0.52 + 0.48 * Math.sin(elapsed * fl.speed + fl.phase);
          fl.sprite.material.opacity = 0.4 + pulse * 0.5;
          fl.sprite.scale.setScalar(0.2 + pulse * 0.09);
        }
      }
    }
  };
}
