import { NextResponse } from 'next/server'
import { getSession } from '@/backend/auth/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json(
      { user: null },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  }

  return NextResponse.json(
    {
      user: {
        userId: session.userId,
        email: session.email,
        name: session.name,
        role: session.role,
      },
    },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
