document.addEventListener('DOMContentLoaded', () => {
  const box = document.querySelector('.hero-carousel');
  if (!box) return;
  const track = box.querySelector('.carousel-track');
  const slides = Array.from(track?.children || []);
  const prev = box.querySelector('.prev');
  const next = box.querySelector('.next');
  const dotsBox = box.querySelector('.carousel-dots');
  const toggle = box.querySelector('[data-carousel-toggle]');
  if (!track || slides.length < 2 || !dotsBox) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, timer = null, pausedByUser = false, hovered = false, focused = false, startX = null;
  const dots = slides.map((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button'; dot.className = 'carousel-dot';
    dot.setAttribute('aria-label', `顯示第 ${index + 1} 張照片`);
    dot.addEventListener('click', () => show(index, true)); dotsBox.appendChild(dot); return dot;
  });
  function show(index, fromUser = false) {
    current = (index + slides.length) % slides.length;
    track.style.transform = `translate3d(-${current * 100}%, 0, 0)`;
    slides.forEach((slide, i) => slide.setAttribute('aria-hidden', String(i !== current)));
    dots.forEach((dot, i) => { dot.classList.toggle('active', i === current); dot.setAttribute('aria-current', i === current ? 'true' : 'false'); });
    if (fromUser) restart();
  }
  function canPlay() { return !pausedByUser && !hovered && !focused && !document.hidden && !reduceMotion.matches; }
  function stop() { window.clearInterval(timer); timer = null; }
  function start() { if (!timer && canPlay()) timer = window.setInterval(() => show(current + 1), 4500); }
  function restart() { stop(); start(); }
  prev?.addEventListener('click', () => show(current - 1, true));
  next?.addEventListener('click', () => show(current + 1, true));
  toggle?.addEventListener('click', () => { pausedByUser = !pausedByUser; toggle.setAttribute('aria-pressed', String(pausedByUser)); toggle.setAttribute('aria-label', pausedByUser ? '繼續自動播放' : '暫停自動播放'); toggle.textContent = pausedByUser ? '▶' : 'Ⅱ'; restart(); });
  box.addEventListener('mouseenter', () => { hovered = true; stop(); });
  box.addEventListener('mouseleave', () => { hovered = false; start(); });
  box.addEventListener('focusin', () => { focused = true; stop(); });
  box.addEventListener('focusout', () => requestAnimationFrame(() => { focused = box.contains(document.activeElement); if (!focused) start(); }));
  box.addEventListener('pointerdown', event => { if (event.target.closest('button')) return; startX = event.clientX; if (event.pointerType === 'touch') box.setPointerCapture?.(event.pointerId); });
  box.addEventListener('pointerup', event => { if (startX === null) return; const distance = event.clientX - startX; startX = null; if (Math.abs(distance) > 40) show(current + (distance < 0 ? 1 : -1), true); });
  box.addEventListener('pointercancel', () => { startX = null; });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  reduceMotion.addEventListener?.('change', restart);
  show(0); start();
});
