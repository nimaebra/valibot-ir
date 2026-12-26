import * as v from 'valibot';

export type Options = {
  message?: string;
  locale?: 'fa' | 'en';
  strictZero?: boolean;
  allowSeparators?: boolean;
  strict?: boolean;
  allowHyphen?: boolean;
  allowInternational?: boolean;
  ticker?: 'BTC' | 'ETH' | 'TRX';
  min?: number | string;
  max?: number | string;
  allowDigits?: boolean;
  allowPunctuation?: boolean;
};

export type Factory = (options: Options) => v.GenericSchema;
export type ActionFactory = (
  options: Options,
) => v.BaseValidation<string, string, v.BaseIssue<string>>;

export function createConfigure(normalizeDigitsFn: () => v.TransformAction<string, string>) {
  return function configure(
    name: string,
    factory: Factory,
    options: Options,
    normalize: boolean,
    actionPair?: { name: string; factory: (options: Options) => unknown },
  ) {
    const usePipe = normalize && Boolean(actionPair);
    const schema = usePipe
      ? v.pipe(
          v.string(),
          normalizeDigitsFn(),
          actionPair!.factory(options) as v.PipeItem<string, string, v.BaseIssue<unknown>>,
        )
      : factory(options);
    const args = Object.entries(options)
      .map(([key, value]) => '  ' + key + ': ' + JSON.stringify(value) + ',')
      .join('\n');
    const callee = usePipe ? actionPair!.name : name;
    const call = callee + '({\n' + args + '\n})';
    const expression = usePipe
      ? 'v.pipe(\n  v.string(),\n  normalizeDigits(),\n  ' + call.replaceAll('\n', '\n  ') + ',\n)'
      : call;
    const imports = usePipe ? [actionPair!.name, 'normalizeDigits'] : [name];
    return { schema, expression, imports, source: moduleSource(imports, expression) };
  };
}

function moduleSource(imports: string[], expression: string) {
  return [
    "import * as v from 'valibot';",
    'import { ' + [...new Set(imports)].join(', ') + " } from 'valibot-ir';",
    '',
    'export const schema = ' + expression + ';',
    '',
    'export type Output = v.InferOutput<typeof schema>;',
  ].join('\n');
}

export function objectSchema(
  fields: { key: string; config: ReturnType<ReturnType<typeof createConfigure>> }[],
) {
  const schema = v.object(
    Object.fromEntries(fields.map(({ key, config }) => [key, config.schema])),
  );
  const lines = fields.map(
    ({ key, config }) =>
      '  ' + JSON.stringify(key) + ': ' + config.expression.replaceAll('\n', '\n  ') + ',',
  );
  const source = moduleSource(
    fields.flatMap(({ config }) => config.imports),
    ['v.object({', ...lines, '})'].join('\n'),
  );
  return { schema, source };
}
