const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const targetSelector = process.argv[2] || '#capabilities';
const out = path.join(require('node:os').tmpdir(), 'dinamika-morph-tests');
fs.mkdirSync(out, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9348', '--remote-allow-origins=*', '--user-data-dir='+path.join(require('node:os').tmpdir(), 'dinamika-morph-test')], { windowsHide:true, stdio:'ignore' });
let ws, seq = 0;
const pending = new Map();
const sleep = ms => new Promise(r=>setTimeout(r,ms));
async function send(method, params = {}) {
  const id = ++seq;
  const result = new Promise((resolve,reject)=>pending.set(id,{resolve,reject}));
  ws.send(JSON.stringify({id,method,params}));
  return result;
}
async function evaluate(expression) { const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value; }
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
  const result=await evaluate(`(async()=>{
    const cards=[...document.querySelectorAll('.site-footer--mic-motion .footer-contact,.contact-alternative .contact-link,.site-footer--mic-motion .footer-rating,.site-footer--mic-motion .footer-cluster')];
    const paths=cards.map(c=>c.querySelector('.footer-arrow path')||c.querySelector('svg path'));
    const originals=paths.map(p=>p.getAttribute('d'));
    const fire=(name)=>cards.forEach(c=>c.dispatchEvent(new PointerEvent(name)));
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    let checked=0;
    function check(){paths.forEach((base,i)=>{const p=base.style.display==='none'?base.nextElementSibling:base;const d=p.getAttribute('d');if(!d||/NaN|Infinity/.test(d))throw Error('Empty/invalid icon '+i);if(p.getClientRects().length){const b=p.getBBox();if(b.width<1||b.height<1)throw Error('Collapsed icon '+i);const style=getComputedStyle(p);if(style.fill==='none'||style.visibility==='hidden'||Number(style.opacity)===0)throw Error('Invisible icon '+i);let painted=0;for(let x=0.5;x<8&&!painted;x++)for(let y=0.5;y<8&&!painted;y++)if(p.isPointInFill(new DOMPoint(b.x+b.width*x/8,b.y+b.height*y/8)))painted++;if(painted<1)throw Error('Unpainted icon '+i);if(cards[i].href.includes('t.me/')||cards[i].href.startsWith('tel:')){let area=0;for(let x=1;x<24;x+=2)for(let y=1;y<24;y+=2)if(p.isPointInFill(new DOMPoint(x,y)))area++;if(area<12)throw Error('Faded primary contour '+i+' area '+area)}}checked++})}
    for(let i=0;i<20;i++){fire('pointerenter');await wait(25+i%4*14);check();fire('pointerleave');await wait(24);check()}
    fire('pointerenter');for(let i=0;i<50;i++){await wait(17);check()}
    if(paths.some((p,i)=>p.getAttribute('d')===originals[i]))throw Error('Hover did not change icon');
    fire('pointerleave');for(let i=0;i<50;i++){await wait(17);check()}
    if(paths.some((p,i)=>p.getAttribute('d')!==originals[i]))throw Error('Original not restored');
    return {icons:cards.length,checks:checked,telegram:cards.filter(c=>c.href.includes('t.me/')).length};
  })()`);
  if(!result?.icons)throw Error('Morph verification failed');
  console.log(result);await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});