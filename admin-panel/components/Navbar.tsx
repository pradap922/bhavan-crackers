'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, Heart, User, Sparkles, Menu, X, ArrowRight, ShieldCheck, Package } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { useCartStore } from '@sparkfest/shared/store/cartStore';
import { useAuthStore } from '@sparkfest/shared/store/authStore';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  
  const { cartItems, wishlist, setCartOpen } = useCartStore();
  const { user, isAuthenticated, logout, initialize } = useAuthStore();
  
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    initialize();
    setIsMounted(true);
  }, [initialize]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const totalItems = cartItems.reduce((acc, item) => acc + item.qty, 0);

  if (pathname.includes('/invoice')) return null;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'glass-nav py-4 shadow-lg'
          : 'bg-transparent py-8 border-b border-white/5'
      }`}
    >
      {/* 
        Container Settings: 
        max-width 1400px, 
        padding 24px desktop (md:px-6), 16px mobile (px-4)
      */}
      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        
        {/* =========================================
            DESKTOP & TABLET LAYOUT (lg and above)
            CSS Grid is used to guarantee perfectly centered nav links.
            ========================================= */}
        <div className="hidden lg:grid grid-cols-[auto_1fr_auto] items-center w-full">
          
          {/* 1. BRAND SECTION (Left) */}
          <div className="flex items-center justify-start">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="bg-gold-gradient p-1.5 rounded-lg flex items-center justify-center shadow-glow-orange group-hover:scale-110 transition-transform">
                <Sparkles className="h-5 w-5 text-white" />
              </span>
              <span className="font-display font-extrabold text-xl tracking-wide bg-gradient-to-r from-slate-900 dark:from-white via-brand-orange to-brand-gold bg-clip-text text-transparent whitespace-nowrap">
                SRI VELAN CRACKERS
              </span>
            </Link>
          </div>

          {/* 2. NAVIGATION LINKS (Center) 
              gap-5 (20px) on tablet, gap-8 (32px) on desktop 
          */}
          <div className="flex items-center justify-center gap-5 xl:gap-8">
            <Link
              href="/"
              className={`text-sm font-medium tracking-wide transition-colors ${
                pathname === '/' ? 'text-brand-orange' : 'text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white'
              }`}
            >
              Home
            </Link>
            <Link
              href="/#shop"
              className="text-sm font-medium tracking-wide text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white transition-colors"
            >
              Shop Crackers
            </Link>
            <Link
              href="/#most-selling"
              className="text-sm font-medium tracking-wide text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white transition-colors"
            >
              Most Selling
            </Link>
            <Link
              href="/#new-to-market"
              className="text-sm font-medium tracking-wide text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white transition-colors"
            >
              New to Market
            </Link>
          </div>

          {/* 3. RIGHT SECTION (Actions) 
              gap-4 (16px) on tablet, gap-5 (20px) on desktop 
          */}
          <div className="flex items-center justify-end gap-4 xl:gap-5">
            
            {/* Conditional Admin Link */}
            {isMounted && isAuthenticated && ['admin', 'superadmin', 'super-admin'].includes(user?.role) && (
              <Link
                href="/admin"
                className="flex items-center gap-1.5 text-sm font-semibold tracking-wide text-brand-gold hover:text-white transition-colors glass px-3 py-1.5 rounded-full border-brand-gold/30 hover:border-brand-gold/60"
              >
                <ShieldCheck className="h-4 w-4" />
                <span className="hidden xl:inline">Admin Panel</span>
              </Link>
            )}

            {/* Theme Toggle */}
            {isMounted && <ThemeToggle />}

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
                    href="/orders"
                    className="flex items-center gap-1.5 text-sm text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white transition-colors"
                  >
                    <Package className="h-4 w-4 text-brand-orange" />
                    <span className="hidden xl:inline font-medium">My Orders</span>
                    <span className="max-w-[80px] xl:max-w-[120px] truncate text-slate-400 text-xs">({user?.name})</span>
                  </Link>
                <button
                  onClick={() => {
                    window.location.href = '/';
                    setTimeout(() => logout(), 100);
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
            <Link href="/" className="flex items-center gap-1.5 group">
              <span className="bg-gold-gradient p-1.5 rounded-lg flex items-center justify-center shadow-glow-orange">
                <Sparkles className="h-4 w-4 text-white" />
              </span>
              <span className="font-display font-extrabold text-lg sm:text-xl tracking-wide bg-gradient-to-r from-slate-900 dark:from-white via-brand-orange to-brand-gold bg-clip-text text-transparent whitespace-nowrap">
                SRI VELAN
              </span>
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
        <div className="lg:hidden glass border-t border-slate-200 dark:border-white/10 mt-2 py-4 px-6 space-y-4 flex flex-col shadow-2xl">
          <Link href="/" onClick={() => setIsOpen(false)} className="text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white font-medium py-1">
            Home
          </Link>
          <Link href="/#shop" onClick={() => setIsOpen(false)} className="text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white font-medium py-1">
            Shop Crackers
          </Link>
          <Link href="/#most-selling" onClick={() => setIsOpen(false)} className="text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white font-medium py-1">
            Most Selling
          </Link>
          <Link href="/#new-to-market" onClick={() => setIsOpen(false)} className="text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white font-medium py-1">
            New to Market
          </Link>

          {isMounted && isAuthenticated && ['admin', 'superadmin', 'super-admin'].includes(user?.role) && (
            <Link href="/admin" onClick={() => setIsOpen(false)} className="text-brand-gold hover:text-white font-semibold py-1 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4" />
              Admin Panel
            </Link>
          )}

          <div className="border-t border-white/5 pt-4 flex flex-col gap-3">
            {/* Mobile Theme Toggle */}
            {isMounted && (
              <div className="py-2 flex items-center justify-between border-b border-white/5 mb-2">
                <span className="text-sm font-semibold text-gray-300">Appearance</span>
                <ThemeToggle />
              </div>
            )}

            {isMounted && isAuthenticated ? (
              <>
                <Link href="/orders" onClick={() => setIsOpen(false)} className="text-slate-800 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white text-sm py-1 flex items-center gap-2">
                  <Package className="h-4 w-4 text-brand-orange" />
                  My Orders <span className="text-slate-400 text-xs ml-1">({user?.name})</span>
                </Link>
                <button
                  onClick={() => {
                    window.location.href = '/';
                    setTimeout(() => {
                      logout();
                      setIsOpen(false);
                    }, 100);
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
    </nav>
  );
}
