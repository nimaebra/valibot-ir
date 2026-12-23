import { explorer, playgroundPath } from './explorer.ts';
import type { Rule } from './catalog.ts';
import { slug } from './catalog.ts';
import { overview, reference } from './reference.ts';
const repo = 'https://github.com/nimaebra/valibot-ir';
const paths = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20Z',
  copy: 'M10 8h10a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1ZM15 5V3H3v12h3',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  phone: 'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM11 18h2',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  external: 'M6 18 18 6M6 6h12v12',
  play: 'M6 4v16l14-8z',
};
function icon(name: keyof typeof paths) {
  return `<svg class="${name}" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}

export function render(
  language: 'en' | 'fa',
  page: 'builder' | 'home' | 'index' | Rule,
  script: string,
  version: string | undefined,
  playground = page === 'builder',
) {
  const fa = language === 'fa';
  const t = (en: string, persian: string) => (fa ? persian : en);
  const base = version ? '/valibot-ir/' : '/';
  const home = base + (fa ? 'fa/' : '');
  const docs = !playground && page !== 'home';
  const guide = home + 'docs/';
  const route =
    page === 'builder'
      ? 'playground/form/'
      : playground && typeof page === 'object'
        ? playgroundPath(page)
        : typeof page === 'object'
          ? 'docs/' + slug(page) + '/'
          : docs
            ? 'docs/'
            : '';
  const pageTitle =
    page === 'builder'
      ? t('Form builder', 'فرم‌ساز')
      : typeof page === 'object'
        ? t(...page.title)
        : docs
          ? t('Documentation', 'مستندات')
          : t('Iranian validation', 'اعتبارسنجی داده‌های ایرانی');
  const alternate = base + (fa ? '' : 'fa/') + route;
  const origin = 'https://nimaebra.github.io';
  const metadata = version
    ? `<link rel="canonical" href="${origin + home + route}">
<link rel="alternate" hreflang="en" href="${origin + base + route}">
<link rel="alternate" hreflang="fa" href="${origin + base + 'fa/' + route}">`
    : '<meta name="robots" content="noindex">';
  const brand = `<a class="brand" dir="ltr" href="${home}"><img width="34" height="34" src="${base}mark.svg" alt="">Valibot IR</a>`;
  const copy = (id: string) =>
    `<button data-copy="${id}" aria-label="${t('Copy code', 'کپی کد')}">${icon('copy')}<span role="status"></span></button>`;
  const mobileTitle = t('Mobile number', 'شماره موبایل');
  const demo = `
 <section id="demo" aria-label="${mobileTitle}">
  <div class="form">
   <div class="heading">${icon('phone')}<h2>${mobileTitle}</h2></div>
   <label for="phone">${t('Try an Iranian mobile number', 'یک شماره موبایل ایرانی را امتحان کنید')}</label>
   <input id="phone" type="tel" dir="ltr" autocomplete="off" spellcheck="false" aria-describedby="result" value="۰۹۱۲۱۲۳۴۵۶۷">
   <div id="result" role="status"><span></span><bdi dir="ltr"></bdi></div>
   ${
     docs
       ? `<label class="mode">${t('Accepted format', 'قالب مجاز')}
    <select id="format">
     <option value="any">${t('All formats', 'همهٔ قالب‌ها')}</option>
     <option value="local">${t('Leading zero required', 'با صفر اول')}</option>
     <option value="short">${t('Ten digits only', 'ده رقم بدون صفر')}</option>
    </select></label>`
       : ''
   }
   <label class="toggle"><input id="normalize" type="checkbox" checked>${t('Convert digits to English', 'تبدیل رقم‌ها به انگلیسی')}</label>
   ${docs ? `<div class="examples">${['09121234567', '+989121234567', '9121234567', '123'].map((n) => `<button dir="ltr" data-number="${n}">${n}</button>`).join('')}</div>` : `<a class="details" href="${guide}mobile/">${t('See formats and options', 'قالب‌ها و تنظیمات')}${icon('arrow')}</a>`}
  </div>
  <div class="code">
    <div class="file"><span dir="ltr">phone.ts</span>${copy('snippet')}</div>
    <pre dir="ltr" tabindex="0"><code id="snippet"></code></pre>
  </div>
 </section>
 <p class="privacy">${icon('lock')}${t('Your input stays in this browser.', 'شمارهٔ شما فقط در همین مرورگر بررسی می‌شود.')}</p>`;
  const intro = `
 <section class="hero">
   <div>
    <h1>${t('Iranian validation<br>for Valibot', 'اعتبارسنجی داده‌های<br>ایرانی با <bdi>Valibot</bdi>')}</h1>
    <p>${t('Validate Iranian mobile numbers, national IDs, bank cards and Jalali dates in TypeScript.', 'شماره موبایل، کد ملی، شماره کارت و تاریخ شمسی را در تایپ‌اسکریپت بررسی کنید.')}</p>
    <div class="actions"><a class="primary" href="${guide}">${icon('book')}${t('Read the docs', 'راهنما')}</a>
    <a class="secondary" href="#phone">${icon('play')}${t('Try it live', 'آزمایش آنلاین')}</a></div>
   </div>
   <img src="${base}sim.svg" width="560" height="440" alt="">
 </section>`;
  const install = version
    ? `<section class="install" id="install">
 <h2>${t('Installation', 'نصب')}</h2>
 <p>${t('Install Valibot IR with Valibot 1.2.0 or later in the 1.x series.', 'برای نصب، از نسخهٔ ۱٫۲٫۰ یا جدیدتر از شاخهٔ ۱ کتابخانهٔ Valibot استفاده کنید.')}</p>
 <div class="command"><pre dir="ltr" tabindex="0"><code id="install-code">npm install valibot-ir "valibot@^1.2.0"</code></pre>${copy('install-code')}</div>
 </section>`
    : `<section class="install" id="install">
 <h2>${t('Install from source', 'نصب از کد منبع')}</h2>
 <p>${t('Build the local preview with Node.js 24 and pnpm 11.29.1. Install the archive in your project with Valibot 1.x (1.2.0 or later).', 'برای آزمایش نسخهٔ محلی، بسته را با Node.js ۲۴ و pnpm ۱۱٫۲۹٫۱ بسازید. سپس آن را همراه با نسخهٔ سازگار Valibot در پروژه نصب کنید.')}</p>
 <div class="command"><pre dir="ltr" tabindex="0"><code id="install-code">git clone ${repo}.git
cd valibot-ir
pnpm install --frozen-lockfile
npm pack</code></pre>${copy('install-code')}</div>
 <p>${t('From your project directory, replace the path with the archive you built.', 'در پوشهٔ پروژه، مسیر فایل بسته را جایگزین کنید.')}</p>
 <div class="command"><pre dir="ltr" tabindex="0"><code id="archive">npm install "valibot@^1.2.0" /path/to/valibot-ir-*.tgz</code></pre>${copy('archive')}</div>
 </section>`;
  const mobilePage = `
 <h1>${mobileTitle}</h1>
 <p>${t('Use <code>vMobile()</code> for a form field or <code>mobile()</code> inside a pipeline. Use a string to keep the leading zero.', 'برای فیلد فرم از <code>vMobile()</code> و در زنجیرهٔ اعتبارسنجی از <code>mobile()</code> استفاده کنید. برای حفظ صفر اول، شماره را به‌صورت رشته وارد کنید.')}</p>
 ${demo}
 <h2>${t('Accepted formats', 'قالب‌های مجاز')}</h2>
 <p>${t('The number starts with 9 followed by nine digits. Persian, Arabic and English digits are accepted. Spaces and hyphens fail. This checks format only.', 'شماره با ۹ شروع می‌شود و پس از آن ۹ رقم می‌آید. رقم‌های فارسی، عربی و انگلیسی پذیرفته می‌شوند. فاصله و خط تیره مجاز نیستند. این قاعده فقط قالب شماره را بررسی می‌کند.')}</p>
 <table><thead><tr><th><code>strictZero</code></th><th>${t('Valid examples', 'نمونه‌های معتبر')}</th></tr></thead><tbody>
 <tr><td><code>'optional'</code> ${t('(default)', '(پیش‌فرض)')}</td><td><code>09121234567</code> · <code>9121234567</code> · <code>+989121234567</code></td></tr>
 <tr><td><code>true</code></td><td><code>09121234567</code></td></tr>
 <tr><td><code>false</code></td><td><code>9121234567</code></td></tr>
 </tbody></table>
 <h2>${t('Parsed output', 'خروجی')}</h2>
 <p>${t('Validation preserves the input. Add <code>normalizeDigits()</code> to convert digits without changing the prefix. For a boolean result, use <code>isIranianMobile(value)</code>.', 'اعتبارسنجی ورودی را تغییر نمی‌دهد. برای تبدیل رقم‌ها بدون تغییر پیش‌شماره از <code>normalizeDigits()</code> استفاده کنید. تابع <code>isIranianMobile(value)</code> نتیجه را به‌صورت بولی برمی‌گرداند.')}</p>`;
  const tabs = playground
    ? `<div class="modes">
  <a href="${home}playground/" ${page !== 'builder' ? 'aria-current="page"' : ''}>${t('Explorer', 'اعتبارسنج‌ها')}</a>
  <a href="${home}playground/form/" ${page === 'builder' ? 'aria-current="page"' : ''}>${t('Form builder', 'فرم‌ساز')}</a></div>`
    : '';
  const builder = `<article class="explorer builder">
  <h1>${pageTitle}</h1>
  <p>${t('Try a registration form, then add fields or change the rules.', 'فرم ثبت‌نام را امتحان کنید، فیلد اضافه کنید یا قواعد اعتبارسنجی را تغییر دهید.')}</p>
  <div class="workspace">
  <div class="lab"><div id="rows"></div><button id="add">${t('+ Add field', '+ افزودن فیلد')}</button></div>
  <div class="inspector">
  <section class="response"><div id="result" role="status"></div>
  <h2>${t('Parsed output', 'خروجی')}</h2><pre id="parsed" dir="ltr"></pre></section>
  <div class="code"><div class="file"><span dir="ltr">schema.ts</span>${copy('snippet')}</div>
  <pre tabindex="0" dir="ltr"><code id="snippet"></code></pre></div>
  </div></div>
  <p class="privacy">${t('Copied code includes field names and settings. Test values stay in your browser.', 'کد کپی‌شده شامل نام فیلدها و تنظیمات است. مقادیر آزمایشی فقط در مرورگر شما می‌مانند.')}</p>
  </article>`;
  return `<!doctype html>
<html lang="${language}" dir="${fa ? 'rtl' : 'ltr'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${playground ? t('Playground', 'آزمایشگاه') + ' · ' : ''}${pageTitle} · Valibot IR</title>
${metadata}
<link rel="icon" href="${base}mark.svg"><link rel="stylesheet" href="${base}style.css"></head>
<body><header><nav>${brand}
<div class="links"><a href="${guide}" ${docs ? 'aria-current="page"' : ''}>${t('Documentation', 'مستندات')}</a>
<a href="${home}playground/" ${playground ? 'aria-current="page"' : ''}>${t('Playground', 'آزمایشگاه')}</a>
<a href="${home}#install">${t('Install', 'نصب')}</a></div>
<a class="language" href="${alternate}" hreflang="${fa ? 'en' : 'fa'}">${icon('globe')}${fa ? 'English' : 'فارسی'}</a>
<a class="git" href="${repo}">GitHub ${icon('external')}</a></nav></header>
<main>${tabs}${page === 'builder' ? builder : page === 'home' ? intro + demo + install : page === 'index' ? overview(t, guide) : playground ? explorer(page, home, copy('snippet')) : reference(page, t, guide, copy('snippet'), mobilePage, language)}</main>
<footer>${brand}${version ? `<a dir="ltr" href="https://www.npmjs.com/package/valibot-ir/v/${version}">v${version}</a>` : ''}<a href="${repo}/blob/main/LICENSE">${t('MIT license', 'مجوز MIT')}</a></footer>
<script>${script}</script></body></html>`;
}
