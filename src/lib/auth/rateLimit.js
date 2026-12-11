// Simple in-memory sliding-window rate limiter.
// Per-process only: effective for a single long-lived server (the supported
// deployment for the built-in SQLite DB), not a multi-instance fleet.
const attempts = new Map()

export function clientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return request.headers.get('x-real-ip') || 'unknown'
}

/**
 * Records an attempt for `key` and reports whether it exceeds the limit.
 * @returns {{ limited: boolean, retryAfterSec: number }}
 */
export function checkRateLimit(key, maxAttempts, windowMs) {
  const now = Date.now()
  const cutoff = now - windowMs
  const list = (attempts.get(key) || []).filter((t) => t > cutoff)
  list.push(now)
  attempts.set(key, list)

  // Opportunistic cleanup so the map cannot grow without bound
  if (attempts.size > 10000) {
    for (const [k, v] of attempts) {
      if (!v.length || v[v.length - 1] <= cutoff) attempts.delete(k)
    }
  }

  if (list.length > maxAttempts) {
    return { limited: true, retryAfterSec: Math.max(1, Math.ceil((list[0] + windowMs - now) / 1000)) }
  }
  return { limited: false, retryAfterSec: 0 }
}
