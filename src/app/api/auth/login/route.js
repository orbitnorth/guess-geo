import { NextResponse } from 'next/server'
import { eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { signUserToken } from '@/lib/auth/jwt'
import { verifyPassword, DUMMY_PASSWORD_HASH } from '@/lib/auth/password'
import { checkRateLimit, clientIp } from '@/lib/auth/rateLimit'

const MAX_ATTEMPTS = 10
const WINDOW_MS = 15 * 60 * 1000

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}))
    const { username, password } = body

    if (!username || typeof username !== 'string') {
      return NextResponse.json({ error: 'Username is required.' }, { status: 400 })
    }
    const cleanUsername = username.trim().toLowerCase()

    if (!password || typeof password !== 'string') {
      return NextResponse.json({ error: 'Password is required.' }, { status: 400 })
    }

    const { limited, retryAfterSec } = checkRateLimit(
      `login:${clientIp(request)}:${cleanUsername}`,
      MAX_ATTEMPTS,
      WINDOW_MS
    )
    if (limited) {
      return NextResponse.json(
        { error: 'Too many failed sign-in attempts. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(retryAfterSec) } }
      )
    }

    const user = db
      .select()
      .from(users)
      .where(eq(sql`lower(${users.username})`, cleanUsername))
      .get()

    // Single generic error for every failure mode (unknown user, missing
    // password hash, wrong password) so usernames cannot be enumerated.
    // A dummy verification keeps the timing of the unknown-user path
    // comparable to the wrong-password path.
    if (!user || !user.password) {
      await verifyPassword(password, DUMMY_PASSWORD_HASH)
      return NextResponse.json({ error: 'Invalid username or password.' }, { status: 401 })
    }

    const isMatch = await verifyPassword(password, user.password)
    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid username or password.' }, { status: 401 })
    }

    const safeUser = {
      id: user.id,
      username: user.username,
      name: user.name,
      avatar: user.avatar,
      createdAt: user.createdAt,
    }

    const token = await signUserToken(safeUser)

    return NextResponse.json({
      message: 'Logged in successfully.',
      user: safeUser,
      token,
    })
  } catch (err) {
    console.error('Login error:', err)
    return NextResponse.json({ error: 'Failed to sign in.' }, { status: 500 })
  }
}
