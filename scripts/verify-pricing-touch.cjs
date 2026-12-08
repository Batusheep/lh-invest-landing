const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const targetSelector = process.argv[2] || '#capabilities';
const out = path.join(require('node:os').tmpdir(), 'dinamika-pricing-touchs');
fs.mkdirSync(out, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9352', '--remote-allow-origins=*', '--user-data-dir='+path.join(require('node:os').tmpdir(), 'dinamika-pricing-touch')], { windowsHide:true, stdio:'ignore' });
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
  for(let i=0;i<30;i++) { try { tabs=await (await fetch('http://127.0.0.1:9352/json')).json(); break; } catch {await sleep(200);} }
  ws = new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}});
  await send('Page.enable');
  await send('Page.navigate',{url:'file:///'+path.join(root,'concepts/02-new-concept/index.html').replaceAll('\\','/')});
  await sleep(600);
  await evaluate('document.fonts.ready.then(()=>true)');

  for(const width of [380,320]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:800,deviceScaleFactor:2,mobile:true});
    await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
    await send('Page.reload',{ignoreCache:true});await sleep(700);
    await evaluate("document.documentElement.style.scrollBehavior='auto';document.querySelector('#pricing').scrollIntoView({behavior:'instant'})");await sleep(900);
    const result=await evaluate(`(()=>{const q=s=>document.querySelector(s),s=q('#pricing'),cards=[...s.querySelectorAll('.pricing-mobile .pricing-card')];return {width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,desktop:getComputedStyle(q('.pricing-desktop')).display,cardRect:cards.map(c=>[c.offsetWidth,c.offsetHeight]),labels:cards.map(c=>c.querySelector('summary').textContent),clipped:cards.flatMap(c=>[...c.querySelectorAll('h3,p,a,summary')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent))}})()`);console.log(width,result);if(result.overflow||result.desktop!=='none'||result.clipped.length)throw Error('Mobile pricing overflow');
    let shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,'pricing-mobile-'+width+'.png'),Buffer.from(shot.data,'base64'));
    await evaluate("document.querySelector('.pricing-mobile details').open=true;document.querySelector('.pricing-mobile details').scrollIntoView({block:'start',behavior:'instant'})");await sleep(700);
    shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,'pricing-expanded-'+width+'.png'),Buffer.from(shot.data,'base64'));
  }
  await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});

