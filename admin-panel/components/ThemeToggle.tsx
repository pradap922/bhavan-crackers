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
    return <div className="w-9 h-9" />; // Placeholder to avoid layout shift
  }

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-slate-200 dark:border-slate-700 shadow-sm"
      aria-label="Toggle theme"
    >
      <Sun className="h-4 w-4 absolute transition-all duration-300 scale-100 rotate-0 dark:scale-0 dark:-rotate-90 text-brand-orange" />
      <Moon className="h-4 w-4 absolute transition-all duration-300 scale-0 rotate-90 dark:scale-100 dark:rotate-0 text-blue-400" />
    </button>
  );
}
