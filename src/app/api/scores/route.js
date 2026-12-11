import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { scores } from '@/lib/db/schema'
import { getAuthUser } from '@/lib/auth/jwt'
import { resolveAvatarId } from '@/lib/data/avatars'
import { checkRateLimit, clientIp } from '@/lib/auth/rateLimit'

// Solo mode is fixed: 5 rounds x 5,000 points (src/data/locations.js).
const MAX_TOTAL_SCORE = 25000
const MAX_ROUNDS_PLAYED = 50
const MAX_DETAILS_LENGTH = 20000
const MAX_PLAYER_NAME_LENGTH = 40

export async function POST(request) {
  try {
    const authUser = await getAuthUser(request)
    const body = await request.json().catch(() => ({}))

    const { limited, retryAfterSec } = checkRateLimit(`scores:${clientIp(request)}`, 60, 60 * 1000)
    if (limited) {
      return NextResponse.json(
        { error: 'Too many scores submitted. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(retryAfterSec) } }
      )
    }

    const { totalScore } = body

    if (
      typeof totalScore !== 'number' ||
      !Number.isFinite(totalScore) ||
      totalScore < 0 ||
      totalScore > MAX_TOTAL_SCORE
    ) {
      return NextResponse.json(
        { error: `totalScore must be a number between 0 and ${MAX_TOTAL_SCORE}.` },
        { status: 400 }
      )
    }

    let roundsPlayed = 5
    if (body.roundsPlayed !== undefined) {
      if (!Number.isInteger(body.roundsPlayed) || body.roundsPlayed < 1 || body.roundsPlayed > MAX_ROUNDS_PLAYED) {
        return NextResponse.json({ error: 'roundsPlayed is invalid.' }, { status: 400 })
      }
      roundsPlayed = body.roundsPlayed
    }

    let detailsStr = null
    if (body.details !== undefined && body.details !== null) {
      const raw = typeof body.details === 'string' ? body.details : JSON.stringify(body.details)
      if (typeof raw !== 'string' || raw.length > MAX_DETAILS_LENGTH) {
        return NextResponse.json({ error: 'details is too large.' }, { status: 400 })
      }
      detailsStr = raw
    }

    const userId = authUser ? Number(authUser.id) : null

    let playerName
    let playerAvatar
    if (authUser) {
      playerName = authUser.name
      playerAvatar = authUser.avatar
    } else {
      playerName =
        typeof body.playerName === 'string' && body.playerName.trim().length > 0
          ? body.playerName.trim().slice(0, MAX_PLAYER_NAME_LENGTH)
          : 'Guest Explorer'
      playerAvatar = resolveAvatarId(body.playerAvatar) || 'felix'
    }

    const saved = db
      .insert(scores)
      .values({
        userId,
        playerName,
        playerAvatar,
        totalScore: Math.round(totalScore),
        maxScore: MAX_TOTAL_SCORE,
        roundsPlayed,
        details: detailsStr,
        createdAt: new Date().toISOString(),
      })
      .returning()
      .get()

    return NextResponse.json(
      {
        message: 'Score recorded.',
        score: saved,
      },
      { status: 201 }
    )
  } catch (err) {
    console.error('Score recording error:', err)
    return NextResponse.json({ error: 'Failed to record score.' }, { status: 500 })
  }
}
