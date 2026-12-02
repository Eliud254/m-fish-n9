import { useState, useEffect, useCallback } from 'react'
import { AuditLog } from '@mfish/types'
import { apiClient } from './client'

export function useAuditLogs(autoFetch = true) {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchLogs = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await apiClient<AuditLog[]>('/audit-logs/')
      setLogs(data || [])
      return data || []
    } catch (err: any) {
      setError(err.message || 'Failed to fetch audit logs')
      return []
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (autoFetch) fetchLogs()
  }, [fetchLogs, autoFetch])

  return { logs, isLoading, error, refetch: fetchLogs }
}
