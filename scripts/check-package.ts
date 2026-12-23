import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { strict as assert } from 'node:assert';
import { build } from 'esbuild';

const dir = mkdtempSync(join(tmpdir(), 'valibot-ir-'));
const version = process.argv[2] ?? '1';
function run(command: string, args: string[]) {
  execFileSync(command, args, { cwd: dir, stdio: 'inherit' });
}
try {
  execFileSync('pnpm', ['build'], { stdio: 'inherit' });
  // Match the publisher's npm packaging and inspect the same archive we install.
  const packed = execFileSync(
    'npm',
    ['pack', '--ignore-scripts', '--json', '--pack-destination', dir],
    {
      encoding: 'utf8',
    },
  );
  const [pkg] = JSON.parse(packed) as Array<{
    name: string;
    filename: string;
    integrity: string;
    files: { path: string }[];
  }>;
  assert(pkg);
  assert.equal(pkg.name, 'valibot-ir');
  console.log('Packed archive integrity:', pkg.integrity);
  const expected = [
    'LICENSE',
    'MIGRATION.md',
    'README.md',
    'README.fa.md',
    'package.json',
    'dist/index.cjs',
    'dist/index.mjs',
    'dist/index.d.cts',
    'dist/index.d.mts',
  ];
  assert.deepEqual(
    pkg.files.map((file) => file.path).sort(),
    expected.sort(),
    'Unexpected npm contents',
  );
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({ name: 'package-smoke-test', private: true }),
  );
  run('npm', [
    'install',
    '--no-audit',
    '--no-fund',
    '--strict-allow-scripts',
    './' + pkg.filename,
    'valibot@' + version,
  ]);
  const consumer = `
import * as ir from 'valibot-ir'
import * as v from 'valibot'
const label:string=v.parse(ir.vPersianText({allowDigits:true}),'پلاک ۱۲')
if(label!=='پلاک ۱۲'||ir.isPersianText(label))throw Error('Incorrect Persian text validation')
if(!v.is(v.pipe(v.string(),ir.persianText({allowPunctuation:true})),'سلام، خوبی؟'))throw Error('Invalid punctuation')
const value:string=v.parse(ir.vNationalCode(),'۱۲۳۴۵۶۷۸۹۱')
if(value!=='۱۲۳۴۵۶۷۸۹۱')throw Error('Unexpected output')
const schema=v.pipe(v.string(),ir.normalizeDigits(),ir.mobile())
if(v.parse(schema,'۰۹۱۲۱۲۳۴۵۶۷')!=='09121234567')throw Error('Normalization failed')
const amount:number=v.parse(ir.vToman(),'۱۲۳')
if(amount!==123)throw Error('Amount conversion failed')
const bill=v.safeParse(ir.vBillPayment(),{billId:'7069335002224',paymentId:'139540468'})
if(bill.success||bill.issues[0]?.path?.[0]?.key!=='paymentId')throw Error('Incorrect paired error')
const rich:ir.CurrencyInfo=v.parse(v.pipe(v.string(),ir.currencyRich()),'۲٫۵ میلیون')
if(rich.value!==2500000)throw Error('Incorrect currency output')
const operator:ir.OperatorInfo=ir.getMobileOperator('+989121234567')
if(operator?.name!=='MCI')throw Error('Missing metadata')
const normalized:string=v.parse(ir.preprocessNumber(ir.vMobile()),'۰۹۱۲۱۲۳۴۵۶۷')
if(normalized!=='09121234567')throw Error('Preprocessing failed')
// @ts-expect-error Only supported networks can be selected.
ir.vCryptoAddress({ticker:'XYZ'})
// @ts-expect-error String validation cannot follow a number schema.
v.pipe(v.number(),ir.nationalCode())
`;
  for (const ext of ['mts', 'cts']) writeFileSync(join(dir, 'test.' + ext), consumer);
  run(resolve('node_modules/.bin/tsc'), [
    '--strict',
    '--noUncheckedIndexedAccess',
    '--exactOptionalPropertyTypes',
    '--target',
    'ES2022',
    '--module',
    'NodeNext',
    'test.mts',
    'test.cts',
  ]);
  for (const ext of ['mjs', 'cjs']) run(process.execPath, ['test.' + ext]);
  const result = await build({
    stdin: { contents: "export {nationalCode} from 'valibot-ir'", resolveDir: dir },
    bundle: true,
    format: 'esm',
    external: ['valibot'],
    write: false,
    metafile: true,
  });
  const [bundle] = result.outputFiles;
  assert(bundle);
  assert.doesNotMatch(bundle.text, /Pasargad|Tehran Municipality|keccak|cdn\.jsdelivr/);
  assert(bundle.text.length < 10000, 'Unexpected size for nationalCode');
  console.log('Package tests passed for Valibot ' + version);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
