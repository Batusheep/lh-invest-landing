(() => {
  const viewer = document.querySelector('.concept-viewer');
  if (!viewer) return;
  const toggle = viewer.querySelector('.concept-viewer-toggle');
  const panel = viewer.querySelector('.concept-viewer-panel');
  const close = () => {
    // Return focus before hiding a focused control, including outside clicks.
    if (panel.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  };
  toggle.addEventListener('click', () => {
    if (!panel.hidden) return close();
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
  });
  document.addEventListener('click', (event) => {
    if (!panel.hidden && !viewer.contains(event.target)) close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      close();
      toggle.focus({ preventScroll: true });
    }
  });
})();
