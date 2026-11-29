import api from './api';

export const productService = {
  // GET /api/products
  getAllProducts: async () => {
    const response = await api.get('/api/products');
    return response.data;
  },

  // GET /api/products/{id}
  getProductById: async (id) => {
    const response = await api.get(`/api/products/${id}`);
    return response.data;
  },

  // GET /api/products/vendor/{vendorId}
  getProductsByVendor: async (vendorId) => {
    const response = await api.get(`/api/products/vendor/${vendorId}`);
    return response.data;
  },

  // GET /api/products/search?name={name}
  searchProducts: async (name) => {
    const response = await api.get('/api/products/search', {
      params: { name },
    });
    return response.data;
  },

  // GET /api/products/category/{category}
  getProductsByCategory: async (category) => {
    const response = await api.get(`/api/products/category/${encodeURIComponent(category)}`);
    return response.data;
  },

  // POST /api/products
  createProduct: async (productData) => {
    const response = await api.post('/api/products', productData);
    return response.data;
  },

  // PUT /api/products/{id}
  updateProduct: async (id, productData) => {
    const response = await api.put(`/api/products/${id}`, productData);
    return response.data;
  },

  // DELETE /api/products/{id}
  deleteProduct: async (id) => {
    const response = await api.delete(`/api/products/${id}`);
    return response.data;
  },

  // PUT /api/products/{id}/reduce-stock?quantity={quantity}
  reduceStock: async (id, quantity) => {
    const response = await api.put(`/api/products/${id}/reduce-stock`, null, {
      params: { quantity },
    });
    return response.data;
  },
};

export default productService;
