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
for(const card of document.querySelectorAll('.site-footer--mic-motion .footer-contact, .contact-alternative .contact-link')){
 const href=card.getAttribute('href');
 const kind=href.startsWith('tel:')?'phone':href.startsWith('mailto:')?'mail':href.includes('t.me/')?'telegram':'max';
 let svg=card.querySelector('svg');
 let from=svg?.querySelector('path')?.getAttribute('d') || maxOriginal;
 if(!svg){svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');card.querySelector('img').replaceWith(svg)}
 svg.setAttribute('fill','currentColor');
 svg.setAttribute('fill-rule','evenodd');
 const path=document.createElementNS(ns,'path');path.setAttribute('d',from);svg.replaceChildren(path);
 const morph=createMorph(path,from,{reducedMotion:'user'});
 let hovered=false, focused=false;
 function update(){const to=hovered||focused?shapes[kind]:from;if(reduced.matches)morph.set(to);else morph.morphTo(to,{stiffness:145,damping:24});}
 card.addEventListener('pointerenter',()=>{hovered=true;update()});
 card.addEventListener('pointerleave',()=>{hovered=false;update()});
 card.addEventListener('focus',()=>{focused=card.matches(':focus-visible');update()});
 card.addEventListener('blur',()=>{focused=false;update()});
}

const external='M13 3H21V11H18V8.1L11.05 15.05L8.95 12.95L15.9 6H13Z M4 4H10V7H7V17H17V14H20V18C20 19.1 19.1 20 18 20H6C4.9 20 4 19.1 4 18Z';
for(const card of document.querySelectorAll('.site-footer--mic-motion .footer-rating,.site-footer--mic-motion .footer-cluster')){
 const path=card.querySelector('.footer-arrow path');
 if(!path)continue;
 const from=path.getAttribute('d');
 const morph=createMorph(path,from,{reducedMotion:'user'});
 let hovered=false,focused=false;
 function update(){const to=hovered||focused?external:from;if(reduced.matches)morph.set(to);else morph.morphTo(to,{stiffness:145,damping:24});}
 card.addEventListener('pointerenter',()=>{hovered=true;update()});
 card.addEventListener('pointerleave',()=>{hovered=false;update()});
 card.addEventListener('focus',()=>{focused=card.matches(':focus-visible');update()});
 card.addEventListener('blur',()=>{focused=false;update()});
}
