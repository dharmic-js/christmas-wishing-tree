import { ORNAMENTS } from './data/ornaments.js';
import { renderChristmasTree } from './components/treeRenderer.js';
import { initSkyAtmosphere } from './components/snowCanvas.js';
import { createWishModal, spawnSparkleBurst } from './components/wishModal.js';
import { playOrnamentChime } from './utils/audioChime.js';

const STORAGE_KEY = 'starlightTree.openedWishes.v1';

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
    // Ignore storage quota / privacy mode errors cleanly
  }
}

function init() {
  const treeSvg = document.getElementById('christmasTreeSvg');
  const treeWrapper = document.querySelector('.tree-wrapper');
  const sparkleLayer = document.getElementById('sparkleLayer');
  const starsLayer = document.getElementById('starsLayer');
  const snowCanvas = document.getElementById('snowCanvas');

  const tooltip = document.getElementById('ornamentTooltip');
  const tooltipName = document.getElementById('tooltipName');
  const tooltipHint = document.getElementById('tooltipHint');

  const wishCounter = document.getElementById('wishCounter');
  const openedCountEl = document.getElementById('openedCount');
  const totalCountEl = document.getElementById('totalCount');
  const footerNote = document.getElementById('footerNote');

  const lightsToggle = document.getElementById('lightsToggle');
  const soundToggle = document.getElementById('soundToggle');

  let lightsOn = true;
  let chimesOn = true;
  const openedIds = loadOpenedSet();

  totalCountEl.textContent = String(ORNAMENTS.length);

  // Start starlight & drifting snow background
  initSkyAtmosphere(starsLayer, snowCanvas);

  let ornamentNodes = new Map();

  function updateProgressUI() {
    const count = openedIds.size;
    openedCountEl.textContent = String(count);

    for (const [id, node] of ornamentNodes.entries()) {
      node.classList.toggle('is-opened', openedIds.has(id));
    }

    const allOpened = count >= ORNAMENTS.length;
    wishCounter.classList.toggle('all-complete', allOpened);

    if (allOpened) {
      footerNote.textContent =
        '✦ Every wish on the tree has been unwrapped — click any ornament anytime to revisit its warmth.';
      footerNote.classList.add('celebrate');
    } else if (count > 0) {
      const remaining = ORNAMENTS.length - count;
      footerNote.textContent = `${remaining} more ${remaining === 1 ? 'decoration' : 'decorations'} waiting to be unwrapped.`;
      footerNote.classList.remove('celebrate');
    }
  }

  function markOpened(ornament, node) {
    if (!openedIds.has(ornament.id)) {
      openedIds.add(ornament.id);
      saveOpenedSet(openedIds);
    }
    if (node) {
      node.classList.remove('just-opened');
      // Force reflow so rapid re-clicks replay pop animation cleanly
      void node.getBoundingClientRect();
      node.classList.add('just-opened');
    }
    updateProgressUI();
  }

  const wishModal = createWishModal(ORNAMENTS, {
    onNavigate(ornament, index) {
      const node = ornamentNodes.get(ornament.id);
      markOpened(ornament, node);
      playOrnamentChime(index, chimesOn);
    }
  });

  function positionTooltip(ornament, ornamentNode) {
    const wrapperRect = treeWrapper.getBoundingClientRect();
    const nodeRect = ornamentNode.getBoundingClientRect();
    const left = nodeRect.left + nodeRect.width / 2 - wrapperRect.left;
    const isNearTop = ornament.y < 145;
    const top = (isNearTop ? nodeRect.bottom : nodeRect.top) - wrapperRect.top;

    tooltip.classList.toggle('below', isNearTop);
    tooltip.style.left = `${left.toFixed(1)}px`;
    tooltip.style.top = `${top.toFixed(1)}px`;
  }

  function showTooltip(ornament, ornamentNode) {
    if (wishModal.isOpen()) return;
    tooltipName.textContent = ornament.name;
    tooltipHint.textContent = openedIds.has(ornament.id)
      ? 'Unwrapped · Click to read again'
      : 'Click to unwrap wish';
    positionTooltip(ornament, ornamentNode);
    tooltip.classList.add('visible');
    tooltip.setAttribute('aria-hidden', 'false');
  }

  function hideTooltip() {
    tooltip.classList.remove('visible');
    tooltip.setAttribute('aria-hidden', 'true');
  }

  ornamentNodes = renderChristmasTree(treeSvg, ORNAMENTS, {
    onSelect(ornament, node) {
      hideTooltip();
      const idx = ORNAMENTS.findIndex((o) => o.id === ornament.id);
      playOrnamentChime(idx, chimesOn);
      spawnSparkleBurst(treeWrapper, node, sparkleLayer);
      markOpened(ornament, node);
      wishModal.open(ornament.id, node);
    },
    onHover(ornament, node) {
      showTooltip(ornament, node);
    },
    onLeave() {
      hideTooltip();
    }
  });

  updateProgressUI();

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
