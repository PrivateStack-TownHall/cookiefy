import { NextResponse } from 'next/server'
import { openApiSpec } from '@/backend/docs/openapi'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json(openApiSpec, {
    headers: { 'Cache-Control': 'no-store' },
  })
}
