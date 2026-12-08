(() => {
  const section = document.querySelector('.brand-design');
  if (!section) return;
  const stage = section.querySelector('.design-stage');
  const icon = (path) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
  const icons = [icon('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'), icon('<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M8 5V3m8 2V3M3 10h18"/>'), icon('<path d="M4 20V10m8 10V4m8 16v-7"/>'), icon('<path d="M4 4h16v13H9l-5 4V4Z"/>'), icon('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>')];
  const mark = '<span class="dp-mark"><svg viewBox="0 0 256 256" fill="white"><path d="M50 43H107V73C107 104 94 120 67 120H50V43ZM50 135H68C94 135 107 151 107 178V213H50V135ZM120 43C167 43 201 75 206 120H164C160 97 143 84 120 84V43ZM120 213V171C143 171 160 158 164 135H206C201 181 167 213 120 213Z"/></svg></span>';
  const labels = ['Обзор', 'Предложения', 'Мои инвестиции', 'Документы', 'Профиль'];
  const nav = labels.map((label, i) => `<div class="dp-nav-item ${i === 1 ? 'is-current' : ''}">${icons[i]}<span class="dp-label">${label}</span></div>`).join('');
  const sidebar = `<aside class="dp-sidebar"><div class="dp-brand">${mark}<span class="dp-label">Динамика</span></div><div class="dp-nav">${nav}</div><div class="dp-profile"><span class="dp-avatar">АК</span><div><strong>Алексей Козлов</strong>Инвестор</div></div></aside>`;
  // Illustrative catalog values, authored for this section; not product performance claims.
  const projects = [
    { title: 'Пекарня<br>на Садовой', issuer: 'ООО «Хлебное дело»', goal: '5 млн ₽', collected: '3,6 млн ₽', funded: 72, rate: '19 %', term: '18 мес.', min: '10 000 ₽' },
    { title: 'Развитие сети<br>кофеен', issuer: 'ООО «Городской кофе»', goal: '8 млн ₽', collected: '4,4 млн ₽', funded: 55, rate: '21 %', term: '12 мес.', min: '25 000 ₽' },
    { title: 'Новый складской<br>комплекс', issuer: 'ООО «Логистик Групп»', goal: '15 млн ₽', collected: '12,3 млн ₽', funded: 82, rate: '20 %', term: '24 мес.', min: '50 000 ₽' },
  ];
  const cards = projects.map(p => `<article class="dp-card"><span class="dp-card-type">Заём · идёт сбор</span><h4>${p.title}</h4><p class="dp-issuer">${p.issuer}</p><div class="dp-progress" style="--funded:${p.funded}%"><span></span></div><div class="dp-funded"><span>${p.collected} из ${p.goal}</span><span>${p.funded} %</span></div><dl class="dp-facts"><div><dt>Ставка годовых</dt><dd>${p.rate}</dd></div><div><dt>Срок займа</dt><dd>${p.term}</dd></div><div><dt>Мин. сумма</dt><dd>${p.min}</dd></div></dl><span class="dp-invest">Подробнее</span></article>`).join('');
  const content = `<div class="dp-content"><h3>Инвестиционные предложения</h3><p class="dp-description">Инвестируйте в развитие реального бизнеса</p><div class="dp-toolbar"><div class="dp-tabs"><span>Все</span><span>Займы</span><span>Акции</span></div><span class="dp-filter">Фильтры</span></div><div class="dp-stats"><div><strong>3</strong>Открытых сбора</div><div><strong>20 %</strong>Средняя ставка</div><div><strong>20,3 млн ₽</strong>Уже собрано</div></div><div class="dp-cards">${cards}</div></div>`;
  section.querySelector('[data-platform="desktop"]').innerHTML = `${sidebar}<div class="dp-main"><div class="dp-topbar"><span>Личный кабинет / Предложения</span><div class="dp-topbar-right"><span>Доступно: 70 000,50 ₽</span>${icon('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>')}<span class="dp-avatar">АК</span></div></div>${content}</div>`;
  section.querySelector('[data-platform="mobile"]').innerHTML = `<div class="dp-mobile-header"><div class="dp-brand">${mark}<span>Динамика</span></div><span class="dp-avatar">АК</span></div>${sidebar}${content}<div class="dp-mobile-nav">${labels.slice(0, 4).map((label, i) => `<div class="${i === 1 ? 'is-current' : ''}">${icons[i]}<span>${label}</span></div>`).join('')}</div>`;
  const fit = () => section.querySelectorAll('.design-platform').forEach(screen => {
    const scale = screen.parentElement.clientWidth / screen.offsetWidth;
    screen.style.transform = `scale(${scale})`;
    if (screen.classList.contains('design-platform-mobile')) screen.style.height = `${screen.parentElement.clientHeight / scale}px`;
  });
  const deviceObserver = new ResizeObserver(fit);
  section.querySelectorAll('.design-device-viewport').forEach(viewport => deviceObserver.observe(viewport));
  fit();
  section.querySelectorAll('[data-design-setting]').forEach(group => group.addEventListener('click', event => {
    const button = event.target.closest('button[data-value]');
    if (!button || !group.contains(button)) return;
    group.querySelectorAll('button[aria-pressed]').forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    const setting = group.dataset.designSetting;
    if (setting === 'color') { stage.style.setProperty('--preview-accent', button.dataset.value); hidePicker(false); }
    else if (setting === 'radius') stage.style.setProperty('--preview-radius', `${button.dataset.value}px`);
    else stage.dataset[setting] = button.dataset.value;
  }));
  const custom = section.querySelector('.design-custom-color');
  const picker = section.querySelector('.design-color-picker');
  const field = picker.querySelector('.design-color-field');
  const cursor = picker.querySelector('.design-color-cursor');
  const hue = picker.querySelector('.design-color-hue');
  const hex = picker.querySelector('#design-color-hex');
  const error = picker.querySelector('.design-color-error');
  let h = 221, s = 1, v = 1;
  const clamp = number => Math.max(0, Math.min(1, number));
  function fromHex(value) {
    const channels = value.slice(1).match(/../g).map(channel => parseInt(channel, 16) / 255);
    const max = Math.max(...channels), min = Math.min(...channels), delta = max - min;
    const [r, g, b] = channels;
    h = delta ? ((max === r ? (g - b) / delta : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4) * 60 + 360) % 360 : h;
    s = max ? delta / max : 0;
    v = max;
  }
  function toHex() {
    const color = offset => {
      const k = (offset + h / 60) % 6;
      return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, '0');
    };
    return `#${color(5)}${color(3)}${color(1)}`;
  }
  function renderColor(apply = false, updateInput = true) {
    const color = toHex();
    picker.style.setProperty('--picker-hue', h);
    picker.style.setProperty('--picker-color', color);
    cursor.style.left = `${s * 100}%`;
    cursor.style.top = `${(1 - v) * 100}%`;
    field.setAttribute('aria-valuenow', String(Math.round(s * 100)));
    field.setAttribute('aria-valuetext', `Насыщенность ${Math.round(s * 100)}%, яркость ${Math.round(v * 100)}%`);
    hue.value = Math.round(h);
    if (updateInput) hex.value = color.toUpperCase();
    if (apply) {
      stage.style.setProperty('--preview-accent', color);
      section.querySelectorAll('[data-design-setting="color"] button[aria-pressed]').forEach(button => button.setAttribute('aria-pressed', String(button === custom)));
      custom.style.setProperty('--swatch', color);
      custom.setAttribute('aria-label', `Свой цвет: ${color.toUpperCase()}`);
    }
    hex.removeAttribute('aria-invalid');
    error.textContent = '';
  }
  function hidePicker(restoreFocus = false) {
    picker.hidden = true;
    custom.setAttribute('aria-expanded', 'false');
    if (restoreFocus) custom.focus({ preventScroll: true });
  }
  custom.addEventListener('click', () => {
    if (!picker.hidden) return hidePicker(true);
    fromHex(stage.style.getPropertyValue('--preview-accent').trim() || '#0052ff');
    renderColor();
    picker.hidden = false;
    custom.setAttribute('aria-expanded', 'true');
    field.focus({ preventScroll: true });
  });
  picker.querySelector('.design-picker-close').addEventListener('click', () => hidePicker(true));
  picker.addEventListener('focusout', event => { if (!picker.contains(event.relatedTarget) && event.relatedTarget !== custom) hidePicker(); });
  document.addEventListener('pointerdown', event => { if (!picker.hidden && !picker.contains(event.target) && !custom.contains(event.target)) hidePicker(); });
  document.addEventListener('focusin', event => { if (!picker.hidden && !picker.contains(event.target) && !custom.contains(event.target)) hidePicker(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !picker.hidden) { event.preventDefault(); hidePicker(true); } });
  const choosePosition = event => {
    const rect = field.getBoundingClientRect();
    s = clamp((event.clientX - rect.left) / rect.width);
    v = 1 - clamp((event.clientY - rect.top) / rect.height);
    renderColor(true);
  };
  field.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    event.preventDefault(); field.focus({ preventScroll: true }); field.setPointerCapture(event.pointerId); choosePosition(event);
  });
  field.addEventListener('pointermove', event => { if (field.hasPointerCapture(event.pointerId)) choosePosition(event); });
  field.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const step = event.shiftKey ? .1 : .01;
    s = clamp(s + (event.key === 'ArrowRight' ? step : event.key === 'ArrowLeft' ? -step : 0));
    v = clamp(v + (event.key === 'ArrowUp' ? step : event.key === 'ArrowDown' ? -step : 0));
    renderColor(true);
  });
  hue.addEventListener('input', () => { h = Number(hue.value); renderColor(true); });
  hex.addEventListener('input', () => {
    const value = hex.value.trim();
    if (/^#?[\da-f]{6}$/i.test(value)) { fromHex('#' + value.replace('#', '')); renderColor(true, false); }
  });
  hex.addEventListener('change', () => {
    let value = hex.value.trim().replace(/^#/, '');
    if (/^[\da-f]{3}$/i.test(value)) value = [...value].map(character => character + character).join('');
    if (/^[\da-f]{6}$/i.test(value)) { fromHex('#' + value); renderColor(true); }
    else { hex.setAttribute('aria-invalid', 'true'); error.textContent = 'Введите 3 или 6 символов: 0–9, A–F.'; }
  });
})();
