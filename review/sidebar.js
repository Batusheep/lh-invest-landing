(() => {
  const script = document.currentScript;
  const base = new URL('.', script.src);
  const endpoint = document.querySelector('meta[name="lh-review-endpoint"]')?.content || '';
  const button = document.createElement('button');
  button.className = 'review-launch';
  button.type = 'button';
    button.setAttribute('aria-label', 'Оставить правку');
  button.title = 'Оставить правку';
  // Lucide bug icon, ISC license: https://lucide.dev/icons/bug
  button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20v-9"/><path d="M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z"/><path d="M14.12 3.88 16 2"/><path d="M21 21a4 4 0 0 0-3.81-4"/><path d="M21 5a4 4 0 0 1-3.55 3.97"/><path d="M22 13h-4"/><path d="M3 21a4 4 0 0 1 3.81-4"/><path d="M3 5a4 4 0 0 0 3.55 3.97"/><path d="M6 13H2"/><path d="m8 2 1.88 1.88"/><path d="M9 7.13V6a3 3 0 1 1 6 0v1.13"/></svg>';
  const panel = document.createElement('aside');
  panel.className = 'review-panel';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Оставить правку');
  panel.innerHTML = '<header><strong>Оставить правку</strong><button type="button" class="button-icon button-icon-ghost" aria-label="Закрыть">×</button></header><iframe title="Форма отправки правок"></iframe>';
  const frame = panel.querySelector('iframe');
  const close = panel.querySelector('button');
  const messageToken = crypto.randomUUID();
  const hide = () => { panel.hidden = true; button.setAttribute('aria-expanded','false'); button.focus({ preventScroll: true }); };
  button.setAttribute('aria-expanded','false');
  button.addEventListener('click', () => {
    if (!panel.hidden) return hide();
    if (!frame.getAttribute('src')) {
      const url = new URL(endpoint || 'Form.html', base);
      url.searchParams.set('page', location.href.split('?')[0].split('#')[0]);
      url.searchParams.set('viewport', innerWidth + ' × ' + innerHeight);
      url.searchParams.set('reviewToken', messageToken);
      frame.src = url.href;
    }
    panel.hidden = false; button.setAttribute('aria-expanded','true'); close.focus();
  });
  close.addEventListener('click', hide);
  window.addEventListener('message', event => {
    const trusted = event.source === frame.contentWindow || (event.origin.startsWith('https://') && new URL(event.origin).hostname.endsWith('.googleusercontent.com'));
    if (trusted && event.data?.type === 'lh-review-sent' && event.data.token === messageToken && !panel.hidden) hide();
  });
  document.addEventListener('click', event => {
    if (!panel.hidden && !panel.contains(event.target) && !button.contains(event.target)) {
      panel.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      if (panel.contains(document.activeElement)) button.focus({ preventScroll: true });
    }
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) hide(); });
  document.body.append(button, panel);
})();
