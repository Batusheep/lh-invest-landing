import { createMorph } from 'morphicons/dom';
import { createConnectionTitles } from './hero-connection-titles.js';
// From Uiverse.io by mrhyddenn - https://uiverse.io/mrhyddenn/black-bullfrog-16
// MIT License, Copyright (c) mrhyddenn
// SVG equivalents of the twelve CSS blades allow a continuous geometry morph.
const bladePaths = Array.from({ length: 12 }, (_, i) => {
  const angle = i * Math.PI / 6;
  const point = radius => `${12 - Math.sin(angle) * radius} ${12 + Math.cos(angle) * radius}`;
  // Leave room for rounded stroke caps inside the SVG and badge.
  return `M${point(4.5)}L${point(9.5)}`;
});
const checkPoints = [[5, 12], [9, 16], [19, 6]];
const checkPoint = t => {
  const part = t <= 2 / 7 ? 0 : 1;
  const u = part === 0 ? t * 7 / 2 : (t - 2 / 7) * 7 / 5;
  return checkPoints[part].map((v, axis) => v + (checkPoints[part + 1][axis] - v) * u);
};
const checkPaths = bladePaths.map((_, i) => {
  const a = i / 12, b = (i + 1) / 12;
  return `M${checkPoint(a).join(' ')}${a < 2 / 7 && b > 2 / 7 ? 'L9 16' : ''}L${checkPoint(b).join(' ')}`;
});

(() => {
  'use strict';
  const root = document.querySelector('.hero-composition');
  if (!root || !Element.prototype.animate || !window.IntersectionObserver) return;
  const scene = root.querySelector('.hero-scene');
  const slots = [...scene.querySelectorAll('.hero-slot')];
  const connectionTitles = createConnectionTitles(slots);
  const core = scene.querySelector('.hero-core-tile');
  const coreTile = core;
  core.parentElement.removeAttribute('aria-hidden');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 760px)');
  const INTRO = 4800;
  const PLAYBACK_RATE = .5;
  // Desktop uses all eight; mobile retains only the original three scenes.
  let order = [];
  const introAnimations = [];
  const statusIcons = slots.map(slot => {
    const badge = slot.querySelector('.hero-status');
    const svg = badge.querySelector('svg');
    svg.replaceChildren();
    const blades = bladePaths.map((d, i) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      path.style.setProperty('--blade-delay', `${i * .083}s`);
      svg.append(path);
      return { path, morph: createMorph(path, d, { reducedMotion: 'user' }), opacity: 1 };
    });
    return { badge, svg, blades, state: 'idle' };
  });
  const ease = value => 1 - (1 - value) ** 3;
  const paintStatus = (index, progress) => {
    const icon = statusIcons[index];
    const state = progress < 300 ? 'idle' : progress < 1950 ? 'loading' : progress < 2350 ? 'morphing' : progress < 2850 ? 'done' : 'idle';
    if (state !== icon.state) {
      if (state === 'morphing') icon.blades.forEach(blade => { blade.opacity = Number(getComputedStyle(blade.path).opacity); });
      if (state === 'loading') icon.blades.forEach((blade, i) => { blade.morph.set(bladePaths[i]); blade.path.style.opacity = ''; });
      if (state === 'done') icon.blades.forEach((blade, i) => { blade.morph.set(checkPaths[i]); blade.path.style.opacity = '1'; });
      icon.badge.dataset.state = state;
      icon.state = state;
    }
    if (state === 'morphing') {
      const p = ease((progress - 1950) / 400);
      icon.blades.forEach((blade, i) => {
        blade.morph.seek(checkPaths[i], p);
        blade.path.style.opacity = String(blade.opacity + (1 - blade.opacity) * p);
      });
    }
  };
  let time = 0;
  let previous = null;
  let raf = 0;
  let visible = false;
  const runs = new Map();
  const pressAnimations = new Map();
  let heldTransitions = [];
  let introFinished = false;

  const updateOutline = () => {
    if (narrow.matches) return;
    const width = scene.clientWidth;
    const height = scene.clientHeight;
    if (!width || !height) return;
    const bounds = scene.getBoundingClientRect();
    const outline = scene.querySelector('.hero-outline');
    const border = scene.querySelector('.hero-outline-border');
    outline.setAttribute('viewBox', `0 0 ${width} ${height}`);
    border.setAttribute('x', '.5');
    border.setAttribute('y', '.5');
    border.setAttribute('width', width - 1);
    border.setAttribute('height', height - 1);
    border.setAttribute('rx', '15.5');
    // Use real CSS pixels, with stroke centers on half-pixels, rather than a
    // stretched 1000×400 drawing whose perimeter becomes unevenly antialiased.
    const columns = ['.hero-slot--catalog', '.hero-core', '.hero-slot--documents', '.hero-slot--integrations']
      .map(selector => Math.round(scene.querySelector(selector).getBoundingClientRect().left - bounds.left - .5) + .5);
    const middle = Math.floor(height / 2) + .5;
    const verticals = columns.map(x => `M${x} .5V${height - .5}`).join('');
    scene.querySelector('.hero-outline-guides').setAttribute('d', `${verticals}M.5 ${middle}H${columns[1]}M${columns[2]} ${middle}H${width - .5}`);
  };

  const addAnimation = (element, frames, options) => {
    const animation = element.animate(frames, { fill: 'both', ...options });
    animation.pause();
    animation.currentTime = 0;
    introAnimations.push(animation);
  };

  const buildIntro = () => {
    introAnimations.forEach(animation => animation.cancel());
    introAnimations.length = 0;
    introFinished = time >= INTRO;
    scene.classList.toggle('is-launching', !introFinished && !reduced.matches && !narrow.matches);
    if (reduced.matches || narrow.matches) return;
    const sceneBox = scene.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    const titleBox = document.querySelector('#hero-title').getBoundingClientRect();
    slots.forEach((slot, i) => {
      const fragment = slot.querySelector('.hero-fragment');
      const box = fragment.getBoundingClientRect();
      // Alternate edge and central lanes. Every keyframe moves downward.
      const lane = [.16, .43, .28, .64, .84, .57, .36, .74][i];
      const center = Math.max(box.width / 2 + 20, Math.min(viewportWidth - box.width / 2 - 20, viewportWidth * lane));
      const x = center - (box.left + box.width / 2);
      const startY = -window.scrollY - box.bottom - 80 - (i % 3) * 70;
      const passY = Math.min(-40, titleBox.top + 60 + (i % 3) * 90 - box.top);
      const tilt = (i % 2 ? 1 : -1) * (4 + i % 3);
      const delay = 100 + i * 95;
      addAnimation(fragment, [
        { opacity: 0, transform: `translate(${x}px, ${startY}px) rotate(${tilt}deg) scale(.92)`, backdropFilter: 'blur(14px) saturate(135%)' },
        { opacity: 1, offset: .08 },
        { opacity: 1, transform: `translate(${x * .8}px, ${passY}px) rotate(${tilt * .55}deg) scale(.96)`, backdropFilter: 'blur(14px) saturate(135%)', offset: .48 },
        { opacity: 1, transform: `translate(${x * .15}px, -22px) rotate(${tilt * .12}deg) scale(.99)`, backdropFilter: 'blur(10px) saturate(120%)', offset: .84 },
        { opacity: 1, transform: 'translate(0, 0) rotate(0deg) scale(1)', backdropFilter: 'blur(0px) saturate(100%)' }
      ], { delay, duration: 3400, easing: 'cubic-bezier(.22, .45, .25, 1)' });
      const panel = fragment.querySelector('.ui-panel, .ui-offer');
      if (panel) addAnimation(panel, [
        { backgroundColor: 'rgba(255,255,255,.42)', borderColor: 'rgba(255,255,255,.72)' },
        { backgroundColor: 'rgba(255,255,255,.42)', borderColor: 'rgba(255,255,255,.72)', offset: .78 },
        { backgroundColor: '#ffffff', borderColor: '#dce2ea' }
      ], { delay, duration: 3400, easing: 'ease' });
    });
    addAnimation(scene.querySelector('.hero-core-tile'), [
      { opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'scale(1)' }
    ], { delay: 900, duration: 850, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    addAnimation(scene.querySelector('.hero-scene-surface'), [
      { opacity: 0 }, { opacity: 1 }
    ], { delay: 2800, duration: 1300 });
    addAnimation(scene.querySelector('.hero-outline-border'), [
      { strokeDashoffset: '1', opacity: 0 },
      { strokeDashoffset: '.98', opacity: 1, offset: .08 },
      { strokeDashoffset: '0', opacity: 1 }
    ], { delay: 2800, duration: 1400, easing: 'cubic-bezier(.25, .1, .25, 1)' });
    addAnimation(scene.querySelector('.hero-outline-guides'), [
      { opacity: 0 }, { opacity: 1 }
    ], { delay: 3300, duration: 900 });
    addAnimation(scene.querySelector('.hero-outline-border'), [
      { stroke: '#ccd5e4' }, { stroke: '#6f98ed', offset: .45 }, { stroke: '#ccd5e4' }
    ], { delay: 4200, duration: 600 });
    introAnimations.forEach(animation => { animation.currentTime = Math.min(time, INTRO); });
  };

  const resetSlot = index => {
    connectionTitles.reset(index);
    const slot = slots[index];
    slot.dataset.phase = 'detail';
    slot.dataset.trigger = '';
    slot.setAttribute('aria-busy', 'false');
    const icon = statusIcons[index];
    icon.badge.dataset.state = 'idle';
    icon.state = 'idle';
    icon.blades.forEach((blade, i) => { blade.morph.set(bladePaths[i]); blade.path.style.opacity = ''; });
  };
  const clearSlots = () => slots.forEach((_, index) => resetSlot(index));
  const updateInteraction = () => {
    const ready = introFinished || reduced.matches;
    scene.classList.toggle('is-interactive', ready);
    core.setAttribute('aria-disabled', String(!ready));
    core.tabIndex = ready ? 0 : -1;
    slots.forEach((slot, index) => {
      slot.setAttribute('aria-disabled', String(!ready));
      slot.tabIndex = ready && order.includes(index) ? 0 : -1;
    });
  };
  const paintRun = (index, progress) => {
    const phase = progress < 300 ? 'detail' : progress < 850 ? 'wireframe' : progress < 1550 ? 'skeleton' : 'detail';
    if (slots[index].dataset.phase !== phase) slots[index].dataset.phase = phase;
    connectionTitles.paint(index, progress);
    paintStatus(index, progress);
  };
  const paint = () => {
    if (!introFinished) {
      introAnimations.forEach(animation => { animation.currentTime = Math.min(time, INTRO); });
      introFinished = time >= INTRO;
      if (introFinished) { scene.classList.remove('is-launching'); updateInteraction(); }
    }
    if (time < INTRO) return;
    for (const [index, run] of runs) {
      const progress = time - run.start + run.offset;
      if (progress >= 3000) { runs.delete(index); resetSlot(index); }
      else paintRun(index, progress);
    }
  };
  const activate = index => {
    if (!introFinished || !order.includes(index) || runs.has(index) || statusIcons[index].feedbackTimer) return;
    const slot = slots[index];
    const fragment = slot.querySelector('.hero-fragment');
    if (reduced.matches) {
      // Reduced motion keeps the finished UI stable, with a brief success state.
      resetSlot(index);
      paintStatus(index, 2400);
      clearTimeout(statusIcons[index].feedbackTimer);
      statusIcons[index].feedbackTimer = setTimeout(() => {
        statusIcons[index].feedbackTimer = null;
        resetSlot(index);
      }, 1000);
      return;
    }
    const currentScale = getComputedStyle(fragment).scale;
    pressAnimations.get(index)?.cancel();
    const press = fragment.animate([
      { scale: currentScale === 'none' ? '1' : currentScale },
      { scale: '.95', offset: .3 },
      { scale: '1' }
    ], { duration: 300, easing: 'ease', fill: 'none' });
    pressAnimations.set(index, press);
    press.onfinish = () => { if (pressAnimations.get(index) === press) pressAnimations.delete(index); };
    // One run per card: further clicks are ignored until this run finishes.
    resetSlot(index);
    void statusIcons[index].badge.offsetWidth;
    runs.set(index, { start: time, offset: 300 });
    slot.dataset.trigger = 'manual';
    slot.setAttribute('aria-busy', 'true');
    paintRun(index, 300);
  };
  slots.forEach((slot, index) => {
    slot.removeAttribute('aria-hidden');
    slot.setAttribute('role', 'button');
    const title = slot.querySelector('.ui-title, .ui-offer-name')?.textContent.trim() || 'Счёт и операции';
    slot.setAttribute('aria-label', `Воспроизвести сценарий: ${title}`);
    slot.addEventListener('click', () => activate(index));
    slot.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      if (!event.repeat) activate(index);
    });
  });

  const activateAll = () => {
    if (!introFinished || !order.some(index => !runs.has(index) && !statusIcons[index].feedbackTimer)) return;
    if (!reduced.matches) {
      pressAnimations.get('logo')?.cancel();
      const press = coreTile.animate([{ scale: '1' }, { scale: '.95', offset: .3 }, { scale: '1' }],
        { duration: 300, easing: 'ease', fill: 'none' });
      pressAnimations.set('logo', press);
      press.onfinish = () => { if (pressAnimations.get('logo') === press) pressAnimations.delete('logo'); };
    }
    order.forEach(activate);
  };
  core.removeAttribute('aria-hidden');
  core.setAttribute('role', 'button');
  core.setAttribute('aria-label', 'Воспроизвести все сценарии');
  core.addEventListener('click', activateAll);
  core.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (!event.repeat) activateAll();
  });

  const tick = stamp => {
    if (previous !== null) time += Math.min(stamp - previous, 80) * PLAYBACK_RATE;
    previous = stamp;
    paint();
    raf = requestAnimationFrame(tick);
  };

  const sync = () => {
    const running = visible && !document.hidden && !reduced.matches;
    scene.classList.toggle('is-running', running);
    if (running && !raf) {
      heldTransitions.forEach(animation => { if (animation.playState === 'paused') animation.play(); });
      heldTransitions = [];
      previous = null;
      raf = requestAnimationFrame(tick);
    } else if (!running && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
      previous = null;
      heldTransitions = scene.getAnimations({ subtree: true }).filter(animation => !introAnimations.includes(animation) && animation.playState === 'running');
      heldTransitions.forEach(animation => animation.pause());
    }
    root.dataset.playback = reduced.matches ? 'reduced' : running ? 'running' : 'suspended';
  };

  const configure = () => {
    // Breakpoint changes never replay an already-started assembly.
    if (narrow.matches || reduced.matches) time = Math.max(time, INTRO);
    heldTransitions.forEach(animation => animation.cancel());
    heldTransitions = [];
    order = narrow.matches ? [0, 2, 1] : [0, 5, 2, 3, 6, 7, 1, 4];
    updateOutline();
    buildIntro();
    clearSlots();
    runs.clear();
    pressAnimations.forEach(animation => animation.cancel());
    pressAnimations.clear();
    updateInteraction();
    if (!reduced.matches) paint();
    sync();
  };

  const observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    sync();
  }, { threshold: 0 });
  observer.observe(scene);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', configure);
  narrow.addEventListener('change', configure);
  const refreshGeometry = () => {
    updateOutline();
    if (time < INTRO && !narrow.matches && !reduced.matches) { buildIntro(); paint(); }
  };
  window.addEventListener('resize', refreshGeometry);
  // Container-query layout may settle after the viewport resize event.
  // Observe the actual canvas so the SVG always uses its final dimensions.
  const geometryObserver = window.ResizeObserver ? new ResizeObserver(refreshGeometry) : null;
  geometryObserver?.observe(scene);
  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(raf);
    geometryObserver?.disconnect();
    statusIcons.forEach(icon => { clearTimeout(icon.feedbackTimer); icon.blades.forEach(blade => blade.morph.destroy()); });
    pressAnimations.forEach(animation => animation.cancel());
  }, { once: true });
  configure();
})();
