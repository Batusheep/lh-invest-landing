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
  for(const width of [1440,900,390,1101,641,320]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:1200,deviceScaleFactor:1,mobile:false});
    await evaluate(`document.documentElement.style.scrollBehavior='auto';document.querySelector(${JSON.stringify(targetSelector)}).scrollIntoView();`);
    await sleep(150);
    console.log(width,await evaluate(`JSON.stringify({overflow:document.documentElement.scrollWidth>innerWidth,scenes:document.querySelectorAll('.ui-illustration').length,raster:document.querySelectorAll('.feature-image img').length,controls:document.querySelectorAll('.ui-illustration button,.ui-illustration input,.ui-illustration a').length,dimensions:[...document.querySelectorAll('.feature-image')].map(e=>[Math.round(e.clientWidth),Math.round(e.clientHeight)])})`));
    const clip=await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(targetSelector)}).getBoundingClientRect();return {x:r.x,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()`);
    if (process.argv.includes('--hover')) {
      const point=await evaluate(`(()=>{const r=document.querySelector('.feature-card .feature-copy').getBoundingClientRect();return {x:r.x+20,y:r.y+20}})()`);
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',...point});
      await sleep(750);
      console.log('hover',width,await evaluate(`getComputedStyle(document.querySelector('.ui-detail-value')).opacity`));
    }
    const shot=await send('Page.captureScreenshot',{format:'png',clip,captureBeyondViewport:true});
    fs.writeFileSync(path.join(out,'illustrations'+(process.argv.includes('--hover')?'-hover':'')+(targetSelector.includes('no-blur')?'-no-blur':'')+'-'+width+'.png'),Buffer.from(shot.data,'base64'));
  }
  if (targetSelector === '#implementation') {
    console.log('lordicon', await evaluate(`JSON.stringify([...document.querySelectorAll('#implementation lord-icon')].map(e=>({name:e.dataset.icon,ready:e.ready,state:e.state,states:e.states?.map(s=>s.name),svg:!!e.shadowRoot?.querySelector('svg')})))`));

    await send('Emulation.setDeviceMetricsOverride',{width:1440,height:700,deviceScaleFactor:1,mobile:false});
    console.log('sticky',await evaluate(`(()=>{const e=document.querySelector('.implementation-copy'); const section=document.querySelector('#implementation');const y=section.getBoundingClientRect().top+scrollY;scrollTo(0,y);const first=e.getBoundingClientRect().top;scrollTo(0,y+140);return {first,afterScroll:e.getBoundingClientRect().top,position:getComputedStyle(e).position}})()`));
  }
  if (targetSelector === '#implementation') {
    await sleep(600);
    const before=await evaluate(`document.querySelector('#implementation lord-icon').shadowRoot.innerHTML`);
    await sleep(350);
    const during=await evaluate(`document.querySelector('#implementation lord-icon').shadowRoot.innerHTML`);
    await evaluate('scrollTo(0,0)');
    await sleep(200);
    const stopped=await evaluate(`document.querySelector('#implementation lord-icon').shadowRoot.innerHTML`);
    await sleep(350);
    const after=await evaluate(`document.querySelector('#implementation lord-icon').shadowRoot.innerHTML`);
    console.log('playback',{changesWhileVisible:before!==during,stableOffscreen:stopped===after});
  }
  await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});

