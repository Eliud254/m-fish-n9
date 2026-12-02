import { NextRequest, NextResponse } from 'next/server'

const DJANGO_API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      )
    }

    const djangoRes = await fetch(`${DJANGO_API}/auth/token/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    const data = await djangoRes.json()

    if (!djangoRes.ok) {
      return NextResponse.json(
        { success: false, error: data.error || data.detail || 'Invalid credentials' },
        { status: djangoRes.status }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        access: data.access,
        refresh: data.refresh,
        user: data.user,
      },
    })
  } catch (error) {
    console.error('Error during login proxy:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to login' },
      { status: 500 }
    )
  }
}
