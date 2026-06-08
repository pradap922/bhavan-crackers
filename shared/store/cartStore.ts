import { create } from 'zustand';

export interface CartItem {
  id: string; // Product id
  name: string;
  price: number;
  discountPrice?: number;
  qty: number;
  image: string;
}

export interface Coupon {
  code: string;
  discountType: 'Percentage' | 'Fixed';
  discountValue: number;
}

interface CartState {
  cartItems: CartItem[];
  wishlist: string[]; // array of product IDs
  recentlyViewed: any[]; // array of product objects
  compareList: any[]; // array of product objects to compare (max 3)
  isCartOpen: boolean;
  coupon: Coupon | null;
  
  // Actions
  addItem: (item: Omit<CartItem, 'qty'>, qty?: number) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clearCart: () => void;
  setCartOpen: (isOpen: boolean) => void;
  applyCoupon: (coupon: Coupon | null) => void;
  
  // Wishlist Actions
  toggleWishlist: (productId: string) => void;
  
  // Recently Viewed Actions
  addToRecentlyViewed: (product: any) => void;
  
  // Compare Actions
  addToCompare: (product: any) => void;
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;
  
  // Calculation Helpers
  getCartTotals: () => {
    subtotal: number;
    gst: number;
    shipping: number;
    discount: number;
    total: number;
  };
}

export const useCartStore = create<CartState>((set, get) => {
  // Load initial state safely from localStorage
  const getInitialCart = () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('sf_cart');
      return stored ? JSON.parse(stored) : [];
    }
    return [];
  };

  const getInitialWishlist = () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('sf_wishlist');
      return stored ? JSON.parse(stored) : [];
    }
    return [];
  };

  const getInitialRecent = () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('sf_recent');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          // Filter out the old hardcoded SEED_PRODUCTS (they had IDs starting with 'prod_')
          const filtered = parsed.filter((p: any) => !(p.id && p.id.startsWith('prod_')));
          if (filtered.length !== parsed.length) {
             localStorage.setItem('sf_recent', JSON.stringify(filtered));
          }
          return filtered;
        } catch(e) {
          return [];
        }
      }
    }
    return [];
  };

  return {
    cartItems: getInitialCart(),
    wishlist: getInitialWishlist(),
    recentlyViewed: getInitialRecent(),
    compareList: [],
    isCartOpen: false,
    coupon: null,

    addItem: (item, qty = 1) => {
      const currentItems = get().cartItems;
      const existingItem = currentItems.find((i) => i.id === item.id);
      let updatedItems;

      if (existingItem) {
        updatedItems = currentItems.map((i) =>
          i.id === item.id ? { ...i, qty: i.qty + qty } : i
        );
      } else {
        updatedItems = [...currentItems, { ...item, qty }];
      }

      localStorage.setItem('sf_cart', JSON.stringify(updatedItems));
      set({ cartItems: updatedItems }); // Removed isCartOpen: true to keep cart closed on add
    },

    removeItem: (id) => {
      const updatedItems = get().cartItems.filter((item) => item.id !== id);
      localStorage.setItem('sf_cart', JSON.stringify(updatedItems));
      set({ cartItems: updatedItems });
    },

    updateQty: (id, qty) => {
      const updatedItems = get().cartItems.map((item) =>
        item.id === id ? { ...item, qty: Math.max(1, qty) } : item
      );
      localStorage.setItem('sf_cart', JSON.stringify(updatedItems));
      set({ cartItems: updatedItems });
    },

    clearCart: () => {
      localStorage.removeItem('sf_cart');
      set({ cartItems: [], coupon: null });
    },

    setCartOpen: (isOpen) => set({ isCartOpen: isOpen }),
    
    applyCoupon: (coupon) => set({ coupon }),

    toggleWishlist: (productId) => {
      const currentWishlist = get().wishlist;
      const isFavorited = currentWishlist.includes(productId);
      const updatedWishlist = isFavorited
        ? currentWishlist.filter((id) => id !== productId)
        : [...currentWishlist, productId];
      
      localStorage.setItem('sf_wishlist', JSON.stringify(updatedWishlist));
      set({ wishlist: updatedWishlist });
    },

    addToRecentlyViewed: (product) => {
      if (!product) return;
      const currentRecent = get().recentlyViewed;
      const filtered = currentRecent.filter((p) => p.id !== product.id && p._id !== product._id);
      const updatedRecent = [product, ...filtered].slice(0, 5); // Keep last 5 items
      localStorage.setItem('sf_recent', JSON.stringify(updatedRecent));
      set({ recentlyViewed: updatedRecent });
    },

    addToCompare: (product) => {
      const currentCompare = get().compareList;
      // Resolve the actual product ID — never compare undefined fields directly
      const incomingId = product._id || product.id;
      if (!incomingId) return; // safety guard
      if (currentCompare.find((p) => (p._id || p.id) === incomingId)) return;
      if (currentCompare.length >= 3) {
        // Shift oldest out to enforce max 3 items
        set({ compareList: [...currentCompare.slice(1), product] });
      } else {
        set({ compareList: [...currentCompare, product] });
      }
    },

    removeFromCompare: (productId) => {
      set({ compareList: get().compareList.filter((p) => (p._id || p.id) !== productId) });
    },

    clearCompare: () => set({ compareList: [] }),

    getCartTotals: () => {
      const items = get().cartItems;
      const coupon = get().coupon;

      const subtotal = items.reduce((sum, item) => {
        const itemPrice = item.discountPrice || item.price;
        return sum + itemPrice * item.qty;
      }, 0);

      // standard 18% GST calculation
      const gst = subtotal * 0.18;

      let discount = 0;
      if (coupon) {
        if (coupon.discountType === 'Percentage') {
          discount = subtotal * (coupon.discountValue / 100);
        } else {
          discount = coupon.discountValue;
        }
      }

      // Free shipping above 1500, otherwise 150
      const shipping = subtotal > 1500 || subtotal === 0 ? 0 : 150;

      const total = subtotal + gst + shipping - discount;

      return {
        subtotal: Math.round(subtotal * 100) / 100,
        gst: Math.round(gst * 100) / 100,
        shipping,
        discount: Math.round(discount * 100) / 100,
        total: Math.max(0, Math.round(total * 100) / 100),
      };
    },
  };
});
