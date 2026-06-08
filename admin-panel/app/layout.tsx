import './globals.css';
import React from 'react';
import Toast from '../components/Toast';
import { ThemeProvider } from '../components/ThemeProvider';
import AuthProvider from '../components/AuthProvider';

export const metadata = {
  title: 'SRI VELAN CRACKERS - Admin Panel',
  description: 'Operator Console for SRI VELAN CRACKERS',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className="antialiased min-h-screen flex flex-col selection:bg-brand-orange selection:text-white transition-colors duration-300">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange={false}>
          <main className="flex-1 z-10 relative">
            <AuthProvider>
              {children}
            </AuthProvider>
          </main>
          <Toast />
        </ThemeProvider>
      </body>
    </html>
  );
}
