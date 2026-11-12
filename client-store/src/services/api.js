import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach auth token if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth API ────────────────────────────────────────────────

export const authAPI = {
  // Login with credentials & assigned store
  login: (credentials) => api.post('/auth/login', credentials),

  // Get current authenticated user details
  getCurrentUser: () => api.get('/auth/me'),

  // Logout
  logout: () => api.post('/auth/logout'),
};

// ─── User Profile API ────────────────────────────────────────

export const userAPI = {
  // Update personal details & preferences
  updateProfile: (data) => api.put('/users/profile', data),

  // Change account password
  changePassword: (data) => api.put('/users/change-password', data),
};

// ─── Booking API ─────────────────────────────────────────────

export const bookingAPI = {
  // Get all bookings for the current store
  getAll: (params = {}) => api.get('/bookings', { params }),

  // Get a single booking by ID
  getById: (id) => api.get(`/bookings/${id}`),

  // Create a new booking
  create: (data) => api.post('/bookings', data),

  // Update an existing booking
  update: (id, data) => api.put(`/bookings/${id}`, data),

  // Cancel a booking
  cancel: (id, reason) => api.patch(`/bookings/${id}/cancel`, { reason }),

  // Get booking status history
  getStatusHistory: (id) => api.get(`/bookings/${id}/status-history`),
};

// ─── Store API ───────────────────────────────────────────────

export const storeAPI = {
  // Get all stores
  getAll: () => api.get('/stores'),

  // Get store by ID
  getById: (id) => api.get(`/stores/${id}`),
};

// ─── Item API ────────────────────────────────────────────────

export const itemAPI = {
  // Get all items
  getAll: () => api.get('/items'),

  // Get item by ID
  getById: (id) => api.get(`/items/${id}`),
};

export default api;

