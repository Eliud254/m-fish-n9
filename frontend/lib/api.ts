// Unified API configuration for M-Fish Frontend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

// Retrieve stored JWT authentication token matched to the current portal
function getAuthHeader(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  const path = window.location.pathname || ''
  let token: string | null = null

  if (path.startsWith('/admin')) {
    token = localStorage.getItem('adminToken') || localStorage.getItem('staffToken') || localStorage.getItem('token')
  } else if (path.startsWith('/rider') || path.startsWith('/kitchen')) {
    token = localStorage.getItem('staffToken') || localStorage.getItem('riderToken') || localStorage.getItem('kitchenToken') || localStorage.getItem('adminToken')
  } else {
    token = localStorage.getItem('customerToken') || localStorage.getItem('staffToken') || localStorage.getItem('adminToken') || localStorage.getItem('token')
  }

  return token ? { Authorization: `Bearer ${token}` } : {}
}

// Automatically refresh JWT access token if expired
async function refreshAccessToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null
  const refreshToken =
    localStorage.getItem('adminRefreshToken') ||
    localStorage.getItem('customerRefreshToken') ||
    localStorage.getItem('refreshToken')

  if (!refreshToken) return null

  try {
    const res = await fetch(`${API_BASE_URL}/auth/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: refreshToken }),
    })

    if (res.ok) {
      const data = await res.json()
      if (data.access) {
        if (localStorage.getItem('adminToken')) {
          localStorage.setItem('adminToken', data.access)
        } else if (localStorage.getItem('customerToken')) {
          localStorage.setItem('customerToken', data.access)
        } else if (localStorage.getItem('riderToken')) {
          localStorage.setItem('riderToken', data.access)
        } else if (localStorage.getItem('kitchenToken')) {
          localStorage.setItem('kitchenToken', data.access)
        } else {
          localStorage.setItem('token', data.access)
        }
        return data.access
      }
    }
  } catch {}

  return null
}

// Helper function for API requests
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`
  let authHeaders = getAuthHeader()

  try {
    let response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
        ...options.headers,
      },
    })

    if (response.status === 401) {
      const newToken = await refreshAccessToken()
      if (newToken) {
        response = await fetch(url, {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${newToken}`,
            ...options.headers,
          },
        })
      }
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        error: `Server error (${response.status})`,
        detail: 'The Django backend returned an error.'
      }))
      throw new Error(error.detail || error.error || `HTTP error! status: ${response.status}`)
    }

    if (response.status === 204) {
      return null as T
    }

    const text = await response.text()
    if (!text || !text.trim()) {
      return null as T
    }

    const data = JSON.parse(text)
    if (data && typeof data === 'object') {
      if (data.results !== undefined) return data.results
      if (data.data !== undefined) return data.data
    }
    return data
  } catch (error: any) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        `Cannot connect to backend API at ${API_BASE_URL}. Please ensure the Django server is running on port 8000.`
      )
    }
    throw error
  }
}

// Products API
export const productsApi = {
  getAll: async (params?: { category?: string; search?: string; popular?: boolean }) => {
    const queryParams = new URLSearchParams()
    if (params?.category) queryParams.append('category', params.category)
    if (params?.search) queryParams.append('search', params.search)
    if (params?.popular !== undefined) queryParams.append('popular', String(params.popular))

    const query = queryParams.toString()
    return apiRequest<any[]>(`/products/${query ? `?${query}` : ''}`)
  },

  getById: async (id: string) => apiRequest<any>(`/products/${id}/`),

  create: async (product: any, imageFile?: File) => {
    let authHeaders = getAuthHeader()
    if (imageFile) {
      const formData = new FormData()
      formData.append('image_file', imageFile)
      Object.entries(product).forEach(([k, v]) => {
        if (v !== undefined && v !== null) formData.append(k, String(v))
      })

      const url = `${API_BASE_URL}/products/`
      const res = await fetch(url, {
        method: 'POST',
        headers: { ...authHeaders },
        body: formData,
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Error creating product' }))
        throw new Error(err.detail || err.error || 'Failed to create product')
      }
      return res.json()
    }
    return apiRequest<any>('/products/', { method: 'POST', body: JSON.stringify(product) })
  },

  update: async (id: string, product: any, imageFile?: File) => {
    let authHeaders = getAuthHeader()
    if (imageFile) {
      const formData = new FormData()
      formData.append('image_file', imageFile)
      Object.entries(product).forEach(([k, v]) => {
        if (v !== undefined && v !== null) formData.append(k, String(v))
      })

      const url = `${API_BASE_URL}/products/${id}/`
      const res = await fetch(url, {
        method: 'PUT',
        headers: { ...authHeaders },
        body: formData,
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Error updating product' }))
        throw new Error(err.detail || err.error || 'Failed to update product')
      }
      return res.json()
    }
    return apiRequest<any>(`/products/${id}/`, { method: 'PUT', body: JSON.stringify(product) })
  },

  delete: async (id: string) => apiRequest<void>(`/products/${id}/`, { method: 'DELETE' }),
}

// Orders API
export const ordersApi = {
  getAll: async (params?: { status?: string; search?: string; customer?: string }) => {
    const queryParams = new URLSearchParams()
    if (params?.status) queryParams.append('status', params.status)
    if (params?.search) queryParams.append('search', params.search)
    if (params?.customer) queryParams.append('customer', params.customer)

    const query = queryParams.toString()
    return apiRequest<any[]>(`/orders/${query ? `?${query}` : ''}`)
  },

  getById: async (id: string) => apiRequest<any>(`/orders/${id}/`),

  create: async (order: any) => apiRequest<any>('/orders/', { method: 'POST', body: JSON.stringify(order) }),

  cancel: async (id: string, reason?: string) =>
    apiRequest<any>(`/orders/${id}/cancel/`, {
      method: 'POST',
      body: JSON.stringify({ reason: reason || 'Customer requested cancellation' }),
    }),

  updateStatus: async (id: string, status: string) =>
    apiRequest<any>(`/orders/${id}/update_status/`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),

  update: async (id: string, orderData: any) =>
    apiRequest<any>(`/orders/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(orderData),
    }),
}

// Customers API
export const customersApi = {
  getAll: async (params?: { search?: string }) => {
    const queryParams = new URLSearchParams()
    if (params?.search) queryParams.append('search', params.search)
    const query = queryParams.toString()
    return apiRequest<any[]>(`/customers/${query ? `?${query}` : ''}`)
  },

  getById: async (id: string) => apiRequest<any>(`/customers/${id}/`),
}

// Analytics API
export const analyticsApi = {
  getStats: async () => apiRequest<any>('/analytics/stats/'),
}

// Payments API
export const paymentsApi = {
  initiate: async (data: { order_id: string; phone_number: string }) =>
    apiRequest<any>('/payments/initiate/', { method: 'POST', body: JSON.stringify(data) }),

  getStatus: async (orderId: string) => apiRequest<any>(`/payments/status/${orderId}/`),

  retry: async (orderId: string, phoneNumber: string) =>
    apiRequest<any>(`/payments/retry/${orderId}/`, {
      method: 'POST',
      body: JSON.stringify({ phone_number: phoneNumber }),
    }),

  cancel: async (orderId: string) => apiRequest<any>('/payments/cancel/', { method: 'POST' }),
}

// Riders API (Admin)
export const ridersApi = {
  getAll: async (params?: { status?: string; search?: string }) => {
    const q = new URLSearchParams()
    if (params?.status) q.append('status', params.status)
    if (params?.search) q.append('search', params.search)
    const query = q.toString()
    return apiRequest<any[]>(`/riders/${query ? `?${query}` : ''}`)
  },
  getById: async (id: string) => apiRequest<any>(`/riders/${id}/`),
  approve: async (id: string) => apiRequest<any>(`/riders/${id}/approve/`, { method: 'POST' }),
  suspend: async (id: string, reason?: string) =>
    apiRequest<any>(`/riders/${id}/suspend/`, { method: 'POST', body: JSON.stringify({ reason }) }),
  reactivate: async (id: string) => apiRequest<any>(`/riders/${id}/reactivate/`, { method: 'POST' }),
  resetAccess: async (id: string) => apiRequest<any>(`/riders/${id}/reset_access/`, { method: 'POST' }),
  getDeliveries: async (id: string) => apiRequest<any[]>(`/riders/${id}/deliveries/`),
  getEarnings: async (id: string) => apiRequest<any>(`/riders/${id}/earnings/`),
}

// Rider API (Rider App / Mobile PWA)
export const riderApi = {
  getMe: async () => apiRequest<any>('/riders/me/'),
  toggleOnline: async () => apiRequest<any>('/riders/toggle_online/', { method: 'POST' }),
  updateLocation: async (location: { latitude: number; longitude: number; accuracy?: number }) =>
    apiRequest<any>('/riders/update_location/', { method: 'POST', body: JSON.stringify(location) }),
  getAvailableDeliveries: async () => apiRequest<any[]>('/riders/available_deliveries/'),
  acceptDelivery: async (orderId: string) =>
    apiRequest<any>(`/riders/deliveries/${orderId}/accept/`, { method: 'POST' }),
  pickupDelivery: async (orderId: string) =>
    apiRequest<any>(`/riders/deliveries/${orderId}/pickup/`, { method: 'POST' }),
  deliverOrder: async (orderId: string) =>
    apiRequest<any>(`/riders/deliveries/${orderId}/deliver/`, { method: 'POST' }),
}

// Inventory API
export const inventoryApi = {
  getAll: async (params?: { category?: string; status?: string; search?: string }) => {
    const q = new URLSearchParams()
    if (params?.category) q.append('category', params.category)
    if (params?.status) q.append('status', params.status)
    if (params?.search) q.append('search', params.search)
    const query = q.toString()
    return apiRequest<any[]>(`/inventory/${query ? `?${query}` : ''}`)
  },
  getById: async (id: string) => apiRequest<any>(`/inventory/${id}/`),
  addStock: async (id: string, quantity: number, note?: string) =>
    apiRequest<any>(`/inventory/${id}/add_stock/`, { method: 'POST', body: JSON.stringify({ quantity, note }) }),
  removeStock: async (id: string, quantity: number, note?: string) =>
    apiRequest<any>(`/inventory/${id}/remove_stock/`, { method: 'POST', body: JSON.stringify({ quantity, note }) }),
  adjustStock: async (id: string, quantity: number, reason: string) =>
    apiRequest<any>(`/inventory/${id}/adjust/`, { method: 'POST', body: JSON.stringify({ quantity, reason }) }),
  recordWaste: async (id: string, quantity: number, reason: string) =>
    apiRequest<any>(`/inventory/${id}/waste/`, { method: 'POST', body: JSON.stringify({ quantity, reason }) }),
  getHistory: async (id: string) => apiRequest<any[]>(`/inventory/${id}/history/`),
  getSummary: async () => apiRequest<any>('/inventory/summary/'),
}

// Kitchen API
export const kitchenApi = {
  getAll: async () => apiRequest<any[]>('/kitchens/'),
  getById: async (id: string) => apiRequest<any>(`/kitchens/${id}/`),
  create: async (data: { name: string; street?: string; city?: string; open_time?: string; close_time?: string }) =>
    apiRequest<any>('/kitchens/', { method: 'POST', body: JSON.stringify(data) }),
  update: async (id: string, data: any) =>
    apiRequest<any>(`/kitchens/${id}/`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: async (id: string) => apiRequest<void>(`/kitchens/${id}/`, { method: 'DELETE' }),
  getMyKitchen: async () => apiRequest<any>('/kitchens/my_kitchen/'),
  getQueue: async () => apiRequest<any[]>('/kitchens/queue/'),
  acceptOrder: async (orderId: string) =>
    apiRequest<any>(`/kitchens/orders/${orderId}/accept/`, { method: 'POST' }),
  prepareOrder: async (orderId: string) =>
    apiRequest<any>(`/kitchens/orders/${orderId}/prepare/`, { method: 'POST' }),
  readyOrder: async (orderId: string) =>
    apiRequest<any>(`/kitchens/orders/${orderId}/ready/`, { method: 'POST' }),
  getStaff: async (id: string) => apiRequest<any[]>(`/kitchens/${id}/staff/`),
  getMenu: async (id: string) => apiRequest<any[]>(`/kitchens/${id}/menu/`),
  getInventory: async (id: string) => apiRequest<any[]>(`/kitchens/${id}/inventory/`),
  getPerformance: async (id: string) => apiRequest<any>(`/kitchens/${id}/performance/`),
  updateStatus: async (id: string, status: string) =>
    apiRequest<any>(`/kitchens/${id}/status/`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  updateHours: async (id: string, hours: any) =>
    apiRequest<any>(`/kitchens/${id}/hours/`, { method: 'PATCH', body: JSON.stringify(hours) }),
}

// Menu API
export const menuApi = {
  getDaily: async () => apiRequest<any>('/menu/daily/'),
  getFeatured: async () => apiRequest<any[]>('/menu/featured/'),
  getByType: async (type: string) => apiRequest<any[]>(`/menu/?type=${type}`),
  updateAvailability: async (productId: string, available: boolean) =>
    apiRequest<any>(`/menu/${productId}/availability/`, { method: 'PATCH', body: JSON.stringify({ available }) }),
  setFeatured: async (productId: string, featured: boolean) =>
    apiRequest<any>(`/menu/${productId}/featured/`, { method: 'PATCH', body: JSON.stringify({ featured }) }),
  reorder: async (items: { id: string; order: number }[]) =>
    apiRequest<any>('/menu/reorder/', { method: 'POST', body: JSON.stringify({ items }) }),
  createPromotion: async (promo: any) =>
    apiRequest<any>('/menu/promotions/', { method: 'POST', body: JSON.stringify(promo) }),
}
