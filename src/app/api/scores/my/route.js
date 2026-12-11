import { NextResponse } from 'next/server'
import { eq, desc } from 'drizzle-orm'
import { db, sqlite } from '@/lib/db'
import { scores } from '@/lib/db/schema'
import { getAuthUser } from '@/lib/auth/jwt'

const MAX_RETURNED_SCORES = 100

export async function GET(request) {
  try {
    const authUser = await getAuthUser(request)
    if (!authUser) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
    }

    const userId = Number(authUser.id)

    // Aggregate in SQL instead of loading every score row into memory
    const agg = sqlite
      .prepare(
        `SELECT COUNT(*) AS gamesPlayed,
                COALESCE(MAX(total_score), 0) AS highestScore,
                COALESCE(AVG(total_score), 0) AS averageScore,
                COALESCE(SUM(total_score), 0) AS totalPoints
         FROM scores WHERE user_id = ?`
      )
      .get(userId)

    const userScores = db
      .select()
      .from(scores)
      .where(eq(scores.userId, userId))
      .orderBy(desc(scores.createdAt))
      .limit(MAX_RETURNED_SCORES)
      .all()

    return NextResponse.json({
      stats: {
        gamesPlayed: agg.gamesPlayed,
        highestScore: agg.highestScore,
        averageScore: Math.round(agg.averageScore),
        totalPoints: agg.totalPoints,
      },
      scores: userScores,
    })
  } catch (err) {
    console.error('My scores error:', err)
    return NextResponse.json({ error: 'Failed to retrieve scores.' }, { status: 500 })
  }
}
