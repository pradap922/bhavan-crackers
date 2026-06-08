'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Sparkles, ArrowLeft, Search } from 'lucide-react';
import api from '@sparkfest/shared/services/api';
import ProductCard from '../../../components/ProductCard';
import QuickViewModal from '../../../components/QuickViewModal';
import { useCartStore } from '@sparkfest/shared/store/cartStore';

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

export default function CategoryShopPage() {
  const params = useParams();
  const router = useRouter();
  const categorySlug = params.category as string;
  
  const [products, setProducts] = useState<any[]>([]);
  const [categoryName, setCategoryName] = useState('');
  const [subCategories, setSubCategories] = useState<string[]>([]);
  const [activeSubCategory, setActiveSubCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  
  const { addToRecentlyViewed } = useCartStore();

  useEffect(() => {
    const fetchCategoryProducts = async () => {
      try {
        setLoading(true);
        const res = await api.get('/products?limit=1000');
        if (res.data.success) {
          const payload = res.data.data || res.data;
          if (payload && payload.products) {
            // Filter by category slug
            const catProducts = payload.products.filter((p: any) => slugify(p.category) === categorySlug);
            setProducts(catProducts);
            
            if (catProducts.length > 0) {
              setCategoryName(catProducts[0].category);
              // Extract unique subcategories
              const subs = Array.from(new Set(catProducts.map((p: any) => p.subCategory))).filter(Boolean) as string[];
              setSubCategories(subs);
            }
          }
        }
      } catch (err) {
        console.error('Failed to fetch category products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategoryProducts();
  }, [categorySlug]);

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesSub = activeSubCategory === 'All' || p.subCategory === activeSubCategory;
    return matchesSearch && matchesSub;
  });

  const handleQuickViewTrigger = (prod: any) => {
    setSelectedProduct(prod);
    addToRecentlyViewed(prod);
  };

  return (
    <div className="min-h-screen bg-transparent dark:bg-[#05010F] text-slate-900 dark:text-white transition-colors duration-300">
      {/* Category Banner */}
      <section className="relative pt-32 pb-20 flex flex-col items-center justify-center text-center px-4 overflow-hidden bg-gradient-to-b from-brand-orange/5 via-brand-purple/5 to-transparent">
        <div className="relative z-20 max-w-7xl mx-auto w-full flex flex-col items-center">
          <div className="w-full flex justify-start mb-8">
            <button 
              onClick={() => router.push('/#shop')} 
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 shadow-sm text-slate-600 dark:text-slate-300 hover:text-orange-500 hover:border-brand-orange transition-all font-medium text-sm"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Categories
            </button>
          </div>
          
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand-orange/30 bg-orange-500/5 text-brand-gold text-xs font-bold tracking-widest uppercase">
              <Sparkles className="h-4 w-4" />
              CATEGORY SHOWCASE
            </div>
            <h1 className="font-display font-black text-4xl sm:text-6xl capitalize">
              {categoryName || categorySlug.replace(/-/g, ' ')}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-light">
              Showing {products.length} spectacular products in this category.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-64 shrink-0 space-y-8">
          <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-lg">
            <h3 className="font-display font-bold text-lg mb-4">Sub Categories</h3>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setActiveSubCategory('All')}
                className={`text-left text-sm py-2 px-3 rounded-lg transition-colors ${
                  activeSubCategory === 'All' ? 'bg-orange-500 text-white font-bold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                All {categoryName}
              </button>
              {subCategories.map((sub) => (
                <button
                  key={sub}
                  onClick={() => setActiveSubCategory(sub)}
                  className={`text-left text-sm py-2 px-3 rounded-lg transition-colors flex justify-between items-center ${
                    activeSubCategory === sub ? 'bg-orange-500 text-white font-bold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{sub}</span>
                  <span className="text-[10px] bg-black/10 px-2 py-0.5 rounded-full">{products.filter(p => p.subCategory === sub).length}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-slate-200 dark:border-slate-700 pb-4">
            <h2 className="font-display font-bold text-xl">
              {activeSubCategory === 'All' ? 'All Products' : activeSubCategory} <span className="text-sm text-slate-500 font-normal">({filteredProducts.length})</span>
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Filter products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-50 focus:outline-none focus:border-brand-orange"
              />
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6].map((skeleton) => (
                <div key={skeleton} className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl h-96 w-full animate-pulse" />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-16">
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">No products found</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Try selecting a different sub-category or adjusting your search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((prod) => (
                <ProductCard
                  key={prod._id || prod.id}
                  product={prod}
                  onQuickView={handleQuickViewTrigger}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Quick View Modal */}
      <QuickViewModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
