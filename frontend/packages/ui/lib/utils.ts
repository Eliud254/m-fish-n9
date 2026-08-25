import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format a price value to a readable format
 * @param price - Price in whole shillings (e.g., 350 for KSh 350)
 * @returns Formatted price (e.g., "350")
 */
export function formatPrice(price: number): string {
  // Format as whole number for Kenyan Shillings
  return Math.round(price).toLocaleString('en-KE')
}

/**
 * Get the full URL for a product image
 * Handles both local paths and backend-served media files
 */
export function getImageUrl(imagePath: string): string {
  // If it's a media file path, prepend the backend URL
  if (imagePath.startsWith('/media/')) {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'
    const backendUrl = apiBaseUrl.replace('/api', '')
    return `${backendUrl}${imagePath}`
  }
  // If it's already a full URL, return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath
  }
  // Otherwise, treat as a local public path
  return imagePath
}
