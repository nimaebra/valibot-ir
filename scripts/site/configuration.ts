import type * as ir from '../../src/index.ts';
import { normalizeDigits } from '../../src/index.ts';
import * as v from 'valibot';

export type Options = ir.BaseOptions & {
  strictZero?: boolean;
  ticker?: 'BTC' | 'ETH' | 'TRX';
  min?: number;
  max?: number;
  allowDigits?: boolean;
  allowPunctuation?: boolean;
};

export type Factory = (options: Options) => v.GenericSchema;
export function configure(name: string, factory: Factory, options: Options, normalize: boolean) {
  const base = factory(options);
  const schema = normalize
    ? v.pipe(v.string(), normalizeDigits(), base as v.GenericSchema<string, string>)
    : base;
  const args = Object.entries(options)
    .map(([key, value]) => '  ' + key + ': ' + JSON.stringify(value) + ',')
    .join('\n');
  const call = name + '({\n' + args + '\n})';
  const source = [
    "import * as v from 'valibot';",
    'import { ' + name + (normalize ? ', normalizeDigits' : '') + " } from 'valibot-ir';",
    '',
    'export const schema = ' +
      (normalize
        ? 'v.pipe(\n  v.string(),\n  normalizeDigits(),\n  ' +
          call.replaceAll('\n', '\n  ') +
          ',\n)'
        : call) +
      ';',
    '',
    'export type Output = v.InferOutput<typeof schema>;',
  ].join('\n');
  return { schema, source };
}
