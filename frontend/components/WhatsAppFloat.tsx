"use client";

import React, { useState, useEffect } from 'react';
import { MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function WhatsAppFloat() {
  const [isOnline, setIsOnline] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const checkBusinessHours = () => {
      // Calculate current time in IST
      const now = new Date();
      // UTC time + 5.5 hours for IST
      const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
      const istDate = new Date(utc + (3600000 * 5.5));
      const hours = istDate.getHours();
      
      // Business hours: 8:00 AM (8) to 9:00 PM (21)
      setIsOnline(hours >= 8 && hours < 21);
    };

    checkBusinessHours();
    // Re-check every minute
    const interval = setInterval(checkBusinessHours, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleClick = (e: React.MouseEvent) => {
    // Track click event (mock or actual tracking if implemented)
    const eventData = {
      timestamp: new Date().toISOString(),
      page: typeof window !== 'undefined' ? window.location.pathname : '',
      userId: (typeof window !== 'undefined' && localStorage.getItem('userId')) || 'anonymous',
      device: typeof navigator !== 'undefined' && /Mobi|Android/i.test(navigator.userAgent) ? 'mobile' : 'desktop'
    };
    
    // Custom event tracking
    console.log('whatsapp_click', eventData);
  };

  const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919790009021';
  const message = `Hi Sri Velan Crackers,

I would like to know more about your products and offers.`;

  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;

  if (!mounted) return null;

  return (
    <div className="fixed bottom-4 left-4 md:bottom-6 md:left-6 z-[9999] flex items-end justify-start">
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            className="absolute bottom-full mb-4 left-0 min-w-max hidden md:block"
          >
            <div className="backdrop-blur-xl bg-white/90 dark:bg-black/90 shadow-2xl border border-gray-200 dark:border-gray-800 rounded-2xl px-5 py-3 flex flex-col items-start gap-1">
              <span className="font-semibold text-gray-800 dark:text-gray-100 whitespace-nowrap text-sm">
                💬 Need Help? Chat With Us
              </span>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-orange-500'}`}></span>
                <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                  {isOnline ? 'Online - Replies instantly' : "We'll reply soon"}
                </span>
              </div>
              {/* Tooltip triangle pointer */}
              <div className="absolute -bottom-2 left-5 w-4 h-4 backdrop-blur-xl bg-white/90 dark:bg-black/90 border-b border-r border-gray-200 dark:border-gray-800 transform rotate-45"></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label="Chat with us on WhatsApp"
        className="relative group flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-green-300 rounded-full"
      >
        {/* Pulse effect */}
        <div className="absolute inset-0 rounded-full bg-[#25D366] opacity-40 animate-[ping_3s_ease-in-out_infinite]" />
        
        {/* Main button */}
        <motion.div 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="relative bg-[#25D366] text-white p-3 md:p-4 rounded-full shadow-lg hover:shadow-2xl transition-shadow flex items-center justify-center"
        >
          <MessageCircle size={28} className="md:w-8 md:h-8" />
        </motion.div>
        
        {/* Mobile status badge */}
        <div className={`absolute -top-1 -right-1 md:hidden w-4 h-4 rounded-full border-2 border-white dark:border-gray-900 ${isOnline ? 'bg-green-500' : 'bg-orange-500'}`}></div>
      </a>
    </div>
  );
}
