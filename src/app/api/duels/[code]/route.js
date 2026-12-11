import { NextResponse } from 'next/server'
import { sqlite, initDbOnce } from '@/lib/db'
import { buildDeckFromSeed } from '@/data/locations'
import { getAvatarById } from '@/lib/data/avatars'

const INITIAL_HP = 5000
const TOTAL_DUEL_ROUNDS = 5
const ROOM_CODE_RE = /^[A-Za-z0-9_-]{4,64}$/

function toRad(deg) {
  return (deg * Math.PI) / 180
}

function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(Math.min(1, a)))
}

function getRoundMultiplier(roundNumber) {
  if (roundNumber <= 2) return 1.0
  if (roundNumber <= 4) return 1.5
  return 2.0
}

function isValidCoord(lat, lon) {
  return (
    typeof lat === 'number' &&
    typeof lon === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= -90 && lat <= 90 &&
    lon >= -180 && lon <= 180
  )
}

function sanitizeName(value, fallback = 'Explorer') {
  if (typeof value !== 'string') return fallback
  const clean = value.trim().slice(0, 40)
  return clean.length > 0 ? clean : fallback
}

function sanitizeAvatar(value) {
  if (typeof value !== 'string') return 'felix'
  return getAvatarById(value.trim()).id
}

function parseGameState(row) {
  if (!row?.game_state) return null
  try {
    return JSON.parse(row.game_state)
  } catch {
    return null
  }
}

function serializeRoom(row) {
  const gameState = parseGameState(row)
  if (gameState) {
    // Never expose the deck seed: clients derive the same deck from the
    // room code themselves, and the server recomputes locations from it.
    delete gameState.deckSeed
    // Hide submitted coordinates until the reveal so polling clients
    // cannot peek at the opponent's guess. Truthiness is preserved so
    // "locked in" indicators keep working.
    if (gameState.phase === 'guessing') {
      if (gameState.p1Guess) gameState.p1Guess = { locked: true }
      if (gameState.p2Guess) gameState.p2Guess = { locked: true }
    }
  }
  return {
    code: row.code,
    hostName: row.host_name,
    hostAvatar: row.host_avatar,
    hostReady: Boolean(row.host_ready),
    guestName: row.guest_name,
    guestAvatar: row.guest_avatar,
    guestReady: Boolean(row.guest_ready),
    status: row.status,
    gameState,
    updatedAt: row.updated_at,
  }
}

function defaultGameState(roomCode) {
  return {
    round: 1,
    phase: 'guessing',
    p1Hp: INITIAL_HP,
    p2Hp: INITIAL_HP,
    p1Guess: null,
    p2Guess: null,
    roundResult: null,
    matchOver: false,
    winner: null,
    deckSeed: roomCode,
    totalRounds: TOTAL_DUEL_ROUNDS,
  }
}

// The true location of a round is derived server-side from the room code
// (the same deterministic deck clients build), never trusted from the body.
function locationForRound(roomCode, round) {
  const deck = buildDeckFromSeed(roomCode, TOTAL_DUEL_ROUNDS)
  const loc = deck[round - 1]
  return loc ? { lat: loc.lat, lon: loc.lon } : null
}

function hasValidGuess(guess) {
  return Boolean(guess) && isValidCoord(guess.lat, guess.lon) && !guess.missing
}

function computeRoundResult(gameState, guessP1, guessP2, location) {
  const p1Km = hasValidGuess(guessP1) ? distanceKm(guessP1.lat, guessP1.lon, location.lat, location.lon) : 20000
  const p2Km = hasValidGuess(guessP2) ? distanceKm(guessP2.lat, guessP2.lon, location.lat, location.lon) : 20000
  const multiplier = getRoundMultiplier(gameState.round)
  // Compare rounded distances (mirrors client duelBots.calculateDuelRound)
  // so sub-kilometre differences cannot produce a "0 km" win.
  const p1KmRounded = Math.round(p1Km)
  const p2KmRounded = Math.round(p2Km)
  const diffKm = Math.abs(p1KmRounded - p2KmRounded)
  const rawDamage = Math.round(diffKm * multiplier)

  let winner = 'tie'
  let p1Damage = 0
  let p2Damage = 0

  if (p1KmRounded < p2KmRounded) {
    winner = 'p1'
    p2Damage = rawDamage
  } else if (p2KmRounded < p1KmRounded) {
    winner = 'p2'
    p1Damage = rawDamage
  }

  const nextP1Hp = Math.max(0, gameState.p1Hp - p1Damage)
  const nextP2Hp = Math.max(0, gameState.p2Hp - p2Damage)
  const matchOver = nextP1Hp <= 0 || nextP2Hp <= 0 || gameState.round >= gameState.totalRounds

  return {
    roundNumber: gameState.round,
    multiplier,
    p1Km: Math.round(p1Km),
    p2Km: Math.round(p2Km),
    diffKm: Math.round(diffKm),
    winner,
    p1Damage,
    p2Damage,
    p1Guess: guessP1,
    p2Guess: guessP2,
    location: { lat: location.lat, lon: location.lon },
    nextP1Hp,
    nextP2Hp,
    matchOver,
    matchWinner: matchOver ? (nextP1Hp > nextP2Hp ? 'p1' : nextP2Hp > nextP1Hp ? 'p2' : 'tie') : null,
  }
}

export async function GET(request, context) {
  try {
    initDbOnce()
    const { code } = await context.params
    const cleanCode = (code || '').trim()

    if (!cleanCode || !ROOM_CODE_RE.test(cleanCode)) {
      return NextResponse.json({ room: null })
    }

    const row = sqlite.prepare('SELECT * FROM duel_rooms WHERE code = ?').get(cleanCode)
    if (!row) {
      return NextResponse.json({ room: null })
    }

    // Auto-advance friend duel rounds when next-round deadline expires
    const gameState = parseGameState(row)
    if (
      gameState &&
      gameState.phase === 'revealing' &&
      !gameState.matchOver &&
      typeof gameState.nextDeadlineAt === 'number' &&
      Date.now() >= gameState.nextDeadlineAt
    ) {
      gameState.round = Math.min(gameState.totalRounds, gameState.round + 1)
      gameState.phase = 'guessing'
      gameState.p1Guess = null
      gameState.p2Guess = null
      gameState.roundResult = null
      gameState.p1NextReady = false
      gameState.p2NextReady = false
      gameState.nextDeadlineAt = null
      sqlite
        .prepare(`UPDATE duel_rooms SET game_state = ?, status = ?, updated_at = ? WHERE code = ?`)
        .run(JSON.stringify(gameState), 'playing', new Date().toISOString(), cleanCode)
      const updated = sqlite.prepare('SELECT * FROM duel_rooms WHERE code = ?').get(cleanCode)
      return NextResponse.json({ room: serializeRoom(updated) })
    }

    return NextResponse.json({ room: serializeRoom(row) })
  } catch (err) {
    console.error('Duel GET error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request, context) {
  try {
    initDbOnce()
    const { code } = await context.params
    const cleanCode = (code || '').trim()

    if (!cleanCode || !ROOM_CODE_RE.test(cleanCode)) {
      return NextResponse.json({ error: 'Invalid room code' }, { status: 400 })
    }

    const body = await request.json().catch(() => ({}))
    const action = typeof body.action === 'string' ? body.action : 'join'
    const role = body.role === 'guest' ? 'guest' : 'host'
    const name = sanitizeName(body.name)
    const avatar = sanitizeAvatar(body.avatar)
    const now = new Date().toISOString()

    let row = sqlite.prepare('SELECT * FROM duel_rooms WHERE code = ?').get(cleanCode)

    if (!row) {
      sqlite
        .prepare(`
          INSERT INTO duel_rooms (code, host_name, host_avatar, host_ready, guest_name, guest_avatar, guest_ready, status, game_state, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .run(
          cleanCode,
          role === 'host' ? name : null,
          role === 'host' ? avatar : null,
          0,
          role === 'guest' ? name : null,
          role === 'guest' ? avatar : null,
          0,
          'waiting',
          null,
          now
        )
      row = sqlite.prepare('SELECT * FROM duel_rooms WHERE code = ?').get(cleanCode)
    }

    let hostName = row.host_name
    let hostAvatar = row.host_avatar
    let hostReady = row.host_ready
    let guestName = row.guest_name
    let guestAvatar = row.guest_avatar
    let guestReady = row.guest_ready
    let status = row.status
    let gameState = parseGameState(row)
    let handled = true
    let roundMismatch = false

    if (action === 'join') {
      if (role === 'host') {
        hostName = name
        hostAvatar = avatar
      } else {
        guestName = name
        guestAvatar = avatar
      }
    } else if (action === 'ready') {
      if (role === 'host') {
        hostReady = 1
        if (typeof body.name === 'string') hostName = name
        if (typeof body.avatar === 'string') hostAvatar = avatar
      } else {
        guestReady = 1
        if (typeof body.name === 'string') guestName = name
        if (typeof body.avatar === 'string') guestAvatar = avatar
      }
    } else if (action === 'unready') {
      if (role === 'host') hostReady = 0
      else guestReady = 0
      if (status === 'both_ready') status = 'waiting'
    } else if (action === 'init_game') {
      if (!gameState || gameState.matchOver) {
        gameState = defaultGameState(cleanCode)
      }
      status = 'playing'
    } else if (action === 'submit_guess') {
      if (!gameState) {
        gameState = defaultGameState(cleanCode)
        status = 'playing'
      }

      const round = Number(body.round || gameState.round)
      const guess = body.guess

      if (!Number.isInteger(round) || round !== gameState.round || gameState.phase !== 'guessing') {
        // Stale/out-of-sync submit: tell the client explicitly instead of
        // silently succeeding, so it can resync and retry (prevents the
        // "both locked in, waiting forever" deadlock).
        roundMismatch = true
      } else {
        const cleanGuess =
          guess && isValidCoord(guess.lat, guess.lon)
            ? { lat: Number(guess.lat), lon: Number(guess.lon) }
            : { missing: true }

        if (role === 'host') {
          if (!gameState.p1Guess) gameState.p1Guess = cleanGuess
        } else {
          if (!gameState.p2Guess) gameState.p2Guess = cleanGuess
        }

        const bothGuessed = gameState.p1Guess !== null && gameState.p2Guess !== null
        if (bothGuessed) {
          const location = locationForRound(cleanCode, gameState.round)
          if (location) {
            const result = computeRoundResult(
              gameState,
              gameState.p1Guess,
              gameState.p2Guess,
              location
            )
            gameState.phase = result.matchOver ? 'match_over' : 'revealing'
            gameState.p1Hp = result.nextP1Hp
            gameState.p2Hp = result.nextP2Hp
            gameState.roundResult = result
            gameState.matchOver = result.matchOver
            gameState.winner = result.matchWinner
            gameState.p1NextReady = false
            gameState.p2NextReady = false
            gameState.nextDeadlineAt = result.matchOver ? null : Date.now() + 5000
            status = result.matchOver ? 'match_over' : 'revealing'
          }
        }
      }
    } else if (action === 'next_round' || action === 'ready_next') {
      if (gameState && gameState.phase === 'revealing' && !gameState.matchOver) {
        if (action === 'ready_next') {
          if (role === 'host') gameState.p1NextReady = true
          else gameState.p2NextReady = true
        }

        const bothReady = Boolean(gameState.p1NextReady && gameState.p2NextReady)
        const deadlinePassed = typeof gameState.nextDeadlineAt === 'number' && Date.now() >= gameState.nextDeadlineAt

        if (bothReady || deadlinePassed) {
          gameState.round = Math.min(gameState.totalRounds, gameState.round + 1)
          gameState.phase = 'guessing'
          gameState.p1Guess = null
          gameState.p2Guess = null
          gameState.roundResult = null
          gameState.p1NextReady = false
          gameState.p2NextReady = false
          gameState.nextDeadlineAt = null
          status = 'playing'
        }
      }
    } else if (action === 'reset_room') {
      hostReady = 0
      guestReady = 0
      status = 'waiting'
      gameState = null
    } else {
      handled = false
    }

    if (!handled) {
      return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
    }

    if (roundMismatch) {
      return NextResponse.json(
        { error: 'Guess not accepted for this round', currentRound: gameState?.round ?? null, phase: gameState?.phase ?? null },
        { status: 409 }
      )
    }

    if (hostName && guestName && hostReady === 1 && guestReady === 1 && status === 'waiting') {
      status = 'both_ready'
    } else if (status === 'both_ready' && (hostReady === 0 || guestReady === 0)) {
      status = 'waiting'
    }

    sqlite
      .prepare(`
        UPDATE duel_rooms
        SET host_name = ?, host_avatar = ?, host_ready = ?,
            guest_name = ?, guest_avatar = ?, guest_ready = ?,
            status = ?, game_state = ?, updated_at = ?
        WHERE code = ?
      `)
      .run(
        hostName,
        hostAvatar,
        hostReady ? 1 : 0,
        guestName,
        guestAvatar,
        guestReady ? 1 : 0,
        status,
        gameState ? JSON.stringify(gameState) : null,
        now,
        cleanCode
      )

    const updated = sqlite.prepare('SELECT * FROM duel_rooms WHERE code = ?').get(cleanCode)
    return NextResponse.json({ success: true, room: serializeRoom(updated) })
  } catch (err) {
    console.error('Duel POST error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
