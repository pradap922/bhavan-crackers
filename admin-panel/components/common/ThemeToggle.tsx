'use client';

import * as React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-9 h-9 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors duration-300">
        <div className="w-5 h-5 transition-colors duration-300" />
      </div>
    );
  }

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="relative w-9 h-9 flex items-center justify-center rounded-full text-slate-600 dark:text-slate-300 hover:text-brand-orange hover:bg-white/5 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-orange/50"
      aria-label="Toggle theme"
    >
      <Sun className="h-5 w-5 absolute transition-all dark:-rotate-90 dark:scale-0 rotate-0 scale-100" />
      <Moon className="h-5 w-5 absolute transition-all dark:rotate-0 dark:scale-100 rotate-90 scale-0" />
    </button>
  );
}
