(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;

  // Animate bounded pieces, never an entire section or a sticky container.
  const selector = [
    '.capabilities-heading', '.feature-card', '.agent-panel', '.benefit-card',
    '.brand-design-copy', '.design-stage',
    '.implementation-copy > *', '.implementation-step',
    '.team-combined', '.team-alternative .team-heading', '.team-benefit',
    '.projects-heading', '.project-card', '.pricing-heading', '.pricing-card', '.faq-heading', '.faq-item',
    '.contact-invitation', '.contact-form'
  ].join(',');
  const targets = Array.from(document.querySelectorAll(selector));
  const pending = new Set();
  const active = new Map();
  const narrow = window.matchMedia('(max-width: 760px)');
  let observer;

  const finish = element => {
    pending.delete(element);
    element.classList.remove('scroll-reveal-pending');
    observer?.unobserve(element);
    const animation = active.get(element);
    active.delete(element);
    animation?.cancel();
  };
  const showAll = () => {
    observer?.disconnect();
    targets.forEach(finish);
  };
  const reveal = (element, delay) => {
    if (!pending.has(element)) return;
    pending.delete(element);
    observer.unobserve(element);
    const animation = element.animate([
      { opacity: 0, filter: `blur(${narrow.matches ? 4 : 7}px)`, translate: `0 ${narrow.matches ? 12 : 20}px` },
      { opacity: 1, filter: 'blur(0px)', translate: '0 0' }
    ], { duration: 650, delay, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' });
    active.set(element, animation);
    element.classList.remove('scroll-reveal-pending');
    animation.onfinish = () => finish(element);
  };

  try {
    observer = new IntersectionObserver(entries => {
      if (reduced.matches) { showAll(); return; }
      const rows = new Map();
      entries.filter(entry => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
        .forEach(entry => {
          const element = entry.target;
          const row = Math.round(entry.boundingClientRect.top / 24);
          let counts = rows.get(element.parentElement);
          if (!counts) { counts = new Map(); rows.set(element.parentElement, counts); }
          const index = counts.get(row) || 0;
          counts.set(row, index + 1);
          reveal(element, narrow.matches ? 0 : Math.min(index * 70, 140));
        });
    }, { threshold: 0, rootMargin: '0px 0px -32px 0px' });

    targets.forEach(element => {
      const rect = element.getBoundingClientRect();
      // Preserve the initial viewport, restored scroll position, and hidden variants.
      if (!rect.width || !rect.height || rect.top < window.innerHeight) return;
      pending.add(element);
      element.classList.add('scroll-reveal-pending');
      observer.observe(element);
    });
    document.addEventListener('focusin', event => {
      const element = event.target.closest(selector);
      if (element) finish(element);
    });
    window.addEventListener('beforeprint', showAll);
    window.addEventListener('pagehide', showAll);
    reduced.addEventListener('change', event => { if (event.matches) showAll(); });
  } catch (error) {
    // A failed enhancement must never leave the landing page hidden.
    showAll();
  }
})();
