import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format a price value from cents to a readable format
 * @param price - Price in cents (e.g., 1299 for KSh 12.99)
 * @returns Formatted price (e.g., "12.99")
 */
export function formatPrice(price: number): string {
  // Convert cents to standard currency format
  return (price / 100).toFixed(2)
}
