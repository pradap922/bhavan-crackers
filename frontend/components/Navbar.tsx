'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { ShoppingBag, Heart, User, Sparkles, Menu, X, ArrowRight, ShieldCheck, Package, Phone } from 'lucide-react';

import { useCartStore } from '@sparkfest/shared/store/cartStore';
import { useAuthStore } from '@sparkfest/shared/store/authStore';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { cartItems, wishlist, setCartOpen } = useCartStore();
  const { user, isAuthenticated, logout, initialize } = useAuthStore();
  
  const [isMounted, setIsMounted] = useState(false);
  const [activeHash, setActiveHash] = useState('');

  useEffect(() => {
    initialize();
    setIsMounted(true);
    setActiveHash(window.location.hash || '');
    
    const handleHashChange = () => {
      setActiveHash(window.location.hash || '');
    };
    
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [initialize]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    e.preventDefault();
    setActiveHash(hash);
    setIsOpen(false);
    
    if (pathname !== '/') {
      router.push(`/${hash}`);
    } else {
      if (hash === '') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const element = document.getElementById(hash.substring(1));
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.location.hash = hash;
        }
      }
    }
  };

  const totalItems = cartItems.reduce((acc, item) => acc + item.qty, 0);

  if (pathname.includes('/invoice')) return null;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 flex flex-col ${
        isScrolled
          ? 'glass-nav shadow-lg'
          : 'bg-transparent border-b border-white/5'
      }`}
    >
      {/* 
        Container Settings: 
        max-width 1400px, 
        padding 24px desktop (md:px-6), 16px mobile (px-4)
      */}
      <div className={`max-w-[1400px] w-full mx-auto px-4 md:px-6 transition-all duration-300 ${isScrolled ? 'py-4' : 'py-5 lg:py-6'}`}>
        
        {/* =========================================
            DESKTOP & TABLET LAYOUT (lg and above)
            CSS Grid is used to guarantee perfectly centered nav links.
            ========================================= */}
        <div className="hidden lg:grid grid-cols-[auto_1fr_auto] items-center w-full gap-4 lg:gap-8 xl:gap-12">
          
          {/* 1. BRAND SECTION (Left) */}
          <div className="flex items-center justify-start">
            <Link href="/" className="flex items-center group">
              <Image 
                src="/logo.png" 
                alt="Sri Velan Crackers" 
                width={320} 
                height={70} 
                className="group-hover:scale-[1.02] transition-transform object-contain h-[50px] w-auto sm:h-[60px] lg:h-[70px]" 
                priority
              />
            </Link>
          </div>

          {/* 2. NAVIGATION LINKS (Center) */}
          <div className="flex items-center justify-center gap-6 xl:gap-10">
            <a
              href="/"
              onClick={(e) => handleNavClick(e, '')}
              className={`text-sm font-medium tracking-wide transition-colors cursor-pointer ${
                pathname === '/' && activeHash === '' ? 'text-brand-orange' : 'text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white'
              }`}
            >
              Home
            </a>
            <a
              href="/#shop"
              onClick={(e) => handleNavClick(e, '#shop')}
              className={`text-sm font-medium tracking-wide transition-colors cursor-pointer ${
                activeHash === '#shop' ? 'text-brand-orange' : 'text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white'
              }`}
            >
              Shop Crackers
            </a>
            <a
              href="/#most-selling"
              onClick={(e) => handleNavClick(e, '#most-selling')}
              className={`text-sm font-medium tracking-wide transition-colors cursor-pointer ${
                activeHash === '#most-selling' ? 'text-brand-orange' : 'text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white'
              }`}
            >
              Most Selling
            </a>
            <a
              href="/#new-to-market"
              onClick={(e) => handleNavClick(e, '#new-to-market')}
              className={`text-sm font-medium tracking-wide transition-colors cursor-pointer ${
                activeHash === '#new-to-market' ? 'text-brand-orange' : 'text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white'
              }`}
            >
              New to Market
            </a>
            <a
              href="/#categories"
              onClick={(e) => handleNavClick(e, '#categories')}
              className={`text-sm font-medium tracking-wide transition-colors cursor-pointer ${
                activeHash === '#categories' ? 'text-brand-orange' : 'text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white'
              }`}
            >
              Majestic Categories
            </a>
            <a
              href="/#offers"
              onClick={(e) => handleNavClick(e, '#offers')}
              className={`text-sm font-medium tracking-wide transition-colors cursor-pointer ${
                activeHash === '#offers' ? 'text-brand-orange' : 'text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white'
              }`}
            >
              Offers
            </a>
            <a
              href="/#testimonials"
              onClick={(e) => handleNavClick(e, '#testimonials')}
              className={`text-sm font-medium tracking-wide transition-colors cursor-pointer ${
                activeHash === '#testimonials' ? 'text-brand-orange' : 'text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white'
              }`}
            >
              Client Testimonials
            </a>
          </div>

          {/* 3. RIGHT SECTION (Actions) 
              gap-4 (16px) on tablet, gap-5 (20px) on desktop 
          */}
          <div className="flex items-center justify-end gap-4 xl:gap-5">
            
            {/* Theme Toggle Removed */}

            {/* Wishlist */}
            <Link href="/wishlist" className="relative text-slate-800 dark:text-gray-300 hover:text-brand-orange transition-colors flex items-center justify-center">
              <Heart className="h-5 w-5" />
              {isMounted && wishlist.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-brand-orange text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center animate-pulse">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart Trigger */}
            {!pathname.startsWith('/admin') && (
              <button
                onClick={() => setCartOpen(true)}
                className="relative text-slate-800 dark:text-gray-300 hover:text-brand-gold transition-colors flex items-center justify-center"
              >
                <ShoppingBag className="h-5 w-5" />
                {isMounted && totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-brand-gold text-black text-[10px] font-extrabold h-4 w-4 rounded-full flex items-center justify-center shadow-glow-gold animate-bounce-slow">
                    {totalItems}
                  </span>
                )}
              </button>
            )}

            {/* User Profile / Auth */}
            {isMounted && isAuthenticated ? (
              <div className="flex items-center gap-4 border-l border-slate-200 dark:border-white/10 pl-4">
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-1.5 text-sm text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white transition-colors"
                  >
                    <User className="h-4 w-4 text-brand-orange" />
                    <span className="hidden xl:inline font-medium">Dashboard</span>
                    <span className="max-w-[80px] xl:max-w-[120px] truncate text-slate-400 text-xs">({user?.name})</span>
                  </Link>
                <button
                  onClick={() => {
                    logout();
                    window.location.href = '/';
                  }}
                  className="text-xs font-semibold px-3 py-1.5 rounded-full glass border-slate-200 dark:border-white/10 text-slate-800 dark:text-white hover:bg-brand-orange hover:text-white transition-all"
                >
                  Logout
                </button>
              </div>
            ) : (
              !isMounted ? null : (
                <div className="border-l border-slate-200 dark:border-white/10 pl-4">
                  <Link
                    href="/login"
                    className="flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-full bg-brand-orange text-white hover:bg-brand-orange/95 transition-all shadow-glow-orange hover:-translate-y-0.5"
                  >
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )
            )}
          </div>
        </div>

        {/* =========================================
            MOBILE LAYOUT (< lg)
            Hamburger | Brand | Actions
            ========================================= */}
        <div className="lg:hidden grid grid-cols-[1fr_auto_1fr] items-center w-full">
          
          {/* Hamburger Menu (Left) */}
          <div className="flex justify-start">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white focus:outline-none p-2 -ml-2"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Brand (Center) */}
          <div className="flex justify-center">
            <Link href="/" className="flex items-center justify-center group">
              <Image 
                src="/logo.png" 
                alt="Sri Velan Crackers" 
                width={240} 
                height={50} 
                className="object-contain h-[45px] w-auto" 
                priority
              />
            </Link>
          </div>

          {/* Actions (Right) */}
          <div className="flex justify-end gap-4 items-center">
            <Link href="/wishlist" className="relative text-slate-800 dark:text-gray-300 hover:text-brand-orange transition-colors">
              <Heart className="h-5 w-5" />
              {isMounted && wishlist.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-brand-orange text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center animate-pulse">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {!pathname.startsWith('/admin') && (
              <button
                onClick={() => setCartOpen(true)}
                className="relative text-slate-800 dark:text-gray-300 hover:text-brand-gold transition-colors flex items-center justify-center p-1 -mr-1"
              >
                <ShoppingBag className="h-5 w-5" />
                {isMounted && totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-brand-gold text-black text-[10px] font-extrabold h-4 w-4 rounded-full flex items-center justify-center shadow-glow-gold animate-bounce-slow">
                    {totalItems}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div className="lg:hidden glass border-t border-slate-200 dark:border-white/10 mt-2 py-6 px-6 space-y-5 flex flex-col shadow-2xl">
          <a href="/" onClick={(e) => handleNavClick(e, '')} className={`font-medium py-2.5 transition-colors cursor-pointer border-b border-white/5 ${pathname === '/' && activeHash === '' ? 'text-brand-orange' : 'text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white'}`}>
            Home
          </a>
          <a href="/#shop" onClick={(e) => handleNavClick(e, '#shop')} className={`font-medium py-2.5 transition-colors cursor-pointer border-b border-white/5 ${activeHash === '#shop' ? 'text-brand-orange' : 'text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white'}`}>
            Shop Crackers
          </a>
          <a href="/#most-selling" onClick={(e) => handleNavClick(e, '#most-selling')} className={`font-medium py-2.5 transition-colors cursor-pointer border-b border-white/5 ${activeHash === '#most-selling' ? 'text-brand-orange' : 'text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white'}`}>
            Most Selling
          </a>
          <a href="/#new-to-market" onClick={(e) => handleNavClick(e, '#new-to-market')} className={`font-medium py-2.5 transition-colors cursor-pointer border-b border-white/5 ${activeHash === '#new-to-market' ? 'text-brand-orange' : 'text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white'}`}>
            New to Market
          </a>
          <a href="/#categories" onClick={(e) => handleNavClick(e, '#categories')} className={`font-medium py-2.5 transition-colors cursor-pointer border-b border-white/5 ${activeHash === '#categories' ? 'text-brand-orange' : 'text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white'}`}>
            Majestic Categories
          </a>
          <a href="/#offers" onClick={(e) => handleNavClick(e, '#offers')} className={`font-medium py-2.5 transition-colors cursor-pointer border-b border-white/5 ${activeHash === '#offers' ? 'text-brand-orange' : 'text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white'}`}>
            Offers
          </a>
          <a href="/#testimonials" onClick={(e) => handleNavClick(e, '#testimonials')} className={`font-medium py-2.5 transition-colors cursor-pointer ${activeHash === '#testimonials' ? 'text-brand-orange' : 'text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white'}`}>
            Client Testimonials
          </a>

          <div className="border-t border-white/5 pt-4 flex flex-col gap-3">
            {/* Mobile Theme Toggle Removed */}

            {isMounted && isAuthenticated ? (
              <>
                <Link href="/dashboard" onClick={() => setIsOpen(false)} className="text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white text-sm py-1 flex items-center gap-2">
                  <User className="h-4 w-4 text-brand-orange" />
                  Dashboard <span className="text-slate-400 text-xs ml-1">({user?.name})</span>
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setIsOpen(false);
                    window.location.href = '/';
                  }}
                  className="w-full text-center text-xs font-semibold py-2.5 rounded-full glass border-slate-200 dark:border-white/10 hover:bg-white/10 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              isMounted && (
                <Link href="/login" onClick={() => setIsOpen(false)} className="w-full text-center text-sm font-semibold py-2.5 rounded-full bg-brand-orange text-white shadow-glow-orange">
                  Sign In
                </Link>
              )
            )}
          </div>
        </div>
      )}

      {/* Premium Announcement Marquee */}
      <div className="w-full h-[38px] md:h-[45px] lg:hidden bg-gradient-to-r from-[#FFF4E8] to-[#FFE8D1] dark:from-[#1A0A00] dark:to-[#2A1200] border-y border-brand-orange/20 dark:border-brand-orange/30 overflow-hidden flex items-center relative z-40">
        <div className="animate-marquee hover:animation-paused flex items-center whitespace-nowrap">
          {/* We repeat the text twice to create a seamless infinite scroll effect */}
          {[1, 2].map((i) => (
            <div key={i} className="flex items-center mx-4 text-xs md:text-sm font-semibold text-[#E65100] dark:text-[#FFB74D] tracking-wide shrink-0">
              <span className="flex items-center gap-1.5 mx-8">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                Minimum Order: ₹3,000 (Tamil Nadu) | ₹5,000 (Other States)
              </span>
              <span className="text-brand-orange/50">•</span>
              <span className="flex items-center gap-1.5 mx-8">
                <Sparkles className="h-4 w-4 shrink-0" />
                Booking Open For: Chennai (Koyambedu), Coimbatore, Erode, Madurai, Salem, Trichy, Vellore
              </span>
              <span className="text-brand-orange/50">•</span>
              <span className="flex items-center gap-1.5 mx-8">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                Direct Sivakasi Licensed Fireworks
              </span>
              <span className="text-brand-orange/50">•</span>
              <span className="flex items-center gap-1.5 mx-8">
                <Package className="h-4 w-4 shrink-0" />
                Bulk Orders Welcome
              </span>
              <span className="text-brand-orange/50">•</span>
              <span className="flex items-center gap-1.5 mx-8">
                <span className="text-lg leading-none shrink-0">🚚</span>
                Safe Door Delivery Available
              </span>
              <span className="text-brand-orange/50 mx-4">•</span>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Contact Support Banner */}
      <div className="w-full h-[32px] lg:hidden bg-white dark:bg-[#0A0510] border-b border-brand-orange/10 dark:border-brand-orange/20 flex items-center justify-center relative z-30 transition-colors">
        <a href="tel:+919790009021" className="flex items-center gap-2 text-[11px] sm:text-xs font-bold tracking-wider text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-brand-orange transition-colors group">
          <span className="bg-brand-orange/10 dark:bg-brand-orange/20 p-1 rounded-full group-hover:scale-110 transition-transform">
            <Phone className="h-3 w-3 text-brand-orange" />
          </span>
          Sales & Enquiries: <span className="text-brand-orange font-black text-xs sm:text-sm tracking-widest">+91 97900 09021</span> <span className="text-slate-400 mx-1">|</span> <span className="text-brand-orange font-black text-xs sm:text-sm tracking-widest">+91 97900 09066</span>
        </a>
      </div>
    </nav>
  );
}
