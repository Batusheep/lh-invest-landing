import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const source=fs.readFileSync(path.join(dir,'../02-new-concept/assets/brand/hero-logo-figma.svg'),'utf8');
const compound=source.match(/<g id="Vector"[^>]*>\s*<path d="([^"]+)"/)[1];
// Clockwise order: top left, top right, bottom right, bottom left.
const parts=compound.match(/M[^Z]+Z/g);
const originals=[parts[0],parts[2],parts[3],parts[1]];
function sample(d){
 const tokens=d.match(/[A-Za-z]|-?\d*\.?\d+/g);let i=0,p=[0,0],first;const pts=[];
 while(i<tokens.length){const c=tokens[i++];const num=()=>Number(tokens[i++]);let end;
  if(c==='M'){p=[num(),num()];first=p;pts.push(p);continue;}
  if(c==='C'){const a=p,b=[num(),num()],cc=[num(),num()];end=[num(),num()];for(let k=1;k<=40;k++){const t=k/40,u=1-t;pts.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*cc[0]+t*t*t*end[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*cc[1]+t*t*t*end[1]]);}}
  else {if(c==='H')end=[num(),p[1]];else if(c==='V')end=[p[0],num()];else if(c==='L')end=[num(),num()];else if(c==='Z')end=first;else throw Error(c);pts.push(end);}p=end;
 }
 const lengths=[0];for(let k=1;k<pts.length;k++)lengths.push(lengths.at(-1)+Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]));
 const out=[];for(let k=0;k<120;k++){const distance=k/120*lengths.at(-1);let j=1;while(lengths[j]<distance)j++;const t=(distance-lengths[j-1])/(lengths[j]-lengths[j-1]);out.push(pts[j].map((v,a)=>pts[j-1][a]+t*(v-pts[j-1][a])));}return out;
}
const points=originals.map(sample);
const centers=[[116.4425,113.194],[165.1925,113.194],[165.1925,166.5175],[116.4425,166.5175]];
const encode=p=>p.map((v,i)=>(i?'L':'M')+v.map(n=>Number(n.toFixed(3))).join(' ')).join('')+'Z';
const shrink=(p,i)=>p.map(v=>v.map((n,a)=>centers[i][a]+(n-centers[i][a])*.64));
const rectangle=i=>{const p=points[i],xs=p.map(v=>v[0]),ys=p.map(v=>v[1]);return sample(`M${Math.min(...xs)} ${Math.min(...ys)}H${Math.max(...xs)}V${Math.max(...ys)}H${Math.min(...xs)}Z`);};
function animate(values,times,duration){return `<animate attributeName="d" dur="${duration}s" repeatCount="indefinite" calcMode="spline" keyTimes="${times.join(';')}" keySplines="${times.slice(1).map(()=>'.4 0 .2 1').join(';')}" values="${values.map(encode).join(';')}"/>`;}
function svg(mode){
 let output=source.replace('preserveAspectRatio="none"','preserveAspectRatio="xMidYMid meet"').replace('viewBox="0 0 280 280"','viewBox="55 55 170 170" role="img" aria-labelledby="title"').replace('<g id="Frame 3">',`<title id="title">Динамика — ${mode===1?'смена модулей':'перестановка модулей'}</title><style>.still{display:none}@media(prefers-reduced-motion:reduce){.motion{display:none}.still{display:inline}}</style><g id="Frame 3">`);
 const paths=originals.map((d,i)=>{
  let values,times,duration;
  if(mode===1){const start=.10+i*.13;values=[points[i],points[i],rectangle(i),rectangle(i),points[i],points[i]];times=[0,start,start+.055,start+.095,start+.15,1];duration=5.4;}
  else {values=[points[i]];times=[0];for(let hop=0;hop<4;hop++){const a=(i+hop)%4,b=(i+hop+1)%4,base=hop*.19;values.push(points[a],shrink(points[a],a),shrink(points[b],b),points[b]);times.push(base+.055,base+.085,base+.155,base+.19);}values.push(points[i]);times.push(1);duration=8;}
  return `<path id="module-${i+1}" class="motion" d="${d}" fill="white">${animate(values,times,duration)}</path>`;
 }).join('\n')+`<path class="still" d="${compound}" fill="white"/>`;
 // Widen the original shadow region so moving contours are never clipped.
 output=output.replace(/<path d="[^"]+" fill="white"\/>/,paths).replace('x="97" y="90" width="96" height="104"','x="75" y="75" width="130" height="130"');
 return output;
}
for(const mode of [1,2])fs.writeFileSync(path.join(dir,`variant-${mode}.svg`),svg(mode));
// Keep the approved baseline byte-for-byte identical to the original variant.
fs.copyFileSync(path.join(dir,'variant-2.svg'),path.join(dir,'concept-7.svg'));

const concepts=[ {id:0,approved:true,name:'Колесо — общий масштаб',description:'Всё колесо уменьшается перед поворотом, прокручивается по часовой стрелке и возвращается к исходному размеру.',duration:10.8},
 {id:1,name:'Эстафета',description:'Модули начинают движение по очереди. Небольшая задержка создаёт волну по кругу.',duration:8.2},
 {id:2,name:'Орбита',description:'Знак раскрывается, секции проходят по внешним дугам и собираются в новых позициях.',duration:8.2},
 {id:3,name:'Подстройка перед посадкой',description:'В пути секция сохраняет свою форму. Контур меняется только при приближении к новой позиции.',duration:8.2},
 {id:4,name:'Разный темп',description:'Медленный старт, две быстрые перестановки и замедленная финальная сборка.',duration:6.6},
 {id:5,name:'Фиксация',description:'Модули останавливаются чуть раньше и коротким точным движением встают на место.',duration:8.2},
 {id:6,name:'Орбита + подстройка',description:'Движение по внешним дугам с сохранением формы в полёте и преобразованием перед посадкой.',duration:8.2},
 {id:7,name:'Исходная перестановка',description:'Текущий вариант без изменений: синхронный переход, изменение формы и сборка.',duration:8},
 {id:8,name:'Колесо — отдельные сегменты',description:'Каждый сегмент с небольшой задержкой сжимается вокруг своего центра. Колесо поворачивается, сегменты по очереди встают на место.',duration:10.8}
];
const lerp=(a,b,t)=>a+(b-a)*t;
const mix=(a,b,t)=>a.map((p,i)=>p.map((n,j)=>lerp(n,b[i][j],t)));
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const center=[140.8175,139.85575];
function localShape(a,b,t,scale,position){
 const shape=mix(points[a].map(p=>p.map((v,j)=>v-centers[a][j])),points[b].map(p=>p.map((v,j)=>v-centers[b][j])),t);
 return shape.map(p=>p.map((v,j)=>position[j]+v*scale));
}
function pose(id,module,hop,t){
 const a=(module+hop)%4,b=(a+1)%4;
 const delay=id===1?module*.065:0;
 const u=Math.max(0,Math.min(1,(t-delay)/(1-(id===1?.195:0))));
 const orbit=id===2||id===6,late=id===3||id===6;
 const departure=smooth(u/.2),arrival=smooth((u-.78)/.22);
 const travel=smooth((u-.18)/.64);
 const expansion=orbit?Math.sin(Math.PI*travel)*12:0;
 const ca=centers[a],cb=centers[b];
 const pos=ca.map((v,j)=>lerp(v,cb[j],travel));
 if(orbit){
  // Bow each path away from the centre; orientation stays upright.
  const mid=ca.map((v,j)=>(v+cb[j])/2-center[j]);
  const length=Math.hypot(...mid);
  for(let j=0;j<2;j++)pos[j]+=mid[j]/length*expansion;
 }
 let morph=late?smooth((u-.64)/.28):travel;
 const scale=1-.36*departure+.36*arrival;
 if(id===5){
  const approach=smooth((u-.18)/.5),lock=smooth((u-.8)/.2);
  const dist=Math.hypot(cb[0]-ca[0],cb[1]-ca[1]);
  for(let j=0;j<2;j++)pos[j]=lerp(ca[j],cb[j]-(cb[j]-ca[j])/dist*3,approach)+(cb[j]-ca[j])/dist*3*lock;
  morph=approach;
 }
 return localShape(a,b,morph,scale,pos);
}
function advancedSVG(config){
 const paths=originals.map((d,module)=>{
  const values=[points[module]],times=[0];
  const hopDurations=config.id===4?[1.25,.65,.65,1.45]:[1.45,1.45,1.45,1.45];
  let cursor=.6;
  values.push(points[module]);times.push(cursor/config.duration);
  for(let hop=0;hop<4;hop++){
   for(let frame=1;frame<=24;frame++){
    const progress=frame/24;
    values.push(pose(config.id,module,hop,progress));
    times.push((cursor+progress*hopDurations[hop])/config.duration);
   }
   cursor+=hopDurations[hop];
  }
  values.push(points[module]);times.push(1);
  const motion=`<animate attributeName="d" dur="${config.duration}s" repeatCount="indefinite" calcMode="linear" keyTimes="${times.map(t=>t.toFixed(7)).join(';')}" values="${values.map(encode).join(';')}"/>`;
  return `<path id="module-${module+1}" class="motion" d="${d}" fill="white">${motion}</path>`;
 }).join('\n');
 return source.replace('preserveAspectRatio="none"','preserveAspectRatio="xMidYMid meet"')
 .replace('viewBox="0 0 280 280"','viewBox="55 55 170 170" role="img" aria-labelledby="title"')
 .replace('<g id="Frame 3">',`<title id="title">Динамика — концепция ${config.id}: ${config.name}</title><style>.still{display:none}@media(prefers-reduced-motion:reduce){.motion{display:none}.still{display:inline}}</style><g id="Frame 3">`)
 .replace(/<path d="[^"]+" fill="white"\/>/,paths+`<path class="still" d="${compound}" fill="white"/>`)
 .replace('x="97" y="90" width="96" height="104"','x="65" y="65" width="150" height="150"');
}
function wheelSVG(config){
 const cx=140.385,cy=140,outer=config.id===0?Math.hypot(49,3.75):49.615,inner=25.385;
 const gap=7.5;
 const polar=(radius,angle)=>[cx+radius*Math.cos(angle*Math.PI/180),cy+radius*Math.sin(angle*Math.PI/180)].map(n=>Number(n.toFixed(4))).join(' ');
 // Offset BOTH radial edges by gap/2. The angle at the inner radius must
 // differ from the outer angle: this makes parallel cuts, not wedge gaps.
 function sector(start,end){
  const ao=Math.asin(gap/2/outer)*180/Math.PI,ai=Math.asin(gap/2/inner)*180/Math.PI;
  if(end-start<=2*ai)throw Error('Sector too small for the specified gap');
  return `M${polar(outer,start+ao)}A${outer} ${outer} 0 0 1 ${polar(outer,end-ao)}L${polar(inner,end-ai)}A${inner} ${inner} 0 0 0 ${polar(inner,start+ai)}Z`;
 }
 const charts=[[25,25],[15,25,10],[20,30]];
 const step=config.duration/3;
 const times=[0,2.2,3.1,step+2.2,step+3.1,step*2+2.2,step*2+3.1,config.duration].map(t=>(t/config.duration).toFixed(7));
 // Each half-wheel travels clockwise through the visible right window.
 // When it exits, it remains behind the mask until its next entrance.
 // At the loop boundary B and C reset only in the fully hidden left half.
 const angles=[[0,0,180,180,180,180,360,360],[-180,-180,0,0,180,180,180,180],[-180,-180,-180,-180,0,0,180,180]];
 const spline=config.id===0?'.65 0 .15 1':'.42 0 .58 1';
 function scaleAnimation(index=0){
  const stagger=config.id===8?index*.065:0,minimum=config.id===8?.72:.82;
  const keys=[[0,1]];
  for(let hop=0;hop<3;hop++){
   const base=hop*step;
   const shrinkStart=config.id===8?1.64:1.8,growStart=config.id===8?2.94:3.08;
   keys.push([base+shrinkStart+stagger,1],[base+2.12+stagger,minimum],[base+growStart+stagger*.5,minimum],[base+3.44+stagger,1]);
  }
  keys.push([config.duration,1]);
  return `<animateTransform attributeName="transform" type="scale" dur="${config.duration}s" repeatCount="indefinite" calcMode="spline" keyTimes="${keys.map(k=>(k[0]/config.duration).toFixed(7)).join(';')}" keySplines="${keys.slice(1).map(()=>'.4 0 .2 1').join(';')}" values="${keys.map(k=>k[1]).join(';')}"/>`;
 }
 function scaleAround(content,x,y,index){return `<g transform="translate(${x} ${y})"><g>${scaleAnimation(index)}<g transform="translate(${-x} ${-y})">${content}</g></g></g>`;}
 const wheels=charts.map((chart,i)=>{
  let start=-90;
  const paths=chart.map((value,j)=>{
   const end=start+value*3.6,d=sector(start,end),mid=(start+end)/2*Math.PI/180,delta=(end-start)*Math.PI/180;
   // Area centroid of an annular sector, so each piece contracts in place.
   const radius=4*Math.sin(delta/2)*(outer**3-inner**3)/(3*delta*(outer**2-inner**2));
   const x=Number((cx+radius*Math.cos(mid)).toFixed(4)),y=Number((cy+radius*Math.sin(mid)).toFixed(4));
   start=end;const segment=`<path data-segment="${j+1}" d="${d}"/>`;
   return config.id===8?scaleAround(segment,x,y,j):segment;
  }).join('');
  return `<g id="chart-${i+1}" transform="rotate(${angles[i][0]} ${cx} ${cy})">${paths}<animateTransform attributeName="transform" type="rotate" dur="${config.duration}s" repeatCount="indefinite" calcMode="spline" keyTimes="${times.join(';')}" keySplines="${times.slice(1).map(()=>spline).join(';')}" values="${angles[i].map(a=>`${a} ${cx} ${cy}`).join(';')}"/></g>`;
 }).join('\n');
 const moving=config.id===0?scaleAround(wheels,cx,cy,0):wheels;
 const graphics=`<g id="fixed-left" fill="white"><path d="${parts[0]}"/><path d="${parts[1]}"/></g><g class="motion" clip-path="url(#wheel-window)" fill="white">${moving}</g><g class="still" fill="white"><path d="${parts[2]}"/><path d="${parts[3]}"/></g>`;
 return source.replace('preserveAspectRatio="none"','preserveAspectRatio="xMidYMid meet"')
 .replace('viewBox="0 0 280 280"','viewBox="55 55 170 170" role="img" aria-labelledby="title"')
 .replace('<g id="Frame 3">',`<title id="title">Динамика — концепция ${config.id}: ${config.name}</title><style>.still{display:none}@media(prefers-reduced-motion:reduce){.motion{display:none}.still{display:inline}}</style><g id="Frame 3">`)
 .replace(/<path d="[^"]+" fill="white"\/>/,graphics)
 .replace('<defs>',`<defs><clipPath id="wheel-window"><rect x="${cx}" y="80" width="65" height="120"/></clipPath>`)
 .replace('x="97" y="90" width="96" height="104"','x="75" y="75" width="130" height="130"');
}
for(const config of concepts.filter(config=>config.id!==7))fs.writeFileSync(path.join(dir,`concept-${config.id}.svg`),(config.id===0||config.id===8)?wheelSVG(config):advancedSVG(config));
fs.writeFileSync(path.join(dir,'concepts.json'),JSON.stringify(concepts,null,2)+'\n');
const cards=concepts.map(c=>`<article id="concept-${c.id}">
<div class="stage"><object data="concept-${c.id}.svg" type="image/svg+xml" aria-label="Концепция ${c.id}: ${c.name}">Анимированный логотип</object></div>
<h2><span>${c.id}</span> ${c.name}${c.approved?' <small class="approved-badge">Утвержденный</small>':''}</h2><p>${c.description}</p>
<div class="controls"><button type="button" data-action="pause" aria-pressed="false">Пауза</button><button type="button" data-action="restart">Сначала</button><a href="concept-${c.id}.svg" download>SVG</a></div>
</article>`).join('\n');
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8').replaceAll('article:last-child','article#concept-6');
fs.writeFileSync(path.join(dir,'index.html'),html.replace(/<!-- concepts:start -->[\s\S]*?<!-- concepts:end -->/,`<!-- concepts:start -->\n${cards}\n<!-- concepts:end -->`));
console.log('Built original variants and concepts 0–8');
