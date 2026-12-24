import { MenuIcon, ExternalLinkIcon, GlobeIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { RtlProvider } from '@/components/shared/RtlProvider';
import type { Language } from '@/lib/catalog';

interface MobileNavSheetProps {
  lang: Language;
  home: string;
  guide: string;
  playgroundUrl: string;
  builderUrl: string;
  alternateUrl: string;
  repoUrl: string;
  active: 'home' | 'docs' | 'playground' | 'builder';
}

export function MobileNavSheet({
  lang,
  home,
  guide,
  playgroundUrl,
  builderUrl,
  alternateUrl,
  repoUrl,
  active,
}: MobileNavSheetProps) {
  const fa = lang === 'fa';
  const navItems = [
    { href: home, label: fa ? 'صفحهٔ اصلی' : 'Home', id: 'home' },
    { href: guide, label: fa ? 'مستندات' : 'Documentation', id: 'docs' },
    { href: playgroundUrl, label: fa ? 'آزمایشگاه' : 'Playground', id: 'playground' },
    { href: builderUrl, label: fa ? 'فرم‌ساز' : 'Form builder', id: 'builder' },
  ] as const;

  return (
    <RtlProvider lang={lang}>
      <Sheet>
        <SheetTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="md:hidden"
            aria-label={fa ? 'باز کردن منو' : 'Open menu'}
          >
            <MenuIcon />
          </Button>
        </SheetTrigger>
        <SheetContent side="end" closeLabel={fa ? 'بستن' : 'Close'}>
          <SheetHeader className="text-start">
            <SheetTitle className="text-start font-bold">
              <bdi dir="ltr">Valibot IR</bdi>
            </SheetTitle>
            <SheetDescription className="text-start">
              {fa ? 'اعتبارسنجی داده‌های ایرانی با Valibot' : 'Iranian validation for Valibot'}
            </SheetDescription>
          </SheetHeader>
          <nav
            className="flex flex-1 flex-col gap-1 p-4"
            aria-label={fa ? 'ناوبری موبایل' : 'Mobile navigation'}
          >
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                aria-current={active === item.id ? 'page' : undefined}
                className={
                  active === item.id
                    ? 'rounded-lg bg-accent px-3 py-2.5 text-sm font-semibold text-accent-foreground'
                    : 'rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted'
                }
              >
                {item.label}
              </a>
            ))}
            <Separator className="my-3" />
            <a
              href={alternateUrl}
              hrefLang={fa ? 'en' : 'fa'}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <GlobeIcon className="size-4 text-muted-foreground" />
              <span>{fa ? 'English' : 'فارسی'}</span>
            </a>
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <span>GitHub</span>
              <ExternalLinkIcon className="size-4 text-muted-foreground" />
            </a>
          </nav>
        </SheetContent>
      </Sheet>
    </RtlProvider>
  );
}
