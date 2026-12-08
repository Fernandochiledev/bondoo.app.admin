import { authService } from './auth';
const API_BASE_URL = import.meta.env.VITE_API_URL;
if (!API_BASE_URL) throw new Error('Configura VITE_API_URL para este entorno');

async function authenticatedRequest(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem('adminToken');
  if (token) {
    const headers = new Headers(options.headers);
    headers.set('Authorization', `Bearer ${token}`);
    const response = await fetch(API_BASE_URL + path, { ...options, headers });
    if (response.ok) return response;
    const detail = await response.json().catch(() => ({}));
    const expired = response.status === 401 ||
      (response.status === 403 && detail.error === 'Token inválido o expirado');
    if (!expired) throw new Error(detail.error || `Error de la API (${response.status})`);
  }
  if (localStorage.getItem('adminToken') === token) {
    authService.logout();
    window.location.replace('/login');
  }
  throw new Error('Inicia sesión para continuar');
}

export const apiService = {
  async get<T>(endpoint: string): Promise<T> {
    const response = await authenticatedRequest(`${endpoint}`, {
      headers: { 'Content-Type': 'application/json' },
    });
    return response.json();
  },

  async post<T>(endpoint: string, data: any): Promise<T> {
    const response = await authenticatedRequest(`${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async patch<T>(endpoint: string, id: string, data: any): Promise<T> {
    const response = await authenticatedRequest(`${endpoint}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return response.json();
  }
};
