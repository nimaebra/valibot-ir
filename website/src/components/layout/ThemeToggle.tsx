import * as React from 'react';
import { MoonIcon, SunIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Language } from '@/lib/catalog';

export function ThemeToggle({ lang }: { lang: Language }) {
  const fa = lang === 'fa';
  const [dark, setDark] = React.useState(false);

  React.useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    const theme = next ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('valibot-ir-theme', theme);
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={
        dark
          ? fa
            ? 'تغییر به پوستهٔ روشن'
            : 'Switch to light theme'
          : fa
            ? 'تغییر به پوستهٔ تیره'
            : 'Switch to dark theme'
      }
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </Button>
  );
}
