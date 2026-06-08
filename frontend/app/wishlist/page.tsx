'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, ShoppingBag, Eye, Trash2 } from 'lucide-react';
import { useCartStore } from '@sparkfest/shared/store/cartStore';
import api from '@sparkfest/shared/services/api';
import ProductCard from '../../components/ProductCard';
import QuickViewModal from '../../components/QuickViewModal';

const SEED_PRODUCTS = [
  {
    id: 'prod_sparklers',
    name: 'Ultra Neon Sparklers (10pcs)',
    slug: 'ultra-neon-sparklers-10pcs',
    description: 'Dazzling neon orange and gold sparks. Safe for kids, low smoke, with a gorgeous premium crackling visual effect.',
    price: 299,
    discountPrice: 199,
    category: 'Sparklers',
    stock: 45,
    images: ['https://placehold.co/600x400/222222/ff6200.png?text=SparkFest+Crackers'],
    soundUrl: 'https://assets.mixkit.co/active_storage/sfx/2012/2012-84.wav',
    rating: 4.8,
    numReviews: 24,
    effects: ['Golden Crackle', 'Neon Purple Spark', 'Zero Smoke']
  },
  {
    id: 'prod_flowerpots',
    name: 'Golden Fountain Flower Pot',
    slug: 'golden-fountain-flower-pot',
    description: 'Magnificent volcanic fountains shooting golden sparks up to 10 feet in the air. A classic premium festive centerpiece.',
    price: 599,
    discountPrice: 399,
    category: 'Flower Pots',
    stock: 30,
    images: ['https://images.unsplash.com/photo-1531266752426-aad472b7bbf4?w=600&auto=format&fit=crop&q=80'],
    soundUrl: 'https://assets.mixkit.co/active_storage/sfx/1701/1701-84.wav',
    rating: 4.9,
    numReviews: 42,
    effects: ['Gold Lava Fountain', 'Chrysanthemum Spark', 'Glitter Shower']
  },
  {
    id: 'prod_rocket',
    name: 'Supernova Aerial Rocket (3pcs)',
    slug: 'supernova-aerial-rocket-3pcs',
    description: 'High-altitude whistling rocket that bursts into a huge ring of emerald and sapphire stars. Loud, majestic, and colorful.',
    price: 999,
    discountPrice: 699,
    category: 'Rockets',
    stock: 15,
    images: ['https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?w=600&auto=format&fit=crop&q=80'],
    soundUrl: 'https://assets.mixkit.co/active_storage/sfx/1433/1433-84.wav',
    rating: 4.6,
    numReviews: 18,
    effects: ['Emerald Burst', 'Sapphire Rings', 'High Whistle']
  }
];

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToRecentlyViewed } = useCartStore();
  const [products, setProducts] = useState<any[]>(SEED_PRODUCTS);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setLoading(true);
        const res = await api.get('/products');
        if (res.data.success) {
          const payload = res.data.data || res.data;
          if (payload && payload.products && payload.products.length > 0) {
            setProducts(payload.products);
          }
        }
      } catch (err) {
        console.log('[WISHLIST] Utilizing local seed catalogues instead.');
      } finally {
        setLoading(false);
      }
    };
    fetchCatalog();
  }, []);

  // Filter products that match wishlist IDs
  const favoritedProducts = products.filter((p) => {
    const pid = p._id || p.id;
    return wishlist.includes(pid);
  });

  const handleQuickViewTrigger = (prod: any) => {
    setSelectedProduct(prod);
    addToRecentlyViewed(prod);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 transition-colors duration-300">
      <div className="border-b border-slate-200 dark:border-slate-700 pb-6 flex justify-between items-center transition-colors duration-300">
        <div>
          <h1 className="font-display font-black text-3xl transition-colors duration-300">Your Wishlist</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-light mt-1 transition-colors duration-300">
            Keep track of your favorite high-end aerial displays and sparkling showpieces.
          </p>
        </div>
        
        <span className="bg-orange-500/10 border border-brand-orange/20 text-orange-500 text-xs font-bold px-3 py-1 rounded-full shrink-0 transition-colors duration-300">
          {favoritedProducts.length} Favorites
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 transition-colors duration-300">
          {[1, 2].map((ske) => (
            <div key={ske} className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md rounded-2xl h-96 w-full animate-pulse border border-slate-200 dark:border-slate-700 transition-colors duration-300" />
          ))}
        </div>
      ) : favoritedProducts.length === 0 ? (
        <div className="text-center py-20 space-y-4 transition-colors duration-300">
          <div className="bg-orange-500/5 border border-brand-orange/10 p-5 rounded-full text-orange-500 w-fit mx-auto animate-pulse-slow transition-colors duration-300">
            <Heart className="h-10 w-10 animate-pulse transition-colors duration-300" />
          </div>
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 transition-colors duration-300">Your wishlist is empty</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto leading-relaxed transition-colors duration-300">
            Click the heart icon on any volcanic fountain or comet rocket to save them here for later!
          </p>
          <button
            onClick={() => router.push('/')}
            className="mt-2 font-display font-extrabold text-xs px-6 py-3 rounded-xl bg-orange-500 text-slate-900 dark:text-slate-50 hover:bg-brand-gold hover:text-black transition-all shadow-glow-orange"
          >
            Go to Shop
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 transition-colors duration-300">
          {favoritedProducts.map((prod) => (
            <ProductCard
              key={prod._id || prod.id}
              product={prod}
              onQuickView={handleQuickViewTrigger}
            />
          ))}
        </div>
      )}

      {/* QUICK VIEW PREVIEW MODAL */}
      <QuickViewModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
