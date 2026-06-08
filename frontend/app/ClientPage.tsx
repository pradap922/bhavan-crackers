'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Sparkles, ShieldCheck, Flame, Zap, Award, Truck, HelpCircle, 
  Search, ArrowRight, Eye, Volume2, ArrowLeftRight, Clock, Star, Gift, ShieldAlert, CheckCircle2, Lock, ChevronLeft, ChevronRight,
  ShoppingBag, MapPin, Package, PhoneCall
} from 'lucide-react';
import api from '@sparkfest/shared/services/api';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import { useCartStore } from '@sparkfest/shared/store/cartStore';
import { useUIStore } from '@sparkfest/shared/store/uiStore';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';

export default function HomePage() {
  const [isMounted, setIsMounted] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [activeCategory, setActiveCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  
  // FAQ state control for smooth rotation & accessibility
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  
  // Carousel Ref for Offers
  const [offersRef, offersApi] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 5000, stopOnInteraction: true })]);
  
  const [categories, setCategories] = useState<any[]>([]);
  const [festivalOffers, setFestivalOffers] = useState<any[]>([]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Countdown state (Diwali 2026 - Nov 8, 2026 roughly)
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const { recentlyViewed, addToRecentlyViewed } = useCartStore();
  const { addToast } = useUIStore();

  // Testimonials interactive state management
  const [showReviewsModal, setShowReviewsModal] = useState(false);
  const [showWriteModal, setShowWriteModal] = useState(false);
  const [reviewsList, setReviewsList] = useState<any[]>([]);
  const [newReviewName, setNewReviewName] = useState('');
  const [newReviewLocation, setNewReviewLocation] = useState('');
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);

  // Client-side hydration of verified reviews from LocalStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('srivelan-crackers_testimonials');
      if (stored) {
        try {
          setReviewsList(JSON.parse(stored));
        } catch (e) {
          console.error('[TESTIMONIALS] Hydration error', e);
        }
      }
    }
  }, []);

  const getAverageRating = () => {
    if (reviewsList.length === 0) return '5.0';
    const sum = reviewsList.reduce((acc, curr) => acc + curr.rating, 0);
    return (sum / reviewsList.length).toFixed(1);
  };

  // Load products and categories from backend REST server
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [productsRes, categoriesRes, settingsRes] = await Promise.all([
          api.get('/products?limit=1000'),
          api.get('/categories'),
          api.get('/admin/settings').catch(() => ({ data: { success: false } }))
        ]);
        
        if (productsRes.data.success) {
          const payload = productsRes.data.data || productsRes.data;
          if (payload && payload.products) {
            setProducts(payload.products);
          }
        }
        
        if (categoriesRes.data.success) {
          const fetchedCategories = categoriesRes.data.data;
          setCategories(fetchedCategories);
          if (fetchedCategories.length > 0) {
            setActiveCategory(fetchedCategories[0].category);
          }
        }
        if (settingsRes.data?.success) {
          const offer = settingsRes.data.data.find((s: any) => s.key === 'festival_offer');
          if (offer && offer.value) {
            setFestivalOffers(Array.isArray(offer.value) ? offer.value : [offer.value]);
          }
        }
      } catch (err) {
        console.log('[HOME] Fetch failed, checking fallback state.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Countdown timer logic
  useEffect(() => {
    const targetDate = new Date('Nov 08, 2026 00:00:00').getTime();
    
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      if (distance < 0) {
        clearInterval(interval);
      } else {
        setCountdown({ days, hours, minutes, seconds });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Search & Filter computation
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.description.toLowerCase().includes(search.toLowerCase()) ||
                          p.effects.some((e: string) => e.toLowerCase().includes(search.toLowerCase()));
    
    const matchesCategory = activeCategory === '' || p.category.toLowerCase() === activeCategory.toLowerCase();
    
    return matchesSearch && matchesCategory;
  });

  // Filter recently viewed against live products list to scrub deleted items
  const validRecentlyViewed = React.useMemo(() => {
    if (loading || products.length === 0) return []; // Don't show until live products are fetched
    return recentlyViewed.filter(recent => 
      products.some(p => (p._id || p.id) === (recent._id || recent.id))
    );
  }, [recentlyViewed, products, loading]);

  // Sorting computation
  if (sort === 'price-asc') {
    filteredProducts.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
  } else if (sort === 'price-desc') {
    filteredProducts.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
  } else if (sort === 'rating') {
    filteredProducts.sort((a, b) => b.rating - a.rating);
  }

  const handleQuickViewTrigger = (prod: any) => {
    setSelectedProduct(prod);
    addToRecentlyViewed(prod);
  };

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  // Render client-only skeleton or hide specific client-only sections instead of returning null for the entire page
  // to avoid blank screens during SSR and hydration.
  return (
    <>
      {/* FULL WIDTH IMAGE BANNER (Desktop Only) */}
      <div className="hidden lg:flex w-full z-40 relative py-4 justify-center bg-transparent">
        <div className="w-full max-w-6xl mx-auto px-4 lg:px-8">
          <img 
            src="/images/new-info-banner.png" 
            alt="Sri Velan Crackers Information Banner" 
            className="w-full h-auto drop-shadow-sm hover:drop-shadow-md transition-all duration-300"
          />
        </div>
      </div>

      <div className="space-y-24 transition-colors duration-300 mt-0">
        <div className="flex flex-col gap-6 sm:gap-8">
      {/* 6. SHOP SEARCH & MOST SELLING PRODUCTS LISTING */}
      <section id="shop" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 transition-colors duration-300 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 dark:border-slate-700 pb-8 transition-colors duration-300">
          <div className="space-y-4 transition-colors duration-300">
            <span className="bg-orange-500/10 border border-brand-orange/20 text-orange-500 text-xs font-black tracking-widest px-3 py-1 rounded-full uppercase transition-colors duration-300">
              SRI VELAN CRACKERS Catalog
            </span>
            <h2 id="most-selling" className="font-display font-black text-3xl sm:text-4xl scroll-mt-24 transition-colors duration-300">Most Selling</h2>
          </div>

          {/* Search Inputs and Sorter Panel */}
          <div className="flex flex-col sm:flex-row gap-4 items-center transition-colors duration-300">
            {/* Live Search */}
            <div className="relative w-full sm:w-64 transition-colors duration-300 z-[60]">
              <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-500 dark:text-slate-400 transition-colors duration-300" />
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-4 py-3 text-xs text-slate-900 dark:text-slate-50 placeholder-gray-500 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-colors duration-300"
                aria-label="Search celebration fireworks"
              />
              
              {/* Search Suggestions Dropdown */}
              {isSearchFocused && search.trim().length > 0 && (
                <div className="absolute top-full left-0 sm:-left-4 sm:-right-4 mt-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl z-[70] overflow-hidden">
                  <div className="max-h-64 overflow-y-auto py-2">
                    {filteredProducts.slice(0, 8).map((prod) => (
                      <div
                        key={`suggest-${prod._id || prod.id}`}
                        onClick={() => {
                          setSearch(prod.name);
                          setIsSearchFocused(false);
                        }}
                        className="px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer flex items-center gap-3 transition-colors border-b border-slate-100 dark:border-slate-700/50 last:border-0"
                      >
                        <Search className="h-3.5 w-3.5 text-slate-400" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-slate-900 dark:text-slate-100 font-medium truncate">{prod.name}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate font-light">in {prod.category}</p>
                        </div>
                      </div>
                    ))}
                    {filteredProducts.length === 0 && (
                      <div className="px-4 py-3 text-xs text-slate-500 text-center">
                        No matches found for "{search}"
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Sorters */}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full sm:w-auto bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-xs text-slate-900 dark:text-slate-50 focus:outline-none focus:border-brand-orange transition-colors duration-300"
              aria-label="Sort product catalogue"
            >
              <option value="newest">Sort By: Newest</option>
              <option value="price-asc">Sort By: Price Low to High</option>
              <option value="price-desc">Sort By: Price High to Low</option>
              <option value="rating">Sort By: Best Reviews</option>
            </select>
          </div>
        </div>

        {/* Category select tab list */}
        <div className="flex flex-wrap gap-2.5 transition-colors duration-300">
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => setActiveCategory(cat.category)}
              className={`text-[10px] sm:text-xs font-extrabold px-3 sm:px-4.5 py-2 sm:py-2.5 rounded-full border transition-all ${
                activeCategory === cat.category
                  ? 'bg-orange-500 border-brand-orange text-white shadow-glow-orange'
                  : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:border-brand-orange dark:hover:border-white/20'
              }`}
            >
              {cat.category}
            </button>
          ))}
        </div>

        {/* Product Grid showcase */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 transition-colors duration-300">
            {[1, 2, 3, 4].map((skeleton) => (
              <div key={skeleton} className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md rounded-2xl h-96 w-full animate-pulse border border-slate-200 dark:border-slate-700 transition-colors duration-300" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16 space-y-4 transition-colors duration-300">
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 transition-colors duration-300">No products found</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-light max-w-sm mx-auto transition-colors duration-300">
              We couldn’t find any crackers matching &quot;{search}&quot;. Try exploring other categories like Sparklers or Flower Pots.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 transition-colors duration-300">
            {filteredProducts.map((prod) => (
              <ProductCard
                key={prod._id || prod.id}
                product={prod}
                onQuickView={handleQuickViewTrigger}
              />
            ))}
          </div>
        )}
      </section>
      </div>

      {/* 6.5 NEW TO MARKET LISTING */}
      <section id="new-to-market" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 scroll-mt-24 transition-colors duration-300">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 dark:border-slate-700 pb-8 transition-colors duration-300">
          <div className="space-y-4 transition-colors duration-300">
            <span className="bg-brand-purple/10 border border-brand-purple/20 text-brand-purple text-xs font-black tracking-widest px-3 py-1 rounded-full uppercase transition-colors duration-300">
              Fresh Arrivals
            </span>
            <h2 className="font-display font-black text-3xl sm:text-4xl transition-colors duration-300">New to Market</h2>
          </div>
        </div>

        {/* Product Grid showcase for New to Market */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 transition-colors duration-300">
            {[1, 2, 3, 4].map((skeleton) => (
              <div key={skeleton} className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md rounded-2xl h-96 w-full animate-pulse border border-slate-200 dark:border-slate-700 transition-colors duration-300" />
            ))}
          </div>
        ) : products.filter(p => p.isFeatured).length === 0 ? (
          <div className="text-center py-16 space-y-4 transition-colors duration-300">
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 transition-colors duration-300">No new arrivals</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 transition-colors duration-300">
            {products.filter(p => p.isFeatured).slice(0, 4).map((prod) => (
              <ProductCard
                key={prod._id || prod.id}
                product={prod}
                onQuickView={handleQuickViewTrigger}
              />
            ))}
          </div>
        )}
      </section>

      

      
      {/* 4. CATEGORY SHOWCASE */}
      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24 transition-colors duration-300">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4 transition-colors duration-300">
          <h2 className="font-display font-black text-3xl sm:text-4xl transition-colors duration-300">Majestic Categories</h2>
          <div className="h-1.5 w-16 bg-orange-500 mx-auto rounded-full text-white transition-colors duration-300" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 transition-colors duration-300">
          {categories.map((cat) => (
            <Link
              href={`/shop/${cat.slug}`}
              key={cat._id}
              className="relative rounded-2xl overflow-hidden group aspect-square focus:outline-none focus:ring-2 focus:ring-brand-orange/50 text-left transition-all border border-slate-200 dark:border-slate-700 hover:border-brand-orange/50 shadow-lg block"
            >
              {/* Background Image */}
              <div 
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110 transition-colors duration-300"
                style={{ backgroundImage: `url(${cat.image || 'https://placehold.co/600x400/222222/ff6200.png?text=SparkFest+Crackers'})` }}
              />
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent transition-colors duration-300" />
              
              {/* Content */}
              <div className="absolute inset-0 p-4 flex flex-col justify-end transition-colors duration-300">
                <h4 className="font-display font-extrabold text-sm sm:text-base text-slate-900 dark:text-slate-50 group-hover:text-brand-orange transition-colors text-white">
                  {cat.category}
                </h4>
                <div className="mt-2 hidden sm:block transition-colors duration-300">
                  <span className="text-[9px] font-bold text-black bg-brand-gold px-2 py-0.5 rounded-full shadow-glow-gold uppercase tracking-wider transition-colors duration-300">
                    {cat.productCount} ITEMS
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. FESTIVAL OFFERS CAROUSEL */}
      {festivalOffers.some(o => o.active) && (
        <div id="offers" className="relative mt-8 group max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
          <div className="overflow-hidden rounded-3xl" ref={offersRef}>
            <div className="flex">
              {festivalOffers.map((offer, index) => offer.active && (
                <div className="flex-[0_0_100%] min-w-0" key={offer.id || index}>
                  <section className="transition-colors duration-300">
                    <div className="bg-gradient-to-r from-brand-orange/10 via-brand-purple/10 to-transparent border border-slate-200 dark:border-slate-700 rounded-3xl p-8 sm:p-12 relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-8 shadow-2xl transition-colors duration-300">
                      <div className="absolute top-0 right-0 w-96 h-96 bg-brand-gold/10 rounded-full blur-3xl pointer-events-none transition-colors duration-300" />
                      
                      <div className="space-y-6 max-w-xl text-center lg:text-left transition-colors duration-300 relative z-10">
                        {offer.badge && (
                          <span className="bg-brand-gold/20 border border-brand-gold/30 text-brand-gold text-xs font-black tracking-widest px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5 transition-colors duration-300">
                            <Gift className="h-4 w-4 animate-bounce-slow transition-colors duration-300" />
                            {offer.badge}
                          </span>
                        )}
                        <h2 className="font-display font-black text-3xl sm:text-5xl leading-tight transition-colors duration-300">
                          {offer.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-light leading-relaxed transition-colors duration-300 whitespace-pre-wrap">
                          {offer.description}
                        </p>
                        {offer.code && (
                          <div className="text-sm text-slate-700 dark:text-slate-200 font-bold">
                            Use Code: <span className="text-orange-500 font-mono text-xl ml-2">{offer.code}</span>
                          </div>
                        )}
                        <div className="flex flex-wrap gap-4 justify-center lg:justify-start transition-colors duration-300">
                          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 transition-colors duration-300">
                            ⚡ Safe Direct Sivakasi Origin
                          </div>
                          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 transition-colors duration-300">
                            📦 Compliance Box Packaging Included
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-center p-6 bg-slate-100 dark:bg-black/40 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl max-w-sm w-full text-center transition-colors duration-300 relative z-10">
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-bold tracking-widest uppercase transition-colors duration-300">{offer.comboTitle}</span>
                        <span className="font-display font-black text-4xl text-brand-gold mt-2 transition-colors duration-300">₹{offer.comboPrice}</span>
                        {offer.comboOldPrice && (
                          <span className="text-xs text-slate-500 dark:text-slate-400 line-through mt-0.5 transition-colors duration-300">₹{offer.comboOldPrice}</span>
                        )}
                        
                        <div className="w-full text-left space-y-2 my-5 text-xs text-slate-600 dark:text-slate-300 font-light transition-colors duration-300">
                          {offer.comboFeatures?.split('\n').map((feature: string, idx: number) => (
                            <p key={idx}>✔ {feature}</p>
                          ))}
                        </div>

                        <button
                          onClick={() => {
                            addToast(`${offer.comboTitle} added to cart!`);
                          }}
                          className="w-full py-3 bg-orange-500 hover:bg-brand-gold hover:text-black transition-all rounded-xl text-slate-900 dark:text-slate-50 font-extrabold text-sm shadow-glow-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/50"
                        >
                          Add Combo to Cart
                        </button>
                      </div>
                    </div>
                  </section>
                </div>
              ))}
            </div>
          </div>
          
          {/* Carousel Navigation Arrows */}
          <button
            onClick={() => offersApi?.scrollPrev()}
            className="absolute left-1 sm:left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-20 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 hover:bg-orange-500 hover:text-white border border-slate-200 dark:border-slate-700 p-3 rounded-full shadow-xl opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-brand-orange"
            aria-label="Previous Offer"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
          <button
            onClick={() => offersApi?.scrollNext()}
            className="absolute right-1 sm:right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-20 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 hover:bg-orange-500 hover:text-white border border-slate-200 dark:border-slate-700 p-3 rounded-full shadow-xl opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-brand-orange"
            aria-label="Next Offer"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>
      )}

      {/* 7. RECENTLY VIEWED PRODUCT SUGGESTIONS */}
      {isMounted && validRecentlyViewed.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 transition-colors duration-300">
          <div className="flex items-center gap-2 transition-colors duration-300">
            <Clock className="h-5 w-5 text-orange-500 transition-colors duration-300" />
            <h3 className="font-display font-extrabold text-xl transition-colors duration-300">Recently Viewed</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 transition-colors duration-300">
            {validRecentlyViewed.map((prod) => (
              <button
                key={prod._id || prod.id}
                onClick={() => handleQuickViewTrigger(prod)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md rounded-xl p-3 border border-slate-200 dark:border-slate-700 hover:border-white/10 transition-all text-left flex gap-3 focus:outline-none focus:ring-1 focus:ring-brand-orange"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={prod.image || (prod.images && prod.images[0]) || 'https://placehold.co/600x400/222222/ff6200.png?text=SparkFest+Crackers'}
                  alt={prod.name}
                  onError={(e) => {
                    e.currentTarget.src = 'https://placehold.co/600x400/222222/ff6200.png?text=SparkFest+Crackers';
                  }}
                  className="w-12 h-12 object-cover rounded-lg bg-slate-100 dark:bg-black/40 transition-colors duration-300"
                />
                <div className="overflow-hidden transition-colors duration-300">
                  <h4 className="font-bold text-xs text-slate-900 dark:text-slate-50 truncate transition-colors duration-300">{prod.name}</h4>
                  <span className="text-[10px] text-brand-gold mt-1 block transition-colors duration-300">
                    ₹{prod.discountPrice || prod.price}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[80vh] flex items-center justify-center text-center px-4 overflow-hidden bg-transparent dark:bg-[#05010F] text-gray-900 dark:text-white transition-colors duration-300">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-orange/5 via-brand-purple/5 to-transparent pointer-events-none transition-colors duration-300 z-10" />
        
        <div className="relative z-20 max-w-4xl mx-auto space-y-8 transition-colors duration-300">
          {/* Tagline Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-brand-orange/30 bg-orange-500/5 text-brand-gold text-xs font-bold tracking-widest uppercase transition-colors duration-300">
            <Flame className="h-4 w-4 text-orange-500 transition-colors duration-300" />
            DIRECT SIVAKASI PREMIUM SPARK SERIES
          </div>

          <h1 className="font-display font-black text-4xl sm:text-6xl lg:text-7xl leading-tight tracking-tight transition-colors duration-300">
            Ignite Your Festival with{' '}
            <span className="bg-gradient-to-r from-brand-gold via-brand-orange to-brand-purple bg-clip-text text-transparent text-glow-orange transition-colors duration-300">
              Majestic Light
            </span>
          </h1>

          <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-2xl mx-auto font-light leading-relaxed transition-colors duration-300">
            Experience high-performance, 100% eco-friendly family-safe celebration fireworks. Sourced directly from premier licensed factories in Sivakasi and dispatched in safety thermal compliance boxes straight to your home.
          </p>

          {/* Countdown Timer */}
          <div className="border border-slate-200 dark:border-slate-700 rounded-2xl p-4 sm:p-6 max-w-md sm:max-w-xl mx-auto shadow-2xl backdrop-blur-md transition-colors duration-300">
            <h3 className="text-xs tracking-wider uppercase font-black text-brand-gold flex items-center justify-center gap-1.5 mb-4 transition-colors duration-300">
              <Clock className="h-4 w-4 transition-colors duration-300" />
              Diwali 2026 Celebration Starts In:
            </h3>
            <div className="grid grid-cols-4 gap-3 sm:gap-4 text-slate-900 dark:text-slate-50 transition-colors duration-300">
              <div className="flex flex-col p-2 bg-slate-100 dark:bg-black/40 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors duration-300">
                <span className="font-display font-black text-xl sm:text-3xl text-orange-500 transition-colors duration-300">{countdown.days}</span>
                <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase mt-1 transition-colors duration-300">Days</span>
              </div>
              <div className="flex flex-col p-2 bg-slate-100 dark:bg-black/40 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors duration-300">
                <span className="font-display font-black text-xl sm:text-3xl text-orange-500 transition-colors duration-300">{countdown.hours}</span>
                <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase mt-1 transition-colors duration-300">Hours</span>
              </div>
              <div className="flex flex-col p-2 bg-slate-100 dark:bg-black/40 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors duration-300">
                <span className="font-display font-black text-xl sm:text-3xl text-orange-500 transition-colors duration-300">{countdown.minutes}</span>
                <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase mt-1 transition-colors duration-300">Mins</span>
              </div>
              <div className="flex flex-col p-2 bg-slate-100 dark:bg-black/40 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors duration-300">
                <span className="font-display font-black text-xl sm:text-3xl text-orange-500 transition-colors duration-300">{countdown.seconds}</span>
                <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase mt-1 transition-colors duration-300">Secs</span>
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="relative flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 transition-colors duration-300">
            {/* Ambient Glow for Light Mode */}
            <div className="absolute -inset-4 bg-gradient-to-r from-orange-500/30 to-brand-gold/30 blur-2xl rounded-full dark:opacity-0 transition-opacity duration-300 pointer-events-none" />
            
            <Link
              href="#shop"
              className="relative w-full sm:w-auto font-display font-extrabold text-sm px-8 py-4 bg-orange-500 hover:bg-brand-gold hover:text-black text-white rounded-xl transition-all shadow-glow-orange hover:shadow-glow-gold hover:-translate-y-0.5 z-10"
            >
              Shop Festive Catalog
            </Link>
            <Link
              href="/safety-guidelines"
              className="relative w-full sm:w-auto font-display font-bold text-sm px-8 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md hover:border-orange-500/50 text-slate-900 dark:text-slate-50 rounded-xl hover:bg-orange-50 dark:hover:bg-white/5 transition-all z-10"
            >
              Safety Regulations
            </Link>
          </div>
        </div>
      </section>

      {/* 2. TRUST-BUILDING RE-INFORCEMENT: ECO & SIVAKASI MANUFACTURERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-colors duration-300">
        <div className="p-8 rounded-3xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-3 gap-8 shadow-xl transition-colors duration-300">
          
          <div className="flex gap-4 items-start transition-colors duration-300">
            <div className="p-3 bg-orange-500/10 border border-brand-orange/20 text-orange-500 rounded-xl shrink-0 transition-colors duration-300">
              <ShieldCheck className="h-6 w-6 transition-colors duration-300" />
            </div>
            <div className="space-y-1 transition-colors duration-300">
              <h4 className="font-display font-extrabold text-sm text-slate-900 dark:text-slate-50 transition-colors duration-300">CSIR-NEERI Green Certified</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-light leading-normal transition-colors duration-300">
                Sourced exclusively from certified eco-green Sivakasi makers producing low-emission, nitrate-free formulations.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start transition-colors duration-300">
            <div className="p-3 bg-brand-gold/10 border border-brand-gold/20 text-brand-gold rounded-xl shrink-0 transition-colors duration-300">
              <Award className="h-6 w-6 transition-colors duration-300" />
            </div>
            <div className="space-y-1 transition-colors duration-300">
              <h4 className="font-display font-extrabold text-sm text-slate-900 dark:text-slate-50 transition-colors duration-300">Licensed Safety Storage</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-light leading-normal transition-colors duration-300">
                All display boxes are packed in compliant moisture-proof thermal containers lined with safety buffers.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start transition-colors duration-300">
            <div className="p-3 bg-brand-purple/10 border border-brand-purple/20 text-brand-purple rounded-xl shrink-0 transition-colors duration-300">
              <CheckCircle2 className="h-6 w-6 transition-colors duration-300" />
            </div>
            <div className="space-y-1 transition-colors duration-300">
              <h4 className="font-display font-extrabold text-sm text-slate-900 dark:text-slate-50 transition-colors duration-300">100% Audited Sound Preview</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-light leading-normal transition-colors duration-300">
                Pre-measured decibel outputs. Listen to their grand festive crackles safely before ordering online.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 3. WHY CHOOSE US */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-colors duration-300">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4 transition-colors duration-300">
          <h2 className="font-display font-black text-3xl sm:text-4xl transition-colors duration-300">The SRI VELAN CRACKERS Standard</h2>
          <div className="h-1.5 w-16 bg-orange-500 mx-auto rounded-full text-white transition-colors duration-300" />
          <p className="text-sm text-slate-500 dark:text-slate-400 font-light transition-colors duration-300">
            We are redefining how you celebrate by blending century-old fireworks expertise with cutting-edge quality control and convenience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 transition-colors duration-300">
          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 hover:transition-colors text-center space-y-4">
            <div className="bg-orange-500/10 border border-brand-orange/20 p-4 rounded-xl text-orange-500 w-fit mx-auto shadow-glow-orange transition-colors duration-300">
              <Zap className="h-6 w-6 transition-colors duration-300" />
            </div>
            <h3 className="font-display font-extrabold text-lg transition-colors duration-300">Direct Sivakasi Pricing</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-light leading-relaxed transition-colors duration-300">
              We source straight from certified production units in Sivakasi, eliminating all middlemen markups.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 hover:transition-colors text-center space-y-4">
            <div className="bg-brand-gold/10 border border-brand-gold/20 p-4 rounded-xl text-brand-gold w-fit mx-auto shadow-glow-gold transition-colors duration-300">
              <ShieldCheck className="h-6 w-6 transition-colors duration-300" />
            </div>
            <h3 className="font-display font-extrabold text-lg transition-colors duration-300">100% Eco-Friendly</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-light leading-relaxed transition-colors duration-300">
              Low-smoke formula using green-certified mineral compounds to protect you and your environment.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 hover:transition-colors text-center space-y-4">
            <div className="bg-brand-purple/10 border border-brand-purple/20 p-4 rounded-xl text-brand-purple w-fit mx-auto shadow-glow-purple transition-colors duration-300">
              <Award className="h-6 w-6 transition-colors duration-300" />
            </div>
            <h3 className="font-display font-extrabold text-lg transition-colors duration-300">Sound & Quality Tested</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-light leading-relaxed transition-colors duration-300">
              Every cracker is pre-audited. Listen to their explosion decibels right on our product pages.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 hover:transition-colors text-center space-y-4">
            <div className="bg-brand-cyan/10 border border-brand-cyan/20 p-4 rounded-xl text-brand-cyan w-fit mx-auto shadow-glow-purple transition-colors duration-300">
              <Truck className="h-6 w-6 transition-colors duration-300" />
            </div>
            <h3 className="font-display font-extrabold text-lg transition-colors duration-300">Express Doorstep Delivery</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-light leading-relaxed transition-colors duration-300">
              Dispatched in specialized safety boxes with compliant thermal coatings to keep fireworks completely dry.
            </p>
          </div>
        </div>
      </section>

      {/* 8. CUSTOMER REVIEWS */}
      <section id="testimonials" className="max-w-4xl mx-auto px-4 text-center space-y-6 scroll-mt-24 transition-colors duration-300">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-8 sm:p-12 space-y-6 relative overflow-hidden shadow-2xl transition-colors duration-300">
          {/* Decorative glows */}
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-orange-500/5 rounded-full blur-3xl transition-colors duration-300" />
          <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-brand-gold/5 rounded-full blur-3xl transition-colors duration-300" />

          <span className="text-[10px] tracking-widest font-black text-brand-gold uppercase transition-colors duration-300">DIWALI CELEBRATION STORIES</span>
          <h2 className="font-display font-black text-3xl sm:text-4xl transition-colors duration-300">Client Testimonials</h2>
          <div className="h-1 w-12 bg-orange-500 mx-auto rounded-full text-white transition-colors duration-300" />
          <p className="text-xs text-slate-500 dark:text-slate-400 font-light max-w-sm mx-auto leading-relaxed transition-colors duration-300">
            Discover how thousands of families across India celebrate sound-tested, low-smoke, certified green Diwalis with SRI VELAN CRACKERS safety crates.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center pt-4 transition-colors duration-300">
            <button
              onClick={() => setShowReviewsModal(true)}
              className="w-full sm:w-auto px-8 py-3.5 bg-orange-500 hover:bg-brand-gold hover:text-black text-slate-900 dark:text-slate-50 font-extrabold text-xs rounded-xl transition-all shadow-glow-orange cursor-pointer"
            >
              Read Customer Stories ({reviewsList.length})
            </button>
            <button
              onClick={() => setShowWriteModal(true)}
              className="w-full sm:w-auto px-8 py-3.5 bg-white/5 hover:bg-white/10 text-slate-900 dark:text-slate-50 border border-slate-200 dark:border-slate-700 hover:border-white/20 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Write a Testimonial
            </button>
          </div>
        </div>
      </section>

      {/* 9. ACCESSIBLE FAQ ACCORDIONS (HIGHLY IMPROVED Spacing & Smooth Transitions) */}
      <section id="faq" className="max-w-4xl mx-auto px-4 space-y-8 transition-colors duration-300">
        <div className="text-center mb-12 space-y-4 transition-colors duration-300">
          <h2 className="font-display font-black text-3xl transition-colors duration-300">Safety & General FAQ</h2>
          <div className="h-1.5 w-16 bg-orange-500 mx-auto rounded-full text-white transition-colors duration-300" />
        </div>

        <div className="space-y-4 transition-colors duration-300" role="tablist">
          {[
            { q: 'Is shipping of crackers safe and legally compliant?', a: 'Yes! We ship all crackers strictly in regulatory compliance containers lined with thermal cushioning. The shipment is handled by licensed third-party couriers equipped with safe hazardous cargo transits.' },
            { q: 'How does SRI VELAN CRACKERS provide low smoke crackers?', a: 'Our sivakasi developers utilize nitrate-free mineral salts with lower sulfur levels. This decreases particle emission levels by up to 40% while preserving magnificent sparkles and decibel sound crackling.' },
            { q: 'Can I listen to cracker sounds online?', a: 'Yes! We provide interactive audio preview controls on each product card and detailed popup modal, allowing you to sample decibel outputs before placing bulk custom crates.' },
            { q: 'What is the standard GST calculation for fireworks?', a: 'A standard 18% GST applies to fireworks under Indian tax guidelines. We automatically calculate and display the itemized tax breakdown on checkout pages.' }
          ].map((faq, idx) => {
            const isFaqOpen = activeFaq === idx;
            return (
              <div 
                key={idx} 
                className={`rounded-2xl glass border transition-all duration-300 overflow-hidden ${
                  isFaqOpen ? 'border-brand-orange/30 bg-slate-50 dark:bg-slate-800' : 'border-white/5 '
                }`}
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full flex items-center justify-between p-5 text-left focus:outline-none focus:ring-2 focus:ring-brand-orange/30 rounded-t-2xl focus:z-10 transition-colors duration-300"
                  aria-expanded={isFaqOpen}
                  aria-controls={`faq-answer-${idx}`}
                  id={`faq-btn-${idx}`}
                >
                  <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-50 hover:text-brand-orange transition-colors pr-4">
                    {faq.q}
                  </h3>
                  <span 
                    className={`bg-white/5 p-1 rounded-lg text-gray-400 transition-transform duration-300 ${
                      isFaqOpen ? 'rotate-180 text-brand-orange bg-orange-500/10' : ''
                    }`}
                  >
                    ▼
                  </span>
                </button>
                
                <div
                  id={`faq-answer-${idx}`}
                  role="region"
                  aria-labelledby={`faq-btn-${idx}`}
                  className={`transition-all duration-300 ease-in-out ${
                    isFaqOpen ? 'max-h-40 border-t border-white/5 p-5' : 'max-h-0 pointer-events-none'
                  }`}
                  style={{ overflow: 'hidden' }}
                >
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-light leading-relaxed transition-colors duration-300">
                    {faq.a}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. WHATSAPP COUPONS SECTION */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-6 transition-colors duration-300">
        <div className="bg-gold-gradient p-0.5 rounded-3xl shadow-glow-orange transition-colors duration-300">
          <div className="bg-white dark:bg-slate-800 rounded-[22px] p-8 sm:p-12 space-y-6 transition-colors duration-300">
            <span className="text-[10px] tracking-widest font-black text-brand-gold uppercase transition-colors duration-300">SRI VELAN CRACKERS EXCLUSIVE</span>
            <h2 className="font-display font-black text-3xl transition-colors duration-300">Unlock Secret Festival Coupons</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-light max-w-sm mx-auto leading-relaxed transition-colors duration-300">
              Chat with us directly on WhatsApp to instantly receive an exclusive cashback coupon code for your festival orders!
            </p>
            <div className="flex justify-center max-w-md mx-auto pt-2 transition-colors duration-300">
              <a
                href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919790009021'}?text=Hi%20Sri%20Velan%20Crackers!%20I%20would%20like%20to%20get%20a%20secret%20festival%20coupon%20code.`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-8 py-3.5 bg-[#25D366] hover:bg-[#128C7E] text-white font-extrabold text-sm rounded-xl transition-all shadow-lg shadow-[#25D366]/30 w-full sm:w-auto"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
                Chat on WhatsApp for Coupon
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 11. NEWSLETTER & FOOTER (With click policies & secure checkout trust logos!) */}
      <footer className="border-t border-slate-200 dark:border-slate-700 pt-16 pb-8 bg-slate-50 dark:bg-black/20 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12 transition-colors duration-300">
          {/* Logo & Info */}
          <div className="space-y-4 transition-colors duration-300">
            <div className="flex items-center gap-2 transition-colors duration-300">
              <span className="bg-gold-gradient p-1.5 rounded-lg flex items-center justify-center transition-colors duration-300">
                <Sparkles className="h-4 w-4 text-slate-900 dark:text-slate-50 transition-colors duration-300" />
              </span>
              <span className="font-display font-black text-lg tracking-wider text-slate-900 dark:text-slate-50 transition-colors duration-300">SRI VELAN CRACKERS</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-light leading-relaxed transition-colors duration-300">
              India’s premium certified online cracker hub. Connecting families with safe, glorious, Sivakasi-tested eco-green celebration fireworks.
            </p>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium transition-colors duration-300">
              Sivakasi Sales Office: 123 Spark Fest Complex, Bye-pass Road, Sivakasi, TN, India.
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4 transition-colors duration-300">
            <h4 className="font-display font-extrabold text-xs text-slate-900 dark:text-slate-50 uppercase tracking-wider transition-colors duration-300">Quick Shop</h4>
            <div className="flex flex-col gap-2.5 text-xs text-slate-500 dark:text-slate-400 font-light transition-colors duration-300">
              {categories.slice(0, 4).map((cat) => (
                <Link key={cat._id} href={`/shop/${cat.slug}`} className="hover:text-white transition-colors">
                  {cat.category}
                </Link>
              ))}
            </div>
          </div>

          {/* Info Links (UPDATED paths linking safety & regulatory details) */}
          <div className="space-y-4 transition-colors duration-300">
            <h4 className="font-display font-extrabold text-xs text-slate-900 dark:text-slate-50 uppercase tracking-wider transition-colors duration-300">Regulatory & Policies</h4>
            <div className="flex flex-col gap-2.5 text-xs text-slate-500 dark:text-slate-400 font-light transition-colors duration-300">
              <Link href="/safety-guidelines" className="hover:text-white transition-colors">Safety Guidelines</Link>
              <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="/refund-policy" className="hover:text-white transition-colors">Refund & Cancellations</Link>
              <Link href="/shipping-policy" className="hover:text-white transition-colors">Shipping Compliance</Link>
              <Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms of Service</Link>
            </div>
          </div>

          {/* Contacts & Payments */}
          <div className="space-y-4 transition-colors duration-300">
            <h4 className="font-display font-extrabold text-xs text-slate-900 dark:text-slate-50 uppercase tracking-wider transition-colors duration-300">100% Secured Checkout</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-light leading-relaxed transition-colors duration-300">
              We accept direct secure cards and net banking through encrypted Razorpay nodes.
            </p>
            
            {/* Secure Payments Badge row */}
            <div className="flex flex-wrap gap-2 pt-2 transition-colors duration-300">
              <span className="text-[9px] font-bold text-brand-gold bg-brand-gold/10 border border-brand-gold/20 px-2.5 py-1 rounded flex items-center gap-1 shadow-glow-gold transition-colors duration-300">
                <Lock className="h-3 w-3 text-brand-gold transition-colors duration-300" /> RAZORPAY
              </span>
              <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 bg-white/5 border border-slate-200 dark:border-slate-700 px-2 py-1 rounded transition-colors duration-300">
                UPI / CARDS
              </span>
            </div>

            <div className="flex flex-col gap-1 pt-2 transition-colors duration-300">
              <a
                href="https://wa.me/919876543210"
                target="_blank"
                rel="noreferrer"
                className="w-fit text-[11px] font-bold text-green-400 bg-green-500/10 border border-green-500/20 px-3 py-1.5 rounded-lg flex items-center gap-1.5 hover:bg-green-500/20 transition-all text-white"
              >
                💬 WhatsApp Support Online
              </a>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-slate-700 mt-16 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-gray-600 font-medium transition-colors duration-300">
          <p>© {new Date().getFullYear()} SRI VELAN CRACKERS Online. All rights reserved. Sourced Direct from Sivakasi, Tamil Nadu.</p>
          <div className="flex gap-4 transition-colors duration-300">
            <Link href="/privacy-policy" className="hover:underline transition-colors duration-300">Privacy Policy</Link>
            <Link href="/terms-and-conditions" className="hover:underline transition-colors duration-300">Terms of Service</Link>
            <Link href="/safety-guidelines" className="hover:underline transition-colors duration-300">Safety Compliance</Link>
          </div>
        </div>
      </footer>

      {/* QUICK VIEW PREVIEW MODAL */}
      <QuickViewModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      {/* 8.1 TESTIMONIALS LISTING OVERLAY MODAL */}
      {showReviewsModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 transition-colors duration-300">
          <div 
            className="absolute inset-0 bg-white dark:bg-slate-900/90 backdrop-blur-xl cursor-pointer transition-colors duration-300" 
            onClick={() => setShowReviewsModal(false)}
          />
          
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-800/95 border border-slate-200 dark:border-slate-700 backdrop-blur-md rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl z-10 max-h-[85vh] overflow-y-auto transition-colors duration-300">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-4 transition-colors duration-300">
              <div>
                <h3 className="font-display font-black text-xl text-slate-900 dark:text-slate-50 flex items-center gap-2 transition-colors duration-300">
                  <Sparkles className="h-5 w-5 text-orange-500 animate-pulse transition-colors duration-300" />
                  Diwali Stories & Reviews
                </h3>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 transition-colors duration-300">Verified reviews from custom crate purchasers across India.</p>
              </div>
              <button
                onClick={() => setShowReviewsModal(false)}
                className="bg-white/5 hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* List */}
            {reviewsList.length === 0 ? (
              <div className="text-center py-12 space-y-4 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 transition-colors duration-300">
                <div className="bg-orange-500/5 border border-brand-orange/10 p-4 rounded-full text-orange-500 w-fit mx-auto animate-pulse transition-colors duration-300">
                  <Sparkles className="h-8 w-8 transition-colors duration-300" />
                </div>
                <h4 className="font-display font-bold text-sm text-slate-900 dark:text-slate-50 transition-colors duration-300">No Testimonials Yet</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto leading-relaxed font-light transition-colors duration-300">
                  Be the first to share your safe, sound-tested, low-smoke SRI VELAN CRACKERS celebration stories with the community!
                </p>
              </div>
            ) : (
              <div className="space-y-4 transition-colors duration-300">
                {reviewsList.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3 relative group hover:border-white/10 transition-colors text-left">
                    <div className="flex justify-between items-start transition-colors duration-300">
                      <div className="flex gap-0.5 text-brand-gold text-xs transition-colors duration-300">
                        {Array.from({ length: item.rating }).map((_, i) => (
                          <span key={i}>★</span>
                        ))}
                      </div>
                      <span className="text-[9px] font-black text-green-400 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20 text-white transition-colors duration-300">
                        VERIFIED BUYER
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 font-light leading-relaxed transition-colors duration-300">
                      &quot;{item.review}&quot;
                    </p>
                    <div className="flex items-baseline gap-2 pt-1 border-t border-slate-200 dark:border-slate-700 text-[10px] transition-colors duration-300">
                      <span className="font-extrabold text-slate-900 dark:text-slate-50 transition-colors duration-300">{item.name}</span>
                      <span className="text-slate-500 dark:text-slate-400 font-light transition-colors duration-300">•</span>
                      <span className="text-slate-500 dark:text-slate-400 font-medium transition-colors duration-300">{item.location}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Actions inside Modal */}
            <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-700 pt-4 transition-colors duration-300">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">
                Average Rating: <span className="text-brand-gold transition-colors duration-300">{getAverageRating()} ★ / 5.0 ★</span>
              </span>
              <button
                onClick={() => {
                  setShowReviewsModal(false);
                  setShowWriteModal(true);
                }}
                className="px-5 py-2.5 bg-orange-500 hover:bg-brand-gold hover:text-black text-slate-900 dark:text-slate-50 font-extrabold text-xs rounded-xl transition-all shadow-glow-orange cursor-pointer"
              >
                Write a Testimonial
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8.2 TESTIMONIAL SUBMISSION OVERLAY MODAL */}
      {showWriteModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 transition-colors duration-300">
          <div 
            className="absolute inset-0 bg-white dark:bg-slate-900/90 backdrop-blur-xl cursor-pointer transition-colors duration-300" 
            onClick={() => setShowWriteModal(false)}
          />
          
          <div className="relative w-full max-w-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800/95 border border-slate-200 dark:border-slate-700 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl z-10 transition-colors duration-300">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-4 transition-colors duration-300">
              <div>
                <h3 className="font-display font-black text-lg text-slate-900 dark:text-slate-50 flex items-center gap-2 transition-colors duration-300">
                  <Star className="h-5 w-5 text-brand-gold animate-bounce-slow transition-colors duration-300" />
                  Share Your Diwali Story
                </h3>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 transition-colors duration-300">Help others celebrate safely! Tell us about your SRI VELAN CRACKERS experience.</p>
              </div>
              <button
                onClick={() => setShowWriteModal(false)}
                className="bg-white/5 hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
            </div>

            {/* Form */}
            <form onSubmit={(e) => {
              e.preventDefault();
              if (!newReviewName || !newReviewText) {
                addToast('Please fill out your name and review details.', 'error');
                return;
              }
              const added = {
                name: newReviewName,
                location: newReviewLocation || 'India',
                review: newReviewText,
                rating: newReviewRating
              };
              const updated = [added, ...reviewsList];
              setReviewsList(updated);
              localStorage.setItem('srivelan-crackers_testimonials', JSON.stringify(updated));

              addToast('Testimonial submitted successfully! 🎉', 'success');
              setNewReviewName('');
              setNewReviewLocation('');
              setNewReviewText('');
              setNewReviewRating(5);
              setShowWriteModal(false);
              setShowReviewsModal(true);
            }} className="space-y-4 transition-colors duration-300">
              
              <div className="grid grid-cols-2 gap-4 transition-colors duration-300">
                <div className="space-y-1.5 text-left transition-colors duration-300">
                  <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block transition-colors duration-300">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Arun Kumar"
                    value={newReviewName}
                    onChange={(e) => setNewReviewName(e.target.value)}
                    className="w-full text-xs bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-slate-50 placeholder-gray-500 focus:outline-none focus:border-brand-orange transition-colors duration-300"
                  />
                </div>
                <div className="space-y-1.5 text-left transition-colors duration-300">
                  <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block transition-colors duration-300">Your Location</label>
                  <input
                    type="text"
                    placeholder="Chennai"
                    value={newReviewLocation}
                    onChange={(e) => setNewReviewLocation(e.target.value)}
                    className="w-full text-xs bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-slate-50 placeholder-gray-500 focus:outline-none focus:border-brand-orange transition-colors duration-300"
                  />
                </div>
              </div>

              {/* Star Rating Select */}
              <div className="space-y-1.5 text-left transition-colors duration-300">
                <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block transition-colors duration-300">Rating Stars</label>
                <div className="flex gap-2 transition-colors duration-300">
                  {[1, 2, 3, 4, 5].map((starValue) => (
                    <button
                      key={starValue}
                      type="button"
                      onClick={() => setNewReviewRating(starValue)}
                      className={`text-xl transition-all hover:scale-125 focus:outline-none ${
                        starValue <= newReviewRating ? 'text-brand-gold' : 'text-gray-600'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              {/* Review Text */}
              <div className="space-y-1.5 text-left transition-colors duration-300">
                <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block transition-colors duration-300">Review Comments</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Tell us about the visual patterns, noise levels, shipping containers, or child-safety distance markings..."
                  value={newReviewText}
                  onChange={(e) => setNewReviewText(e.target.value)}
                  className="w-full text-xs bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-slate-50 placeholder-gray-500 focus:outline-none focus:border-brand-orange resize-none leading-relaxed transition-colors duration-300"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 font-display font-extrabold text-sm py-3.5 bg-orange-500 text-slate-900 dark:text-slate-50 rounded-xl hover:bg-brand-gold hover:text-black transition-all shadow-glow-orange hover:-translate-y-0.5 cursor-pointer"
              >
                Submit Diwali Testimonial
                <ArrowRight className="h-4 w-4 transition-colors duration-300" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
    </>
  );
}
