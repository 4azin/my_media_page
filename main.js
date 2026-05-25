/* ═══════════════════════════════════════
   PORTFOLIO BOOK — JavaScript
   Page navigation, keyboard, swipe
   ═══════════════════════════════════════ */

(function () {
  'use strict';

  const spreads = document.querySelectorAll('.spread');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const indicator = document.getElementById('pageIndicator');
  const hint = document.getElementById('keyboardHint');

  let current = 0;
  const total = spreads.length;
  let isAnimating = false;

  // ── Build page dots ──
  function buildDots() {
    indicator.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('div');
      dot.className = 'page-dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => goTo(i));
      indicator.appendChild(dot);
    }
  }

  function setSpreadVisibility() {
    spreads.forEach((spread, i) => {
      const active = i === current;
      spread.setAttribute('aria-hidden', active ? 'false' : 'true');
      spread.inert = !active;
    });
  }

  // ── Go to spread ──
  function goTo(index) {
    if (index === current || isAnimating || index < 0 || index >= total) return;
    isAnimating = true;

    const direction = index > current ? 'left' : 'right';
    const oldSpread = spreads[current];
    const newSpread = spreads[index];

    // Animate out
    oldSpread.classList.remove('active');
    oldSpread.classList.add(direction === 'left' ? 'slide-left' : 'slide-right');

    // Prepare incoming
    newSpread.classList.remove('slide-left', 'slide-right');
    newSpread.classList.add(direction === 'left' ? 'slide-right' : 'slide-left');

    // Force reflow
    void newSpread.offsetWidth;

    // Animate in
    requestAnimationFrame(() => {
      newSpread.classList.remove('slide-left', 'slide-right');
      newSpread.classList.add('active');
    });

    // Cleanup
    setTimeout(() => {
      oldSpread.classList.remove('slide-left', 'slide-right');
      isAnimating = false;
    }, 650);

    current = index;
    updateUI();
    setSpreadVisibility();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  // ── Update buttons & dots ──
  function updateUI() {
    prevBtn.classList.toggle('disabled', current === 0);
    nextBtn.classList.toggle('disabled', current === total - 1);

    const dots = indicator.querySelectorAll('.page-dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  // ── Keyboard ──
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      next();
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    }
  });

  // ── Button clicks ──
  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);

  // ── Touch / Swipe ──
  let touchStartX = 0;
  let touchStartY = 0;

  document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    const dy = e.changedTouches[0].screenY - touchStartY;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
      if (dx < 0) next();
      else prev();
    }
  }, { passive: true });

  // ── Mouse wheel ──
  let wheelCooldown = false;
  document.addEventListener('wheel', (e) => {
    if (wheelCooldown) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      if (e.deltaX > 30) next();
      else if (e.deltaX < -30) prev();
      wheelCooldown = true;
      setTimeout(() => wheelCooldown = false, 800);
    }
  }, { passive: true });

  // ── Hide hint after first interaction ──
  function hideHint() {
    if (hint) {
      hint.style.opacity = '0';
      setTimeout(() => hint.remove(), 500);
    }
    document.removeEventListener('keydown', hideHint);
    document.removeEventListener('click', hideHint);
  }
  document.addEventListener('keydown', hideHint, { once: true });

  // ── Init ──
  buildDots();
  updateUI();
  setSpreadVisibility();

})();
