// Labels describe the actual eight UI modules; timing uses the hero's shared clock.
const modules = {
  profile: ['ролей пользователей'],
  catalog: ['каталога предложений'],
  operations: ['счетов и операций'],
  documents: ['документов'],
  audit: ['журнала действий'],
  integrations: ['интеграций'],
  withdraw: ['вывода средств'],
  switcher: ['мультиаккаунта']
};

export function createConnectionTitles(slots) {
  const titles = slots.map(slot => {
    const module = Object.keys(modules).find(name => slot.classList.contains(`hero-slot--${name}`));
    const heading = document.createElement('div');
    heading.className = 'hero-connection-heading';
    heading.setAttribute('aria-hidden', 'true');
    const letters = [];
    ['Подключение', ...modules[module]].forEach(text => {
      const line = document.createElement('span');
      line.className = 'hero-connection-line';
      for (const char of text) {
        const letter = document.createElement('span');
        letter.textContent = char;
        letter.style.visibility = 'hidden';
        line.append(letter);
        letters.push(letter);
      }
      heading.append(line);
    });
    slot.querySelector('.hero-fragment').append(heading);
    return { letters, count: 0 };
  });

  const setCount = (index, count) => {
    const title = titles[index];
    if (count === title.count) return;
    title.letters.forEach((letter, i) => {
      if ((i < count) !== (i < title.count)) letter.style.visibility = i < count ? 'visible' : 'hidden';
    });
    title.count = count;
  };
  return {
    // At playback rate .5 the complete title takes 520ms of visible time.
    paint(index, progress) {
      const count = Math.floor(Math.max(0, Math.min(1, (progress - 300) / 260)) * titles[index].letters.length);
      setCount(index, count);
    },
    reset(index) { setCount(index, 0); }
  };
}
