import api, { setAuthToken } from './api.js';

export const authService = {
  async register({ name, email, password }) {
    const data = await api.post('/auth/register', { name, email, password });
    if (data.data?.token) {
      setAuthToken(data.data.token);
    }
    return data.data;
  },

  async login({ email, password }) {
    const data = await api.post('/auth/login', { email, password });
    if (data.data?.token) {
      setAuthToken(data.data.token);
    }
    return data.data;
  },

  async getCurrentUser() {
    const data = await api.get('/auth/me');
    return data.data?.user;
  },

  logout() {
    setAuthToken(null);
  }
};

export default authService;
