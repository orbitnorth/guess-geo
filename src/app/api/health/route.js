import { NextResponse } from 'next/server'
import { sqlite } from '@/lib/db'

export async function GET() {
  try {
    sqlite.prepare('SELECT 1').get()
    return NextResponse.json({
      status: 'ok',
      app: 'GeoGuess Globe Next.js API',
      time: new Date().toISOString(),
    })
  } catch (err) {
    console.error('Health check failed:', err)
    return NextResponse.json({ status: 'error', error: 'Database unavailable' }, { status: 503 })
  }
}
