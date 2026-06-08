import './globals.css';
import React from 'react';
import Navbar from '../components/Navbar';
import CartDrawer from '../components/CartDrawer';
import Toast from '../components/Toast';
import FireworksCanvas from '../components/FireworksCanvas';
import AgeGateModal from '../components/AgeGateModal';
import { ThemeProvider } from '../components/ThemeProvider';
import WhatsAppFloat from '../components/WhatsAppFloat';

import { generateSEO } from '../lib/seo';

export const metadata = generateSEO({
  title: 'Home',
  description: 'Welcome to SRI VELAN CRACKERS, the ultimate festival destination for high-end crackers and majestic aerial fireworks online. Enjoy glowing premium designs, sound previews, and fast delivery.',
  canonicalUrl: '/',
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className="antialiased min-h-screen flex flex-col justify-between selection:bg-brand-orange selection:text-white transition-colors duration-300">
        <ThemeProvider attribute="class" defaultTheme="light" forcedTheme="light" enableSystem={false} disableTransitionOnChange={true}>
        {/* Enforce age gate compliance */}
        <AgeGateModal />

        {/* Full-screen festive particle background */}
        <FireworksCanvas />

        {/* Global sticky navigation bar */}
        <Navbar />

        {/* Dynamic page content */}
        <main className="flex-1 pt-[155px] lg:pt-[118px] pb-12 z-10 relative">
          {maxHeightWrapper(children)}
        </main>

        {/* Global floating cart sidebar */}
        <CartDrawer />

        {/* Global popup toast messages */}
        <Toast />

        {/* Global floating WhatsApp widget */}
        <WhatsAppFloat />
        </ThemeProvider>
      </body>
    </html>
  );
}

// Inline helper to enforce layout safety
function maxHeightWrapper(children: React.ReactNode) {
  return <div className="min-h-[70vh]">{children}</div>;
}
