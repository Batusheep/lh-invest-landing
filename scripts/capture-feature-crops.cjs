const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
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
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:948,deviceScaleFactor:2,mobile:false});
  for(const id of ['onb-mp-kind','inv-catalog','inv-ledger','inv-documents','op-audit']) {
    await send('Emulation.setDeviceMetricsOverride',{width:id==='op-audit'?1920:1280,height:948,deviceScaleFactor:2,mobile:false});
    await send('Page.navigate',{url:'file:///'+path.join(root,'shared/platform-screens/source',id+'.html').replaceAll('\\','/')});
    await sleep(900);
    await evaluate('document.fonts.ready.then(()=>true)');
    console.log(id, await evaluate(`JSON.stringify([...document.querySelectorAll('h1,h2,[role="dialog"],main,[data-slot="card"],table')].map(e=>({tag:e.tagName,slot:e.getAttribute('data-slot'),text:e.innerText.slice(0,100),rect:JSON.stringify(e.getBoundingClientRect())})))`));
    const shot = await send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(out,id+'-full.png'),Buffer.from(shot.data,'base64'));
  }
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1200,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:'file:///'+path.join(root,'concepts/02-new-concept/index.html').replaceAll('\\','/')});
  await sleep(600);
  await evaluate(`document.querySelectorAll('img').forEach(i=>i.loading='eager'); document.fonts.ready.then(()=>{document.querySelector('#capabilities').scrollIntoView();return true;})`);
  await sleep(600);
  for(const width of [1440,390]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:width===390?1400:1200,deviceScaleFactor:1,mobile:false});
    await evaluate(`document.querySelector('#capabilities').scrollIntoView();`);
    await sleep(300);
    console.log('verify',width,await evaluate(`JSON.stringify({overflow:document.documentElement.scrollWidth>innerWidth,images:[...document.querySelectorAll('.feature-image img')].map(i=>({loaded:i.complete&&i.naturalWidth>0,alt:i.alt}))})`));
    const shot=await send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(require('node:os').tmpdir(),'dinamika-features-'+width+'.png'),Buffer.from(shot.data,'base64'));
  }
  await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});

