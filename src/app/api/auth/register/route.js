import { NextResponse } from 'next/server'
import { eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { signUserToken } from '@/lib/auth/jwt'
import { hashPassword } from '@/lib/auth/password'
import { resolveAvatarId } from '@/lib/data/avatars'
import { checkRateLimit, clientIp } from '@/lib/auth/rateLimit'

const MIN_PASSWORD_LENGTH = 8
const MAX_NAME_LENGTH = 50

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}))
    const { name, username, password, avatar } = body

    const { limited, retryAfterSec } = checkRateLimit(`register:${clientIp(request)}`, 10, 60 * 60 * 1000)
    if (limited) {
      return NextResponse.json(
        { error: 'Too many accounts created from this connection. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(retryAfterSec) } }
      )
    }

    // Validate name
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return NextResponse.json({ error: 'Full name must be at least 2 characters long.' }, { status: 400 })
    }
    if (name.trim().length > MAX_NAME_LENGTH) {
      return NextResponse.json({ error: `Full name must be at most ${MAX_NAME_LENGTH} characters long.` }, { status: 400 })
    }
    const cleanName = name.trim()

    // Validate username
    if (!username || typeof username !== 'string') {
      return NextResponse.json({ error: 'Username is required.' }, { status: 400 })
    }
    const cleanUsername = username.trim().toLowerCase()
    const usernameRegex = /^[a-z0-9_.-]{3,24}$/
    if (!usernameRegex.test(cleanUsername)) {
      return NextResponse.json(
        { error: 'Username must be 3-24 characters and only contain letters, numbers, dots, hyphens, or underscores.' },
        { status: 400 }
      )
    }

    // Validate password
    if (!password || typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
      return NextResponse.json(
        { error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.` },
        { status: 400 }
      )
    }

    // Validate avatar against the catalogue (legacy ids resolve to canonical ones)
    if (!avatar || typeof avatar !== 'string') {
      return NextResponse.json({ error: 'Please choose your cartoon explorer avatar.' }, { status: 400 })
    }
    const cleanAvatar = resolveAvatarId(avatar)
    if (!cleanAvatar) {
      return NextResponse.json({ error: 'Please choose a valid explorer avatar.' }, { status: 400 })
    }

    // Check if username is already taken
    const existing = db
      .select()
      .from(users)
      .where(eq(sql`lower(${users.username})`, cleanUsername))
      .get()

    if (existing) {
      return NextResponse.json(
        { error: 'This username is already taken. Please choose another.', existing: true },
        { status: 409 }
      )
    }

    const hashedPassword = await hashPassword(password)
    const now = new Date().toISOString()

    let newUser
    try {
      newUser = db
        .insert(users)
        .values({
          username: cleanUsername,
          password: hashedPassword,
          email: `${cleanUsername}@explorer.local`,
          name: cleanName,
          avatar: cleanAvatar,
          createdAt: now,
          updatedAt: now,
        })
        .returning()
        .get()
    } catch (err) {
      // Lost a check-then-insert race on the unique username index
      if (/unique|constraint/i.test(err?.message || '')) {
        return NextResponse.json(
          { error: 'This username is already taken. Please choose another.', existing: true },
          { status: 409 }
        )
      }
      throw err
    }

    const safeUser = {
      id: newUser.id,
      username: newUser.username,
      name: newUser.name,
      avatar: newUser.avatar,
      createdAt: newUser.createdAt,
    }

    const token = await signUserToken(safeUser)

    return NextResponse.json(
      {
        message: 'Account created successfully.',
        user: safeUser,
        token,
      },
      { status: 201 }
    )
  } catch (err) {
    console.error('Registration error:', err)
    return NextResponse.json({ error: 'Failed to create account.' }, { status: 500 })
  }
}
