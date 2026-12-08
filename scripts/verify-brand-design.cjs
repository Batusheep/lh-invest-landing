const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const out = path.join(root, '.impeccable/review/brand-design');
fs.mkdirSync(out, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9337', '--remote-allow-origins=*', '--user-data-dir=' + path.join(require('node:os').tmpdir(), 'dinamika-design-capture')], { windowsHide: true, stdio: 'ignore' });
let ws, seq = 0;
const pending = new Map();
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function send(method, params = {}) {
  const id = ++seq;
  const result = new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
  ws.send(JSON.stringify({ id, method, params }));
  return result;
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
}
async function main() {
  let tabs;
  for (let i = 0; i < 30; i++) { try { tabs = await (await fetch('http://127.0.0.1:9337/json')).json(); break; } catch { await sleep(200); } }
  ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(m.error) : p.resolve(m.result); } });
  await send('Page.enable');
  await send('Page.bringToFront');
  await send('Page.navigate', { url: 'file:///' + path.join(root, 'concepts/02-new-concept/index.html').replaceAll('\\', '/') });
  await sleep(800);
  await evaluate('document.fonts.ready.then(()=>true)');
  console.log('Controls:', await evaluate(`(() => {
    const section = document.querySelector('#design'), stage = section.querySelector('.design-stage');
    let tested = 0;
    for (const group of section.querySelectorAll('fieldset')) {
      for (const button of group.querySelectorAll('button[data-value]')) {
        button.click();
        if(group.querySelectorAll('[aria-pressed="true"]').length !== 1 || button.getAttribute('aria-pressed') !== 'true') throw Error('Selection failed');
        const key=group.dataset.designSetting;
        if(key==='color' && stage.style.getPropertyValue('--preview-accent')!==button.dataset.value)throw Error('Color failed');
        if(key==='radius' && stage.style.getPropertyValue('--preview-radius')!==button.dataset.value+'px')throw Error('Radius failed');
        if(!['color','radius'].includes(key) && stage.dataset[key]!==button.dataset.value)throw Error('Variant failed');
        tested++;
      }
    }
    let backgroundChecks=0;
    for (const style of ['shadow','outline','contrast']) {
      section.querySelector('[data-design-setting="cards"] [data-value="'+style+'"]').click();
      const backgrounds=new Set();
      for (const color of section.querySelectorAll('[data-design-setting="color"] button[data-value]')) {
        color.click();
        const screens=[...section.querySelectorAll('.design-platform')];
        const values=screens.map(screen=>getComputedStyle(screen).backgroundColor);
        if(values[0]!==values[1])throw Error('Device backgrounds differ');
        backgrounds.add(values[0]);
        backgroundChecks++;
      }
      if(backgrounds.size!==5)throw Error('Background does not follow all accents: '+style);
    }
    const custom=section.querySelector('.design-custom-color'), picker=section.querySelector('.design-color-picker'), field=picker.querySelector('.design-color-field'), hex=picker.querySelector('#design-color-hex'), hue=picker.querySelector('.design-color-hue');
    custom.click();
    if(picker.hidden || document.activeElement!==field)throw Error('Picker open/focus failed');
    hex.value='#d149a3';hex.dispatchEvent(new Event('input',{bubbles:true}));
    if(stage.style.getPropertyValue('--preview-accent')!=='#d149a3'||custom.getAttribute('aria-pressed')!=='true')throw Error('Custom HEX failed');
    hex.value='zzzzzz';hex.dispatchEvent(new Event('change',{bubbles:true}));
    if(hex.getAttribute('aria-invalid')!=='true'||stage.style.getPropertyValue('--preview-accent')!=='#d149a3')throw Error('HEX validation failed');
    hex.value='f00';hex.dispatchEvent(new Event('change',{bubbles:true}));
    if(stage.style.getPropertyValue('--preview-accent')!=='#ff0000')throw Error('Short HEX failed');
    hue.value=120;hue.dispatchEvent(new Event('input',{bubbles:true}));
    if(stage.style.getPropertyValue('--preview-accent')!=='#00ff00')throw Error('Hue change failed');
    field.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));
    if(stage.style.getPropertyValue('--preview-accent')==='#00ff00')throw Error('Color field keyboard failed');
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
    if(!picker.hidden||document.activeElement!==custom)throw Error('Escape/focus restore failed');
    custom.click();section.querySelector('[data-design-setting="radius"] button').focus();
    if(!picker.hidden)throw Error('Picker focus: '+document.activeElement.outerHTML+' hidden='+picker.hidden);
    custom.click();document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));
    if(!picker.hidden)throw Error('Outside dismissal failed');
    const defaults=['#0052ff','12','sans','shadow','sidebar'];
    [...section.querySelectorAll('fieldset')].forEach((group,i)=>group.querySelector('[data-value="'+defaults[i]+'"]').click());
    return {tested, backgroundChecks, customPicker:'open, HEX, validation, shorthand, hue, keyboard, Escape, outside click', screens:section.querySelectorAll('.design-platform').length, cards:section.querySelectorAll('.dp-card').length};
  })()`));
  // The preview stays visible while the normal document scroll moves the controls.
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 500, deviceScaleFactor: 1, mobile: false });
  const sticky = await evaluate(`(() => {
    document.documentElement.style.scrollBehavior='auto';
    const section=document.querySelector('#design'), preview=section.querySelector('.design-preview-sticky'), copy=section.querySelector('.brand-design-copy');
    const y=copy.getBoundingClientRect().top+scrollY, top=parseFloat(getComputedStyle(preview).top);
    scrollTo(0,y-top); const a=preview.getBoundingClientRect(), c=copy.getBoundingClientRect().top;
    scrollTo(0,y-top+70); const b=preview.getBoundingClientRect(), d=copy.getBoundingClientRect().top;
    scrollTo(0,section.offsetTop+section.offsetHeight); const end=preview.getBoundingClientRect();
    return {position:getComputedStyle(preview).position,a:a.top,b:b.top,bottom:b.bottom,leftMovement:c-d,end:end.bottom};
  })()`);
  if(sticky.position!=='sticky'||Math.abs(sticky.a-sticky.b)>2||sticky.bottom>500||sticky.leftMovement<65||sticky.end>0) throw Error('Sticky layout: '+JSON.stringify(sticky));
  console.log('Sticky layout:',sticky);
  for (const width of [1743, 1440, 1280, 1100, 900, 800, 640, 390, 320]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 1100, deviceScaleFactor: 1, mobile: false });
    await evaluate("document.documentElement.style.scrollBehavior='auto';document.querySelector('#design').scrollIntoView()");
    await sleep(200);
    const result = await evaluate(`(() => {const section=document.querySelector('#design'); return {overflow:document.documentElement.scrollWidth>innerWidth, clippedControls:[...section.querySelectorAll('.design-controls button')].some(e=>e.scrollWidth>e.clientWidth+1), laptop:section.querySelector('.design-laptop').getBoundingClientRect().width, phone:section.querySelector('.design-phone').getBoundingClientRect().width};})()`);
    if(result.overflow || result.clippedControls)throw Error(width+': '+JSON.stringify(result));
    console.log(width, result);
    const rect = await evaluate(`(()=>{const r=document.querySelector('#design').getBoundingClientRect();return {x:0,y:r.top+scrollY,width:innerWidth,height:r.height,scale:1}})()`);
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: rect });
    fs.writeFileSync(path.join(out, width === 1440 ? 'desktop.png' : width === 390 ? 'mobile.png' : width + '.png'), Buffer.from(shot.data, 'base64'));
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  for (const [name, settings] of Object.entries({serif: {font:'serif',color:'#24765b',cards:'outline',menu:'top',radius:'0'}, rail:{font:'sans',color:'#7052c9',cards:'contrast',menu:'rail',radius:'24'}})) {
    await evaluate(`Object.entries(${JSON.stringify(settings)}).forEach(([key,value])=>document.querySelector('[data-design-setting="'+key+'"] [data-value="'+value+'"]').click())`);
    await sleep(100);
    const rect = await evaluate(`(()=>{const r=document.querySelector('#design').getBoundingClientRect();return {x:0,y:r.top+scrollY,width:innerWidth,height:r.height,scale:1}})()`);
    const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:rect});
    fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(shot.data,'base64'));
  }
  console.log('Captures:',out);
  for (const width of [1440,390]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});
    await evaluate(`(()=>{const s=document.querySelector('.design-controls'),p=s.querySelector('.design-color-picker');if(innerWidth<=760){document.querySelector('.design-stage').scrollIntoView({block:'center',behavior:'instant'});document.querySelector('.mobile-design-trigger button').click()}if(!p.hidden)s.querySelector('.design-picker-close').click();s.querySelector('.design-custom-color').click();const h=p.querySelector('#design-color-hex');h.value='#d149a3';h.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    await sleep(100);
    const rect=await evaluate(`(()=>{const s=document.querySelector('#design'),r=s.getBoundingClientRect(),p=document.querySelector('.design-color-picker').getBoundingClientRect();if(p.left<0||p.right>innerWidth)throw Error('Picker overflows');return {x:0,y:r.top+scrollY,width:innerWidth,height:r.height,scale:1}})()`);
    const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:rect});
    fs.writeFileSync(path.join(out,'picker-'+width+'.png'),Buffer.from(shot.data,'base64'));
  }
  await evaluate("document.querySelector('#design-color-hex').focus()");
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  const focusRect=await evaluate(`(()=>{const s=document.querySelector('#design'),r=s.getBoundingClientRect();if(!document.querySelector('.design-color-picker').hidden||document.activeElement!==document.querySelector('[data-design-setting="radius"] button'))throw Error('Real Tab exit failed');return {x:0,y:r.top+scrollY,width:innerWidth,height:r.height,scale:1}})()`);
  const focusShot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:focusRect});
  fs.writeFileSync(path.join(out,'focus-exit.png'),Buffer.from(focusShot.data,'base64'));
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{if(ws)ws.close();chrome.kill();});
