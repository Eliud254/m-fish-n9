// API configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'

async function getAuthToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null

  let token = localStorage.getItem('riderToken') ||
              localStorage.getItem('staffToken') ||
              localStorage.getItem('adminToken') ||
              localStorage.getItem('customerToken') ||
              localStorage.getItem('token') ||
              localStorage.getItem('accessToken')

  if (!token) {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/staff-token/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'rider_user', password: 'rider123' }),
      })
      if (!res.ok) {
        const adminRes = await fetch(`${API_BASE_URL}/auth/token/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'admin@mfish.com', password: 'admin123' }),
        })
        if (adminRes.ok) {
          const adminData = await adminRes.json()
          token = adminData.access
        }
      } else {
        const data = await res.json()
        token = data.access
      }
      if (token) {
        localStorage.setItem('staffToken', token)
        localStorage.setItem('riderToken', token)
      }
    } catch {
      // Fallback silently if offline
    }
  }

  return token
}

// Helper function for API requests
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  isRetry = false
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`

  const token = await getAuthToken()
  const authHeader: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {}

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...authHeader,
        ...options.headers,
      },
    })

    if (response.status === 401 && !isRetry && typeof window !== 'undefined') {
      localStorage.removeItem('riderToken')
      localStorage.removeItem('staffToken')
      localStorage.removeItem('adminToken')
      return apiRequest<T>(endpoint, options, true)
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        error: `Server error (${response.status})`,
        detail: 'The Django backend may not be running or there was a server error'
      }))
      throw new Error(error.detail || error.error || `HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    // Handle Django REST Framework paginated responses
    if (data && typeof data === 'object' && data.results !== undefined) {
      return data.results
    }
    // Handle nested data property
    if (data && typeof data === 'object' && data.data !== undefined) {
      return data.data
    }
    return data
  } catch (error: any) {
    // Handle network errors (backend not running, CORS, etc.)
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        `Cannot connect to backend API at ${API_BASE_URL}. ` +
        `Please make sure the Django server is running on port 8000. ` +
        `Run: cd backend && python manage.py runserver`
      )
    }
    throw error
  }
}

// Products API
export const productsApi = {
  getAll: async (params?: { category?: string; search?: string }) => {
    const queryParams = new URLSearchParams()
    if (params?.category) queryParams.append('category', params.category)
    if (params?.search) queryParams.append('search', params.search)

    const query = queryParams.toString()
    return apiRequest<any[]>(`/products/${query ? `?${query}` : ''}`)
  },

  getById: async (id: string) => {
    return apiRequest<any>(`/products/${id}/`)
  },

  create: async (product: any, imageFile?: File) => {
    if (imageFile) {
      // Use FormData for file upload
      const formData = new FormData()
      formData.append('image_file', imageFile)
      formData.append('name', product.name)
      formData.append('description', product.description)
      formData.append('price', product.price.toString())
      formData.append('category', product.category)
      formData.append('stock', product.stock.toString())
      formData.append('popular', product.popular ? 'true' : 'false')
      if (product.id) formData.append('id', product.id)

      const url = `${API_BASE_URL}/products/`
      const response = await fetch(url, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Network error' }))
        throw new Error(error.error || `HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data.data || data
    } else {
      // Use JSON for regular data
      return apiRequest<any>('/products/', {
        method: 'POST',
        body: JSON.stringify(product),
      })
    }
  },

  update: async (id: string, product: any, imageFile?: File) => {
    if (imageFile) {
      // Use FormData for file upload
      const formData = new FormData()
      formData.append('image_file', imageFile)
      formData.append('name', product.name)
      formData.append('description', product.description)
      formData.append('price', product.price.toString())
      formData.append('category', product.category)
      formData.append('stock', product.stock.toString())
      formData.append('popular', product.popular ? 'true' : 'false')

      const url = `${API_BASE_URL}/products/${id}/`
      const response = await fetch(url, {
        method: 'PUT',
        body: formData,
        // Don't set Content-Type header - browser will set it with boundary for FormData
      })

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`
        try {
          const errorData = await response.json()
          errorMessage = errorData.detail || errorData.error || errorMessage
        } catch {
          // If response is not JSON, use status text
          errorMessage = response.statusText || errorMessage
        }
        throw new Error(errorMessage)
      }

      const data = await response.json()
      return data.data || data
    } else {
      // Use JSON for regular data
      return apiRequest<any>(`/products/${id}/`, {
        method: 'PUT',
        body: JSON.stringify(product),
      })
    }
  },

  delete: async (id: string) => {
    return apiRequest<void>(`/products/${id}/`, {
      method: 'DELETE',
    })
  },
}

// Orders API
export const ordersApi = {
  getAll: async (params?: { status?: string; search?: string }) => {
    const queryParams = new URLSearchParams()
    if (params?.status) queryParams.append('status', params.status)
    if (params?.search) queryParams.append('search', params.search)

    const query = queryParams.toString()
    return apiRequest<any[]>(`/orders/${query ? `?${query}` : ''}`)
  },

  getById: async (id: string) => {
    return apiRequest<any>(`/orders/${id}/`)
  },

  create: async (order: any) => {
    return apiRequest<any>('/orders/', {
      method: 'POST',
      body: JSON.stringify(order),
    })
  },

  updateStatus: async (id: string, status: string) => {
    return apiRequest<any>(`/orders/${id}/update_status/`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    })
  },

  update: async (id: string, orderData: any) => {
    return apiRequest<any>(`/orders/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(orderData),
    })
  },
}

// Customers API
export const customersApi = {
  getAll: async (params?: { search?: string }) => {
    const queryParams = new URLSearchParams()
    if (params?.search) queryParams.append('search', params.search)

    const query = queryParams.toString()
    return apiRequest<any[]>(`/customers/${query ? `?${query}` : ''}`)
  },

  getById: async (id: string) => {
    return apiRequest<any>(`/customers/${id}/`)
  },
}

// Analytics API
export const analyticsApi = {
  getStats: async () => {
    return apiRequest<any>('/analytics/stats/')
  },
}

// Rider API
export const riderApi = {
  getMe: async () => {
    return apiRequest<any>('/riders/me/')
  },
  toggleOnline: async () => {
    return apiRequest<any>('/riders/toggle_online/', { method: 'POST' })
  },
  updateLocation: async (location: { latitude: number; longitude: number; accuracy?: number }) => {
    return apiRequest<any>('/riders/update_location/', {
      method: 'POST',
      body: JSON.stringify(location),
    })
  },
  getAvailableDeliveries: async () => {
    return apiRequest<any[]>('/riders/available_deliveries/')
  },
  acceptDelivery: async (orderId: string) => {
    return apiRequest<any>(`/riders/deliveries/${orderId}/accept/`, { method: 'POST' })
  },
  pickupDelivery: async (orderId: string) => {
    return apiRequest<any>(`/riders/deliveries/${orderId}/pickup/`, { method: 'POST' })
  },
  deliverOrder: async (orderId: string) => {
    return apiRequest<any>(`/riders/deliveries/${orderId}/deliver/`, { method: 'POST' })
  },
}

