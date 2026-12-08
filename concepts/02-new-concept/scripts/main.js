(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  const narrow = matchMedia('(max-width: 760px)');
  let hoveredLink = null;
  const showIndicator = link => {
    if (!link || narrow.matches) return;
    nav.style.setProperty('--nav-x', `${link.offsetLeft}px`);
    nav.style.setProperty('--nav-width', `${link.offsetWidth}px`);
    nav.classList.add('is-highlighted');
  };
  const updateIndicator = () => {
    const focused = nav.querySelector('a:focus-visible');
    if (narrow.matches || (!hoveredLink && !focused)) nav.classList.remove('is-highlighted');
    else showIndicator(hoveredLink || focused);
  };
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
      hoveredLink = link;
      showIndicator(link);
    });
    link.addEventListener('focus', updateIndicator);
  });
  nav.addEventListener('pointerleave', () => { hoveredLink = null; updateIndicator(); });
  nav.addEventListener('focusout', () => requestAnimationFrame(updateIndicator));
  window.addEventListener('resize', updateIndicator);
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('is-open', open);
    if (!open) { hoveredLink = null; nav.classList.remove('is-highlighted'); }
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });
  const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();
})();


// Keep one layout for the wireframe and detailed states; only its finish changes.
document.querySelectorAll('.ui-illustration').forEach(scene => {
  if (scene.classList.contains('is-wireframe-ready')) return;
  const walker = document.createTreeWalker(scene, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      return node.textContent.trim() && !node.parentElement.closest('svg')
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node, index) => {
    const wrapper = document.createElement('span');
    wrapper.className = 'ui-detail-text';
    wrapper.style.setProperty('--reveal-delay', Math.min(index * 16, 160) + 'ms');
    const value = document.createElement('span');
    value.className = 'ui-detail-value';
    value.textContent = node.textContent;
    wrapper.append(value);
    node.replaceWith(wrapper);
  });
  scene.classList.add('is-wireframe-ready');
});

// Reuse the header's moving hover surface in footer link groups.
document.querySelectorAll('.footer-nav, .footer-documents').forEach(group => {
  let hovered = null;
  const update = () => {
    const link = hovered || group.querySelector('a:focus-visible');
    group.classList.toggle('is-highlighted', Boolean(link));
    if (!link) return;
    group.style.setProperty('--nav-x', link.offsetLeft + 'px');
    group.style.setProperty('--nav-y', link.offsetTop + 'px');
    group.style.setProperty('--nav-width', link.offsetWidth + 'px');
    group.style.setProperty('--nav-height', link.offsetHeight + 'px');
  };
  group.querySelectorAll('a').forEach(link => {
    link.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') { hovered = link; update(); } });
    link.addEventListener('focus', update);
  });
  group.addEventListener('pointerleave', () => { hovered = null; update(); });
  group.addEventListener('focusout', () => requestAnimationFrame(update));
  window.addEventListener('resize', update);
});
