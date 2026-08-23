import { NextRequest, NextResponse } from 'next/server'
import { getOrders, getProducts, getCustomers } from '@/lib/db'

export const dynamic = 'force-dynamic'

// GET /api/analytics - Get analytics data
export async function GET(request: NextRequest) {
  try {
    const orders = getOrders()
    const products = getProducts()
    const customers = getCustomers()

    // Calculate total revenue
    const totalRevenue = orders
      .filter(o => o.status === 'completed')
      .reduce((sum, o) => sum + o.total, 0)

    // Calculate today's revenue
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayRevenue = orders
      .filter(o => {
        const orderDate = new Date(o.date)
        orderDate.setHours(0, 0, 0, 0)
        return orderDate.getTime() === today.getTime() && o.status === 'completed'
      })
      .reduce((sum, o) => sum + o.total, 0)

    // Calculate this month's revenue
    const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1)
    const thisMonthRevenue = orders
      .filter(o => {
        const orderDate = new Date(o.date)
        return orderDate >= thisMonthStart && o.status === 'completed'
      })
      .reduce((sum, o) => sum + o.total, 0)

    // Calculate last month's revenue
    const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1)
    const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0)
    const lastMonthRevenue = orders
      .filter(o => {
        const orderDate = new Date(o.date)
        return orderDate >= lastMonthStart && orderDate <= lastMonthEnd && o.status === 'completed'
      })
      .reduce((sum, o) => sum + o.total, 0)

    // Calculate revenue growth
    const revenueGrowth = lastMonthRevenue > 0
      ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100
      : 0

    // Order statistics
    const totalOrders = orders.length
    const pendingOrders = orders.filter(o => o.status === 'pending').length
    const processingOrders = orders.filter(o => o.status === 'processing').length
    const completedOrders = orders.filter(o => o.status === 'completed').length

    // Today's orders
    const todayOrders = orders.filter(o => {
      const orderDate = new Date(o.date)
      orderDate.setHours(0, 0, 0, 0)
      return orderDate.getTime() === today.getTime()
    }).length

    // This month's orders
    const thisMonthOrders = orders.filter(o => {
      const orderDate = new Date(o.date)
      return orderDate >= thisMonthStart
    }).length

    // Last month's orders
    const lastMonthOrders = orders.filter(o => {
      const orderDate = new Date(o.date)
      return orderDate >= lastMonthStart && orderDate <= lastMonthEnd
    }).length

    // Order growth
    const orderGrowth = lastMonthOrders > 0
      ? ((thisMonthOrders - lastMonthOrders) / lastMonthOrders) * 100
      : 0

    // Top selling products
    const productSales: Record<string, { name: string; sales: number; revenue: number }> = {}
    
    orders.forEach(order => {
      order.items.forEach(item => {
        const product = products.find(p => p.name === item.name)
        if (product) {
          if (!productSales[product.id]) {
            productSales[product.id] = {
              name: product.name,
              sales: 0,
              revenue: 0
            }
          }
          productSales[product.id].sales += item.quantity
          productSales[product.id].revenue += item.price * item.quantity
        }
      })
    })

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    return NextResponse.json({
      success: true,
      data: {
        revenue: {
          total: totalRevenue,
          today: todayRevenue,
          thisMonth: thisMonthRevenue,
          lastMonth: lastMonthRevenue,
          growth: Math.round(revenueGrowth * 100) / 100
        },
        orders: {
          total: totalOrders,
          pending: pendingOrders,
          processing: processingOrders,
          completed: completedOrders,
          today: todayOrders,
          thisMonth: thisMonthOrders,
          lastMonth: lastMonthOrders,
          growth: Math.round(orderGrowth * 100) / 100
        },
        customers: {
          total: customers.length,
          newThisMonth: customers.filter(c => {
            if (!c.createdAt) return false
            const created = new Date(c.createdAt)
            return created >= thisMonthStart
          }).length
        },
        topProducts
      }
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}
