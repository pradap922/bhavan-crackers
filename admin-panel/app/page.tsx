'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, LayoutDashboard, ShoppingBag, PlusCircle, CreditCard, Tag, 
  Trash2, Edit, AlertTriangle, Users, TrendingUp, CheckCircle, Package, Truck, 
  Settings, ChevronLeft, ChevronRight, BarChart3, Search, Calendar, Lock, Mail, Eye, EyeOff, X, ArrowLeft,
  Volume2, ShieldAlert, Award, AlertCircle, Sparkles, Check, Play, Ban, RefreshCw, Download, FileSpreadsheet, Layers, Gift
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import { useAuthStore } from '@sparkfest/shared/store/authStore';
import { useUIStore } from '@sparkfest/shared/store/uiStore';
import api from '@sparkfest/shared/services/api';
import NotificationBell from '../components/NotificationBell';

const COLORS = ['#ff6200', '#d4af37', '#8b5cf6', '#06b6d4', '#f43f5e', '#10b981'];

export default function AdminPage() {
  const { user, token, isAuthenticated, login, logout } = useAuthStore();
  const { addToast } = useUIStore();
  const router = useRouter();

  // SSR Safe Hydration Guard
  const [isMounted, setIsMounted] = useState(false);
  
  // Dashboard states
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeMenu, setActiveMenu] = useState<'dashboard' | 'products' | 'orders' | 'inventory' | 'customers' | 'coupons' | 'categories' | 'offers' | 'analytics' | 'exports' | 'settings'>('dashboard');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Database Data sets
  const [analytics, setAnalytics] = useState<any>({
    totalRevenue: 0,
    totalSalesCount: 0,
    customerCount: 0,
    lowStockCount: 0,
    recentOrders: [],
    monthlySales: [],
    categoryDistribution: []
  });
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Notification Tracking State
  const [viewedOrdersCount, setViewedOrdersCountState] = useState(0);
  const [viewedCustomersCount, setViewedCustomersCountState] = useState(0);
  const [viewedLowStockCount, setViewedLowStockCountState] = useState(0);

  const setViewedOrdersCount = (val: number) => {
    setViewedOrdersCountState(val);
    if (typeof window !== 'undefined') localStorage.setItem('sf_viewedOrdersCount', val.toString());
  };
  const setViewedCustomersCount = (val: number) => {
    setViewedCustomersCountState(val);
    if (typeof window !== 'undefined') localStorage.setItem('sf_viewedCustomersCount', val.toString());
  };
  const setViewedLowStockCount = (val: number) => {
    setViewedLowStockCountState(val);
    if (typeof window !== 'undefined') localStorage.setItem('sf_viewedLowStockCount', val.toString());
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedOrders = localStorage.getItem('sf_viewedOrdersCount');
      if (storedOrders) setViewedOrdersCountState(parseInt(storedOrders, 10));

      const storedCustomers = localStorage.getItem('sf_viewedCustomersCount');
      if (storedCustomers) setViewedCustomersCountState(parseInt(storedCustomers, 10));

      const storedLowStock = localStorage.getItem('sf_viewedLowStockCount');
      if (storedLowStock) setViewedLowStockCountState(parseInt(storedLowStock, 10));
    }
  }, []);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');

  // Login Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Category & Offer Editing State
  const [editingCategory, setEditingCategory] = useState<any | null>(null);
  const [categoryImageBase64, setCategoryImageBase64] = useState<string>('');
  const [editingOffer, setEditingOffer] = useState<any | null>(null);
  const [promotionalOffers, setPromotionalOffers] = useState<any[]>([]);

  // Product CRUD Modal/Form State
  const [prodFormOpen, setProdFormOpen] = useState(false);
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  
  // Product Fields
  const [prodTitle, setProdTitle] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodDescription, setProdDescription] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodSubCategories, setProdSubCategories] = useState<string[]>([]);
  const [prodStock, setProdStock] = useState('50');
  const [prodPrice, setProdPrice] = useState('499');
  const [prodOfferPrice, setProdOfferPrice] = useState('299');
  const [prodImages, setProdImages] = useState<string[]>([]);
  const [prodPreviewVideo, setProdPreviewVideo] = useState('');
  const [prodThumbnail, setProdThumbnail] = useState('');
  const [prodSafetyInstructions, setProdSafetyInstructions] = useState('Keep 5 meters distance. Light with an incense stick outdoors.');
  const [prodLowSmokeLabel, setProdLowSmokeLabel] = useState(true);
  const [prodSoundLevel, setProdSoundLevel] = useState('60dB');
  const [prodFeaturedFlag, setProdFeaturedFlag] = useState(false);
  
  // Upload Mock system state
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Coupon Creation Form State
  const [coupCode, setCoupCode] = useState('');
  const [coupType, setCoupType] = useState('Percentage');
  const [coupValue, setCoupValue] = useState('20');
  const [coupMinOrder, setCoupMinOrder] = useState('500');
  const [coupExpiry, setCoupExpiry] = useState('2026-11-08');

  // Export Management State
  const [exportLogs, setExportLogs] = useState<any[]>([]);

  // System Settings State
  const [universalVideoUrl, setUniversalVideoUrl] = useState('/previews/crackers-blast.mp4');

  // Trigger hydration flag
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // 1. SCREEN: UN-AUTHENTICATED ADMIN LOGIN REDIRECT SHIELD
  useEffect(() => {
    if (isMounted && (!isAuthenticated || !user || !['admin', 'superadmin', 'super-admin', 'staff-admin'].includes(user.role))) {
      router.push('/login');
    }
  }, [isMounted, isAuthenticated, user, router]);

  // Fetch all backend datasets
  const loadAdminData = async () => {
    try {
      setLoading(true);
      // 1. Get Analytics
      const resAnal = await api.get('/analytics');
      if (resAnal.data.success) {
        setAnalytics(resAnal.data.analytics);
      }

      // 2. Get Products
      const resProd = await api.get('/products?limit=1000');
      if (resProd.data.success) {
        setProducts(resProd.data.products || resProd.data.data?.products || (Array.isArray(resProd.data.data) ? resProd.data.data : []));
      }

      // 3. Get Orders
      const resOrd = await api.get('/orders');
      if (resOrd.data.success) {
        setOrders(resOrd.data.orders || resOrd.data.data?.orders || (Array.isArray(resOrd.data.data) ? resOrd.data.data : []));
      }

      // 4. Get Coupons
      const resCoup = await api.get('/coupons');
      if (resCoup.data.success) {
        setCoupons(resCoup.data.coupons || resCoup.data.data?.coupons || (Array.isArray(resCoup.data.data) ? resCoup.data.data : []));
      }

      // 5. Get Categories
      const resCat = await api.get('/categories?all=true');
      if (resCat.data.success) {
        setCategories(resCat.data.data);
      }

      // 7. Fetch Promotional Offers
      try {
        const resSettings = await api.get('/admin/settings');
        if (resSettings.data.success) {
          const offerSetting = resSettings.data.data.find((s: any) => s.key === 'festival_offer');
          if (offerSetting && offerSetting.value) {
            if (Array.isArray(offerSetting.value)) {
              setPromotionalOffers(offerSetting.value);
            } else {
              setPromotionalOffers([offerSetting.value]);
            }
          }
        }
      } catch (err) {
        console.error('Failed to fetch settings', err);
      }

      // 6. Fetch real customer users database
      try {
        const resUsers = await api.get('/auth/customers');
        if (resUsers.data.success) {
          setUsersList(resUsers.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch real customers', err);
        // Fallback to mock data if API fails
        setUsersList([
          { id: 'usr_customer_1', name: 'Joy Cracker', email: 'joy@gmail.com', ordersCount: 2, spent: 990, status: 'Active', phone: '+91 99887 76655' },
          { id: 'usr_customer_2', name: 'Arun Kumar', email: 'arun@outlook.com', ordersCount: 4, spent: 4800, status: 'Active', phone: '+91 99342 12345' },
          { id: 'usr_customer_3', name: 'Priya Sharma', email: 'priya@gmail.com', ordersCount: 1, spent: 399, status: 'Active', phone: '+91 98450 98765' },
          { id: 'usr_customer_4', name: 'Rajesh Patel', email: 'rajesh@patel.com', ordersCount: 0, spent: 0, status: 'Blocked', phone: '+91 97230 45678' }
        ]);
      }

    } catch (err: any) {
      console.error('[ADMIN] Error loading dashboard elements:', err);
      addToast('Utilizing fallback dataset for mock operational mode.', 'info');
    } finally {
      setLoading(false);
    }
  };

  // Keep state updated when logged in
  useEffect(() => {
    if (isAuthenticated && user && ['admin', 'superadmin', 'super-admin', 'staff-admin'].includes(user.role)) {
      loadAdminData();
    }
  }, [isAuthenticated, user]);

  // Listen for real-time order creations to instantly reduce inventory units
  useEffect(() => {
    const handleNewNotification = (e: any) => {
      const notif = e.detail;
      if (notif.type === 'NEW_ORDER_CREATED') {
        // Refresh products and inventory whenever a new order is received
        loadAdminData();
      }
    };

    window.addEventListener('app-notification', handleNewNotification);
    return () => window.removeEventListener('app-notification', handleNewNotification);
  }, [isAuthenticated, user]);


  const loadExportAnalytics = async () => {
    try {
      const res = await api.get('/admin/export/analytics');
      if (res.data.success) {
        setExportLogs(res.data.data?.logs || res.data.logs || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeMenu === 'exports') {
      loadExportAnalytics();
    }
  }, [activeMenu]);

  const handleExport = async (type: string) => {
    try {
      setActionLoading(true);
      addToast('Generating Export...', 'info');
      
      const token = localStorage.getItem('sf_token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'}/admin/export/${type}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = `srivelan-crackers-${type}-${new Date().toISOString().split('T')[0]}.csv`;
      if (contentDisposition) {
        const matches = /filename="([^"]+)"/.exec(contentDisposition);
        if (matches && matches[1]) {
          filename = matches[1];
        }
      }
      
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      
      addToast('CSV exported successfully', 'success');
      loadExportAnalytics();
    } catch (err) {
      addToast('Export failed', 'error');
    } finally {
      setActionLoading(false);
    }
  };


  // Category & Offer Handlers
  const handleEditCategory = (cat: any) => {
    setEditingCategory(cat);
    setCategoryImageBase64('');
  };
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const formData = new FormData(e.target as HTMLFormElement);
      const subCatInput = formData.get('subCategories')?.toString() || '';
      const updatedData = {
        category: formData.get('category'),
        slug: formData.get('slug'),
        image: categoryImageBase64 || formData.get('image'),
        subCategories: subCatInput.split(',').map(s => s.trim()).filter(Boolean)
      };

      await api.put(`/admin/categories/${editingCategory._id}`, updatedData);
      
      addToast('Category and Sub-Categories updated successfully!', 'success');
      setCategories(categories.map(c => c._id === editingCategory._id ? { ...c, ...updatedData } : c));
      setEditingCategory(null);
    } catch (err: any) {
      console.error('Failed to update category:', err);
      addToast(err.response?.data?.message || 'Failed to update category', 'error');
    } finally {
      setActionLoading(false);
    }
  };
  
  const handleEditOffer = (offer: any) => {
    setEditingOffer(offer);
  };

  const handleCreateOffer = () => {
    setEditingOffer({
      id: Date.now().toString(),
      badge: '',
      title: '',
      description: '',
      code: '',
      active: true,
      comboTitle: '',
      comboPrice: '',
      comboOldPrice: '',
      comboFeatures: ''
    });
  };

  const handleSaveOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const formData = new FormData(e.target as HTMLFormElement);
      const offerData = {
        id: editingOffer.id || Date.now().toString(),
        badge: formData.get('badge'),
        title: formData.get('title'),
        description: formData.get('description'),
        code: formData.get('code'),
        active: formData.get('active') === 'on',
        comboTitle: formData.get('comboTitle'),
        comboPrice: formData.get('comboPrice'),
        comboOldPrice: formData.get('comboOldPrice'),
        comboFeatures: formData.get('comboFeatures'),
      };
      
      let updatedOffers = [...promotionalOffers];
      const existingIdx = updatedOffers.findIndex(o => o.id === offerData.id);
      if (existingIdx >= 0) {
        updatedOffers[existingIdx] = offerData;
      } else {
        updatedOffers.push(offerData);
      }
      
      await api.put('/admin/settings/festival_offer', {
        value: updatedOffers,
        description: 'Festival promotional offer banner details'
      });
      
      addToast('Promotional offer updated successfully!', 'success');
      setPromotionalOffers(updatedOffers);
      setEditingOffer(null);
    } catch (err) {
      console.error(err);
      addToast('Failed to save offer', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteOffer = async (id: string) => {
    if (!confirm('Are you sure you want to delete this offer?')) return;
    setActionLoading(true);
    try {
      const updatedOffers = promotionalOffers.filter(o => o.id !== id);
      await api.put('/admin/settings/festival_offer', {
        value: updatedOffers,
        description: 'Festival promotional offer banner details'
      });
      addToast('Offer deleted successfully!', 'success');
      setPromotionalOffers(updatedOffers);
    } catch (err) {
      console.error(err);
      addToast('Failed to delete offer', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Admin Google Login success handler
  const handleGoogleSuccess = (userData: any, token: string) => {
    login({
      _id: userData._id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      avatar: userData.avatar
    }, token);
    addToast(`Operator Console unlocked. Welcome back, ${userData.name}! 🚀`, 'success');
  };

  // Admin JWT login handler
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!email || !password) {
      setLoginError('Please enter your administrator credentials.');
      return;
    }

    try {
      setActionLoading(true);
      // Attempt login
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        const loggedUser = res.data;
        // Verify role eligibility
        if (!['admin', 'superadmin', 'super-admin', 'staff-admin'].includes(loggedUser.role)) {
          setLoginError('Access Denied. Only registered store managers are authorized.');
          return;
        }
        
        login({
          _id: loggedUser._id,
          name: loggedUser.name,
          email: loggedUser.email,
          role: loggedUser.role,
        }, loggedUser.token);

        addToast(`Welcome back, ${loggedUser.name}! Operations panel loaded.`, 'success');
      }
    } catch (err: any) {
      setLoginError(err.response?.data?.message || 'Invalid administrator password or username.');
    } finally {
      setActionLoading(false);
    }
  };

  // Base64 file reader for local file uploads
  const processFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadProgress(10);
    
    Array.from(files).forEach((file, index) => {
      console.log('1. File Input - Selected file:', file.name, file.size, file.type);
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          // Compress and resize image
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          // Get compressed base64
          const base64Str = canvas.toDataURL('image/jpeg', 0.8);
          console.log('2. FileReader - Compressed Base64 length:', base64Str.length);
          
          setProdImages(prev => {
            const newImgs = [...prev, base64Str];
            if (!prodThumbnail && index === 0) setProdThumbnail(base64Str);
            console.log('3. Form State - prodImages count:', newImgs.length);
            return newImgs;
          });
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });

    // Simulate progress bar for UX
    let prog = 10;
    const interval = setInterval(() => {
      prog += 30;
      setUploadProgress(prog);
      if (prog >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setUploadProgress(null);
          addToast('Product images successfully processed and added!', 'success');
        }, 300);
      }
    }, 150);
  };

  // Base64 file reader for local video uploads
  const processVideoFile = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith('video/')) {
      addToast('Please select a valid video file.', 'error');
      return;
    }
    
    // Check size limit: 8MB to fit within MongoDB 16MB document bounds after base64
    if (file.size > 8 * 1024 * 1024) {
      addToast('Video is too large. Please compress it to under 8MB.', 'error');
      return;
    }
    
    setUploadProgress(10);
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64Str = e.target?.result as string;
      setProdPreviewVideo(base64Str);
      setUploadProgress(100);
      setTimeout(() => {
        setUploadProgress(null);
        addToast('Video processed successfully!', 'success');
      }, 500);
    };
    reader.readAsDataURL(file);
  };

  // Drag & drop file handler
  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    processFiles(e.dataTransfer.files);
  };

  // Product CRUD submits
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodTitle || !prodPrice || !prodDescription || !prodSku || !prodCategory) {
      addToast('Please fill out essential title, category, SKU, and price parameters.', 'error');
      return;
    }

    const payload = {
      name: prodTitle,
      slug: prodTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.floor(Math.random() * 10000),
      sku: prodSku || `SKU-AUTO-${Math.floor(Math.random() * 100000)}`,
      description: prodDescription,
      category: prodCategory,
      subCategory: prodSubCategories.join(', '),
      stock: Number(prodStock) || 0,
      price: Number(prodPrice),
      discountPrice: Number(prodOfferPrice) || undefined,
      previewVideo: prodPreviewVideo,
      images: prodImages.length > 0 ? prodImages : ['https://placehold.co/600x400/222222/ff6200.png?text=SparkFest+Crackers'],
      image: prodThumbnail || prodImages[0] || 'https://placehold.co/600x400/222222/ff6200.png?text=SparkFest+Crackers',
      thumbnail: prodThumbnail || prodImages[0] || '',
      safetyInstructions: prodSafetyInstructions,
      lowSmokeLabel: prodLowSmokeLabel,
      soundLevel: prodSoundLevel,
      isFeatured: prodFeaturedFlag,
      effects: [prodSoundLevel, prodLowSmokeLabel ? 'Low Smoke' : 'Full Blast']
    };

    console.log('4. Submit Payload - image:', payload.image?.substring(0, 100) + '...');
    console.log('4. Submit Payload - images count:', payload.images?.length);

    try {
      setActionLoading(true);
      if (editingProdId) {
        // Edit product
        const res = await api.put(`/products/${editingProdId}`, payload);
        if (res.data.success) {
          addToast('Product parameters updated successfully!');
        }
      } else {
        // Create product
        const res = await api.post('/products', payload);
        if (res.data.success) {
          addToast('Product successfully saved to Sivakasi dispatch inventory!');
        }
      }
      setProdFormOpen(false);
      loadAdminData();
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Failed to submit product parameters.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Trigger edit product fill
  const triggerEditFill = (prod: any) => {
    setEditingProdId(prod._id || prod.id);
    setProdTitle(prod.name || prod.title);
    setProdSku(prod.sku || `SKU-MOCK-${Math.floor(Math.random()*1000)}`);
    setProdDescription(prod.description);
    setProdCategory(prod.category);
    setProdSubCategories(prod.subCategory ? prod.subCategory.split(',').map((s: string) => s.trim()) : []);
    setProdStock(prod.stock.toString());
    setProdPrice(prod.price.toString());
    setProdOfferPrice((prod.discountPrice || prod.offerPrice || '').toString());
    setProdPreviewVideo(prod.previewVideo || '');
    setProdImages(prod.images?.length > 0 ? prod.images : prod.image ? [prod.image] : []);
    setProdThumbnail(prod.thumbnail || prod.image || '');
    setProdSafetyInstructions(prod.safetyInstructions || 'Keep distance.');
    setProdLowSmokeLabel(prod.lowSmokeLabel !== false);
    setProdSoundLevel(prod.soundLevel || '120dB');
    setProdFeaturedFlag(prod.isFeatured || false);
    setProdFormOpen(true);
  };

  // Delete product action
  const deleteProduct = async (pid: string) => {
    if (!confirm('Are you sure you wish to delete this cracker item from stock?')) return;
    try {
      setActionLoading(true);
      const res = await api.delete(`/products/${pid}`);
      if (res.data.success) {
        addToast('Product successfully removed from active store.');
        loadAdminData();
      }
    } catch (err: any) {
      addToast(err.response?.data?.message || err.message || 'Failed to delete item.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Order status update handler
  const handleUpdateStatus = async (oid: string, status: string, trackingNumber?: string) => {
    try {
      setActionLoading(true);
      const res = await api.put(`/orders/${oid}/status`, { status, trackingNumber });
      if (res.data.success) {
        addToast(`Order status updated to ${status}!`);
        loadAdminData();
      }
    } catch (err) {
      addToast('Failed to override status.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Customer block / unblock toggle
  const toggleCustomerBlock = (cid: string) => {
    setUsersList(prev => prev.map(u => {
      if (u.id === cid) {
        const nextStatus = u.status === 'Active' ? 'Blocked' : 'Active';
        addToast(`User ${u.name} status updated to ${nextStatus}!`, 'info');
        return { ...u, status: nextStatus };
      }
      return u;
    }));
  };

  // Coupon Creation Submit handler
  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coupCode || !coupValue) {
      addToast('Please enter coupon code and discount percentage.', 'error');
      return;
    }

    const payload = {
      code: coupCode.toUpperCase(),
      discountType: coupType,
      discountValue: Number(coupValue),
      minOrderValue: Number(coupMinOrder) || 0,
      expiryDate: new Date(coupExpiry),
      isActive: true
    };

    try {
      setActionLoading(true);
      const res = await api.post('/coupons', payload);
      if (res.data.success) {
        addToast('Festival discount code published successfully!', 'success');
        loadAdminData();
      }
    } catch (err) {
      addToast('Failed to create promo code.', 'error');
    } finally {
      setActionLoading(false);
      setCoupCode('');
    }
  };

  // Coupon toggle active state
  const toggleCouponState = (cid: string) => {
    setCoupons(prev => prev.map(c => {
      if (c.id === cid || c._id === cid) {
        const nextState = !c.isActive;
        addToast(`Coupon status set to ${nextState ? 'Active' : 'Deactivated'}!`, 'info');
        return { ...c, isActive: nextState };
      }
      return c;
    }));
  };

  const handleUpdateUniversalVideo = async () => {
    if (!universalVideoUrl) {
      addToast('Please enter a valid video URL.', 'error');
      return;
    }
    
    try {
      setActionLoading(true);
      const res = await api.post('/admin/settings/universal-video', {
        videoUrl: universalVideoUrl
      });
      
      if (res.data.success) {
        addToast(res.data.message || 'Universal Video Updated Across All Products!', 'success');
      }
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Failed to update universal video', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Coupon deletion
  const deleteCoupon = (cid: string) => {
    setCoupons(coupons.filter(c => c.id !== cid && c._id !== cid));
    addToast('Coupon deleted.', 'info');
  };

  // Computed data calculations
  const lowStockProducts = products.filter(p => p.stock <= 10);
  const totalDbSalesRevenue = orders.filter(o => o.isPaid || o.status === 'Delivered').reduce((sum, o) => sum + o.totalPrice, 0);

  // Calculate unseen counts
  const newOrdersCount = Math.max(0, orders.length - viewedOrdersCount);
  const newCustomersCount = Math.max(0, usersList.length - viewedCustomersCount);
  const newLowStockCount = Math.max(0, lowStockProducts.length - viewedLowStockCount);

  // Search filter computations
  const searchedProducts = products.filter(p => {
    const matchesQuery = p.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         p.sku?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         p.category?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStock = stockFilter === 'All' ? true :
                         stockFilter === 'Low' ? p.stock <= 10 && p.stock > 0 :
                         stockFilter === 'Out' ? p.stock === 0 : true;
    return matchesQuery && matchesStock;
  });

  const searchedOrders = orders.filter(o => {
    const term = searchQuery.toLowerCase();
    const matchesQuery = (o.id || o._id || '').toLowerCase().includes(term) ||
                         (o.user?.name || '').toLowerCase().includes(term) ||
                         (o.user?.email || '').toLowerCase().includes(term) ||
                         (o.trackingNumber || '').toLowerCase().includes(term);
    const matchesStatus = statusFilter === 'All' ? true : o.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const searchedUsers = usersList.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.phone.includes(searchQuery)
  );

  // Check hydration safety
  // Removed top-level return null to fix blank screen during SSR/hydration

  if (!isAuthenticated || !user || !['admin', 'superadmin', 'super-admin', 'staff-admin'].includes(user.role)) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-900 flex flex-col items-center justify-center p-6 relative overflow-hidden transition-colors duration-300">
        {/* Dynamic Security Backdrop Grids */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(25,20,50,0.1),transparent_70%)] pointer-events-none transition-colors duration-300" />
        <div className="text-center space-y-4 relative z-10 transition-colors duration-300">
          <RefreshCw className="h-8 w-8 text-brand-gold animate-spin mx-auto transition-colors duration-300" />
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium font-mono uppercase tracking-widest transition-colors duration-300">
            Redirecting to secure operator sign in portal...
          </p>
        </div>
      </div>
    );
  }

  // 2. SCREEN: COMPILING LOGGED-IN DUAL ROLE PORTAL
  return (
    <div className="min-h-screen flex text-slate-600 dark:text-slate-300 transition-colors duration-300 relative">
      
      {/* MOBILE DRAWER OVERLAY */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 md:hidden transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* 2A. COLLAPSIBLE SIDEBAR */}
      <motion.aside
        animate={{ width: sidebarCollapsed ? 76 : 256 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className={`bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shrink-0 flex flex-col justify-between py-6 fixed md:relative inset-y-0 left-0 z-50 h-full transition-transform duration-300 ease-in-out md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Collapse toggle arrow */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="absolute -right-3 top-7 p-1 rounded-full bg-orange-500 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-50 z-50 hover:bg-brand-gold hover:text-black transition-colors"
          aria-label="Toggle Sidebar"
        >
          {sidebarCollapsed ? <ChevronRight className="h-3 w-3 transition-colors duration-300" /> : <ChevronLeft className="h-3 w-3 transition-colors duration-300" />}
        </button>

        <div className="space-y-8 px-4 transition-colors duration-300">
          {/* Operator Header info */}
          <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-700 pb-5 transition-colors duration-300">
            <div className="bg-gold-gradient p-2 rounded-xl shrink-0 shadow-glow-orange flex items-center justify-center transition-colors duration-300">
              <ShieldCheck className="h-5 w-5 text-slate-900 dark:text-slate-50 transition-colors duration-300" />
            </div>
            {!sidebarCollapsed && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="overflow-hidden transition-colors duration-300"
              >
                <span className="text-[9px] text-brand-gold uppercase tracking-widest font-black block transition-colors duration-300">
                  {user.role}
                </span>
                <span className="text-xs font-black text-slate-900 dark:text-slate-50 block truncate w-36 transition-colors duration-300">
                  {user.name}
                </span>
              </motion.div>
            )}
          </div>

          {/* Navigation menus */}
          <div className="space-y-1.5 transition-colors duration-300">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4 transition-colors duration-300" /> },
              { id: 'products', label: 'Products', icon: <ShoppingBag className="h-4 w-4 transition-colors duration-300" /> },
              { id: 'orders', label: 'Orders', count: newOrdersCount > 0 ? newOrdersCount : undefined, icon: <Package className="h-4 w-4 transition-colors duration-300" /> },
              { id: 'inventory', label: 'Inventory', count: newLowStockCount > 0 ? newLowStockCount : undefined, icon: <Truck className="h-4 w-4 transition-colors duration-300" /> },
              { id: 'customers', label: 'Customers', count: newCustomersCount > 0 ? newCustomersCount : undefined, icon: <Users className="h-4 w-4 transition-colors duration-300" /> },
              { id: 'coupons', label: 'Coupons', icon: <Tag className="h-4 w-4 transition-colors duration-300" /> },
              { id: 'categories', label: 'Categories', icon: <Layers className="h-4 w-4 transition-colors duration-300" /> },
              { id: 'offers', label: 'Special Gift Box', icon: <Gift className="h-4 w-4 transition-colors duration-300" /> },
              { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="h-4 w-4 transition-colors duration-300" /> },
              { id: 'exports', label: 'Exports', icon: <Download className="h-4 w-4 transition-colors duration-300" /> },
              { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4 transition-colors duration-300" /> }
            ].map((menu) => {
              const active = activeMenu === menu.id;
              return (
                <button
                  key={menu.id}
                  onClick={() => {
                    setActiveMenu(menu.id as any);
                    setSearchQuery('');
                    setMobileMenuOpen(false);
                    if (menu.id === 'orders') setViewedOrdersCount(orders.length);
                    if (menu.id === 'customers') setViewedCustomersCount(usersList.length);
                    if (menu.id === 'inventory') setViewedLowStockCount(lowStockProducts.length);
                  }}
                  className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center' : 'justify-between'} px-4 py-3 rounded-xl transition-all font-display font-extrabold text-xs group ${
                    active 
                      ? 'bg-orange-500 text-white shadow-glow-orange' 
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                  title={menu.label}
                >
                  <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3'}`}>
                    {menu.icon}
                    {!sidebarCollapsed && (
                      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        {menu.label}
                      </motion.span>
                    )}
                  </div>
                  {!sidebarCollapsed && menu.count !== undefined && (
                    <motion.span 
                      initial={{ opacity: 0, scale: 0.8 }} 
                      animate={{ opacity: 1, scale: 1 }}
                      className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        active 
                          ? 'bg-white text-orange-600' 
                          : 'bg-slate-800 text-slate-300 group-hover:bg-slate-700'
                      }`}
                    >
                      {menu.count}
                    </motion.span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Logout bottom */}
        <div className="px-4 transition-colors duration-300">
          <button
            onClick={() => {
              router.push('/');
              setTimeout(() => {
                logout();
                addToast('Operator console terminated securely.', 'info');
              }, 100);
            }}
            className={`w-full flex items-center px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl transition-all font-display font-extrabold text-xs ${
              sidebarCollapsed ? 'justify-center' : 'gap-3'
            }`}
          >
            <X className="h-4 w-4 transition-colors duration-300" />
            {!sidebarCollapsed && <span>Logout Panel</span>}
          </button>
        </div>
      </motion.aside>

      {/* 2B. MAIN CONTAINER */}
      <main className="flex-1 min-w-0 overflow-y-auto px-4 sm:px-8 py-8 space-y-8 transition-colors duration-300">
        
        {/* Global Toolbar Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 dark:border-slate-700 pb-5 transition-colors duration-300">
          <div className="flex items-center gap-3">
            <button 
              className="md:hidden p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-300"
              onClick={() => setMobileMenuOpen(true)}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest block transition-colors duration-300">
                SaaS Operational Console / {activeMenu}
              </span>
              <h1 className="font-display font-black text-2xl sm:text-3xl text-slate-900 dark:text-slate-50 tracking-wide flex items-center gap-2 transition-colors duration-300">
                SRI VELAN CRACKERS Control Tower
                <span className="hidden sm:inline-flex text-xs bg-green-500/10 border border-green-500/20 text-green-400 font-bold px-2 py-0.5 rounded-full uppercase shrink-0 text-white transition-colors duration-300">
                  ● Live Secure Mode
                </span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 transition-colors duration-300">
            <NotificationBell />
            <button
              onClick={() => {
                loadAdminData();
                addToast('Syncing all warehouse and transaction databases.', 'success');
              }}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md hover:bg-white/5 text-slate-500 dark:text-slate-400 hover:text-white transition-colors"
              title="Sync Datasets"
            >
              <RefreshCw className="h-4 w-4 transition-colors duration-300" />
            </button>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium transition-colors duration-300">
              Timezone: IST (Sivakasi Sales Gate)
            </span>
          </div>
        </div>

        {/* LOADING SHIMMER */}
        {loading ? (
          <div className="space-y-6 transition-colors duration-300">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 transition-colors duration-300">
              {[1, 2, 3, 4].map(s => (
                <div key={s} className="h-28 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-2xl animate-pulse transition-colors duration-300" />
              ))}
            </div>
            <div className="h-96 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-2xl animate-pulse transition-colors duration-300" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            
            {/* SUB-SCREEN 1: GENERAL DASHBOARD */}
            {activeMenu === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-8 transition-colors duration-300"
              >
                {/* 1A. Metrics Dashboard Overview Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 transition-colors duration-300">
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-brand-orange/20 shadow-glow-orange flex flex-col justify-between h-28 transition-colors duration-300">
                    <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 transition-colors duration-300">
                      <span className="text-[9px] font-black uppercase tracking-wider transition-colors duration-300">Total Sales</span>
                      <TrendingUp className="h-5 w-5 text-orange-500 transition-colors duration-300" />
                    </div>
                    <span className="font-display font-black text-xl sm:text-2xl text-slate-900 dark:text-slate-50 transition-colors duration-300">₹{totalDbSalesRevenue}</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-brand-gold/20 shadow-glow-gold flex flex-col justify-between h-28 transition-colors duration-300">
                    <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 transition-colors duration-300">
                      <span className="text-[9px] font-black uppercase tracking-wider transition-colors duration-300">Active Orders</span>
                      <Package className="h-5 w-5 text-brand-gold transition-colors duration-300" />
                    </div>
                    <span className="font-display font-black text-xl sm:text-2xl text-slate-900 dark:text-slate-50 transition-colors duration-300">{orders.filter(o => !['Delivered', 'Cancelled'].includes(o.status)).length}</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-brand-purple/20 shadow-glow-purple flex flex-col justify-between h-28 transition-colors duration-300">
                    <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 transition-colors duration-300">
                      <span className="text-[9px] font-black uppercase tracking-wider transition-colors duration-300">Low Stock alerts</span>
                      <AlertTriangle className="h-5 w-5 text-red-400 animate-bounce-slow transition-colors duration-300" />
                    </div>
                    <span className="font-display font-black text-xl sm:text-2xl text-red-400 transition-colors duration-300">{analytics.lowStockCount}</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-col justify-between h-28 transition-colors duration-300">
                    <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 transition-colors duration-300">
                      <span className="text-[9px] font-black uppercase tracking-wider transition-colors duration-300">Unique Customers</span>
                      <Users className="h-5 w-5 text-brand-cyan transition-colors duration-300" />
                    </div>
                    <span className="font-display font-black text-xl sm:text-2xl text-slate-900 dark:text-slate-50 transition-colors duration-300">{analytics.customerCount}</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-col justify-between h-28 transition-colors duration-300">
                    <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 transition-colors duration-300">
                      <span className="text-[9px] font-black uppercase tracking-wider transition-colors duration-300">Active Coupons</span>
                      <Tag className="h-5 w-5 text-green-400 transition-colors duration-300" />
                    </div>
                    <span className="font-display font-black text-xl sm:text-2xl text-green-400 transition-colors duration-300">
                      {coupons.filter(c => c.isActive).length}
                    </span>
                  </div>
                </div>

                {/* 1B. Dynamic Visual Charts Widgets */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 transition-colors duration-300">
                  {/* Area Monthly Graph Chart */}
                  <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 rounded-2xl space-y-4 lg:col-span-2 min-w-0 transition-colors duration-300">
                    <div className="flex justify-between items-center transition-colors duration-300">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 transition-colors duration-300">Monthly Sales Area Graph</h3>
                      <span className="text-[10px] text-brand-gold font-bold transition-colors duration-300">18% GST Included</span>
                    </div>
                    <div className="h-64 transition-colors duration-300">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={analytics.monthlySales}>
                          <defs>
                            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#ff6200" stopOpacity={0.4}/>
                              <stop offset="95%" stopColor="#ff6200" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#251d49" />
                          <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: 10 }} />
                          <YAxis stroke="#6b7280" style={{ fontSize: 10 }} />
                          <Tooltip contentStyle={{ backgroundColor: '#110e23', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: 11 }} />
                          <Area type="monotone" dataKey="revenue" stroke="#ff6200" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Category Distribution Pie Chart */}
                  <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 rounded-2xl space-y-4 min-w-0 transition-colors duration-300">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 transition-colors duration-300">Category inventory share</h3>
                    <div className="h-64 flex flex-col justify-between transition-colors duration-300">
                      <div className="h-44 relative transition-colors duration-300">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={analytics.categoryDistribution}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={80}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {analytics.categoryDistribution.map((entry: any, index: number) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: '#110e23', fontSize: 10 }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="flex flex-wrap gap-2 text-[10px] justify-center transition-colors duration-300">
                        {analytics.categoryDistribution.map((item: any, index: number) => (
                          <span key={item.name} className="flex items-center gap-1 transition-colors duration-300">
                            <span className="w-2.5 h-2.5 rounded-full inline-block transition-colors duration-300" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                            <span className="text-slate-500 dark:text-slate-400 font-semibold transition-colors duration-300">{item.name} ({item.value})</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 1C. Recent Orders & Quick Stock Alerts */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 transition-colors duration-300">
                  {/* Recent Orders table */}
                  <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden lg:col-span-2 transition-colors duration-300">
                    <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center transition-colors duration-300">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 transition-colors duration-300">Recent Customer Transactions</h3>
                      <button onClick={() => setActiveMenu('orders')} className="text-[10px] text-orange-500 hover:text-brand-gold font-bold transition-colors duration-300">
                        View All Orders →
                      </button>
                    </div>
                    <div className="overflow-x-auto transition-colors duration-300">
                      <table className="w-full text-left text-xs text-slate-500 dark:text-slate-400 transition-colors duration-300">
                        <thead className="text-[9px] text-slate-500 dark:text-slate-400 uppercase font-black bg-slate-50 dark:bg-black/20 transition-colors duration-300">
                          <tr>
                            <th className="px-6 py-3 transition-colors duration-300">Order ID</th>
                            <th className="px-6 py-3 transition-colors duration-300">Customer</th>
                            <th className="px-6 py-3 transition-colors duration-300">Total (₹)</th>
                            <th className="px-6 py-3 transition-colors duration-300">Delivery Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 transition-colors duration-300">
                          {analytics.recentOrders.slice(0, 4).map((ord: any) => (
                            <tr key={ord.id} className="hover:transition-colors duration-300">
                              <td className="px-6 py-4 font-mono font-bold text-slate-900 dark:text-slate-50 transition-colors duration-300">{ord.id}</td>
                              <td className="px-6 py-4 font-semibold text-slate-900 dark:text-slate-50 transition-colors duration-300">{ord.userName}</td>
                              <td className="px-6 py-4 font-bold text-brand-gold transition-colors duration-300">₹{ord.totalPrice}</td>
                              <td className="px-6 py-4 transition-colors duration-300">
                                <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${
                                  ord.status === 'Delivered' ? 'bg-green-500/10 text-green-400' :
                                  ord.status === 'Shipped' ? 'bg-blue-500/10 text-blue-400' :
                                  ord.status === 'Processing' ? 'bg-orange-500/10 text-orange-400' :
                                  'bg-yellow-500/10 text-yellow-400'
                                }`}>
                                  {ord.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Low Stock Alerts */}
                  <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 space-y-4 transition-colors duration-300">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1 text-red-400 transition-colors duration-300">
                      <AlertTriangle className="h-4 w-4 transition-colors duration-300" />
                      Low Stock Alerts
                    </h3>
                    <div className="space-y-3.5 max-h-64 overflow-y-auto pr-1 transition-colors duration-300">
                      {lowStockProducts.length === 0 ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400 italic transition-colors duration-300">No low stock items. Warehouse volumes look healthy!</p>
                      ) : (
                        lowStockProducts.map(p => (
                          <div key={p._id || p.id} className="flex justify-between items-center text-xs p-2.5 rounded-xl bg-red-500/5 border border-red-500/10 text-white transition-colors duration-300">
                            <span className="font-semibold text-slate-900 dark:text-slate-50 truncate max-w-[150px] transition-colors duration-300">{p.name}</span>
                            <span className="text-[10px] text-red-400 bg-red-500/10 px-2.5 py-0.5 rounded-full font-bold shrink-0 text-white transition-colors duration-300">
                              {p.stock} units left
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

              </motion.div>
            )}

            {/* SUB-SCREEN 2: PRODUCTS CATALOG CRUD */}
            {activeMenu === 'products' && (
              <motion.div 
                key="products"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6 transition-colors duration-300"
              >
                {/* Product controls panel */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 dark:border-slate-700 pb-4 transition-colors duration-300">
                  <div className="flex flex-col sm:flex-row gap-4 items-center w-full sm:w-auto transition-colors duration-300">
                    <div className="relative w-full sm:w-64 transition-colors duration-300">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500 dark:text-slate-400 transition-colors duration-300" />
                      <input
                        type="text"
                        placeholder="Search SKU or title..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-900 dark:text-slate-50 placeholder-gray-500 focus:outline-none focus:border-brand-orange transition-colors duration-300"
                      />
                    </div>
                    
                    <select
                      value={stockFilter}
                      onChange={(e) => setStockFilter(e.target.value)}
                      className="w-full sm:w-auto bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-xs text-slate-900 dark:text-slate-50 focus:outline-none transition-colors duration-300"
                    >
                      <option value="All">All Stocks</option>
                      <option value="Low">Low Stock (&lt;=10)</option>
                      <option value="Out">Out of Stock (0)</option>
                    </select>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">

                    <button
                      onClick={() => {
                        setEditingProdId(null);
                        setProdTitle('');
                        setProdSku(`SKU-SPK-${Math.floor(Math.random()*90000 + 10000)}`);
                        setProdDescription('');
                        setProdCategory(categories.length > 0 ? categories[0].category : '');
                        setProdSubCategories([]);
                        setProdStock('50');
                        setProdPrice('499');
                        setProdOfferPrice('299');
                        setProdPreviewVideo('');
                        setProdImages([]);
                        setProdThumbnail('');
                        setProdSafetyInstructions('Light outdoors on dry flat ground from safe distance.');
                        setProdLowSmokeLabel(true);
                        setProdSoundLevel('60dB');
                        setProdFeaturedFlag(false);
                        setProdFormOpen(true);
                      }}
                      className="flex items-center gap-1.5 text-xs font-bold bg-orange-500 hover:bg-brand-gold hover:text-black px-5 py-2.5 rounded-xl text-slate-900 dark:text-slate-50 transition-all shadow-glow-orange cursor-pointer w-full sm:w-auto justify-center"
                    >
                      <PlusCircle className="h-4 w-4 transition-colors duration-300" />
                      Publish New Cracker
                    </button>
                  </div>
                </div>



                {/* PRODUCT EDIT FORM DRAWER */}
                {prodFormOpen && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border border-slate-200 dark:border-slate-700 space-y-6 shadow-xl relative transition-colors duration-300"
                  >
                    <button 
                      onClick={() => setProdFormOpen(false)}
                      className="absolute right-4 top-4 p-1 rounded-lg hover:bg-white/5 text-slate-500 dark:text-slate-400 hover:text-white transition-colors duration-300"
                    >
                      <X className="h-5 w-5 transition-colors duration-300" />
                    </button>
                    
                    <h3 className="text-xs font-bold text-brand-gold uppercase tracking-wider flex items-center gap-1.5 transition-colors duration-300">
                      <ShoppingBag className="h-4 w-4 transition-colors duration-300" />
                      {editingProdId ? 'Modify Inventory Cracker Specifications' : 'Assemble New Cracker Details'}
                    </h3>

                    <form onSubmit={handleProductSubmit} className="space-y-5 text-xs transition-colors duration-300">
                      
                      {/* Name + SKU */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 transition-colors duration-300">
                        <div className="space-y-1 sm:col-span-2 transition-colors duration-300">
                          <label className="text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">Cracker Title / Model</label>
                          <input
                            type="text"
                            placeholder="Gold Volcanic Fountain Cake"
                            value={prodTitle}
                            onChange={(e) => setProdTitle(e.target.value)}
                            className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-slate-50 transition-colors duration-300"
                            required
                          />
                        </div>
                        <div className="space-y-1 transition-colors duration-300">
                          <label className="text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">Stock Keeping Unit (SKU)</label>
                          <input
                            type="text"
                            placeholder="SKU-FP-GOLD-01"
                            value={prodSku}
                            onChange={(e) => setProdSku(e.target.value)}
                            className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-slate-50 transition-colors duration-300"
                            required
                          />
                        </div>
                      </div>

                      {/* Desc */}
                      <div className="space-y-1 transition-colors duration-300">
                        <label className="text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">Detailed Marketing Description</label>
                        <textarea
                          placeholder="Splendid volcanic eruptions shooting golden crackles..."
                          value={prodDescription}
                          onChange={(e) => setProdDescription(e.target.value)}
                          className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-50 h-24 transition-colors duration-300"
                          required
                        />
                      </div>

                      {/* Pricing + Stock + Category */}
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 transition-colors duration-300">
                        <div className="space-y-1 transition-colors duration-300">
                          <label className="text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">Category</label>
                          <select
                            value={prodCategory}
                            onChange={(e) => {
                              setProdCategory(e.target.value);
                              setProdSubCategories([]); // reset subcategories on category change
                            }}
                            className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-slate-50 focus:outline-none transition-colors duration-300"
                          >
                            <option value="" disabled>Select a Category</option>
                            {categories.map((cat: any) => (
                               <option key={cat.slug} value={cat.category}>{cat.category}</option>
                            ))}
                          </select>
                        </div>
                        {/* Sub Category Checkboxes */}
                        {(() => {
                           const currentCat = categories.find((c: any) => c.category === prodCategory);
                           if (currentCat && currentCat.subCategories && currentCat.subCategories.length > 0) {
                             return (
                               <div className="space-y-2 sm:col-span-4 transition-colors duration-300">
                                 <label className="text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">Sub Categories</label>
                                 <div className="flex flex-wrap gap-3">
                                   {currentCat.subCategories.map((sub: string) => (
                                     <label key={sub} className="flex items-center gap-2 cursor-pointer bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg hover:border-brand-orange">
                                       <input
                                         type="checkbox"
                                         checked={prodSubCategories.includes(sub)}
                                         onChange={(e) => {
                                           if (e.target.checked) {
                                             setProdSubCategories(prev => [...prev, sub]);
                                           } else {
                                             setProdSubCategories(prev => prev.filter(s => s !== sub));
                                           }
                                         }}
                                         className="w-4 h-4 text-brand-orange accent-brand-orange"
                                       />
                                       <span className="text-slate-900 dark:text-slate-50 text-xs font-bold">{sub}</span>
                                     </label>
                                   ))}
                                 </div>
                               </div>
                             );
                           }
                           return null;
                        })()}
                        <div className="space-y-1 transition-colors duration-300">
                          <label className="text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">Warehouse Stock</label>
                          <input
                            type="number"
                            value={prodStock}
                            onChange={(e) => setProdStock(e.target.value)}
                            className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-slate-50 transition-colors duration-300"
                            required
                          />
                        </div>
                        <div className="space-y-1 transition-colors duration-300">
                          <label className="text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">MRP Price (₹)</label>
                          <input
                            type="number"
                            value={prodPrice}
                            onChange={(e) => setProdPrice(e.target.value)}
                            className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-slate-50 transition-colors duration-300"
                            required
                          />
                        </div>
                        <div className="space-y-1 transition-colors duration-300">
                          <label className="text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">Offer Price (₹)</label>
                          <input
                            type="number"
                            value={prodOfferPrice}
                            onChange={(e) => setProdOfferPrice(e.target.value)}
                            className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-slate-50 transition-colors duration-300"
                          />
                        </div>
                      </div>

                      {/* Safety Specs + Sound Level */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 transition-colors duration-300">
                        <div className="space-y-1 sm:col-span-2 transition-colors duration-300">
                          <label className="text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">Safety Instructions</label>
                          <input
                            type="text"
                            value={prodSafetyInstructions}
                            onChange={(e) => setProdSafetyInstructions(e.target.value)}
                            className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-slate-50 transition-colors duration-300"
                          />
                        </div>
                        <div className="space-y-1 transition-colors duration-300">
                          <label className="text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">Sound Level (dB)</label>
                          <select
                            value={prodSoundLevel}
                            onChange={(e) => setProdSoundLevel(e.target.value)}
                            className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-slate-50 transition-colors duration-300"
                          >
                            <option value="0dB">0dB (Silent/Sparkler)</option>
                            <option value="40dB">40dB (Low Whisper)</option>
                            <option value="60dB">60dB (Moderate Crackle)</option>
                            <option value="90dB">90dB (Standard Aerial)</option>
                            <option value="120dB">120dB (Heavy Burst)</option>
                          </select>
                        </div>
                      </div>

                      {/* Video Preview Field */}
                      <div className="space-y-1 transition-colors duration-300">
                        <label className="text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">Preview Video (Hover Video)</label>
                        <div className="flex gap-2 items-center">
                          <input
                            type="text"
                            placeholder="https://example.com/video.mp4 or Upload local video"
                            value={prodPreviewVideo.startsWith('data:video') ? '[Local Video File Loaded]' : prodPreviewVideo}
                            onChange={(e) => setProdPreviewVideo(e.target.value)}
                            className="flex-1 w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-slate-50 transition-colors duration-300"
                            disabled={prodPreviewVideo.startsWith('data:video')}
                          />
                          {prodPreviewVideo.startsWith('data:video') && (
                            <button
                              type="button"
                              onClick={() => setProdPreviewVideo('')}
                              className="px-3 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-colors"
                            >
                              Clear
                            </button>
                          )}
                          <button 
                            type="button" 
                            onClick={() => videoInputRef.current?.click()}
                            className="px-4 py-2.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-colors whitespace-nowrap"
                          >
                            Upload Video
                          </button>
                          <input 
                            type="file" 
                            ref={videoInputRef} 
                            className="hidden" 
                            accept="video/mp4,video/webm" 
                            onChange={(e) => {
                              processVideoFile(e.target.files);
                              e.target.value = '';
                            }} 
                          />
                        </div>
                      </div>

                      {/* Image Upload System */}
                      <div className="space-y-2 transition-colors duration-300">
                        <label className="text-slate-500 dark:text-slate-400 font-bold block transition-colors duration-300">
                          Cracker Media Assets (Cloudinary Storage Grid)
                        </label>
                        
                        <div
                          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                          onDragLeave={() => setDragOver(false)}
                          onDrop={handleFileDrop}
                          className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
                            dragOver ? 'border-brand-orange bg-orange-500/5' : 'border-white/10 bg-slate-50 dark:bg-black/20'
                          }`}
                        >
                          <div className="flex flex-col items-center space-y-2 transition-colors duration-300">
                            <Truck className="h-8 w-8 text-brand-gold animate-bounce-slow transition-colors duration-300" />
                            <p className="font-semibold text-slate-900 dark:text-slate-50 transition-colors duration-300">Drag & drop product images here to upload</p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 transition-colors duration-300">Supports direct Cloudinary integration and auto image web-optimization.</p>
                            
                            <button 
                              type="button" 
                              onClick={() => fileInputRef.current?.click()}
                              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold transition-colors"
                            >
                              Choose local files
                            </button>
                            <input 
                              type="file" 
                              ref={fileInputRef} 
                              className="hidden" 
                              multiple 
                              accept="image/*" 
                              onChange={(e) => {
                                processFiles(e.target.files);
                                e.target.value = '';
                              }} 
                            />
                          </div>
                        </div>

                        {uploadProgress !== null && (
                          <div className="space-y-1 transition-colors duration-300">
                            <div className="flex justify-between text-[10px] text-orange-500 font-bold transition-colors duration-300">
                              <span>Uploading images to Cloudinary CDN...</span>
                              <span>{uploadProgress}%</span>
                            </div>
                            <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden transition-colors duration-300">
                              <div className="bg-orange-500 h-full transition-all text-white" style={{ width: `${uploadProgress}%` }} />
                            </div>
                          </div>
                        )}

                        {/* Images Preview list & select thumbnail */}
                        {prodImages.length > 0 && (
                          <div className="space-y-2 pt-2 transition-colors duration-300">
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase block transition-colors duration-300">Select Core Display Thumbnail:</span>
                            <div className="flex flex-wrap gap-3 transition-colors duration-300">
                              {prodImages.map((img, idx) => {
                                const isThumb = prodThumbnail === img || (idx === 0 && !prodThumbnail);
                                return (
                                  <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border bg-slate-100 dark:bg-black/40 group border-slate-200 dark:border-slate-700 transition-colors duration-300">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={img} alt="preview" className="w-full h-full object-cover transition-colors duration-300" />
                                    
                                    {/* Selection badge */}
                                    <button
                                      type="button"
                                      onClick={() => setProdThumbnail(img)}
                                      className={`absolute inset-0 flex items-center justify-center font-bold text-[9px] transition-all bg-black/50 ${
                                        isThumb ? 'opacity-100 text-brand-gold border-2 border-brand-gold' : 'opacity-0 group-hover:opacity-100 text-slate-600 dark:text-slate-300'
                                      }`}
                                    >
                                      {isThumb ? <Check className="h-4 w-4 transition-colors duration-300" /> : 'SET THUMB'}
                                    </button>

                                    {/* Delete preview */}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const newImgs = prodImages.filter((_, i) => i !== idx);
                                        setProdImages(newImgs);
                                        if (prodThumbnail === img) setProdThumbnail(newImgs[0] || '');
                                      }}
                                      className="absolute -top-1 -right-1 p-0.5 rounded-full bg-red-500 text-slate-900 dark:text-slate-50 opacity-0 group-hover:opacity-100 transition-opacity transition-colors duration-300"
                                    >
                                      <X className="h-3 w-3 transition-colors duration-300" />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Filters / featured toggles */}
                      <div className="grid grid-cols-2 gap-4 transition-colors duration-300">
                        <label className="flex items-center gap-2 font-bold text-slate-600 dark:text-slate-300 cursor-pointer p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors duration-300">
                          <input
                            type="checkbox"
                            checked={prodLowSmokeLabel}
                            onChange={(e) => setProdLowSmokeLabel(e.target.checked)}
                            className="rounded bg-slate-100 dark:bg-black/40 border-slate-200 dark:border-slate-700 accent-brand-orange h-4 w-4 transition-colors duration-300"
                          />
                          Low Smoke (CSIR Green Certified)
                        </label>
                        
                        <label className="flex items-center gap-2 font-bold text-slate-600 dark:text-slate-300 cursor-pointer p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors duration-300">
                          <input
                            type="checkbox"
                            checked={prodFeaturedFlag}
                            onChange={(e) => setProdFeaturedFlag(e.target.checked)}
                            className="rounded bg-slate-100 dark:bg-black/40 border-slate-200 dark:border-slate-700 accent-brand-orange h-4 w-4 transition-colors duration-300"
                          />
                          Set as New to Market (Featured)
                        </label>
                      </div>

                      <div className="flex gap-3 justify-end pt-3 transition-colors duration-300">
                        <button
                          type="button"
                          onClick={() => setProdFormOpen(false)}
                          className="px-5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border-slate-200 dark:border-slate-700 font-bold transition-colors duration-300"
                        >
                          Cancel Operations
                        </button>
                        <button
                          type="submit"
                          disabled={actionLoading}
                          className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-brand-gold hover:text-black text-slate-900 dark:text-slate-50 font-black shadow-glow-orange transition-all"
                        >
                          {actionLoading ? 'Writing to cluster...' : editingProdId ? 'Apply Parameters' : 'Publish to Store'}
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {/* Product Catalog inventory table */}
                <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors duration-300">
                  <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center transition-colors duration-300">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 transition-colors duration-300">Warehouse Stocks ({searchedProducts.length})</h3>
                  </div>
                  <div className="overflow-x-auto transition-colors duration-300">
                    <table className="w-full text-left text-xs text-slate-500 dark:text-slate-400 transition-colors duration-300">
                      <thead className="text-[9px] text-slate-500 dark:text-slate-400 uppercase font-black bg-slate-50 dark:bg-black/20 transition-colors duration-300">
                        <tr>
                          <th className="px-6 py-3 transition-colors duration-300">Product Specs</th>
                          <th className="px-6 py-3 transition-colors duration-300">SKU</th>
                          <th className="px-6 py-3 transition-colors duration-300">Category</th>
                          <th className="px-6 py-3 transition-colors duration-300">Decibels</th>
                          <th className="px-6 py-3 transition-colors duration-300">Sivakasi Price</th>
                          <th className="px-6 py-3 transition-colors duration-300">Stock Units</th>
                          <th className="px-6 py-3 text-right transition-colors duration-300">Settings</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 transition-colors duration-300">
                        {searchedProducts.map((p) => {
                          const isLow = p.stock <= 10 && p.stock > 0;
                          const isOut = p.stock === 0;
                          return (
                            <tr key={p._id || p.id} className="hover:transition-colors duration-300">
                              <td className="px-6 py-4 font-bold text-slate-900 dark:text-slate-50 flex items-center gap-3 transition-colors duration-300">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={p.image || p.images?.[0] || p.thumbnail || 'https://placehold.co/600x400/222222/ff6200.png?text=SparkFest+Crackers'}
                                  alt={p.name}
                                  onError={(e) => {
                                    e.currentTarget.src = 'https://placehold.co/600x400/222222/ff6200.png?text=SparkFest+Crackers';
                                  }}
                                  className="w-10 h-10 object-cover rounded-lg bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 shrink-0 transition-colors duration-300"
                                />
                                <div className="truncate max-w-[200px] transition-colors duration-300">
                                  <span>{p.name}</span>
                                  {p.isFeatured && (
                                    <span className="text-[9px] text-brand-gold bg-brand-gold/10 px-1.5 py-0.5 rounded ml-2 font-bold uppercase transition-colors duration-300">
                                      ★ Featured
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4 font-mono font-bold text-slate-600 dark:text-slate-300 transition-colors duration-300">
                                {p.sku || `SKU-SPK-NEON-01`}
                              </td>
                              <td className="px-6 py-4 transition-colors duration-300">{p.category}</td>
                              <td className="px-6 py-4 font-semibold text-brand-purple transition-colors duration-300">{p.soundLevel || '60dB'}</td>
                              <td className="px-6 py-4 font-bold text-brand-gold transition-colors duration-300">
                                ₹{p.discountPrice || p.price}
                                {p.discountPrice && (
                                  <span className="text-[9px] text-slate-500 dark:text-slate-400 line-through block font-normal transition-colors duration-300">₹{p.price}</span>
                                )}
                              </td>
                              <td className="px-6 py-4 font-medium transition-colors duration-300">
                                <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${
                                  isOut ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                                  isLow ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                  'bg-green-500/10 text-green-400 border border-green-500/20'
                                }`}>
                                  {isOut ? 'OUT OF STOCK' : `${p.stock} units`}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right space-x-2 shrink-0 transition-colors duration-300">
                                <button
                                  onClick={() => triggerEditFill(p)}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-orange-500/20 hover:text-brand-orange transition-colors"
                                  title="Edit Product"
                                >
                                  <Edit className="h-4 w-4 transition-colors duration-300" />
                                </button>
                                <button
                                  onClick={() => deleteProduct(p._id || p.id)}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 hover:text-red-500 transition-colors text-white"
                                  title="Delete Product"
                                >
                                  <Trash2 className="h-4 w-4 transition-colors duration-300" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SUB-SCREEN 3: CUSTOMER ORDER MANAGEMENT */}
            {activeMenu === 'orders' && (
              <motion.div 
                key="orders"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6 transition-colors duration-300"
              >
                {/* Search / status filters */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 dark:border-slate-700 pb-4 transition-colors duration-300">
                  <div className="relative w-full sm:w-64 transition-colors duration-300">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500 dark:text-slate-400 transition-colors duration-300" />
                    <input
                      type="text"
                      placeholder="Search Order ID or email..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-900 dark:text-slate-50 placeholder-gray-500 focus:outline-none focus:border-brand-orange transition-colors duration-300"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2 transition-colors duration-300">
                    {['All', 'Pending', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                      <button
                        key={st}
                        onClick={() => setStatusFilter(st)}
                        className={`text-[10px] font-bold px-3.5 py-2 rounded-full border transition-all ${
                          statusFilter === st 
                            ? 'bg-orange-500 border-brand-orange text-white shadow-glow-orange' 
                            : 'glass border-white/10 text-gray-400 hover:text-white'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Orders flow list */}
                <div className="space-y-6 transition-colors duration-300">
                  {searchedOrders.length === 0 ? (
                    <div className="text-center py-12 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md rounded-2xl border border-slate-200 dark:border-slate-700 transition-colors duration-300">
                      <p className="text-xs text-slate-500 dark:text-slate-400 transition-colors duration-300">No matching orders found under filter &quot;{statusFilter}&quot;.</p>
                    </div>
                  ) : (
                    searchedOrders.map((ord) => (
                      <div
                        key={ord._id || ord.id}
                        className={`relative rounded-2xl p-6 space-y-4 shadow-lg transition-all duration-300 ${
                          ord.status === 'Cancelled' 
                            ? 'bg-red-50/50 dark:bg-red-950/10 border border-red-200 dark:border-red-900/30 opacity-75 grayscale-[50%]' 
                            : 'bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md'
                        }`}
                      >
                        {/* Title block */}
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 dark:border-slate-700 pb-3 transition-colors duration-300">
                          <div>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold block transition-colors duration-300">ORDER REFERENCE</span>
                            <span className="font-mono text-xs text-slate-900 dark:text-slate-50 font-bold select-all transition-colors duration-300">{ord._id || ord.id}</span>
                          </div>
                          
                          <div className="flex items-center gap-3 transition-colors duration-300">
                            {ord.status === 'Cancelled' ? (
                              <span className="bg-red-500/10 border border-red-500/20 text-red-500 font-black px-4 py-1.5 rounded-full text-xs tracking-widest uppercase shadow-sm">
                                CANCELLED
                              </span>
                            ) : (
                              <>
                                <span className="text-[10px] text-slate-500 dark:text-slate-400 transition-colors duration-300">Status Control:</span>
                                <select
                                  value={ord.status}
                                  onChange={(e) => handleUpdateStatus(ord._id || ord.id, e.target.value, ord.trackingNumber)}
                                  className="bg-slate-200/80 dark:bg-black/60 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-900 dark:text-slate-50 transition-colors duration-300 focus:outline-none focus:ring-1 focus:ring-brand-orange"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Packed">Packed</option>
                                  <option value="Shipped">Shipped</option>
                                  <option value="Delivered">Delivered</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Customer & Shipping info */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs font-light transition-colors duration-300">
                          <div className="space-y-1 border-r border-slate-200 dark:border-slate-700 pr-4 transition-colors duration-300">
                            <span className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block transition-colors duration-300">Customer</span>
                            <p className="font-bold text-slate-900 dark:text-slate-50 transition-colors duration-300">{ord.user?.name || 'Joy Cracker'}</p>
                            <p className="text-slate-500 dark:text-slate-400 transition-colors duration-300">{ord.user?.email || 'joy@gmail.com'}</p>
                          </div>
                          <div className="space-y-1 border-r border-slate-200 dark:border-slate-700 pr-4 transition-colors duration-300">
                            <span className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block transition-colors duration-300">Licensed Ground Shipping Address</span>
                            <p className="text-slate-900 dark:text-slate-50 transition-colors duration-300">
                              {ord.shippingAddress?.street || '45 Spark Street'}, {ord.shippingAddress?.city || 'Bangalore'}
                            </p>
                            <p className="text-slate-500 dark:text-slate-400 transition-colors duration-300">
                              {ord.shippingAddress?.state || 'Karnataka'} - {ord.shippingAddress?.zip || '560001'}
                            </p>
                          </div>
                          <div className="space-y-1 transition-colors duration-300">
                            <span className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block transition-colors duration-300">Payment & Box Crate Invoice</span>
                            <p className="text-slate-900 dark:text-slate-50 flex items-center gap-1 transition-colors duration-300">
                              Status:{' '}
                              <span className={`font-bold ${ord.isPaid ? 'text-green-400' : 'text-amber-400'}`}>
                                {ord.isPaid ? '✔ PAID (Razorpay Secure)' : '⌛ UNPAID'}
                              </span>
                            </p>
                            <p className="text-slate-500 dark:text-slate-400 transition-colors duration-300">Method: {ord.paymentMethod || 'Razorpay Link'}</p>
                          </div>
                        </div>

                        {/* Cart item listing */}
                        <div className="bg-black/30 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-xs space-y-2 transition-colors duration-300">
                          <span className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block border-b border-slate-200 dark:border-slate-700 pb-1 transition-colors duration-300">
                            Crate Packing Contents
                          </span>
                          {ord.orderItems?.map((item: any) => (
                            <div key={item._id || item.id} className="flex justify-between items-center transition-colors duration-300">
                              <span className="text-slate-600 dark:text-slate-300 font-medium transition-colors duration-300">
                                {item.name} <span className="text-slate-500 dark:text-slate-400 text-[10px] transition-colors duration-300">× {item.qty}</span>
                              </span>
                              <span className="text-slate-900 dark:text-slate-50 font-bold transition-colors duration-300">₹{item.price * item.qty}</span>
                            </div>
                          ))}
                        </div>

                        {/* Invoice & SpeedPost tracking form */}
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs pt-1 transition-colors duration-300">
                          <div className="font-bold text-slate-600 dark:text-slate-300 transition-colors duration-300">
                            GST Invoice Total: <span className="text-brand-gold font-black text-base transition-colors duration-300">₹{ord.totalPrice}</span>
                          </div>

                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const input = e.currentTarget.elements.namedItem('speedPostInput') as HTMLInputElement;
                              handleUpdateStatus(ord._id || ord.id, ord.status, input.value);
                            }}
                            className="flex gap-2 w-full sm:w-auto transition-colors duration-300"
                          >
                            <input
                              type="text"
                              name="speedPostInput"
                              placeholder="SpeedPost ID: SF99382716IN"
                              defaultValue={ord.trackingNumber || ''}
                              className="bg-black/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-50 placeholder-gray-600 focus:outline-none w-full sm:w-56 transition-colors duration-300"
                            />
                            <button
                              type="submit"
                              className="bg-orange-500 hover:bg-brand-gold hover:text-black transition-all text-slate-900 dark:text-slate-50 font-extrabold text-[10px] px-4 py-2 rounded-xl uppercase shrink-0"
                            >
                              Save Tracking ID
                            </button>
                          </form>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {/* SUB-SCREEN 4: INVENTORY TRACKING */}
            {activeMenu === 'inventory' && (
              <motion.div
                key="inventory"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6 transition-colors duration-300"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 transition-colors duration-300">
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center space-y-2 transition-colors duration-300">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase block transition-colors duration-300">Total Items Active</span>
                    <span className="font-display font-black text-3xl text-slate-900 dark:text-slate-50 transition-colors duration-300">{products.length}</span>
                  </div>
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-amber-500/20 text-center space-y-2 transition-colors duration-300">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase block transition-colors duration-300">Low Stock warnings</span>
                    <span className="font-display font-black text-3xl text-amber-400 transition-colors duration-300">{lowStockProducts.length}</span>
                  </div>
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-red-500/20 text-center space-y-2 transition-colors duration-300">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase block transition-colors duration-300">Out of Stock Alerts</span>
                    <span className="font-display font-black text-3xl text-red-500 transition-colors duration-300">
                      {products.filter(p => p.stock === 0).length}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors duration-300">
                  <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 transition-colors duration-300">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 transition-colors duration-300">Warehouse Stocks Level Tracking</h3>
                  </div>
                  <div className="overflow-x-auto transition-colors duration-300">
                    <table className="w-full text-left text-xs text-slate-500 dark:text-slate-400 transition-colors duration-300">
                      <thead className="text-[9px] text-slate-500 dark:text-slate-400 uppercase font-black bg-slate-50 dark:bg-black/20 transition-colors duration-300">
                        <tr>
                          <th className="px-6 py-3 transition-colors duration-300">Product Name</th>
                          <th className="px-6 py-3 transition-colors duration-300">SKU</th>
                          <th className="px-6 py-3 transition-colors duration-300">Stock Progress Bar</th>
                          <th className="px-6 py-3 transition-colors duration-300">Quantity</th>
                          <th className="px-6 py-3 transition-colors duration-300">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 transition-colors duration-300">
                        {products.map(p => {
                          const stockPct = Math.min(100, (p.stock / 100) * 100);
                          const isOut = p.stock === 0;
                          const isLow = p.stock <= 10;
                          return (
                            <tr key={p._id || p.id} className="hover:transition-colors duration-300">
                              <td className="px-6 py-4 font-bold text-slate-900 dark:text-slate-50 transition-colors duration-300">{p.name}</td>
                              <td className="px-6 py-4 font-mono transition-colors duration-300">{p.sku || 'SKU-001'}</td>
                              <td className="px-6 py-4 transition-colors duration-300">
                                <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden max-w-[200px] transition-colors duration-300">
                                  <div 
                                    className={`h-full rounded-full ${
                                      isOut ? 'bg-red-500' : isLow ? 'bg-amber-400' : 'bg-green-500'
                                    }`}
                                    style={{ width: `${stockPct}%` }}
                                  />
                                </div>
                              </td>
                              <td className="px-6 py-4 font-bold transition-colors duration-300">{p.stock} units</td>
                              <td className="px-6 py-4 transition-colors duration-300">
                                <span className={`px-2 py-0.5 rounded-full font-bold text-[8px] border ${
                                  isOut ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                  isLow ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                  'bg-green-500/10 text-green-400 border-green-500/20'
                                }`}>
                                  {isOut ? 'OUT OF STOCK' : isLow ? 'LOW STOCK' : 'EXCELLENT'}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SUB-SCREEN 5: CUSTOMER DB DIRECTORY */}
            {activeMenu === 'customers' && (
              <motion.div 
                key="customers"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6 transition-colors duration-300"
              >
                <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-4 transition-colors duration-300">
                  <div className="relative w-full sm:w-64 transition-colors duration-300">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500 dark:text-slate-400 transition-colors duration-300" />
                    <input
                      type="text"
                      placeholder="Search customers..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-900 dark:text-slate-50 placeholder-gray-500 focus:outline-none focus:border-brand-orange transition-colors duration-300"
                    />
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors duration-300">
                  <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 transition-colors duration-300">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 transition-colors duration-300">Store Customers</h3>
                  </div>
                  <div className="overflow-x-auto transition-colors duration-300">
                    <table className="w-full text-left text-xs text-slate-500 dark:text-slate-400 transition-colors duration-300">
                      <thead className="text-[9px] text-slate-500 dark:text-slate-400 uppercase font-black bg-slate-50 dark:bg-black/20 transition-colors duration-300">
                        <tr>
                          <th className="px-6 py-3 transition-colors duration-300">Customer Profile</th>
                          <th className="px-6 py-3 transition-colors duration-300">Phone</th>
                          <th className="px-6 py-3 transition-colors duration-300">Orders Volume</th>
                          <th className="px-6 py-3 transition-colors duration-300">Total Value spent</th>
                          <th className="px-6 py-3 transition-colors duration-300">Status</th>
                          <th className="px-6 py-3 text-right transition-colors duration-300">Moderations</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 transition-colors duration-300">
                        {searchedUsers.map(u => (
                          <tr key={u.id} className="hover:transition-colors duration-300">
                            <td className="px-6 py-4 transition-colors duration-300">
                              <div>
                                <span className="font-bold text-slate-900 dark:text-slate-50 block transition-colors duration-300">{u.name}</span>
                                <span className="text-[10px] text-slate-500 dark:text-slate-400 transition-colors duration-300">{u.email}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 font-medium transition-colors duration-300">{u.phone}</td>
                            <td className="px-6 py-4 font-semibold transition-colors duration-300">{u.ordersCount} paid orders</td>
                            <td className="px-6 py-4 font-bold text-brand-gold transition-colors duration-300">₹{u.spent}</td>
                            <td className="px-6 py-4 transition-colors duration-300">
                              <span className={`px-2 py-0.5 rounded-full font-bold text-[8px] border ${
                                u.status === 'Active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'
                              }`}>
                                {u.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right transition-colors duration-300">
                              <button
                                onClick={() => toggleCustomerBlock(u.id)}
                                className={`px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase border transition-all ${
                                  u.status === 'Active' 
                                    ? 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/25' 
                                    : 'bg-green-500/10 border-green-500/20 text-green-400 hover:bg-green-500/25'
                                }`}
                              >
                                {u.status === 'Active' ? 'Block User' : 'Unblock User'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SUB-SCREEN 6: FESTIVAL PROMO COUPONS */}
            {activeMenu === 'coupons' && (
              <motion.div 
                key="coupons"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6 transition-colors duration-300"
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 transition-colors duration-300">
                  {/* Coupon Creation Form */}
                  <form onSubmit={handleCouponSubmit} className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 rounded-2xl space-y-4 shadow-lg lg:h-fit text-xs transition-colors duration-300">
                    <h3 className="text-xs font-bold text-brand-gold uppercase tracking-wider transition-colors duration-300">Create Coupon Code</h3>
                    
                    <div className="space-y-1 transition-colors duration-300">
                      <label className="text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">Coupon Code</label>
                      <input
                        type="text"
                        placeholder="FESTIVE30"
                        value={coupCode}
                        onChange={(e) => setCoupCode(e.target.value)}
                        className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-slate-50 transition-colors duration-300"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4 transition-colors duration-300">
                      <div className="space-y-1 transition-colors duration-300">
                        <label className="text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">Discount Style</label>
                        <select
                          value={coupType}
                          onChange={(e) => setCoupType(e.target.value)}
                          className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-slate-50 transition-colors duration-300"
                        >
                          <option value="Percentage">Percentage (%)</option>
                          <option value="Fixed">Fixed Amount (₹)</option>
                        </select>
                      </div>
                      <div className="space-y-1 transition-colors duration-300">
                        <label className="text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">Value</label>
                        <input
                          type="number"
                          value={coupValue}
                          onChange={(e) => setCoupValue(e.target.value)}
                          className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-slate-50 transition-colors duration-300"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1 transition-colors duration-300">
                      <label className="text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">Minimum Order Value (₹)</label>
                      <input
                        type="number"
                        value={coupMinOrder}
                        onChange={(e) => setCoupMinOrder(e.target.value)}
                        className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-slate-50 transition-colors duration-300"
                      />
                    </div>

                    <div className="space-y-1 transition-colors duration-300">
                      <label className="text-slate-500 dark:text-slate-400 font-bold transition-colors duration-300">Expiry Date</label>
                      <input
                        type="date"
                        value={coupExpiry}
                        onChange={(e) => setCoupExpiry(e.target.value)}
                        className="w-full bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-slate-50 transition-colors duration-300"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="w-full py-3 bg-orange-500 hover:bg-brand-gold hover:text-black transition-all rounded-xl text-slate-900 dark:text-slate-50 font-extrabold text-xs shadow-glow-orange cursor-pointer"
                    >
                      {actionLoading ? 'Saving Coupon...' : 'Publish Festival Coupon'}
                    </button>
                  </form>

                  {/* Active Coupons Grid */}
                  <div className="lg:col-span-2 space-y-4 transition-colors duration-300">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 transition-colors duration-300">Published Active Coupons ({coupons.length})</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 transition-colors duration-300">
                      {coupons.map((c) => (
                        <div
                          key={c._id || c.id}
                          className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex justify-between items-center shadow-md relative overflow-hidden transition-colors duration-300"
                        >
                          <div className="space-y-1.5 text-xs transition-colors duration-300">
                            <span className="font-display font-black text-lg text-slate-900 dark:text-slate-50 block font-mono transition-colors duration-300">{c.code}</span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase block transition-colors duration-300">
                              Discount: <span className="text-brand-gold transition-colors duration-300">{c.discountValue}{c.discountType === 'Percentage' ? '%' : '₹'} Off</span>
                            </span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase block transition-colors duration-300">
                              Min Order: ₹{c.minOrderValue || 0}
                            </span>
                            <span className="text-[10px] text-red-400 font-bold block flex items-center gap-1 transition-colors duration-300">
                              <Calendar className="h-3.5 w-3.5 transition-colors duration-300" />
                              Expires: {new Date(c.expiryDate).toLocaleDateString()}
                            </span>
                          </div>

                          <div className="flex flex-col gap-2 shrink-0 items-end transition-colors duration-300">
                            <span className={`px-2 py-0.5 rounded-full font-bold text-[8px] ${
                              c.isActive ? 'bg-green-500/10 text-green-400 border border-green-500/25' : 'bg-red-500/10 text-red-400 border border-red-500/25'
                            }`}>
                              {c.isActive ? 'ACTIVE' : 'DEACTIVATED'}
                            </span>
                            
                            <div className="flex gap-1 transition-colors duration-300">
                              <button
                                onClick={() => toggleCouponState(c._id || c.id)}
                                className="p-1 rounded bg-white/5 hover:bg-orange-500/20 hover:text-brand-orange text-slate-500 dark:text-slate-400 transition-all text-[9px] font-bold uppercase"
                              >
                                Toggle
                              </button>
                              <button
                                onClick={() => deleteCoupon(c._id || c.id)}
                                className="p-1 rounded bg-white/5 hover:bg-red-500/20 hover:text-red-500 text-slate-500 dark:text-slate-400 transition-all text-white"
                              >
                                <Trash2 className="h-3.5 w-3.5 transition-colors duration-300" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SUB-SCREEN 7: ADVANCED SALES ANALYTICS */}
            {activeMenu === 'analytics' && (
              <motion.div 
                key="analytics"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6 transition-colors duration-300"
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 transition-colors duration-300">
                  {/* Revenue Line Chart */}
                  <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 rounded-3xl lg:col-span-2 transition-colors duration-300">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4 transition-colors duration-300">Revenue Growth Curve</h3>
                    <div className="h-64 transition-colors duration-300">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={analytics.monthlySales}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#251d49" />
                          <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: 10 }} />
                          <YAxis stroke="#6b7280" style={{ fontSize: 10 }} />
                          <Tooltip contentStyle={{ backgroundColor: '#110e23' }} />
                          <Line type="monotone" dataKey="revenue" stroke="#ff6200" strokeWidth={3} dot={{ fill: '#d4af37', r: 4 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Order Volumes bar chart */}
                  <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 rounded-3xl transition-colors duration-300">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4 transition-colors duration-300">Order Volumetrics</h3>
                    <div className="h-64 transition-colors duration-300">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={analytics.monthlySales}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#251d49" />
                          <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: 10 }} />
                          <YAxis stroke="#6b7280" style={{ fontSize: 10 }} />
                          <Tooltip contentStyle={{ backgroundColor: '#110e23' }} />
                          <Bar dataKey="orders" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SUB-SCREEN: EXPORTS MODULE */}
            {activeMenu === 'exports' && (
              <motion.div 
                key="exports"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6 transition-colors duration-300"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 dark:border-slate-700 pb-4 transition-colors duration-300">
                  <div>
                    <h2 className="font-display font-black text-2xl text-slate-900 dark:text-slate-50 transition-colors duration-300">Enterprise Export Management</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 transition-colors duration-300">Download operational metrics and database dumps via CSV streams.</p>
                  </div>
                  <button onClick={() => handleExport('all')} disabled={actionLoading} className="mt-4 sm:mt-0 flex items-center gap-2 px-6 py-2.5 bg-brand-gold text-black hover:bg-white font-black rounded-xl shadow-glow-gold transition-all">
                    <FileSpreadsheet className="h-4 w-4 transition-colors duration-300" />
                    {actionLoading ? 'Processing...' : 'Export Complete Database'}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-colors duration-300">
                  {[
                    { type: 'products', title: 'Export Products CSV', desc: 'Full product catalog including stock and pricing.', color: 'border-brand-orange/30' },
                    { type: 'orders', title: 'Export Orders CSV', desc: 'Order history with fulfillment status and values.', color: 'border-brand-gold/30' },
                    { type: 'customers', title: 'Export Customers CSV', desc: 'Active registered users and profile metadata.', color: 'border-brand-purple/30' },
                    { type: 'inventory', title: 'Export Inventory CSV', desc: 'Stock levels and SKU identifiers for warehouse.', color: 'border-brand-cyan/30' },
                    { type: 'sales', title: 'Export Sales Report CSV', desc: 'Aggregated revenue data from paid orders.', color: 'border-green-500/30' }
                  ].map((exportOption) => (
                    <div key={exportOption.type} className={`glass bg-slate-50 dark:bg-slate-800 border ${exportOption.color} p-6 rounded-2xl flex flex-col justify-between h-40 group hover:bg-[#1a1638] transition-colors`}>
                      <div>
                        <h3 className="font-display font-bold text-slate-900 dark:text-slate-50 text-lg group-hover:text-brand-orange transition-colors">{exportOption.title}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 transition-colors duration-300">{exportOption.desc}</p>
                      </div>
                      <button 
                        onClick={() => handleExport(exportOption.type)} 
                        disabled={actionLoading}
                        className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-50 bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg w-max border border-slate-200 dark:border-slate-700 transition-colors duration-300"
                      >
                        <Download className="h-3.5 w-3.5 transition-colors duration-300" />
                        Download
                      </button>
                    </div>
                  ))}
                </div>

                {/* Export Analytics Table */}
                <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden mt-8 transition-colors duration-300">
                  <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 transition-colors duration-300">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 transition-colors duration-300">Export Analytics & Logs</h3>
                  </div>
                  <div className="overflow-x-auto transition-colors duration-300">
                    <table className="w-full text-left text-xs text-slate-500 dark:text-slate-400 transition-colors duration-300">
                      <thead className="text-[9px] text-slate-500 dark:text-slate-400 uppercase font-black bg-slate-50 dark:bg-black/20 transition-colors duration-300">
                        <tr>
                          <th className="px-6 py-3 transition-colors duration-300">Timestamp</th>
                          <th className="px-6 py-3 transition-colors duration-300">Export Type</th>
                          <th className="px-6 py-3 transition-colors duration-300">Exported By</th>
                          <th className="px-6 py-3 transition-colors duration-300">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 transition-colors duration-300">
                        {exportLogs.length === 0 ? (
                          <tr><td colSpan={4} className="px-6 py-4 text-center italic text-slate-500 dark:text-slate-400 transition-colors duration-300">No recent export logs found.</td></tr>
                        ) : (
                          exportLogs.map((log) => (
                            <tr key={log._id} className="hover:transition-colors duration-300">
                              <td className="px-6 py-4 transition-colors duration-300">{new Date(log.createdAt).toLocaleString()}</td>
                              <td className="px-6 py-4 font-bold text-brand-gold transition-colors duration-300">{log.type}</td>
                              <td className="px-6 py-4 text-slate-900 dark:text-slate-50 transition-colors duration-300">{log.exportedByName || log.exportedBy}</td>
                              <td className="px-6 py-4 text-green-400 font-bold transition-colors duration-300">{log.status}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SUB-SCREEN 9: CATEGORIES */}
            {activeMenu === 'categories' && (
              <motion.div 
                key="categories"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6 transition-colors duration-300"
              >
                <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md rounded-2xl p-6 shadow-lg transition-colors duration-300">
                  <div>
                    <h2 className="font-display font-black text-xl text-slate-900 dark:text-slate-50 transition-colors duration-300">Categories Management</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 transition-colors duration-300">Organize and edit storefront categories.</p>
                  </div>
                  <button className="flex items-center gap-2 bg-brand-orange text-white px-4 py-2 rounded-xl font-bold text-xs shadow-glow-orange hover:bg-orange-600 transition-colors">
                    <PlusCircle className="h-4 w-4" /> Add Category
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-colors duration-300">
                  {categories.map((cat) => (
                    <div key={cat._id} className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md rounded-2xl overflow-hidden shadow-lg group">
                      <div className="h-32 bg-slate-200 dark:bg-slate-700 relative">
                        {cat.image && <img src={cat.image} alt={cat.category} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />}
                        <div className="absolute inset-0 bg-black/40" />
                        <div className="absolute bottom-3 left-4">
                          <h3 className="text-white font-bold text-lg">{cat.category}</h3>
                          <span className="text-brand-gold text-[10px] font-bold uppercase tracking-widest bg-black/50 px-2 py-0.5 rounded-full">{cat.productCount} Items</span>
                        </div>
                      </div>
                      <div className="p-4 flex justify-between items-center bg-white dark:bg-slate-800">
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">{cat.slug}</span>
                        <div className="flex gap-2">
                          <button onClick={() => handleEditCategory(cat)} className="p-1.5 text-slate-400 hover:text-brand-orange transition-colors"><Edit className="h-4 w-4" /></button>
                          <button className="p-1.5 text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {categories.length === 0 && (
                    <div className="col-span-full py-12 text-center text-slate-500">No categories found.</div>
                  )}
                </div>
              </motion.div>
            )}

            {/* SUB-SCREEN 10: OFFERS */}
            {activeMenu === 'offers' && (
              <motion.div 
                key="offers"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6 transition-colors duration-300"
              >
                <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md rounded-2xl p-6 shadow-lg transition-colors duration-300">
                  <div>
                    <h2 className="font-display font-black text-xl text-slate-900 dark:text-slate-50 transition-colors duration-300">Special Gift Box</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 transition-colors duration-300">Manage banners, festive discounts, and flash sales.</p>
                  </div>
                  <button onClick={handleCreateOffer} className="flex items-center gap-2 bg-brand-orange text-white px-4 py-2 rounded-xl font-bold text-xs shadow-glow-orange hover:bg-orange-600 transition-colors">
                    <PlusCircle className="h-4 w-4" /> Create Offer
                  </button>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 transition-colors duration-300">
                  {promotionalOffers.length === 0 && (
                    <div className="col-span-full py-12 text-center text-slate-500">No promotional offers found.</div>
                  )}
                  {promotionalOffers.map((offer) => (
                    <div key={offer.id || offer.title} className="bg-gradient-to-r from-brand-orange/10 via-brand-purple/10 to-transparent border border-brand-orange/30 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                      {offer.active && <div className="absolute top-0 right-0 bg-orange-500 text-white text-[10px] font-black px-3 py-1 rounded-bl-xl shadow-glow-orange uppercase">Active Now</div>}
                      <div className="flex items-center gap-4 mb-4">
                        <div className="bg-white/20 dark:bg-black/20 p-3 rounded-full text-brand-orange"><Gift className="h-6 w-6" /></div>
                        <div>
                          <h3 className="font-bold text-lg text-slate-900 dark:text-slate-50">{offer.title || 'Untitled Offer'}</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">CODE: {offer.code || 'None'}</p>
                        </div>
                      </div>
                      <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 bg-white/50 dark:bg-black/20 p-4 rounded-xl">
                        {offer.comboFeatures?.split('\n').map((f: string, i: number) => <p key={i}>• {f}</p>)}
                      </div>
                      <div className="mt-4 flex justify-end gap-2">
                        <button onClick={() => handleEditOffer(offer)} className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-lg text-xs font-bold transition-colors">Edit Offer</button>
                        <button onClick={() => handleDeleteOffer(offer.id)} className="px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg text-xs font-bold transition-colors">Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* SUB-SCREEN 8: SYSTEM SETTINGS */}
            {activeMenu === 'settings' && (
              <motion.div 
                key="settings"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="max-w-2xl mx-auto bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-3xl p-6 sm:p-8 space-y-6 text-xs transition-colors duration-300"
              >
                <h2 className="font-display font-black text-xl text-slate-900 dark:text-slate-50 flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-700 pb-3 transition-colors duration-300">
                  <Settings className="h-5 w-5 text-orange-500 transition-colors duration-300" />
                  Console Operational Settings
                </h2>

                <div className="space-y-4 transition-colors duration-300">
                  <div className="space-y-1 transition-colors duration-300">
                    <span className="font-bold text-slate-500 dark:text-slate-400 transition-colors duration-300">Current Operator Node ID:</span>
                    <p className="font-mono text-slate-900 dark:text-slate-50 p-2.5 rounded-xl bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 select-all transition-colors duration-300">
                      sf_node_{user._id || 'admin_operator_1'}
                    </p>
                  </div>
                  
                  <div className="space-y-1 transition-colors duration-300">
                    <span className="font-bold text-slate-500 dark:text-slate-400 transition-colors duration-300">Security Access Level:</span>
                    <p className="font-bold text-brand-gold uppercase p-2.5 rounded-xl bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 transition-colors duration-300">
                      {user.role} Authorization Token Allowed
                    </p>
                  </div>

                  <div className="space-y-1 transition-colors duration-300">
                    <span className="font-bold text-slate-500 dark:text-slate-400 transition-colors duration-300">Sivakasi Warehouse Dispatch Syncing:</span>
                    <p className="text-green-400 font-semibold p-2.5 rounded-xl bg-green-500/5 border border-green-500/10 flex items-center gap-1.5 text-white transition-colors duration-300">
                      <Check className="h-4 w-4 transition-colors duration-300" />
                      Active cluster sync established with standard double-walled CORRUGATED crating protocols.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-4">
                    <h3 className="font-bold text-slate-900 dark:text-slate-50 text-sm">Universal Product Hover Video</h3>
                    <p className="text-slate-500 dark:text-slate-400">Replace the default product preview video across the entire catalog without manually editing individual products.</p>
                    
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={universalVideoUrl}
                        onChange={(e) => setUniversalVideoUrl(e.target.value)}
                        placeholder="e.g. /previews/crackers-blast.mp4 or https://..."
                        className="flex-1 bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-slate-50 focus:border-brand-orange outline-none transition-colors"
                      />
                      <button
                        onClick={handleUpdateUniversalVideo}
                        disabled={actionLoading}
                        className="bg-brand-orange hover:bg-brand-gold hover:text-black transition-all px-6 py-3 rounded-xl font-bold shadow-glow-orange text-white"
                      >
                        {actionLoading ? 'Updating...' : 'Set Universal Video'}
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      addToast('Sync logs cleared. Credentials secure.', 'success');
                    }}
                    className="w-full py-3.5 bg-orange-500 hover:bg-brand-gold hover:text-black font-extrabold transition-all text-slate-900 dark:text-slate-50 rounded-xl uppercase shadow-glow-orange cursor-pointer"
                  >
                    Clear operator caches
                  </button>
                </div>
              </motion.div>
            )}

            {/* CATEGORY EDIT MODAL */}
            {editingCategory && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setEditingCategory(null)} />
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-md p-6 relative z-10 shadow-2xl"
                >
                  <button onClick={() => setEditingCategory(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 dark:hover:text-white">
                    <X className="h-5 w-5" />
                  </button>
                  <h3 className="text-xl font-black text-slate-900 dark:text-slate-50 mb-4">Edit Category</h3>
                  <form onSubmit={handleSaveCategory} className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Category Name</label>
                      <input type="text" name="category" defaultValue={editingCategory.category} className="w-full mt-1 bg-white dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Slug</label>
                      <input type="text" name="slug" defaultValue={editingCategory.slug} className="w-full mt-1 bg-white dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Category Image URL or Local Upload</label>
                      <input type="text" name="image" defaultValue={editingCategory.image} placeholder="Paste Unsplash URL or upload below" className="w-full mt-1 bg-white dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange mb-2" />
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              if (ev.target?.result) {
                                setCategoryImageBase64(ev.target.result as string);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="w-full text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-orange-50 file:text-brand-orange hover:file:bg-orange-100 dark:file:bg-orange-500/10 dark:hover:file:bg-orange-500/20"
                      />
                      {categoryImageBase64 && (
                        <div className="mt-2 text-xs text-brand-orange font-bold flex items-center gap-1">
                          <Check className="h-3 w-3" /> Local image selected and ready to save.
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Sub Categories (comma separated)</label>
                      <textarea name="subCategories" rows={2} defaultValue={editingCategory.subCategories?.join(', ')} placeholder="e.g. Flower Pots, Rockets" className="w-full mt-1 bg-white dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange" />
                    </div>
                    <button type="submit" disabled={actionLoading} className="w-full bg-brand-orange hover:bg-orange-600 text-white font-bold py-3 rounded-xl shadow-glow-orange transition-colors">
                      {actionLoading ? 'Saving Changes...' : 'Save Changes'}
                    </button>
                  </form>
                </motion.div>
              </div>
            )}

            {/* OFFER EDIT MODAL */}
            {editingOffer && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setEditingOffer(null)} />
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-md p-6 relative z-10 shadow-2xl"
                >
                  <button onClick={() => setEditingOffer(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 dark:hover:text-white">
                    <X className="h-5 w-5" />
                  </button>
                  <h3 className="text-xl font-black text-slate-900 dark:text-slate-50 mb-4">Edit Offer</h3>
                  <form onSubmit={handleSaveOffer} className="space-y-4 h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                    <div>
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Badge Text</label>
                      <input type="text" name="badge" defaultValue={editingOffer.badge} className="w-full mt-1 bg-white dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Main Title</label>
                      <input type="text" name="title" defaultValue={editingOffer.title} className="w-full mt-1 bg-white dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Description</label>
                      <textarea name="description" defaultValue={editingOffer.description} rows={3} className="w-full mt-1 bg-white dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Promo Code (Highlighted Text)</label>
                      <input type="text" name="code" defaultValue={editingOffer.code} className="w-full mt-1 bg-white dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange" />
                    </div>
                    <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-50 mb-3">Combo Box Details</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Combo Title</label>
                          <input type="text" name="comboTitle" defaultValue={editingOffer.comboTitle} className="w-full mt-1 bg-white dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange" />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Current Price (₹)</label>
                          <input type="number" name="comboPrice" defaultValue={editingOffer.comboPrice} className="w-full mt-1 bg-white dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange" />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Old Price (₹) [Strikethrough]</label>
                          <input type="number" name="comboOldPrice" defaultValue={editingOffer.comboOldPrice} className="w-full mt-1 bg-white dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange" />
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Combo Features (One per line)</label>
                      <textarea name="comboFeatures" defaultValue={editingOffer.comboFeatures} rows={4} className="w-full mt-1 bg-white dark:bg-black/40 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-orange" />
                    </div>
                    <div className="flex items-center gap-3 mt-4">
                      <input type="checkbox" name="active" defaultChecked={editingOffer.active} id="offer-active" className="w-4 h-4 text-brand-orange accent-brand-orange" />
                      <label htmlFor="offer-active" className="text-sm font-bold text-slate-900 dark:text-slate-50">Offer is currently Active on Storefront</label>
                    </div>
                    <button type="submit" disabled={actionLoading} className="w-full bg-brand-orange hover:bg-orange-600 text-white font-bold py-3 rounded-xl shadow-glow-orange transition-colors">
                      {actionLoading ? 'Saving...' : 'Save Offer'}
                    </button>
                  </form>
                </motion.div>
              </div>
            )}

          </AnimatePresence>
        )}
      </main>
    </div>
  );
}
