import { buildOrnamentArt } from './treeRenderer.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Creates a burst of golden sparkle particles at the given ornament element's location
 * inside the tree wrapper.
 */
export function spawnSparkleBurst(treeWrapper, ornamentNode, sparkleLayer) {
  if (!treeWrapper || !ornamentNode || !sparkleLayer) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const wrapperRect = treeWrapper.getBoundingClientRect();
  const nodeRect = ornamentNode.getBoundingClientRect();

  const originX = nodeRect.left + nodeRect.width / 2 - wrapperRect.left;
  const originY = nodeRect.top + nodeRect.height / 2 - wrapperRect.top;

  const count = 12;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('span');
    dot.className = 'sparkle-dot';
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const distance = 28 + Math.random() * 44;
    const tx = `${(Math.cos(angle) * distance).toFixed(1)}px`;
    const ty = `${(Math.sin(angle) * distance).toFixed(1)}px`;

    dot.style.left = `${originX.toFixed(1)}px`;
    dot.style.top = `${originY.toFixed(1)}px`;
    dot.style.setProperty('--tx', tx);
    dot.style.setProperty('--ty', ty);

    sparkleLayer.appendChild(dot);
    window.setTimeout(() => dot.remove(), 800);
  }
}

/**
 * Manages the keepsake loving-message modal lifecycle and navigation.
 */
export function createWishModal(ornaments, { onNavigate }) {
  const backdrop = document.getElementById('wishModalBackdrop');
  const closeBtn = document.getElementById('modalCloseBtn');
  const showcase = document.getElementById('modalOrnamentShowcase');
  const categoryEl = document.getElementById('modalCategory');
  const titleEl = document.getElementById('modalTitle');
  const messageEl = document.getElementById('modalMessage');
  const signatureEl = document.getElementById('modalSignature');
  const indexBadgeEl = document.getElementById('modalIndexBadge');
  const prevBtn = document.getElementById('prevWishBtn');
  const nextBtn = document.getElementById('nextWishBtn');

  let currentIndex = -1;
  let lastFocusedEl = null;

  function renderOrnamentPreview(ornament) {
    showcase.innerHTML = '';
    const previewSvg = document.createElementNS(SVG_NS, 'svg');
    previewSvg.setAttribute('viewBox', '-38 -38 76 76');
    previewSvg.setAttribute('aria-hidden', 'true');
    previewSvg.appendChild(buildOrnamentArt(ornament, 'modal'));
    showcase.appendChild(previewSvg);
  }

  function populate(index) {
    const ornament = ornaments[index];
    if (!ornament) return;

    currentIndex = index;
    renderOrnamentPreview(ornament);
    categoryEl.textContent = ornament.category;
    titleEl.textContent = ornament.name;
    messageEl.textContent = ornament.message;
    signatureEl.textContent = ornament.signature;
    indexBadgeEl.textContent = `${index + 1} of ${ornaments.length}`;
  }

  function open(ornamentId, triggerEl) {
    const idx = ornaments.findIndex((item) => item.id === ornamentId);
    if (idx === -1) return;

    lastFocusedEl = triggerEl || document.activeElement;
    populate(idx);

    backdrop.hidden = false;
    document.body.classList.add('modal-open');

    // Trigger transition on next animation frame
    window.requestAnimationFrame(() => {
      backdrop.classList.add('is-visible');
      closeBtn.focus({ preventScroll: true });
    });
  }

  function close() {
    if (backdrop.hidden) return;
    backdrop.classList.remove('is-visible');
    document.body.classList.remove('modal-open');

    window.setTimeout(() => {
      backdrop.hidden = true;
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus({ preventScroll: true });
      }
    }, 260);
  }

  function step(delta) {
    if (currentIndex === -1) return;
    const nextIdx = (currentIndex + delta + ornaments.length) % ornaments.length;
    populate(nextIdx);
    onNavigate(ornaments[nextIdx], nextIdx);
  }

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      close();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (backdrop.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    }
  });

  return {
    open,
    close,
    isOpen: () => !backdrop.hidden
  };
}
