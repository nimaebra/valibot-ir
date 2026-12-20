import * as v from 'valibot';
import { getMessage, type BaseOptions } from './messages.ts';
import { toEnglishDigits, verifyAndNormalize } from './normalize.ts';

export function normalizeDigits() {
  return v.transform(toEnglishDigits);
}

export function normalizeText() {
  return v.transform(verifyAndNormalize);
}

export function preprocessNumber<const S extends v.GenericSchema>(schema: S) {
  return v.pipe(
    v.unknown(),
    v.transform((input) => (typeof input === 'string' ? verifyAndNormalize(input) : input)),
    schema,
  );
}

export function stringRule<Options extends BaseOptions = BaseOptions>(
  key: Parameters<typeof getMessage>[0],
  test: (value: string, options?: Options) => boolean,
) {
  function action(options?: Options) {
    return v.check<string, string>((value) => test(value, options), getMessage(key, options));
  }
  function schema(options?: Options) {
    return v.pipe(v.string(getMessage(key, options)), action(options));
  }
  return { action, schema };
}
