import * as v from 'valibot';
import { getMessage, type BaseOptions } from './messages.ts';
import {
  normalizePersian,
  toEnglishDigits,
  toPersianDigits,
  verifyAndNormalize,
} from './normalize.ts';

/** Pipeline transform converting Persian and Arabic-Indic digits to ASCII. */
export function normalizeDigits() {
  return v.transform(toEnglishDigits);
}

/** Pipeline transform converting ASCII and Arabic-Indic digits to Persian. */
export function persianDigits() {
  return v.transform(toPersianDigits);
}

/** Pipeline transform converting localized digits and Arabic `ي`/`ك` to Persian `ی`/`ک`. */
export function normalizeText() {
  return v.transform(verifyAndNormalize);
}

/** Pipeline transform applying full Persian text normalization (`normalizePersian`). */
export function normalizePersianText() {
  return v.transform(normalizePersian);
}

/**
 * Wrap a schema so string inputs are normalized with `verifyAndNormalize` before validation.
 * Non-string values pass through untouched; strings are not cast to numbers.
 */
export function normalizeInput<const S extends v.GenericSchema>(schema: S) {
  return v.pipe(
    v.unknown(),
    v.transform((input) => (typeof input === 'string' ? verifyAndNormalize(input) : input)),
    schema,
  );
}

/** @deprecated Use `normalizeInput` instead. */
export const preprocessNumber = normalizeInput;

export function stringRule<Options extends BaseOptions = BaseOptions>(
  key: Parameters<typeof getMessage>[0],
  test: (value: string, options?: Options) => boolean,
) {
  function action(options?: Options) {
    return v.check<string, v.ErrorMessage<v.CheckIssue<string>>>(
      (value) => test(value, options),
      getMessage(key, options),
    );
  }
  function schema(options?: Options) {
    return v.pipe(v.string(getMessage(key, options)), action(options));
  }
  return { action, schema };
}
