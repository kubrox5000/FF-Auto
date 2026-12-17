import { SignJWT, jwtVerify, type JWTPayload } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-dev-secret-change-in-production';
const COOKIE_NAME = 'ff_admin_token';
const SESSION_TTL = 60 * 60 * 24; // 24 hours in seconds

const secret = new TextEncoder().encode(JWT_SECRET);

export interface AdminPayload extends JWTPayload {
  username: string;
  role: 'admin';
}

/* ── Sign a new JWT ── */
export async function signToken(username: string): Promise<string> {
  return new SignJWT({ username, role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL}s`)
    .sign(secret);
}

/* ── Verify a JWT string ── */
export async function verifyToken(token: string): Promise<AdminPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as AdminPayload;
  } catch {
    return null;
  }
}

export { COOKIE_NAME, SESSION_TTL };
