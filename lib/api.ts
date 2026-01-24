// API configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

// Helper function for API requests
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }))
    throw new Error(error.error || `HTTP error! status: ${response.status}`)
  }

  const data = await response.json()
  return data.data || data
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

  create: async (product: any) => {
    return apiRequest<any>('/products/', {
      method: 'POST',
      body: JSON.stringify(product),
    })
  },

  update: async (id: string, product: any) => {
    return apiRequest<any>(`/products/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(product),
    })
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
