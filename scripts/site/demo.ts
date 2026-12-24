import * as v from 'valibot';
import { mobile, normalizeDigits } from '../../src/index.ts';

const fa = document.documentElement.lang === 'fa';
const phone = document.querySelector<HTMLInputElement>('#phone')!;
const normalize = document.querySelector<HTMLInputElement>('#normalize')!;
const format = document.querySelector<HTMLSelectElement>('#format');
const status = document.querySelector<HTMLElement>('#result')!;
const code = document.querySelector<HTMLElement>('#snippet')!;

function check() {
  const strictZero =
    format?.value === 'local' ? true : format?.value === 'short' ? false : 'optional';
  const rule = mobile({ strictZero, locale: fa ? 'fa' : 'en' });
  const schema = normalize.checked
    ? v.pipe(v.string(), normalizeDigits(), rule)
    : v.pipe(v.string(), rule);
  const result = v.safeParse(schema, phone.value);
  const empty = phone.value === '';
  const message = empty
    ? fa
      ? 'شماره موبایل را وارد کنید'
      : 'Enter a mobile number'
    : result.success
      ? fa
        ? 'شماره معتبر است'
        : 'Valid number'
      : result.issues[0].message;
  status.dataset.state = empty ? 'empty' : result.success ? 'valid' : 'invalid';
  phone.setAttribute('aria-invalid', String(!empty && !result.success));
  status.querySelector('span')!.textContent = message;
  status.querySelector('bdi')!.textContent = result.success ? result.output : '';
}

function updateCode() {
  const options = [];
  if (!fa) options.push("locale: 'en'");
  if (format && format.value !== 'any') options.push('strictZero: ' + (format.value === 'local'));
  const arg = options.length ? '{ ' + options.join(', ') + ' }' : '';
  const digits = normalize.checked;
  // Only fixed configuration values enter the snippet. Never include a visitor's input.
  code.innerHTML = [
    "<span class=keyword>import</span> * <span class=keyword>as</span> v <span class=keyword>from</span> <span class=string>'valibot'</span>;",
    '<span class=keyword>import</span> { mobile' +
      (digits ? ', normalizeDigits' : '') +
      " } <span class=keyword>from</span> <span class=string>'valibot-ir'</span>;",
    '',
    '<span class=keyword>const</span> phone = v.<span class=function>pipe</span>(',
    '  v.<span class=function>string</span>(),',
    ...(digits ? ['  <span class=function>normalizeDigits</span>(),'] : []),
    '  <span class=function>mobile</span>(' + arg + ')',
    ');',
  ].join('\n');
  check();
}
phone.addEventListener('input', check);
normalize.addEventListener('change', updateCode);
format?.addEventListener('change', updateCode);
for (const example of document.querySelectorAll<HTMLButtonElement>('[data-number]')) {
  example.addEventListener('click', () => {
    phone.value = example.dataset.number!;
    check();
    phone.focus();
  });
}
async function copyCode(button: HTMLButtonElement) {
  const target = document.getElementById(button.dataset.copy!)!;
  const feedback = button.querySelector('span')!;
  try {
    await navigator.clipboard.writeText(target.textContent);
    feedback.textContent = fa ? 'کپی شد' : 'Copied';
  } catch {
    const selection = window.getSelection();
    selection?.selectAllChildren(target);
    feedback.textContent = fa ? 'دستی کپی کنید' : 'Copy manually';
  }
  setTimeout(() => {
    feedback.textContent = '';
  }, 2000);
}
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  button.addEventListener('click', () => void copyCode(button));
}
updateCode();
