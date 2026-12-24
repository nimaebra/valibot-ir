import { sample, type Language, type Rule } from './catalog.ts';

export type TokenKind = 'plain' | 'kw' | 'fn' | 'str' | 'num' | 'com';

export interface CodeToken {
  kind: TokenKind;
  text: string;
}

const TOKEN_RE =
  /(\/\/[^\n]*)|('[^'\\]*(?:\\.[^'\\]*)*'|"[^"\\]*(?:\\.[^"\\]*)*")|\b(import|export|as|from|const|let|type|if|else|return|true|false)\b|\b(\d+)\b|([A-Za-z_$][\w$]*)(?=\s*\()/g;

export function tokenizeCode(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let lastIndex = 0;
  for (const match of code.matchAll(TOKEN_RE)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      tokens.push({ kind: 'plain', text: code.slice(lastIndex, start) });
    }
    const text = match[0];
    const kind: TokenKind = match[1]
      ? 'com'
      : match[2]
        ? 'str'
        : match[3]
          ? 'kw'
          : match[4]
            ? 'num'
            : 'fn';
    tokens.push({ kind, text });
    lastIndex = start + text.length;
  }
  if (lastIndex < code.length) {
    tokens.push({ kind: 'plain', text: code.slice(lastIndex) });
  }
  return tokens;
}

export function snippet(rule: Rule, locale: Language): string {
  const input = JSON.stringify(sample(rule, true), null, 2);
  return [
    "import * as v from 'valibot';",
    `import { ${rule.schema} } from 'valibot-ir';`,
    '',
    `const schema = ${rule.schema}({ locale: '${locale}' });`,
    `const input = ${input};`,
    'const result = v.safeParse(schema, input);',
    'if (result.success) {',
    '  console.log(result.output);',
    '} else {',
    '  console.log(result.issues[0].message);',
    '}',
  ].join('\n');
}

export function mobileSnippet(locale: Language, format: string, digits: boolean): string {
  const options: string[] = [];
  if (locale === 'en') options.push("locale: 'en'");
  if (format !== 'any') options.push('strictZero: ' + (format === 'local'));
  const arg = options.length ? '{ ' + options.join(', ') + ' }' : '';
  return [
    "import * as v from 'valibot';",
    'import { mobile' + (digits ? ', normalizeDigits' : '') + " } from 'valibot-ir';",
    '',
    'const phone = v.pipe(',
    '  v.string(),',
    ...(digits ? ['  normalizeDigits(),'] : []),
    `  mobile(${arg}),`,
    ');',
    '',
    `v.safeParse(phone, '${format === 'short' ? '۹۱۲۱۲۳۴۵۶۷' : '۰۹۱۲۱۲۳۴۵۶۷'}');`,
  ].join('\n');
}
