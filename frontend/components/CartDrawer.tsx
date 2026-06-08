'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { X, Trash2, Plus, Minus, ShoppingBag, Percent, ArrowRight } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useCartStore } from '@sparkfest/shared/store/cartStore';
import { useAuthStore } from '@sparkfest/shared/store/authStore';
import { useUIStore } from '@sparkfest/shared/store/uiStore';
import api from '@sparkfest/shared/services/api';

export default function CartDrawer() {
  const { isCartOpen, setCartOpen, cartItems, removeItem, updateQty, coupon, applyCoupon, getCartTotals } = useCartStore();
  const { user } = useAuthStore();
  const { addToast } = useUIStore();
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const totals = getCartTotals();
  const totalItems = cartItems.reduce((acc, item) => acc + item.qty, 0);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode) return;

    setCouponError('');
    setCouponSuccess('');
    setIsValidating(true);

    try {
      const response = await api.post('/coupons/validate', {
        code: couponCode,
        orderAmount: totals.subtotal
      });

      if (response.data.success) {
        applyCoupon(response.data.coupon);
        setCouponSuccess(response.data.message);
        setCouponCode('');
      }
    } catch (err: any) {
      applyCoupon(null);
      setCouponError(err.response?.data?.message || 'Invalid coupon code');
    } finally {
      setIsValidating(false);
    }
  };

  const handleRemoveCoupon = () => {
    applyCoupon(null);
    setCouponSuccess('');
    setCouponError('');
  };

  if (!isCartOpen) return null;
  if (pathname.includes('/invoice')) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden transition-colors duration-300">
      {/* Backdrop overlay */}
      <div
        className="absolute inset-0 bg-slate-200/80 dark:bg-black/60 backdrop-blur-sm transition-opacity transition-colors duration-300"
        onClick={() => setCartOpen(false)}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10 transition-colors duration-300">
        <div className="w-screen max-w-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-l border-slate-200 dark:border-slate-700 flex flex-col bg-white dark:bg-[#05010F]/95 shadow-2xl transition-colors duration-300">
          {/* Header */}
          <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between transition-colors duration-300">
            <div className="flex items-center gap-2 transition-colors duration-300">
              <ShoppingBag className="h-5 w-5 text-orange-500 transition-colors duration-300" />
              <h2 className="font-display font-extrabold text-xl text-slate-900 dark:text-slate-50 transition-colors duration-300">Your Cracker Cart</h2>
              <span className="bg-orange-500/10 border border-brand-orange/20 text-orange-500 text-xs font-bold px-2 py-0.5 rounded-full transition-colors duration-300">
                {totalItems} items
              </span>
            </div>
            <button
              onClick={() => setCartOpen(false)}
              className="p-1 rounded-lg hover:bg-white/5 text-slate-500 dark:text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-6 w-6 transition-colors duration-300" />
            </button>
          </div>

          {/* Items Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 transition-colors duration-300">
            {cartItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 transition-colors duration-300">
                <div className="bg-orange-500/5 border border-brand-orange/10 p-5 rounded-full text-orange-500 animate-pulse-slow transition-colors duration-300">
                  <ShoppingBag className="h-10 w-10 transition-colors duration-300" />
                </div>
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 transition-colors duration-300">Your cart is empty</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs transition-colors duration-300">
                  Fill your festival with light! Explore our premium sparklers, volcanic flower pots, and comets.
                </p>
                <button
                  onClick={() => setCartOpen(false)}
                  className="mt-2 text-sm font-semibold px-5 py-2.5 rounded-full bg-orange-500 text-slate-900 dark:text-slate-50 hover:bg-orange-500/90 transition-all shadow-glow-orange"
                >
                  Browse Products
                </button>
              </div>
            ) : (
              cartItems.map((item) => {
                const itemPrice = item.discountPrice || item.price;
                return (
                  <div
                    key={item.id}
                    className="flex gap-4 p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-white/10 transition-colors"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image || 'https://placehold.co/600x400/222222/ff6200.png?text=VELAN+CRACKERS'}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-lg bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 transition-colors duration-300"
                    />
                    
                    <div className="flex-1 flex flex-col justify-between transition-colors duration-300">
                      <div>
                        <div className="flex justify-between items-start transition-colors duration-300">
                          <h4 className="font-bold text-sm text-slate-900 dark:text-slate-50 line-clamp-1 pr-2 transition-colors duration-300">{item.name}</h4>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="text-slate-500 dark:text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="h-4 w-4 transition-colors duration-300" />
                          </button>
                        </div>
                        <span className="text-xs text-orange-500 font-extrabold mt-1 block transition-colors duration-300">
                          ₹{itemPrice} <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal transition-colors duration-300">each</span>
                        </span>
                      </div>

                      <div className="flex justify-between items-center mt-2 transition-colors duration-300">
                        {/* Quantity controls */}
                        <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-slate-50 dark:bg-black/20 transition-colors duration-300">
                          <button
                            onClick={() => updateQty(item.id, item.qty - 1)}
                            className="p-1 text-slate-500 dark:text-slate-400 hover:text-white hover:bg-white/5 transition-colors duration-300"
                          >
                            <Minus className="h-3 w-3 transition-colors duration-300" />
                          </button>
                          <span className="px-3 text-xs font-bold text-slate-900 dark:text-slate-50 transition-colors duration-300">{item.qty}</span>
                          <button
                            onClick={() => updateQty(item.id, item.qty + 1)}
                            className="p-1 text-slate-500 dark:text-slate-400 hover:text-white hover:bg-white/5 transition-colors duration-300"
                          >
                            <Plus className="h-3 w-3 transition-colors duration-300" />
                          </button>
                        </div>

                        {/* Total item cost */}
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-50 transition-colors duration-300">
                          ₹{itemPrice * item.qty}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer - Totals and Checkout */}
          {cartItems.length > 0 && (
            <div className="p-6 border-t border-slate-200 dark:border-slate-700 bg-gradient-to-t from-black/40 to-transparent space-y-4 transition-colors duration-300">
              {/* Coupon Form */}
              {coupon ? (
                <div className="flex items-center justify-between bg-green-500/10 border border-green-500/20 px-3.5 py-2 rounded-xl text-white transition-colors duration-300">
                  <div className="flex items-center gap-2 transition-colors duration-300">
                    <Percent className="h-4 w-4 text-green-400 transition-colors duration-300" />
                    <div>
                      <span className="text-xs font-bold text-green-400 uppercase transition-colors duration-300">{coupon.code} applied!</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block transition-colors duration-300">
                        Saved {coupon.discountType === 'Percentage' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={handleRemoveCoupon}
                    className="text-xs text-slate-500 dark:text-slate-400 hover:text-white underline transition-colors duration-300"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2 transition-colors duration-300">
                  <div className="relative flex-1 transition-colors duration-300">
                    <input
                      type="text"
                      placeholder="Enter FESTIVE20 or BUSTER50"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="w-full text-xs bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-slate-50 placeholder-gray-500 focus:outline-none focus:border-brand-orange transition-colors duration-300"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isValidating || !couponCode}
                    className="text-xs font-bold bg-orange-500 hover:bg-brand-gold hover:text-black text-slate-900 dark:text-slate-50 px-4 py-2.5 rounded-xl transition-all disabled:opacity-50"
                  >
                    {isValidating ? 'Checking...' : 'Apply'}
                  </button>
                </form>
              )}
              {couponError && <p className="text-[10px] text-red-500 font-medium px-1 transition-colors duration-300">{couponError}</p>}
              {couponSuccess && <p className="text-[10px] text-green-400 font-medium px-1 transition-colors duration-300">{couponSuccess}</p>}

              {/* Price Details */}
              <div className="space-y-2 border-t border-b border-slate-200 dark:border-slate-700 py-3 transition-colors duration-300">
                <div className="flex justify-between text-xs text-slate-700 dark:text-slate-300 font-bold transition-colors duration-300">
                  <span>Items Price</span>
                  <span>₹{totals.subtotal}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-700 dark:text-slate-300 font-bold transition-colors duration-300">
                  <span>GST (18%)</span>
                  <span>₹{totals.gst}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-700 dark:text-slate-300 font-bold transition-colors duration-300">
                  <span>Delivery Charges</span>
                  <span>{totals.shipping === 0 ? <span className="text-green-500 font-bold transition-colors duration-300">FREE</span> : `₹${totals.shipping}`}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-xs text-green-600 dark:text-green-400 font-bold transition-colors duration-300">
                    <span>Discount</span>
                    <span>-₹{totals.discount}</span>
                  </div>
                )}
                {totals.shipping > 0 && (
                  <p className="text-[9px] text-brand-gold font-medium text-right transition-colors duration-300">
                    Add ₹{Math.max(0, 1500 - totals.subtotal)} more to unlock FREE Delivery!
                  </p>
                )}
              </div>

              {/* Grand Total */}
              <div className="flex justify-between items-baseline pt-1 transition-colors duration-300">
                <span className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 transition-colors duration-300">Grand Total</span>
                <span className="font-display font-extrabold text-2xl text-brand-orange text-glow-orange transition-colors duration-300">
                  ₹{totals.total}
                </span>
              </div>

              {/* Checkout CTA */}
              <button
                onClick={() => {
                  if (user && user.state) {
                    const stateLower = user.state.toLowerCase();
                    const isTN = stateLower === 'tamil nadu' || stateLower === 'tamilnadu' || stateLower === 'tn';
                    if (isTN && totals.total < 3000) {
                      addToast('Tamil Nadu customers require a minimum purchase of ₹3,000.', 'error');
                      return;
                    }
                    if (!isTN && totals.total < 5000) {
                      addToast('Other state customers require a minimum purchase of ₹5,000.', 'error');
                      return;
                    }
                  } else {
                    if (totals.total < 3000) {
                      addToast('Minimum purchase is ₹3,000.', 'error');
                      return;
                    }
                  }
                  setCartOpen(false);
                  router.push('/checkout');
                }}
                className="w-full flex items-center justify-center gap-2 font-display font-extrabold text-sm py-3.5 bg-orange-500 text-slate-900 dark:text-slate-50 rounded-xl hover:bg-brand-gold hover:text-black transition-all shadow-glow-orange hover:-translate-y-0.5 duration-300"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4 transition-colors duration-300" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
