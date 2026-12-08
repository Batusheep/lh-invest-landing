(() => {
'use strict';
const { modules, screens } = window.DinamikaData;

const $ = s => document.querySelector(s);
const scene = $('.scene');
const story = $('.story');
const nav = $('#module-nav');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 760px)');
const base = './assets/platform/';
const assetUrl = path => path.startsWith('../') ? path : base + path;
const steps = [0, .85, 1.57, 2.29, 3.01, 3.73, 4.45, 5.17];
let current = -1, color = 'blue', layout = 'cards';
let animations = [], imageRevision = 0, textRevision = 0;
const preload = [];
Object.values(screens).concat(['blue','purple','green','black'].flatMap(c => ['cards','list'].map(l => `custom-${c}-${l}.svg`))).forEach(path => {
  const image = new Image(); image.src = assetUrl(path); preload.push(image);
});

const headerHeight = () => $('.header').getBoundingClientRect().height;
function goTo(index) {
  if (mobile.matches) {
    (index === 7 ? $('#mobile-custom') : index === 0 ? $('#top') : $(`#mobile-module-${index}`))?.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
  } else {
    const top = story.getBoundingClientRect().top + scrollY - headerHeight() + steps[index] * innerHeight + (index ? 2 : 0);
    scrollTo({ top, behavior: reduced.matches ? 'instant' : 'smooth' });
  }
}
modules.forEach((m, i) => {
  const b = document.createElement('button');
  b.className = 'module-step'; b.type = 'button'; b.textContent = String(i + 1).padStart(2, '0');
  b.setAttribute('aria-label', `${i + 1}. ${m.short}`); b.title = m.short;
  b.addEventListener('click', () => goTo(i + 1)); nav.append(b);
});
document.querySelectorAll('[data-go]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); const index = Number(a.dataset.go); goTo(index);
  history.replaceState(null, '', index === 7 ? '#customization' : '#modules');
}));
$('.header .brand').addEventListener('click', e => { e.preventDefault(); goTo(0); history.replaceState(null, '', location.href.split('#')[0]); });

async function changeScreen(file, alt, direction = 1, instant = false) {
  const revision = ++imageRevision;
  const image = new Image(); image.src = assetUrl(file);
  try { await image.decode(); } catch { return; }
  if (revision !== imageRevision) return;
  const old = $('#screen'), next = $('#screen-next');
  animations.forEach(a => a.cancel()); animations = [];
  if (instant || reduced.matches || mobile.matches) {
    old.src = image.src; old.alt = alt; next.hidden = true; return;
  }
  next.src = image.src; next.hidden = false;
  const options = { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' };
  const a = old.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${-direction * 28}px)`, opacity: 0 }], options);
  const b = next.animate([{ transform: `translateY(${direction * 36}px)`, opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], options);
  animations = [a,b]; await b.finished.catch(() => {});
  if (revision !== imageRevision) return;
  old.src = image.src; old.alt = alt; next.hidden = true;
  animations.forEach(item => item.cancel()); animations = [];
}

async function setModuleText(m, direction, instant) {
  const revision = ++textRevision, el = $('#module-text');
  el.getAnimations({ subtree: true }).forEach(a => a.cancel());
  if (!instant && !reduced.matches) {
    await el.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${-direction * 28}px)`, opacity: 0 }], { duration: 150 }).finished.catch(() => {});
  }
  if (revision !== textRevision) return;
  $('#module-title').innerHTML = m.title; $('#module-description').textContent = m.description;
  if (!instant && !reduced.matches) {
    $('#module-title').animate([{ transform: `translateY(${direction * 40}px)`, opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 550, easing: 'cubic-bezier(.16,1,.3,1)' });
    $('#module-description').animate([{ transform: `translateY(${direction * 28}px)`, opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 600, delay: 50, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  }
}

function setState(index, instant = false) {
  if (index === current) return;
  const previous = current, direction = index > current ? 1 : -1;
  current = index;
  scene.classList.toggle('is-module', index > 0 && index < 7); scene.classList.toggle('is-custom', index === 7);
  document.querySelectorAll('.copy-state').forEach(el => { el.hidden = el.dataset.copy !== (index === 0 ? '0' : index === 7 ? '7' : 'modules'); });
  if (index > 0 && index < 7) {
    const m = modules[index - 1];
    setModuleText(m, direction, instant || previous === 0 || previous === 7 || previous < 0);
    $('#chapter-number').textContent = String(index).padStart(2, '0');
    [...nav.children].forEach((el, i) => {
      if (i === index - 1) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
      el.classList.toggle('is-past', i < index - 1);
    });
    changeScreen(screens[m.key], `Интерфейс: ${m.short}`, direction, instant);
  } else if (index === 7) {
    ++textRevision; changeScreen(`custom-${color}-${layout}.svg`, 'Каталог с выбранным оформлением', direction, instant);
  } else {
    ++textRevision; changeScreen(screens.overview, 'Обзор портфеля инвестиционной платформы', direction, instant);
  }
}
function update() {
  if (mobile.matches) return;
  const y = Math.max(0, (-story.getBoundingClientRect().top + headerHeight()) / innerHeight);
  let index = 0; steps.forEach((step, i) => { if (y >= step) index = i; });
  setState(index);
}
let ticking = false;
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { update(); ticking = false; }); } }, { passive: true });

const colorNames = { blue:'Синий', purple:'Фиолетовый', green:'Зелёный', black:'Графитовый' };
document.querySelectorAll('[data-color]').forEach(b => b.addEventListener('click', () => {
  color = b.dataset.color;
  document.querySelectorAll('[data-color]').forEach(el => el.setAttribute('aria-pressed', String(el === b)));
  $('#color-name').textContent = colorNames[color]; updateDesign();
}));
document.querySelectorAll('[data-layout]').forEach(b => b.addEventListener('click', () => {
  layout = b.dataset.layout;
  document.querySelectorAll('[data-layout]').forEach(el => el.setAttribute('aria-pressed', String(el === b))); updateDesign();
}));
function updateDesign() {
  changeScreen(`custom-${color}-${layout}.svg`, `Каталог: ${colorNames[color].toLowerCase()} акцент, ${layout === 'cards' ? 'карточки' : 'список'}`);
  $('#design-status').textContent = `${colorNames[color]} акцент. Композиция: ${layout === 'cards' ? 'карточки' : 'список'}.`;
}

// Simple sequential fallback for small screens; desktop remains the primary experience.
const customCopy = $('[data-copy="7"]'), visual = $('.visual-column'), copyColumn = $('.copy-column'), inner = $('.scene-inner');
let mobileContainer;
function applyViewport() {
  if (mobile.matches) {
    current = -1; setState(0, true);
    if (!mobileContainer) {
      mobileContainer = document.createElement('div'); mobileContainer.id = 'mobile-content';
      modules.forEach((m, i) => {
        const section = document.createElement('section'); section.className = 'mobile-module'; section.id = `mobile-module-${i + 1}`;
        section.innerHTML = `<div class="chapter-line"><span class="chapter-number">0${i + 1}<span class="chapter-total"> / 06</span></span></div><h2>${m.title}</h2><p class="lead">${m.description}</p><img src="${assetUrl(screens[m.key])}" width="1000" height="740" loading="lazy" alt="Интерфейс: ${m.short}">`;
        mobileContainer.append(section);
      });
      const section = document.createElement('section'); section.id = 'mobile-custom'; section.className = 'mobile-custom'; mobileContainer.append(section); story.after(mobileContainer);
    }
    if (!$('#mobile-hero-visual')) {
      const clone = visual.cloneNode(true); clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id')); clone.id = 'mobile-hero-visual';
      const images = clone.querySelectorAll('img'); images[0].src = assetUrl(screens.overview); images[0].alt = 'Обзор портфеля инвестиционной платформы'; images[1].remove(); inner.append(clone);
    }
    $('#mobile-custom').append(customCopy, visual); customCopy.hidden = false; mobileContainer.hidden = false;
    changeScreen(`custom-${color}-${layout}.svg`, 'Оформление платформы', 1, true);
  } else {
    if (mobileContainer) mobileContainer.hidden = true;
    copyColumn.append(customCopy); inner.append(visual); $('#mobile-hero-visual')?.remove(); current = -1; update();
  }
}
addEventListener('resize', update); mobile.addEventListener('change', applyViewport); applyViewport();
if (location.hash === '#customization' || location.hash === '#modules') requestAnimationFrame(() => goTo(location.hash === '#customization' ? 7 : 1));
})();
