// Unified API Client for M-Fish Frontend Apps & Hooks
declare const process: any

export const API_BASE_URL =
  (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_API_URL) ||
  'http://localhost:8000/api'

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null
  return (
    localStorage.getItem('adminToken') ||
    localStorage.getItem('customerToken') ||
    localStorage.getItem('riderToken') ||
    localStorage.getItem('kitchenToken') ||
    localStorage.getItem('staffToken') ||
    localStorage.getItem('token') ||
    localStorage.getItem('accessToken')
  )
}

export function getAuthHeaders(): Record<string, string> {
  const token = getStoredToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export async function refreshAccessToken(): Promise<string | null> {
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

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`
  const authHeaders = getAuthHeaders()

  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData

  const headers: Record<string, string> = {
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...authHeaders,
    ...(options.headers as Record<string, string> || {}),
  }

  try {
    let response = await fetch(url, {
      ...options,
      headers,
    })

    if (response.status === 401) {
      const newToken = await refreshAccessToken()
      if (newToken) {
        headers['Authorization'] = `Bearer ${newToken}`
        response = await fetch(url, {
          ...options,
          headers,
        })
      }
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        error: `HTTP ${response.status}`,
        detail: response.statusText,
      }))
      throw new Error(errorData.detail || errorData.error || `Request failed with status ${response.status}`)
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
        `Cannot connect to M-Fish backend at ${API_BASE_URL}. Please ensure Django server is running on port 8000.`
      )
    }
    throw error
  }
}
