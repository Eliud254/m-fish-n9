import { useState, useEffect, useCallback } from 'react'
import { Kitchen, Order } from '@mfish/types'
import { apiClient } from './client'

export function useKitchen(autoFetch = true) {
  const [kitchen, setKitchen] = useState<Kitchen | null>(null)
  const [queue, setQueue] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchKitchenData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [kData, qData] = await Promise.all([
        apiClient<Kitchen>('/kitchens/my_kitchen/').catch(() => null),
        apiClient<Order[]>('/kitchens/queue/').catch(() => []),
      ])
      if (kData) setKitchen(kData)
      setQueue(qData || [])
    } catch (err: any) {
      setError(err.message || 'Failed to load kitchen details')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (autoFetch) {
      fetchKitchenData()
    }
  }, [fetchKitchenData, autoFetch])

  const acceptOrder = async (orderId: string) => {
    try {
      const updated = await apiClient<Order>(`/kitchens/orders/${orderId}/accept/`, { method: 'POST' })
      setQueue((prev: Order[]) => prev.map((o: Order) => (o.id === orderId ? updated : o)))
      return updated
    } catch (err: any) {
      setError(err.message || 'Failed to accept order')
      throw err
    }
  }

  const prepareOrder = async (orderId: string) => {
    try {
      const updated = await apiClient<Order>(`/kitchens/orders/${orderId}/prepare/`, { method: 'POST' })
      setQueue((prev: Order[]) => prev.map((o: Order) => (o.id === orderId ? updated : o)))
      return updated
    } catch (err: any) {
      setError(err.message || 'Failed to prepare order')
      throw err
    }
  }

  const readyOrder = async (orderId: string) => {
    try {
      const updated = await apiClient<Order>(`/kitchens/orders/${orderId}/ready/`, { method: 'POST' })
      setQueue((prev: Order[]) => prev.filter((o: Order) => o.id !== orderId))
      return updated
    } catch (err: any) {
      setError(err.message || 'Failed to mark order ready')
      throw err
    }
  }

  const updateStatus = async (kitchenId: string, status: 'OPEN' | 'CLOSED' | 'BUSY') => {
    try {
      const updated = await apiClient<Kitchen>(`/kitchens/${kitchenId}/status/`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      setKitchen(updated)
      return updated
    } catch (err: any) {
      setError(err.message || 'Failed to update kitchen status')
      throw err
    }
  }

  return {
    kitchen,
    queue,
    isLoading,
    error,
    refetch: fetchKitchenData,
    acceptOrder,
    prepareOrder,
    readyOrder,
    updateStatus,
  }
}
