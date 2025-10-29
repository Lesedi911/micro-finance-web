import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export async function login(email: string, password: string) {
  const { data } = await api.post('/api/auth/login', { email, password });
  localStorage.setItem('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
  return data;
}

export async function register(payload: { name: string; email: string; password: string }) {
  return api.post('/api/auth/register', payload);
}

export async function getMe() {
  const { data } = await api.get('/api/users/me');
  return data;
}

export async function updateMe(payload: any) {
  const { data } = await api.put('/api/users/me', payload);
  return data;
}

export async function createLoan(payload: { amount: number; termMonths: number; purpose: string }) {
  const { data } = await api.post('/api/loans', payload);
  return data;
}

export async function listLoans() {
  const { data } = await api.get('/api/loans');
  return data;
}

export default api;
