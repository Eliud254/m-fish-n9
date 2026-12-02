import { useState, useCallback } from 'react'
import { apiClient } from './client'

export interface PaymentInitiationResult {
  success: boolean
  message: string
  checkout_request_id?: string
  payment_id?: string
  order_id?: string
}

export function usePayments() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const initiatePayment = async (orderId: string, phoneNumber: string): Promise<PaymentInitiationResult> => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await apiClient<PaymentInitiationResult>('/payments/initiate/', {
        method: 'POST',
        body: JSON.stringify({ order_id: orderId, phone_number: phoneNumber }),
      })
      return res
    } catch (err: any) {
      setError(err.message || 'Payment initiation failed')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const getStatus = async (orderId: string) => {
    return apiClient<{ status: string; mpesa_code?: string; amount?: number }>(`/payments/status/${orderId}/`)
  }

  const retryPayment = async (orderId: string, phoneNumber: string) => {
    return initiatePayment(orderId, phoneNumber)
  }

  const cancelPayment = async () => {
    return apiClient<any>('/payments/cancel/', { method: 'POST' })
  }

  const pollStatus = useCallback(
    async (
      orderId: string,
      options: {
        intervalMs?: number
        maxAttempts?: number
        onSuccess?: (code?: string) => void
        onFailure?: (msg: string) => void
      } = {}
    ) => {
      const { intervalMs = 3000, maxAttempts = 20, onSuccess, onFailure } = options
      let attempts = 0

      const check = async (): Promise<boolean> => {
        attempts++
        try {
          const res = await getStatus(orderId)
          if (res.status === 'COMPLETED') {
            onSuccess?.(res.mpesa_code)
            return true
          } else if (res.status === 'FAILED') {
            onFailure?.('Payment transaction failed')
            return true
          }
        } catch {}

        if (attempts >= maxAttempts) {
          onFailure?.('Payment confirmation timed out')
          return true
        }

        return false
      }

      const timer = setInterval(async () => {
        const done = await check()
        if (done) clearInterval(timer)
      }, intervalMs)

      return () => clearInterval(timer)
    },
    []
  )

  return {
    isLoading,
    error,
    initiatePayment,
    getStatus,
    retryPayment,
    cancelPayment,
    pollStatus,
  }
}
