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
  // Compare canonical forms without altering the value returned by Valibot.
  const text = value.normalize('NFC');
  let hasLetter = false;
  for (let i = 0; i < text.length; i++) {
    const char = text.charAt(i);
    if (letter.test(char)) {
      hasLetter = true;
      continue;
    }
    if (char === ' ') continue;
    if (char === '\u200c' && letter.test(text.charAt(i - 1)) && letter.test(text.charAt(i + 1))) {
      continue;
    }
    if (allowDigits && digit.test(char)) continue;
    if (allowPunctuation && punctuation.includes(char)) continue;
    return false;
  }
  return hasLetter;
}
