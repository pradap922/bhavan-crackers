'use client';

import React, { useState } from 'react';
import { Heart, Volume2, VolumeX, Eye, ArrowLeftRight, Check, ShoppingCart, Sparkles, Star, Play, X } from 'lucide-react';
import { useCartStore } from '@sparkfest/shared/store/cartStore';
import RatingModal from './RatingModal';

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
  rating: number;
  numReviews: number;
  effects: string[];
  lowSmokeLabel?: boolean;
  isFeatured?: boolean;
  previewVideo?: string;
}

interface ProductCardProps {
  product: Product;
  onQuickView: (product: any) => void;
}

export default function ProductCard({ product, onQuickView }: ProductCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioObj, setAudioObj] = useState<HTMLAudioElement | null>(null);
  const [showRatingModal, setShowRatingModal] = useState(false);
  // Local rating state — updated live after user submits a review
  const [localRating, setLocalRating] = useState(product.rating);
  const [localCount, setLocalCount] = useState(product.numReviews);
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const cardRef = React.useRef<HTMLDivElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);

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
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&controls=0&playlist=${videoId}`;
    }
    return url;
  };

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    if (cardRef.current) observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (videoRef.current) {
      if (isHovered) {
        // use a catch block for play() since it can be interrupted
        videoRef.current.play().catch(e => console.warn('Play interrupted:', e));
      } else {
        videoRef.current.pause();
        videoRef.current.currentTime = 0; // Optional: Reset video on leave
      }
    }
  }, [isHovered]);

  const { addItem, cartItems, updateQty, removeItem, wishlist, toggleWishlist, compareList, addToCompare, removeFromCompare } = useCartStore();

  const pid = product._id || product.id || '';
  const isFavorited = wishlist.includes(pid);
  const inCompare = compareList.some((p) => p._id === pid || p.id === pid);
  const cartItem = cartItems.find((item) => item.id === pid);

  // Diagnostics requested by user
  console.log(`[ProductCard Diagnostics - ${product.name}]`);
  console.log('product.image:', product.image);
  console.log('product.imageUrl:', (product as any).imageUrl);
  console.log('product.images:', product.images);

  const handleSoundPlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    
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

  const handleCompareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (inCompare) {
      removeFromCompare(pid);
    } else {
      addToCompare(product);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addItem({
      id: pid,
      name: product.name,
      price: product.price,
      discountPrice: product.discountPrice,
      image: product.image || (product.images && product.images[0]) || '',
    });
  };

  return (
    <>
    <div ref={cardRef} className="group relative bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md glow-card rounded-2xl overflow-hidden flex flex-col transition-all duration-300">
      {/* Product Image Panel */}
      <div 
        className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-black/40 flex items-center justify-center transition-colors duration-300"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Category Label */}
        <span className="absolute top-3.5 left-3.5 z-30 text-[9px] tracking-widest font-black uppercase bg-black/75 text-brand-gold px-2.5 py-1 rounded-full border border-brand-gold/20 transition-colors duration-300">
          {product.category}
        </span>

        {/* Low Smoke Badge */}
        {product.lowSmokeLabel && (
          <span className="absolute top-3.5 left-28 z-30 text-[8px] tracking-wider font-extrabold uppercase bg-brand-cyan/20 text-brand-cyan px-2 py-1 rounded-full border border-brand-cyan/30 backdrop-blur-md transition-colors duration-300">
            Eco Low Smoke
          </span>
        )}

        {/* Featured Tag */}
        {product.isFeatured && (
          <span className="absolute top-3.5 right-12 z-30 text-[8px] tracking-wider font-extrabold uppercase bg-brand-gold text-black px-2 py-0.5 rounded-full border border-brand-gold shadow-glow-gold flex items-center gap-1 animate-pulse transition-colors duration-300">
            <Sparkles className="h-2 w-2 transition-colors duration-300" />
            Featured
          </span>
        )}

        {/* Wishlist Heart Trigger */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(pid);
          }}
          className={`absolute top-3.5 right-3.5 z-30 p-2 rounded-full backdrop-blur-md border transition-all ${
            isFavorited
              ? 'bg-orange-500/20 border-brand-orange/30 text-brand-orange scale-110'
              : 'bg-slate-100 dark:bg-black/40 border-white/10 text-slate-600 dark:text-slate-300 hover:text-white'
          }`}
        >
          <Heart className="h-4.5 w-4.5 transition-colors duration-300" fill={isFavorited ? 'currentColor' : 'none'} />
        </button>

        {/* Product Media */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image || (product.images && product.images[0]) || 'https://placehold.co/600x400/222222/ff6200.png?text=SparkFest+Crackers'}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = 'https://placehold.co/600x400/222222/ff6200.png?text=SparkFest+Crackers';
          }}
          className={`w-full h-full object-cover transition-all duration-300 ease-out ${isHovered && product.previewVideo ? 'opacity-0 scale-100' : 'opacity-100 group-hover:scale-110'}`}
        />

        {/* Video Preview Layer */}
        {product.previewVideo && (
          <>
            {(!product.previewVideo.trim().startsWith('<iframe') && !product.previewVideo.includes('youtube.com') && !product.previewVideo.includes('youtu.be')) ? (
              <video
                ref={videoRef}
                src={isInView ? product.previewVideo : undefined}
                muted
                loop
                playsInline
                preload="metadata"
                style={{ imageRendering: 'auto' }}
                onLoadedMetadata={(e) => {
                  const video = e.currentTarget;
                  if (video.videoWidth > 0 && video.videoWidth < 720) {
                    console.warn(`Preview media resolution too low for HD display on ${product.name}`);
                  }
                }}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ease-in-out z-10 ${
                  isHovered ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ) : (
              <div className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ease-in-out z-10 ${isHovered ? 'opacity-100' : 'opacity-0'} pointer-events-none overflow-hidden bg-black`}>
                {isHovered && (
                  product.previewVideo.trim().startsWith('<iframe') ? (
                    <div className="w-full h-full scale-[1.35] [&>iframe]:w-full [&>iframe]:h-full" dangerouslySetInnerHTML={{ __html: product.previewVideo }} />
                  ) : (
                    <iframe 
                      src={getYoutubeEmbedUrl(product.previewVideo)} 
                      className="w-full h-full scale-[1.35]" 
                      frameBorder="0" 
                      allow="autoplay; encrypted-media" 
                      allowFullScreen 
                    />
                  )
                )}
              </div>
            )}
          </>
        )}

        {/* Live Preview Badge */}
        {product.previewVideo && isHovered && (
          <span className="absolute top-3.5 left-1/2 -translate-x-1/2 z-30 text-[10px] tracking-widest font-black uppercase bg-red-600/90 text-white px-2.5 py-1 rounded-full border border-red-500 shadow-lg animate-pulse flex items-center gap-1 transition-all backdrop-blur-none">
            <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></span>
            🎆 Live Preview
          </span>
        )}


        {/* Image Overlap Shadows */}
        <div className={`absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent transition-opacity duration-300 ${isHovered && product.previewVideo ? 'opacity-0' : 'opacity-80'}`} />

        {/* Play Sound Preview overlay */}
        {product.soundUrl && (
          <button
            onClick={handleSoundPlay}
            className={`absolute bottom-3 left-3 z-30 px-3 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-semibold backdrop-blur-md border transition-all ${
              isPlaying
                ? 'bg-orange-500 text-white border-brand-orange shadow-glow-orange scale-105'
                : 'bg-slate-200/80 dark:bg-black/60 border-white/10 text-brand-gold hover:bg-slate-300 dark:hover:bg-black/80'
            }`}
          >
            {isPlaying ? (
              <>
                <VolumeX className="h-3.5 w-3.5 animate-pulse transition-colors duration-300" />
                Stop Sound
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5 transition-colors duration-300" />
                Hear Crackle
              </>
            )}
          </button>
        )}

        {/* Action Overlays */}
        <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-3.5 z-20 ${isHovered && product.previewVideo ? 'bg-transparent backdrop-blur-none' : 'bg-slate-200/80 dark:bg-black/60 backdrop-blur-sm'}`}>
          <button
            onClick={() => onQuickView(product)}
            className="p-3 rounded-full bg-white text-black hover:bg-brand-gold hover:text-black transition-colors shadow-lg"
            title="Quick View"
          >
            <Eye className="h-5 w-5 transition-colors duration-300" />
          </button>
          

        </div>
      </div>

      {/* Description Panel */}
      <div className="p-5 flex-1 flex flex-col justify-between bg-gradient-to-b from-transparent to-black/20 transition-colors duration-300">
        <div>
          {/* Rating — only visible after users submit reviews */}
          <div className="flex items-center gap-1 mb-2 transition-colors duration-300">
            {localCount > 0 ? (
              <>
                <span className="text-brand-gold text-sm transition-colors duration-300">★</span>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 transition-colors duration-300">{localRating.toFixed(1)}</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium transition-colors duration-300">({localCount} review{localCount !== 1 ? 's' : ''})</span>
              </>
            ) : (
              <span className="text-[10px] text-gray-600 italic font-medium transition-colors duration-300">No reviews yet — be the first!</span>
            )}
          </div>

          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 group-hover:text-brand-orange transition-colors line-clamp-1">
            {product.name}
          </h3>
          
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 font-light transition-colors duration-300">
            {product.description}
          </p>

          {/* Effects Tags */}
          <div className="flex flex-wrap gap-1 mt-3.5 transition-colors duration-300">
            {product.effects.slice(0, 2).map((effect, idx) => (
              <span
                key={idx}
                className="text-[9px] font-bold text-brand-cyan bg-brand-cyan/10 border border-brand-cyan/20 px-2 py-0.5 rounded-full transition-colors duration-300"
              >
                ✦ {effect}
              </span>
            ))}
          </div>
        </div>

        {/* Pricing and Cart Add */}
        <div className="mt-5 border-t border-slate-200 dark:border-slate-700 pt-4 flex items-center justify-between transition-colors duration-300">
          <div className="flex flex-col transition-colors duration-300">
            {product.discountPrice ? (
              <div className="flex items-baseline gap-1.5 transition-colors duration-300">
                <span className="font-extrabold text-lg text-orange-500 transition-colors duration-300">
                  ₹{product.discountPrice}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 line-through transition-colors duration-300">
                  ₹{product.price}
                </span>
              </div>
            ) : (
              <span className="font-extrabold text-lg text-slate-900 dark:text-slate-50 transition-colors duration-300">
                ₹{product.price}
              </span>
            )}
            <span className="text-[9px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5 transition-colors duration-300">Incl. 18% GST</span>
            {product.stock > 0 && product.stock <= 20 ? (
              <span className="text-[8px] font-black text-orange-500 bg-orange-500/10 border border-brand-orange/20 px-1.5 py-0.5 rounded mt-1.5 text-center tracking-wider uppercase animate-pulse shrink-0 w-max transition-colors duration-300">
                Only {product.stock} Left!
              </span>
            ) : product.stock > 20 ? (
              <span className="text-[8px] font-black text-green-600 dark:text-green-400 bg-green-500/10 border border-green-500/20 px-1.5 py-0.5 rounded mt-1.5 text-center tracking-wider uppercase shrink-0 w-max transition-colors duration-300">
                In Stock: {product.stock}
              </span>
            ) : null}
          </div>

          {/* Buy Button */}
          {product.stock > 0 ? (
            cartItem ? (
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl p-1 shadow-inner">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (cartItem.qty <= 1) {
                      removeItem(pid);
                    } else {
                      updateQty(pid, cartItem.qty - 1);
                    }
                  }}
                  className="w-7 h-7 flex items-center justify-center bg-white dark:bg-slate-800 hover:bg-orange-500/20 hover:text-brand-orange rounded-lg text-slate-500 dark:text-slate-400 font-bold transition-all shadow-sm"
                >
                  -
                </button>
                <span className="text-[11px] font-extrabold text-slate-900 dark:text-slate-50 w-5 text-center">
                  {cartItem.qty}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (cartItem.qty < product.stock) {
                      updateQty(pid, cartItem.qty + 1);
                    }
                  }}
                  className="w-7 h-7 flex items-center justify-center bg-white dark:bg-slate-800 hover:bg-orange-500/20 hover:text-brand-orange rounded-lg text-slate-500 dark:text-slate-400 font-bold transition-all shadow-sm"
                >
                  +
                </button>
              </div>
            ) : (
              <button
                onClick={handleAddToCart}
                className="bg-orange-500 text-slate-900 dark:text-slate-50 p-2.5 rounded-xl hover:bg-brand-gold hover:text-black transition-colors flex items-center justify-center shadow-glow-orange hover:shadow-glow-gold hover:-translate-y-0.5 duration-300"
              >
                <ShoppingCart className="h-4 w-4 transition-colors duration-300" />
              </button>
            )
          ) : (
            <span className="text-xs font-bold text-red-600 dark:text-red-400 bg-red-500/10 px-2.5 py-1 rounded-lg border border-red-500/20 transition-colors duration-300">
              Sold Out
            </span>
          )}
        </div>

        {/* Rate This Product Button */}
        <button
          onClick={() => setShowRatingModal(true)}
          className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border border-brand-gold/20 bg-brand-gold/5 text-brand-gold hover:bg-brand-gold/15 hover:border-brand-gold/40 transition-all text-[11px] font-bold tracking-wide"
        >
          <Star className="h-3 w-3 transition-colors duration-300" />
          Rate This Product
        </button>
      </div>
    </div>

    {showRatingModal && (
      <RatingModal
        product={product}
        onClose={() => setShowRatingModal(false)}
        onSuccess={(newRating, _newCount) => {
          const totalScore = localRating * localCount + newRating;
          const newTotal = localCount + 1;
          setLocalRating(Math.round((totalScore / newTotal) * 10) / 10);
          setLocalCount(newTotal);
        }}
      />
    )}


    </>
  );
}

