/* Local integration check: uses an isolated headless Chrome profile, no dependencies. */
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const out = path.join(os.tmpdir(), 'dinamika-hero-captures');
fs.mkdirSync(out, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9336',
  '--remote-allow-origins=*', '--user-data-dir=' + path.join(os.tmpdir(), 'dinamika-hero-check')
], { windowsHide: true, stdio: 'ignore' });
let ws, seq = 0;
const pending = new Map();
const errors = [];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
function send(method, params = {}) {
  const id = ++seq;
  const promise = new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(id); reject(new Error('CDP timeout: ' + method)); }, 10000);
    pending.set(id, { resolve: value => { clearTimeout(timer); resolve(value); }, reject: error => { clearTimeout(timer); reject(error); } });
  });
  ws.send(JSON.stringify({ id, method, params }));
  return promise;
}
async function evaluate(expression) {
  const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
  return response.result.value;
}
async function until(expression, timeout = 7000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const result = await evaluate(expression);
    if (result) return result;
    await sleep(35);
  }
  throw new Error('Timed out: ' + expression);
}
async function shot(name) {
  const result = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(result.data, 'base64'));
}
const scene = `document.querySelector('.hero-scene')`;
const root = `document.querySelector('.hero-composition')`;
const phases = `[...document.querySelectorAll('.hero-slot')].map(e=>e.dataset.phase)`;
const motion = `JSON.stringify(${scene}.getAnimations({subtree:true}).map(a=>[a.currentTime,a.playState]))`;
async function main() {
  let tabs;
  for (let i = 0; i < 50; i++) {
    try { tabs = await (await fetch('http://127.0.0.1:9336/json')).json(); break; }
    catch { await sleep(100); }
  }
  assert(tabs, 'Chrome must start');
  const tab = tabs.find(tab => tab.type === 'page');
  ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }));
  ws.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
    if (!pending.has(message.id)) return;
    const request = pending.get(message.id);
    pending.delete(message.id);
    message.error ? request.reject(message.error) : request.resolve(message.result);
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  const url = pathToFileURL(path.resolve(__dirname, '../concepts/02-new-concept/index.html')).href;
  await send('Page.navigate', { url });
  console.log('Checking assembled scene and loader → Morphicons check…');
  await until(`${root}?.dataset.playback === 'running'`);
  await evaluate('document.fonts.ready');
  assert.equal(await evaluate(`document.querySelectorAll('.hero-animation-toggle,.hero-animation-controls,.hero-add').length`),0,'Playback control and old plus badges must be removed');
  assert.equal(await evaluate(`document.querySelector('.hero-actions .button-primary').textContent.trim()`),'Запросить демонстрацию','Hero CTA has no arrow');
  assert.equal(await evaluate(`(()=>{const e=document.querySelector('.hero-core img');return e.complete && e.naturalWidth===280 && e.getAttribute('src')==='./assets/brand/hero-logo-figma.svg'})()`),true);
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('.hero-slot .ui-detail-value')).transitionDuration`),'0.8s, 0.8s');
  assert.equal(await evaluate(`document.querySelector('.ui-withdraw-amount').textContent.replaceAll(' ','')`),'10000₽','Withdrawal amount is filled');
  if (!process.argv.includes('--layouts')) {
    await sleep(180);
    assert.equal(await evaluate(`[...document.querySelectorAll('.hero-fragment')].every(e=>new DOMMatrix(getComputedStyle(e).transform).m42>150)`),true);
    let capturedOutside=false;
    const flightStarted=Date.now();
    while(await evaluate(`${scene}.classList.contains('is-launching')`)) {
      assert(Date.now()-flightStarted<13000,'Assembly must finish');
      const report=await evaluate(`(()=>{
        const bounds=${scene}.getBoundingClientRect();
        const copy=[...document.querySelectorAll('#hero-title,.hero-copy p,.hero-actions,.hero-brand')].map(e=>e.getBoundingClientRect());
        const cards=[...document.querySelectorAll('.hero-fragment')].filter(e=>Number(getComputedStyle(e).opacity)>.15).map(e=>e.getBoundingClientRect());
        return {outside:cards.filter(r=>r.top<bounds.top-30).length,collisions:cards.filter(r=>copy.some(c=>r.left<c.right&&r.right>c.left&&r.top<c.bottom&&r.bottom>c.top)).length,overflow:document.documentElement.scrollWidth>innerWidth};
      })()`);
      assert.equal(report.collisions,0,'Flight must leave copy and CTA clear');
      assert.equal(report.overflow,false);
      if(report.outside>=6&&!capturedOutside) {await shot('desktop-outside-contour');capturedOutside=true;}
      await sleep(50);
    }
    assert(capturedOutside,'Cards must fly outside the contour');
    assert(Date.now()-flightStarted>8500,'Opening must retain half speed');

    const badge=`document.querySelector('.hero-slot--profile .hero-status')`;
    await until(`${badge}.dataset.state==='loading'`);
    const loaderPath=await evaluate(`${badge}.querySelector('path').getAttribute('d')`);
    const rotation=await evaluate(`${badge}.querySelector('svg').style.transform`);
    await sleep(180);
    assert.notEqual(await evaluate(`${badge}.querySelector('svg').style.transform`),rotation,'Loader must rotate while rendering');
    assert.equal(await evaluate(`getComputedStyle(document.querySelector('.hero-slot'),'::before').content`),'none','No active blue outline');
    await until(`${phases}.includes('skeleton')`);
    await shot('desktop-loader');
    await until(`${badge}.dataset.state==='morphing'`);
    await sleep(180);
    const intermediate=await evaluate(`${badge}.querySelector('path').getAttribute('d')`);
    assert.notEqual(intermediate,loaderPath,'Morphicons must change the actual arc geometry');
    await shot('desktop-morphing');
    await until(`${badge}.dataset.state==='done'`);
    const checkPath=await evaluate(`${badge}.querySelector('path').getAttribute('d')`);
    assert.notEqual(checkPath,loaderPath);
    assert.notEqual(checkPath,intermediate);
    assert.equal(await evaluate(`getComputedStyle(document.querySelector('.hero-slot--profile .ui-detail-value')).opacity`),'1','Check appears only once detail has rendered');
    assert.equal(await evaluate(`${badge}.querySelectorAll('path').length`),1,'Loader and check share a single morphing path');
    await shot('desktop-check');
    await until(`${badge}.dataset.state==='idle'`);
    assert.equal(await evaluate(`${badge}.querySelector('path').getAttribute('d')`),checkPath,'Keep the check while fading out');

    const seen=new Set(),starts=[];
    const required=process.argv.includes('--timing')?2:8;
    const started=Date.now();
    while(seen.size<required && Date.now()-started<(required===2?30000:100000)) {
      const active=await evaluate(`[...document.querySelectorAll('.hero-status')].findIndex(e=>e.dataset.state==='loading')`);
      if(active>=0&&!seen.has(active)){seen.add(active);starts.push(Date.now());}
      await sleep(80);
    }
    assert.equal(seen.size,required);
    assert(starts[1]-starts[0]>10500 && starts[1]-starts[0]<12500,'Keep the 11.2-second cadence');
    console.log('Checking visibility, equal card sizes, hierarchy and fallbacks…');
    await evaluate(`document.documentElement.style.scrollBehavior='auto';document.querySelector('#cases').scrollIntoView()`);
    await until(`${root}.dataset.playback==='suspended'`);
    const stopped=await evaluate(`JSON.stringify({motion:${motion},status:[...document.querySelectorAll('.hero-status')].map(e=>[e.dataset.state,e.querySelector('svg').style.transform,e.querySelector('path').getAttribute('d')])})`);
    await sleep(250);
    assert.equal(await evaluate(`JSON.stringify({motion:${motion},status:[...document.querySelectorAll('.hero-status')].map(e=>[e.dataset.state,e.querySelector('svg').style.transform,e.querySelector('path').getAttribute('d')])})`),stopped,'Offscreen must freeze loader, morph and transitions');
    await evaluate('scrollTo(0,0)');
    await until(`${root}.dataset.playback==='running'`);
    assert.equal(await evaluate(`getComputedStyle(document.querySelector('.hero-fragment')).transform`),'matrix(1, 0, 0, 1, 0, 0)');
    const second=await send('Target.createTarget',{url:'about:blank'});
    await send('Target.activateTarget',{targetId:second.targetId});
    await until('document.hidden');
    assert.equal(await evaluate(`${root}.dataset.playback`),'suspended');
    await send('Target.activateTarget',{targetId:tab.id});
    await until(`${root}.dataset.playback==='running'`);
    await send('Target.closeTarget',{targetId:second.targetId});
  }
  // Freeze motion while checking the entire series, including responsive sizes.
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await until(`${root}.dataset.playback==='reduced'`);
  for(const width of [1440,1101,900,761,390,320]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:1200,deviceScaleFactor:1,mobile:width<500});
    await sleep(100);
    const report=await evaluate(`(()=>{
      const slots=[...document.querySelectorAll('.hero-slot')].filter(e=>getComputedStyle(e).display!=='none');
      const cards=slots.map(e=>e.querySelector('.hero-fragment'));
      const surfaces=cards.map(e=>e.querySelector('.ui-panel,.ui-offer'));
      const titles=[...document.querySelectorAll('.hero-scene .ui-title,.hero-scene .ui-offer-name')].filter(e=>e.getClientRects().length).map(e=>getComputedStyle(e).fontSize);
      const meta=[...document.querySelectorAll('.hero-scene .ui-meta')].filter(e=>e.getClientRects().length).map(e=>getComputedStyle(e).fontSize);
      const border=getComputedStyle(${scene},'::after');
      const progress=document.querySelector('.hero-fragment .ui-progress');
      const switcher=document.querySelector('.ui-illustration--switcher');
      const blocks=[...switcher.querySelector('.ui-panel').children].map(e=>e.getBoundingClientRect());
      const rows=[...switcher.querySelector('.ui-switch-profiles').children].map(e=>e.getBoundingClientRect());
      const fits=blocks.every((r,i)=>i===0||r.top>=blocks[i-1].bottom-.5)&&rows.every((r,i)=>i===0||r.top>=rows[i-1].bottom-.5)&&[...switcher.querySelectorAll('.ui-switch-profile')].every(e=>[...e.children].every(c=>c.getBoundingClientRect().bottom<=e.getBoundingClientRect().bottom+.5));
      return {count:slots.length,sizes:cards.map(e=>[e.offsetWidth,e.offsetHeight]),white:surfaces.map(e=>[e.offsetWidth,e.offsetHeight]),titles:[...new Set(titles)],meta:[...new Set(meta)],progress:progress.querySelector('.ui-progress-fill').getBoundingClientRect().width/progress.getBoundingClientRect().width,switcherFits:fits,switcherRows:rows.map(r=>r.height),switcherExit:switcher.textContent.includes('Выйти'),positiveColors:[...document.querySelectorAll('.hero-scene .ui-positive')].filter(e=>e.getClientRects().length).map(e=>getComputedStyle(e).color),switcherTitle:switcher.querySelector('.ui-title').textContent,border:[border.borderTopWidth,border.borderRightWidth,border.borderBottomWidth,border.borderLeftWidth],viewBox:document.querySelector('.hero-outline').getAttribute('viewBox'),dimensions:[${scene}.clientWidth,${scene}.clientHeight],overflow:document.documentElement.scrollWidth>innerWidth,contentOverflow:surfaces.filter(e=>e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1).map(e=>({class:e.closest('.ui-illustration').className,w:e.clientWidth,sw:e.scrollWidth,h:e.clientHeight,sh:e.scrollHeight})),controls:document.querySelectorAll('.hero-scene :is(button,input,a,select,[tabindex])').length};
    })()`);
    assert.equal(report.count,width<=760?3:8);
    assert.equal(report.overflow,false,'Page overflow at '+width);
    assert.equal(new Set(report.sizes.map(size=>size.join('x'))).size,1,'Equal fragments at '+width+': '+JSON.stringify(report));
    assert.equal(new Set(report.white.map(size=>size.join('x'))).size,1,'Equal white surfaces at '+width);
    assert.deepEqual(report.contentOverflow,[],'Clipped card content at '+width+': '+JSON.stringify(report.contentOverflow));
    assert.equal(report.titles.length,1,'One heading size at '+width);
    assert.equal(report.meta.length,1,'One caption size at '+width+': '+JSON.stringify(report.meta));
    assert.equal(report.controls,0);
    assert(Math.abs(report.progress-.3)<.005,'Offer progress is filled to 30% at '+width);
    assert.equal(report.switcherTitle,'Смена профиля');
    if(width>760) assert.equal(report.switcherFits,true,'Profile selector rows must not overlap at '+width);
    assert.equal(report.switcherExit,false,'No sign-out row');
    if(width>760) assert(Math.max(...report.switcherRows)-Math.min(...report.switcherRows)<.5,'Add profile is the same height as profile rows at '+width);
    assert(report.positiveColors.every(color=>color==='rgb(0, 82, 255)'),'Positive amounts use accent blue at '+width);
    assert.deepEqual(report.border,['1px','1px','1px','1px'],'Uniform perimeter at '+width);
    if(width>760) assert.equal(report.viewBox,`0 0 ${report.dimensions[0]} ${report.dimensions[1]}`,'Pixel-aligned SVG grid at '+width);
    if(width===1440){await evaluate(`document.querySelector('.hero-composition').scrollIntoView()`);await shot('desktop-assembled');}
    if(width===390){await evaluate(`document.querySelector('.hero-composition').scrollIntoView()`);await shot('mobile');}
  }
  assert.equal(await evaluate(`${scene}.getAnimations({subtree:true}).length`),0);
  assert.equal(await evaluate(`${phases}.every(p=>p==='detail')`),true);
  assert.equal(await evaluate(`[...document.querySelectorAll('.hero-status')].every(e=>e.dataset.state==='idle')`),true);
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
  await send('Emulation.setScriptExecutionDisabled',{value:true});
  await send('Page.reload');
  await sleep(500);
  assert.equal(await evaluate(`document.querySelectorAll('.hero-slot .ui-illustration').length`),8);
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('.hero-fragment')).transform`),'none');
  assert.equal(await evaluate(`document.querySelectorAll('#capabilities .ui-illustration').length`),6);
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('.hero-status')).opacity`),'0');
  assert.equal(errors.length,0,JSON.stringify(errors));
  console.log(JSON.stringify({passed:true,widths:[1440,1101,900,761,390,320],checks:['equal card surfaces','consistent heading and caption sizes','filled withdrawal amount','uniform perimeter','pixel-aligned grid','no clipped content','no playback button','no blue active outline','file URL','reduced motion','no JavaScript',...(process.argv.includes('--layouts')?[]:['half-speed flight outside contour','rotating loader','Morphicons arc → check','check after rendering','offscreen and hidden tab','local cadence'])],captures:out},null,2));
}
main().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => {
  if (ws?.readyState === WebSocket.OPEN) {
    try { await send('Browser.close'); } catch {}
    ws.close();
  }
  chrome.kill();
});
