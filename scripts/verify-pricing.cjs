const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const source = JSON.parse(fs.readFileSync(path.join(root,'concepts/02-new-concept/pricing/pricing-data.json'),'utf8'));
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
 await send('Emulation.setDeviceMetricsOverride',{width:1920,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
 const motion=await evaluate(`(async()=>{const b=document.querySelector('.pricing-body'), t=document.querySelector('.pricing-expand button');const h=()=>b.getBoundingClientRect().height;const wait=ms=>new Promise(r=>setTimeout(r,ms));const start=h();t.click();await wait(200);const mid=h();await wait(450);const end=h();t.click();await wait(200);const closing=h();await wait(450);return {start,mid,end,closing,final:h(),icon:!!t.querySelector('span')};})()`);
 if(!(motion.start<motion.mid&&motion.mid<motion.end&&motion.start<motion.closing&&motion.closing<motion.end&&motion.final===motion.start&&!motion.icon))throw Error(JSON.stringify(motion));
 console.log('Animation:',motion);
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
 const morph=await evaluate(`(async()=>{const c=document.querySelector('.pricing-download'),svg=c.querySelector('svg'),p=svg.querySelector('path'),a=c.querySelector('a');const from=p.getAttribute('d'),wait=ms=>new Promise(r=>setTimeout(r,ms));const event=n=>c.dispatchEvent(new PointerEvent(n));event('pointerenter');await wait(160);const intermediate=[...svg.querySelectorAll(':scope > path')].filter(x=>getComputedStyle(x).display!=='none').map(x=>({d:x.getAttribute('d'),fill:getComputedStyle(x).fill,area:x.getBBox().width*x.getBBox().height}));await wait(400);const to=p.getAttribute('d');event('pointerleave');await wait(450);return {from,to,back:p.getAttribute('d'),intermediate,buttonIcon:!!a.querySelector('svg'),meta:!!c.querySelector('.pricing-file-meta')};})()`);
 if(morph.from===morph.to||morph.from!==morph.back||!morph.buttonIcon||morph.meta||!morph.intermediate.some(x=>x.area>40&&x.fill!=='none'&&!/NaN/.test(x.d)))throw Error(JSON.stringify(morph));
 console.log('Download morph OK');
 const downloads=await evaluate(`[...document.querySelectorAll('.pricing-download a[download]')].map(a=>a.getAttribute('href'))`);
 if(downloads.length!==2 || !downloads.every(p=>fs.existsSync(path.resolve(root,'concepts/02-new-concept',p))))throw Error('Missing downloads: '+downloads);
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 const results=[];
 for(const width of [1920,1440,1100,1051,1050,760,390,320]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
  await evaluate("document.documentElement.style.scrollBehavior='auto';document.querySelector('#pricing').scrollIntoView()");
  await sleep(200);
  const result=await evaluate(`(()=>{const s=document.querySelector('#pricing'),desktop=innerWidth>1050;const cards=[...s.querySelectorAll(desktop?'.pricing-head .pricing-card':'.pricing-mobile .pricing-card')];const body=s.querySelector('.pricing-body'),btn=s.querySelector('.pricing-expand button');let interaction;if(desktop){btn.click();const expanded=[...body.querySelectorAll('.pricing-row:not(.pricing-description-row)')].filter(e=>e.offsetHeight).length;scrollTo(0,body.getBoundingClientRect().top+scrollY+150);const sticky=Math.round(s.querySelector('.pricing-head').getBoundingClientRect().top);btn.click();interaction={expanded,sticky,collapsed:[...body.querySelectorAll('.pricing-row:not(.pricing-description-row)')].filter(e=>e.offsetHeight).length};}else{const d=cards[0].querySelector('details');d.querySelector('summary').click();interaction={open:d.open,features:d.querySelectorAll('li').length};d.querySelector('summary').click();}return {width:innerWidth,cards:cards.length,clipped:cards.flatMap(c=>[...c.querySelectorAll('h3,p,a')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.textContent)),interaction}})()`);
  results.push(result);
  if(result.cards!==source.plans.length||result.clipped.length||(width>1050&&(result.interaction.expanded!==source.features.length||result.interaction.collapsed!==source.visibleRows))||(width<=1050&&!result.interaction.open))throw Error(JSON.stringify(result));
  await evaluate("document.querySelector('#pricing').scrollIntoView()");
  if([1920,1440,390].includes(width)){const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,width+'.png'),Buffer.from(shot.data,'base64'));}
 }
 const interaction=await evaluate(`(()=>{const c=document.querySelector('#contact-comment');c.value='Test';const links=[...document.querySelectorAll('.pricing-mobile [data-pricing-plan]')];links[0].click();links[2].click();return {value:c.value,hash:location.hash}})()`);
 if(!interaction.value.includes(source.plans[2].name)||interaction.hash!=='#contact')throw Error(JSON.stringify(interaction));
 console.log(JSON.stringify({results,interaction},null,2));
 await send('Browser.close');
}
main().catch(e=>{console.error(e);chrome.kill();process.exitCode=1;});





