'use client';

import React, { useState } from 'react';
import { X, ShoppingCart, Volume2, VolumeX, ArrowLeft, Play } from 'lucide-react';
import { useCartStore } from '@sparkfest/shared/store/cartStore';

interface Product {
  _id?: string;
  id?: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice?: number;
  category: string;
  stock: number;
  image?: string;
  images?: string[];
  soundUrl?: string;
  previewVideo?: string;
  rating: number;
  numReviews: number;
  effects: string[];
}

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export default function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [audioObj, setAudioObj] = useState<HTMLAudioElement | null>(null);
  const [qty, setQty] = useState(1);

  const getYoutubeEmbedUrl = (url: string) => {
    let videoId = '';
    if (url.includes('youtube.com/watch?v=')) {
      try { videoId = new URLSearchParams(url.split('?')[1]).get('v') || ''; } catch(e) {}
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
    } else if (url.includes('youtube.com/shorts/')) {
      videoId = url.split('youtube.com/shorts/')[1]?.split('?')[0] || '';
    }
    
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&controls=1`;
    }
    return url;
  };

  const { addItem } = useCartStore();

  if (!product) return null;

  const pid = product._id || product.id || '';
  const itemPrice = product.discountPrice || product.price;

  const handleSoundPlay = () => {
    if (!product.soundUrl) return;

    if (isPlaying && audioObj) {
      audioObj.pause();
      setIsPlaying(false);
      return;
    }

    const audio = new Audio(product.soundUrl);
    audio.volume = 0.5;
    audio.play();
    setIsPlaying(true);
    setAudioObj(audio);

    audio.onended = () => {
      setIsPlaying(false);
    };
  };

  const handleAddToCart = () => {
    addItem({
      id: pid,
      name: product.name,
      price: product.price,
      discountPrice: product.discountPrice,
      image: product.image || (product.images && product.images[0]) || '',
    }, qty);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex flex-col items-center justify-start md:justify-center p-4 pt-28 pb-12 transition-colors duration-300">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/75 backdrop-blur-md transition-colors duration-300" onClick={onClose} />

      {/* Back to Products Button */}
      <div className="w-full max-w-3xl flex justify-start mb-4 z-10">
        <button 
          onClick={onClose}
          className="flex items-center gap-2 text-white bg-black/40 hover:bg-brand-orange hover:text-white px-4 py-2 rounded-xl backdrop-blur-md border border-white/10 shadow-lg transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="font-bold text-sm">Back to Products</span>
        </button>
      </div>

      {/* Modal Box */}
      <div className="relative shrink-0 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl flex flex-col md:flex-row z-10 transition-colors duration-300">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-25 p-1.5 rounded-full bg-slate-200/80 dark:bg-black/60 hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-white transition-colors"
        >
          <X className="h-5 w-5 transition-colors duration-300" />
        </button>

        {/* Media Column */}
        <div className="md:w-1/2 aspect-square md:aspect-auto md:h-full relative bg-black/30 flex items-center justify-center transition-colors duration-300">
          {isVideoPlaying && product.previewVideo ? (
            (!product.previewVideo.trim().startsWith('<iframe') && !product.previewVideo.includes('youtube.com') && !product.previewVideo.includes('youtu.be')) ? (
              <video
                src={product.previewVideo}
                controls
                autoPlay
                className="w-full h-full object-cover z-20 relative"
              />
            ) : (
              <div className="w-full h-full z-20 relative bg-black">
                {product.previewVideo.trim().startsWith('<iframe') ? (
                  <div className="w-full h-full [&>iframe]:w-full [&>iframe]:h-full" dangerouslySetInnerHTML={{ __html: product.previewVideo }} />
                ) : (
                  <iframe 
                    src={getYoutubeEmbedUrl(product.previewVideo)} 
                    className="w-full h-full" 
                    frameBorder="0" 
                    allow="autoplay; encrypted-media" 
                    allowFullScreen 
                  />
                )}
              </div>
            )
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.image || (product.images && product.images[0]) || 'https://placehold.co/600x400/222222/ff6200.png?text=SparkFest+Crackers'}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.src = 'https://placehold.co/600x400/222222/ff6200.png?text=SparkFest+Crackers';
                }}
                className="w-full h-full object-cover transition-colors duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60 transition-colors duration-300" />
              
              {product.previewVideo && (
                <button
                  onClick={() => setIsVideoPlaying(true)}
                  className="absolute inset-0 m-auto w-16 h-16 bg-red-600/90 hover:bg-red-500 text-white rounded-full flex items-center justify-center z-20 shadow-lg shadow-red-500/50 hover:scale-110 transition-transform"
                >
                  <Play className="h-8 w-8 ml-1" fill="currentColor" />
                </button>
              )}
            </>
          )}
        </div>

        {/* Details Column */}
        <div className="p-6 md:w-1/2 flex flex-col justify-between transition-colors duration-300">
          <div className="space-y-4 transition-colors duration-300">
            <div>
              <span className="text-[10px] tracking-widest font-black uppercase text-brand-gold bg-brand-gold/10 px-2.5 py-1 rounded-full border border-brand-gold/20 transition-colors duration-300">
                {product.category}
              </span>
              <h2 className="font-display font-extrabold text-2xl text-slate-900 dark:text-slate-50 mt-3.5 tracking-wide transition-colors duration-300">
                {product.name}
              </h2>
            </div>

            {/* Rating — conditional on actual reviews */}
            <div className="flex items-center gap-1 transition-colors duration-300">
              {product.numReviews > 0 ? (
                <>
                  <span className="text-brand-gold text-sm transition-colors duration-300">★</span>
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300 transition-colors duration-300">{product.rating.toFixed(1)}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium transition-colors duration-300">({product.numReviews} reviews)</span>
                </>
              ) : (
                <span className="text-[11px] italic text-gray-600 transition-colors duration-300">No reviews yet — be the first to rate!</span>
              )}
            </div>

            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400 font-light transition-colors duration-300">
              {product.description}
            </p>

            {/* Effects specification */}
            <div className="space-y-1.5 transition-colors duration-300">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 transition-colors duration-300">Premium Explosion Effects:</h4>
              <div className="flex flex-wrap gap-1.5 transition-colors duration-300">
                {product.effects.map((effect, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] font-bold text-brand-cyan bg-brand-cyan/5 border border-brand-cyan/10 px-2.5 py-1 rounded-full transition-colors duration-300"
                  >
                    ✦ {effect}
                  </span>
                ))}
              </div>
            </div>

            {/* Sound preview */}
            {product.soundUrl && (
              <button
                onClick={handleSoundPlay}
                className={`w-full py-2.5 rounded-xl flex items-center justify-center gap-2 text-xs font-bold border transition-all ${
                  isPlaying
                    ? 'bg-orange-500 border-brand-orange text-white shadow-glow-orange animate-pulse'
                    : 'bg-slate-100 dark:bg-black/40 border-white/10 text-brand-gold hover:bg-slate-200/80 dark:bg-black/60'
                }`}
              >
                {isPlaying ? <VolumeX className="h-4 w-4 transition-colors duration-300" /> : <Volume2 className="h-4 w-4 transition-colors duration-300" />}
                {isPlaying ? 'Stop Cracker Sound' : 'Listen to Cracker Explosion Sound'}
              </button>
            )}
          </div>

          <div className="mt-6 border-t border-slate-200 dark:border-slate-700 pt-4 space-y-4 transition-colors duration-300">
            {/* Pricing details */}
            <div className="flex justify-between items-end transition-colors duration-300">
              <div className="flex flex-col transition-colors duration-300">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold mb-0.5 transition-colors duration-300">Price (Incl. 18% GST)</span>
                {product.discountPrice ? (
                  <div className="flex items-baseline gap-2 transition-colors duration-300">
                    <span className="font-extrabold text-2xl text-orange-500 transition-colors duration-300">
                      ₹{product.discountPrice}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 line-through transition-colors duration-300">
                      ₹{product.price}
                    </span>
                  </div>
                ) : (
                  <span className="font-extrabold text-2xl text-slate-900 dark:text-slate-50 transition-colors duration-300">
                    ₹{product.price}
                  </span>
                )}
              </div>

              {/* Stock info */}
              <div>
                {product.stock > 0 ? (
                  <span className="text-[10px] font-extrabold text-green-400 bg-green-500/10 px-2.5 py-1 rounded-full border border-green-500/20 text-white transition-colors duration-300">
                    {product.stock <= 10 ? `Only ${product.stock} left - HURRY!` : 'In Stock'}
                  </span>
                ) : (
                  <span className="text-[10px] font-extrabold text-red-500 bg-red-500/10 px-2.5 py-1 rounded-full border border-red-500/20 text-white transition-colors duration-300">
                    Sold Out
                  </span>
                )}
              </div>
            </div>

            {/* Quantity select & add to cart */}
            {product.stock > 0 && (
              <div className="flex gap-4 transition-colors duration-300">
                <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50 dark:bg-black/20 transition-colors duration-300">
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="p-3 text-slate-500 dark:text-slate-400 hover:text-white hover:bg-white/5 transition-colors duration-300"
                  >
                    -
                  </button>
                  <span className="px-4 text-sm font-bold text-slate-900 dark:text-slate-50 transition-colors duration-300">{qty}</span>
                  <button
                    onClick={() => setQty(qty + 1)}
                    className="p-3 text-slate-500 dark:text-slate-400 hover:text-white hover:bg-white/5 transition-colors duration-300"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="flex-1 flex items-center justify-center gap-2 font-display font-extrabold text-sm py-3 bg-orange-500 text-slate-900 dark:text-slate-50 rounded-xl hover:bg-brand-gold hover:text-black transition-all shadow-glow-orange hover:-translate-y-0.5"
                >
                  <ShoppingCart className="h-4 w-4 transition-colors duration-300" />
                  Add ₹{itemPrice * qty} to Cart
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
