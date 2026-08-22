import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// GET /api/admin/verify - Verify admin session
export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get('admin-session')

    if (!session) {
      return NextResponse.json(
        { success: false, authenticated: false },
        { status: 401 }
      )
    }

    try {
      const adminData = JSON.parse(session.value)
      return NextResponse.json({
        success: true,
        authenticated: true,
        data: adminData
      })
    } catch {
      return NextResponse.json(
        { success: false, authenticated: false },
        { status: 401 }
      )
    }
  } catch (error) {
    console.error('Error verifying session:', error)
    return NextResponse.json(
      { success: false, authenticated: false },
      { status: 500 }
    )
  }
}
