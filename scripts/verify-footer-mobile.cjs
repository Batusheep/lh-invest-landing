const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const targetSelector = process.argv[2] || '#capabilities';
const out = path.join(require('node:os').tmpdir(), 'dinamika-footer-mobiles');
fs.mkdirSync(out, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9353', '--remote-allow-origins=*', '--user-data-dir='+path.join(require('node:os').tmpdir(), 'dinamika-footer-mobile')], { windowsHide:true, stdio:'ignore' });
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
  for(let i=0;i<30;i++) { try { tabs=await (await fetch('http://127.0.0.1:9353/json')).json(); break; } catch {await sleep(200);} }
  ws = new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}});
  await send('Page.enable');
  await send('Page.navigate',{url:'file:///'+path.join(root,'concepts/02-new-concept/index.html').replaceAll('\\','/')});
  await sleep(600);
  await evaluate('document.fonts.ready.then(()=>true)');

  await send('Emulation.setDeviceMetricsOverride',{width:380,height:800,deviceScaleFactor:1,mobile:true});
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await evaluate("document.documentElement.style.scrollBehavior='auto';document.querySelector('.footer-direct').scrollIntoView({block:'center',behavior:'instant'})");await sleep(350);
  const result=await evaluate(`(async()=>{const cards=[...document.querySelectorAll('.footer-direct .footer-contact')],paths=cards.map(c=>c.querySelector('svg path')),orig=paths.map(p=>p.getAttribute('d'));const wait=ms=>new Promise(r=>setTimeout(r,ms));const layout=cards.every(c=>c.querySelector('span').getBoundingClientRect().right<=c.querySelector('svg').getBoundingClientRect().left);await wait(1800);await wait(800);const changed=paths.every((p,i)=>p.getAttribute('d')!==orig[i]);await wait(2300);const restored=paths.every((p,i)=>p.getAttribute('d')===orig[i]);const legal=document.querySelector('.footer-legal');return {layout,changed,restored,legal:getComputedStyle(legal).backgroundColor,oneCard:[...legal.children].every(e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)'),overflow:document.documentElement.scrollWidth>innerWidth}})()`);console.log(result);if(!result.layout||!result.changed||!result.restored||!result.oneCard||result.overflow)throw Error('Footer mobile checks failed');
  await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});

