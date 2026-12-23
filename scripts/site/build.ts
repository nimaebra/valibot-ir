import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
import { render } from './page.ts';

const out = 'website/dist';
mkdirSync(out, { recursive: true });
for (const asset of ['fonts', 'mark.svg', 'sim.svg', 'style.css']) {
  cpSync('website/' + asset, out + '/' + asset, { recursive: true });
}

const bundle = await build({
  entryPoints: ['scripts/site/demo.ts'],
  bundle: true,
  minify: true,
  write: false,
  target: 'es2022',
});
const script = bundle.outputFiles[0]!.text;
for (const language of ['en', 'fa'] as const) {
  for (const docs of [true, false]) {
    const route = [language === 'fa' && 'fa', docs && 'docs/mobile'].filter(Boolean).join('/');
    const dir = out + '/' + route;
    mkdirSync(dir, { recursive: true });
    writeFileSync(dir + '/index.html', render(language, docs, script));
  }
}
