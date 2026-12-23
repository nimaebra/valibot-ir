export interface PersianTextValidationOptions {
  allowDigits?: boolean;
  allowPunctuation?: boolean;
}

// Include Arabic keyboard forms of kaf and yeh without changing the input.
const letter = /^[آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیءأإؤئۀكي]$/u;
const digit = /^[0-9۰-۹٠-٩]$/u;
const punctuation = '،؛؟«»….,;:!?()-';

export function isPersianText(
  value: string,
  { allowDigits = false, allowPunctuation = false }: PersianTextValidationOptions = {},
): boolean {
  let hasLetter = false;
  for (let i = 0; i < value.length; i++) {
    const char = value.charAt(i);
    if (letter.test(char)) {
      hasLetter = true;
      continue;
    }
    if (char === ' ') continue;
    if (char === '\u200c' && letter.test(value.charAt(i - 1)) && letter.test(value.charAt(i + 1))) {
      continue;
    }
    if (allowDigits && digit.test(char)) continue;
    if (allowPunctuation && punctuation.includes(char)) continue;
    return false;
  }
  return hasLetter;
}
