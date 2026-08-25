// API configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'

// Helper function to retrieve stored JWT authentication token
function getAuthHeader(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  const token =
    localStorage.getItem('adminToken') ||
    localStorage.getItem('customerToken') ||
    localStorage.getItem('token') ||
    localStorage.getItem('staffToken')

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
        } else {
          localStorage.setItem('token', data.access)
        }
        return data.access
      }
    }
  } catch {}

  // If refresh failed, clear expired tokens
  localStorage.removeItem('adminToken')
  localStorage.removeItem('adminRefreshToken')
  localStorage.removeItem('customerToken')
  localStorage.removeItem('customerRefreshToken')
  localStorage.removeItem('token')
  return null
}

// Helper function for API requests
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  let url = `${API_BASE_URL}${endpoint}`
  let authHeaders = getAuthHeader()

  let response: Response | null = null

  try {
    response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
        ...options.headers,
      },
    })
  } catch (err: any) {
    // If primary URL failed (e.g. localhost vs 127.0.0.1 DNS/IPv6 mismatch), try fallback
    const fallbackHost = url.includes('127.0.0.1') ? 'localhost' : '127.0.0.1'
    const fallbackUrl = url.includes('127.0.0.1')
      ? url.replace('127.0.0.1', 'localhost')
      : url.replace('localhost', '127.0.0.1')
    try {
      response = await fetch(fallbackUrl, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
          ...options.headers,
        },
      })
    } catch {
      throw new Error(
        `Cannot connect to backend API at ${API_BASE_URL}. ` +
        `Please make sure the Django server is running on port 8000.`
      )
    }
  }

  if (!response) {
    throw new Error(`Cannot connect to backend API at ${API_BASE_URL}. Please make sure the Django server is running on port 8000.`)
  }

  // Handle token expiration (HTTP 401) with automatic token refresh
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

    if (response.status === 401) {
      localStorage.removeItem('adminToken')
      localStorage.removeItem('adminRefreshToken')
      throw new Error('Your admin session has expired. Please log in again at /admin/login.')
    }

    throw new Error(error.detail || error.error || `HTTP error! status: ${response.status}`)
  }

  // Handle HTTP 204 No Content (e.g. DELETE requests)
  if (response.status === 204) {
    return null as T
  }

  const text = await response.text()
  if (!text || !text.trim()) {
    return null as T
  }

  const data = JSON.parse(text)

  // Handle Django REST Framework paginated responses
  if (data && typeof data === 'object' && data.results !== undefined) {
    return data.results
  }
  // Handle nested data property
  if (data && typeof data === 'object' && data.data !== undefined) {
    return data.data
  }
  return data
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
    let authHeaders = getAuthHeader()
    if (!authHeaders.Authorization) {
      throw new Error('Authentication credentials were not provided. Your session may have expired. Please log in again at /admin/login.')
    }

    if (imageFile) {
      // Use FormData for file upload with Authorization header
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
      let response = await fetch(url, {
        method: 'POST',
        headers: {
          ...authHeaders,
        },
        body: formData,
      })

      if (response.status === 401) {
        const newToken = await refreshAccessToken()
        if (newToken) {
          response = await fetch(url, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${newToken}`,
            },
            body: formData,
          })
        }
      }

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Network error' }))
        if (response.status === 401 || (error.detail && error.detail.includes('Authentication credentials'))) {
          throw new Error('Authentication credentials were not provided. Your admin session has expired. Please log in again at /admin/login.')
        }
        throw new Error(error.detail || error.error || `HTTP error! status: ${response.status}`)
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
    let authHeaders = getAuthHeader()
    if (!authHeaders.Authorization) {
      throw new Error('Authentication credentials were not provided. Your session may have expired. Please log in again at /admin/login.')
    }

    if (imageFile) {
      // Use FormData for file upload with Authorization header
      const formData = new FormData()
      formData.append('image_file', imageFile)
      formData.append('name', product.name)
      formData.append('description', product.description)
      formData.append('price', product.price.toString())
      formData.append('category', product.category)
      formData.append('stock', product.stock.toString())
      formData.append('popular', product.popular ? 'true' : 'false')

      const url = `${API_BASE_URL}/products/${id}/`
      let response = await fetch(url, {
        method: 'PUT',
        headers: {
          ...authHeaders,
        },
        body: formData,
      })

      if (response.status === 401) {
        const newToken = await refreshAccessToken()
        if (newToken) {
          response = await fetch(url, {
            method: 'PUT',
            headers: {
              Authorization: `Bearer ${newToken}`,
            },
            body: formData,
          })
        }
      }

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`
        try {
          const errorData = await response.json()
          if (response.status === 401 || (errorData.detail && errorData.detail.includes('Authentication credentials'))) {
            throw new Error('Authentication credentials were not provided. Your admin session has expired. Please log in again at /admin/login.')
          }
          errorMessage = errorData.detail || errorData.error || errorMessage
        } catch (err: any) {
          if (err.message && err.message.includes('Authentication credentials')) throw err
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
