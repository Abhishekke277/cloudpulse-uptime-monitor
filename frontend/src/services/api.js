import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

export const fetchServices = (params = {}) => api.get('/services', { params });
export const createService = (payload) => api.post('/services', payload);
export const deleteService = (id) => api.delete(`/services/${id}`);
export const pingService = (id) => api.post(`/services/${id}/ping`);
export const pingAllServices = () => api.post('/services/ping-all');
export const fetchServiceLogs = (id) => api.get(`/services/${id}/logs`);

export default api;