(() => {
 const media=matchMedia('(max-width:760px)');
 const toggle=document.querySelector('.menu-toggle');
 const syncMenu=()=>document.body.classList.toggle('mobile-menu-open',media.matches&&toggle?.getAttribute('aria-expanded')==='true');
 if(toggle)new MutationObserver(syncMenu).observe(toggle,{attributes:true,attributeFilter:['aria-expanded']});
 media.addEventListener('change',syncMenu);
 document.querySelector('.header-cta')?.addEventListener('click',()=>{if(toggle?.getAttribute('aria-expanded')==='true')toggle.click()});
 for(const track of document.querySelectorAll('.capabilities-grid,.benefits-cards,.team-benefits')){
  const cards=[...track.children].filter(x=>x.matches('article'));if(!cards.length)continue;
  const dots=document.createElement('div');dots.className='mobile-pagination';dots.setAttribute('aria-label','Страницы карточек');
  const buttons=cards.map((card,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`Карточка ${i+1}`);b.addEventListener('click',()=>track.scrollTo({left:card.offsetLeft-cards[0].offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));dots.append(b);return b});
  if(track.matches('.benefits-cards')){const wrap=document.createElement('div');wrap.style.minWidth='0';track.before(wrap);wrap.append(track,dots)}else track.after(dots);const update=()=>{let best=0;cards.forEach((c,i)=>{if(Math.abs(c.offsetLeft-cards[0].offsetLeft-track.scrollLeft)<Math.abs(cards[best].offsetLeft-cards[0].offsetLeft-track.scrollLeft))best=i});buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===best)))};track.addEventListener('scroll',update,{passive:true});update();
 }
 const marquee=document.querySelector('.team-reversed .team-logo-marquee');if(marquee){const clone=marquee.cloneNode(true);clone.classList.add('mobile-logo-row');clone.setAttribute('aria-hidden','true');clone.querySelectorAll('a').forEach(a=>a.tabIndex=-1);marquee.after(clone)}
 const section=document.querySelector('.brand-design'),controls=section?.querySelector('.design-controls'),stage=section?.querySelector('.design-stage');if(!controls||!stage)return;
 const trigger=document.createElement('div');trigger.className='mobile-design-trigger';trigger.innerHTML='<button type="button" class="button button-primary" aria-expanded="false">Настроить дизайн</button>';document.body.append(trigger); const anchor=document.createComment('design controls location');controls.before(anchor); const relocate=()=>{if(media.matches)document.body.append(controls);else anchor.after(controls)};media.addEventListener('change',relocate);relocate();
 const button=trigger.firstElementChild;const close=document.createElement('button');close.type='button';close.className='mobile-design-close button button-secondary button-compact';close.textContent='Закрыть';controls.prepend(close);
 const setOpen=open=>{document.body.classList.toggle('mobile-design-open',open);button.setAttribute('aria-expanded',String(open))};button.addEventListener('click',()=>setOpen(true));close.addEventListener('click',()=>setOpen(false));
 const update=()=>{const r=stage.getBoundingClientRect(),s=section.getBoundingClientRect();document.body.classList.toggle('mobile-design-visible',media.matches&&r.top<innerHeight*.8&&r.bottom>100);if(!media.matches||s.bottom< -innerHeight*.5||s.top>innerHeight*1.5)setOpen(false)};window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);document.addEventListener('keydown',e=>{if(e.key==='Escape')setOpen(false)});update();
})();
