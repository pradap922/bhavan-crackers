import api from '../api';

interface CreateOrderData {
  orderItems: any[];
  shippingAddress: any;
  couponCode?: string;
  paymentMethod: string;
}

export const paymentService = {
  createOrder: async (data: CreateOrderData) => {
    const response = await api.post('/orders', data);
    return response.data;
  },

  verifyPayment: async (orderId: string, razorpayPaymentId: string, razorpaySignature: string) => {
    const response = await api.post('/orders/verify', {
      orderId,
      razorpayPaymentId,
      razorpaySignature
    });
    return response.data;
  },

  fetchOrderDetails: async (orderId: string) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
  }
};
