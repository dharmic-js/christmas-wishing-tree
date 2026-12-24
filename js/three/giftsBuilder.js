import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createGlowSpriteTexture, createWrappingTexture } from './textures.js';

/**
 * 3D placement coordinates (relative to tree center z = -1.35) for the 7 wrapped gifts
 * resting neatly in a spacious front arc underneath the Christmas tree.
 */
const GIFT_3D_PLACEMENTS = [
  { x: -1.26, z: 0.24, rotY: 0.38, w: 0.44, h: 0.34, d: 0.38 },   // 1. Christmas Star
  { x: -0.84, z: 0.82, rotY: 0.22, w: 0.44, h: 0.32, d: 0.38 },   // 2. Mistletoe
  { x: -0.36, z: 1.24, rotY: 0.1, w: 0.46, h: 0.34, d: 0.38 },    // 3. Yule Log
  { x: 0.36, z: 1.24, rotY: -0.1, w: 0.44, h: 0.34, d: 0.38 },    // 4. Poinsettia
  { x: 0.86, z: 0.82, rotY: -0.22, w: 0.44, h: 0.36, d: 0.38 },   // 5. Snow Maiden
  { x: 1.26, z: 0.26, rotY: -0.38, w: 0.46, h: 0.34, d: 0.38 },   // 6. Twelve Days
  { x: 0.0, z: 0.68, rotY: 0.0, w: 0.42, h: 0.34, d: 0.36 }       // 7. Black Cat Special Gift
];

/**
 * Builds the 7 interactive 3D wrapped gift boxes under the tree,
 * supports picking up the 7th gift box onto the black cat's back,
 * and builds the 7 sculpted 3D gift keepsake items.
 */
export function buildGiftsUnderTree3D(scene, gifts) {
  const giftsGroup = new THREE.Group();
  giftsGroup.position.set(0, 0.028, -1.35);

  const hitMeshes = [];
  const giftEntries = new Map();
  const activeBursts = [];
  const sparkTex = createGlowSpriteTexture('#fff7d0', 'rgba(248, 192, 82, 0.65)');

  gifts.forEach((gift, idx) => {
    const place = GIFT_3D_PLACEMENTS[idx % GIFT_3D_PLACEMENTS.length];
    const entry = createSingleWrappedGift3D(gift, place);
    entry.group.position.set(place.x, 0, place.z);
    entry.group.rotation.y = place.rotY;

    giftsGroup.add(entry.group);
    hitMeshes.push(entry.hitMesh);
    giftEntries.set(gift.id, entry);
  });

  scene.add(giftsGroup);

  function spawnBurstAtWorldPos(worldPos) {
    const count = 28;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = [];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = worldPos.x;
      positions[i * 3 + 1] = worldPos.y;
      positions[i * 3 + 2] = worldPos.z;
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 0.8 + Math.random() * 1.4;
      velocities.push(
        new THREE.Vector3(Math.cos(angle) * speed * 0.6, 1.3 + Math.random() * 1.4, Math.sin(angle) * speed * 0.6)
      );
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      map: sparkTex,
      size: 0.14,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);
    activeBursts.push({ points, geo, mat, velocities, age: 0 });
  }

  function spawnBurstAtGift(giftId) {
    const entry = giftEntries.get(giftId);
    if (!entry) return;
    const worldPos = new THREE.Vector3();
    entry.group.getWorldPosition(worldPos);
    worldPos.y += 0.32;
    spawnBurstAtWorldPos(worldPos);
  }

  return {
    giftsGroup,
    hitMeshes,
    giftEntries,
    spawnBurstAtGift,
    spawnBurstAtWorldPos,
    getGiftWorldFocusPoint(giftId) {
      const entry = giftEntries.get(giftId);
      const out = new THREE.Vector3(0, 0.4, -0.7);
      if (entry) {
        entry.group.getWorldPosition(out);
        out.y += 0.32;
      }
      return out;
    },
    getGiftGroup(giftId) {
      const entry = giftEntries.get(giftId);
      return entry ? entry.group : null;
    },
    setOpened(giftId, isOpened) {
      const entry = giftEntries.get(giftId);
      if (entry) entry.isOpened = isOpened;
    },
    setHovered(giftId) {
      for (const [id, entry] of giftEntries.entries()) {
        entry.isHovered = id === giftId;
      }
    },
    update(elapsed, delta) {
      for (const entry of giftEntries.values()) {
        const targetLift = entry.isHovered ? 0.06 + Math.sin(elapsed * 5.5) * 0.015 : 0;
        entry.liftGroup.position.y = THREE.MathUtils.lerp(entry.liftGroup.position.y, targetLift, 0.16);

        // Lid hinges cleanly upward & backward when opened
        const targetLidAngle = entry.isOpened ? -0.78 : 0;
        entry.lidPivot.rotation.x = THREE.MathUtils.lerp(entry.lidPivot.rotation.x, targetLidAngle, 0.12);

        entry.innerGlowMat.opacity = THREE.MathUtils.lerp(entry.innerGlowMat.opacity, entry.isOpened ? 0.85 : 0, 0.1);
        entry.boxMat.emissiveIntensity = THREE.MathUtils.lerp(
          entry.boxMat.emissiveIntensity,
          entry.isHovered ? 0.25 : 0.02,
          0.14
        );
      }

      for (let i = activeBursts.length - 1; i >= 0; i--) {
        const b = activeBursts[i];
        b.age += delta;
        const attr = b.geo.attributes.position;
        for (let p = 0; p < b.velocities.length; p++) {
          const v = b.velocities[p];
          v.y -= 2.4 * delta;
          attr.setXYZ(
            p,
            attr.getX(p) + v.x * delta,
            attr.getY(p) + v.y * delta,
            attr.getZ(p) + v.z * delta
          );
        }
        attr.needsUpdate = true;
        b.mat.opacity = Math.max(0, 1 - b.age / 1.15);
        if (b.age >= 1.15) {
          scene.remove(b.points);
          b.geo.dispose();
          b.mat.dispose();
          activeBursts.splice(i, 1);
        }
      }
    }
  };
}

function createSingleWrappedGift3D(gift, { w, h, d }) {
  const group = new THREE.Group();
  const liftGroup = new THREE.Group();
  group.add(liftGroup);

  const wrapTex = createWrappingTexture(gift.wrapStyle, gift.boxColor);
  const boxMat = new THREE.MeshStandardMaterial({
    map: wrapTex,
    roughness: 0.45,
    metalness: 0.08,
    emissive: '#ffcf70',
    emissiveIntensity: 0.02
  });

  const ribbonMat = new THREE.MeshStandardMaterial({
    color: gift.ribbonColor,
    roughness: 0.28,
    metalness: 0.38
  });

  const lidH = Math.max(0.065, h * 0.22);
  const bodyH = h - lidH;

  const body = new THREE.Mesh(new RoundedBoxGeometry(w, bodyH, d, 3, 0.02), boxMat);
  body.position.y = bodyH / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  liftGroup.add(body);

  const ribbonThick = 0.012;
  const ribbonWidth = Math.max(0.055, w * 0.16);
  const rFront = new THREE.Mesh(new THREE.BoxGeometry(ribbonWidth, bodyH + 0.004, d + ribbonThick), ribbonMat);
  rFront.position.y = bodyH / 2;
  liftGroup.add(rFront);

  const rSide = new THREE.Mesh(new THREE.BoxGeometry(w + ribbonThick, bodyH + 0.004, ribbonWidth), ribbonMat);
  rSide.position.y = bodyH / 2;
  liftGroup.add(rSide);

  const innerGlowMat = new THREE.MeshBasicMaterial({
    color: '#ffe394',
    transparent: true,
    opacity: 0
  });
  const innerGlow = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.82, d * 0.82), innerGlowMat);
  innerGlow.rotation.x = -Math.PI / 2;
  innerGlow.position.y = bodyH + 0.003;
  liftGroup.add(innerGlow);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, h, -d / 2);
  liftGroup.add(lidPivot);

  const lid = new THREE.Mesh(new RoundedBoxGeometry(w + 0.03, lidH, d + 0.03, 3, 0.018), boxMat);
  lid.position.set(0, -lidH / 2, d / 2);
  lid.castShadow = true;
  lid.receiveShadow = true;
  lidPivot.add(lid);

  const lidRibA = new THREE.Mesh(new THREE.BoxGeometry(ribbonWidth, lidH + 0.01, d + 0.04), ribbonMat);
  lidRibA.position.set(0, -lidH / 2, d / 2);
  lidPivot.add(lidRibA);

  const lidRibB = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, lidH + 0.01, ribbonWidth), ribbonMat);
  lidRibB.position.set(0, -lidH / 2, d / 2);
  lidPivot.add(lidRibB);

  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, 0.01, d / 2);
  for (const angle of [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.015, 10, 18), ribbonMat);
    loop.rotation.y = angle;
    loop.rotation.x = Math.PI / 3;
    loop.position.set(Math.cos(angle) * 0.036, 0.03, -Math.sin(angle) * 0.036);
    loop.castShadow = true;
    bowGroup.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), ribbonMat);
  knot.position.y = 0.02;
  bowGroup.add(knot);

  const tag = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.008, 0.052),
    new THREE.MeshStandardMaterial({ color: '#fbf2df', roughness: 0.75 })
  );
  tag.position.set(0.07, 0.012, 0.065);
  tag.rotation.y = -0.35;
  bowGroup.add(tag);

  lidPivot.add(bowGroup);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.14, h + 0.22, d + 0.14),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = (h + 0.14) / 2;
  hitMesh.userData.giftId = gift.id;
  group.add(hitMesh);

  return {
    group,
    liftGroup,
    lidPivot,
    boxMat,
    innerGlowMat,
    hitMesh,
    h,
    isOpened: false,
    isHovered: false
  };
}

/**
 * Builds the 7 bespoke 3D symbolic keepsakes revealed inside each gift.
 */
export function build3DGiftTreasure(gift) {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#f3cb72',
    metalness: 0.85,
    roughness: 0.2,
    emissive: '#ffb840',
    emissiveIntensity: 0.16
  });

  switch (gift.giftType) {
    case 'christmas-star': {
      const shape = new THREE.Shape();
      for (let i = 0; i < 16; i++) {
        const r = i % 2 === 0 ? 0.3 : 0.11;
        const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
        const sx = Math.cos(a) * r;
        const sy = Math.sin(a) * r;
        if (i === 0) shape.moveTo(sx, sy);
        else shape.lineTo(sx, sy);
      }
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.06,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.015,
        bevelSegments: 3
      });
      geo.center();
      const star = new THREE.Mesh(geo, goldMat);
      g.add(star);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createGlowSpriteTexture('#fff9dc', 'rgba(255, 198, 82, 0.55)'),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      halo.scale.set(0.85, 0.85, 1);
      g.add(halo);
      break;
    }

    case 'mistletoe': {
      const leafMat = new THREE.MeshStandardMaterial({ color: '#276c4a', roughness: 0.65 });
      const berryMat = new THREE.MeshPhysicalMaterial({ color: '#f7f9fc', roughness: 0.15, clearcoat: 1 });
      const ribbonMat = new THREE.MeshStandardMaterial({ color: '#b52234', roughness: 0.35 });

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.32, 10), leafMat);
      stem.position.y = 0.04;
      g.add(stem);

      for (const [lx, ly, rz, ry] of [
        [-0.12, 0.02, 0.55, 0.2],
        [0.12, 0.04, -0.55, -0.2],
        [-0.14, -0.09, 0.72, -0.25],
        [0.14, -0.07, -0.72, 0.25],
        [0, 0.14, 0.1, 0.1]
      ]) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), leafMat);
        leaf.scale.set(0.55, 1.35, 0.2);
        leaf.position.set(lx, ly, 0);
        leaf.rotation.set(0, ry, rz);
        g.add(leaf);
      }

      for (const [bx, by, bz] of [
        [-0.04, -0.05, 0.05],
        [0.045, -0.06, 0.045],
        [0, -0.1, 0.06]
      ]) {
        const berry = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 14), berryMat);
        berry.position.set(bx, by, bz);
        g.add(berry);
      }

      // Crimson bow at top
      for (const side of [-1, 1]) {
        const loop = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 10, 16), ribbonMat);
        loop.position.set(side * 0.055, 0.19, 0);
        loop.rotation.z = side * 0.35;
        g.add(loop);
      }
      break;
    }

    case 'yule-log': {
      const barkMat = new THREE.MeshStandardMaterial({ color: '#4f2c19', roughness: 0.92 });
      const emberMat = new THREE.MeshBasicMaterial({ color: '#ff7b24' });
      const hollyMat = new THREE.MeshStandardMaterial({ color: '#1b5f40', roughness: 0.7 });

      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.54, 18), barkMat);
      log.rotation.z = Math.PI / 2;
      g.add(log);

      const ember = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.22), emberMat);
      ember.position.y = -0.09;
      g.add(ember);

      // Warm flickering flame tongue on top of the Yule log
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.22, 12), new THREE.MeshBasicMaterial({ color: '#ffd978' }));
      flame.position.y = 0.2;
      g.add(flame);

      // Holly sprig & berries resting on end
      for (const sx of [-0.14, -0.06]) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), hollyMat);
        leaf.scale.set(1.2, 0.3, 0.7);
        leaf.position.set(sx, 0.13, 0.06);
        g.add(leaf);
      }
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), new THREE.MeshStandardMaterial({ color: '#d42c3c' }));
      berry.position.set(-0.1, 0.15, 0.07);
      g.add(berry);
      break;
    }

    case 'poinsettia': {
      const petalMat = new THREE.MeshStandardMaterial({ color: '#c41e33', roughness: 0.55 });
      const leafMat = new THREE.MeshStandardMaterial({ color: '#165238', roughness: 0.72 });

      // Outer green leaves
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), leafMat);
        leaf.scale.set(0.55, 0.14, 1.3);
        leaf.position.set(Math.sin(a) * 0.18, -0.05, Math.cos(a) * 0.18);
        leaf.rotation.y = a;
        g.add(leaf);
      }
      // Two tiers of vivid crimson poinsettia petals
      for (const [count, radius, y, scale] of [
        [7, 0.16, 0.0, 1.05],
        [6, 0.1, 0.04, 0.78]
      ]) {
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + y * 5;
          const petal = new THREE.Mesh(new THREE.SphereGeometry(0.13 * scale, 12, 10), petalMat);
          petal.scale.set(0.48, 0.12, 1.28);
          petal.position.set(Math.sin(a) * radius, y, Math.cos(a) * radius);
          petal.rotation.set(0.22, a, 0);
          g.add(petal);
        }
      }
      // Golden stamen center
      for (const [cx, cz] of [
        [0, 0],
        [0.035, 0.02],
        [-0.03, 0.025],
        [0.01, -0.035]
      ]) {
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), goldMat);
        bud.position.set(cx, 0.07, cz);
        g.add(bud);
      }
      g.rotation.x = 0.55;
      break;
    }

    case 'snow-maiden': {
      // Sculpted Crystalline Snow-Heart & Frost Crown
      const iceMat = new THREE.MeshPhysicalMaterial({
        color: '#bde6ff',
        emissive: '#3b82b6',
        emissiveIntensity: 0.2,
        roughness: 0.1,
        metalness: 0.1,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.9
      });
      const heartShape = new THREE.Shape();
      heartShape.moveTo(0, -0.2);
      heartShape.bezierCurveTo(-0.24, -0.02, -0.26, 0.2, -0.12, 0.24);
      heartShape.bezierCurveTo(-0.04, 0.26, 0, 0.16, 0, 0.16);
      heartShape.bezierCurveTo(0, 0.16, 0.04, 0.26, 0.12, 0.24);
      heartShape.bezierCurveTo(0.26, 0.2, 0.24, -0.02, 0, -0.2);
      const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.025,
        bevelSegments: 4
      });
      heartGeo.center();
      const iceHeart = new THREE.Mesh(heartGeo, iceMat);
      g.add(iceHeart);

      // Warm golden glowing core inside the heart of snow
      const warmCore = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), new THREE.MeshBasicMaterial({ color: '#ffdf88' }));
      warmCore.position.z = 0.03;
      g.add(warmCore);
      break;
    }

    case 'twelve-days': {
      // Gleaming Golden Harp & Musical Note Ring
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.14, -0.22, 0),
        new THREE.Vector3(-0.16, 0.16, 0),
        new THREE.Vector3(0.04, 0.26, 0),
        new THREE.Vector3(0.18, 0.1, 0),
        new THREE.Vector3(0.08, -0.22, 0),
        new THREE.Vector3(-0.14, -0.22, 0)
      ]);
      const frame = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.025, 10, false), goldMat);
      g.add(frame);

      for (const sx of [-0.08, -0.03, 0.02, 0.07, 0.12]) {
        const str = new THREE.Mesh(
          new THREE.CylinderGeometry(0.004, 0.004, 0.36, 6),
          new THREE.MeshStandardMaterial({ color: '#fff4d4', metalness: 0.6 })
        );
        str.position.set(sx, 0.0, 0);
        g.add(str);
      }
      break;
    }

    case 'black-heart':
    default: {
      // Glossy Obsidian 3D Black Heart (🖤) with luminous golden rim halo
      const obsidianMat = new THREE.MeshPhysicalMaterial({
        color: '#111117',
        roughness: 0.08,
        metalness: 0.25,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06
      });
      const heartShape = new THREE.Shape();
      heartShape.moveTo(0, -0.22);
      heartShape.bezierCurveTo(-0.27, -0.02, -0.29, 0.22, -0.13, 0.26);
      heartShape.bezierCurveTo(-0.04, 0.28, 0, 0.18, 0, 0.18);
      heartShape.bezierCurveTo(0, 0.18, 0.04, 0.28, 0.13, 0.26);
      heartShape.bezierCurveTo(0.29, 0.22, 0.27, -0.02, 0, -0.22);

      const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
        depth: 0.09,
        bevelEnabled: true,
        bevelThickness: 0.038,
        bevelSize: 0.028,
        bevelSegments: 5
      });
      heartGeo.center();
      const blackHeart = new THREE.Mesh(heartGeo, obsidianMat);
      g.add(blackHeart);

      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createGlowSpriteTexture('#fff4cf', 'rgba(248, 198, 92, 0.48)'),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      glow.position.z = -0.06;
      glow.scale.set(0.95, 0.95, 1);
      g.add(glow);
      break;
    }
  }

  return g;
}
