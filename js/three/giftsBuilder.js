import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createGlowSpriteTexture, createWrappingTexture } from './textures.js';

/**
 * 3D placement coordinates (relative to tree center z = -1.35) for the 12 wrapped gifts
 * resting neatly on the crimson velvet skirt & braided hearth rug underneath the tree.
 */
const GIFT_3D_PLACEMENTS = [
  // Inner front arc resting right on the crimson velvet tree skirt
  { x: -1.16, z: 0.06, rotY: 0.34, w: 0.4, h: 0.32, d: 0.36 },    // snowglobe
  { x: 1.16, z: 0.08, rotY: -0.32, w: 0.42, h: 0.32, d: 0.36 },    // journal
  { x: -0.74, z: 0.64, rotY: 0.18, w: 0.46, h: 0.36, d: 0.4 },     // cocoa-blanket
  { x: 0.76, z: 0.64, rotY: -0.2, w: 0.44, h: 0.34, d: 0.38 },     // musicbox
  { x: -0.22, z: 0.86, rotY: 0.08, w: 0.32, h: 0.42, d: 0.32 },    // socks (tall)
  { x: 0.3, z: 0.86, rotY: -0.1, w: 0.4, h: 0.3, d: 0.38 },        // cookies

  // Outer front arc nestled onto the braided hearth rug
  { x: -1.52, z: 0.56, rotY: 0.44, w: 0.42, h: 0.34, d: 0.38 },    // candle
  { x: 1.52, z: 0.58, rotY: -0.44, w: 0.46, h: 0.36, d: 0.4 },     // telescope
  { x: -1.12, z: 1.08, rotY: 0.24, w: 0.42, h: 0.32, d: 0.36 },    // camera
  { x: -0.46, z: 1.36, rotY: 0.06, w: 0.38, h: 0.3, d: 0.36 },     // compass
  { x: 0.22, z: 1.38, rotY: -0.08, w: 0.38, h: 0.34, d: 0.36 },    // evergreen
  { x: 0.96, z: 1.18, rotY: -0.24, w: 0.46, h: 0.38, d: 0.42 }     // locket (hero)
];

/**
 * Builds all 12 interactive 3D wrapped gift boxes under the tree,
 * plus 3D sparkle particle bursts and the 3D sculpted gift treasures inside each box.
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

  function spawnBurstAtGift(giftId) {
    const entry = giftEntries.get(giftId);
    if (!entry) return;
    const worldPos = new THREE.Vector3();
    entry.group.getWorldPosition(worldPos);
    worldPos.y += 0.35;

    const count = 26;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = [];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = worldPos.x;
      positions[i * 3 + 1] = worldPos.y;
      positions[i * 3 + 2] = worldPos.z;
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 0.8 + Math.random() * 1.4;
      velocities.push(new THREE.Vector3(Math.cos(angle) * speed * 0.6, 1.3 + Math.random() * 1.4, Math.sin(angle) * speed * 0.6));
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

  return {
    giftsGroup,
    hitMeshes,
    giftEntries,
    spawnBurstAtGift,
    getGiftWorldFocusPoint(giftId) {
      const entry = giftEntries.get(giftId);
      const out = new THREE.Vector3(0, 0.4, -1.2);
      if (entry) {
        entry.group.getWorldPosition(out);
        out.y += 0.32;
      }
      return out;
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
        // Smooth hover lift & subtle bounce
        const targetLift = entry.isHovered ? 0.06 + Math.sin(elapsed * 5.5) * 0.015 : 0;
        entry.liftGroup.position.y = THREE.MathUtils.lerp(entry.liftGroup.position.y, targetLift, 0.16);

        // Smooth 3D lid pop-open animation when unwrapped
        const targetLidAngle = entry.isOpened ? -1.15 : 0;
        const targetLidY = entry.isOpened ? entry.h * 0.08 : 0;
        entry.lidPivot.rotation.z = THREE.MathUtils.lerp(entry.lidPivot.rotation.z, targetLidAngle, 0.12);
        entry.lidPivot.position.y = THREE.MathUtils.lerp(entry.lidPivot.position.y, entry.h + targetLidY, 0.12);

        // Warm glow inside unwrapped box
        entry.innerGlowMat.opacity = THREE.MathUtils.lerp(entry.innerGlowMat.opacity, entry.isOpened ? 0.85 : 0, 0.1);
        entry.boxMat.emissiveIntensity = THREE.MathUtils.lerp(
          entry.boxMat.emissiveIntensity,
          entry.isHovered ? 0.25 : 0.02,
          0.14
        );
      }

      // Animate active 3D unwrap sparkle bursts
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
    roughness: 0.48,
    metalness: 0.06,
    emissive: '#ffcf70',
    emissiveIntensity: 0.02
  });

  const ribbonMat = new THREE.MeshStandardMaterial({
    color: gift.ribbonColor,
    roughness: 0.3,
    metalness: 0.35
  });

  const lidH = Math.max(0.065, h * 0.22);
  const bodyH = h - lidH;

  // Box body
  const body = new THREE.Mesh(new RoundedBoxGeometry(w, bodyH, d, 3, 0.02), boxMat);
  body.position.y = bodyH / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  liftGroup.add(body);

  // Satin cross ribbons around body
  const ribbonThick = 0.012;
  const ribbonWidth = Math.max(0.055, w * 0.16);
  const rFront = new THREE.Mesh(new THREE.BoxGeometry(ribbonWidth, bodyH + 0.004, d + ribbonThick), ribbonMat);
  rFront.position.y = bodyH / 2;
  liftGroup.add(rFront);

  const rSide = new THREE.Mesh(new THREE.BoxGeometry(w + ribbonThick, bodyH + 0.004, ribbonWidth), ribbonMat);
  rSide.position.y = bodyH / 2;
  liftGroup.add(rSide);

  // Warm golden interior glow visible when lid opens
  const innerGlowMat = new THREE.MeshBasicMaterial({
    color: '#ffe394',
    transparent: true,
    opacity: 0
  });
  const innerGlow = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.82, d * 0.82), innerGlowMat);
  innerGlow.rotation.x = -Math.PI / 2;
  innerGlow.position.y = bodyH + 0.003;
  liftGroup.add(innerGlow);

  // Hinged 3D Lid Pivot (pivots from left edge so lid pops open dramatically!)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(-w / 2, h, 0);
  liftGroup.add(lidPivot);

  const lid = new THREE.Mesh(new RoundedBoxGeometry(w + 0.03, lidH, d + 0.03, 3, 0.018), boxMat);
  lid.position.set(w / 2, -lidH / 2, 0);
  lid.castShadow = true;
  lid.receiveShadow = true;
  lidPivot.add(lid);

  // Lid ribbons
  const lidRibA = new THREE.Mesh(new THREE.BoxGeometry(ribbonWidth, lidH + 0.01, d + 0.04), ribbonMat);
  lidRibA.position.set(w / 2, -lidH / 2, 0);
  lidPivot.add(lidRibA);

  const lidRibB = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, lidH + 0.01, ribbonWidth), ribbonMat);
  lidRibB.position.set(w / 2, -lidH / 2, 0);
  lidPivot.add(lidRibB);

  // Sculpted 3D Ribbon Bow on top of lid
  const bowGroup = new THREE.Group();
  bowGroup.position.set(w / 2, 0.01, 0);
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

  // Little cream 3D paper gift tag attached beside bow
  const tag = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.008, 0.052),
    new THREE.MeshStandardMaterial({ color: '#fbf2df', roughness: 0.75 })
  );
  tag.position.set(0.07, 0.012, 0.065);
  tag.rotation.y = -0.35;
  bowGroup.add(tag);

  lidPivot.add(bowGroup);

  // Invisible generous raycast target for smooth clicking & hovering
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
 * Builds the real 3D sculpted Gift Treasure revealed when a gift box opens!
 * Centered around (0, 0, 0) at ~0.55–0.75m heroic inspection scale.
 */
export function build3DGiftTreasure(gift) {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: '#f0c465', metalness: 0.85, roughness: 0.22 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#532d19', roughness: 0.65 });

  switch (gift.giftType) {
    case 'snowglobe': {
      // Turned mahogany base
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.29, 0.16, 28), darkWoodMat);
      base.position.y = -0.22;
      g.add(base);
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.015, 10, 28), goldMat);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = -0.15;
      g.add(trim);
      // Inner snowy floor & miniature glowing 3D cabin + pine
      const snowBase = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: '#eef7ff', roughness: 0.8 })
      );
      snowBase.position.y = -0.05;
      snowBase.scale.y = 0.45;
      g.add(snowBase);

      const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.12), darkWoodMat);
      cabin.position.set(-0.04, 0.0, 0);
      g.add(cabin);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.08, 4), new THREE.MeshStandardMaterial({ color: '#f2f7fc' }));
      roof.position.set(-0.04, 0.09, 0);
      roof.rotation.y = Math.PI / 4;
      g.add(roof);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.125), new THREE.MeshBasicMaterial({ color: '#ffe182' }));
      win.position.set(-0.04, 0, 0);
      g.add(win);
      const miniPine = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.16, 8), new THREE.MeshStandardMaterial({ color: '#175d42' }));
      miniPine.position.set(0.1, 0.02, 0.04);
      g.add(miniPine);
      // Clear glass dome
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 32, 32),
        new THREE.MeshPhysicalMaterial({
          color: '#dff2ff',
          transparent: true,
          opacity: 0.28,
          roughness: 0.08,
          metalness: 0.05,
          clearcoat: 1.0
        })
      );
      dome.position.y = 0.08;
      g.add(dome);
      break;
    }

    case 'cocoa-blanket': {
      // Folded soft tartan blanket stack
      const blanketMat = new THREE.MeshStandardMaterial({ color: '#9c2233', roughness: 0.9 });
      const fold1 = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.12, 0.42, 4, 0.04), blanketMat);
      fold1.position.y = -0.18;
      g.add(fold1);
      const fold2 = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.1, 0.38, 4, 0.04), new THREE.MeshStandardMaterial({ color: '#1a5a41', roughness: 0.9 }));
      fold2.position.y = -0.08;
      g.add(fold2);
      // Steaming ceramic cocoa mug on top
      const mugMat = new THREE.MeshStandardMaterial({ color: '#f8f0e2', roughness: 0.3 });
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.105, 0.22, 24), mugMat);
      mug.position.set(0, 0.08, 0);
      g.add(mug);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.018, 12, 20, Math.PI), mugMat);
      handle.position.set(0.12, 0.08, 0);
      handle.rotation.z = -Math.PI / 2;
      g.add(handle);
      const cocoa = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20), new THREE.MeshStandardMaterial({ color: '#472112', roughness: 0.25 }));
      cocoa.rotation.x = -Math.PI / 2;
      cocoa.position.y = 0.188;
      g.add(cocoa);
      for (const [mx, mz] of [
        [-0.03, 0.02],
        [0.04, -0.02],
        [0.01, 0.04]
      ]) {
        const marsh = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.028, 12), new THREE.MeshStandardMaterial({ color: '#fffcf5' }));
        marsh.position.set(mx, 0.195, mz);
        g.add(marsh);
      }
      break;
    }

    case 'journal': {
      const coverMat = new THREE.MeshStandardMaterial({ color: '#16583f', roughness: 0.72 });
      const cover = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.08, 0.56, 3, 0.015), coverMat);
      cover.rotation.x = 0.25;
      g.add(cover);
      const pages = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.52), new THREE.MeshStandardMaterial({ color: '#f9eed9', roughness: 0.8 }));
      pages.position.set(0.015, 0.002, 0);
      pages.rotation.x = 0.25;
      g.add(pages);
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.01, 0.11), goldMat);
      plaque.position.set(0, 0.042, -0.06);
      plaque.rotation.x = 0.25;
      g.add(plaque);
      // Brass fountain pen resting beside it
      const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.44, 14), goldMat);
      pen.position.set(0.28, 0.03, 0.04);
      pen.rotation.set(Math.PI / 2 + 0.25, 0, -0.2);
      g.add(pen);
      break;
    }

    case 'musicbox': {
      const box = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.22, 0.34, 3, 0.02), darkWoodMat);
      box.position.y = -0.1;
      g.add(box);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.025, 0.36), goldMat);
      trim.position.y = 0.01;
      g.add(trim);
      const lid = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.05, 0.34, 3, 0.015), darkWoodMat);
      lid.position.set(0, 0.14, -0.15);
      lid.rotation.x = -0.95;
      g.add(lid);
      // Brass spinning cylinder & note star inside
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 16), goldMat);
      cyl.rotation.z = Math.PI / 2;
      cyl.position.set(0, 0.02, 0);
      g.add(cyl);
      const key = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.01, 10, 18), goldMat);
      key.position.set(0.27, -0.09, 0);
      key.rotation.y = Math.PI / 2;
      g.add(key);
      break;
    }

    case 'socks': {
      const redWool = new THREE.MeshStandardMaterial({ color: '#c43242', roughness: 0.92 });
      const creamWool = new THREE.MeshStandardMaterial({ color: '#f7eee0', roughness: 0.92 });
      const makeSock = (ox, rz) => {
        const s = new THREE.Group();
        const cuff = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.09, 0.12, 3, 0.03), creamWool);
        cuff.position.y = 0.18;
        s.add(cuff);
        const leg = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.28, 0.1, 3, 0.03), redWool);
        leg.position.y = 0.02;
        s.add(leg);
        const foot = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.11, 0.105, 4, 0.04), redWool);
        foot.position.set(0.05, -0.1, 0);
        s.add(foot);
        s.position.set(ox, 0, 0);
        s.rotation.z = rz;
        return s;
      };
      g.add(makeSock(-0.14, 0.14));
      g.add(makeSock(0.14, -0.14));
      break;
    }

    case 'cookies': {
      const tinMat = new THREE.MeshStandardMaterial({ color: '#ba2838', metalness: 0.28, roughness: 0.35 });
      const tin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.27, 0.16, 32), tinMat);
      tin.position.y = -0.08;
      g.add(tin);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.015, 10, 32), goldMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0;
      g.add(rim);
      const cookieMat = new THREE.MeshStandardMaterial({ color: '#d49450', roughness: 0.85 });
      const icingMat = new THREE.MeshStandardMaterial({ color: '#fff7e8', roughness: 0.55 });
      for (const [cx, cy, cz, ry] of [
        [-0.08, 0.03, 0.04, 0.3],
        [0.09, 0.045, -0.02, -0.4],
        [0, 0.065, 0.08, 0.1]
      ]) {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.028, 6), cookieMat);
        c.position.set(cx, cy, cz);
        c.rotation.set(0.25, ry, 0);
        g.add(c);
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.01, 6), icingMat);
        top.position.set(cx, cy + 0.016, cz);
        top.rotation.set(0.25, ry, 0);
        g.add(top);
      }
      break;
    }

    case 'candle': {
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.17, 0.34, 24),
        new THREE.MeshPhysicalMaterial({ color: '#b55622', transparent: true, opacity: 0.78, roughness: 0.18 })
      );
      jar.position.y = -0.06;
      g.add(jar);
      const wax = new THREE.Mesh(
        new THREE.CylinderGeometry(0.155, 0.15, 0.27, 24),
        new THREE.MeshStandardMaterial({ color: '#f7e5c2', roughness: 0.55 })
      );
      wax.position.y = -0.08;
      g.add(wax);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.11, 12), new THREE.MeshBasicMaterial({ color: '#ffe588' }));
      flame.position.y = 0.14;
      g.add(flame);
      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createGlowSpriteTexture('#fff9dc', 'rgba(255, 168, 52, 0.7)'),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      glow.position.y = 0.16;
      glow.scale.set(0.45, 0.45, 1);
      g.add(glow);
      break;
    }

    case 'telescope': {
      for (const a of [0, 2.09, 4.18]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.44, 10), darkWoodMat);
        leg.position.set(Math.cos(a) * 0.12, -0.18, Math.sin(a) * 0.12);
        leg.rotation.set(-Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45);
        g.add(leg);
      }
      const barrelGrp = new THREE.Group();
      barrelGrp.position.y = 0.05;
      barrelGrp.rotation.z = 0.42;
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.045, 0.56, 20), goldMat);
      tube.rotation.z = Math.PI / 2;
      barrelGrp.add(tube);
      const lens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.072, 0.072, 0.015, 20),
        new THREE.MeshPhysicalMaterial({ color: '#9ed6ff', metalness: 0.1, roughness: 0.05, clearcoat: 1 })
      );
      lens.rotation.z = Math.PI / 2;
      lens.position.x = 0.28;
      barrelGrp.add(lens);
      g.add(barrelGrp);
      break;
    }

    case 'camera': {
      const body = new THREE.Mesh(
        new RoundedBoxGeometry(0.44, 0.34, 0.22, 4, 0.03),
        new THREE.MeshStandardMaterial({ color: '#f3eadb', roughness: 0.45 })
      );
      g.add(body);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.444, 0.06, 0.224), new THREE.MeshStandardMaterial({ color: '#c43444' }));
      stripe.position.y = -0.02;
      g.add(stripe);
      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.12, 0.08, 24),
        new THREE.MeshStandardMaterial({ color: '#242c36', metalness: 0.65, roughness: 0.25 })
      );
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.02, 0.12);
      g.add(barrel);
      const glass = new THREE.Mesh(
        new THREE.CircleGeometry(0.075, 20),
        new THREE.MeshPhysicalMaterial({ color: '#1b3048', roughness: 0.05, clearcoat: 1 })
      );
      glass.position.set(0, 0.02, 0.162);
      g.add(glass);
      // Polaroid photo sticking out bottom
      const photo = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.01), new THREE.MeshStandardMaterial({ color: '#ffffff' }));
      photo.position.set(0, -0.2, 0.09);
      photo.rotation.x = -0.3;
      g.add(photo);
      break;
    }

    case 'compass': {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.07, 32), goldMat);
      body.rotation.x = Math.PI / 2 - 0.35;
      g.add(body);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.21, 28), new THREE.MeshStandardMaterial({ color: '#fbf4e2', roughness: 0.4 }));
      face.position.set(0, 0.02, 0.038);
      face.rotation.x = -0.35;
      g.add(face);
      const needleRed = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.15, 4), new THREE.MeshStandardMaterial({ color: '#c43140' }));
      needleRed.position.set(0, 0.05, 0.048);
      needleRed.rotation.x = -0.35;
      g.add(needleRed);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 10, 18), goldMat);
      ring.position.set(0, 0.28, -0.09);
      g.add(ring);
      break;
    }

    case 'evergreen': {
      const potMat = new THREE.MeshStandardMaterial({ color: '#b55636', roughness: 0.8 });
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.22, 20), potMat);
      pot.position.y = -0.18;
      g.add(pot);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.19, 0.05, 20), potMat);
      rim.position.y = -0.06;
      g.add(rim);
      const pineMat = new THREE.MeshStandardMaterial({ color: '#1a6b49', roughness: 0.84 });
      for (const [y, r, h] of [
        [0.06, 0.19, 0.24],
        [0.2, 0.14, 0.22],
        [0.32, 0.09, 0.18]
      ]) {
        const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), pineMat);
        c.position.y = y;
        g.add(c);
      }
      // Red-breasted robin perched on pot rim
      const robin = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), new THREE.MeshStandardMaterial({ color: '#6e4630' }));
      robin.position.set(0.16, -0.01, 0.08);
      g.add(robin);
      const breast = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), new THREE.MeshStandardMaterial({ color: '#df4f3a' }));
      breast.position.set(0.15, -0.015, 0.105);
      g.add(breast);
      break;
    }

    case 'locket':
    default: {
      const heartShape = new THREE.Shape();
      heartShape.moveTo(0, -0.18);
      heartShape.bezierCurveTo(-0.24, -0.02, -0.26, 0.2, -0.12, 0.24);
      heartShape.bezierCurveTo(-0.04, 0.26, 0, 0.16, 0, 0.16);
      heartShape.bezierCurveTo(0, 0.16, 0.04, 0.26, 0.12, 0.24);
      heartShape.bezierCurveTo(0.26, 0.2, 0.24, -0.02, 0, -0.18);

      const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.025,
        bevelSegments: 4
      });
      heartGeo.center();
      const locket = new THREE.Mesh(heartGeo, goldMat);
      g.add(locket);

      const ruby = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.068, 0),
        new THREE.MeshPhysicalMaterial({ color: '#b41932', roughness: 0.08, clearcoat: 1 })
      );
      ruby.position.z = 0.075;
      ruby.scale.set(1, 1.2, 0.55);
      g.add(ruby);
      break;
    }
  }

  return g;
}
