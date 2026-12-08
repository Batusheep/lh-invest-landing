import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

await build({
  entryPoints: [fileURLToPath(new URL('./hero-composition.source.js', import.meta.url))],
  outfile: fileURLToPath(new URL('./hero-composition.js', import.meta.url)),
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  legalComments: 'eof'
});
console.log('Built local hero animation with Morphicons loader → check.');
