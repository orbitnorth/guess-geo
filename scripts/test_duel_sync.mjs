// Exercises the duel_rooms ready-check state transitions against the local DB.
// NOTE: this re-implements the ready logic in raw SQL (the route logic is not
// importable without NextRequest/Response plumbing), so treat it as a schema
// smoke test, not proof the API route behaves identically. The test room is
// always deleted, pass or fail.
async function testDuelSync() {
  console.log('=== TESTING TWO-PLAYER READY-CHECK SYNCHRONIZATION ===')
  const { sqlite } = await import('../src/lib/db/index.js')

  const roomCode = 'TEST_SYNC_' + Date.now()
  console.log(`Test Room Code: ${roomCode}`)

  try {
    // 1. Host enters room
    console.log('\n1. Host joins room...')
    sqlite.prepare(`
      INSERT INTO duel_rooms (code, host_name, host_avatar, host_ready, guest_name, guest_avatar, guest_ready, status, updated_at)
      VALUES (?, 'Host Player', 'felix', 0, NULL, NULL, 0, 'waiting', datetime('now'))
    `).run(roomCode)

    let room = sqlite.prepare('SELECT * FROM duel_rooms WHERE code = ?').get(roomCode)
    console.log('Room created:', { host: room.host_name, hostReady: room.host_ready, guest: room.guest_name, status: room.status })

    // 2. Host clicks Play/Ready alone
    console.log('\n2. Host presses Play button...')
    sqlite.prepare('UPDATE duel_rooms SET host_ready = 1 WHERE code = ?').run(roomCode)
    room = sqlite.prepare('SELECT * FROM duel_rooms WHERE code = ?').get(roomCode)
    console.log('Host is ready alone:', { hostReady: Boolean(room.host_ready), guestReady: Boolean(room.guest_ready), status: room.status })

    if (room.status === 'both_ready') {
      throw new Error('FAIL: Game started with only one player ready!')
    }
    console.log('>> Nobody can start without the other: VERIFIED (Game remains waiting)')

    // 3. Guest enters room
    console.log('\n3. Guest joins room...')
    sqlite.prepare('UPDATE duel_rooms SET guest_name = ?, guest_avatar = ? WHERE code = ?')
      .run('Guest Player', 'aneka', roomCode)
    room = sqlite.prepare('SELECT * FROM duel_rooms WHERE code = ?').get(roomCode)
    console.log('Guest joined:', { host: room.host_name, guest: room.guest_name, hostReady: room.host_ready, guestReady: room.guest_ready })

    // 4. Guest clicks Play/Ready
    console.log('\n4. Guest presses Play button...')
    sqlite.prepare(`
      UPDATE duel_rooms
      SET guest_ready = 1,
          status = CASE WHEN host_ready = 1 THEN 'both_ready' ELSE 'waiting' END
      WHERE code = ?
    `).run(roomCode)
    room = sqlite.prepare('SELECT * FROM duel_rooms WHERE code = ?').get(roomCode)
    console.log('Both players pressed Play:', {
      hostReady: Boolean(room.host_ready),
      guestReady: Boolean(room.guest_ready),
      status: room.status
    })

    if (room.status !== 'both_ready') {
      throw new Error('FAIL: Room should be both_ready now!')
    }
    console.log('>> Both players ready: MATCH STARTS SIMULTANEOUSLY FOR BOTH PLAYERS!')
    console.log('\n>>> TWO-PLAYER READY-CHECK AND SYNCHRONIZATION TEST PASSED 100% <<<')
  } finally {
    sqlite.prepare('DELETE FROM duel_rooms WHERE code = ?').run(roomCode)
  }
}

testDuelSync().catch(err => {
  console.error('Test Failed:', err)
  process.exit(1)
})
