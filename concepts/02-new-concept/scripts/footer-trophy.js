(() => {
 for(const card of document.querySelectorAll('.site-footer--award-blur .footer-rating')) init(card);
 function init(card){
 if(!card || !window.trophySource || !matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
 const canvas=document.createElement('canvas'); canvas.className='footer-rating-motion'; canvas.width=400; canvas.height=478; canvas.setAttribute('aria-hidden','true');
 card.insertBefore(canvas,card.querySelector('.footer-rating-copy'));
 const image=new Image(),ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 let ready=false,elapsed=0,envelope=0,target=0,last=0,frame=0,base,ribbon,output;
 function setup(){
 ctx.drawImage(image,0,0,W,H);
 const original=ctx.getImageData(0,0,W,H);
 base=new ImageData(new Uint8ClampedArray(original.data),W,H);
 ribbon=new ImageData(W,H); output=new ImageData(W,H);
 // Isolate only free red ribbon, leaving the red band on the trophy intact.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=(y*W+x)*4,[r,g,b,a]=original.data.subarray(i,i+4);
  if(x>W*.52 && y>H*.48 && a && r>g*1.35 && r>b*1.2){
   ribbon.data.set(original.data.subarray(i,i+4),i);base.data.fill(0,i,i+4);
  }
 }
 ready=true;render();card.classList.add("is-motion-ready");
}
 function render(){
 if(!ready)return;
 output.data.set(base.data);
 const phase=elapsed/2200*2*Math.PI;
 for(let x=Math.floor(W*.52);x<W;x++){
  const u=Math.max(0,(x-W*.52)/(W*.48));
  const dy=30*envelope*Math.pow(u,1.5)*(-0.7 + 0.85*Math.sin(phase-u*4.5) + 0.22*Math.sin(2*phase-u*7));
  for(let y=Math.floor(H*.25);y<H;y++){
   const sy=y-dy,y0=Math.floor(sy),f=sy-y0;if(y0<0||y0>=H-1)continue;
   const i=(y*W+x)*4,j=(y0*W+x)*4,k=j+W*4;
   const a0=ribbon.data[j+3]*(1-f),a1=ribbon.data[k+3]*f,a=a0+a1;if(a<.1)continue;
   const bg=output.data[i+3]/255,alpha=a/255,oa=alpha+bg*(1-alpha);
   for(let c=0;c<3;c++)output.data[i+c]=((ribbon.data[j+c]*a0+ribbon.data[k+c]*a1)/255+output.data[i+c]*bg*(1-alpha))/oa;
   output.data[i+3]=oa*255;
  }
 }
 ctx.putImageData(output,0,0);
}
 function tick(now){
  frame=0;const delta=last?Math.min(now-last,50):16;last=now;elapsed+=delta;
  envelope+=(target-envelope)*(1-Math.exp(-delta/130));
  if(target===0&&envelope<.003){envelope=0;elapsed=0;render();last=0;return}
  render();frame=requestAnimationFrame(tick);
 }
 function setTarget(value){target=value;if(ready&&!frame){last=0;frame=requestAnimationFrame(tick)}}
 card.addEventListener('pointerenter',()=>setTarget(1));card.addEventListener('pointerleave',()=>setTarget(0));
 image.addEventListener('load',()=>{setup();if(card.matches(':hover'))setTarget(1)},{once:true});
 image.src=window.trophySource;
 }
})();
