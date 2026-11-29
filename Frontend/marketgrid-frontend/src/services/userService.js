import api from './api';

export const userService = {
  // GET /api/users
  getAllUsers: async () => {
    const response = await api.get('/api/users');
    return response.data;
  },

  // GET /api/users/by-email?email={email}
  getUserByEmail: async (email) => {
    const response = await api.get('/api/users/by-email', {
      params: { email },
    });
    return response.data;
  },

  // GET /api/users/{id}
  getUserById: async (id) => {
    const response = await api.get(`/api/users/${id}`);
    return response.data;
  },
};

export default userService;
