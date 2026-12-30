/** Convert Persian (`۰–۹`) and Arabic-Indic (`٠–٩`) digits to ASCII (`0–9`). */
export function toEnglishDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (digit) =>
    String(digit.charCodeAt(0) - (digit >= '۰' ? 0x06f0 : 0x0660)),
  );
}

/** Convert ASCII (`0–9`) and Arabic-Indic (`٠–٩`) digits to Persian (`۰–۹`). */
export function toPersianDigits(value: string): string {
  return value.replace(/[0-9٠-٩]/g, (digit) => {
    const code = digit.charCodeAt(0);
    const num = code >= 0x0660 ? code - 0x0660 : code - 0x30;
    return String.fromCharCode(0x06f0 + num);
  });
}

/** Convert localized digits to ASCII and replace Arabic `ي`/`ك` with Persian `ی`/`ک`. */
export function verifyAndNormalize(value: string): string {
  return toEnglishDigits(value).replaceAll('ي', 'ی').replaceAll('ك', 'ک');
}

/**
 * Normalize Persian text for comparison or storage: converts digits to ASCII,
 * replaces Arabic `ي`/`ى`/`ك`, removes diacritics and kashida, collapses
 * repeated ZWNJs and spaces, and trims the ends.
 */
export function normalizePersian(value: string): string {
  return toEnglishDigits(value)
    .normalize('NFC')
    .replaceAll('ي', 'ی')
    .replaceAll('ى', 'ی')
    .replaceAll('ك', 'ک')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/\u200c+/g, '\u200c')
    .replace(/[ \t]*\u200c[ \t]*/g, '\u200c')
    .replace(/[ \t]+/g, ' ')
    .replace(/^[\s\u200c]+|[\s\u200c]+$/g, '');
}
