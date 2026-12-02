import { useState, useEffect, useCallback } from 'react'
import { SupportTicket } from '@mfish/types'
import { apiClient } from './client'

export function useSupportTickets(autoFetch = true) {
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchTickets = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await apiClient<SupportTicket[]>('/support-tickets/')
      setTickets(data || [])
      return data || []
    } catch (err: any) {
      setError(err.message || 'Failed to fetch support tickets')
      return []
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (autoFetch) fetchTickets()
  }, [fetchTickets, autoFetch])

  const createTicket = async (ticketData: Partial<SupportTicket>) => {
    const created = await apiClient<SupportTicket>('/support-tickets/', {
      method: 'POST',
      body: JSON.stringify(ticketData),
    })
    setTickets((prev: SupportTicket[]) => [created, ...prev])
    return created
  }

  const updateTicketStatus = async (id: string, status: string) => {
    const updated = await apiClient<SupportTicket>(`/support-tickets/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
    setTickets((prev: SupportTicket[]) => prev.map((t: SupportTicket) => (t.id === id ? updated : t)))
    return updated
  }

  return {
    tickets,
    isLoading,
    error,
    refetch: fetchTickets,
    createTicket,
    updateTicketStatus,
  }
}
