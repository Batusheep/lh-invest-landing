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

  for(const width of [1440,900,760,640,390,320]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:1200,deviceScaleFactor:1,mobile:false});
    await evaluate("document.documentElement.style.scrollBehavior='auto';document.querySelector('#about').scrollIntoView()");
    await sleep(200);
    const result=await evaluate(`(()=>{const s=document.querySelector('#about');return {overflow:document.documentElement.scrollWidth>innerWidth,cards:s.querySelectorAll('.team-benefit').length,dots:[...s.querySelectorAll('.team-dots')].map(e=>e.children.length),logos:[...s.querySelectorAll('img')].every(e=>e.complete&&e.naturalWidth===100),clipped:[...s.querySelectorAll('h2,h3,p,dt')].some(e=>e.scrollWidth>e.clientWidth+1)}})()`);
    console.log(width,result);
    if(result.overflow||result.clipped||!result.logos||result.cards!==3||result.dots.join()!=='1,2,3') throw Error('Team check failed');
    await evaluate('scrollTo(0,0)');
    await sleep(200);
    const clip=await evaluate("(()=>{const r=document.querySelector('#about').getBoundingClientRect();return {x:r.x,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()");
    await send('Emulation.setDeviceMetricsOverride',{width,height:Math.ceil(clip.height)+200,deviceScaleFactor:1,mobile:false});
    await evaluate("scrollTo(0,document.querySelector('#about').getBoundingClientRect().top+scrollY-100)");
    await sleep(200);
    const shot=await send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(out,'team-'+width+'.png'),Buffer.from(shot.data,'base64'));
  }
  console.log('Screenshots:',out);
  await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});
