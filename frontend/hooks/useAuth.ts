import { useState, useEffect, useCallback } from 'react'
import { User } from '@mfish/types'
import { apiClient } from './client'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const checkAuth = useCallback(async () => {
    setIsLoading(true)
    try {
      const token =
        localStorage.getItem('adminToken') ||
        localStorage.getItem('customerToken') ||
        localStorage.getItem('riderToken') ||
        localStorage.getItem('kitchenToken') ||
        localStorage.getItem('token')

      if (!token) {
        setUser(null)
        setIsLoading(false)
        return
      }

      const res = await apiClient<{ user: User }>('/auth/me/')
      if (res && res.user) {
        setUser(res.user)
      } else {
        setUser(null)
      }
    } catch {
      const stored = localStorage.getItem('user') || localStorage.getItem('adminUser')
      if (stored) {
        try { setUser(JSON.parse(stored)) } catch {}
      } else {
        setUser(null)
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await apiClient<{
        access: string
        refresh: string
        user: User
      }>('/auth/token/', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })

      if (data.access) {
        const role = data.user.role
        if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
          localStorage.setItem('adminToken', data.access)
          if (data.refresh) localStorage.setItem('adminRefreshToken', data.refresh)
          localStorage.setItem('adminUser', JSON.stringify(data.user))
        } else if (role === 'KITCHEN_STAFF') {
          localStorage.setItem('kitchenToken', data.access)
          localStorage.setItem('staffToken', data.access)
        } else if (role === 'RIDER') {
          localStorage.setItem('riderToken', data.access)
          localStorage.setItem('staffToken', data.access)
        } else {
          localStorage.setItem('customerToken', data.access)
          if (data.refresh) localStorage.setItem('customerRefreshToken', data.refresh)
        }
        localStorage.setItem('token', data.access)
        localStorage.setItem('user', JSON.stringify(data.user))
        setUser(data.user)
      }
      return data
    } catch (err: any) {
      setError(err.message || 'Login failed')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (userData: { name: string; email: string; phone: string; password: string }) => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await apiClient<{
        access: string
        refresh: string
        user: User
      }>('/auth/register/', {
        method: 'POST',
        body: JSON.stringify(userData),
      })

      if (data.access) {
        localStorage.setItem('customerToken', data.access)
        if (data.refresh) localStorage.setItem('customerRefreshToken', data.refresh)
        localStorage.setItem('token', data.access)
        localStorage.setItem('user', JSON.stringify(data.user))
        setUser(data.user)
      }
      return data
    } catch (err: any) {
      setError(err.message || 'Registration failed')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminRefreshToken')
    localStorage.removeItem('adminUser')
    localStorage.removeItem('customerToken')
    localStorage.removeItem('customerRefreshToken')
    localStorage.removeItem('kitchenToken')
    localStorage.removeItem('riderToken')
    localStorage.removeItem('staffToken')
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    error,
    login,
    register,
    logout,
    refreshUser: checkAuth,
  }
}
