const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../concepts/02-new-concept/scripts/scroll-reveal.js'), 'utf8');

function setup({ reduced = false, fail = false, width = 1440 } = {}) {
  const events = {}, windowEvents = {}, media = { matches: reduced };
  media.addEventListener = (_, handler) => { media.change = handler; };
  let observer;
  const parent = {};
  const elements = [100, 1100, 1100, 2100].map((top, index) => {
    const classes = new Set();
    return {
      parentElement: parent, index, classes,
      classList: { add: name => classes.add(name), remove: name => classes.delete(name) },
      getBoundingClientRect: () => ({ top, left: index * 300, width: 280, height: 300 }),
      animate(frames, options) {
        const animation = { frames, options, cancel() { this.cancelled = true; } };
        this.animation = animation;
        return animation;
      }
    };
  });
  class Observer {
    constructor(callback) { if (fail) throw Error('Unsupported runtime'); this.callback = callback; this.observed = new Set(); observer = this; }
    observe(element) { this.observed.add(element); }
    unobserve(element) { this.observed.delete(element); }
    disconnect() { this.observed.clear(); }
  }
  vm.runInNewContext(source, {
    window: {
      innerHeight: 900,
      matchMedia: query => query.includes('reduced') ? media : { matches: width <= 760 },
      addEventListener: (event, handler) => { windowEvents[event] = handler; },
      IntersectionObserver: Observer
    },
    IntersectionObserver: Observer,
    Element: { prototype: { animate() {} } },
    document: {
      querySelectorAll: () => elements,
      addEventListener: (event, handler) => { events[event] = handler; }
    }
  });
  return { elements, observer, media, events, windowEvents };
}
const isPending = element => element.classes.has('scroll-reveal-pending');
for (const width of [1440, 390, 320]) {
  const state = setup({ width });
  const [initial, first, sibling, last] = state.elements;
  assert.equal(isPending(initial), false, 'Initial viewport stays visible');
  assert.equal(state.observer.observed.size, 3);
  const entries = [first, sibling].map(target => ({ target, isIntersecting: true, boundingClientRect: target.getBoundingClientRect() }));
  state.observer.callback(entries);
  assert.equal(first.animation.frames[0].filter, width <= 760 ? 'blur(4px)' : 'blur(7px)');
  assert.equal(sibling.animation.options.delay, width <= 760 ? 0 : 70);
  assert.equal(isPending(first), false);
  const animation = first.animation;
  animation.onfinish();
  assert.equal(animation.cancelled, true, 'Animation releases filter after completion');
  state.observer.callback(entries);
  assert.equal(first.animation, animation, 'Entrance never replays');
  state.events.focusin({ target: { closest: () => last } });
  assert.equal(isPending(last), false, 'Keyboard focus exposes content immediately');
  state.media.matches = true;
  state.media.change({ matches: true });
  assert.ok(state.elements.every(element => !isPending(element)));
  assert.equal(sibling.animation.cancelled, true, 'Live reduced-motion cancels active animations');
  console.log(`PASS ${width}px: blur, stagger, cleanup, once, focus, live reduced-motion`);
}
assert.ok(setup({ reduced: true }).elements.every(element => !isPending(element)));
assert.ok(setup({ fail: true }).elements.every(element => !isPending(element)));
const print = setup();
print.windowEvents.beforeprint();
assert.ok(print.elements.every(element => !isPending(element)));
const css = fs.readFileSync(path.join(__dirname, '../concepts/02-new-concept/styles/scroll-reveal.css'), 'utf8');
assert.ok(css.includes('@media print') && css.includes('prefers-reduced-motion'));
console.log('PASS reduced-motion at load, initialization failure, print fallback');
