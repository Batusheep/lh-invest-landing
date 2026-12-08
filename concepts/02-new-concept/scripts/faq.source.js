import { createMorph } from 'morphicons/dom';
import { Plus, X } from 'lucide';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
for (const item of document.querySelectorAll('.faq-item')) {
  const summary = item.querySelector('summary');
  const svg = item.querySelector('.faq-icon');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const morph = createMorph(path, item.open ? X : Plus, { reducedMotion: 'user' });
  svg.replaceChildren(path);
  item.classList.add('faq-enhanced');
  let expanded = item.open;
  let animation;
  summary.setAttribute('aria-expanded', String(expanded));
  summary.addEventListener('click', event => {
    event.preventDefault();
    const from = item.getBoundingClientRect().height;
    animation?.cancel();
    expanded = !expanded;
    summary.setAttribute('aria-expanded', String(expanded));
    morph.morphTo(expanded ? X : Plus, { stiffness: 260, damping: 30 });
    item.open = true;
    const to = expanded ? item.getBoundingClientRect().height : summary.getBoundingClientRect().height + 1;
    if (reduced.matches) {
      item.open = expanded;
      item.style.overflow = '';
      return;
    }
    item.style.overflow = 'hidden';
    animation = item.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: 360, easing: 'cubic-bezier(.22, 1, .36, 1)'
    });
    animation.onfinish = () => {
      item.open = expanded;
      item.style.overflow = '';
      animation = null;
    };
  });
}
