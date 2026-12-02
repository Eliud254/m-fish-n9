import { useState, useEffect, useCallback } from 'react'
import { Product } from '@mfish/types'
import { apiClient } from './client'

export interface UseProductsOptions {
  category?: string
  search?: string
  popular?: boolean
  autoFetch?: boolean
}

export function useProducts(options: UseProductsOptions = {}) {
  const { category, search, popular, autoFetch = true } = options
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchProducts = useCallback(async (params?: { category?: string; search?: string; popular?: boolean }) => {
    setIsLoading(true)
    setError(null)
    try {
      const q = new URLSearchParams()
      const cat = params?.category ?? category
      const s = params?.search ?? search
      const pop = params?.popular ?? popular

      if (cat && cat.toLowerCase() !== 'all') q.append('category', cat)
      if (s) q.append('search', s)
      if (pop !== undefined) q.append('popular', pop ? 'true' : 'false')

      const queryString = q.toString()
      const data = await apiClient<Product[]>(`/products/${queryString ? `?${queryString}` : ''}`)
      setProducts(data || [])
      return data || []
    } catch (err: any) {
      setError(err.message || 'Failed to fetch products')
      return []
    } finally {
      setIsLoading(false)
    }
  }, [category, search, popular])

  useEffect(() => {
    if (autoFetch) {
      fetchProducts()
    }
  }, [fetchProducts, autoFetch])

  const createProduct = async (productData: Partial<Product>, imageFile?: File) => {
    setIsLoading(true)
    setError(null)
    try {
      let created: Product
      if (imageFile) {
        const formData = new FormData()
        formData.append('image_file', imageFile)
        Object.entries(productData).forEach(([key, val]) => {
          if (val !== undefined && val !== null) {
            formData.append(key, typeof val === 'object' ? JSON.stringify(val) : String(val))
          }
        })
        created = await apiClient<Product>('/products/', {
          method: 'POST',
          body: formData,
        })
      } else {
        created = await apiClient<Product>('/products/', {
          method: 'POST',
          body: JSON.stringify(productData),
        })
      }

      setProducts((prev: Product[]) => [created, ...prev])
      return created
    } catch (err: any) {
      setError(err.message || 'Failed to create product')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const updateProduct = async (id: string, productData: Partial<Product>, imageFile?: File) => {
    setIsLoading(true)
    setError(null)
    try {
      let updated: Product
      if (imageFile) {
        const formData = new FormData()
        formData.append('image_file', imageFile)
        Object.entries(productData).forEach(([key, val]) => {
          if (val !== undefined && val !== null) {
            formData.append(key, typeof val === 'object' ? JSON.stringify(val) : String(val))
          }
        })
        updated = await apiClient<Product>(`/products/${id}/`, {
          method: 'PUT',
          body: formData,
        })
      } else {
        updated = await apiClient<Product>(`/products/${id}/`, {
          method: 'PUT',
          body: JSON.stringify(productData),
        })
      }

      setProducts((prev: Product[]) => prev.map((p: Product) => (p.id === id ? updated : p)))
      return updated
    } catch (err: any) {
      setError(err.message || 'Failed to update product')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const deleteProduct = async (id: string) => {
    setIsLoading(true)
    setError(null)
    try {
      await apiClient<void>(`/products/${id}/`, {
        method: 'DELETE',
      })
      setProducts((prev: Product[]) => prev.filter((p: Product) => p.id !== id))
    } catch (err: any) {
      setError(err.message || 'Failed to delete product')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  return {
    products,
    isLoading,
    error,
    refetch: fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
  }
}

export function useProduct(id: string) {
  const [product, setProduct] = useState<Product | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchProduct = useCallback(async () => {
    if (!id) return
    setIsLoading(true)
    setError(null)
    try {
      const data = await apiClient<Product>(`/products/${id}/`)
      setProduct(data)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch product')
    } finally {
      setIsLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchProduct()
  }, [fetchProduct])

  return { product, isLoading, error, refetch: fetchProduct }
}
