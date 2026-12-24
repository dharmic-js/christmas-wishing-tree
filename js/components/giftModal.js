import { buildGiftTreasureArt, buildWrappedGiftArt } from './giftArt.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Spawns golden & festive crimson sparkle particles at a gift or fireplace target.
 */
export function spawnSparkleBurst(wrapperEl, targetEl, sparkleLayer, colors = ['#ffe79a', '#f5b84d', '#e45c6c', '#ffffff']) {
  if (!wrapperEl || !targetEl || !sparkleLayer) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const wrapperRect = wrapperEl.getBoundingClientRect();
  const targetRect = targetEl.getBoundingClientRect();

  const originX = targetRect.left + targetRect.width / 2 - wrapperRect.left;
  const originY = targetRect.top + targetRect.height / 2 - wrapperRect.top;

  const count = 14;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('span');
    dot.className = 'sparkle-dot';
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const distance = 26 + Math.random() * 48;
    const color = colors[i % colors.length];

    dot.style.left = `${originX.toFixed(1)}px`;
    dot.style.top = `${originY.toFixed(1)}px`;
    dot.style.setProperty('--tx', `${(Math.cos(angle) * distance).toFixed(1)}px`);
    dot.style.setProperty('--ty', `${(Math.sin(angle) * distance - 12).toFixed(1)}px`);
    dot.style.setProperty('--dot-color', color);

    sparkleLayer.appendChild(dot);
    window.setTimeout(() => dot.remove(), 820);
  }
}

/**
 * Manages the interactive Gift Reveal modal lifecycle and Prev/Next gift browsing.
 */
export function createGiftModal(gifts, { onNavigate }) {
  const backdrop = document.getElementById('giftModalBackdrop');
  const closeBtn = document.getElementById('modalCloseBtn');
  const giftStage = document.getElementById('modalGiftStage');
  const treasureShowcase = document.getElementById('modalTreasureShowcase');
  const boxBaseEl = document.getElementById('modalBoxBase');
  const categoryEl = document.getElementById('modalCategory');
  const titleEl = document.getElementById('modalTitle');
  const messageEl = document.getElementById('modalMessage');
  const signatureEl = document.getElementById('modalSignature');
  const indexBadgeEl = document.getElementById('modalIndexBadge');
  const prevBtn = document.getElementById('prevGiftBtn');
  const nextBtn = document.getElementById('nextGiftBtn');

  let currentIndex = -1;
  let lastFocusedEl = null;

  function renderGiftRevealArt(gift) {
    treasureShowcase.innerHTML = '';
    boxBaseEl.innerHTML = '';

    // Revealed gift treasure floating above the opened gift box
    const treasureSvg = document.createElementNS(SVG_NS, 'svg');
    treasureSvg.setAttribute('viewBox', '-44 -44 88 88');
    treasureSvg.setAttribute('aria-hidden', 'true');
    treasureSvg.appendChild(buildGiftTreasureArt(gift, 'modal-treasure'));
    treasureShowcase.appendChild(treasureSvg);

    // Mini opened gift box perched at the bottom of the showcase
    const boxSvg = document.createElementNS(SVG_NS, 'svg');
    boxSvg.setAttribute('viewBox', '-42 -64 84 74');
    boxSvg.setAttribute('aria-hidden', 'true');
    const boxWrap = buildWrappedGiftArt(gift, 'modal-box');
    boxWrap.classList.add('is-opened');
    boxSvg.appendChild(boxWrap);
    boxBaseEl.appendChild(boxSvg);

    // Replay unwrap spring animation cleanly
    giftStage.classList.remove('is-unwrapping');
    void giftStage.getBoundingClientRect();
    giftStage.classList.add('is-unwrapping');
  }

  function populate(index) {
    const gift = gifts[index];
    if (!gift) return;

    currentIndex = index;
    renderGiftRevealArt(gift);
    categoryEl.textContent = `${gift.name} · ${gift.giftSubtitle}`;
    titleEl.textContent = gift.giftTitle;
    messageEl.textContent = gift.message;
    signatureEl.textContent = gift.dedication;
    indexBadgeEl.textContent = `${index + 1} of ${gifts.length}`;
  }

  function open(giftId, triggerEl) {
    const idx = gifts.findIndex((item) => item.id === giftId);
    if (idx === -1) return;

    lastFocusedEl = triggerEl || document.activeElement;
    populate(idx);

    backdrop.hidden = false;
    document.body.classList.add('modal-open');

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
    const nextIdx = (currentIndex + delta + gifts.length) % gifts.length;
    populate(nextIdx);
    onNavigate(gifts[nextIdx], nextIdx);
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
