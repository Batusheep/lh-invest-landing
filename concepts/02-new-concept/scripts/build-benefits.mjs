import { build } from 'esbuild';
import { readFile, writeFile, copyFile } from 'node:fs/promises';
import lucide from 'lucide';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const icons = [lucide.Pause, lucide.ArrowRight, lucide.Zap, lucide.ClipboardCheck, lucide.Blocks, lucide.ShieldCheck];
const names = ['pause', 'arrow-right', 'zap', 'clipboard-check', 'blocks', 'shield-check'];
const render = icon => icon.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).filter(([key]) => key !== 'key').map(([key, value]) => `${key}="${value}"`).join(' ')}/>`).join('');
const htmlPath = new URL('index.html', root);
let html = await readFile(htmlPath, 'utf8');
let index = 0;
html = html.replace(/(<section class="benefits"[\s\S]*?<\/section>)/, section => section.replace(/<svg([^>]*)>[\s\S]*?<\/svg>/g, (_, attrs) => {
  const icon = icons[index];
  const name = names[index++];
  if (!icon) throw new Error('Unexpected extra icon in benefits section');
  attrs = attrs.replace(/ data-lucide="[^"]*"/g, '');
  attrs = attrs.replace(/viewBox="[^"]*"/, 'viewBox="0 0 24 24"');
  return `<svg${attrs} data-lucide="${name}">${render(icon)}</svg>`;
}));
if (index !== icons.length) throw new Error(`Expected ${icons.length} icons, found ${index}`);
await writeFile(htmlPath, html);
await build({ entryPoints: [fileURLToPath(new URL('scripts/agent-steps.source.js', root))], outfile: fileURLToPath(new URL('scripts/agent-steps.js', root)), bundle: true, minify: true, format: 'iife', target: ['es2020'], legalComments: 'eof' });
await copyFile(new URL('node_modules/lucide/LICENSE', root), new URL('licenses/lucide-ISC.txt', root));
console.log('Built Agent Steps and six official Lucide icons.');
