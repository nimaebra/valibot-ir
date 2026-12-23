import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { resolve } from 'node:path';
import manifest from '../../package.json' with { type: 'json' };

const rehearsal = process.argv[2] === '--test';
const output = rehearsal ? 'website/rehearsal' : 'website/pages';
const stage = mkdtempSync('website/.pages-');
const registry = '--registry=https://registry.npmjs.org';
const base = '/valibot-ir/';
const origin = 'https://nimaebra.github.io';

function verify(dir: string, version: string) {
  const files = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((file) =>
    file.endsWith('index.html'),
  );
  const routes = files.map((file) => base + file.slice(0, -'index.html'.length));
  assert(routes.includes(base + 'fa/playground/form/'));
  for (const [index, file] of files.entries()) {
    const html = readFileSync(dir + '/' + file, 'utf8').split('<script>')[0]!;
    assert(html.includes('href="' + origin + routes[index] + '"'), file);
    assert(html.includes('>v' + version + '</a>'), file);
    assert(!html.includes('npm pack'), file);
    for (const [, url] of html.matchAll(/(?:href|src|<option value)="([^"]+)"/g)) {
      if (!url?.startsWith('/')) continue;
      assert(url.startsWith(base), file + ' escapes project path: ' + url);
      const path = url.split('#')[0]!;
      assert(
        path.endsWith('/')
          ? routes.includes(path)
          : existsSync(dir + '/' + path.slice(base.length)),
        file + ' broken link: ' + url,
      );
    }
  }
  writeFileSync(
    dir + '/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      routes
        .sort()
        .map((route) => '<url><loc>' + origin + route + '</loc></url>')
        .join('\n') +
      '\n</urlset>\n',
  );
  console.log('Verified ' + routes.length + ' pages for ' + version);
}

try {
  const version = manifest.version;
  assert.match(version, /^\d+\.\d+\.\d+$/);
  // The consumer package boundary prevents self-references to the checkout.
  writeFileSync(
    stage + '/package.json',
    JSON.stringify({ name: 'pages-consumer', private: true, type: 'module' }),
  );
  if (rehearsal) {
    const archive = execFileSync(
      'npm',
      [
        'pack',
        '--silent',
        '--ignore-scripts',
        '--cache',
        stage + '/cache',
        '--pack-destination',
        stage,
      ],
      { encoding: 'utf8' },
    ).trim();
    // Use the frozen installation for dependencies, even on a runner with an empty npm cache.
    const pkg = stage + '/node_modules/valibot-ir';
    mkdirSync(pkg, { recursive: true });
    execFileSync('tar', ['-xzf', stage + '/' + archive, '-C', pkg, '--strip-components=1']);
  } else {
    const latest = execFileSync('npm', ['view', 'valibot-ir@latest', 'version', registry], {
      encoding: 'utf8',
    }).trim();
    assert.equal(latest, version, 'The checkout must match the latest stable npm release');
    execFileSync(
      'npm',
      [
        'install',
        '--ignore-scripts',
        '--no-fund',
        '--no-audit',
        registry,
        'valibot-ir@' + version,
        'valibot@' + manifest.peerDependencies.valibot,
      ],
      { cwd: stage, stdio: 'inherit' },
    );
  }
  mkdirSync(stage + '/src');
  writeFileSync(stage + '/src/index.ts', "export * from 'valibot-ir';\n");
  cpSync('scripts/site', stage + '/scripts/site', { recursive: true });
  cpSync('tsconfig.json', stage + '/tsconfig.json');
  for (const name of ['fonts', 'mark.svg', 'sim.svg', 'style.css'])
    cpSync('website/' + name, stage + '/website/' + name, { recursive: true });
  execFileSync(process.execPath, ['scripts/site/build.ts', version], {
    cwd: stage,
    stdio: 'inherit',
  });
  const dir = stage + '/website/dist';
  verify(dir, version);
  mkdirSync(output, { recursive: true });
  const destination = resolve(output, 'valibot-ir');
  rmSync(destination, { recursive: true, force: true });
  renameSync(dir, destination);
} finally {
  rmSync(stage, { recursive: true, force: true });
}
