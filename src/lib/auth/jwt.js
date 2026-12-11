import * as jose from 'jose'

const ALGORITHM = 'HS256'

// Development-only fallback. Production must provide a real JWT_SECRET;
// signing/verifying without one fails closed instead of silently using a
// secret that is visible in the source code.
const DEV_SECRET = 'dev-only-insecure-secret-do-not-use-in-production-32c'
let cachedKey = null

function getSecretKey() {
  if (cachedKey) return cachedKey
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET environment variable must be set to a value of at least 32 characters.')
    }
    console.warn('[auth] JWT_SECRET is not set (or shorter than 32 characters); using an insecure development fallback. Set JWT_SECRET before deploying.')
    cachedKey = new TextEncoder().encode(DEV_SECRET)
    return cachedKey
  }
  cachedKey = new TextEncoder().encode(secret)
  return cachedKey
}

export async function signUserToken(user) {
  return await new jose.SignJWT({
    id: user.id,
    username: user.username,
    email: user.email || null,
    name: user.name,
    avatar: user.avatar,
  })
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(getSecretKey())
}

export async function verifyUserToken(token) {
  try {
    const { payload } = await jose.jwtVerify(token, getSecretKey(), { algorithms: [ALGORITHM] })
    return payload
  } catch {
    return null
  }
}

export async function getAuthUser(request) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader) {
    return null
  }
  // Auth schemes are case-insensitive (RFC 9110 §11.1)
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim())
  if (!match) {
    return null
  }
  const token = match[1].trim()
  return await verifyUserToken(token)
}
