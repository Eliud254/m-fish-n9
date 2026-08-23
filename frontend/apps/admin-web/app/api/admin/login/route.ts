import { NextRequest, NextResponse } from 'next/server'

const DJANGO_API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

/**
 * POST /api/admin/login
 *
 * Previously imported from '@/lib/db' which did not exist.
 * Now proxies the credential check to Django's JWT endpoint so this
 * Next.js route can serve as an alternative entry point (e.g., from
 * server components or middleware that can't import auth-context).
 *
 * auth-context.tsx calls Django directly, so this route is currently
 * unused at runtime — but it must compile cleanly.
 */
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

    // Forward credentials to Django
    const djangoRes = await fetch(`${DJANGO_API}/auth/token/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    const data = await djangoRes.json()

    if (!djangoRes.ok) {
      return NextResponse.json(
        { success: false, error: data.error || 'Invalid credentials' },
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
