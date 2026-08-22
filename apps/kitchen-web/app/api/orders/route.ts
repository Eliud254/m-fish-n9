import { NextRequest, NextResponse } from 'next/server'
import { getOrders, createOrder, createOrUpdateCustomer } from '@/lib/db'

// GET /api/orders - Get all orders
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const search = searchParams.get('search')

    let orders = getOrders()

    // Filter by status
    if (status && status !== 'all') {
      orders = orders.filter(o => o.status === status)
    }

    // Search by customer name, email, phone, or order ID
    if (search) {
      const searchLower = search.toLowerCase()
      orders = orders.filter(o =>
        o.customer.toLowerCase().includes(searchLower) ||
        o.email?.toLowerCase().includes(searchLower) ||
        o.phone.includes(search) ||
        o.id.toLowerCase().includes(searchLower)
      )
    }

    // Sort by date (newest first)
    orders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    return NextResponse.json({ success: true, data: orders })
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}

// POST /api/orders - Create a new order
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      customer,
      email,
      phone,
      items,
      subtotal,
      deliveryFee,
      address,
      deliveryZone,
      deliveryInstructions,
      paymentMethod
    } = body

    // Validation
    if (!customer || !phone || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    if (!subtotal || subtotal < 0 || !deliveryFee || deliveryFee < 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid subtotal or delivery fee' },
        { status: 400 }
      )
    }

    const total = subtotal + deliveryFee

    const order = createOrder({
      customer,
      email,
      phone,
      items,
      subtotal: Number(subtotal),
      deliveryFee: Number(deliveryFee),
      total,
      status: 'pending',
      date: new Date().toISOString(),
      address: address || '',
      deliveryZone,
      deliveryInstructions,
      paymentMethod: paymentMethod || 'cash'
    })

    // Update customer data
    createOrUpdateCustomer(order)

    return NextResponse.json({ success: true, data: order }, { status: 201 })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create order' },
      { status: 500 }
    )
  }
}
