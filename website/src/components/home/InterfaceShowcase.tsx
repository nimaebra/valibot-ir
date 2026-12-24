import * as React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { RtlProvider } from '@/components/shared/RtlProvider';
import { CodeBlock } from '@/components/shared/CodeBlock';
import type { Language } from '@/lib/catalog';

interface InterfaceShowcaseProps {
  lang: Language;
}

const EXAMPLES = {
  schema: {
    filename: 'schema.ts',
    code: `import * as v from 'valibot';
import { vMobile, vNationalCode } from 'valibot-ir';

const profile = v.object({
  id: vNationalCode(),
  phone: vMobile({ strictZero: true }),
});

const result = v.safeParse(profile, {
  id: '۱۲۳۴۵۶۷۸۹۱',
  phone: '۰۹۱۲۱۲۳۴۵۶۷',
});`,
  },
  action: {
    filename: 'pipeline.ts',
    code: `import * as v from 'valibot';
import { mobile, normalizeDigits, normalizeText, persianText } from 'valibot-ir';

const form = v.object({
  name: v.pipe(v.string(), normalizeText(), persianText()),
  phone: v.pipe(v.string(), normalizeDigits(), mobile()),
});

v.parse(form, {
  name: 'على كريمى',
  phone: '۰۹۱۲۱۲۳۴۵۶۷',
}); // { name: 'علی کریمی', phone: '09121234567' }`,
  },
  predicate: {
    filename: 'lookup.ts',
    code: `import { getBankInfo, getMobileOperator, isIranianMobile } from 'valibot-ir';

isIranianMobile('۰۹۱۲۱۲۳۴۵۶۷'); // true
getMobileOperator('09121234567')?.name; // 'MCI'
getBankInfo('603799')?.name; // 'Melli'`,
  },
} as const;

export function InterfaceShowcase({ lang }: InterfaceShowcaseProps) {
  const fa = lang === 'fa';
  const [tab, setTab] = React.useState<'schema' | 'action' | 'predicate'>('schema');

  return (
    <RtlProvider lang={lang}>
      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="gap-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2 max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              {fa ? 'یک قاعده، سه روش استفاده' : 'One rule, three interfaces'}
            </h2>
            <p className="text-base text-muted-foreground">
              {fa
                ? 'چه در فرم‌های Valibot، چه در زنجیرهٔ تبدیل‌ها و چه به‌صورت تابع مستقل در خارج از اسکیما، همهٔ اعتبارسنج‌ها یک الگوی یکسان دارند.'
                : 'Use ready-made schemas for fields, pipeline actions when transforming input, or standalone predicates and lookups anywhere in TypeScript.'}
            </p>
          </div>
          <TabsList>
            <TabsTrigger value="schema">{fa ? 'اسکیما' : 'Schema'}</TabsTrigger>
            <TabsTrigger value="action">{fa ? 'قاعدهٔ زنجیره' : 'Pipeline action'}</TabsTrigger>
            <TabsTrigger value="predicate">{fa ? 'تابع مستقل' : 'Predicate & lookup'}</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="schema">
          <CodeBlock code={EXAMPLES.schema.code} filename={EXAMPLES.schema.filename} lang={lang} />
        </TabsContent>
        <TabsContent value="action">
          <CodeBlock code={EXAMPLES.action.code} filename={EXAMPLES.action.filename} lang={lang} />
        </TabsContent>
        <TabsContent value="predicate">
          <CodeBlock
            code={EXAMPLES.predicate.code}
            filename={EXAMPLES.predicate.filename}
            lang={lang}
          />
        </TabsContent>
      </Tabs>
    </RtlProvider>
  );
}
