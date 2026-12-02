import { useState, useEffect, useCallback } from 'react'
import { Order, OrderStatus } from '@mfish/types'
import { apiClient } from './client'

export interface UseOrdersOptions {
  status?: string
  search?: string
  customer?: string
  autoFetch?: boolean
}

export function useOrders(options: UseOrdersOptions = {}) {
  const { status, search, customer, autoFetch = true } = options
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchOrders = useCallback(async (params?: { status?: string; search?: string; customer?: string }) => {
    setIsLoading(true)
    setError(null)
    try {
      const q = new URLSearchParams()
      const st = params?.status ?? status
      const s = params?.search ?? search
      const c = params?.customer ?? customer

      if (st && st.toLowerCase() !== 'all') q.append('status', st)
      if (s) q.append('search', s)
      if (c) q.append('customer', c)

      const queryString = q.toString()
      const data = await apiClient<Order[]>(`/orders/${queryString ? `?${queryString}` : ''}`)
      setOrders(data || [])
      return data || []
    } catch (err: any) {
      setError(err.message || 'Failed to fetch orders')
      return []
    } finally {
      setIsLoading(false)
    }
  }, [status, search, customer])

  useEffect(() => {
    if (autoFetch) {
      fetchOrders()
    }
  }, [fetchOrders, autoFetch])

  const createOrder = async (orderData: any) => {
    setIsLoading(true)
    setError(null)
    try {
      const created = await apiClient<Order>('/orders/', {
        method: 'POST',
        body: JSON.stringify(orderData),
      })
      setOrders((prev: Order[]) => [created, ...prev])
      return created
    } catch (err: any) {
      setError(err.message || 'Failed to create order')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const updateStatus = async (id: string, newStatus: OrderStatus | string) => {
    try {
      const updated = await apiClient<Order>(`/orders/${id}/update_status/`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      })
      setOrders((prev: Order[]) => prev.map((o: Order) => (o.id === id ? updated : o)))
      return updated
    } catch (err: any) {
      setError(err.message || 'Failed to update order status')
      throw err
    }
  }

  const cancelOrder = async (id: string, reason?: string) => {
    try {
      const updated = await apiClient<Order>(`/orders/${id}/cancel/`, {
        method: 'POST',
        body: JSON.stringify({ reason: reason || 'Customer requested cancellation' }),
      })
      setOrders((prev: Order[]) => prev.map((o: Order) => (o.id === id ? updated : o)))
      return updated
    } catch (err: any) {
      setError(err.message || 'Failed to cancel order')
      throw err
    }
  }

  return {
    orders,
    isLoading,
    error,
    refetch: fetchOrders,
    createOrder,
    updateStatus,
    cancelOrder,
  }
}

export function useOrder(id: string) {
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchOrder = useCallback(async () => {
    if (!id) return
    setIsLoading(true)
    setError(null)
    try {
      const data = await apiClient<Order>(`/orders/${id}/`)
      setOrder(data)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch order')
    } finally {
      setIsLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchOrder()
  }, [fetchOrder])

  return { order, isLoading, error, refetch: fetchOrder }
}
