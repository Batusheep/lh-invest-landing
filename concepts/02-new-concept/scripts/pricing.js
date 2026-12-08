(() => {
  document.querySelectorAll('[data-pricing-plan]').forEach(link => {
    link.addEventListener('click', () => {
      const comment = document.getElementById('contact-comment');
      if (!comment) return;
      const request = `Расчёт тарифа «${link.dataset.pricingPlan}»`;
      const lines = comment.value.split('\n');
      if (/^Расчёт тарифа «.*»$/.test(lines[0])) lines.shift();
      const message = lines.join('\n').replace(/^\n+/, '');
      const next = request + (message ? `\n\n${message}` : '');
      if (next.length <= comment.maxLength) {
        comment.value = next;
        comment.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
  });
})();
(() => {
  const body = document.querySelector('.pricing-body');
  const button = document.querySelector('.pricing-expand button');
  if (!body || !button) return;
  const fade = body.querySelector('.pricing-fade');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let animation;
  let expanded = false;

  button.addEventListener('click', () => {
    const start = body.getBoundingClientRect().height;
    const fadeStart = Number(getComputedStyle(fade).opacity);
    animation?.cancel();
    body.getAnimations().forEach(a => a.cancel());
    fade.getAnimations().forEach(a => a.cancel());
    expanded = !expanded;
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? 'Свернуть сравнение' : 'Развернуть сравнение';

    body.classList.remove('is-animating');
    body.classList.toggle('is-expanded', expanded);
    const end = body.getBoundingClientRect().height;
    if (reduced.matches || !body.animate || !start || !end) {
      if (!expanded) button.scrollIntoView({block:'center', behavior:'instant'});
      return;
    }

    // Keep all rows rendered during collapse; clip only the animated viewport.
    body.classList.add('is-animating');
    body.classList.add('is-expanded');
    const duration = 440;
    animation = body.animate([{height: start + 'px'}, {height: end + 'px'}], {
      duration, easing: 'cubic-bezier(.22,1,.36,1)', fill:'both'
    });
    fade.animate([{opacity: fadeStart}, {opacity: expanded ? 0 : 1}], {
      duration, easing:'ease-in-out', fill:'both'
    });
    const current = animation;
    current.onfinish = () => {
      if (animation !== current) return;
      body.classList.remove('is-animating');
      body.classList.toggle('is-expanded', expanded);
      fade.getAnimations().forEach(a => a.cancel());
      current.cancel();
      animation = null;
      if (!expanded && button.getBoundingClientRect().top < 100) {
        button.scrollIntoView({block:'center', behavior:'smooth'});
      }
    };
  });
})();

// Match the desktop comparison action labels in the card layout.
document.querySelectorAll('.pricing-mobile .pricing-details').forEach(details => {
  const label = details.querySelector('summary').firstChild;
  const sync = () => { label.textContent = details.open ? 'Свернуть сравнение ' : 'Развернуть сравнение '; };
  details.addEventListener('toggle', sync);
  sync();
});
