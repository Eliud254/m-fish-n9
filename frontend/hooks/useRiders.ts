import { useState, useEffect, useCallback } from 'react'
import { Rider, Order } from '@mfish/types'
import { apiClient } from './client'

export function useRiders(options: { status?: string; search?: string; autoFetch?: boolean } = {}) {
  const { status, search, autoFetch = true } = options
  const [riders, setRiders] = useState<Rider[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchRiders = useCallback(async (params?: { status?: string; search?: string }) => {
    setIsLoading(true)
    setError(null)
    try {
      const q = new URLSearchParams()
      const st = params?.status ?? status
      const s = params?.search ?? search
      if (st && st.toLowerCase() !== 'all') q.append('status', st)
      if (s) q.append('search', s)
      const data = await apiClient<Rider[]>(`/riders/${q.toString() ? `?${q.toString()}` : ''}`)
      setRiders(data || [])
      return data || []
    } catch (err: any) {
      setError(err.message || 'Failed to fetch riders')
      return []
    } finally {
      setIsLoading(false)
    }
  }, [status, search])

  useEffect(() => {
    if (autoFetch) fetchRiders()
  }, [fetchRiders, autoFetch])

  const approveRider = async (id: string) => {
    const res = await apiClient<Rider>(`/riders/${id}/approve/`, { method: 'POST' })
    setRiders((prev: Rider[]) => prev.map((r: Rider) => (r.id === id ? res : r)))
    return res
  }

  const suspendRider = async (id: string, reason?: string) => {
    const res = await apiClient<Rider>(`/riders/${id}/suspend/`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    })
    setRiders((prev: Rider[]) => prev.map((r: Rider) => (r.id === id ? res : r)))
    return res
  }

  const reactivateRider = async (id: string) => {
    const res = await apiClient<Rider>(`/riders/${id}/reactivate/`, { method: 'POST' })
    setRiders((prev: Rider[]) => prev.map((r: Rider) => (r.id === id ? res : r)))
    return res
  }

  return {
    riders,
    isLoading,
    error,
    refetch: fetchRiders,
    approveRider,
    suspendRider,
    reactivateRider,
  }
}

export function useRiderApp() {
  const [me, setMe] = useState<Rider | null>(null)
  const [availableDeliveries, setAvailableDeliveries] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchRiderData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [rMe, delivs] = await Promise.all([
        apiClient<Rider>('/riders/me/').catch(() => null),
        apiClient<Order[]>('/riders/available_deliveries/').catch(() => []),
      ])
      if (rMe) setMe(rMe)
      setAvailableDeliveries(delivs || [])
    } catch (err: any) {
      setError(err.message || 'Failed to load rider details')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRiderData()
  }, [fetchRiderData])

  const toggleOnline = async () => {
    const updated = await apiClient<Rider>('/riders/toggle_online/', { method: 'POST' })
    setMe(updated)
    return updated
  }

  const updateLocation = async (lat: number, lon: number) => {
    return apiClient<any>('/riders/update_location/', {
      method: 'POST',
      body: JSON.stringify({ latitude: lat, longitude: lon }),
    })
  }

  const acceptDelivery = async (orderId: string) => {
    const updated = await apiClient<Order>(`/riders/deliveries/${orderId}/accept/`, { method: 'POST' })
    setAvailableDeliveries((prev: Order[]) => prev.filter((o: Order) => o.id !== orderId))
    return updated
  }

  const pickupDelivery = async (orderId: string) => {
    return apiClient<Order>(`/riders/deliveries/${orderId}/pickup/`, { method: 'POST' })
  }

  const deliverOrder = async (orderId: string) => {
    return apiClient<Order>(`/riders/deliveries/${orderId}/deliver/`, { method: 'POST' })
  }

  return {
    me,
    availableDeliveries,
    isLoading,
    error,
    refetch: fetchRiderData,
    toggleOnline,
    updateLocation,
    acceptDelivery,
    pickupDelivery,
    deliverOrder,
  }
}
