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
  const interaction = await evaluate(`(async()=>{
    const form=document.querySelector('.contact-form'), picker=form.querySelector('[type=file]');
    const add=files=>{const dt=new DataTransfer();files.forEach(f=>dt.items.add(f));picker.files=dt.files;picker.dispatchEvent(new Event('change'));};
    add([new File(['Правила'], 'правила.pdf'),new File(['brief'],'brief.txt')]);
    if(form.querySelectorAll('li').length!==2) throw Error('Multiple attachments failed');
    form.querySelector('li button').click();
    if(form.querySelectorAll('li').length!==1) throw Error('Removal failed');
    add([new File([new Uint8Array(21*1024*1024)],'large.pdf')]);
    if(!form.querySelector('.contact-error').textContent||form.querySelectorAll('li').length!==1) throw Error('Size validation failed');
    form.elements.name.value='Михаил';form.elements.reply.value='test@example.ru';form.elements.consent.checked=true;
    let draft;const original=URL.createObjectURL;URL.createObjectURL=blob=>{draft=blob;return original(blob);};
    const click=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){};
    form.requestSubmit();
    for(let i=0;i<30&&!draft;i++)await new Promise(r=>setTimeout(r,50));
    URL.createObjectURL=original;HTMLAnchorElement.prototype.click=click;
    const text=await draft.text();
    if(!text.includes('filename*=UTF-8')||!text.includes('YnJpZWY=')||!text.includes('X-Unsent: 1'))throw Error('Draft attachment missing');
    form.reset();form.querySelector('li button').click();form.querySelector('.contact-status').textContent='';
    return {multiple:true,remove:true,sizeLimit:true,draftWithAttachment:true};
  })()`);
  if(!interaction)throw Error('Interaction checks failed');
  console.log('Interactions:',interaction);

  for(const width of [1440,900,760,640,390,320]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:1200,deviceScaleFactor:1,mobile:false});
    await evaluate("document.documentElement.style.scrollBehavior='auto';document.querySelector('#contact').scrollIntoView()");
    await sleep(200);
    const result=await evaluate(`(()=>{const s=document.querySelector('#contact');return {overflow:document.documentElement.scrollWidth>innerWidth,photo:s.querySelector('img').complete&&s.querySelector('img').naturalWidth>0,fields:s.querySelectorAll('input,textarea').length,clipped:[...s.querySelectorAll('h2,p,label')].some(e=>e.scrollWidth>e.clientWidth+1)}})()`);
    console.log(width,result);
    if(result.overflow||result.clipped||!result.photo||result.fields!==5) throw Error('Contact check failed');    await evaluate('scrollTo(0,0)');
    await sleep(200);
    const clip=await evaluate("(()=>{const r=document.querySelector('#contact').getBoundingClientRect();return {x:r.x,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()");
    await send('Emulation.setDeviceMetricsOverride',{width,height:Math.ceil(clip.height)+200,deviceScaleFactor:1,mobile:false});
    await evaluate("scrollTo(0,document.querySelector('#contact').getBoundingClientRect().top+scrollY-100)");
    await sleep(200);
    const shot=await send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(out,'contact-'+width+'.png'),Buffer.from(shot.data,'base64'));
  }
  console.log('Screenshots:',out);
  await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});

