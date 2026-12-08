import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
await build({ absWorkingDir: fileURLToPath(new URL('../', import.meta.url)), entryPoints: ['scripts/faq.source.js'], outfile: 'scripts/faq.js', tsconfigRaw: {}, bundle: true, minify: true, format: 'iife', target: ['es2020'], legalComments: 'eof' });
