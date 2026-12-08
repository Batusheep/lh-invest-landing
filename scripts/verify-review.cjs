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

  for(const width of [320,390,1440]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:800,deviceScaleFactor:1,mobile:false});
    const result=await evaluate(`(()=>{const b=document.querySelector('.review-launch'),p=document.querySelector('.review-panel'),q=document.querySelector('.concept-viewer-toggle');b.click();const r=p.getBoundingClientRect(),a=b.getBoundingClientRect(),s=q.getBoundingClientRect(),f=p.querySelector('.review-comment'),actions=p.querySelector('.review-actions').getBoundingClientRect();f.value='draft';document.body.click();const closed=p.hidden;b.click();return {instant:!p.hidden&&!!f.offsetHeight,noCloudFrame:!p.querySelector('iframe')&&!document.querySelector('iframe[name^="lh-review-"]'),inside:r.left>=0&&r.right<=innerWidth,aligned:Math.abs(a.right-s.right)<2&&Math.abs(s.top-a.bottom-12)<2,bottom:Math.abs(actions.bottom-innerHeight)<2,closed,draft:f.value==='draft'}})()`);
    console.log(width,result);if(!Object.values(result).every(Boolean))throw Error('Review layout failed');
    await evaluate("document.querySelector('.review-panel header button').click()");
  }
  await evaluate(`(()=>{let p=document.querySelector('.review-panel');document.querySelector('.review-launch').click();const c=p.querySelector('.review-comment');c.value='ТЕСТ локальной формы — не брать в работу.';c.dispatchEvent(new Event('input'));p.querySelector('form').requestSubmit();})()`);
  for(let i=0;i<60;i++){
    await sleep(1000);
    const v=await evaluate(`(()=>{const p=document.querySelector('.review-panel');return {closed:p.hidden,status:p.querySelector('.review-status').textContent,disabled:p.querySelector('.review-send').disabled}})()`);
    if(v.closed){console.log('Live submission confirmed',v);break;}
    if(!v.disabled||i===59){console.log('Live submission not confirmed',v);throw Error('Live acknowledgement failed');}
  }
  await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});



