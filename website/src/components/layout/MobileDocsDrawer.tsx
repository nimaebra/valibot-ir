import { BookOpenIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from '@/components/ui/sheet';
import { RtlProvider } from '@/components/shared/RtlProvider';
import { groups, rules, slug, translator, type Language } from '@/lib/catalog';

interface MobileDocsDrawerProps {
  lang: Language;
  guide: string;
  activeSchema: string;
}

export function MobileDocsDrawer({ lang, guide, activeSchema }: MobileDocsDrawerProps) {
  const t = translator(lang);

  return (
    <RtlProvider lang={lang}>
      <Sheet>
        <SheetTrigger asChild>
          <Button type="button" variant="outline" size="sm" className="lg:hidden">
            <BookOpenIcon data-icon="inline-start" />
            {t('All validators', 'همهٔ اعتبارسنج‌ها')}
          </Button>
        </SheetTrigger>
        <SheetContent side="start" closeLabel={t('Close', 'بستن')}>
          <SheetHeader>
            <SheetTitle>{t('Validators', 'اعتبارسنج‌ها')}</SheetTitle>
            <SheetDescription>
              {t('Browse all nineteen Iranian validators.', 'مرور همهٔ نوزده اعتبارسنج ایرانی.')}
            </SheetDescription>
          </SheetHeader>
          <nav
            className="flex flex-1 flex-col gap-5 overflow-y-auto p-4"
            aria-label={t('Validators', 'اعتبارسنج‌ها')}
          >
            <a href={guide} className="text-sm font-semibold text-primary">
              {t('Documentation index', 'فهرست مستندات')}
            </a>
            {Object.entries(groups).map(([id, title]) => {
              const items = rules.filter((r) => r.group === id);
              if (!items.length) return null;
              return (
                <div key={id} className="flex flex-col gap-1">
                  <p className="px-2.5 pb-1 text-sm font-semibold text-foreground">{t(...title)}</p>
                  {items.map((rule) => {
                    const isCurrent = rule.schema === activeSchema;
                    return (
                      <a
                        key={rule.schema}
                        href={guide + slug(rule) + '/'}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={
                          isCurrent
                            ? 'rounded-md bg-accent px-2.5 py-1.5 text-sm font-semibold text-accent-foreground'
                            : 'rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
                        }
                      >
                        {t(...rule.title)}
                      </a>
                    );
                  })}
                </div>
              );
            })}
          </nav>
        </SheetContent>
      </Sheet>
    </RtlProvider>
  );
}
