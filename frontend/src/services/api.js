import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login/json', credentials),
  getCurrentUser: () => api.get('/users/me'),
}

export const userAPI = {
  updateCurrentUser: (userData) => api.put('/users/me', userData),
}

// Medicine API
export const medicineAPI = {
  searchMedicines: (query) => api.get(`/medicines?search=${query}`),
  searchNearby: (searchData) => api.post('/medicines/search-nearby', searchData),
  smartSearch: (searchData) => api.post('/medicines/smart-search', searchData),
  getMedicineAvailability: (medicineId, latitude, longitude, maxDistance = 10) =>
    api.get(`/medicines/${medicineId}/availability`, {
      params: { latitude, longitude, max_distance_km: maxDistance },
    }),
  createMedicine: (medicineData) => api.post('/medicines', medicineData),
}

export const prescriptionAPI = {
  upload: (formData) =>
    api.post('/prescriptions/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),
  getMine: () => api.get('/prescriptions/me'),
  getQueue: () => api.get('/prescriptions/queue'),
  verify: (prescriptionId, data) => api.put(`/prescriptions/${prescriptionId}/verify`, data),
}

// Pharmacy API
export const pharmacyAPI = {
  getNearbyPharmacies: (latitude, longitude, maxDistance = 10) =>
    api.get('/pharmacies/nearby', {
      params: { latitude, longitude, max_distance_km: maxDistance },
    }),
  getPharmacy: (pharmacyId) => api.get(`/pharmacies/${pharmacyId}`),
  createPharmacy: (pharmacyData) => api.post('/pharmacies', pharmacyData),
  verifyPharmacy: (pharmacyId) => api.put(`/pharmacies/${pharmacyId}/verify`),
  togglePharmacyStatus: (pharmacyId) => api.put(`/pharmacies/${pharmacyId}/toggle-status`),
  getInventory: (pharmacyId) => api.get(`/pharmacies/${pharmacyId}/inventory`),
  addInventory: (pharmacyId, inventoryData) =>
    api.post(`/pharmacies/${pharmacyId}/inventory`, inventoryData),
  updateInventory: (pharmacyId, inventoryId, inventoryData) =>
    api.put(`/pharmacies/${pharmacyId}/inventory/${inventoryId}`, inventoryData),
  deleteInventory: (pharmacyId, inventoryId) =>
    api.delete(`/pharmacies/${pharmacyId}/inventory/${inventoryId}`),
}

// Order API
export const orderAPI = {
  createOrder: (orderData) => api.post('/orders', orderData),
  getOrders: () => api.get('/orders'),
  getOrder: (orderId) => api.get(`/orders/${orderId}`),
  updateOrderStatus: (orderId, status) =>
    api.put(`/orders/${orderId}/status`, { status }),
}

// WebSocket connection
export const createWebSocket = (endpoint, token) => {
  const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/api/ws'
  return new WebSocket(`${WS_URL}${endpoint}?token=${token}`)
}

export default api
