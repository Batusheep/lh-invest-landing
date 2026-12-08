import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { parseHTML } from 'linkedom';
import { typographNodes } from './typography-rules.js';

const bundle = readFileSync(new URL('./typography.js', import.meta.url), 'utf8');
const format = text => { const node = { data: text }; typographNodes([node]); return node.data; };
for (const [before, after] of [
  ['В платформе и для бизнеса', 'В\u00a0платформе и\u00a0для\u00a0бизнеса'],
  ['из-за ошибки, из-под контроля', 'из-за\u00a0ошибки, из-под\u00a0контроля'],
  ['Можно ли подключить?', 'Можно\u00a0ли подключить?'],
  ['Сделали бы иначе. Он же', 'Сделали\u00a0бы иначе. Он\u00a0же'],
  ['для\n    вашего бизнеса', 'для\u00a0вашего бизнеса'],
  ['Мы работаем на рынке', 'Мы работаем на\u00a0рынке'],
  ['«Текст» - 10 руб., 19% и 1м²', '«Текст» - 10 руб., 19% и\u00a01м²'],
  ['HTML &nbsp; в тексте', 'HTML &nbsp; в тексте']
]) {
  assert.equal(format(before), after);
  assert.equal(format(after), after, 'Idempotence');
}
function context(html) {
  const { window } = parseHTML(html);
  const sandbox = vm.createContext({ document: window.document, Node: window.Node, NodeFilter: { SHOW_TEXT: 4, FILTER_ACCEPT: 1, FILTER_REJECT: 2 }, MutationObserver: window.MutationObserver });
  vm.runInContext(bundle, sandbox);
  return { window, sandbox, document: window.document };
}
const test = context(`<!doctype html><html lang="ru"><body>
  <p id="inline">Работаем в <a href="#contact">вашей <strong>платформе</strong></a> и <em>помогаем</em>.</p>
  <p id="split"><span>Подключение для</span><span> \n </span><b>бизнеса</b></p>
  <p id="break">Работаем в<br> России</p>
  <p lang="en">A project in progress</p><p data-no-typography>Работаем в России</p>
  <div class="ui-illustration">Работаем в России</div><div class="hero-scene">Работаем в России</div>
  <code>Работаем в России</code><textarea>Работаем в России</textarea>
  <div contenteditable>Работаем в России</div><p role="status">Работаем в России</p>
  <form><label>Работаем в России<input value="Работаем в России"></label></form>
</body></html>`);
assert.equal(test.document.querySelector('#inline').textContent, 'Работаем в\u00a0вашей платформе и\u00a0помогаем.');
assert.equal(test.document.querySelector('#inline a').getAttribute('href'), '#contact');
assert.equal(test.document.querySelector('#split').textContent, 'Подключение для\u00a0бизнеса');
assert.equal(test.document.querySelector('#break').innerHTML, 'Работаем в<br> России');
for (const selector of ['[data-no-typography]', '.ui-illustration', '.hero-scene', 'code', 'textarea', '[contenteditable]', '[role=status]']) {
  assert.equal(test.document.querySelector(selector).textContent, 'Работаем в России', selector);
}
assert.equal(test.document.querySelector('input').value, 'Работаем в России');
assert.equal(test.document.querySelector('label').firstChild.data, 'Работаем в\u00a0России');
const link = test.document.querySelector('a');
let clicks = 0;
link.addEventListener('click', () => clicks++);
test.document.querySelector('#inline').firstChild.data = 'Помогаем в ';
await new Promise(resolve => setTimeout(resolve, 20));
assert.equal(test.document.querySelector('#inline').firstChild.data, 'Помогаем в\u00a0');
assert.equal(test.document.querySelector('a'), link, 'Preserve inline node identity');
link.dispatchEvent(new test.window.Event('click'));
assert.equal(clicks, 1, 'Preserve event handlers');
const dynamic = test.document.createElement('p');
dynamic.textContent = 'Готовим платформу для бизнеса';
test.document.body.append(dynamic);
await new Promise(resolve => setTimeout(resolve, 20));
assert.equal(dynamic.textContent, 'Готовим платформу для\u00a0бизнеса');

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const page = context(html);
const before = parseHTML(html).document.body.textContent;
const spaces = text => text.replace(/\s+/gu, ' ');
assert.equal(spaces(page.document.body.textContent), spaces(before), 'Only whitespace changes in real page');
assert.ok((page.document.body.textContent.match(/\u00a0/g) || []).length > (before.match(/\u00a0/g) || []).length + 30);
assert.ok(html.indexOf('scripts/typography.js') < html.indexOf('scripts/main.js'));
assert.ok(html.indexOf('scripts/typography.js') < html.indexOf('scripts/weight-wave.js'));
// Test the existing letter animation after the typography pass.
Object.assign(page.sandbox, {
  matchMedia: () => ({ matches: true, addEventListener() {} }),
  IntersectionObserver: class { observe() {} },
  cancelAnimationFrame() {}, requestAnimationFrame() { return 1; }
});
vm.runInContext(readFileSync(new URL('./weight-wave.js', import.meta.url), 'utf8'), page.sandbox);
assert.ok(page.document.querySelectorAll('.wave-letter').length > 20);
assert.equal(spaces(page.document.querySelector('#hero-title').textContent), spaces(context(html).document.querySelector('#hero-title').textContent));
const wave = context('<html lang="ru"><body><h1 id="hero-title">Платформа для вашего бизнеса</h1></body></html>');
Object.assign(wave.sandbox, {
  matchMedia: () => ({ matches: true, addEventListener() {} }),
  IntersectionObserver: class { observe() {} }
});
vm.runInContext(readFileSync(new URL('./weight-wave.js', import.meta.url), 'utf8'), wave.sandbox);
assert.ok([...wave.document.querySelectorAll('.wave-word')].some(element => element.textContent === 'для\u00a0вашего'), 'Weight wave keeps preposition groups together');
console.log('PASS Typograf: Russian rules, whitespace-only edits, inline links, line breaks, exclusions, dynamic content, idempotence, real landing HTML, Weight wave compatibility.');
