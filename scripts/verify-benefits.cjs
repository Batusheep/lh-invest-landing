const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'concepts/02-new-concept/.impeccable/review/benefits');
fs.mkdirSync(out, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9337', '--remote-allow-origins=*', '--user-data-dir='+path.join(require('node:os').tmpdir(), 'dinamika-benefits-check')], { windowsHide:true, stdio:'ignore' });
let ws, seq = 0;
const pending = new Map();
const errors = [];
const sleep = ms => new Promise(r=>setTimeout(r,ms));
async function send(method, params = {}) {
  const id = ++seq;
  const result = new Promise((resolve,reject)=>pending.set(id,{resolve,reject}));
  ws.send(JSON.stringify({id,method,params}));
  return result;
}
async function evaluate(expression) {
  const response = await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(response.exceptionDetails) throw Error(JSON.stringify(response.exceptionDetails));
  return response.result.value;
}
const assert = (value, message) => { if (!value) throw Error(message); };
async function main() {
  let tabs;
  for(let i=0;i<30;i++) { try { tabs=await (await fetch('http://127.0.0.1:9337/json')).json(); break; } catch {await sleep(200);} }
  ws = new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text); if(pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}});
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:'http://127.0.0.1:8765/concepts/02-new-concept/index.html#benefits'});
  await sleep(900);
  await evaluate("document.fonts.ready.then(()=>{document.documentElement.style.scrollBehavior='auto';document.querySelector('#benefits').scrollIntoView();return true})");
  if (!process.argv.includes('--layout')) {
  const seen = new Set(); let finished = false;
  const heights = [];
  for(let i=0;i<50;i++) {
    const state = await evaluate("({step:[...document.querySelectorAll('.agent-step')].findIndex(e=>e.dataset.status==='running'),done:[...document.querySelectorAll('.agent-step')].every(e=>e.dataset.status==='done')})");
    heights.push(await evaluate("document.querySelector('.agent-run').getBoundingClientRect().height"));
    if(state.step>=0) seen.add(state.step);
    if(state.done) { finished=true; break; }
    await sleep(400);
  }
  assert(seen.size===6 && finished, 'The entire module sequence must finish');
  await sleep(3400);
  assert(await evaluate("document.querySelector('[data-agent-steps]').dataset.state==='done'&&document.querySelector('.agent-title').textContent==='Ядро подключено'&&!document.querySelector('.agent-steps').hidden"), 'Final frame must remain visible without auto-repeat');
  heights.push(await evaluate("document.querySelector('.agent-run').getBoundingClientRect().height"));
  assert(Math.max(...heights)-Math.min(...heights)<1, 'Reserve constant height for the maximally expanded list');
  assert(await evaluate("[...document.querySelectorAll('.agent-check path')].every(e=>getComputedStyle(e).strokeDashoffset==='0px')"), 'All six final checkmarks must finish drawing');
  const complete = await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(out,'benefits-complete.png'),Buffer.from(complete.data,'base64'));
  await evaluate("document.querySelector('.agent-playback').focus()");
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  assert(await evaluate("document.querySelector('.agent-step').dataset.status==='running'"), 'Keyboard can explicitly replay the animation');
  await evaluate("document.querySelector('.agent-playback').click()");
  const snapshot = await evaluate("document.querySelector('.agent-steps').innerHTML");
  await sleep(1000);
  assert(snapshot===await evaluate("document.querySelector('.agent-steps').innerHTML"), 'Pause must freeze the run');
  await evaluate("document.querySelector('.agent-playback').click();scrollTo(0,0)");
  await sleep(200);
  const offscreen = await evaluate("document.querySelector('.agent-steps').innerHTML");
  await sleep(1000);
  assert(offscreen===await evaluate("document.querySelector('.agent-steps').innerHTML"), 'Offscreen animation must pause');
  }
  for(const width of [1440,1024,900,760,390,320]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
    await evaluate("document.querySelector('#benefits').scrollIntoView()");
    await sleep(800);
    const metrics = await evaluate(`(()=>{const s=document.querySelector('#benefits');const layout=s.querySelector('.benefits-layout');return {overflow:document.documentElement.scrollWidth>innerWidth,cards:s.querySelectorAll('.benefit-card').length,rows:s.querySelectorAll('.agent-step').length,clipped:[...s.querySelectorAll('h2,h3,p,a,button')].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent),columns:getComputedStyle(layout).gridTemplateColumns,cardColumns:getComputedStyle(s.querySelector('.benefits-cards')).gridTemplateColumns}})()`);
    console.log(width, JSON.stringify(metrics));
    assert(!metrics.overflow && !metrics.clipped.length && metrics.cards===4 && metrics.rows===6, 'Layout failed at '+width);
    assert(await evaluate("['h2','p'].every(tag=>Math.abs(document.querySelector('#capabilities .capabilities-heading '+tag).getBoundingClientRect().left-document.querySelector('#benefits .capabilities-heading '+tag).getBoundingClientRect().left)<1)"), 'Heading columns must match the preceding section at '+width);
    assert(await evaluate("[...document.querySelectorAll('#benefits .benefit-icon')].map(e=>e.dataset.lucide).join(',')==='zap,clipboard-check,blocks,shield-check'"), 'Use the four official Lucide benefit icons');
    assert(await evaluate("!document.querySelector('.agent-toggle')&&!document.querySelector('.agent-project')&&document.querySelector('.agent-heading').contains(document.querySelector('.agent-playback'))"), 'Remove accordion and project header; place playback beside the title');
    await evaluate("document.querySelector('[data-agent-steps]').dataset.state!=='done'&&document.querySelector('.agent-playback').getAttribute('aria-pressed')==='false'&&document.querySelector('.agent-playback').click()");
    await sleep(300);
    const clip = await evaluate("(()=>{const r=document.querySelector('#benefits').getBoundingClientRect();return {x:r.x,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()");
    await send('Emulation.setDeviceMetricsOverride',{width,height:Math.ceil(clip.height)+160,deviceScaleFactor:1,mobile:false});
    await evaluate("scrollTo(0,document.querySelector('#benefits').getBoundingClientRect().top+scrollY-100)");
    await sleep(200);
    const shot = await send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(out,`benefits-${width}.png`),Buffer.from(shot.data,'base64'));
  }
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await sleep(200);
  assert(await evaluate("[...document.querySelectorAll('.agent-step')].every(e=>e.dataset.status==='done')&&!document.querySelector('.agent-steps').hidden&&document.querySelector('.agent-playback').hidden"), 'Reduced motion must show the finished modules');
  assert(!errors.length, 'Browser exceptions: '+errors.join(', '));
  console.log(process.argv.includes('--layout')
    ? 'PASS: responsive layouts, fixed open list, playback placement, reduced motion; no browser exceptions.'
    : 'PASS: one-shot sequence, retained final frame and checkmarks, reserved height, manual replay, pause, offscreen suspension, responsive layouts, reduced motion, keyboard; no browser exceptions.');
  console.log('Screenshots:', out);
  await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});
