import { highlight, mobileSnippet } from './snippets.ts';
import { enableCopy } from './copy.ts';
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
  code.innerHTML = highlight(
    mobileSnippet(fa ? 'fa' : 'en', format?.value ?? 'any', normalize.checked),
  );
  check();
}
export function mountMobile() {
  enableCopy();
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
  updateCode();
}
