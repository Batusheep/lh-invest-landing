const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const targetSelector = process.argv[2] || '#capabilities';
const out = path.join(require('node:os').tmpdir(), 'dinamika-feature-captures');
fs.mkdirSync(out, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9334', '--remote-allow-origins=*', '--user-data-dir='+path.join(require('node:os').tmpdir(), 'dinamika-feature-capture')], { windowsHide:true, stdio:'ignore' });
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
  for(let i=0;i<30;i++) { try { tabs=await (await fetch('http://127.0.0.1:9334/json')).json(); break; } catch {await sleep(200);} }
  ws = new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}});
  await send('Page.enable');
  await send('Page.navigate',{url:'file:///'+path.join(root,'concepts/02-new-concept/index.html').replaceAll('\\','/')});
  await sleep(600);
  await evaluate('document.fonts.ready.then(()=>true)');

  const errors=[];
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text);});
  await send('Runtime.enable');
  const sample=()=>evaluate("[...document.querySelectorAll('.implementation-icon path')].map(e=>e.getAttribute('d'))");
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1200,deviceScaleFactor:1,mobile:false});
  await evaluate("document.documentElement.style.scrollBehavior='auto';document.querySelector('#implementation').scrollIntoView()");
  await sleep(250);
  const initial=await sample();
  await sleep(3050);
  const a=await sample(); await sleep(200); const b=await sample();
  if(a[0]===b[0]) throw Error('First icon did not animate');
  await sleep(2800); const c=await sample(); await sleep(250); const d=await sample();
  console.log('visible animation',a[0]!==b[0], 'four paths',a.length);
  await evaluate('scrollTo(0,0)'); await sleep(200); const off=await sample(); await sleep(900);
  if(JSON.stringify(off)!==JSON.stringify(await sample())) throw Error('Offscreen animation still running');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await evaluate("document.querySelector('#implementation').scrollIntoView()"); await sleep(200); const reduced=await sample(); await sleep(900);
  if(JSON.stringify(reduced)!==JSON.stringify(await sample())) throw Error('Reduced motion animation still running');
  for(const width of [1440,390,320]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:1200,deviceScaleFactor:1,mobile:false});
    await sleep(350);
    const placement=await evaluate(`Array.from(document.querySelectorAll('.implementation-step')).every(e=>{const i=e.querySelector('.implementation-icon').getBoundingClientRect(),h=e.querySelector('h3').getBoundingClientRect();return innerWidth<=760?i.bottom<=h.top&&Math.abs(i.left-h.left)<1:i.right<=h.left})`);
    if(!placement) throw Error('Unexpected icon placement at '+width);
    const overflow=await evaluate('document.documentElement.scrollWidth>innerWidth');
    if(overflow) throw Error('Horizontal overflow at '+width);
    const clip=await evaluate("(()=>{const r=document.querySelector('#implementation').getBoundingClientRect();return {x:r.x,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()");
    const shot=await send('Page.captureScreenshot',{format:'png',clip,captureBeyondViewport:true});
    fs.writeFileSync(path.join(out,'implementation-morph-'+width+'.png'),Buffer.from(shot.data,'base64'));
  }
  console.log('offscreen and reduced motion stable; responsive checks passed; screenshots:',out);
  console.log('errors',errors);
  if(errors.length) throw Error('Browser errors');
  await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});
