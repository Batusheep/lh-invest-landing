const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const targetSelector = process.argv[2] || '#capabilities';
const out = path.join(require('node:os').tmpdir(), 'dinamika-review-checks');
fs.mkdirSync(out, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9368', '--remote-allow-origins=*', '--user-data-dir='+path.join(require('node:os').tmpdir(), 'dinamika-review-check')], { windowsHide:true, stdio:'ignore' });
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
  for(let i=0;i<30;i++) { try { tabs=await (await fetch('http://127.0.0.1:9368/json')).json(); break; } catch {await sleep(200);} }
  ws = new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}});
  await send('Page.enable');
  await send('Page.navigate',{url:'file:///'+path.join(root,'concepts/02-new-concept/index.html').replaceAll('\\','/')});
  await sleep(600);
  await evaluate('document.fonts.ready.then(()=>true)');

  for(const width of [320, 390, 1440]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:800,deviceScaleFactor:1,mobile:false});
    const placement=await evaluate(`(()=>{const b=document.querySelector('.review-launch'),q=document.querySelector('.concept-viewer-toggle'),r=b.getBoundingClientRect(),s=q.getBoundingClientRect();return {aligned:Math.abs(r.right-s.right)<2,gap:Math.abs(s.top-r.bottom-12)<2,circle:r.width===48&&r.height===48&&getComputedStyle(b).borderRadius==='50%',red:getComputedStyle(b).backgroundColor==='rgb(220, 38, 38)',icon:!!b.querySelector('svg')}})()`);
    console.log(width,placement);if(!Object.values(placement).every(Boolean))throw Error('Review launcher layout failed');
    await evaluate("document.querySelector('.review-launch').click()");
    await sleep(350);
    const result=await evaluate(`(()=>{let p=document.querySelector('.review-panel'),r=p.getBoundingClientRect(),f=p.querySelector('iframe');return {visible:!p.hidden,inside:r.left>=0&&r.right<=innerWidth,formLoaded:!!f.src}})()`);
    console.log(width,result);if(!Object.values(result).every(Boolean))throw Error('Review panel failed');
    await evaluate("document.body.click()");
    if(!await evaluate("document.querySelector('.review-panel').hidden"))throw Error('Outside click failed');
    await evaluate("document.querySelector('.review-launch').click()");
    const signal=await evaluate(`(()=>{const p=document.querySelector('.review-panel'),f=p.querySelector('iframe'),token=new URL(f.src).searchParams.get('reviewToken');window.dispatchEvent(new MessageEvent('message',{origin:'https://example.com',data:{type:'lh-review-sent',token}}));const ignored=!p.hidden;window.dispatchEvent(new MessageEvent('message',{origin:'https://example.googleusercontent.com',data:{type:'lh-review-sent',token:'wrong'}}));const wrongIgnored=!p.hidden;window.dispatchEvent(new MessageEvent('message',{origin:'https://example.googleusercontent.com',data:{type:'lh-review-sent',token}}));return {ignored,wrongIgnored,closed:p.hidden}})()`);
    console.log(width,signal);if(!Object.values(signal).every(Boolean))throw Error('Success close failed');
    await evaluate("document.querySelector('.review-launch').click()");
    await evaluate("document.querySelector('.review-panel button').click()");
    if(!await evaluate("document.querySelector('.review-panel').hidden"))throw Error('Close failed');
  }
  await send('Page.navigate',{url:'file:///'+path.join(root,'review/Form.html').replaceAll('\\','/')});
  await sleep(500);
  for(const width of [320,440,800]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:500,deviceScaleFactor:1,mobile:false});
    const check=await evaluate(`(()=>{const b=document.querySelector('.review-actions'),r=b.getBoundingClientRect();return {bottom:Math.abs(r.bottom-innerHeight)<2,emptyStatus:document.querySelector('#status').textContent==='',styled:getComputedStyle(document.querySelector('#choose')).backgroundColor==='rgb(236, 238, 241)',scrollable:getComputedStyle(document.querySelector('.review-fields')).overflowY==='auto'}})()`);
    console.log(width,check);if(!Object.values(check).every(Boolean))throw Error('Form layout failed');
  }
  await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});



