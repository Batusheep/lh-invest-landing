(() => {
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
  panel.innerHTML = `<header><strong>Оставить правку</strong><button type="button" class="button-icon button-icon-ghost" aria-label="Закрыть">×</button></header>
    <form class="review-form">
      <div class="review-fields">
        <label class="review-label">Что нужно изменить?<textarea class="review-comment" required maxlength="20000" placeholder="Опишите правку подробно…"></textarea></label>
        <div class="review-drop"><strong>Прикрепить скриншоты</strong><small>Ctrl + V, перетащить или выбрать файлы. До 5 изображений, по 5 МБ.</small><input class="review-picker" type="file" accept="image/png,image/jpeg,image/webp" multiple tabindex="-1" aria-label="Скриншоты"><button type="button" class="button button-secondary button-compact review-choose">Выбрать файлы</button></div>
        <div class="review-files"></div><input class="review-trap" tabindex="-1" autocomplete="off" aria-hidden="true">
      </div>
      <div class="review-actions"><p class="review-status" role="status" aria-live="polite"></p><button type="submit" class="button button-primary review-send">Отправить правку</button></div>
    </form>`;
  const form = panel.querySelector('.review-form'), comment = panel.querySelector('.review-comment');
  const picker = panel.querySelector('.review-picker'), choose = panel.querySelector('.review-choose');
  const drop = panel.querySelector('.review-drop'), list = panel.querySelector('.review-files');
  const status = panel.querySelector('.review-status'), send = panel.querySelector('.review-send');
  const close = panel.querySelector('header button');
  const files = [];
  let busy = false, requestId = crypto.randomUUID(), transport = null, sentToken = null, timer = null;
  const hide = () => { panel.hidden = true; button.setAttribute('aria-expanded','false'); button.focus({ preventScroll: true }); };
  button.setAttribute('aria-expanded','false');
  button.addEventListener('click', () => {
    if (!panel.hidden) return hide();
    panel.hidden = false; button.setAttribute('aria-expanded','true'); close.focus();
  });
  close.addEventListener('click', hide);
  document.addEventListener('click', event => {
    if (!panel.hidden && !panel.contains(event.target) && !button.contains(event.target)) {
      panel.hidden = true; button.setAttribute('aria-expanded','false');
      if (panel.contains(document.activeElement)) button.focus({preventScroll:true});
    }
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) hide(); });
  function render() {
    list.replaceChildren();
    files.forEach((f,i) => {
      const row=document.createElement('div'); row.className='review-file';
      const img=document.createElement('img'); img.src=f.url; img.alt='Скриншот';
      const name=document.createElement('span'); name.textContent=f.file.name;
      const del=document.createElement('button'); del.type='button'; del.className='button button-secondary button-compact';
      del.textContent='Удалить'; del.disabled=busy;
      del.onclick=()=>{URL.revokeObjectURL(f.url);files.splice(i,1);requestId=crypto.randomUUID();render();};
      row.append(img,name,del); list.append(row);
    });
  }
  function add(batch) {
    if(busy) return;
    status.textContent='';
    for(const file of batch){
      if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024||files.length>=5){
        status.textContent='Можно добавить не более 5 скриншотов PNG, JPG или WebP до 5 МБ каждый.';continue;
      }
      files.push({file,url:URL.createObjectURL(file)});requestId=crypto.randomUUID();
    }
    render();
  }
  choose.onclick=()=>picker.click();
  picker.onchange=()=>{add(picker.files);picker.value='';};
  comment.addEventListener('input',()=>{requestId=crypto.randomUUID();});
  panel.addEventListener('paste',e=>{
    const images=[...e.clipboardData.items].filter(i=>i.kind==='file'&&i.type.startsWith('image/')).map(i=>i.getAsFile()).filter(Boolean);
    if(images.length){e.preventDefault();add(images);}
  });
  drop.ondragover=e=>{e.preventDefault();drop.classList.add('drag');};
  drop.ondragleave=()=>drop.classList.remove('drag');
  drop.ondrop=e=>{e.preventDefault();drop.classList.remove('drag');add(e.dataTransfer.files);};
  const encode=file=>new Promise((resolve,reject)=>{
    const r=new FileReader();r.onload=()=>resolve({type:file.type,data:String(r.result).split(',')[1]});r.onerror=reject;r.readAsDataURL(file);
  });
  function lock(value){busy=value;send.disabled=value;picker.disabled=value;choose.disabled=value;comment.readOnly=value;render();}
  function finish(ok){
    clearTimeout(timer);timer=null;transport?.remove();transport=null;sentToken=null;
    lock(false);
    if(!ok){status.textContent='Не удалось подтвердить отправку. Попробуйте ещё раз — текст и скриншоты сохранены.';return;}
    comment.value='';files.forEach(f=>URL.revokeObjectURL(f.url));files.length=0;render();requestId=crypto.randomUUID();status.textContent='';
    if(!panel.hidden)hide();
  }
  window.addEventListener('message',event=>{
    if(!busy||!sentToken||event.data?.type!=='lh-review-result'||event.data.token!==sentToken)return;
    if(!/^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.googleusercontent\.com$/i.test(event.origin))return;
    // The Apps Script HTML response runs in nested Google frames. A per-attempt nonce binds its acknowledgement.
    finish(event.data.ok===true);
  });
  form.onsubmit=async e=>{
    e.preventDefault();if(busy||!comment.value.trim())return;
    if(!endpoint){status.textContent='Отправка пока недоступна.';return;}
    lock(true);status.textContent='Отправляем…';
    try{
      const payload={id:requestId,comment:comment.value,images:await Promise.all(files.map(f=>encode(f.file))),page:location.protocol==='file:'?'local preview':location.origin+location.pathname,viewport:innerWidth+' × '+innerHeight,trap:panel.querySelector('.review-trap').value};
      sentToken=crypto.randomUUID();
      transport=document.createElement('iframe');transport.hidden=true;transport.name='lh-review-'+sentToken;transport.title='Отправка правки';document.body.append(transport);
      const post=document.createElement('form');post.hidden=true;post.method='POST';post.action=endpoint;post.target=transport.name;
      const field=document.createElement('input');field.name='payload';field.value=JSON.stringify({token:sentToken,payload});field.type='hidden';post.append(field);document.body.append(post);
      timer=setTimeout(()=>finish(false),90000);
      try{post.submit();}finally{post.remove();}
    }catch{finish(false);}
  };
  document.body.append(button,panel);
})();