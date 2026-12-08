const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const targetSelector = process.argv[2] || '#capabilities';
const out = path.join(require('node:os').tmpdir(), 'dinamika-mobile-checks');
fs.mkdirSync(out, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9348', '--remote-allow-origins=*', '--user-data-dir='+path.join(require('node:os').tmpdir(), 'dinamika-mobile-check')], { windowsHide:true, stdio:'ignore' });
let ws, seq = 0;
const pending = new Map();
const sleep = ms => new Promise(r=>setTimeout(r,ms));
async function send(method, params = {}) {
  const id = ++seq;
  const result = new Promise((resolve,reject)=>pending.set(id,{resolve,reject}));
  ws.send(JSON.stringify({id,method,params}));
  return result;
}
async function evaluate(expression) { return (await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result.value; }
async function main() {
  let tabs;
  for(let i=0;i<30;i++) { try { tabs=await (await fetch('http://127.0.0.1:9348/json')).json(); break; } catch {await sleep(200);} }
  ws = new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}});
  await send('Page.enable');
  await send('Page.navigate',{url:'file:///'+path.join(root,'concepts/02-new-concept/index.html').replaceAll('\\','/')});
  await sleep(600);
  await evaluate('document.fonts.ready.then(()=>true)');

  for(const width of [380,320,1440]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:800,deviceScaleFactor:1,mobile:false});
    await sleep(500);
    console.log(width,await evaluate(`(()=>{const q=s=>document.querySelector(s),box=s=>{const e=q(s),r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]};return {overflow:document.documentElement.scrollWidth>innerWidth,header:box('.site-header'),hero:[...document.querySelectorAll('.hero-slot')].filter(e=>e.offsetWidth).length,tracks:[...document.querySelectorAll('.capabilities-grid,.benefits-cards,.team-benefits')].map(e=>[e.clientWidth,e.scrollWidth]),dots:document.querySelectorAll('.mobile-pagination').length,phone:box('.design-phone'),rating:box('.rating-award-copy .button')}})()`));
    if(width<=760){const gap=await evaluate("document.querySelector('.site-header').getBoundingClientRect().top-document.querySelector('.concept-viewer-toggle').getBoundingClientRect().bottom");console.log('viewer gap',gap);if(gap<16)throw Error('Viewer overlaps header');}
    if(width<=760){const stops=await evaluate("[...document.querySelectorAll('.capabilities-grid > article')].every(e=>getComputedStyle(e).scrollSnapStop==='always')");if(!stops)throw Error('Missing snap stops');console.log('snap stops',stops);}
    const pricing=await evaluate(`(()=>{const label=document.querySelector('.pricing-label'),cards=document.querySelector('.pricing-mobile');return {label:label.getClientRects().length>0,cards:cards.getClientRects().length>0}})()`);if(width<=1050?(pricing.label||!pricing.cards):(!pricing.label||pricing.cards))throw Error('Pricing layout invalid');
    const faq=await evaluate(`Array.from(document.querySelectorAll('.faq-item summary')).every(s=>{const t=s.querySelector('span').getBoundingClientRect(),i=s.querySelector('.faq-icon').getBoundingClientRect();return Math.abs(i.top+i.height/2-t.top-parseFloat(getComputedStyle(s).lineHeight)/2)<1.5})`);if(!faq)throw Error('FAQ icon position');
    if(width<=760){const badge=await evaluate(`Array.from(document.querySelectorAll('.contact-badge')).every(e=>{const p=e.querySelector('.contact-portrait'),l=e.querySelector('.contact-links');return p.offsetWidth===120&&getComputedStyle(l).borderTopWidth==='0px'})`);if(!badge)throw Error('Badge layout invalid');}
    if(width<=760){const aligned=await evaluate(`(()=>{const t=document.querySelector('.contact-attachment-tile'),r=document.querySelector('.contact-rules'),a=document.querySelector('.contact-attachment-actions');return t.offsetWidth===24&&Math.abs(t.getBoundingClientRect().left-r.getBoundingClientRect().left)<1&&getComputedStyle(a).borderTopWidth==='0px'})()`);if(!aligned)throw Error('Attachment alignment');}
    if(width<=760){const dots=await evaluate(`Array.from(document.querySelectorAll('.mobile-pagination button')).every(b=>{const s=getComputedStyle(b,'::after');return s.width==='7px'&&s.height==='7px'})`);if(!dots)throw Error('Pagination dot size mismatch');}
    if(width<=760){const axis=await evaluate(`Array.from(document.querySelectorAll('.capabilities-grid,.benefits-cards,.team-benefits')).every(e=>getComputedStyle(e).overflowY==='hidden'&&getComputedStyle(e).overflowX==='auto')`);if(!axis)throw Error('Slider axis mismatch');}
    const designCss=await evaluate(`(()=>{const e=document.querySelector('.brand-design-inner'),s=document.querySelector('.design-controls'),l=document.querySelector('.design-laptop');return getComputedStyle(s).display==='grid'&&(innerWidth<=760?getComputedStyle(l).display==='none':getComputedStyle(l).display!=='none'&&e.contains(s))})()`);if(!designCss)throw Error('Brand design CSS or placement missing');
    if(width===380){await evaluate("document.querySelector('.menu-toggle').click()");await sleep(250);console.log('open',await evaluate("JSON.stringify({nav:document.querySelector('.main-nav').getBoundingClientRect().toJSON(),locked:document.body.classList.contains('mobile-menu-open')})"));await evaluate("document.querySelector('.menu-toggle').click();document.documentElement.style.scrollBehavior='auto';document.querySelector('.design-stage').scrollIntoView({block:'center',behavior:'instant'})");await sleep(800);await evaluate("document.querySelector('.mobile-design-trigger button').click()");await sleep(500);console.log('drawer',await evaluate("JSON.stringify({rect:document.querySelector('.mobile-design-drawer').getBoundingClientRect().toJSON(),visible:getComputedStyle(document.querySelector('.mobile-design-drawer')).visibility,headerInert:document.querySelector('.site-header').inert,scrollable:document.querySelector('.design-controls').scrollHeight>document.querySelector('.design-controls').clientHeight})"));const valid=await evaluate(`(()=>{const d=document.querySelector('.mobile-design-drawer'),c=document.querySelector('.design-controls'),f=document.querySelector('.mobile-design-footer'),b=f.querySelector('button'),h=document.querySelector('.site-header');return d.getBoundingClientRect().bottom===innerHeight&&h.inert&&+getComputedStyle(d).zIndex>+getComputedStyle(h).zIndex&&c.scrollHeight>c.clientHeight&&b.clientWidth===f.clientWidth-40&&c.getBoundingClientRect().bottom<=f.getBoundingClientRect().top+1})()`);if(!valid)throw Error('Drawer structure invalid');await evaluate("document.querySelector('.mobile-design-close').click()");}
  }
  await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});

