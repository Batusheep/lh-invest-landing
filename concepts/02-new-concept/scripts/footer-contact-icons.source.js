import { createMorph } from 'morphicons/dom';
const ns='http://www.w3.org/2000/svg';
const shapes={
 phone:'M19.5 17.2v2.1a1.8 1.8 0 0 1-2 1.8A17.3 17.3 0 0 1 2.9 6.5a1.8 1.8 0 0 1 1.8-2h2.1a1.8 1.8 0 0 1 1.8 1.5l.5 2.7a1.8 1.8 0 0 1-.5 1.7l-1.4 1.4a13.2 13.2 0 0 0 5 5l1.4-1.4a1.8 1.8 0 0 1 1.7-.5l2.7.5a1.8 1.8 0 0 1 1.5 1.8Z M14 3a9 9 0 0 1 7 7h-2.2A7 7 0 0 0 14 5.2Z M14 7a5 5 0 0 1 3 3h-2.2A3 3 0 0 0 14 9.2Z',
 telegram:'M9 2C4.5 2 1 5.2 1 9c0 2 .9 3.8 2.5 5L2 18l4.8-2.3c.7.2 1.4.3 2.2.3 4.5 0 8-3.2 8-7s-3.5-7-8-7Z M19 8c2.4 1 4 3.2 4 5.8 0 1.7-.7 3.2-2 4.5l1 3.7-4.2-2a9 9 0 0 1-2.5.4c-2.4 0-4.5-1-5.9-2.4 5.7-.2 10-4.2 10-9Z',
 mail:'M2 10 11 2a1.5 1.5 0 0 1 2 0l9 8-10 6.4L2 10Z M2 12.4l9 5.8a2 2 0 0 0 2 0l9-5.8V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z',
 max:'M9 2C4.5 2 1 5.2 1 9c0 2 .9 3.8 2.5 5L2 18l4.8-2.3c.7.2 1.4.3 2.2.3 4.5 0 8-3.2 8-7s-3.5-7-8-7Z M19 8c2.4 1 4 3.2 4 5.8 0 1.7-.7 3.2-2 4.5l1 3.7-4.2-2a9 9 0 0 1-2.5.4c-2.4 0-4.5-1-5.9-2.4 5.7-.2 10-4.2 10-9Z'
};
const maxOriginal="M12.2149 21.9429C10.2522 21.9429 9.34002 21.6551 7.75453 20.5041C6.75167 21.7991 3.57594 22.8111 3.43744 21.0796C3.43744 19.7797 3.15091 18.6815 2.82617 17.4824C2.43935 16.0051 2 14.36 2 11.9762C2 6.28307 6.65139 2 12.1624 2C17.6781 2 21.9999 6.49411 21.9999 12.029C22.0184 17.4783 17.6406 21.9139 12.2149 21.9429ZM12.296 6.92099C9.61223 6.78189 7.52053 8.64764 7.05731 11.5734C6.67526 13.9955 7.35339 16.9452 7.93123 17.0986C8.20822 17.1658 8.90545 16.5999 9.34002 16.1634C10.0586 16.662 10.8954 16.9614 11.766 17.0316C14.5469 17.1659 16.9231 15.0396 17.1098 12.2497C17.2185 9.45381 15.0774 7.08577 12.296 6.92577V6.92099Z";
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// The canonical endpoint is never owned or rewritten by Morphicons.
function bindMorph(card,path,from,to){
 const animated=path.cloneNode();
 path.after(animated);
 for(const p of [path,animated]){
  p.style.fill='currentColor';p.style.stroke='none';p.style.fillRule='evenodd';
 }
 animated.style.display='none';
 const morph=createMorph(animated,from,{reducedMotion:'user'});
 let hovered=false,focused=false,target=from,frame=0,timer=0;
 function settle(){
  cancelAnimationFrame(frame);clearTimeout(timer);
  path.setAttribute('d',target);path.style.display='';animated.style.display='none';
  morph.set(target);
 }
 function update(){
  const next=hovered||focused?to:from;
  if(next===target)return;
  settle();
  const previous=target;target=next;
  if(reduced.matches){settle();return}
  morph.set(previous);animated.setAttribute('d',previous);
  morph.morphTo(target,{stiffness:145,damping:24});
  animated.style.display='';
  const start=performance.now();
  function guard(){
   const d=animated.getAttribute('d');
   if(!d||/NaN|Infinity/.test(d)){settle();return}
   const b=animated.getBBox();let painted=0;
   for(let x=.5;x<12;x++)for(let y=.5;y<12;y++)if(animated.isPointInFill(new DOMPoint(x*2,y*2)))painted++;
   if(b.width<1||b.height<1||painted<12){settle();return}
   path.style.display='none';
   if(performance.now()-start<650)frame=requestAnimationFrame(guard);else settle();
  }
  guard();
  if(animated.style.display!=='none')timer=setTimeout(settle,650);
 }
 card.addEventListener('pointerenter',()=>{hovered=true;update()});
 card.addEventListener('pointerleave',()=>{hovered=false;update()});
 card.addEventListener('pointercancel',()=>{hovered=false;update()});
 card.addEventListener('focus',()=>{focused=card.matches(':focus-visible');update()});
 card.addEventListener('blur',()=>{focused=false;update()});
}
// Morph each contour independently. The library otherwise duplicates a single
// source contour to match several targets, which cancels overlapping fills.
function bindContourMorph(card,path,from,to){
 const parts=to.match(/M[^M]+/g);
 const seeds=parts.map((d,i)=>{
  if(!i)return from;
  const probe=document.createElementNS(ns,'path');probe.setAttribute('d',d);
  path.after(probe);const b=probe.getBBox();probe.remove();
  const x=b.x+b.width/2,y=b.y+b.height/2;
  return `M${x-.05} ${y-.05}L${x+.05} ${y-.05}L${x} ${y+.05}Z`;
 });
 const layers=parts.map((d,i)=>{
  const p=path.cloneNode();path.parentNode.append(p);
  p.style.fill='currentColor';p.style.stroke='none';p.style.fillRule='nonzero';p.style.display='none';
  return {p,morph:createMorph(p,seeds[i],{reducedMotion:'user'})};
 });
 path.style.fill='currentColor';path.style.stroke='none';
 let hovered=false,focused=false,progress=0,target=0,frame=0;
 function draw(){
  if(progress===0||progress===1){
   path.setAttribute('d',progress?to:from);path.style.display='';
   for(const {p} of layers)p.style.display='none';
   return;
  }
  path.style.display='none';
  layers.forEach(({p,morph},i)=>{
   p.style.display='';morph.seek(parts[i],progress);
  });
 }
 // Establish one forward plan per contour; seek it in either direction.
 layers.forEach(({morph},i)=>morph.seek(parts[i],0));
 function update(){
  const next=hovered||focused?1:0;if(next===target)return;target=next;
  cancelAnimationFrame(frame);
  if(reduced.matches||!Number.isFinite(progress)||progress===target){progress=target;draw();return}
  const initial=progress,start=performance.now(),duration=360*Math.abs(target-initial);
  function tick(now){
   const t=Math.min(1,(now-start)/duration),e=t*t*(3-2*t);
   progress=t===1?target:initial+(target-initial)*e;draw();
   if(t<1)frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 }
 card.addEventListener('pointerenter',()=>{hovered=true;update()});
 card.addEventListener('pointerleave',()=>{hovered=false;update()});
 card.addEventListener('pointercancel',()=>{hovered=false;update()});
 card.addEventListener('focus',()=>{focused=card.matches(':focus-visible');update()});
 card.addEventListener('blur',()=>{focused=false;update()});
}
for(const card of document.querySelectorAll('.site-footer--mic-motion .footer-contact, .contact-alternative .contact-link')){
 const href=card.getAttribute('href');
 const kind=href.startsWith('tel:')?'phone':href.startsWith('mailto:')?'mail':href.includes('t.me/')?'telegram':'max';
 let svg=card.querySelector('svg');
 let from=svg?.querySelector('path')?.getAttribute('d') || maxOriginal;
 if(!svg){svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');card.querySelector('img').replaceWith(svg)}
 svg.setAttribute('fill','currentColor');
 svg.setAttribute('fill-rule','evenodd');
 const path=document.createElementNS(ns,'path');path.setAttribute('d',from);svg.replaceChildren(path);
 if(kind==='phone'||kind==='telegram')bindContourMorph(card,path,from,shapes[kind]);
 else bindMorph(card,path,from,shapes[kind]);
}

const external='M13 3H21V11H18V8.1L11.05 15.05L8.95 12.95L15.9 6H13Z M4 4H10V7H7V17H17V14H20V18C20 19.1 19.1 20 18 20H6C4.9 20 4 19.1 4 18Z';
for(const card of document.querySelectorAll('.site-footer--mic-motion .footer-rating,.site-footer--mic-motion .footer-cluster')){
 const path=card.querySelector('.footer-arrow path');
 if(!path)continue;
 const from=path.getAttribute('d');
 bindContourMorph(card,path,from,external);
}

// Material Icons (filled), InsertDriveFile and FileDownload; original paths from @mui/icons-material 5.14.18.
for(const card of document.querySelectorAll('.pricing-download')){
 const svg=card.querySelector('.pricing-document svg'), button=card.querySelector('a[download]');
 const canonical=svg?.querySelector('path');
 if(!canonical||!button)continue;
 const from=canonical.getAttribute('d');
 const to='M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z';
 const outer=from.split('zm')[0]+'z';
 const arrow='M19 9h-4V3H9v6H5l7 7 7-7z';
 const tray='M5 18v2h14v-2H5z';
 function el(tag,attrs){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e}
 const mask=el('mask',{id:'pricing-document-cutout',maskUnits:'userSpaceOnUse',x:0,y:0,width:24,height:24});
 mask.append(el('rect',{width:24,height:24,fill:'white'}));
 const hole=el('path',{d:'M13 9V3.5L18.5 9H13Z',fill:'black'});
 mask.append(hole);const defs=el('defs',{});defs.append(mask);svg.append(defs);
 const main=el('path',{d:outer,mask:'url(#pricing-document-cutout)'});
 const base=el('path',{d:'M12 19L12.05 19L12 19.05Z'});
 for(const p of [main,base]){p.style.cssText='fill:currentColor;stroke:none;display:none';svg.append(p)}
 const m=createMorph(main,outer,{reducedMotion:'user'});
 const n=createMorph(base,base.getAttribute('d'),{reducedMotion:'user'});
 m.seek(arrow,0);n.seek(tray,0);
 let progress=0,target=0,frame=0,hovered=false,focused=false;
 function draw(){
  if(progress===0||progress===1){
   canonical.setAttribute('d',progress?to:from);canonical.style.display='';
   main.style.display=base.style.display='none';return;
  }
  canonical.style.display='none';main.style.display=base.style.display='';
  m.seek(arrow,progress);n.seek(tray,progress);
  const scale=1-progress;
  hole.setAttribute('transform',`translate(13 9) scale(${scale}) translate(-13 -9)`);
 }
 function update(){
  const next=hovered||focused?1:0;if(next===target)return;target=next;
  cancelAnimationFrame(frame);
  if(reduced.matches||!Number.isFinite(progress)||progress===target){progress=target;draw();return}
  const initial=progress,start=performance.now(),duration=360*Math.abs(target-initial);
  function tick(now){const t=Math.min(1,(now-start)/duration);progress=t===1?target:initial+(target-initial)*(t*t*(3-2*t));draw();if(t<1)frame=requestAnimationFrame(tick)}
  frame=requestAnimationFrame(tick);
 }
 card.addEventListener('pointerenter',()=>{hovered=true;update()});
 card.addEventListener('pointerleave',()=>{hovered=false;update()});
 card.addEventListener('pointercancel',()=>{hovered=false;update()});
 for(const link of card.querySelectorAll('a[download]')){
  link.addEventListener('focus',()=>{focused=link.matches(':focus-visible');update()});
  link.addEventListener('blur',()=>{focused=false;update()});
 }
}


// Mobile footer: one shared clock triggers the existing reversible morphs together.
(() => {
 const cards=[...document.querySelectorAll('.site-footer--mic-motion .footer-direct .footer-contact')];
 if(!cards.length)return;
 const mobile=matchMedia('(max-width:760px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=false,timer=0,alternate=false,running=false;
 const fire=state=>cards.forEach(card=>card.dispatchEvent(new PointerEvent(state?'pointerenter':'pointerleave')));
 function stop(){clearTimeout(timer);if(running){running=false;alternate=false;fire(false)}}
 function tick(){if(!mobile.matches||reduced.matches||document.hidden||!visible){stop();return}alternate=!alternate;fire(alternate);timer=setTimeout(tick,2400)}
 function sync(){if(mobile.matches&&!reduced.matches&&!document.hidden&&visible){if(!running){running=true;timer=setTimeout(tick,1600)}}else stop()}
 // Touch-generated hover must not compete with the shared cycle. Desktop handlers are unchanged.
 for(const card of cards)for(const type of ['pointerenter','pointerleave','pointercancel'])card.addEventListener(type,e=>{if(mobile.matches&&e.isTrusted)e.stopImmediatePropagation()},true);
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()});observer.observe(cards[0].closest('.footer-direct'));
 mobile.addEventListener('change',sync);reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',stop);
})();
