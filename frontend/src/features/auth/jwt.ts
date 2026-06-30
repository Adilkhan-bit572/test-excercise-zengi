/**
 * Minimal client-side JWT helpers. Tokens are NEVER verified here (that is the
 * backend's job) — we only read the payload to learn the subject and expiry so
 * the UI can avoid sending obviously-expired tokens.
 */
export interface JwtPayload {
  /** Subject — the user id. */
  sub: string
  /** Expiry, in seconds since the epoch. */
  exp: number
}

function base64UrlDecode(segment: string): string {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/')
  const base64 = padded.padEnd(Math.ceil(padded.length / 4) * 4, '=')
  return atob(base64)
}

export function decodeToken(token: string): JwtPayload | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null

  try {
    const payload = JSON.parse(base64UrlDecode(parts[1])) as Partial<JwtPayload>
    if (typeof payload.sub !== 'string' || typeof payload.exp !== 'number') {
      return null
    }
    return { sub: payload.sub, exp: payload.exp }
  } catch {
    return null
  }
}

/** Returns true when the token is missing, malformed, or past its expiry. */
export function isTokenExpired(token: string, skewSeconds = 0): boolean {
  const payload = decodeToken(token)
  if (!payload) return true
  const nowSeconds = Date.now() / 1000
  return payload.exp <= nowSeconds + skewSeconds
}
