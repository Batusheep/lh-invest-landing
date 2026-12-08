const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const out = path.join(root, '.impeccable/review/pricing');
fs.mkdirSync(out, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--remote-debugging-port=9338','--remote-allow-origins=*','--user-data-dir='+path.join(require('node:os').tmpdir(),'dinamika-pricing-review')], { windowsHide:true, stdio:'ignore' });
let ws, seq=0; const pending=new Map(); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function send(method,params={}) { const id=++seq; const result=new Promise((resolve,reject)=>pending.set(id,{resolve,reject})); ws.send(JSON.stringify({id,method,params})); return result; }
async function evaluate(expression) { const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); if(result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails)); return result.result.value; }
async function main() {
 let tabs; for(let i=0;i<30;i++){try{tabs=await(await fetch('http://127.0.0.1:9338/json')).json();break;}catch{await sleep(200);}}
 ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl); await new Promise(r=>ws.addEventListener('open',r,{once:true}));
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}});
 await send('Page.enable');
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await send('Page.navigate',{url:'file:///'+path.join(root,'concepts/02-new-concept/index.html').replaceAll('\\','/')}); await sleep(900); await evaluate('document.fonts.ready.then(()=>true)');
 const results=[];
 for(const width of [1440,1100,900,761,760,390,320]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
  await evaluate("document.documentElement.style.scrollBehavior='auto';document.documentElement.style.scrollPaddingTop='0px';document.querySelector('#pricing').scrollIntoView()"); await sleep(100);
  const result=await evaluate(`(()=>{const s=document.querySelector('#pricing');const cards=[...s.querySelectorAll('.pricing-card')];return {width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,cards:cards.length,clipped:[...s.querySelectorAll('h2,h3,p,li,a')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent),prices:[...s.querySelectorAll('.pricing-price strong')].map(e=>e.textContent.replace(/\\s/g,'')),buttons:cards.map(e=>Math.round(e.querySelector('a').getBoundingClientRect().top)),features:cards.map(e=>e.querySelectorAll('li').length)}})()`);
  results.push(result); if(result.overflow||result.clipped.length||result.cards!==3||result.prices.join(',')!=='590000,990000,1490000') throw Error(JSON.stringify(result));
  if([1440,900,390,320].includes(width)) {
   await evaluate("scrollTo(0,0);document.querySelectorAll('body *').forEach(e=>{if(getComputedStyle(e).position==='fixed'){e.dataset.captureHidden=e.style.visibility;e.style.visibility='hidden'}})");
   const size=await evaluate("(()=>{const r=document.querySelector('#pricing').getBoundingClientRect();return {width:r.width,height:r.height}})()");
   await send('Emulation.setDeviceMetricsOverride',{width,height:Math.ceil(size.height),deviceScaleFactor:1,mobile:false});
   await evaluate("document.querySelector('#pricing').scrollIntoView({block:'start'})"); await sleep(250);
   const shot=await send('Page.captureScreenshot',{format:'png'});
   fs.writeFileSync(path.join(out,width===1440?'desktop.png':width===390?'mobile.png':width+'.png'),Buffer.from(shot.data,'base64'));
   if(width===1440) {
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
    const state=()=>evaluate("(()=>{const e=document.querySelectorAll('.pricing-card')[1];return {light:getComputedStyle(e.querySelector('.pricing-light')).backgroundColor,beam:Number(getComputedStyle(e,'::before').opacity)}})()");
    const before=await state();
    const point=await evaluate("(()=>{const r=document.querySelectorAll('.pricing-card')[1].getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+100}})()");
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',...point}); await sleep(120); const during=await state();
    await sleep(300); const hovered=await state();
    const hoverShot=await send('Page.captureScreenshot',{format:'png'}); fs.writeFileSync(path.join(out,'hover.png'),Buffer.from(hoverShot.data,'base64'));
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:1,y:1}); await sleep(400); const after=await state();
    if(before.beam!==0||during.beam<=0||during.beam>=1||hovered.beam!==1||after.beam!==0||after.light!=='rgb(182, 188, 198)') throw Error(JSON.stringify({before,during,hovered,after}));
    console.log('Hover transition:',JSON.stringify({before,during,hovered,after}));
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
   }
   await evaluate("document.querySelectorAll('[data-capture-hidden]').forEach(e=>{e.style.visibility=e.dataset.captureHidden;delete e.dataset.captureHidden})");
  }
 }
 const interaction=await evaluate(`(()=>{const c=document.querySelector('#contact-comment');c.value='Наш комментарий';const links=[...document.querySelectorAll('[data-pricing-plan]')];links[0].click();links[2].click();return {value:c.value,hash:location.hash,requestCount:c.value.split('Расчёт тарифа').length-1}})()`);
 if(interaction.value!=='Расчёт тарифа «Расширенный контур»\n\nНаш комментарий'||interaction.hash!=='#contact'||interaction.requestCount!==1) throw Error(JSON.stringify(interaction));
 console.log(JSON.stringify({results,interaction,screenshots:out},null,2));
 fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({results,interaction},null,2));
 await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});
