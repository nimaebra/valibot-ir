export function highlight(code: string) {
  return code
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replace(
      /('[^']*'|"[^"]*")|\b(import|as|from|const|if|else)\b|(\w+)(?=\()/g,
      (token, str, keyword) =>
        '<span class="' +
        (str ? 'string' : keyword ? 'keyword' : 'function') +
        '">' +
        token +
        '</span>',
    );
}

export function mobileSnippet(locale: 'en' | 'fa', format: string, digits: boolean) {
  const options = [];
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
    '  mobile(' + arg + ')',
    ');',
    '',
    "v.safeParse(phone, '" + (format === 'short' ? '۹۱۲۱۲۳۴۵۶۷' : '۰۹۱۲۱۲۳۴۵۶۷') + "');",
  ].join('\n');
}
