import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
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
const stage = resolve(mkdtempSync('website/.pages-'));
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
    const html = readFileSync(dir + '/' + file, 'utf8');
    assert(html.includes('href="' + origin + routes[index] + '"'), file);
    assert(html.includes('>v' + version + '</a>'), file);
    assert(!html.includes('npm pack'), file);
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (!url?.startsWith('/')) continue;
      assert(url.startsWith(base), file + ' escapes project path: ' + url);
      const path = url.split('#')[0]!.split('?')[0]!;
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

  const pkgEntry = resolve(stage, 'node_modules/valibot-ir/dist/index.mjs');
  execFileSync(process.execPath, ['scripts/site/verify.ts', pkgEntry], { stdio: 'inherit' });

  const distDir = resolve(stage, 'dist');
  execFileSync('pnpm', ['--filter', './website', 'run', 'build'], {
    stdio: 'inherit',
    env: {
      ...process.env,
      ASTRO_TELEMETRY_DISABLED: '1',
      SITE_BASE: base,
      SITE_VERSION: version,
      SITE_OUT: distDir,
      VALIBOT_IR_ENTRY: pkgEntry,
    },
  });

  verify(distDir, version);
  mkdirSync(output, { recursive: true });
  const destination = resolve(output, 'valibot-ir');
  rmSync(destination, { recursive: true, force: true });
  renameSync(distDir, destination);
} finally {
  rmSync(stage, { recursive: true, force: true });
}
