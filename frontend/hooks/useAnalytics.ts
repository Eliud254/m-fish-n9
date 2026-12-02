import { useState, useEffect, useCallback } from 'react'
import { AnalyticsStats } from '@mfish/types'
import { apiClient } from './client'

export function useAnalytics(autoFetch = true) {
  const [stats, setStats] = useState<AnalyticsStats | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await apiClient<AnalyticsStats>('/analytics/stats/')
      setStats(data)
      return data
    } catch (err: any) {
      setError(err.message || 'Failed to fetch analytics statistics')
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (autoFetch) fetchStats()
  }, [fetchStats, autoFetch])

  return { stats, isLoading, error, refetch: fetchStats }
}
