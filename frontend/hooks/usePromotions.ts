import { useState, useEffect, useCallback } from 'react'
import { Promotion } from '@mfish/types'
import { apiClient } from './client'

export function usePromotions(autoFetch = true) {
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchPromotions = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await apiClient<Promotion[]>('/promotions/')
      setPromotions(data || [])
      return data || []
    } catch (err: any) {
      setError(err.message || 'Failed to fetch promotions')
      return []
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (autoFetch) fetchPromotions()
  }, [fetchPromotions, autoFetch])

  const validateCode = async (code: string, amount: number) => {
    return apiClient<{ valid: boolean; discount: number; code: string; title?: string; message?: string }>(
      '/promotions/validate_code/',
      {
        method: 'POST',
        body: JSON.stringify({ code, amount }),
      }
    )
  }

  const createPromotion = async (promoData: Partial<Promotion>) => {
    const created = await apiClient<Promotion>('/promotions/', {
      method: 'POST',
      body: JSON.stringify(promoData),
    })
    setPromotions((prev: Promotion[]) => [created, ...prev])
    return created
  }

  const deletePromotion = async (id: string) => {
    await apiClient<void>(`/promotions/${id}/`, { method: 'DELETE' })
    setPromotions((prev: Promotion[]) => prev.filter((p: Promotion) => p.id !== id))
  }

  return {
    promotions,
    isLoading,
    error,
    refetch: fetchPromotions,
    validateCode,
    createPromotion,
    deletePromotion,
  }
}
