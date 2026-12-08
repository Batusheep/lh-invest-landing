(() => {
  const sections = [...document.querySelectorAll('main > section[data-section-glow]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  let frame = 0;
  function update() {
    frame = 0;
    const height = innerHeight;
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      const left = section.dataset.sectionGlow === 'left';
      const progress = clamp((height - rect.top) / (height + rect.height), 0, 1);
      const envelope = Math.sin(Math.PI * progress);
      const x = left ? -12 + 124 * progress : 112 - 124 * progress;
      const y = 15 + 70 * progress;
      section.style.setProperty('--glow-x', `${reduced.matches ? (left ? 30 : 70) : x}%`);
      section.style.setProperty('--glow-y', `${reduced.matches ? 50 : y}%`);
      section.style.setProperty('--glow-alpha', reduced.matches ? '.12' : (envelope * .24).toFixed(4));
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  reduced.addEventListener('change', schedule);
  update();
})();
