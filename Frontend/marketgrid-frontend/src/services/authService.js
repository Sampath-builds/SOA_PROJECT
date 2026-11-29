import api from './api';

export const authService = {
  // POST /api/auth/login?email=...&password=...
  login: async (email, password) => {
    const response = await api.post('/api/auth/login', null, {
      params: { email, password },
    });
    // Response data is the raw JWT token string
    return response.data;
  },

  // POST /api/users/register
  register: async (userData) => {
    const response = await api.post('/api/users/register', userData);
    return response.data;
  },
};

export default authService;
