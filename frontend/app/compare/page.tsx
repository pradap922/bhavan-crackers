'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeftRight, Trash2, ShoppingCart, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { useCartStore } from '@sparkfest/shared/store/cartStore';

export default function ComparePage() {
  const { compareList, removeFromCompare, clearCompare, addItem } = useCartStore();
  const router = useRouter();

  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const [audioObj, setAudioObj] = useState<HTMLAudioElement | null>(null);

  const handleSoundPlay = (productId: string, soundUrl?: string) => {
    if (!soundUrl) return;

    if (isPlaying === productId && audioObj) {
      audioObj.pause();
      setIsPlaying(null);
      return;
    }

    if (audioObj) audioObj.pause();

    const audio = new Audio(soundUrl);
    audio.volume = 0.5;
    audio.play();
    setIsPlaying(productId);
    setAudioObj(audio);

    audio.onended = () => {
      setIsPlaying(null);
    };
  };

  const handleAddToCart = (product: any) => {
    addItem({
      id: product._id || product.id,
      name: product.name,
      price: product.price,
      discountPrice: product.discountPrice,
      image: product.image || (product.images && product.images[0]) || ''
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 transition-colors duration-300">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-6 transition-colors duration-300">
        <div>
          <h1 className="font-display font-black text-3xl transition-colors duration-300">Cracker Specification Compare</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-light mt-1 transition-colors duration-300">
            Compare premium safety effects, pricing, and decibel sound levels side-by-side.
          </p>
        </div>

      {compareList.length > 0 && (
          <button
            onClick={clearCompare}
            className="text-xs text-slate-500 dark:text-slate-400 hover:text-red-500 flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="h-4 w-4 transition-colors duration-300" />
            Clear Comparison List
          </button>
        )}
      </div>

      {/* Info banner when only 1 product added */}
      {compareList.length === 1 && (
        <div className="flex items-center gap-3 bg-brand-gold/5 border border-brand-gold/20 rounded-2xl px-5 py-4 transition-colors duration-300">
          <Sparkles className="h-5 w-5 text-brand-gold shrink-0 transition-colors duration-300" />
          <div>
            <p className="text-xs font-bold text-brand-gold transition-colors duration-300">Add 1 or 2 more products to compare side-by-side</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 transition-colors duration-300">Go back to the catalogue, hover a product card, and click the compare icon ⇄</p>
          </div>
          <button
            onClick={() => router.push('/')}
            className="ml-auto shrink-0 text-[11px] font-bold text-orange-500 border border-brand-orange/30 px-4 py-1.5 rounded-xl hover:bg-orange-600 hover:text-white transition-all text-white"
          >
            Browse Catalogue
          </button>
        </div>
      )}

      {compareList.length === 0 ? (
        <div className="text-center py-20 space-y-4 transition-colors duration-300">
          <div className="bg-orange-500/5 border border-brand-orange/10 p-5 rounded-full text-orange-500 w-fit mx-auto animate-pulse-slow transition-colors duration-300">
            <ArrowLeftRight className="h-10 w-10 transition-colors duration-300" />
          </div>
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 transition-colors duration-300">Compare list is empty</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto leading-relaxed transition-colors duration-300">
            Hover over crackers in our store catalogue, click the comparative icon, and analyze specs in this panel.
          </p>
          <button
            onClick={() => router.push('/')}
            className="mt-2 font-display font-extrabold text-xs px-6 py-3 rounded-xl bg-orange-500 text-slate-900 dark:text-slate-50 hover:bg-brand-gold hover:text-black transition-all shadow-glow-orange"
          >
            Explore Crackers Catalogue
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 transition-colors duration-300">
          {compareList.map((product) => {
            const pid = product._id || product.id;
            return (
              <div
                key={pid}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 space-y-6 flex flex-col justify-between relative shadow-xl hover:border-brand-orange/20 transition-all duration-300"
              >
                {/* Remove button */}
                <button
                  onClick={() => removeFromCompare(pid)}
                  className="absolute top-4 right-4 text-slate-500 dark:text-slate-400 hover:text-red-500 transition-colors p-1.5 rounded-lg hover:bg-white/5"
                  title="Remove"
                >
                  <Trash2 className="h-4.5 w-4.5 transition-colors duration-300" />
                </button>

                <div className="space-y-6 transition-colors duration-300">
                  {/* Image and basic */}
                  <div className="text-center space-y-3 transition-colors duration-300">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.image || (product.images && product.images[0]) || 'https://placehold.co/600x400/222222/ff6200.png?text=SparkFest+Crackers'}
                      alt={product.name}
                      onError={(e) => {
                        e.currentTarget.src = 'https://placehold.co/600x400/222222/ff6200.png?text=SparkFest+Crackers';
                      }}
                      className="w-32 h-32 object-cover rounded-xl mx-auto bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 shadow-lg transition-colors duration-300"
                    />
                    <div>
                      <span className="text-[9px] tracking-widest font-black uppercase text-brand-gold bg-brand-gold/10 px-2 py-0.5 rounded-full border border-brand-gold/20 transition-colors duration-300">
                        {product.category}
                      </span>
                      <h3 className="font-display font-bold text-base text-slate-900 dark:text-slate-50 mt-2.5 line-clamp-1 transition-colors duration-300">
                        {product.name}
                      </h3>
                    </div>
                  </div>

                  {/* Comparisons list */}
                  <div className="space-y-4 text-xs border-t border-slate-200 dark:border-slate-700 pt-4 transition-colors duration-300">
                    {/* Price */}
                    <div className="flex justify-between items-center transition-colors duration-300">
                      <span className="text-slate-500 dark:text-slate-400 transition-colors duration-300">Price (Incl. GST)</span>
                      {product.discountPrice ? (
                        <div className="text-right transition-colors duration-300">
                          <span className="font-black text-orange-500 block text-sm transition-colors duration-300">₹{product.discountPrice}</span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 line-through transition-colors duration-300">₹{product.price}</span>
                        </div>
                      ) : (
                        <span className="font-black text-slate-900 dark:text-slate-50 text-sm transition-colors duration-300">₹{product.price}</span>
                      )}
                    </div>

                    {/* Rating */}
                    <div className="flex justify-between items-center transition-colors duration-300">
                      <span className="text-slate-500 dark:text-slate-400 transition-colors duration-300">Reviews & Ratings</span>
                      {product.numReviews > 0 ? (
                        <span className="font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-1 transition-colors duration-300">
                          <span className="text-brand-gold transition-colors duration-300">★</span>
                          {product.rating.toFixed(1)} ({product.numReviews} reviews)
                        </span>
                      ) : (
                        <span className="text-[10px] italic text-gray-600 transition-colors duration-300">No reviews yet</span>
                      )}
                    </div>

                    {/* Stock */}
                    <div className="flex justify-between items-center transition-colors duration-300">
                      <span className="text-slate-500 dark:text-slate-400 transition-colors duration-300">Inventory Status</span>
                      <span
                        className={`font-semibold ${
                          product.stock > 0 ? 'text-green-400' : 'text-red-500'
                        }`}
                      >
                        {product.stock > 0 ? `${product.stock} items left` : 'Sold Out'}
                      </span>
                    </div>

                    {/* Effects list */}
                    <div className="space-y-1.5 transition-colors duration-300">
                      <span className="text-slate-500 dark:text-slate-400 block transition-colors duration-300">Explosion Effects Profile:</span>
                      <div className="flex flex-wrap gap-1 transition-colors duration-300">
                        {product.effects.map((eff: string, idx: number) => (
                          <span
                            key={idx}
                            className="text-[9px] font-bold text-brand-cyan bg-brand-cyan/5 border border-brand-cyan/10 px-2 py-0.5 rounded-full transition-colors duration-300"
                          >
                            ✦ {eff}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Sound clip player */}
                    {product.soundUrl && (
                      <div className="pt-2 transition-colors duration-300">
                        <button
                          onClick={() => handleSoundPlay(pid, product.soundUrl)}
                          className={`w-full py-2 rounded-xl flex items-center justify-center gap-1.5 text-[11px] font-bold border transition-all ${
                            isPlaying === pid
                              ? 'bg-orange-500 border-brand-orange text-white shadow-glow-orange animate-pulse'
                              : 'bg-slate-100 dark:bg-black/40 border-white/10 text-brand-gold hover:bg-slate-200/80 dark:bg-black/60'
                          }`}
                        >
                          {isPlaying === pid ? <VolumeX className="h-3.5 w-3.5 transition-colors duration-300" /> : <Volume2 className="h-3.5 w-3.5 transition-colors duration-300" />}
                          {isPlaying === pid ? 'Stop Sound' : 'Play Explosion decibel'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Add to Cart CTA */}
                {product.stock > 0 ? (
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="w-full flex items-center justify-center gap-2 font-display font-extrabold text-xs py-3 bg-orange-500 text-slate-900 dark:text-slate-50 rounded-xl hover:bg-brand-gold hover:text-black transition-all shadow-glow-orange mt-6"
                  >
                    <ShoppingCart className="h-3.5 w-3.5 transition-colors duration-300" />
                    Add Crate to Cart
                  </button>
                ) : (
                  <button
                    disabled
                    className="w-full py-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-xs font-bold mt-6 text-white transition-colors duration-300"
                  >
                    Sold Out
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
