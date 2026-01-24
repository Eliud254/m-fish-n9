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
