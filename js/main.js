import { ORNAMENTS } from './data/ornaments.js';
import { GIFTS } from './data/gifts.js';
import { renderCabinScene } from './components/cabinRenderer.js';
import { initWindowAtmosphere } from './components/snowCanvas.js';
import { createGiftModal, spawnSparkleBurst } from './components/giftModal.js';
import { playOrnamentChime } from './utils/audioChime.js';

const STORAGE_KEY = 'starlightCabin.openedGifts.v1';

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
  const cabinSvg = document.getElementById('cabinSceneSvg');
  const cabinWrapper = document.getElementById('cabinWrapper');
  const cabinScrollViewport = document.getElementById('cabinScrollViewport');
  const sparkleLayer = document.getElementById('sparkleLayer');
  const windowStarsLayer = document.getElementById('windowStarsLayer');
  const windowSnowCanvas = document.getElementById('windowSnowCanvas');

  const tooltip = document.getElementById('giftTooltip');
  const tooltipName = document.getElementById('tooltipName');
  const tooltipHint = document.getElementById('tooltipHint');

  const giftCounter = document.getElementById('giftCounter');
  const openedCountEl = document.getElementById('openedCount');
  const totalCountEl = document.getElementById('totalCount');
  const footerNote = document.getElementById('footerNote');

  const lightsToggle = document.getElementById('lightsToggle');
  const soundToggle = document.getElementById('soundToggle');

  let lightsOn = true;
  let chimesOn = true;
  const openedIds = loadOpenedSet();

  totalCountEl.textContent = String(GIFTS.length);

  // Start stars & snowfall strictly outside the cabin window
  initWindowAtmosphere(windowStarsLayer, windowSnowCanvas);

  let giftNodes = new Map();

  function updateProgressUI() {
    const count = openedIds.size;
    openedCountEl.textContent = String(count);

    for (const [id, node] of giftNodes.entries()) {
      node.classList.toggle('is-opened', openedIds.has(id));
    }

    const allOpened = count >= GIFTS.length;
    giftCounter.classList.toggle('all-complete', allOpened);

    if (allOpened) {
      footerNote.textContent =
        '✦ All 12 gifts underneath the tree are unwrapped — click any box anytime to see its gift again.';
      footerNote.classList.add('celebrate');
    } else if (count > 0) {
      const remaining = GIFTS.length - count;
      footerNote.textContent = `${remaining} more ${remaining === 1 ? 'present' : 'presents'} waiting underneath the tree.`;
      footerNote.classList.remove('celebrate');
    }
  }

  function markOpened(gift, node) {
    if (!openedIds.has(gift.id)) {
      openedIds.add(gift.id);
      saveOpenedSet(openedIds);
    }
    if (node) {
      node.classList.remove('just-opened');
      void node.getBoundingClientRect();
      node.classList.add('just-opened');
    }
    updateProgressUI();
  }

  const giftModal = createGiftModal(GIFTS, {
    onNavigate(gift, index) {
      const node = giftNodes.get(gift.id);
      markOpened(gift, node);
      playOrnamentChime(index, chimesOn);
    }
  });

  function positionTooltip(giftNode) {
    const wrapperRect = cabinWrapper.getBoundingClientRect();
    const nodeRect = giftNode.getBoundingClientRect();
    const left = nodeRect.left + nodeRect.width / 2 - wrapperRect.left;
    const top = nodeRect.top - wrapperRect.top;

    tooltip.style.left = `${left.toFixed(1)}px`;
    tooltip.style.top = `${top.toFixed(1)}px`;
  }

  function showTooltip(gift, giftNode) {
    if (giftModal.isOpen()) return;
    tooltipName.textContent = gift.name;
    tooltipHint.textContent = openedIds.has(gift.id)
      ? `${gift.giftTitle} · Click to see again`
      : `${gift.tagLabel}`;
    positionTooltip(giftNode);
    tooltip.classList.add('visible');
    tooltip.setAttribute('aria-hidden', 'false');
  }

  function hideTooltip() {
    tooltip.classList.remove('visible');
    tooltip.setAttribute('aria-hidden', 'true');
  }

  giftNodes = renderCabinScene(cabinSvg, ORNAMENTS, GIFTS, {
    onSelectGift(gift, node) {
      hideTooltip();
      const idx = GIFTS.findIndex((g) => g.id === gift.id);
      playOrnamentChime(idx, chimesOn);
      spawnSparkleBurst(cabinWrapper, node, sparkleLayer);
      markOpened(gift, node);
      giftModal.open(gift.id, node);
    },
    onHoverGift(gift, node) {
      showTooltip(gift, node);
    },
    onLeaveGift() {
      hideTooltip();
    },
    onTriggerHearth(flamesEl) {
      flamesEl.classList.add('flare-boost');
      spawnSparkleBurst(cabinWrapper, flamesEl, sparkleLayer, ['#ffe588', '#ff9d2e', '#ff6420']);
      window.setTimeout(() => flamesEl.classList.remove('flare-boost'), 450);
    }
  });

  updateProgressUI();

  // On narrow screens, center the scrollable cabin viewport onto the tree & gifts
  if (cabinScrollViewport && cabinScrollViewport.scrollWidth > cabinScrollViewport.clientWidth) {
    cabinScrollViewport.scrollLeft = (cabinScrollViewport.scrollWidth - cabinScrollViewport.clientWidth) / 2;
  }

  lightsToggle.addEventListener('click', () => {
    lightsOn = !lightsOn;
    document.body.classList.toggle('lights-dim', !lightsOn);
    lightsToggle.setAttribute('aria-pressed', String(lightsOn));
    lightsToggle.querySelector('.pill-label').textContent = lightsOn ? 'Lights On' : 'Lights Soft';
  });

  soundToggle.addEventListener('click', () => {
    chimesOn = !chimesOn;
    soundToggle.setAttribute('aria-pressed', String(chimesOn));
    soundToggle.querySelector('.pill-icon').textContent = chimesOn ? '🔔' : '🔕';
    soundToggle.querySelector('.pill-label').textContent = chimesOn ? 'Chimes On' : 'Chimes Off';
    if (chimesOn) {
      playOrnamentChime(3, true);
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
