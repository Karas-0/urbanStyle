import { api } from './api';

interface LoginResponse {
  success: boolean;
  data: {
    access_token: string;
    refresh_token: string;
    user: { id: string; email: string };
  };
}

export const authApi = {
  login: async (email: string, password: string) => {
    const { data } = await api.post<LoginResponse>('/api/auth/login', { email, password });
    localStorage.setItem('access_token', data.data.access_token);
    return data.data;
  },

  logout: async () => {
    await api.post('/api/auth/logout').catch(() => {});
    localStorage.removeItem('access_token');
  },

  getMe: async () => {
    const { data } = await api.get<{ success: boolean; data: { id: string; email: string } }>('/api/auth/me');
    return data.data;
  },
};
