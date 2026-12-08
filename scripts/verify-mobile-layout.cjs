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
    if(width===380){await evaluate("document.querySelector('.menu-toggle').click()");await sleep(250);console.log('open',await evaluate("JSON.stringify({nav:document.querySelector('.main-nav').getBoundingClientRect().toJSON(),locked:document.body.classList.contains('mobile-menu-open')})"));await evaluate("document.querySelector('.menu-toggle').click();document.documentElement.style.scrollBehavior='auto';document.querySelector('.design-stage').scrollIntoView({block:'center',behavior:'instant'})");await sleep(800);await evaluate("document.querySelector('.mobile-design-trigger button').click()");await sleep(500);console.log('drawer',await evaluate("JSON.stringify({rect:document.querySelector('.design-controls').getBoundingClientRect().toJSON(),visible:getComputedStyle(document.querySelector('.design-controls')).visibility})"));await evaluate("document.querySelector('.mobile-design-close').click()");}
  }
  await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});

