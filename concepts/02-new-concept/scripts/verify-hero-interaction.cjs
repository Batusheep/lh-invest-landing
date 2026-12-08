const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(__dirname + '/hero-composition.source.js', 'utf8');
const controller = source.slice(source.indexOf('  const resetSlot ='), source.indexOf('  const tick ='));
const setup = `
let time=4800, introFinished=true;
const INTRO=4800, TURN=5600;
const runs=new Map(), pressAnimations=new Map(), introAnimations=[];
const connectionTitles={reset(){},paint(){}};
const reduced={matches:false};
const order=[0,1,2], bladePaths=['blade'];
const core={setAttribute(){},removeAttribute(){},addEventListener(){}};
const coreTile={animate(){return {cancel(){}}}};
const scene={classList:{toggle(){},remove(){}}};
const getComputedStyle=()=>({scale:'1'});
const slots=Array.from({length:3},()=>{
 const fragment={active:0,animate(){this.active++; const f=this; return {cancel(){f.active--;},effect:{}};}};
 return {dataset:{},attrs:{},fragment,setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},addEventListener(){},querySelector(s){return s==='.hero-fragment'?fragment:{textContent:'card'}}};
});
const statusIcons=slots.map(()=>({badge:{dataset:{},offsetWidth:28},state:'idle',blades:[{morph:{set(){}},path:{style:{}}}]}));
const paintStatus=(i,p)=>{statusIcons[i].badge.dataset.state=p<1950?'loading':p<2350?'morphing':p<2850?'done':'idle'};
`;
vm.runInNewContext(setup + controller + `
// Intro clicks are ignored.
introFinished=false; activate(0); assert.equal(runs.size,0); introFinished=true;
// Three fast presses keep the original run and press animation.
activate(0); time+=10; activate(0); time+=10; activate(0);
assert.equal(runs.size,1); assert.equal(runs.get(0).start,time-20);
assert.equal(pressAnimations.size,1); assert.equal(slots[0].fragment.active,1);
// A different card runs independently, including across an automatic turn.
activate(1); assert.equal(runs.size,2);
const manualStart=runs.get(0).start; paint(); assert.equal(runs.get(0).start,manualStart);
time+=1700; paint(); assert.equal(statusIcons[0].badge.dataset.state,'morphing');
time+=400; paint(); assert.equal(statusIcons[0].badge.dataset.state,'done');
time+=700; paint(); assert.equal(runs.size,0); assert.equal(slots[0].dataset.phase,'detail');
// No delayed queued runs start after the last click.
time+=500; paint(); assert.equal(runs.size,0);
// A completed card can be started again.
activate(0); assert.equal(runs.get(0).start,time); runs.clear(); clearSlots();
// Time passing never starts widgets automatically.
time=INTRO+TURN*10; paint(); assert.equal(runs.size,0);
activate(1); assert.equal(runs.size,1);
// Logo starts every idle widget without resetting the running one.
const previousStart=runs.get(1).start;
activateAll(); assert.equal(runs.size,3); assert.equal(runs.get(1).start,previousStart);
const starts=[...runs.values()].map(run=>run.start); time+=10; activateAll();
assert.deepEqual([...runs.values()].map(run=>run.start),starts);
assert.ok(pressAnimations.has('logo'));
`, {assert,clearTimeout,setTimeout});
console.log('PASS: intro lock, triple-click ignored while busy, independent cards, morph/check, cleanup, no queue, click-only playback');
