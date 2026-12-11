import crypto from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(crypto.scrypt)

// Async scrypt so a login/register attempt does not block the event loop.
export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = await scrypt(password, salt, 64)
  return `${salt}:${hash.toString('hex')}`
}

export async function verifyPassword(password, stored) {
  if (typeof password !== 'string' || !stored || typeof stored !== 'string') return false
  const [salt, key] = stored.split(':')
  if (!salt || !key) return false
  const expected = Buffer.from(key, 'hex')
  if (expected.length !== 64) return false
  const hash = await scrypt(password, salt, 64)
  return crypto.timingSafeEqual(expected, hash)
}

// Valid-format hash that never matches, used to flatten login timing for
// unknown usernames (the comparison still runs a full scrypt).
export const DUMMY_PASSWORD_HASH = `${'0'.repeat(32)}:${'0'.repeat(128)}`
