'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Truck, CreditCard, Sparkles, MapPin, CheckCircle, ArrowRight, ArrowLeft, Loader2, XCircle } from 'lucide-react';
import { useCartStore } from '@sparkfest/shared/store/cartStore';
import { useAuthStore } from '@sparkfest/shared/store/authStore';
import { useUIStore } from '@sparkfest/shared/store/uiStore';
import { paymentService } from '@sparkfest/shared/services/api/paymentService';

export default function CheckoutPage() {
  const { cartItems, getCartTotals, coupon, clearCart, setCartOpen } = useCartStore();
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const { addToast } = useUIStore();
  const router = useRouter();

  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentState, setPaymentState] = useState<'idle' | 'processing' | 'success' | 'failed'>('idle');
  const [failureReason, setFailureReason] = useState('');
  const [activeOrderId, setActiveOrderId] = useState('');
  const [mockRazorpayId, setMockRazorpayId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Razorpay' | 'COD' | 'UPI'>('Razorpay');

  const totals = getCartTotals();

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted && !isLoading && !isAuthenticated) {
      addToast('Please login to proceed to checkout', 'info');
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, isMounted, router, addToast]);

  useEffect(() => {
    if (cartItems.length === 0 && paymentState !== 'success') {
      router.push('/');
    }
  }, [cartItems, paymentState, router]);

  useEffect(() => {
    if (user) {
      setStreet(user.address || '');
      setCity(user.district || '');
      setState(user.state || '');
      setZip(user.pincode || '');
    }
  }, [user]);

  // Load Razorpay Script securely
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleInitializePayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!street || !city || !state || !zip) {
      addToast('Please fill out your complete shipping address', 'error');
      return;
    }

    const stateLower = state.toLowerCase();
    const isTN = stateLower === 'tamil nadu' || stateLower === 'tamilnadu' || stateLower === 'tn';
    
    if (isTN && totals.total < 3000) {
      addToast('Tamil Nadu customers require a minimum purchase of ₹3,000.', 'error');
      return;
    }
    
    if (!isTN && totals.total < 5000) {
      addToast('Other state customers require a minimum purchase of ₹5,000.', 'error');
      return;
    }

    setIsSubmitting(true);
    setPaymentState('processing');

    try {
      const orderItemsPayload = cartItems.map(item => ({
        product: item.id,
        name: item.name,
        qty: item.qty,
        price: item.price,
        image: item.image || '/placeholder-image.png'
      }));

      // Call API Service
      const response = await paymentService.createOrder({
        orderItems: orderItemsPayload,
        shippingAddress: { street, city, state, zip },
        couponCode: coupon?.code || undefined,
        paymentMethod
      });

      if (response.success) {
        const orderId = response.data.order._id || response.data.order.id;
        setActiveOrderId(orderId);
        
        if (paymentMethod === 'COD') {
          setPaymentState('success');
          clearCart();
          addToast('Cash on Delivery Order Placed Successfully! 📦', 'success');
        } else {
          // Razorpay integration
          setMockRazorpayId(response.data.razorpayOrder.id);
          const isScriptLoaded = await loadRazorpayScript();
          
          if (!isScriptLoaded) {
            throw new Error('Razorpay SDK failed to load. Are you offline?');
          }

          const options = {
            key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_mock_key', 
            amount: response.data.razorpayOrder.amount,
            currency: response.data.razorpayOrder.currency,
            name: "SRI VELAN CRACKERS Ltd.",
            description: "Premium Fireworks Purchase",
            order_id: response.data.razorpayOrder.id,
            handler: async function (paymentResponse: any) {
              setPaymentState('processing');
              try {
                // Server-side verification
                const verification = await paymentService.verifyPayment(
                  orderId,
                  paymentResponse.razorpay_payment_id,
                  paymentResponse.razorpay_signature
                );
                
                if (verification.success) {
                  setPaymentState('success');
                  clearCart();
                  addToast('Payment verified successfully! 🎉', 'success');
                }
              } catch (verifyErr: any) {
                setPaymentState('failed');
                setFailureReason(verifyErr.response?.data?.message || 'Server-side payment verification failed.');
              }
            },
            prefill: {
              name: user?.name || '',
              email: user?.email || '',
              contact: user?.phone || ''
            },
            theme: {
              color: "#ff6200"
            },
            modal: {
              ondismiss: function() {
                setIsSubmitting(false);
                setPaymentState('idle');
                addToast('Payment cancelled.', 'info');
              }
            }
          };

          const rzp = new (window as any).Razorpay(options);
          
          rzp.on('payment.failed', function (response: any) {
            setPaymentState('failed');
            setFailureReason(response.error.description);
            setIsSubmitting(false);
          });

          rzp.open();
        }
      }
    } catch (err: any) {
      setPaymentState('failed');
      setFailureReason(err.response?.data?.message || err.message || 'Failed to place order. Try again.');
      setIsSubmitting(false);
    }
  };

  if (paymentState === 'success') {
    return (
      <div className="min-h-screen pt-32 pb-12 bg-slate-50 dark:bg-black/90 transition-colors duration-300">
        <div className="max-w-md mx-auto px-4 py-16 text-center space-y-6 transition-colors duration-300">
          <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-brand-orange/30 p-8 rounded-3xl shadow-2xl relative space-y-6 animate-fade-in-up transition-colors duration-300">
          <div className="bg-orange-500/10 border border-brand-orange/20 p-5 rounded-full text-orange-500 w-fit mx-auto shadow-glow-orange animate-bounce-slow transition-colors duration-300">
            <CheckCircle className="h-12 w-12 transition-colors duration-300" />
          </div>
          
          <h2 className="font-display font-black text-3xl text-slate-900 dark:text-slate-50 transition-colors duration-300">Payment Verified!</h2>
          
          <p className="text-sm text-slate-500 dark:text-slate-400 font-light leading-relaxed transition-colors duration-300">
            Your transaction was securely verified. We are assembling your compliance safety crate in Sivakasi. Tracking details will be dispatched via SMS.
          </p>

          <div className="border-t border-b border-slate-200 dark:border-slate-700 py-4 text-left text-xs text-slate-500 dark:text-slate-400 space-y-2 transition-colors duration-300">
            <div className="flex justify-between transition-colors duration-300">
              <span>Order ID:</span>
              <span className="font-bold text-slate-900 dark:text-slate-50 font-mono transition-colors duration-300">{activeOrderId}</span>
            </div>
            {paymentMethod !== 'COD' && (
              <div className="flex justify-between transition-colors duration-300">
                <span>Payment Ref:</span>
                <span className="font-bold text-slate-900 dark:text-slate-50 font-mono transition-colors duration-300">{mockRazorpayId}</span>
              </div>
            )}
            <div className="flex justify-between transition-colors duration-300">
              <span>Delivery Charges:</span>
              <span className="text-green-400 font-semibold transition-colors duration-300">FREE Express Shipping</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 transition-colors duration-300">
            <button
              onClick={() => router.push('/dashboard')}
              className="w-full py-3 bg-orange-500 hover:bg-brand-gold hover:text-black transition-all rounded-xl text-slate-900 dark:text-slate-50 font-extrabold text-xs shadow-glow-orange"
            >
              Track Orders
            </button>
            <button
              onClick={() => router.push('/')}
              className="w-full py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 hover:border-white/20 transition-all rounded-xl text-slate-900 dark:text-slate-50 font-semibold text-xs"
            >
              Back to Home
            </button>
          </div>
        </div>
        </div>
      </div>
    );
  }

  if (paymentState === 'failed') {
    return (
      <div className="min-h-screen pt-32 pb-12 bg-slate-50 dark:bg-black/90 transition-colors duration-300">
        <div className="max-w-md mx-auto px-4 py-16 text-center space-y-6 transition-colors duration-300">
          <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-red-500/30 p-8 rounded-3xl shadow-2xl relative space-y-6 animate-fade-in-up transition-colors duration-300">
          <div className="bg-red-500/10 border border-red-500/20 p-5 rounded-full text-red-500 w-fit mx-auto shadow-glow-red text-white transition-colors duration-300">
            <XCircle className="h-12 w-12 transition-colors duration-300" />
          </div>
          <h2 className="font-display font-black text-3xl text-slate-900 dark:text-slate-50 transition-colors duration-300">Payment Failed</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-light leading-relaxed transition-colors duration-300">
            {failureReason || "We couldn't securely process your payment. Your account has not been charged."}
          </p>
          <div className="flex flex-col gap-3 transition-colors duration-300">
            <button
              onClick={() => { setPaymentState('idle'); setIsSubmitting(false); }}
              className="w-full py-3 bg-white hover:bg-gray-200 transition-all rounded-xl text-black font-extrabold text-xs"
            >
              Retry Payment
            </button>
          </div>
        </div>
        </div>
      </div>
    );
  }

  if (!isMounted) return null;

  return (
    <div className="min-h-screen pt-28 pb-12 bg-transparent transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative transition-colors duration-300">
        {/* Loading Overlay */}
      {paymentState === 'processing' && (
        <div className="absolute inset-0 z-50 bg-[#0b0914]/80 backdrop-blur-sm rounded-3xl flex items-center justify-center transition-colors duration-300">
          <div className="text-center space-y-4 transition-colors duration-300">
            <Loader2 className="w-12 h-12 text-orange-500 animate-spin mx-auto transition-colors duration-300" />
            <p className="text-orange-500 font-bold text-sm tracking-widest animate-pulse transition-colors duration-300">SECURING TRANSACTION...</p>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-6 transition-colors duration-300">
        <h1 className="font-display font-black text-3xl flex items-center gap-2 transition-colors duration-300">
          Secure Checkout <ShieldCheck className="w-6 h-6 text-green-400 transition-colors duration-300" />
        </h1>
        <button
          onClick={() => {
            router.push('/');
            setCartOpen(true);
          }}
          className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-brand-orange flex items-center gap-1.5 transition-colors duration-300"
        >
          <ArrowLeft className="h-4 w-4 transition-colors duration-300" />
          Back to Cart
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 transition-colors duration-300">
        <div className="flex-1 space-y-8 transition-colors duration-300">
          <form onSubmit={handleInitializePayment} className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl transition-colors duration-300">
            <h3 className="font-display font-extrabold text-lg text-slate-900 dark:text-slate-50 flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-4 transition-colors duration-300">
              <MapPin className="h-5 w-5 text-orange-500 transition-colors duration-300" />
              Shipping Address
            </h3>

            <div className="space-y-4 transition-colors duration-300">
              <div className="space-y-1.5 transition-colors duration-300">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 transition-colors duration-300">Street Address</label>
                <input
                  type="text"
                  placeholder="45 Spark Street, Koramangala"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full text-xs bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-slate-900 dark:text-slate-50 placeholder-gray-500 focus:outline-none focus:border-brand-orange transition-colors"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 transition-colors duration-300">
                <div className="space-y-1.5 transition-colors duration-300">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 transition-colors duration-300">City</label>
                  <input
                    type="text"
                    placeholder="Bangalore"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full text-xs bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-slate-900 dark:text-slate-50 placeholder-gray-500 focus:outline-none focus:border-brand-orange transition-colors"
                    required
                  />
                </div>

                <div className="space-y-1.5 transition-colors duration-300">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 transition-colors duration-300">State</label>
                  <input
                    type="text"
                    placeholder="Karnataka"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full text-xs bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-slate-900 dark:text-slate-50 placeholder-gray-500 focus:outline-none focus:border-brand-orange transition-colors"
                    required
                  />
                </div>

                <div className="space-y-1.5 transition-colors duration-300">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 transition-colors duration-300">Zip / Postal Code</label>
                  <input
                    type="text"
                    placeholder="560001"
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    className="w-full text-xs bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-slate-900 dark:text-slate-50 placeholder-gray-500 focus:outline-none focus:border-brand-orange transition-colors"
                    required
                  />
                </div>
              </div>
            </div>

            <h3 className="font-display font-extrabold text-lg text-slate-900 dark:text-slate-50 flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pt-4 pb-4 transition-colors duration-300">
              <CreditCard className="h-5 w-5 text-brand-gold transition-colors duration-300" />
              Secure Payment Options
            </h3>

            <div className="space-y-3 transition-colors duration-300">
              <div
                onClick={() => setPaymentMethod('Razorpay')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between group ${
                  paymentMethod === 'Razorpay'
                    ? 'border-brand-orange bg-orange-500/5 shadow-glow-orange/5'
                    : 'border-white/5 bg-slate-50 dark:bg-black/20 hover:border-white/10'
                }`}
              >
                <div className="flex items-center gap-3 text-left transition-colors duration-300">
                  <div className={`p-2 rounded-xl transition-colors ${
                    paymentMethod === 'Razorpay' ? 'bg-orange-500 text-white' : 'bg-white/5 text-gray-400 group-hover:text-white'
                  }`}>
                    <Sparkles className="h-5 w-5 transition-colors duration-300" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-slate-900 dark:text-slate-50 block transition-colors duration-300">Razorpay Secure Gateway</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-light block mt-0.5 transition-colors duration-300">UPI, NetBanking, Credit/Debit cards</span>
                  </div>
                </div>
                <span className="bg-brand-gold text-black text-[9px] font-black px-2.5 py-0.5 rounded-full shadow-glow-gold shrink-0 transition-colors duration-300">
                  RECOMMENDED
                </span>
              </div>

              <div
                onClick={() => setPaymentMethod('COD')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between group ${
                  paymentMethod === 'COD'
                    ? 'border-green-500 bg-green-500/5 shadow-glow-green/5'
                    : 'border-white/5 bg-slate-50 dark:bg-black/20 hover:border-white/10'
                }`}
              >
                <div className="flex items-center gap-3 text-left transition-colors duration-300">
                  <div className={`p-2 rounded-xl transition-colors ${
                    paymentMethod === 'COD' ? 'bg-green-500 text-white' : 'bg-white/5 text-gray-400 group-hover:text-white'
                  }`}>
                    <Truck className="h-5 w-5 transition-colors duration-300" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-slate-900 dark:text-slate-50 block transition-colors duration-300">Cash on Delivery (COD)</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-light block mt-0.5 transition-colors duration-300">Pay inside cash upon physical package delivery</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 font-display font-extrabold text-sm py-4 bg-orange-500 text-slate-900 dark:text-slate-50 rounded-xl hover:bg-brand-gold hover:text-black transition-all shadow-glow-orange disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {paymentMethod === 'COD' ? 'Confirm COD Order' : `Pay ₹${totals.total} Securely`}
              <ArrowRight className="h-4 w-4 transition-colors duration-300" />
            </button>
            <p className="text-center text-[10px] text-slate-500 dark:text-slate-400 font-medium transition-colors duration-300">
              🔒 Payments are processed using AES-256 bank-level encryption.
            </p>
          </form>
        </div>

        <div className="lg:w-96 space-y-6 transition-colors duration-300">
          <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-6 shadow-2xl space-y-6 transition-colors duration-300">
            <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-700 pb-3 transition-colors duration-300">
              Order Summary ({cartItems.length} items)
            </h3>

            <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1 transition-colors duration-300">
              {cartItems.map((item) => {
                const itemPrice = item.discountPrice || item.price;
                return (
                  <div key={item.id} className="flex gap-3 text-xs items-center justify-between transition-colors duration-300">
                    <div className="flex gap-2.5 items-center overflow-hidden transition-colors duration-300">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-10 h-10 object-cover rounded-lg bg-slate-100 dark:bg-black/40 transition-colors duration-300"
                      />
                      <div className="overflow-hidden transition-colors duration-300">
                        <span className="font-bold text-slate-900 dark:text-slate-50 block truncate transition-colors duration-300">{item.name}</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 transition-colors duration-300">Qty: {item.qty}</span>
                      </div>
                    </div>
                    <span className="font-bold text-slate-900 dark:text-slate-50 shrink-0 transition-colors duration-300">₹{itemPrice * item.qty}</span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 border-t border-b border-slate-200 dark:border-slate-700 py-4 transition-colors duration-300">
              <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 transition-colors duration-300">
                <span>Items Cost</span>
                <span>₹{totals.subtotal}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 transition-colors duration-300">
                <span>GST (18%)</span>
                <span>₹{totals.gst}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 transition-colors duration-300">
                <span>Express Shipping</span>
                <span>{totals.shipping === 0 ? <span className="text-green-400 font-bold transition-colors duration-300">FREE</span> : `₹${totals.shipping}`}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-xs text-green-400 transition-colors duration-300">
                  <span>Coupon Applied</span>
                  <span>-₹{totals.discount}</span>
                </div>
              )}
            </div>

            <div className="flex justify-between items-baseline pt-2 transition-colors duration-300">
              <span className="font-display font-extrabold text-sm text-slate-900 dark:text-slate-50 transition-colors duration-300">Grand Total</span>
              <span className="font-display font-extrabold text-xl text-brand-gold text-glow-gold transition-colors duration-300">
                ₹{totals.total}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
}
