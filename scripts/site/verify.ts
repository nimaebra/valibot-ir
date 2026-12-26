import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as v from 'valibot';
import { action, rules, sample, slug } from '../../website/src/lib/catalog.ts';
import { createConfigure, objectSchema, type Options } from '../../website/src/lib/schema-gen.ts';
import { mobileSnippet, snippet } from '../../website/src/lib/snippets.ts';

const targetArg = process.argv[2];
const targetEntry = targetArg ? resolve(targetArg) : resolve('src/index.ts');
const ir = (await import(pathToFileURL(targetEntry).href)) as Record<string, unknown>;
const configure = createConfigure(ir.normalizeDigits as Parameters<typeof createConfigure>[0]);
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
  'persianDigits',
  'normalizeText',
  'normalizePersianText',
  'normalizeInput',
  'preprocessNumber',
  'toEnglishDigits',
  'toPersianDigits',
  'verifyAndNormalize',
  'normalizePersian',
]);

const baseDir = targetArg ? resolve(targetArg, '..', '..', '..') : resolve('website');
const examples = mkdtempSync(join(baseDir, '.examples-'));
try {
  for (const rule of rules) {
    documented.add(rule.schema);
    if (rule.schema !== 'vBillPayment') documented.add(action(rule));
    for (const name of rule.helpers) documented.add(name);

    const factory = ir[rule.schema] as (options: Options) => v.GenericSchema;
    for (const locale of languages) {
      const settings: Options = { locale };
      if (rule.schema === 'vMobile') {
        settings.strictZero = false;
        settings.allowSeparators = true;
      }
      if (rule.schema === 'vPostalCode') {
        settings.strict = true;
        settings.allowHyphen = true;
      }
      if (rule.schema === 'vLandline') {
        settings.allowInternational = true;
        settings.allowSeparators = true;
      }
      if (rule.schema === 'vSayadId' || rule.schema === 'vTrackingCode') {
        settings.allowSeparators = true;
      }
      if (rule.schema === 'vJalaliDate') {
        settings.min = '1400/01/01';
        settings.max = '1410/12/29';
      }
      if (rule.schema === 'vPersianText') {
        settings.allowDigits = true;
        settings.allowPunctuation = true;
      }
      if (rule.group === 'amounts') {
        settings.min = 0;
        settings.max = 10000;
      }
      if (rule.schema === 'vCryptoAddress') settings.ticker = 'TRX';

      const actionName = action(rule);
      const actionPair =
        rule.schema !== 'vBillPayment' && actionName in ir
          ? {
              name: actionName,
              factory: ir[actionName] as (options: Options) => unknown,
            }
          : undefined;
      const configured = configure(
        rule.schema,
        factory,
        settings,
        rule.group !== 'amounts' && rule.schema !== 'vBillPayment',
        actionPair,
      );
      writeFileSync(join(examples, `explore-${slug(rule)}-${locale}.mts`), configured.source);

      const schema = factory({ locale });
      for (const valid of [true, false]) {
        const result = v.safeParse(schema, sample(rule, valid));
        assert.equal(result.success, valid, `${rule.schema} sample is stale`);
      }

      if (rule.schema === 'vMobile') {
        for (const format of ['any', 'local', 'short']) {
          for (const digits of [true, false]) {
            writeFileSync(
              join(examples, `${locale}-${format}-${digits}.mts`),
              mobileSnippet(locale, format, digits),
            );
          }
        }
      } else {
        writeFileSync(join(examples, `${slug(rule)}-${locale}.mts`), snippet(rule, locale));
      }
    }
  }

  for (const locale of languages) {
    const mobileFactory = ir.vMobile as (options: Options) => v.GenericSchema;
    const nationalFactory = ir.vNationalCode as (options: Options) => v.GenericSchema;
    const { schema, source } = objectSchema([
      {
        key: 'phone',
        config: configure('vMobile', mobileFactory, { locale }, true, {
          name: 'mobile',
          factory: ir.mobile as (options: Options) => unknown,
        }),
      },
      {
        key: 'nationalCode',
        config: configure('vNationalCode', nationalFactory, { locale }, false),
      },
    ]);
    writeFileSync(join(examples, `registration-${locale}.mts`), source);
    const id = rules.find((rule) => rule.schema === 'vNationalCode')!;
    const phone = '۰۹۱۲۱۲۳۴۵۶۷';
    const invalid = v.safeParse(schema, { phone, nationalCode: id.invalid });
    assert.equal(invalid.issues?.[0]?.path?.[0]?.key, 'nationalCode');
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

  const irTypes = targetArg ? resolve(targetArg, '..', 'index.d.mts') : targetEntry;

  writeFileSync(
    join(examples, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        strict: true,
        target: 'ES2022',
        module: 'NodeNext',
        moduleResolution: 'NodeNext',
        verbatimModuleSyntax: true,
        noEmit: true,
        allowImportingTsExtensions: true,
        noUncheckedIndexedAccess: true,
        exactOptionalPropertyTypes: true,
        noUnusedLocals: true,
        noUnusedParameters: true,
        skipLibCheck: true,
        paths: {
          'valibot-ir': [irTypes],
        },
      },
      include: ['*.mts'],
    }),
  );

  execFileSync(
    process.execPath,
    [fileURLToPath(import.meta.resolve('typescript/bin/tsc')), '-p', examples],
    { stdio: 'inherit' },
  );
  console.log(`Verified ${rules.length} schemas and all TypeScript examples.`);
} finally {
  rmSync(examples, { recursive: true, force: true });
}
