import { configure, objectSchema, type Options } from './configuration.ts';
import { playgroundPath } from './explorer.ts';
import { mobileSnippet } from './snippets.ts';
import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import * as v from 'valibot';
import * as ir from '../../src/index.ts';
import { action, rules, sample, slug } from './catalog.ts';
import { render } from './page.ts';
import { snippet } from './reference.ts';

const version = process.argv[2];
if (version) assert.match(version, /^\d+\.\d+\.\d+$/);
const out = 'website/dist';
const languages = ['en', 'fa'] as const;
const schemas = Object.keys(ir).filter((name) => /^v[A-Z]/.test(name));
assert.deepEqual(
  rules.map((rule) => rule.schema).sort(),
  schemas.sort(),
  'Missing or duplicate reference pages',
);
assert.equal(new Set(rules.map(slug)).size, rules.length);
const documented = new Set([
  'normalizeDigits',
  'normalizeText',
  'preprocessNumber',
  'toEnglishDigits',
  'verifyAndNormalize',
]);
const examples = mkdtempSync('website/.examples-');
try {
  for (const rule of rules) {
    documented.add(rule.schema);
    if (rule.schema !== 'vBillPayment') documented.add(action(rule));
    for (const name of rule.helpers) documented.add(name);
    const factory = ir[rule.schema as keyof typeof ir] as (
      options: ir.BaseOptions,
    ) => v.GenericSchema;
    for (const locale of languages) {
      const settings: Options = { locale };
      if (rule.schema === 'vMobile') settings.strictZero = false;
      if (rule.schema === 'vPersianText') {
        settings.allowDigits = true;
        settings.allowPunctuation = true;
      }
      if (rule.group === 'amounts') {
        settings.min = 0;
        settings.max = 10000;
      }
      if (rule.schema === 'vCryptoAddress') settings.ticker = 'TRX';
      const configured = configure(
        rule.schema,
        factory,
        settings,
        rule.group !== 'amounts' && rule.schema !== 'vBillPayment',
      );
      writeFileSync(examples + '/explore-' + slug(rule) + '-' + locale + '.mts', configured.source);
      const schema = factory({ locale });
      for (const valid of [true, false]) {
        const result = v.safeParse(schema, sample(rule, valid));
        assert.equal(result.success, valid, rule.schema + ' sample is stale');
      }
      if (rule.schema === 'vMobile') {
        for (const format of ['any', 'local', 'short'])
          for (const digits of [true, false]) {
            writeFileSync(
              examples + '/' + locale + '-' + format + '-' + digits + '.mts',
              mobileSnippet(locale, format, digits),
            );
          }
      } else
        writeFileSync(examples + '/' + slug(rule) + '-' + locale + '.mts', snippet(rule, locale));
    }
  }
  for (const locale of languages) {
    const { schema, source } = objectSchema([
      { key: 'phone', config: configure('vMobile', ir.vMobile, { locale }, true) },
      {
        key: 'nationalCode',
        config: configure('vNationalCode', ir.vNationalCode, { locale }, false),
      },
    ]);
    writeFileSync(examples + '/registration-' + locale + '.mts', source);
    const id = rules.find((rule) => rule.schema === 'vNationalCode')!;
    const phone = '۰۹۱۲۱۲۳۴۵۶۷';
    const invalid = v.safeParse(schema, { phone, nationalCode: id.invalid });
    assert.equal(invalid.issues?.[0]?.path?.[0].key, 'nationalCode');
    assert.deepEqual(v.parse(schema, { phone, nationalCode: id.valid }), {
      phone: '09121234567',
      nationalCode: id.valid,
    });
  }
  assert.deepEqual(
    [...documented].sort(),
    Object.keys(ir).sort(),
    'Check reference coverage against public exports',
  );
  writeFileSync(
    examples + '/tsconfig.json',
    JSON.stringify({
      extends: '../../tsconfig.json',
      include: ['*.mts'],
      compilerOptions: version ? {} : { paths: { 'valibot-ir': ['../../src/index.ts'] } },
    }),
  );
  execFileSync(
    process.execPath,
    [fileURLToPath(import.meta.resolve('typescript/bin/tsc')), '-p', examples],
    { stdio: 'inherit' },
  );
} finally {
  rmSync(examples, { recursive: true, force: true });
}

mkdirSync(out, { recursive: true });
for (const asset of ['fonts', 'mark.svg', 'sim.svg', 'style.css']) {
  cpSync('website/' + asset, out + '/' + asset, { recursive: true });
}

// Import only the active schema so a phone demo never downloads unrelated reference data.
async function bundle(contents: string) {
  const result = await build({
    stdin: { contents, resolveDir: process.cwd() },
    bundle: true,
    minify: true,
    write: false,
    target: 'es2022',
  });
  return result.outputFiles[0]!.text;
}
const builder = await bundle(
  "import {startBuilder} from './scripts/site/builder.ts'; startBuilder();",
);
for (const language of languages) {
  const dir = out + (language === 'fa' ? '/fa/' : '/') + 'playground/form/';
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + 'index.html', render(language, 'builder', builder, version));
}
const mobile = await bundle("import {mountMobile} from './scripts/site/demo.ts'; mountMobile();");
for (const page of ['home', 'index', ...rules] as const) {
  const route = page === 'home' ? '' : page === 'index' ? 'docs/' : 'docs/' + slug(page) + '/';
  let script = mobile;
  if (page === 'index') script = '';
  if (typeof page === 'object' && page.schema !== 'vMobile') {
    script = await bundle(`import { ${page.schema} } from './src/index.ts';
   import { mount } from './scripts/site/interactive.ts';
   mount(${page.schema}({locale:document.documentElement.lang}));`);
  }
  if (typeof page === 'object') {
    const client = await bundle(`import { ${page.schema} } from './src/index.ts';
      import {start} from './scripts/site/controls.ts';
      start('${page.schema}',${page.schema});`);
    for (const language of languages) {
      const dir = out + (language === 'fa' ? '/fa/' : '/') + playgroundPath(page);
      mkdirSync(dir, { recursive: true });
      writeFileSync(dir + 'index.html', render(language, page, client, version, true));
    }
  }
  for (const language of languages) {
    const dir = out + (language === 'fa' ? '/fa/' : '/') + route;
    mkdirSync(dir, { recursive: true });
    writeFileSync(dir + 'index.html', render(language, page, script, version));
  }
}
console.log('Built bilingual documentation for ' + rules.length + ' schemas.');
