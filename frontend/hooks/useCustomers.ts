import { useState, useEffect, useCallback } from 'react'
import { Customer } from '@mfish/types'
import { apiClient } from './client'

export function useCustomers(options: { search?: string; autoFetch?: boolean } = {}) {
  const { search, autoFetch = true } = options
  const [customers, setCustomers] = useState<Customer[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchCustomers = useCallback(async (params?: { search?: string }) => {
    setIsLoading(true)
    setError(null)
    try {
      const q = new URLSearchParams()
      const s = params?.search ?? search
      if (s) q.append('search', s)

      const data = await apiClient<Customer[]>(`/customers/${q.toString() ? `?${q.toString()}` : ''}`)
      setCustomers(data || [])
      return data || []
    } catch (err: any) {
      setError(err.message || 'Failed to fetch customers')
      return []
    } finally {
      setIsLoading(false)
    }
  }, [search])

  useEffect(() => {
    if (autoFetch) fetchCustomers()
  }, [fetchCustomers, autoFetch])

  return { customers, isLoading, error, refetch: fetchCustomers }
}
