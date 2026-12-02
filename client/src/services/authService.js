import api from './api';
import { STORAGE_KEYS } from './storage';

export const authService = {
  getCachedSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
      const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
      if (!raw || !token) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  async verifySession() {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    if (!token) return null;
    try {
      const { data } = await api.get('/auth/me');
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(data.user));
      return data.user;
    } catch {
      this.logout();
      return null;
    }
  },

  async login({ identifier, email, password, expectedRole }) {
    const { data } = await api.post('/auth/login', {
      identifier: identifier ?? email,
      password,
      expectedRole,
    });
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(data.user));
    localStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
    return data.user;
  },

  async registerStudent(payload) {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(data.user));
    localStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
    return data.user;
  },

  async updateOwnProfile(updates) {
    const { data } = await api.patch('/auth/profile', updates);
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(data.user));
    return data.user;
  },

  async changePassword(currentPassword, newPassword) {
    await api.post('/auth/change-password', { currentPassword, newPassword });
    return true;
  },

  async requestPasswordReset(identifier) {
    const { data } = await api.post('/auth/forgot-password', { identifier });
    return data;
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
  },
};
