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

  function contrast(a,b){
    const lum=s=>{const v=s.match(/[\d.]+/g).slice(0,3).map(Number).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return v[0]*.2126+v[1]*.7152+v[2]*.0722};
    const x=lum(a),y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  }
  const color=selector=>evaluate(`(()=>{const el=document.querySelector('${selector}');const s=getComputedStyle(el);let node=el,bg=s.backgroundColor;while(bg==='rgba(0, 0, 0, 0)'&&node.parentElement){node=node.parentElement;bg=getComputedStyle(node).backgroundColor}return {fg:s.color,bg}})()`);
  const check=(name,value,expected)=>{if(value!==expected)throw Error(name+': '+value+' != '+expected)};
  await evaluate("document.documentElement.style.scrollBehavior='auto';scrollTo(0,0)");
  await sleep(100);
  const base=await color('.button-primary');check('Primary',base.bg,'rgb(0, 82, 255)');
  if(contrast(base.fg,base.bg)<4.5)throw Error('Primary contrast');
  const secondary=await color('.button-secondary');check('Secondary',secondary.bg,'rgb(236, 238, 241)');
  if(contrast(secondary.fg,secondary.bg)<4.5)throw Error('Secondary contrast');
  check('Header top',(await color('.header-cta')).bg,'rgb(236, 238, 241)');
  const point=await evaluate("(()=>{const r=document.querySelector('.button-primary').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',...point});await sleep(250);
  const hover=await color('.button-primary');check('Primary hover',hover.bg,'rgb(0, 70, 219)');
  await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});await sleep(250);
  const active=await color('.button-primary');check('Primary active',active.bg,'rgb(0, 59, 187)');
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:1,y:1});
  await evaluate('scrollTo(0,300)');await sleep(250);
  const scrolled=await color('.header-cta');check('Header scrolled',scrolled.bg,'rgb(224, 228, 234)');
  if(contrast(scrolled.fg,scrolled.bg)<4.5)throw Error('Header contrast');
  for(const selector of ['.implementation-icon','.project-tags li','.team-benefit p','.ui-option.is-selected']) {
    const c=await color(selector);if(contrast(c.fg,c.bg)<4.5)throw Error(selector+' contrast');
  }
  for(const width of [1440,390,320]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
    await evaluate('scrollTo(0,0)');await sleep(250);
    if(await evaluate('document.documentElement.scrollWidth>innerWidth'))throw Error('Overflow '+width);
    const shot=await send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(out,'accent-hero-'+width+'.png'),Buffer.from(shot.data,'base64'));
  }

  for(const id of ['capabilities','implementation','about','cases']){
    await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    const height=await evaluate(`Math.ceil(document.getElementById('${id}').getBoundingClientRect().height)+200`);
    await send('Emulation.setDeviceMetricsOverride',{width:1440,height,deviceScaleFactor:1,mobile:false});
    await evaluate(`scrollTo(0,document.getElementById('${id}').getBoundingClientRect().top+scrollY-100)`);
    await sleep(250);
    if(id==='capabilities'){
      const point=await evaluate("(()=>{const r=document.querySelector('.feature-card').getBoundingClientRect();return {x:r.x+20,y:r.y+20}})()");
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',...point});await sleep(700);
    }
    const shot=await send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(out,'accent-'+id+'-1440.png'),Buffer.from(shot.data,'base64'));
  }
  console.log('Verified primary default/hover/active, secondary, header top/scrolled, text contrast and 320/390/1440 layouts.');
  console.log('Colors',{base,hover,active,secondary,scrolled});
  console.log('Screenshots',out);
  await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});
