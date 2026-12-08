import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { copyFile, mkdir } from 'node:fs/promises';

await build({
  absWorkingDir: fileURLToPath(new URL('../', import.meta.url)),
  entryPoints: [fileURLToPath(new URL('./typography.source.js', import.meta.url))],
  outfile: fileURLToPath(new URL('./typography.js', import.meta.url)), tsconfigRaw: {},
  bundle: true, minify: true, format: 'iife', target: ['es2020'], legalComments: 'eof'
});
await mkdir(new URL('../licenses/', import.meta.url), { recursive: true });
await copyFile(new URL('../node_modules/typograf/LICENSE.md', import.meta.url), new URL('../licenses/typograf-MIT.md', import.meta.url));
console.log('Built local Typograf with whitespace-only Russian rules.');
