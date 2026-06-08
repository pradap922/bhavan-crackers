import { create } from 'zustand';
import api from '../services/api';
import { io, Socket } from 'socket.io-client';

export interface AppNotification {
  _id: string;
  type: 'NEW_USER_REGISTERED' | 'NEW_ORDER_CREATED';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface NotificationState {
  notifications: AppNotification[];
  unreadCount: number;
  socket: Socket | null;
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  connectSocket: () => void;
  disconnectSocket: () => void;
  addNotification: (notification: AppNotification) => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  socket: null,

  fetchNotifications: async () => {
    try {
      const res = await api.get(`/notifications`);
      const notifications = res.data.data;
      const unreadCount = notifications.filter((n: AppNotification) => !n.isRead).length;
      set({ notifications, unreadCount });
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  },

  markAsRead: async (id: string) => {
    try {
      await api.put(`/notifications/${id}/read`, {});
      const { notifications } = get();
      const updated = notifications.map(n => n._id === id ? { ...n, isRead: true } : n);
      const unreadCount = updated.filter(n => !n.isRead).length;
      set({ notifications: updated, unreadCount });
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  },

  markAllAsRead: async () => {
    try {
      await api.put(`/notifications/mark-all-read`, {});
      const { notifications } = get();
      const updated = notifications.map(n => ({ ...n, isRead: true }));
      set({ notifications: updated, unreadCount: 0 });
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  },

  deleteNotification: async (id: string) => {
    try {
      await api.delete(`/notifications/${id}`);
      const { notifications } = get();
      const updated = notifications.filter(n => n._id !== id);
      const unreadCount = updated.filter(n => !n.isRead).length;
      set({ notifications: updated, unreadCount });
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  },

  addNotification: (notification: AppNotification) => {
    const { notifications } = get();
    // avoid duplicates
    if (notifications.find(n => n._id === notification._id)) return;
    const updated = [notification, ...notifications];
    const unreadCount = updated.filter(n => !n.isRead).length;
    set({ notifications: updated, unreadCount });
  },

  connectSocket: () => {
    if (get().socket) return;
    
    // We assume backend is on same domain/port in prod, or specific port in dev
    const backendUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:5000';
    
    const socket = io(backendUrl, {
      withCredentials: true,
      transports: ['websocket', 'polling']
    });

    socket.on('connect', () => {
      console.log('Notification socket connected');
    });

    socket.on('notification', (data: AppNotification) => {
      get().addNotification(data);
      // Optional: If there is a global toast store, we can trigger it here, but it's better to do in a React component that listens to the store or socket.
      // E.g. dispatch a custom event
      if (typeof window !== 'undefined') {
        const event = new CustomEvent('app-notification', { detail: data });
        window.dispatchEvent(event);
      }
    });

    set({ socket });
  },

  disconnectSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null });
    }
  }
}));
