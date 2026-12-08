(() => {
  document.querySelectorAll('.contact-form').forEach(form => {
  const picker = form.querySelector('[type=file]');
  const upload = form.querySelector('.contact-upload');
  upload.addEventListener('click', () => picker.click());
  const list = form.querySelector('.contact-file-list');
  const error = form.querySelector('.contact-error');
  const status = form.querySelector('.contact-status');
  const submit = form.querySelector('[type=submit]');
  let files = [];
  const render = () => {
    list.replaceChildren();
    files.forEach((file, index) => {
      const row = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = file.name;
      const size = document.createElement('small');
      size.textContent = `${(file.size / 1024 / 1024).toFixed(1)} МБ`;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'button-icon button-icon-secondary';
      remove.setAttribute('aria-label', `Удалить файл ${file.name}`);
      remove.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg>';
      remove.addEventListener('click', () => {
        files.splice(index, 1); error.textContent = ''; status.textContent = ''; render();
        (list.querySelectorAll('button')[Math.min(index, files.length - 1)] || upload).focus();
      });
      row.append(name, size, remove); list.append(row);
    });
  };
  picker.addEventListener('change', () => {
    const added = [...picker.files].filter(file => !files.some(old => old.name === file.name && old.size === file.size && old.lastModified === file.lastModified));
    if ([...files, ...added].reduce((sum, file) => sum + file.size, 0) > 20 * 1024 * 1024) {
      error.textContent = 'Общий размер файлов превышает 20 МБ. Выберите файлы меньшего размера или удалите часть вложений.';
    } else { files.push(...added); error.textContent = ''; render(); }
    picker.value = ''; status.textContent = '';
  });
  submit.disabled = false;
  form.addEventListener('input', () => { status.textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (submit.disabled || !form.reportValidity()) return;
    submit.disabled = true;
    status.textContent = 'Отправляем заявку…';
    setTimeout(() => {
      form.reset();
      files = [];
      render();
      error.textContent = '';
      submit.disabled = false;
      status.textContent = 'Спасибо! Ваша заявка оформлена.';
    }, 650);
  });
  });
})();
