import * as React from 'react';
import { Direction as DirectionPrimitive } from 'radix-ui';
import { TooltipProvider } from '@/components/ui/tooltip';
import type { Language } from '@/lib/catalog';

export function RtlProvider({ lang, children }: { lang: Language; children: React.ReactNode }) {
  return (
    <DirectionPrimitive.DirectionProvider dir={lang === 'fa' ? 'rtl' : 'ltr'}>
      <TooltipProvider delayDuration={250}>{children}</TooltipProvider>
    </DirectionPrimitive.DirectionProvider>
  );
}
