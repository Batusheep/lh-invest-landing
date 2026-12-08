const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const targetSelector = process.argv[2] || '#capabilities';
const out = path.join(require('node:os').tmpdir(), 'dinamika-practice-checks');
fs.mkdirSync(out, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9351', '--remote-allow-origins=*', '--user-data-dir='+path.join(require('node:os').tmpdir(), 'dinamika-practice-check')], { windowsHide:true, stdio:'ignore' });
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
  for(let i=0;i<30;i++) { try { tabs=await (await fetch('http://127.0.0.1:9351/json')).json(); break; } catch {await sleep(200);} }
  ws = new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}});
  await send('Page.enable');
  await send('Page.navigate',{url:'file:///'+path.join(root,'concepts/02-new-concept/index.html').replaceAll('\\','/')});
  await sleep(600);
  await evaluate('document.fonts.ready.then(()=>true)');

  for(const width of [320,380,390,640,900,1440]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:800,deviceScaleFactor:1,mobile:false});
    await evaluate("document.documentElement.style.scrollBehavior='auto';document.querySelector('.practice-ui--documents').scrollIntoView({block:'center',behavior:'instant'})");await sleep(850);
    const result=await evaluate(`(()=>{const e=document.querySelector('.practice-ui--documents'),p=e.querySelector('.practice-panel'),v=e.parentElement,b=document.querySelector('.rating-award-copy .button'),r=p.getBoundingClientRect(),vr=v.getBoundingClientRect();const panels=[...document.querySelectorAll('.team-benefit-visual .practice-panel')];return {equal:panels.every(x=>x.offsetHeight===208),allInside:panels.every(x=>{const a=x.getBoundingClientRect(),b=x.closest('.team-benefit-visual').getBoundingClientRect();return a.top>=b.top-1&&a.bottom<=b.bottom+1}),panelInside:r.top>=vr.top-1&&r.bottom<=vr.bottom+1&&r.left>=vr.left&&r.right<=vr.right,rowsInside:[...p.querySelectorAll('.practice-row')].every(e=>e.getBoundingClientRect().bottom<=r.bottom),button:getComputedStyle(b).backgroundColor,variant:b.classList.contains('button-on-tinted')}})()`);
    console.log(width,result);if(!result.equal||!result.allInside||!result.panelInside||!result.rowsInside)throw Error('Document panel clipping');if(result.button!=='rgb(255, 255, 255)'||!result.variant)throw Error('Rating button not white');
    if(width===380){const clip=await evaluate("(()=>{const r=document.querySelector('.practice-ui--documents').parentElement.getBoundingClientRect();return {x:r.x,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()");const shot=await send('Page.captureScreenshot',{format:'png',clip,captureBeyondViewport:true});fs.writeFileSync(path.join(out,'practice-380.png'),Buffer.from(shot.data,'base64'));}
  }
  await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});

