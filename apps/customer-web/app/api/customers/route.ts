import { NextRequest, NextResponse } from 'next/server'
import { getCustomers } from '@/lib/db'

// GET /api/customers - Get all customers
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search')

    let customers = getCustomers()

    // Search by name, email, or phone
    if (search) {
      const searchLower = search.toLowerCase()
      customers = customers.filter(c =>
        c.name.toLowerCase().includes(searchLower) ||
        c.email?.toLowerCase().includes(searchLower) ||
        c.phone.includes(search)
      )
    }

    // Sort by total spent (highest first)
    customers.sort((a, b) => b.totalSpent - a.totalSpent)

    return NextResponse.json({ success: true, data: customers })
  } catch (error) {
    console.error('Error fetching customers:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch customers' },
      { status: 500 }
    )
  }
}
