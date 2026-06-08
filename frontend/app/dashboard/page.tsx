'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@sparkfest/shared/store/authStore';
import { useUIStore } from '@sparkfest/shared/store/uiStore';
import { useCartStore } from '@sparkfest/shared/store/cartStore';
import api from '@sparkfest/shared/services/api';
import { ShoppingBag, MapPin, User, LogOut, Package, RefreshCw, FileText } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout, isLoading } = useAuthStore();
  const { addToast } = useUIStore();
  const { addToCart, setCartOpen } = useCartStore();
  
  const [activeTab, setActiveTab] = useState<'orders' | 'address' | 'profile'>('orders');
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [editAddress, setEditAddress] = useState('');
  const [editDistrict, setEditDistrict] = useState('');
  const [editState, setEditState] = useState('');
  const [editPincode, setEditPincode] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted && !isLoading) {
      if (!isAuthenticated) {
        router.push('/login');
        return;
      }
      fetchOrders();
    }
  }, [isAuthenticated, isLoading, isMounted]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/orders/my-orders');
      if (res.data.success) {
        setOrders(res.data.data.orders);
      }
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Failed to fetch orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEditAddressClick = () => {
    setEditAddress(user?.address || '');
    setEditDistrict(user?.district || '');
    setEditState(user?.state || '');
    setEditPincode(user?.pincode || '');
    setIsEditingAddress(true);
  };

  const handleUpdateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      const res = await api.put('/auth/customer/update', {
        address: editAddress,
        district: editDistrict,
        state: editState,
        pincode: editPincode
      });
      if (res.data.success) {
        addToast('Address updated successfully!', 'success');
        useAuthStore.setState({ user: res.data.data });
        setIsEditingAddress(false);
      }
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Failed to update address', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to cancel this order? This action cannot be undone.')) return;
    try {
      const res = await api.put(`/orders/${orderId}/cancel`);
      if (res.data.success) {
        addToast('Order cancelled successfully', 'success');
        fetchOrders();
      }
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Failed to cancel order', 'error');
    }
  };

  const handleOrderAgain = (orderItems: any[]) => {
    orderItems.forEach(item => {
      // Map back to format cart expects
      const cartItem = {
        id: item.product,
        name: item.name,
        price: item.price,
        image: item.image,
        qty: item.qty
      };
      addToCart(cartItem);
    });
    addToast('Items added to cart successfully!', 'success');
    setCartOpen(true);
    router.push('/checkout');
  };

  if (!isMounted || !isAuthenticated || !user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#05010F] pt-32 pb-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display font-black text-3xl text-slate-900 dark:text-white mb-8">
          My Account
        </h1>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar */}
          <div className="w-full md:w-64 space-y-2">
            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'orders' 
                  ? 'bg-orange-500 text-white shadow-glow-orange' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/5'
              }`}
            >
              <Package className="h-5 w-5" />
              My Orders & Invoices
            </button>
            <button
              onClick={() => setActiveTab('address')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'address' 
                  ? 'bg-orange-500 text-white shadow-glow-orange' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/5'
              }`}
            >
              <MapPin className="h-5 w-5" />
              Saved Address
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'profile' 
                  ? 'bg-orange-500 text-white shadow-glow-orange' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/5'
              }`}
            >
              <User className="h-5 w-5" />
              Account Details
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all mt-4"
            >
              <LogOut className="h-5 w-5" />
              Logout
            </button>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-xl min-h-[500px]">
              
              {/* ORDERS TAB */}
              {activeTab === 'orders' && (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-4">
                    <ShoppingBag className="h-5 w-5 text-brand-orange" />
                    Order History
                  </h2>
                  
                  {loading ? (
                    <div className="animate-pulse space-y-4">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="h-32 bg-slate-100 dark:bg-white/5 rounded-2xl w-full" />
                      ))}
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="text-center py-12">
                      <Package className="h-16 w-16 text-slate-300 dark:text-white/10 mx-auto mb-4" />
                      <p className="text-slate-500 dark:text-gray-400">You haven't placed any orders yet.</p>
                      <Link href="/" className="text-brand-orange hover:underline font-bold mt-2 inline-block">
                        Start Shopping
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((order) => (
                        <div key={order._id} className="border border-slate-200 dark:border-white/10 rounded-2xl p-5 hover:border-brand-orange/50 transition-colors">
                          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
                            <div>
                              <p className="text-xs text-slate-500 dark:text-gray-400">Order ID</p>
                              <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">{order._id}</p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-500 dark:text-gray-400">Date</p>
                              <p className="text-sm font-bold text-slate-900 dark:text-white">{new Date(order.createdAt).toLocaleDateString()}</p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-500 dark:text-gray-400">Total Amount</p>
                              <p className="text-sm font-bold text-brand-gold text-glow-gold">₹{order.totalPrice}</p>
                            </div>
                            <div>
                              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                order.status === 'Delivered' ? 'bg-green-500/10 text-green-500' :
                                order.status === 'Cancelled' ? 'bg-red-500/10 text-red-500' :
                                order.status === 'Processing' ? 'bg-blue-500/10 text-blue-500' :
                                'bg-orange-500/10 text-orange-500'
                              }`}>
                                {order.status}
                              </span>
                            </div>
                          </div>
                          
                          <div className="border-t border-slate-100 dark:border-white/5 pt-4 flex flex-wrap gap-3">
                            <button
                              onClick={() => handleOrderAgain(order.orderItems)}
                              className="flex items-center gap-2 text-xs font-bold bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-brand-orange transition-colors"
                            >
                              <RefreshCw className="h-3 w-3" />
                              Order Again
                            </button>
                            {['Pending', 'Processing'].includes(order.status) && (
                              <button
                                onClick={() => handleCancelOrder(order._id)}
                                className="flex items-center gap-2 text-xs font-bold bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white px-4 py-2 rounded-lg transition-colors"
                              >
                                Cancel Order
                              </button>
                            )}
                            <Link
                              href={`/invoice/${order._id}`}
                              target="_blank"
                              className="flex items-center gap-2 text-xs font-bold bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white px-4 py-2 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
                            >
                              <FileText className="h-3 w-3" />
                              Download Invoice
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ADDRESS TAB */}
              {activeTab === 'address' && (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-4">
                    <MapPin className="h-5 w-5 text-brand-orange" />
                    Saved Address
                  </h2>
                  <div className="bg-slate-50 dark:bg-black/20 p-6 rounded-2xl border border-slate-200 dark:border-white/5">
                    {isEditingAddress ? (
                      <form onSubmit={handleUpdateAddress} className="space-y-4">
                        <div className="space-y-1">
                          <label className="text-xs text-slate-500">Address</label>
                          <input type="text" value={editAddress} onChange={(e) => setEditAddress(e.target.value)} required className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-slate-900 dark:text-white focus:border-brand-orange outline-none transition-colors" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-xs text-slate-500">District</label>
                            <input type="text" value={editDistrict} onChange={(e) => setEditDistrict(e.target.value)} required className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-slate-900 dark:text-white focus:border-brand-orange outline-none transition-colors" />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs text-slate-500">State</label>
                            <input type="text" value={editState} onChange={(e) => setEditState(e.target.value)} required className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-slate-900 dark:text-white focus:border-brand-orange outline-none transition-colors" />
                          </div>
                          <div className="col-span-2 sm:col-span-1 space-y-1">
                            <label className="text-xs text-slate-500">Pincode</label>
                            <input type="text" value={editPincode} onChange={(e) => setEditPincode(e.target.value)} required className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-slate-900 dark:text-white focus:border-brand-orange outline-none transition-colors" />
                          </div>
                        </div>
                        <div className="flex gap-3 pt-2">
                          <button type="submit" disabled={isSaving} className="px-5 py-2.5 bg-orange-500 hover:bg-brand-gold hover:text-black text-white rounded-xl text-sm font-bold shadow-glow-orange disabled:opacity-50 transition-colors">
                            {isSaving ? 'Saving...' : 'Save Changes'}
                          </button>
                          <button type="button" onClick={() => setIsEditingAddress(false)} className="px-5 py-2.5 bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-slate-300 dark:hover:bg-slate-600 rounded-xl text-sm font-bold transition-colors">
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-slate-500 dark:text-gray-400">Full Name</p>
                            <p className="font-bold text-slate-900 dark:text-white">{user.name}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 dark:text-gray-400">Mobile Number</p>
                            <p className="font-bold text-slate-900 dark:text-white">+91 {user.mobileNumber}</p>
                          </div>
                          <div className="col-span-2">
                            <p className="text-xs text-slate-500 dark:text-gray-400">Address</p>
                            <p className="font-bold text-slate-900 dark:text-white">{user.address}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 dark:text-gray-400">District</p>
                            <p className="font-bold text-slate-900 dark:text-white">{user.district}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 dark:text-gray-400">State</p>
                            <p className="font-bold text-slate-900 dark:text-white">{user.state}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 dark:text-gray-400">Pincode</p>
                            <p className="font-bold text-slate-900 dark:text-white">{user.pincode}</p>
                          </div>
                        </div>
                        <button 
                          onClick={handleEditAddressClick}
                          className="mt-6 text-sm font-bold text-brand-orange hover:underline"
                        >
                          Edit Address
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* PROFILE TAB */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-4">
                    <User className="h-5 w-5 text-brand-orange" />
                    Account Details
                  </h2>
                  <div className="space-y-4 max-w-sm">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-gray-400">Name</p>
                      <input 
                        type="text" 
                        value={user.name} 
                        readOnly
                        className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white mt-1 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-gray-400">Mobile Number</p>
                      <input 
                        type="text" 
                        value={user.mobileNumber} 
                        readOnly
                        className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white mt-1 cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
