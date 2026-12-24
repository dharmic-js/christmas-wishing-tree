import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GIFTS } from './data/gifts.js';
import { buildCabinEnvironment } from './three/cabinBuilder.js';
import { buildChristmasTree3D } from './three/treeBuilder.js';
import { build3DGiftTreasure, buildGiftsUnderTree3D } from './three/giftsBuilder.js';
import { buildCabinCharacters3D } from './three/charactersBuilder.js';
import { buildVinylPlayer3D } from './three/vinylPlayerBuilder.js';
import { createAlwaysVinylBGM } from './utils/alwaysVinylBgm.js';

const SEVENTH_GIFT_INDEX = GIFTS.length - 1;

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

  const catDialogueBox = document.getElementById('catDialogueBox');
  const catOpenGiftBtn = document.getElementById('catOpenGiftBtn');
  const catDismissBtn = document.getElementById('catDismissBtn');

  const revealDock = document.getElementById('giftRevealDock');
  const letterCard = document.getElementById('letterCard');
  const revealCloseBtn = document.getElementById('revealCloseBtn');
  const revealSymbolBadge = document.getElementById('revealSymbolBadge');
  const revealCategory = document.getElementById('revealCategory');
  const revealTitle = document.getElementById('revealTitle');
  const revealMessage = document.getElementById('revealMessage');
  const revealIndexBadge = document.getElementById('revealIndexBadge');
  const prevGiftBtn = document.getElementById('prevGiftBtn');
  const nextGiftBtn = document.getElementById('nextGiftBtn');

  // Always start with all 7 gifts closed on every page load.
  // Any clicked box unwraps the next sequential gift (1 -> 2 -> ... -> 7).
  const openedGiftIndices = new Set();
  const boxToGiftIndex = new Map();
  const giftIndexToBoxId = new Map();
  totalCountEl.textContent = String(GIFTS.length);

  let vinylPlayer = null;

  // ---- 1. Continuous Vinyl "Always" BGM ----
  const bgm = createAlwaysVinylBGM();

  function syncBgmButton() {
    const playing = bgm.isPlaying();
    const needsGesture = bgm.needsGesture();
    const visualSpinning = !bgm.isUserPaused();
    bgmToggle.setAttribute('aria-pressed', String(!bgm.isUserPaused()));

    if (bgm.isUserPaused()) {
      bgmLabel.textContent = 'Vinyl Paused';
      bgmToggle.classList.remove('needs-gesture');
    } else if (playing) {
      bgmLabel.textContent = 'Always Playing';
      bgmToggle.classList.remove('needs-gesture');
    } else if (needsGesture) {
      bgmLabel.textContent = 'Tap to Play Always';
      bgmToggle.classList.add('needs-gesture');
    } else {
      bgmLabel.textContent = 'Always Playing';
      bgmToggle.classList.remove('needs-gesture');
    }

    if (vinylPlayer) {
      vinylPlayer.setPlaying(visualSpinning);
    }
  }

  bgm.onStateChange(syncBgmButton);
  bgm.init();
  syncBgmButton();

  bgmToggle.addEventListener('click', () => {
    bgm.toggle();
    syncBgmButton();
  });

  // ---- 2. Full-Screen 3D Three.js Scene & Lighting ----
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  function syncRendererPixelRatio() {
    const isSmallScreen = window.innerWidth <= 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmallScreen ? 1.75 : 2));
  }
  syncRendererPixelRatio();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#120905');
  scene.fog = new THREE.FogExp2('#160b07', 0.032);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 45);

  const DEFAULT_CAM_POS = new THREE.Vector3(0, 2.28, 6.78);
  const DEFAULT_TARGET = new THREE.Vector3(0, 1.82, -1.35);
  camera.position.copy(DEFAULT_CAM_POS);

  let activeInspectMesh = null;
  let activeGiftIndex = -1;
  let cameraAnimating = false;
  let desiredCamPos = DEFAULT_CAM_POS.clone();
  let desiredTarget = DEFAULT_TARGET.clone();
  let hoverGiftId = null;

  // Black Cat special delivery state (always begins at window sill on page load so delivery is replayable)
  let catDeliveryState = 'waiting';

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(DEFAULT_TARGET);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 2.4;
  controls.maxDistance = 10.6;
  controls.minPolarAngle = 0.68;
  controls.maxPolarAngle = 1.52;
  controls.minAzimuthAngle = -1.08;
  controls.maxAzimuthAngle = 0.98;

  const isCoarsePointer = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
  if (isCoarsePointer) {
    controls.rotateSpeed = 0.78;
    hudSubtitle.textContent =
      'Swipe to look around · Tap any gift in order · Tap vinyl for Always';
  }

  function updateCameraFovForViewport() {
    const aspect = window.innerWidth / window.innerHeight;
    camera.aspect = aspect;
    if (aspect < 0.65) {
      // Narrow portrait phone: widen vertical FOV + pull safely back inside rear wall (z = +9.5)
      camera.fov = 72;
      DEFAULT_CAM_POS.set(0, 2.42, 8.95);
      DEFAULT_TARGET.set(0, 1.72, -1.35);
    } else if (aspect < 0.95) {
      camera.fov = 64;
      DEFAULT_CAM_POS.set(0, 2.34, 8.2);
      DEFAULT_TARGET.set(0, 1.76, -1.35);
    } else if (aspect < 1.25) {
      camera.fov = 56;
      DEFAULT_CAM_POS.set(0, 2.3, 7.35);
      DEFAULT_TARGET.set(0, 1.8, -1.35);
    } else {
      camera.fov = 50;
      DEFAULT_CAM_POS.set(0, 2.28, 6.78);
      DEFAULT_TARGET.set(0, 1.82, -1.35);
    }
    if (activeGiftIndex === -1 && !cameraAnimating && catDeliveryState === 'waiting') {
      camera.position.copy(DEFAULT_CAM_POS);
      controls.target.copy(DEFAULT_TARGET);
    }
    camera.updateProjectionMatrix();
  }
  updateCameraFovForViewport();

  const ambientWarm = new THREE.AmbientLight('#5e3722', 0.55);
  scene.add(ambientWarm);

  const hemiLight = new THREE.HemisphereLight('#9ec2eb', '#4d2b18', 0.68);
  scene.add(hemiLight);

  const moonLight = new THREE.DirectionalLight('#9ecaff', 0.45);
  moonLight.position.set(-4.0, 5.2, -5.5);
  moonLight.target.position.set(-2.5, 1.4, -1.8);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(1024, 1024);
  moonLight.shadow.bias = -0.002;
  scene.add(moonLight);
  scene.add(moonLight.target);

  const cabin = buildCabinEnvironment(scene);
  const tree = buildChristmasTree3D(scene);
  const gifts3D = buildGiftsUnderTree3D(scene, GIFTS);
  const characters = buildCabinCharacters3D(scene, {
    sofaOrigin: new THREE.Vector3(-3.45, 0, -1.65),
    sofaRotY: 0.38,
    fireplaceOrigin: new THREE.Vector3(3.95, 0, -1.75),
    fireplaceRotY: -0.44
  });

  vinylPlayer = buildVinylPlayer3D();
  scene.add(vinylPlayer.vinylGroup);
  syncBgmButton();

  // ---- 3. Floating 3D Symbol Inspection Pedestal + Cat Delivery ----
  const inspectGroup = new THREE.Group();
  inspectGroup.visible = false;
  scene.add(inspectGroup);

  const inspectSpotLight = new THREE.PointLight('#ffe8a6', 0, 6.5, 1.4);
  inspectSpotLight.position.set(0.75, 2.85, 2.65);
  scene.add(inspectSpotLight);

  const inspectAnchor = new THREE.Vector3(0, 2.22, 0.45);

  function updateProgressUI() {
    const count = openedGiftIndices.size;
    openedCountEl.textContent = String(count);
    giftCounter.classList.toggle('all-complete', count >= GIFTS.length);

    if (count >= GIFTS.length) {
      hudSubtitle.textContent =
        '✦ All 7 keepsake letters unwrapped — Merry Christmas, Arathi!';
    }
  }
  updateProgressUI();

  function getNextUnopenedIndex() {
    for (let i = 0; i < GIFTS.length; i++) {
      if (!openedGiftIndices.has(i)) return i;
    }
    return SEVENTH_GIFT_INDEX;
  }

  function getRemainingUnmappedBoxId() {
    const free = GIFTS.find((g) => !boxToGiftIndex.has(g.id));
    return free ? free.id : GIFTS[SEVENTH_GIFT_INDEX].id;
  }

  function bindBoxToGiftIndex(boxId, seqIdx) {
    boxToGiftIndex.set(boxId, seqIdx);
    giftIndexToBoxId.set(seqIdx, boxId);
  }

  function getOrAssignBoxForIndex(seqIdx) {
    if (giftIndexToBoxId.has(seqIdx)) return giftIndexToBoxId.get(seqIdx);
    const boxId = getRemainingUnmappedBoxId();
    bindBoxToGiftIndex(boxId, seqIdx);
    return boxId;
  }

  function showCatDialogue() {
    catDialogueBox.hidden = false;
    window.requestAnimationFrame(() => catDialogueBox.classList.add('is-visible'));
  }

  function hideCatDialogue() {
    catDialogueBox.classList.remove('is-visible');
    window.setTimeout(() => {
      if (!catDialogueBox.classList.contains('is-visible')) {
        catDialogueBox.hidden = true;
      }
    }, 260);
  }

  function triggerBlackCatDelivery(preferredBoxId = null) {
    if (catDeliveryState !== 'waiting') {
      if (catDeliveryState === 'arrived') showCatDialogue();
      return;
    }

    const seventhBoxId =
      preferredBoxId ||
      giftIndexToBoxId.get(SEVENTH_GIFT_INDEX) ||
      getRemainingUnmappedBoxId();
    bindBoxToGiftIndex(seventhBoxId, SEVENTH_GIFT_INDEX);

    catDeliveryState = 'delivering';
    hideTooltip();

    const specialGiftGroup = gifts3D.getGiftGroup(seventhBoxId);
    const specialWorldPos = gifts3D.getGiftWorldFocusPoint(seventhBoxId);

    // Pull camera back slightly & aim softly to watch the black cat hop from window to tree to front!
    const portraitZBoost = camera.aspect < 0.75 ? 1.25 : camera.aspect < 1.0 ? 0.55 : 0;
    desiredTarget.set(-0.35, 0.58, 0.4);
    desiredCamPos.set(0, 1.72, 4.75 + portraitZBoost);
    cameraAnimating = true;

    characters.startBlackCatDelivery(specialGiftGroup, specialWorldPos, () => {
      catDeliveryState = 'arrived';
      const boost = camera.aspect < 0.75 ? 1.15 : camera.aspect < 1.0 ? 0.5 : 0;
      desiredTarget.set(0, 0.34, 2.15);
      desiredCamPos.set(0, 1.28, 4.25 + boost);
      cameraAnimating = true;
      showCatDialogue();
    });
  }

  function firstSixOpened() {
    for (let i = 0; i < SEVENTH_GIFT_INDEX; i++) {
      if (!openedGiftIndices.has(i)) return false;
    }
    return true;
  }

  function showGiftRevealByIndex(seqIdx) {
    if (seqIdx < 0 || seqIdx >= GIFTS.length) return;
    if (seqIdx === SEVENTH_GIFT_INDEX && catDeliveryState === 'waiting' && !openedGiftIndices.has(SEVENTH_GIFT_INDEX)) {
      triggerBlackCatDelivery(giftIndexToBoxId.get(SEVENTH_GIFT_INDEX) || getRemainingUnmappedBoxId());
      return;
    }

    const boxId = getOrAssignBoxForIndex(seqIdx);
    const gift = GIFTS[seqIdx];
    activeGiftIndex = seqIdx;

    hideCatDialogue();

    openedGiftIndices.add(seqIdx);
    gifts3D.setOpened(boxId, true);

    if (seqIdx === SEVENTH_GIFT_INDEX && catDeliveryState === 'arrived') {
      gifts3D.spawnBurstAtWorldPos(characters.getBlackCatGiftWorldPos());
    } else {
      gifts3D.spawnBurstAtGift(boxId);
    }
    bgm.playUnwrapSparkleChime();
    updateProgressUI();

    if (activeInspectMesh) {
      inspectGroup.remove(activeInspectMesh);
    }
    activeInspectMesh = build3DGiftTreasure(gift);
    activeInspectMesh.scale.setScalar(0.05);
    inspectGroup.add(activeInspectMesh);

    const spawnOrigin =
      seqIdx === SEVENTH_GIFT_INDEX && catDeliveryState === 'arrived'
        ? characters.getBlackCatGiftWorldPos()
        : gifts3D.getGiftWorldFocusPoint(boxId);
    inspectGroup.position.copy(spawnOrigin);
    inspectGroup.visible = true;

    // Center the revolving 3D symbol directly above the centered letter card
    const revealZBoost = camera.aspect < 0.75 ? 0.95 : camera.aspect < 1.0 ? 0.45 : 0;
    const inspectLift = camera.aspect < 0.75 ? 0.16 : 0;
    if (seqIdx === SEVENTH_GIFT_INDEX && catDeliveryState === 'arrived') {
      inspectAnchor.set(0, 1.48 + inspectLift, 2.25);
      desiredTarget.set(0, 0.92, 2.15);
      desiredCamPos.set(0, 1.42, 4.45 + revealZBoost);
    } else {
      inspectAnchor.set(0, 2.26 + inspectLift, 0.45);
      desiredTarget.set(0, 1.72, 0.35);
      desiredCamPos.set(0, 1.98, 3.25 + revealZBoost);
    }
    cameraAnimating = true;

    // Populate Keepsake Letter Card
    letterCard.classList.toggle('is-black-cat-letter', Boolean(gift.isSpecialCatGift));
    revealSymbolBadge.textContent = gift.symbol || '✦';
    revealCategory.textContent = gift.giftSubtitle;
    revealTitle.textContent = gift.giftTitle;
    revealMessage.textContent = gift.message;
    revealIndexBadge.textContent = `${seqIdx + 1} of ${GIFTS.length}`;
    letterCard.scrollTop = 0;

    revealDock.hidden = false;
    window.requestAnimationFrame(() => revealDock.classList.add('is-visible'));
    hideTooltip();
  }

  function handleBoxClicked(clickedBoxId) {
    if (boxToGiftIndex.has(clickedBoxId)) {
      const assignedIdx = boxToGiftIndex.get(clickedBoxId);
      if (assignedIdx === SEVENTH_GIFT_INDEX && !openedGiftIndices.has(SEVENTH_GIFT_INDEX)) {
        if (catDeliveryState === 'arrived') {
          showCatDialogue();
        } else {
          triggerBlackCatDelivery(clickedBoxId);
        }
        return;
      }
      showGiftRevealByIndex(assignedIdx);
      return;
    }

    const nextIdx = getNextUnopenedIndex();
    bindBoxToGiftIndex(clickedBoxId, nextIdx);
    if (nextIdx === SEVENTH_GIFT_INDEX) {
      triggerBlackCatDelivery(clickedBoxId);
    } else {
      showGiftRevealByIndex(nextIdx);
    }
  }

  function finishCatReturnToWindow() {
    if (catDeliveryState !== 'arrived') return;
    catDeliveryState = 'returning';
    desiredCamPos.copy(DEFAULT_CAM_POS);
    desiredTarget.copy(DEFAULT_TARGET);
    cameraAnimating = true;

    const seventhBoxId = giftIndexToBoxId.get(SEVENTH_GIFT_INDEX) || GIFTS[SEVENTH_GIFT_INDEX].id;
    characters.returnBlackCatToWindow(
      () => {
        gifts3D.returnGiftToTree(seventhBoxId);
        gifts3D.setOpened(seventhBoxId, true);
      },
      () => {
        catDeliveryState = 'waiting';
      }
    );
  }

  function closeGiftReveal() {
    if (activeGiftIndex === -1) return;
    const wasOnSeventhGift = activeGiftIndex === SEVENTH_GIFT_INDEX;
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

    // If the user closed from the 7th gift after the cat brought it up front, return the cat to the window seat
    if (wasOnSeventhGift && catDeliveryState === 'arrived') {
      finishCatReturnToWindow();
      return;
    }

    // If all 6 initial gifts are now unwrapped and the 7th hasn't been opened yet, start the Black Cat delivery!
    if (firstSixOpened() && !openedGiftIndices.has(SEVENTH_GIFT_INDEX) && catDeliveryState === 'waiting') {
      window.setTimeout(() => triggerBlackCatDelivery(), 380);
      return;
    }

    desiredCamPos.copy(DEFAULT_CAM_POS);
    desiredTarget.copy(DEFAULT_TARGET);
    cameraAnimating = true;
  }

  function stepGift(delta) {
    if (activeGiftIndex === -1) return;

    // Once the 7th gift is reached and the user tries to move forward, close letter & send cat back to window
    if (activeGiftIndex === SEVENTH_GIFT_INDEX && delta > 0) {
      closeGiftReveal();
      return;
    }

    // When moving backwards from Gift 1 before Gift 7 is unlocked, stay in opened range
    if (activeGiftIndex === 0 && delta < 0 && !openedGiftIndices.has(SEVENTH_GIFT_INDEX)) {
      const highestOpened = Math.max(0, ...openedGiftIndices);
      if (highestOpened > 0) {
        showGiftRevealByIndex(highestOpened);
      }
      return;
    }

    const nextIdx = (activeGiftIndex + delta + GIFTS.length) % GIFTS.length;
    if (nextIdx === SEVENTH_GIFT_INDEX && !openedGiftIndices.has(SEVENTH_GIFT_INDEX) && catDeliveryState === 'waiting') {
      closeGiftReveal();
      if (!firstSixOpened()) {
        window.setTimeout(() => triggerBlackCatDelivery(), 320);
      }
      return;
    }
    showGiftRevealByIndex(nextIdx);
  }

  catOpenGiftBtn.addEventListener('click', () => {
    showGiftRevealByIndex(SEVENTH_GIFT_INDEX);
  });

  catDismissBtn.addEventListener('click', () => {
    hideCatDialogue();
    desiredCamPos.copy(DEFAULT_CAM_POS);
    desiredTarget.copy(DEFAULT_TARGET);
    cameraAnimating = true;
  });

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

  function showBoxTooltip(boxId, clientX, clientY) {
    if (activeGiftIndex !== -1 || catDeliveryState === 'delivering') return;
    if (boxToGiftIndex.has(boxId)) {
      const idx = boxToGiftIndex.get(boxId);
      const gift = GIFTS[idx];
      tooltipName.textContent = `${gift.symbol} Gift #${idx + 1} · ${gift.name}`;
      tooltipHint.textContent = openedGiftIndices.has(idx) ? 'Read again' : 'Click to open';
    } else {
      const nextIdx = getNextUnopenedIndex();
      const nextGift = GIFTS[nextIdx];
      tooltipName.textContent = `${nextGift.symbol} Next: Gift #${nextIdx + 1} · ${nextGift.name}`;
      tooltipHint.textContent = nextIdx === SEVENTH_GIFT_INDEX ? 'Click to invite the black cat' : 'Click to unwrap in order';
    }
    tooltip.style.left = `${clientX}px`;
    tooltip.style.top = `${clientY - 14}px`;
    tooltip.classList.add('visible');
    tooltip.setAttribute('aria-hidden', 'false');
  }

  function showVinylTooltip(clientX, clientY) {
    if (activeGiftIndex !== -1) return;
    tooltipName.textContent = '💿 Vinyl Player · Always — Daniel Caesar';
    tooltipHint.textContent = bgm.isUserPaused()
      ? 'Click turntable to play Always'
      : 'Click turntable to pause Always';
    tooltip.style.left = `${clientX}px`;
    tooltip.style.top = `${clientY - 14}px`;
    tooltip.classList.add('visible');
    tooltip.setAttribute('aria-hidden', 'false');
  }

  function hideTooltip() {
    tooltip.classList.remove('visible');
    tooltip.setAttribute('aria-hidden', 'true');
  }

  // Track active pointers so two-finger pinch/zoom never accidentally triggers taps
  const activePointers = new Set();
  let multiTouchActive = false;

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerId !== undefined) activePointers.add(e.pointerId);
    if (activePointers.size > 1) multiTouchActive = true;
    pointerDownPos = { x: e.clientX, y: e.clientY };
    cameraAnimating = false;
  });

  canvas.addEventListener('pointercancel', (e) => {
    if (e.pointerId !== undefined) activePointers.delete(e.pointerId);
    if (activePointers.size === 0) multiTouchActive = false;
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);

    const giftHits = raycaster.intersectObjects(gifts3D.hitMeshes, false);
    if (giftHits.length > 0 && activeGiftIndex === -1 && catDeliveryState !== 'delivering' && catDeliveryState !== 'returning') {
      const id = giftHits[0].object.userData.giftId;
      hoverGiftId = id;
      gifts3D.setHovered(id);
      vinylPlayer.setHovered(false);
      canvas.classList.add('is-hovering-interactive');
      showBoxTooltip(id, e.clientX, e.clientY);
      return;
    }

    if (hoverGiftId !== null) {
      hoverGiftId = null;
      gifts3D.setHovered(null);
      hideTooltip();
    }

    const vinylHits = raycaster.intersectObjects(vinylPlayer.hitMeshes, false);
    if (vinylHits.length > 0 && activeGiftIndex === -1) {
      vinylPlayer.setHovered(true);
      canvas.classList.add('is-hovering-interactive');
      showVinylTooltip(e.clientX, e.clientY);
      return;
    }
    vinylPlayer.setHovered(false);

    const fireHit = raycaster.intersectObject(cabin.fireplaceControls.fireTarget, false);
    if (fireHit.length > 0 && activeGiftIndex === -1) {
      canvas.classList.add('is-hovering-interactive');
    } else {
      canvas.classList.remove('is-hovering-interactive');
      hideTooltip();
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    const wasMultiTouch = multiTouchActive;
    if (e.pointerId !== undefined) activePointers.delete(e.pointerId);
    if (activePointers.size === 0) multiTouchActive = false;
    if (wasMultiTouch) return;

    const tapThreshold = e.pointerType === 'touch' ? 16 : 7;
    const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (moved > tapThreshold) return;

    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);

    if (activeGiftIndex === -1 && catDeliveryState !== 'delivering' && catDeliveryState !== 'returning') {
      const giftHits = raycaster.intersectObjects(gifts3D.hitMeshes, false);
      if (giftHits.length > 0) {
        const id = giftHits[0].object.userData.giftId;
        handleBoxClicked(id);
        return;
      }

      const vinylHits = raycaster.intersectObjects(vinylPlayer.hitMeshes, false);
      if (vinylHits.length > 0) {
        bgm.toggle();
        syncBgmButton();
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

  const handleViewportResize = () => {
    syncRendererPixelRatio();
    updateCameraFovForViewport();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', handleViewportResize);
  window.addEventListener('orientationchange', () => window.setTimeout(handleViewportResize, 120));

  // ---- 6. Render & Animation Loop ----
  const clock = new THREE.Clock();

  function animate() {
    window.requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    cabin.update(elapsed, delta);
    tree.update(elapsed);
    gifts3D.update(elapsed, delta);
    characters.update(elapsed, delta);
    vinylPlayer.update(elapsed, delta);

    if (cameraAnimating) {
      camera.position.lerp(desiredCamPos, 0.08);
      controls.target.lerp(desiredTarget, 0.08);
      if (camera.position.distanceTo(desiredCamPos) < 0.02) {
        cameraAnimating = false;
      }
    }

    if (inspectGroup.visible && activeInspectMesh) {
      inspectGroup.position.lerp(
        new THREE.Vector3(inspectAnchor.x, inspectAnchor.y + Math.sin(elapsed * 2) * 0.035, inspectAnchor.z),
        0.09
      );
      const s = THREE.MathUtils.lerp(activeInspectMesh.scale.x, 1.24, 0.12);
      activeInspectMesh.scale.setScalar(s);
      activeInspectMesh.rotation.y += delta * 0.65;
      inspectSpotLight.position.set(inspectAnchor.x + 0.85, inspectAnchor.y + 0.75, inspectAnchor.z + 2.2);
      inspectSpotLight.intensity = THREE.MathUtils.lerp(inspectSpotLight.intensity, 1.15, 0.1);
    } else {
      inspectSpotLight.intensity = THREE.MathUtils.lerp(inspectSpotLight.intensity, 0, 0.12);
    }

    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}

document.addEventListener('DOMContentLoaded', init);
