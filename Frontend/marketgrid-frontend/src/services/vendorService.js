import api from './api';

export const vendorService = {
  // POST /api/vendors/register
  registerVendor: async (vendorData) => {
    const response = await api.post('/api/vendors/register', vendorData);
    return response.data;
  },

  // GET /api/vendors
  getAllVendors: async () => {
    const response = await api.get('/api/vendors');
    return response.data;
  },

  // GET /api/vendors/{id}
  getVendorById: async (id) => {
    const response = await api.get(`/api/vendors/${id}`);
    return response.data;
  },

  // GET /api/vendors/by-user/{userId}
  getVendorByUserId: async (userId) => {
    const response = await api.get(`/api/vendors/by-user/${userId}`);
    return response.data;
  },

  // PUT /api/vendors/{id}
  updateVendor: async (id, vendorData) => {
    const response = await api.put(`/api/vendors/${id}`, vendorData);
    return response.data;
  },

  // DELETE /api/vendors/{id}
  deleteVendor: async (id) => {
    const response = await api.delete(`/api/vendors/${id}`);
    return response.data;
  },

  // PUT /api/vendors/{id}/activate
  activateVendor: async (id) => {
    const response = await api.put(`/api/vendors/${id}/activate`);
    return response.data;
  },

  // PUT /api/vendors/{id}/suspend
  suspendVendor: async (id) => {
    const response = await api.put(`/api/vendors/${id}/suspend`);
    return response.data;
  },
};

export default vendorService;
