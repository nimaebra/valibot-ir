import * as React from 'react';
import * as v from 'valibot';
import * as ir from 'valibot-ir';
import { ChevronDownIcon, LockIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { RtlProvider } from '@/components/shared/RtlProvider';
import { CodeBlock } from '@/components/shared/CodeBlock';
import { ValidationResult } from '@/components/shared/ValidationResult';
import {
  OptionControls,
  defaultSettings,
  parseSettings,
  type RuleSettingsState,
} from './OptionControls';
import { action, groups, ruleBySchema, rules, type Language } from '@/lib/catalog';
import { configure, objectSchema, type Factory } from '@/lib/configuration';

interface FormFieldRow {
  id: number;
  key: string;
  schemaName: string;
  value: string;
  billId: string;
  settings: RuleSettingsState;
  optionsOpen: boolean;
}

function makeRow(id: number, key: string, schemaName: string, lang: Language): FormFieldRow {
  const rule = ruleBySchema(schemaName)!;
  return {
    id,
    key,
    schemaName,
    value: rule.valid,
    billId: '7069335002224',
    settings: defaultSettings(lang),
    optionsOpen: false,
  };
}

export function FormBuilder({ lang }: { lang: Language }) {
  const fa = lang === 'fa';
  const nextIdRef = React.useRef(3);
  const addButtonRef = React.useRef<HTMLButtonElement>(null);
  const keyRefs = React.useRef<Record<number, HTMLInputElement | null>>({});

  const [rows, setRows] = React.useState<FormFieldRow[]>(() => [
    makeRow(1, 'phone', 'vMobile', lang),
    makeRow(2, 'nationalCode', 'vNationalCode', lang),
  ]);

  const evaluated = React.useMemo(() => {
    const trimmedKeys = rows.map((r) => r.key.trim());
    const perRow = rows.map((row, idx) => {
      const key = trimmedKeys[idx]!;
      const parsed = parseSettings(row.schemaName, row.settings);
      const keyError =
        !key || Object.hasOwn(Object.prototype, key)
          ? fa
            ? 'نام فیلد را وارد کنید و از نام‌های رزروشده استفاده نکنید.'
            : 'Choose a nonempty, non-reserved field name.'
          : trimmedKeys.indexOf(key) !== trimmedKeys.lastIndexOf(key)
            ? fa
              ? 'نام فیلد تکراری است.'
              : 'Field names must be unique.'
            : '';
      const limitError = parsed.invalid
        ? fa
          ? 'بازهٔ مبلغ را بررسی کنید.'
          : 'Check the amount limits.'
        : '';
      const input =
        row.schemaName === 'vBillPayment'
          ? { billId: row.billId, paymentId: row.value }
          : row.value;
      return { row, key, parsed, keyError, limitError, input };
    });

    const blocked = perRow.some((entry) => entry.keyError || entry.limitError);
    const form = blocked
      ? undefined
      : objectSchema(
          perRow.map(({ row, key, parsed }) => {
            const ruleMeta = ruleBySchema(row.schemaName)!;
            const actionName = action(ruleMeta);
            const actionPair =
              row.schemaName !== 'vBillPayment' && actionName in ir
                ? {
                    name: actionName,
                    factory: ir[actionName as keyof typeof ir] as (
                      options: ir.BaseOptions,
                    ) => unknown,
                  }
                : undefined;
            return {
              key,
              config: configure(
                row.schemaName,
                ir[row.schemaName as keyof typeof ir] as Factory,
                parsed.options,
                parsed.normalize,
                actionPair,
              ),
            };
          }),
        );

    const parseResult =
      form &&
      v.safeParse(form.schema, Object.fromEntries(perRow.map(({ key, input }) => [key, input])));

    const rowStatuses = perRow.map((entry) => {
      const issues =
        parseResult?.issues?.filter((issue) => issue.path?.[0]?.key === entry.key) ?? [];
      const billInvalid = issues.some((issue) => issue.path?.[1]?.key === 'billId');
      const valInvalid = issues.some((issue) => issue.path?.[1]?.key !== 'billId');
      return {
        ...entry,
        billInvalid,
        valInvalid,
        message:
          entry.keyError || entry.limitError || issues.map((issue) => issue.message).join(' '),
      };
    });

    return {
      blocked,
      form,
      parseResult,
      rowStatuses,
      state: parseResult?.success ? ('valid' as const) : ('invalid' as const),
      summary: blocked
        ? fa
          ? 'تنظیمات فیلدها را بررسی کنید.'
          : 'Check the field settings.'
        : parseResult?.success
          ? fa
            ? 'همهٔ فیلدها معتبرند.'
            : 'All fields are valid.'
          : fa
            ? 'فیلدهای مشخص‌شده را بررسی کنید.'
            : 'Check the highlighted fields.',
    };
  }, [fa, rows]);

  function updateRow(id: number, patch: Partial<FormFieldRow>) {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  function changeSchema(id: number, nextSchema: string) {
    const rule = ruleBySchema(nextSchema)!;
    updateRow(id, {
      schemaName: nextSchema,
      value: rule.valid,
      billId: '7069335002224',
      settings: defaultSettings(lang),
    });
  }

  function addField() {
    const id = nextIdRef.current++;
    const nextRow = makeRow(id, `field${id}`, 'vMobile', lang);
    setRows((prev) => [...prev, nextRow]);
    window.setTimeout(() => {
      const input = keyRefs.current[id];
      input?.focus();
      input?.select();
    }, 0);
  }

  function removeField(id: number) {
    setRows((prev) => prev.filter((row) => row.id !== id));
    addButtonRef.current?.focus();
  }

  return (
    <RtlProvider lang={lang}>
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-6">
            {evaluated.rowStatuses.map((item, idx) => {
              const { row } = item;
              const rule = ruleBySchema(row.schemaName)!;
              const isPair = row.schemaName === 'vBillPayment';
              return (
                <Card key={row.id} className="field-enter gap-4 shadow-xs">
                  <CardHeader className="flex-row items-center justify-between gap-2 pb-0">
                    <CardTitle className="text-sm font-semibold text-foreground">
                      {fa ? `فیلد ${idx + 1}` : `Field ${idx + 1}`}
                    </CardTitle>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={rows.length === 1}
                      onClick={() => removeField(row.id)}
                      className="h-8 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2Icon data-icon="inline-start" />
                      {fa ? 'حذف' : 'Remove'}
                    </Button>
                  </CardHeader>

                  <CardContent className="flex flex-col gap-4 pb-5">
                    <FieldGroup>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Field data-invalid={Boolean(item.keyError) || undefined}>
                          <FieldLabel htmlFor={`fb-key-${row.id}`}>
                            {fa ? 'نام فیلد' : 'Field name'}
                          </FieldLabel>
                          <Input
                            id={`fb-key-${row.id}`}
                            ref={(el) => {
                              keyRefs.current[row.id] = el;
                            }}
                            dir="auto"
                            autoComplete="off"
                            value={row.key}
                            aria-invalid={Boolean(item.keyError)}
                            onChange={(e) => updateRow(row.id, { key: e.target.value })}
                            className="font-mono"
                          />
                        </Field>

                        <Field>
                          <FieldLabel>{fa ? 'اعتبارسنج' : 'Validator'}</FieldLabel>
                          <Select
                            value={row.schemaName}
                            onValueChange={(next) => changeSchema(row.id, next)}
                          >
                            <SelectTrigger aria-label={fa ? 'اعتبارسنج' : 'Validator'}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.entries(groups).map(([id, label]) => {
                                const groupItems = rules.filter((r) => r.group === id);
                                if (!groupItems.length) return null;
                                return (
                                  <SelectGroup key={id}>
                                    <SelectLabel>{fa ? label[1] : label[0]}</SelectLabel>
                                    {groupItems.map((entry) => (
                                      <SelectItem key={entry.schema} value={entry.schema}>
                                        {fa ? entry.title[1] : entry.title[0]}
                                      </SelectItem>
                                    ))}
                                  </SelectGroup>
                                );
                              })}
                            </SelectContent>
                          </Select>
                        </Field>
                      </div>

                      {isPair && (
                        <Field data-invalid={item.billInvalid || undefined}>
                          <FieldLabel htmlFor={`fb-bill-${row.id}`}>
                            {fa ? 'شناسه قبض' : 'Bill ID'}
                          </FieldLabel>
                          <Input
                            id={`fb-bill-${row.id}`}
                            dir="ltr"
                            autoComplete="off"
                            value={row.billId}
                            aria-invalid={item.billInvalid}
                            onChange={(e) => updateRow(row.id, { billId: e.target.value })}
                            className="font-mono"
                          />
                        </Field>
                      )}

                      <Field data-invalid={item.valInvalid || undefined}>
                        <FieldLabel htmlFor={`fb-val-${row.id}`}>
                          {isPair
                            ? fa
                              ? 'شناسه پرداخت'
                              : 'Payment ID'
                            : fa
                              ? 'مقدار آزمایشی'
                              : 'Test value'}
                        </FieldLabel>
                        <Input
                          id={`fb-val-${row.id}`}
                          dir="auto"
                          autoComplete="off"
                          spellCheck={false}
                          value={row.value}
                          aria-invalid={item.valInvalid}
                          onChange={(e) => updateRow(row.id, { value: e.target.value })}
                          className="font-mono"
                        />
                      </Field>

                      {item.message && <FieldError>{item.message}</FieldError>}
                    </FieldGroup>

                    <Collapsible
                      open={row.optionsOpen}
                      onOpenChange={(open) => updateRow(row.id, { optionsOpen: open })}
                      className="flex flex-col gap-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              updateRow(row.id, {
                                billId: '7069335002224',
                                value: rule.valid,
                              })
                            }
                          >
                            {fa ? 'نمونهٔ معتبر' : 'Valid sample'}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              updateRow(row.id, {
                                billId: '7069335002224',
                                value: rule.invalid,
                              })
                            }
                          >
                            {fa ? 'نمونهٔ نامعتبر' : 'Invalid sample'}
                          </Button>
                        </div>

                        <CollapsibleTrigger asChild>
                          <Button type="button" variant="ghost" size="sm">
                            <span>{fa ? 'تنظیمات' : 'Options'}</span>
                            <ChevronDownIcon
                              data-icon="inline-end"
                              className={
                                row.optionsOpen
                                  ? 'rotate-180 transition-transform duration-150'
                                  : 'transition-transform duration-150'
                              }
                            />
                          </Button>
                        </CollapsibleTrigger>
                      </div>

                      <CollapsibleContent className="rounded-lg border bg-muted/25 p-4">
                        <OptionControls
                          schemaName={row.schemaName}
                          lang={lang}
                          prefix={`fb-${row.id}`}
                          value={row.settings}
                          onChange={(next) => updateRow(row.id, { settings: next })}
                        />
                      </CollapsibleContent>
                    </Collapsible>
                  </CardContent>
                </Card>
              );
            })}

            <Button
              ref={addButtonRef}
              type="button"
              variant="outline"
              size="lg"
              onClick={addField}
              className="w-full border-dashed"
            >
              <PlusIcon data-icon="inline-start" />
              {fa ? 'افزودن فیلد جدید' : 'Add field'}
            </Button>
          </div>

          <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:col-span-6">
            <Card className="gap-0 overflow-hidden shadow-xs">
              <div className="p-5 sm:p-6">
                <ValidationResult
                  state={evaluated.state}
                  message={evaluated.summary}
                  output={evaluated.parseResult?.success ? evaluated.parseResult.output : undefined}
                  lang={lang}
                />
              </div>
              <div className="border-t bg-code-bg">
                <CodeBlock
                  code={evaluated.form?.source ?? ''}
                  filename="schema.ts"
                  lang={lang}
                  disabled={evaluated.blocked}
                  borderless
                />
              </div>
            </Card>

            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <LockIcon className="size-3.5 shrink-0" />
              <span>
                {fa
                  ? 'کد کپی‌شده شامل نام فیلدها و تنظیمات است. مقادیر آزمایشی فقط در مرورگر شما می‌مانند.'
                  : 'Copied code includes field names and settings. Test values stay in your browser.'}
              </span>
            </p>
          </div>
        </div>
      </div>
    </RtlProvider>
  );
}
