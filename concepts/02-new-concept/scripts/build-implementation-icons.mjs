import { build } from 'esbuild';
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import lucide from 'lucide';
const { ZoomIn, SlidersHorizontal, FileText, Laptop } = lucide;

const root = fileURLToPath(new URL('../', import.meta.url));
const entry = path.join(root, 'scripts/implementation-icons.source.js');
const svg = icon => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + icon.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).filter(([key]) => key !== 'key').map(([key, value]) => `${key}="${value}"`).join(' ')}/>`).join('') + '</svg>';
let index = 0;
const icons = [ZoomIn, SlidersHorizontal, FileText, Laptop];
const htmlPath = path.join(root, 'index.html');
const html = await readFile(htmlPath, 'utf8');
await writeFile(htmlPath, html.replace(/(<span class="implementation-icon" aria-hidden="true">)[\s\S]*?(<\/span>)/g, (_, start, end) => start + svg(icons[index++]) + end));
if (index !== 4) throw new Error(`Expected four implementation icons, found ${index}`);
await build({ entryPoints: [entry], outfile: path.join(root, 'scripts/implementation-icons.js'), bundle: true, minify: true, format: 'iife', target: ['es2020'], legalComments: 'eof' });
const licenses = path.join(root, 'assets/morphicons');
await mkdir(licenses, { recursive: true });
await copyFile(path.join(root, 'node_modules/morphicons/LICENSE'), path.join(licenses, 'LICENSE'));
console.log('Built local icon animation and four Lucide SVG fallbacks.');

