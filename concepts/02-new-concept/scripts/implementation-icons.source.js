import { createMorph } from 'morphicons/dom';
import { ZoomIn, SearchCheck, SlidersHorizontal, Settings2, FileText, FileCheck, Laptop, Presentation, Zap, Gauge, ClipboardCheck, ListChecks, Blocks, Layers, ShieldCheck, Handshake } from 'lucide';

// Committed as a classic, self-contained script so file:// works too.
const groups = [
  { selector: '#implementation', icons: '.implementation-icon svg', pairs: [[ZoomIn, SearchCheck], [SlidersHorizontal, Settings2], [FileText, FileCheck], [Laptop, Presentation]] },
  { selector: '#benefits', icons: '.benefit-icon', pairs: [[Zap, Gauge], [ClipboardCheck, ListChecks], [Blocks, Layers], [ShieldCheck, Handshake]] },
];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
for (const { selector, icons, pairs } of groups) {
  const section = document.querySelector(selector);
  if (!section) continue;
  const states = [...section.querySelectorAll(icons)].map((svg, i) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const morph = createMorph(path, pairs[i][0], { reducedMotion: 'user' });
    svg.replaceChildren(path);
    return { morph, path, from: pairs[i][0], to: pairs[i][1], phase: -1 };
  });
  let visible = false;
  let frame = 0;
  let origin = 0;
  const cycle = 5700;
  const transition = 600;
  const ease = t => 1 - (1 - t) ** 3;

  function tick(now) {
    if (!origin) origin = now;
    for (const state of states) {
      const elapsed = now - origin;
      if (elapsed < 0) continue;
      const time = elapsed % cycle;
      const phase = time < 3000 ? 0 : time < 3600 ? 1 : time < 5100 ? 2 : 3;
      if (phase === 1 || phase === 3) {
        state.morph.seek(phase === 1 ? state.to : state.from, ease((time - (phase === 1 ? 3000 : 5100)) / transition));
      } else if (phase !== state.phase) {
        state.morph.set(phase === 0 ? state.from : state.to);
      }
      state.phase = phase;
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    origin = 0;
    for (const state of states) {
      state.morph.set(state.from);
      state.phase = -1;
    }
    if (visible && !document.hidden && !reduced.matches) frame = requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: 0 }).observe(section);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  window.addEventListener('pagehide', () => { cancelAnimationFrame(frame); states.forEach(state => state.morph.destroy()); }, { once: true });
}

