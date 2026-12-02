import { useState, useEffect, useCallback } from 'react'
import { InventoryItem, InventoryHistory } from '@mfish/types'
import { apiClient } from './client'

export interface InventorySummary {
  totalItems: number
  lowStock: number
  outOfStock: number
  totalInventoryValue: number
}

export function useInventory(options: { category?: string; status?: string; search?: string; autoFetch?: boolean } = {}) {
  const { category, status, search, autoFetch = true } = options
  const [items, setItems] = useState<InventoryItem[]>([])
  const [summary, setSummary] = useState<InventorySummary | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchInventory = useCallback(async (params?: { category?: string; status?: string; search?: string }) => {
    setIsLoading(true)
    setError(null)
    try {
      const q = new URLSearchParams()
      const cat = params?.category ?? category
      const st = params?.status ?? status
      const s = params?.search ?? search

      if (cat && cat.toLowerCase() !== 'all') q.append('category', cat)
      if (st && st.toLowerCase() !== 'all') q.append('status', st)
      if (s) q.append('search', s)

      const [invData, sumData] = await Promise.all([
        apiClient<InventoryItem[]>(`/inventory/${q.toString() ? `?${q.toString()}` : ''}`),
        apiClient<InventorySummary>('/inventory/summary/').catch(() => null),
      ])

      setItems(invData || [])
      if (sumData) setSummary(sumData)
      return invData || []
    } catch (err: any) {
      setError(err.message || 'Failed to fetch inventory')
      return []
    } finally {
      setIsLoading(false)
    }
  }, [category, status, search])

  useEffect(() => {
    if (autoFetch) fetchInventory()
  }, [fetchInventory, autoFetch])

  const addStock = async (id: string, quantity: number, note?: string) => {
    const updated = await apiClient<InventoryItem>(`/inventory/${id}/add_stock/`, {
      method: 'POST',
      body: JSON.stringify({ quantity, note }),
    })
    setItems((prev: InventoryItem[]) => prev.map((item: InventoryItem) => (item.id === id ? updated : item)))
    return updated
  }

  const removeStock = async (id: string, quantity: number, note?: string) => {
    const updated = await apiClient<InventoryItem>(`/inventory/${id}/remove_stock/`, {
      method: 'POST',
      body: JSON.stringify({ quantity, note }),
    })
    setItems((prev: InventoryItem[]) => prev.map((item: InventoryItem) => (item.id === id ? updated : item)))
    return updated
  }

  const adjustStock = async (id: string, quantity: number, reason: string) => {
    const updated = await apiClient<InventoryItem>(`/inventory/${id}/adjust/`, {
      method: 'POST',
      body: JSON.stringify({ quantity, reason }),
    })
    setItems((prev: InventoryItem[]) => prev.map((item: InventoryItem) => (item.id === id ? updated : item)))
    return updated
  }

  const recordWaste = async (id: string, quantity: number, reason: string) => {
    const updated = await apiClient<InventoryItem>(`/inventory/${id}/waste/`, {
      method: 'POST',
      body: JSON.stringify({ quantity, reason }),
    })
    setItems((prev: InventoryItem[]) => prev.map((item: InventoryItem) => (item.id === id ? updated : item)))
    return updated
  }

  const fetchHistory = async (id: string) => {
    return apiClient<InventoryHistory[]>(`/inventory/${id}/history/`)
  }

  return {
    items,
    summary,
    isLoading,
    error,
    refetch: fetchInventory,
    addStock,
    removeStock,
    adjustStock,
    recordWaste,
    fetchHistory,
  }
}
