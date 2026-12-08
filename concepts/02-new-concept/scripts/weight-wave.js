// Adapted from DesignBookmark Weight wave. Original spring pairs: letters 260/22,
// focus 150/22; the original shared engine integrates in four substeps.
(() => {
  const heading = document.getElementById('hero-title');
  if (!heading) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const spring = (x, k, c) => ({ x, t: x, v: 0, k, c });
  const step = (s, dt) => {
    s.v += (-s.k * (s.x - s.t) - s.c * s.v) * dt;
    s.x += s.v * dt;
  };
  const light = 400, bold = 820, spread = .13;
  const focus = spring(-.2, 150, 22);
  const letters = [];
  heading.setAttribute('aria-label', heading.textContent.replace(/\s+/g, ' ').trim());
  // Keep the authored line break, natural word wrapping and a readable no-JS H1.
  [...heading.childNodes].forEach(node => {
    if (node.nodeType !== Node.TEXT_NODE) return;
    const fragment = document.createDocumentFragment();
    // Keep Typograf's nonbreaking word groups inside one nowrap wrapper.
    node.textContent.split(/([ \t\r\n\f]+)/).forEach(word => {
      if (!word) return;
      if (/^[ \t\r\n\f]+$/.test(word)) { fragment.append(word); return; }
      const wrapper = document.createElement('span');
      wrapper.className = 'wave-word';
      wrapper.setAttribute('aria-hidden', 'true');
      [...word].forEach(char => {
        const el = document.createElement('span');
        el.className = 'wave-letter';
        el.textContent = char;
        wrapper.append(el);
        letters.push({ el, weight: spring(light, 260, 22) });
      });
      fragment.append(wrapper);
    });
    node.replaceWith(fragment);
  });
  let hovered = false, frame = 0, last = 0, visible = true;
  const stop = () => { cancelAnimationFrame(frame); frame = 0; };
  const reset = () => {
    stop();
    letters.forEach(({ el, weight }) => {
      weight.x = weight.t = light; weight.v = 0;
      el.style.removeProperty('font-weight');
      el.style.removeProperty('color');
    });
  };
  const tick = now => {
    const dt = Math.min((now - last) / 1000, 1 / 30); last = now;
    const bounds = heading.getBoundingClientRect();
    // Read all positions before writing: supports both desktop and wrapped mobile lines.
    const centres = letters.map(({ el }) => {
      const r = el.getBoundingClientRect();
      return (r.left + r.width / 2 - bounds.left) / (bounds.width || 1);
    });
    letters.forEach(({ weight }, i) => {
      const d = (centres[i] - focus.x) / spread;
      weight.t = hovered ? light + (bold - light) * Math.exp(-d * d) : light;
    });
    for (let i = 0; i < 4; i++) {
      step(focus, dt / 4);
      letters.forEach(({ weight }) => step(weight, dt / 4));
    }
    letters.forEach(({ el, weight }) => {
      const strength = Math.max(0, Math.min(1, (weight.x - light) / (bold - light)));
      el.style.fontWeight = Math.max(400, Math.min(900, weight.x)).toFixed(1);
      el.style.color = `color-mix(in srgb, var(--ink), var(--accent) ${(strength * 80).toFixed(1)}%)`;
    });
    if (hovered || letters.some(({ weight }) => Math.abs(weight.x - light) > .1 || Math.abs(weight.v) > .1)) {
      frame = requestAnimationFrame(tick);
    } else reset();
  };
  const start = () => {
    if (!frame && !reduce.matches && visible && !document.hidden) {
      last = performance.now(); frame = requestAnimationFrame(tick);
    }
  };
  heading.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || reduce.matches) return;
    const r = heading.getBoundingClientRect();
    focus.t = (event.clientX - r.left) / r.width;
    hovered = true; start();
  });
  heading.addEventListener('pointerleave', () => { hovered = false; start(); });
  reduce.addEventListener('change', () => { hovered = false; reset(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hovered = false; reset(); } });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) { hovered = false; reset(); }
  }).observe(heading);
})();
