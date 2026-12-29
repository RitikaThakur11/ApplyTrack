import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

/**
 * Extracts a clean human-readable error message from an Axios error.
 */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.response?.data?.errors?.length) {
    return error.response.data.errors.map((err) => err.message).join(', ');
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check if the backend server is running.';
  }
  if (!error.response) {
    return 'Cannot connect to the server. Make sure the backend API is running.';
  }
  return fallback;
}

export const applicationApi = {
  getAll: async (params = {}) => {
    const response = await api.get('/applications', { params });
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/applications/stats');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/applications/${id}`);
    return response.data;
  },

  create: async (payload) => {
    const response = await api.post('/applications', payload);
    return response.data;
  },

  update: async (id, payload) => {
    const response = await api.put(`/applications/${id}`, payload);
    return response.data;
  },

  remove: async (id) => {
    const response = await api.delete(`/applications/${id}`);
    return response.data;
  },
};

export default api;
