import { useState, useEffect, useCallback } from 'react'
import { LoyaltyAccount } from '@mfish/types'
import { apiClient } from './client'

export function useLoyalty(autoFetch = true) {
  const [loyaltyAccounts, setLoyaltyAccounts] = useState<LoyaltyAccount[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchLoyalty = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await apiClient<LoyaltyAccount[]>('/loyalty/')
      setLoyaltyAccounts(data || [])
      return data || []
    } catch (err: any) {
      setError(err.message || 'Failed to fetch loyalty accounts')
      return []
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (autoFetch) fetchLoyalty()
  }, [fetchLoyalty, autoFetch])

  return { loyaltyAccounts, isLoading, error, refetch: fetchLoyalty }
}
