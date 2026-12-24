import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GIFTS } from './data/gifts.js';
import { buildCabinEnvironment } from './three/cabinBuilder.js';
import { buildChristmasTree3D } from './three/treeBuilder.js';
import { build3DGiftTreasure, buildGiftsUnderTree3D } from './three/giftsBuilder.js';
import { buildCabinCharacters3D } from './three/charactersBuilder.js';
import { createJingleBellsBGM } from './utils/jingleBellsBgm.js';

const STORAGE_KEY = 'starlightCabin3D.openedGifts.v1';

function loadOpenedSet() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

function saveOpenedSet(set) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // Ignore storage errors cleanly
  }
}

function init() {
  const canvas = document.getElementById('cabinCanvas');
  const giftCounter = document.getElementById('giftCounter');
  const openedCountEl = document.getElementById('openedCount');
  const totalCountEl = document.getElementById('totalCount');
  const hudSubtitle = document.getElementById('hudSubtitle');

  const lightsToggle = document.getElementById('lightsToggle');
  const bgmToggle = document.getElementById('bgmToggle');
  const bgmLabel = document.getElementById('bgmLabel');

  const tooltip = document.getElementById('giftTooltip');
  const tooltipName = document.getElementById('tooltipName');
  const tooltipHint = document.getElementById('tooltipHint');

  const revealDock = document.getElementById('giftRevealDock');
  const revealCloseBtn = document.getElementById('revealCloseBtn');
  const revealCategory = document.getElementById('revealCategory');
  const revealTitle = document.getElementById('revealTitle');
  const revealMessage = document.getElementById('revealMessage');
  const revealSignature = document.getElementById('revealSignature');
  const revealIndexBadge = document.getElementById('revealIndexBadge');
  const prevGiftBtn = document.getElementById('prevGiftBtn');
  const nextGiftBtn = document.getElementById('nextGiftBtn');

  const openedIds = loadOpenedSet();
  totalCountEl.textContent = String(GIFTS.length);

  // ---- 1. Continuous Jingle Bells BGM ----
  const bgm = createJingleBellsBGM({
    onStateChange: () => syncBgmButton()
  });

  function syncBgmButton() {
    const enabled = bgm.isEnabled();
    bgmToggle.setAttribute('aria-pressed', String(enabled));
    if (!enabled) {
      bgmLabel.textContent = 'Jingle Bells Off';
      bgmToggle.classList.remove('needs-gesture');
    } else if (bgm.isRunning()) {
      bgmLabel.textContent = 'Jingle Bells Playing';
      bgmToggle.classList.remove('needs-gesture');
    } else {
      bgmLabel.textContent = 'Tap for Jingle Bells';
      bgmToggle.classList.add('needs-gesture');
    }
  }

  // Try starting immediately on load; if browser blocks unmuted autoplay before gesture, unlock on earliest interaction
  bgm.tryStart().then(syncBgmButton);

  const unlockAudioOnce = async () => {
    if (!bgm.isEnabled()) return;
    const started = await bgm.tryStart();
    syncBgmButton();
    if (started) {
      window.removeEventListener('pointerdown', unlockAudioOnce, true);
      window.removeEventListener('click', unlockAudioOnce, true);
      window.removeEventListener('keydown', unlockAudioOnce, true);
      window.removeEventListener('touchstart', unlockAudioOnce, true);
    }
  };
  window.addEventListener('pointerdown', unlockAudioOnce, true);
  window.addEventListener('click', unlockAudioOnce, true);
  window.addEventListener('keydown', unlockAudioOnce, true);
  window.addEventListener('touchstart', unlockAudioOnce, true);

  bgmToggle.addEventListener('click', async () => {
    const next = !bgm.isEnabled();
    bgm.setEnabled(next);
    if (next) await bgm.tryStart();
    syncBgmButton();
  });

  // ---- 2. Full-Screen 3D Three.js Scene & Lighting ----
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#120905');
  scene.fog = new THREE.FogExp2('#160b07', 0.032);

  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 45);

  const DEFAULT_CAM_POS = new THREE.Vector3(0, 2.28, 6.25);
  const DEFAULT_TARGET = new THREE.Vector3(0, 1.82, -1.35);
  camera.position.copy(DEFAULT_CAM_POS);

  let activeInspectMesh = null;
  let activeGiftIndex = -1;
  let cameraAnimating = false;
  let desiredCamPos = DEFAULT_CAM_POS.clone();
  let desiredTarget = DEFAULT_TARGET.clone();
  let hoverGiftId = null;

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(DEFAULT_TARGET);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 2.6;
  controls.maxDistance = 8.4;
  controls.minPolarAngle = 0.72;
  controls.maxPolarAngle = 1.52;
  controls.minAzimuthAngle = -0.68;
  controls.maxAzimuthAngle = 0.68;

  function updateCameraFovForViewport() {
    const aspect = window.innerWidth / window.innerHeight;
    camera.aspect = aspect;
    camera.fov = aspect < 0.85 ? 60 : aspect < 1.2 ? 52 : 46;
    DEFAULT_CAM_POS.z = aspect < 0.9 ? 7.4 : 6.25;
    if (activeGiftIndex === -1 && !cameraAnimating) {
      camera.position.z = DEFAULT_CAM_POS.z;
    }
    camera.updateProjectionMatrix();
  }
  updateCameraFovForViewport();

  // Balanced Cabin Illumination: Soft sky fill + warm cabin timber ambient + moonlight through window
  const ambientWarm = new THREE.AmbientLight('#5e3722', 0.55);
  scene.add(ambientWarm);

  const hemiLight = new THREE.HemisphereLight('#9ec2eb', '#4d2b18', 0.68);
  scene.add(hemiLight);

  const moonLight = new THREE.DirectionalLight('#9ecaff', 1.45);
  moonLight.position.set(-4.6, 4.4, -5.8);
  moonLight.target.position.set(-1.5, 0.5, 0.5);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(1024, 1024);
  moonLight.shadow.bias = -0.002;
  scene.add(moonLight);
  scene.add(moonLight.target);

  // Build 3D Cozy Cabin, 3D Christmas Tree, 12 Gifts Underneath, Couple & Pets
  const cabin = buildCabinEnvironment(scene);
  const tree = buildChristmasTree3D(scene);
  const gifts3D = buildGiftsUnderTree3D(scene, GIFTS);
  const characters = buildCabinCharacters3D(scene, {
    sofaOrigin: new THREE.Vector3(-3.45, 0, -1.65),
    sofaRotY: 0.38,
    fireplaceOrigin: new THREE.Vector3(3.95, 0, -1.75),
    fireplaceRotY: -0.44
  });

  for (const id of openedIds) {
    gifts3D.setOpened(id, true);
  }

  // ---- 3. 3D Gift Inspection Pedestal (Inside the Cabin!) ----
  const inspectGroup = new THREE.Group();
  inspectGroup.visible = false;
  scene.add(inspectGroup);

  const inspectSpotLight = new THREE.PointLight('#ffe8a6', 0, 5.5, 1.4);
  inspectSpotLight.position.set(0.35, 1.9, 2.35);
  scene.add(inspectSpotLight);

  function updateProgressUI() {
    const count = openedIds.size;
    openedCountEl.textContent = String(count);
    giftCounter.classList.toggle('all-complete', count >= GIFTS.length);

    if (count >= GIFTS.length) {
      hudSubtitle.textContent =
        '✦ All 12 gifts unwrapped! Click any gift anytime to admire it again, or drag to enjoy the cabin.';
    }
  }
  updateProgressUI();

  function showGiftReveal(giftId) {
    const idx = GIFTS.findIndex((g) => g.id === giftId);
    if (idx === -1) return;
    const gift = GIFTS[idx];
    activeGiftIndex = idx;

    if (!openedIds.has(gift.id)) {
      openedIds.add(gift.id);
      saveOpenedSet(openedIds);
    }
    gifts3D.setOpened(gift.id, true);
    gifts3D.spawnBurstAtGift(gift.id);
    bgm.playUnwrapSparkleChime();
    updateProgressUI();

    // Build and float the 3D sculpted Gift Treasure in hero inspection space
    if (activeInspectMesh) {
      inspectGroup.remove(activeInspectMesh);
    }
    activeInspectMesh = build3DGiftTreasure(gift);
    activeInspectMesh.scale.setScalar(0.05);
    inspectGroup.add(activeInspectMesh);

    const giftBoxPos = gifts3D.getGiftWorldFocusPoint(gift.id);
    inspectGroup.position.copy(giftBoxPos);
    inspectGroup.visible = true;

    // Smooth camera focus orbiting directly around the floating 3D gift
    desiredTarget.set(0, 1.48, 0.25);
    desiredCamPos.set(0, 1.72, 2.75);
    cameraAnimating = true;

    // Populate floating bottom ribbon
    revealCategory.textContent = `${gift.name} · ${gift.giftSubtitle}`;
    revealTitle.textContent = gift.giftTitle;
    revealMessage.textContent = gift.message;
    revealSignature.textContent = gift.dedication;
    revealIndexBadge.textContent = `${idx + 1} of ${GIFTS.length}`;

    revealDock.hidden = false;
    window.requestAnimationFrame(() => revealDock.classList.add('is-visible'));
    hideTooltip();
  }

  function closeGiftReveal() {
    if (activeGiftIndex === -1) return;
    activeGiftIndex = -1;
    revealDock.classList.remove('is-visible');
    window.setTimeout(() => {
      if (activeGiftIndex === -1) {
        revealDock.hidden = true;
        inspectGroup.visible = false;
        if (activeInspectMesh) {
          inspectGroup.remove(activeInspectMesh);
          activeInspectMesh = null;
        }
      }
    }, 260);

    desiredCamPos.copy(DEFAULT_CAM_POS);
    desiredTarget.copy(DEFAULT_TARGET);
    cameraAnimating = true;
  }

  function stepGift(delta) {
    if (activeGiftIndex === -1) return;
    const nextIdx = (activeGiftIndex + delta + GIFTS.length) % GIFTS.length;
    showGiftReveal(GIFTS[nextIdx].id);
  }

  revealCloseBtn.addEventListener('click', closeGiftReveal);
  prevGiftBtn.addEventListener('click', () => stepGift(-1));
  nextGiftBtn.addEventListener('click', () => stepGift(1));

  window.addEventListener('keydown', (e) => {
    if (activeGiftIndex === -1) return;
    if (e.key === 'Escape') {
      closeGiftReveal();
    } else if (e.key === 'ArrowLeft') {
      stepGift(-1);
    } else if (e.key === 'ArrowRight') {
      stepGift(1);
    }
  });

  // ---- 4. Pointer Raycasting for 3D Gifts & Fireplace ----
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = { x: 0, y: 0 };

  function updatePointer(e) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  function showTooltip(gift, clientX, clientY) {
    if (activeGiftIndex !== -1) return;
    tooltipName.textContent = gift.name;
    tooltipHint.textContent = openedIds.has(gift.id)
      ? `${gift.giftTitle} · Click to view again`
      : gift.tagLabel;
    tooltip.style.left = `${clientX}px`;
    tooltip.style.top = `${clientY - 14}px`;
    tooltip.classList.add('visible');
    tooltip.setAttribute('aria-hidden', 'false');
  }

  function hideTooltip() {
    tooltip.classList.remove('visible');
    tooltip.setAttribute('aria-hidden', 'true');
  }

  canvas.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
    cameraAnimating = false;
  });

  canvas.addEventListener('pointermove', (e) => {
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);

    const giftHits = raycaster.intersectObjects(gifts3D.hitMeshes, false);
    if (giftHits.length > 0 && activeGiftIndex === -1) {
      const id = giftHits[0].object.userData.giftId;
      hoverGiftId = id;
      gifts3D.setHovered(id);
      canvas.classList.add('is-hovering-interactive');
      const gift = GIFTS.find((g) => g.id === id);
      if (gift) showTooltip(gift, e.clientX, e.clientY);
      return;
    }

    const fireHit = raycaster.intersectObject(cabin.fireplaceControls.fireTarget, false);
    if (fireHit.length > 0 && activeGiftIndex === -1) {
      canvas.classList.add('is-hovering-interactive');
    } else {
      canvas.classList.remove('is-hovering-interactive');
    }

    if (hoverGiftId !== null) {
      hoverGiftId = null;
      gifts3D.setHovered(null);
      hideTooltip();
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (moved > 7) return; // user was orbiting the camera, not clicking

    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);

    if (activeGiftIndex === -1) {
      const giftHits = raycaster.intersectObjects(gifts3D.hitMeshes, false);
      if (giftHits.length > 0) {
        const id = giftHits[0].object.userData.giftId;
        showGiftReveal(id);
        return;
      }

      const fireHits = raycaster.intersectObject(cabin.fireplaceControls.fireTarget, false);
      if (fireHits.length > 0) {
        cabin.fireplaceControls.triggerFlare();
      }
    }
  });

  // ---- 5. Tree Lights Toggle & Resize ----
  let lightsOn = true;
  lightsToggle.addEventListener('click', () => {
    lightsOn = !lightsOn;
    tree.setLightsEnabled(lightsOn);
    lightsToggle.setAttribute('aria-pressed', String(lightsOn));
    lightsToggle.querySelector('.pill-label').textContent = lightsOn ? 'Lights On' : 'Lights Soft';
  });

  window.addEventListener('resize', () => {
    updateCameraFovForViewport();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ---- 6. Render & Animation Loop ----
  const clock = new THREE.Clock();
  const inspectAnchor = new THREE.Vector3(0, 1.48, 0.25);

  function animate() {
    window.requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    cabin.update(elapsed, delta);
    tree.update(elapsed);
    gifts3D.update(elapsed, delta);
    characters.update(elapsed);

    // Smooth camera focus transitions when inspecting a gift or returning to cabin
    if (cameraAnimating) {
      camera.position.lerp(desiredCamPos, 0.08);
      controls.target.lerp(desiredTarget, 0.08);
      if (camera.position.distanceTo(desiredCamPos) < 0.015) {
        cameraAnimating = false;
      }
    }

    // Float & slowly rotate revealed 3D gift treasure inside the warm cabin
    if (inspectGroup.visible && activeInspectMesh) {
      inspectGroup.position.lerp(
        new THREE.Vector3(inspectAnchor.x, inspectAnchor.y + Math.sin(elapsed * 2) * 0.04, inspectAnchor.z),
        0.09
      );
      const s = THREE.MathUtils.lerp(activeInspectMesh.scale.x, 1.35, 0.12);
      activeInspectMesh.scale.setScalar(s);
      activeInspectMesh.rotation.y += delta * 0.65;
      inspectSpotLight.intensity = THREE.MathUtils.lerp(inspectSpotLight.intensity, 4.8, 0.1);
    } else {
      inspectSpotLight.intensity = THREE.MathUtils.lerp(inspectSpotLight.intensity, 0, 0.12);
    }

    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}

document.addEventListener('DOMContentLoaded', init);
