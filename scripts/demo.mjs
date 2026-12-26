import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';

async function bundle(entry, format) {
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    format,
    minify: true,
    target: 'es2022',
  });
  return result.outputFiles[0].text;
}
const template = await bundle('demo/template.ts', 'esm');
const { page } = await import('data:text/javascript,' + encodeURIComponent(template));
const script = await bundle('demo/app.ts', 'iife');
await mkdir('dist/demo', { recursive: true });
await writeFile('dist/demo/index.html', page + '<script>' + script + '</script></body></html>');
