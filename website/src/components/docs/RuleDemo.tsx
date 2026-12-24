import * as React from 'react';
import * as v from 'valibot';
import * as ir from 'valibot-ir';
import { LockIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { RtlProvider } from '@/components/shared/RtlProvider';
import { CodeBlock } from '@/components/shared/CodeBlock';
import { ValidationResult } from '@/components/shared/ValidationResult';
import { ruleBySchema, slug, type Language } from '@/lib/catalog';
import { runLookup } from '@/lib/lookup';
import { mobileSnippet, snippet } from '@/lib/snippets';

interface RuleDemoProps {
  schemaName: string;
  lang: Language;
}

const MOBILE_SAMPLES = ['09121234567', '+989121234567', '9121234567', '123'];

export function RuleDemo({ schemaName, lang }: RuleDemoProps) {
  const fa = lang === 'fa';
  const rule = ruleBySchema(schemaName)!;
  const isMobile = schemaName === 'vMobile';
  const isPaired = schemaName === 'vBillPayment';

  const [value, setValue] = React.useState(rule.valid);
  const [billId, setBillId] = React.useState('7069335002224');
  const [format, setFormat] = React.useState<'any' | 'local' | 'short'>('any');
  const [normalize, setNormalize] = React.useState(true);

  const evaluation = React.useMemo(() => {
    if (isMobile) {
      const strictZero = format === 'local' ? true : format === 'short' ? false : 'optional';
      const action = ir.mobile({ strictZero, locale: lang });
      const schema = normalize
        ? v.pipe(v.string(), ir.normalizeDigits(), action)
        : v.pipe(v.string(), action);
      const res = v.safeParse(schema, value);
      const empty = value === '';
      return {
        state: empty ? ('empty' as const) : res.success ? ('valid' as const) : ('invalid' as const),
        billInvalid: false,
        fieldInvalid: !empty && !res.success,
        message: empty
          ? fa
            ? 'شماره موبایل را وارد کنید'
            : 'Enter a mobile number'
          : res.success
            ? fa
              ? 'شماره معتبر است'
              : 'Valid number'
            : res.issues[0].message,
        output: res.success ? res.output : undefined,
        lookup: res.success ? runLookup('vMobile', value, lang) : [],
        code: mobileSnippet(lang, format, normalize),
      };
    }

    const factory = ir[schemaName as keyof typeof ir] as (opts: ir.BaseOptions) => v.GenericSchema;
    const schema = factory({ locale: lang });
    const input = isPaired ? { billId, paymentId: value } : value;
    const res = v.safeParse(schema, input);
    const issue = res.issues?.[0];
    const billInvalid = isPaired && issue?.path?.[0]?.key === 'billId';
    return {
      state: res.success ? ('valid' as const) : ('invalid' as const),
      billInvalid,
      fieldInvalid: !res.success && !billInvalid,
      message: issue?.message ?? (fa ? 'معتبر است' : 'Valid input'),
      output: res.success ? res.output : undefined,
      lookup: res.success ? runLookup(schemaName, input, lang) : [],
      code: snippet(rule, lang),
    };
  }, [billId, fa, format, isMobile, isPaired, lang, normalize, rule, schemaName, value]);

  return (
    <RtlProvider lang={lang}>
      <div className="flex flex-col gap-3">
        <Card className="gap-0 overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div className="flex flex-col gap-4 p-5 sm:p-6">
              <h2 className="text-base font-semibold text-foreground">
                {fa ? 'آزمایش آنلاین' : 'Try it live'}
              </h2>

              {isPaired && (
                <Field data-invalid={evaluation.billInvalid || undefined}>
                  <FieldLabel htmlFor="demo-bill">{fa ? 'شناسه قبض' : 'Bill ID'}</FieldLabel>
                  <Input
                    id="demo-bill"
                    dir="ltr"
                    autoComplete="off"
                    value={billId}
                    aria-invalid={evaluation.billInvalid}
                    onChange={(e) => setBillId(e.target.value)}
                    className="font-mono text-base"
                  />
                </Field>
              )}

              <Field data-invalid={evaluation.fieldInvalid || undefined}>
                <FieldLabel htmlFor="demo-value">
                  {isPaired
                    ? fa
                      ? 'شناسه پرداخت'
                      : 'Payment ID'
                    : fa
                      ? rule.title[1]
                      : rule.title[0]}
                </FieldLabel>
                <Input
                  id="demo-value"
                  dir="auto"
                  type={isMobile ? 'tel' : 'text'}
                  autoComplete="off"
                  spellCheck={false}
                  value={value}
                  aria-invalid={evaluation.fieldInvalid}
                  onChange={(e) => setValue(e.target.value)}
                  className="font-mono text-base"
                />
              </Field>

              {isMobile && (
                <>
                  <Field>
                    <FieldLabel>{fa ? 'قالب مجاز' : 'Accepted format'}</FieldLabel>
                    <ToggleGroup
                      type="single"
                      value={format}
                      onValueChange={(next) => {
                        if (next === 'any' || next === 'local' || next === 'short') setFormat(next);
                      }}
                    >
                      <ToggleGroupItem value="any">
                        {fa ? 'همهٔ قالب‌ها' : 'All formats'}
                      </ToggleGroupItem>
                      <ToggleGroupItem value="local">
                        {fa ? 'با صفر اول' : 'Leading zero'}
                      </ToggleGroupItem>
                      <ToggleGroupItem value="short">
                        {fa ? 'ده رقم' : 'Ten digits'}
                      </ToggleGroupItem>
                    </ToggleGroup>
                  </Field>

                  <Field
                    orientation="horizontal"
                    className="rounded-lg border bg-muted/40 px-3.5 py-2.5"
                  >
                    <FieldLabel htmlFor="demo-normalize" className="cursor-pointer">
                      {fa ? 'تبدیل رقم‌ها به انگلیسی' : 'Convert digits to English'}
                    </FieldLabel>
                    <Switch
                      id="demo-normalize"
                      checked={normalize}
                      onCheckedChange={setNormalize}
                    />
                  </Field>
                </>
              )}

              <div className="flex flex-wrap gap-1.5">
                {isMobile ? (
                  MOBILE_SAMPLES.map((s) => (
                    <Button
                      key={s}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setValue(s)}
                      className="h-7 px-2.5 font-mono text-xs"
                    >
                      <span dir="ltr">{s}</span>
                    </Button>
                  ))
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (isPaired) setBillId('7069335002224');
                        setValue(rule.valid);
                      }}
                    >
                      {fa ? 'نمونهٔ معتبر' : 'Valid example'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (isPaired) setBillId('7069335002224');
                        setValue(rule.invalid);
                      }}
                    >
                      {fa ? 'نمونهٔ نامعتبر' : 'Invalid example'}
                    </Button>
                  </>
                )}
              </div>

              <ValidationResult
                state={evaluation.state}
                message={evaluation.message}
                output={evaluation.output}
                lookupRows={evaluation.lookup}
                lang={lang}
              />
            </div>

            <div className="flex min-w-0 flex-col border-t bg-code-bg xl:border-t-0 xl:border-s">
              <CodeBlock
                code={evaluation.code}
                filename={`${slug(rule)}.ts`}
                lang={lang}
                borderless
                className="flex-1"
              />
            </div>
          </div>
        </Card>

        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <LockIcon className="size-3.5 shrink-0" />
          <span>
            {fa
              ? 'از داده‌های نمونه استفاده کنید. ورودی فقط در مرورگر شما بررسی می‌شود و در کد کپی‌شده نمی‌آید.'
              : 'Use sample data. Your input stays in this browser and is excluded from copied code.'}
          </span>
        </p>
      </div>
    </RtlProvider>
  );
}
