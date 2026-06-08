'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuthStore } from '@sparkfest/shared/store/authStore';
import api from '@sparkfest/shared/services/api';
import { FileText, Printer, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function InvoicePage() {
  const router = useRouter();
  const params = useParams();
  const { isAuthenticated, isLoading, user } = useAuthStore();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/login');
        return;
      }
      fetchOrder();
    }
  }, [isAuthenticated, isLoading, params.id]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      // Fetch all my orders and find the matching one
      const res = await api.get('/orders/my-orders');
      if (res.data.success) {
        const foundOrder = res.data.data.orders.find((o: any) => o._id === params.id);
        if (foundOrder) {
          setOrder(foundOrder);
        }
      }
    } catch (err: any) {
      console.error('Failed to fetch order', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-orange"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-slate-900">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Invoice Not Found</h1>
        <p className="text-slate-500 mb-8">We couldn't find the invoice you are looking for.</p>
        <Link href="/dashboard" className="px-6 py-3 bg-brand-orange text-white rounded-xl font-bold hover:bg-brand-gold transition-colors">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black/90 py-10 px-4 print:bg-white print:py-0 print:px-0">
      
      {/* Non-Printable Action Bar */}
      <div className="max-w-4xl mx-auto mb-6 flex justify-between items-center print:hidden">
        <button 
          onClick={() => {
            if (window.history.length > 2) {
              router.back();
            } else {
              window.close();
              // Fallback if window.close() is blocked
              setTimeout(() => router.push('/dashboard'), 100);
            }
          }} 
          className="flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-gray-400 hover:text-brand-orange transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <button 
          onClick={() => window.print()}
          className="flex items-center gap-2 px-5 py-2.5 bg-brand-orange hover:bg-brand-gold hover:text-black text-white font-bold rounded-xl transition-colors shadow-glow-orange"
        >
          <Printer className="h-4 w-4" /> Print Invoice
        </button>
      </div>

      {/* Printable Invoice Container */}
      <div className="max-w-4xl mx-auto bg-white border border-slate-200 dark:border-none shadow-xl rounded-2xl print:rounded-none print:shadow-none p-8 sm:p-12 print:p-0">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-b-2 border-brand-orange pb-8 mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <FileText className="h-8 w-8 text-brand-orange" />
              INVOICE
            </h1>
            <p className="text-sm text-slate-500 font-mono mt-1">#{order._id}</p>
          </div>
          <div className="text-left sm:text-right">
            <h2 className="text-2xl font-black text-brand-orange uppercase tracking-wider">Sri Velan Crackers</h2>
            <p className="text-sm text-slate-600 mt-1 font-medium">Sivakasi, Tamil Nadu, India</p>
            <p className="text-sm text-slate-600">+91 97900 09021 | +91 97900 09066</p>
          </div>
        </div>

        {/* Customer & Order Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-10">
          <div className="space-y-1">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Billed To</h3>
            <p className="font-bold text-slate-900 text-lg">{user?.name}</p>
            <p className="text-sm text-slate-600">{user?.email}</p>
            <p className="text-sm text-slate-600">+91 {user?.mobileNumber}</p>
            {order.shippingAddress && (
              <div className="mt-2 text-sm text-slate-600">
                <p>{order.shippingAddress.street}</p>
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.zip}</p>
              </div>
            )}
          </div>
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Date Issued</h3>
              <p className="font-bold text-slate-900">{new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
            <div>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Payment Method</h3>
              <p className="font-bold text-slate-900">{order.paymentMethod}</p>
            </div>
            <div>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Status</h3>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                order.isPaid ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
              }`}>
                {order.isPaid ? 'PAID' : 'PENDING PAYMENT'}
              </span>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-10">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-200">
                <th className="py-3 font-black text-slate-900 uppercase text-xs tracking-wider">Item Description</th>
                <th className="py-3 font-black text-slate-900 uppercase text-xs tracking-wider text-center">Qty</th>
                <th className="py-3 font-black text-slate-900 uppercase text-xs tracking-wider text-right">Unit Price</th>
                <th className="py-3 font-black text-slate-900 uppercase text-xs tracking-wider text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.orderItems.map((item: any) => (
                <tr key={item._id} className="text-sm">
                  <td className="py-4 font-bold text-slate-800">{item.name}</td>
                  <td className="py-4 font-medium text-slate-600 text-center">{item.qty}</td>
                  <td className="py-4 font-medium text-slate-600 text-right">₹{item.price.toFixed(2)}</td>
                  <td className="py-4 font-bold text-slate-900 text-right">₹{(item.price * item.qty).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end mb-12">
          <div className="w-full sm:w-1/2 md:w-1/3 space-y-3">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Subtotal</span>
              <span className="font-bold text-slate-900">₹{order.totalPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-600">
              <span>GST (18%)</span>
              <span className="font-bold text-slate-900">Included</span>
            </div>
            <div className="flex justify-between text-sm text-slate-600">
              <span>Shipping</span>
              <span className="font-bold text-green-600">Free</span>
            </div>
            <div className="flex justify-between text-lg border-t-2 border-slate-900 pt-3">
              <span className="font-black text-slate-900 uppercase tracking-widest">Total</span>
              <span className="font-black text-brand-orange">₹{order.totalPrice.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 pt-8 text-center text-sm text-slate-500">
          <p className="font-bold text-slate-900 mb-1">Thank you for your business!</p>
          <p>If you have any questions about this invoice, please contact admin@velan-crackers.com</p>
        </div>

      </div>
    </div>
  );
}
