(() => {
  const sections = [...document.querySelectorAll('main > section[data-section-glow]')];
  const main = document.querySelector('main');
  if (!main || !sections.length) return;
  const layer = document.createElement('div');
  layer.className = 'section-glow-layer';
  layer.setAttribute('aria-hidden', 'true');
  const spots = sections.flatMap(section => (section.dataset.sectionGlow === 'both' ? ['left', 'right'] : [section.dataset.sectionGlow]).map(side => {
    const spot = document.createElement('div');
    spot.className = 'section-glow-spot';
    layer.append(spot);
    return { spot, section, side };
  }));
  main.prepend(layer);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  let frame = 0;
  function update() {
    frame = 0;
    const height = innerHeight;
    const origin = main.getBoundingClientRect();
    for (const { spot, section, side } of spots) {
      const rect = section.getBoundingClientRect();
      const left = side === 'left';
      const paired = section.dataset.sectionGlow === 'both';
      const progress = clamp((height - rect.top) / (height + rect.height), 0, 1);
      const envelope = Math.sin(Math.PI * progress);
      const x = paired ? (left ? -10 + 45 * progress : 110 - 45 * progress) : (left ? -12 + 124 * progress : 112 - 124 * progress);
      const y = paired && !left ? 85 - 70 * progress : 15 + 70 * progress;
      spot.style.left = `${rect.left - origin.left + rect.width * (reduced.matches ? (left ? 30 : 70) : x) / 100}px`;
      spot.style.top = `${rect.top - origin.top + rect.height * (reduced.matches ? 50 : y) / 100}px`;
      spot.style.setProperty('--glow-alpha', reduced.matches ? '.12' : (envelope * (paired ? .19 : .24)).toFixed(4));
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  reduced.addEventListener('change', schedule);
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(schedule);
    observer.observe(main);
    sections.forEach(section => observer.observe(section));
  }
  update();
})();
