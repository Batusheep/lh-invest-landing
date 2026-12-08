import { LoaderCircle, Check, Pause, Play } from 'lucide';

/**
 * Agent steps — vanilla adaptation of AI Loading State by Kokonut UI (MIT).
 * https://kokonutui.com/docs/ai/ai-loading
 * Original cadence: 750ms per log line. Plays once and retains the final frame.
 * Attribution and licence: ../licenses/kokonut-ui-MIT.txt
 */
const iconSvg = icon => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icon.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).filter(([key]) => key !== 'key').map(([key, value]) => `${key}="${value}"`).join(' ')}/>`).join('') + '</svg>';
(() => {
  const root = document.querySelector('[data-agent-steps]');
  if (!root) return;
  const rows = [...root.querySelectorAll('.agent-step')];
  const title = root.querySelector('.agent-title');
  const playback = root.querySelector('.agent-playback');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let step = 0;
  let line = 0;
  let timer;
  let visible = false;
  let paused = false;
  const data = rows.map(row => {
    const heading = row.querySelector('h3');
    const label = heading.textContent;
    // Keep an unfragmented accessible label alongside the reference's letter wave.
    heading.setAttribute('aria-label', label);
    heading.replaceChildren(...Array.from(label, (char, index) => {
      const span = document.createElement('span');
      span.textContent = char;
      span.setAttribute('aria-hidden', 'true');
      span.style.animationDelay = `${index * .05}s`;
      return span;
    }));
    row.querySelector('.agent-step-icon').innerHTML = iconSvg(LoaderCircle).replace('<svg ', '<svg class="agent-spinner" ') + iconSvg(Check).replace('<svg ', '<svg class="agent-check" ').replace('<path ', '<path pathLength="1" ');
    return { row, label, log: row.querySelector('.agent-log'), lines: [...row.querySelectorAll('.agent-log p')] };
  });
  function render() {
    const done = step >= rows.length;
    title.textContent = done ? 'Ядро подключено' : 'Подключаем готовое ядро';
    root.dataset.state = done ? 'done' : 'running';
    playback.innerHTML = iconSvg(done || paused ? Play : Pause);
    playback.setAttribute('aria-pressed', String(paused));
    playback.setAttribute('aria-label', done ? 'Повторить анимацию' : paused ? 'Продолжить анимацию' : 'Приостановить анимацию');
    data.forEach((item, index) => {
      const status = index < step ? 'done' : index === step ? 'running' : 'pending';
      item.row.dataset.status = status;
      const count = status === 'running' ? line : 0;
      item.log.style.height = count ? `${6 + Math.min(count, 3) * 26}px` : '0px';
      item.log.setAttribute('aria-hidden', String(!count));
      item.lines.forEach((entry, i) => {
        const shown = i < count;
        if (shown && entry.hidden) entry.classList.add('is-arriving');
        else entry.classList.remove('is-arriving');
        entry.hidden = !shown;
      });
    });
  }
  function sync() {
    clearTimeout(timer);
    const active = visible && !document.hidden && !paused && !reduced.matches && step < rows.length;
    root.classList.toggle('is-paused', !active && step < rows.length);
    if (!active) return;
    timer = setTimeout(() => {
      if (line < data[step].lines.length) line++;
      else { step++; line = 0; }
      render();
      sync();
    }, 750);
  }
  function preferenceChanged() {
    if (reduced.matches) { step = rows.length; line = 0; }
    playback.hidden = reduced.matches;
    render();
    sync();
  }
  playback.addEventListener('click', () => {
    if (step >= rows.length) { step = 0; line = 0; paused = false; }
    else paused = !paused;
    render();
    sync();
  });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: .1 }).observe(root);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', preferenceChanged);
  preferenceChanged();
})();
