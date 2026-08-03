import jwt, { type JwtPayload } from 'jsonwebtoken';
import { JWT_SECRET } from '../config';

export const GUEST_COOKIE_NAME = 'dpmn_guest';
export const GUEST_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export function createGuestToken(guestId: string): string {
  return jwt.sign({ guest: true }, JWT_SECRET, { subject: guestId, expiresIn: '30d' });
}

export function readGuestToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload & { guest?: boolean };

    if (payload.guest !== true || typeof payload.sub !== 'string') {
      return null;
    }

    return payload.sub;
  } catch {
    return null;
  }
}
