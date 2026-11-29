import api from './api';

export const orderService = {
  // POST /api/orders
  // requestBody: { shippingAddress: string, items: [{ productId: number, quantity: number }] }
  placeOrder: async (orderRequest) => {
    const response = await api.post('/api/orders', orderRequest);
    return response.data;
  },

  // GET /api/orders/my-orders
  getMyOrders: async () => {
    const response = await api.get('/api/orders/my-orders');
    return response.data;
  },

  // GET /api/orders/{id}
  getOrderById: async (id) => {
    const response = await api.get(`/api/orders/${id}`);
    return response.data;
  },

  // PUT /api/orders/{id}/status?status={status}
  updateOrderStatus: async (id, status) => {
    const response = await api.put(`/api/orders/${id}/status`, null, {
      params: { status },
    });
    return response.data;
  },
};

export default orderService;
